"""Run Spelling Studio in the served app in two touch sizes and all four years."""
import json
import os
from pathlib import Path
import runpy
import shutil
import subprocess
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
serve = runpy.run_path(str(ROOT/'tests'/'garden.mobile.py'))['serve']


def run(browser, width):
    draw = 0 if width==320 else .99999
    decks = json.loads(subprocess.check_output([
        'node', '--input-type=module', '-e', """
        import {spellingStudioRound} from './dist/english-spelling-studio-rounds.mjs';
        const decks={};
        for (const y of [3,4,5,6]) decks[y]=spellingStudioRound(y,()=>Number(process.argv[1]));
        console.log(JSON.stringify(decks));
        """, str(draw)
    ], cwd=ROOT))
    ctx = browser.new_context(viewport={'width':width,'height':700 if width==320 else 844},
                              is_mobile=True,has_touch=True,reduced_motion='reduce')
    page=ctx.new_page()
    page.set_default_timeout(4500)
    page.add_init_script('Math.random=()=>'+str(draw))
    errors=[]
    page.on('pageerror',lambda error: errors.append(str(error)))
    page.on('requestfailed',lambda req: errors.append(req.url))
    page.on('console',lambda msg: errors.append(msg.text) if msg.type=='error' else None)
    page.route('https://studio.test/**',serve)
    panel=page.locator('.spelling-studio-game')

    def button(label):
        return page.get_by_role('button',name=label,exact=True)

    def tap(label):
        button(label).tap()

    def layout(phase):
        assert panel.get_attribute('data-phase')==phase
        assert page.evaluate('document.documentElement.scrollWidth')==width
        assert panel.locator('button:visible').evaluate_all(
            '(nodes)=>nodes.length>0 && nodes.every(n=>{const r=n.getBoundingClientRect();return r.width>=44 && r.height>=44})')

    def capture(name):
        if os.getenv('STUDIO_SCREENSHOTS'):
            page.screenshot(path=str(Path(os.environ['STUDIO_SCREENSHOTS'])/f'spelling-studio-{width}-{name}.png'),full_page=True)

    carrots=stars=0
    for year in [3,4,5,6]:
        page.goto(f'https://studio.test/?year={year}')
        if width==320:
            page.get_by_role('link',name='Skills by Year',exact=True).tap()
            tap('English')
            tap('Play now')
            page.get_by_role('link',name='Spelling Studio',exact=True).first.tap()
        else:
            page.locator('#home a[href="#spelling-studio"]').tap()
        panel.wait_for()
        assert page.locator('#game-title').inner_text()=='Spelling Studio'
        assert page.locator('#game-level-note').is_hidden()
        for i,q in enumerate(decks[str(year)]):
            layout('repair')
            assert panel.locator('.ss-context').inner_text()==q['clue']
            assert panel.locator('.ss-model').inner_text()==q['gap'].replace('_','?')
            if year==3 and i==0:
                capture('repair')
            if i==0:
                bad=next(p for p in q['stamps'] if p!=q['letters'])
                tap(bad)
                assert button(bad).is_disabled()
                assert panel.locator('.english-feedback.help').inner_text()
            if width==320 and i==1:
                tap('Hint')
                assert q['letters'] in panel.locator('.english-feedback').inner_text()
            tap(q['letters'])
            layout('build')
            assert int(page.locator('#buddy-carrots').inner_text())==carrots
            assert panel.locator('.ss-context').inner_text()==q['context']
            assert panel.locator('.ss-stamp').all_inner_texts()==q['tray']
            assert button('Undo').is_disabled() and button('Check').is_disabled()
            parts=q['pieces']
            slots=panel.locator('.ss-slot')
            tap(parts[0])
            assert slots.first.inner_text()==parts[0] and button(parts[0]).is_disabled()
            tap('Undo')
            assert slots.first.is_disabled() and button(parts[0]).is_enabled()
            other=next(piece for piece in q['tray'] if piece not in parts)
            correctable=i==0 or (width==320 and i==2)
            for n,piece in enumerate(parts):
                tap(other if n==1 and correctable else piece)
            assert button('Check').is_enabled()
            layout('build')
            if year==5 and i==2:
                capture('build')
            if correctable:
                tap('Check')
                assert button('Check').is_disabled()
                assert panel.locator('.ss-lift').inner_text()==other
                assert int(page.locator('#buddy-carrots').inner_text())==carrots
                slots.nth(1).tap()
                assert button('Check').is_disabled()
                assert slots.first.inner_text()==parts[0] and slots.last.inner_text()==parts[-1]
                button(parts[1]).press('Enter')
            assert slots.all_inner_texts()==parts
            assert q['word'] in panel.locator('.ss-proof').inner_text()
            tap('Check')
            if q['bonus']:
                layout('compare')
                assert int(page.locator('#buddy-carrots').inner_text())==carrots
                bonus=q['bonus']
                assert panel.locator('.ss-cue').inner_text()==bonus['prompt']
                if year==4 and i==3:
                    capture('compare')
                if i==0:
                    bad=next(p for p in bonus['options'] if p!=bonus['key'])
                    tap(bad)
                    assert button(bad).is_disabled()
                    assert int(page.locator('#buddy-carrots').inner_text())==carrots
                tap(bonus['key'])
            layout('done')
            assert panel.locator('.ss-ticket mark').all_inner_texts()==[q['letters'],q['letters']]
            assert panel.locator('.ss-finished .ss-context').inner_text()==q['context'].replace('___',q['word'])
            assert q['finishNote'] in panel.locator('.ss-finished').inner_text()
            carrots+=1
            assert int(page.locator('#buddy-carrots').inner_text())==carrots
            assert int(page.locator('#buddy-stars').inner_text())==stars
            tap('Start the checks' if i==0 else 'Next pair' if i<3 else 'See my labels')
        stars+=1
        assert int(page.locator('#buddy-stars').inner_text())==stars
        assert ('1 of 3' if width==320 else '3 of 3') in page.locator('.english-end').inner_text()
        assert page.locator('.gear-spelling-studio').is_visible()==(width==390)
        assert panel.locator('.ss-label').count()==4
        for i,q in enumerate(decks[str(year)]):
            panel.locator('.ss-label').nth(i).tap()
            assert q['clue'].replace('___',q['model']) in panel.locator('.ss-notes').inner_text()
            assert q['context'].replace('___',q['word']) in panel.locator('.ss-notes').inner_text()
        layout('done')
        if year==6:
            capture('review')
        tap('Play again')
        assert 'Practice' in panel.locator('.play-status').inner_text()
        page.locator('#back').tap()
        page.locator('#home').wait_for()
    page.reload()
    page.locator('#home a[href="#spelling-studio"]').tap()
    panel.wait_for()
    assert int(page.locator('#buddy-stars').inner_text())==4
    assert int(page.locator('#buddy-carrots').inner_text())==16
    assert not errors,errors
    ctx.close()
    print(f'{width}px Spelling Studio: menu, all levels, repeated stamps, undo, replacement, pattern checks, rewards and reload passed.')


if __name__=='__main__':
    with sync_playwright() as api:
        browser=api.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'))
        try:
            run(browser,320)
            run(browser,390)
        finally:
            browser.close()
