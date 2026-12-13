"""Play Info Quest through the real app and Skill Map with Chromium touch input."""
import json
import os
from pathlib import Path
import runpy
import shutil
import subprocess
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
serve = runpy.run_path(str(ROOT / 'tests' / 'garden.mobile.py'))['serve']


def run(browser, width):
    draw = 0 if width == 320 else .99999
    decks = json.loads(subprocess.check_output([
        'node', '--input-type=module', '-e', """
        import {infoQuestRound} from './dist/english-info-quest-pages.mjs';
        const d={};
        for(const y of [3,4,5,6]) d[y]=infoQuestRound(y,()=>Number(process.argv[1]));
        console.log(JSON.stringify(d));
        """, str(draw)
    ], cwd=ROOT))
    ctx = browser.new_context(viewport={'width':width,'height':700 if width==320 else 844},
                             is_mobile=True,has_touch=True,reduced_motion='reduce')
    page = ctx.new_page()
    page.set_default_timeout(4500)
    page.add_init_script('Math.random=()=>'+str(draw))
    errors = []
    page.on('pageerror',lambda error: errors.append(str(error)))
    page.on('console',lambda msg: errors.append(msg.text) if msg.type=='error' else None)
    page.on('requestfailed',lambda req: errors.append(req.url))
    page.on('request',lambda req: errors.append(req.url) if not req.url.startswith('https://info.test/') else None)
    page.route('https://info.test/**',serve)
    panel = page.locator('.info-quest-game')
    carrots = stars = 0

    def button(label):
        return page.get_by_role('button',name=label,exact=True)

    def tap(label):
        button(label).tap()

    def layout(phase):
        assert panel.get_attribute('data-phase') == phase
        assert page.evaluate('document.documentElement.scrollWidth') == width
        assert panel.locator('button:visible').evaluate_all(
            '(nodes)=>nodes.length>0 && nodes.every(n=>{const r=n.getBoundingClientRect();return r.width>=44 && r.height>=44})')

    def capture(name):
        if os.getenv('QUEST_SCREENSHOTS'):
            page.screenshot(path=str(Path(os.environ['QUEST_SCREENSHOTS'])/f'info-{width}-{name}.png'),full_page=True)

    def choose(q, section):
        layout('directory')
        mode = q['mode']
        entries = panel.locator('.iq-entry')
        if mode == 'menu':
            menu = panel.locator('.iq-menu')
            assert menu.get_attribute('aria-expanded') == 'false' and entries.first.is_hidden()
            menu.tap()
            assert menu.get_attribute('aria-expanded') == 'true' and entries.first.is_visible()
            menu.press('Enter')
            assert entries.first.is_hidden()
            menu.tap()
            layout('directory')
        if mode == 'index':
            assert entries.count() == 9
            assert [text.split('\n')[0] for text in entries.all_inner_texts()] == [item['label'] for item in q['index']]
            pos = next(i for i,item in enumerate(q['index']) if item['page']==section and
                       (section!=q['goal']['page'] or item['label']==q['pages'][section]['entries'][q['goal']['row']]['label']))
        else:
            assert entries.count() == 3
            pos = section
        if mode == 'pictures':
            assert panel.locator('.iq-entry svg').count() == 3
        data = q['pages'][section]
        if mode in ('headlines','plan'):
            assert data['summary'] in entries.nth(pos).inner_text()
        if mode in ('index','contents','results'):
            assert f"p. {data['number']}" in entries.nth(pos).inner_text()
        capture(mode)
        entries.nth(pos).tap()
        layout('page')
        assert data['title'] in panel.locator('.iq-heading').inner_text()

    for year in [3,4,5,6]:
        page.goto(f'https://info.test/?year={year}')
        if width==320:
            page.get_by_role('link',name='Skills by Year',exact=True).tap()
            tap('English')
            tap('Play now')
            page.get_by_role('link',name='Info Quest',exact=True).first.tap()
        else:
            page.locator('#home a[href="#info-quest"]').tap()
        panel.wait_for()
        assert page.locator('#game-title').inner_text() == 'Info Quest'
        assert page.locator('#game-level-note').is_hidden()
        for i,q in enumerate(decks[str(year)]):
            assert q['question'] == panel.locator('.iq-question').inner_text()
            assert button('Check find').is_disabled()
            goal = q['goal']
            source,section,row = (goal[k] for k in ['source','page','row'])
            details = panel.locator('.iq-detail')
            if year == 6:
                layout('search')
                capture('search')
                if i==0:
                    tap(q['sources'][(source+1)%3])
                    choose(q,section)
                    details.nth(row).tap()
                    tap('Check find')
                    assert 'publisher' in panel.locator('.english-feedback').inner_text()
                    assert button('Check find').is_disabled()
                    panel.locator('.iq-back').first.tap()
                tap(q['sources'][source])
            if i==0 or i==3:
                choose(q,(section+1)%3)
                details.first.tap()
                if i==0:
                    tap('Check find')
                    assert 'another section' in panel.locator('.english-feedback').inner_text()
                    assert button('Check find').is_disabled()
                else:
                    details.first.tap()
                    assert button('Check find').is_disabled()
                panel.locator('.iq-back').last.tap()
            if width == 320 and i==1:
                tap('Hint')
                assert panel.locator('.english-feedback').inner_text()
            choose(q,section)
            if i==0 or (width==320 and i==2):
                details.nth((row+1)%3).tap()
                tap('Check find')
                assert 'page is right' in panel.locator('.english-feedback').inner_text()
                assert button('Check find').is_disabled()
            details.nth(row).press('Enter') if i==2 else details.nth(row).tap()
            assert panel.locator('.iq-detail[aria-pressed=true]').count()==1
            data = q['pages'][section]['entries'][row]
            note = f"{data['label']}: {data['values'][source]}"
            assert note in panel.locator('.iq-pocket').inner_text()
            assert int(page.locator('#buddy-carrots').inner_text()) == carrots
            if i == 2:
                panel.locator('.iq-back').last.tap()
                assert note in panel.locator('.iq-pocket').inner_text()
            tap('Check find')
            layout('explain')
            assert int(page.locator('#buddy-carrots').inner_text()) == carrots
            check = q['check']
            if year==5:
                assert check['notice'] in panel.locator('.iq-update').inner_text()
                capture('update')
            if i == 0:
                bad = next(s for s in check['options'] if s != check['key'])
                tap(bad)
                assert button(bad).is_disabled()
                tap('Look again')
                layout('directory')
                assert note in panel.locator('.iq-pocket').inner_text()
                tap('Check find')
                assert button(bad).is_disabled()
            tap(check['key'])
            layout('done')
            assert check['note'] in panel.locator('.iq-reason').inner_text()
            carrots += 1
            assert int(page.locator('#buddy-carrots').inner_text()) == carrots
            assert int(page.locator('#buddy-stars').inner_text()) == stars
            tap('Start the checks' if i==0 else 'Next quest' if i<3 else 'See my finds')
        layout('review')
        stars += 1
        assert int(page.locator('#buddy-stars').inner_text()) == stars
        assert ('1 of 3' if width==320 else '3 of 3') in page.locator('.english-end').inner_text()
        assert page.locator('.gear-info-quest').is_visible() == (width==390)
        for q in decks[str(year)]:
            tap(q['title'])
            assert q['question'] in panel.locator('.iq-review').inner_text()
            assert q['check']['note'] in panel.locator('.iq-review').inner_text()
        tap('Play again')
        assert 'Practice' in panel.locator('.play-status').inner_text()
        page.locator('#back').tap()
        page.locator('#home').wait_for()
    page.reload()
    page.locator('#home a[href="#info-quest"]').tap()
    panel.wait_for()
    assert int(page.locator('#buddy-stars').inner_text()) == 4
    assert int(page.locator('#buddy-carrots').inner_text()) == 16
    assert not errors, errors
    ctx.close()
    print(f'{width}px Info Quest: all years, menus, bookmarks, revision, sources, review, rewards and reload passed.')


if __name__ == '__main__':
    with sync_playwright() as api:
        browser = api.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'))
        try:
            run(browser,320)
            run(browser,390)
        finally:
            browser.close()
