"""Text Trails via both the root menu and Skills by Year, with real touch events."""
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
    draw = 0 if width == 320 else .999999
    decks = json.loads(subprocess.check_output([
        'node', '--input-type=module', '-e', """
        import {makeTrailRound} from './dist/english-text-trails-rounds.mjs';
        const decks = {};
        for(const year of [3,4,5,6]) decks[year]=makeTrailRound(year,()=>Number(process.argv[1]));
        console.log(JSON.stringify(decks));
        """, str(draw)
    ], cwd=ROOT))
    ctx = browser.new_context(viewport={'width': width, 'height': 700 if width==320 else 844},
                              is_mobile=True, has_touch=True, reduced_motion='reduce')
    page = ctx.new_page()
    page.set_default_timeout(4500)
    page.add_init_script('Math.random=()=>'+str(draw))
    page.route('https://trails.test/**', serve)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('requestfailed', lambda req: errors.append(req.url))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type=='error' else None)

    def button(label):
        return page.get_by_role('button', name=label, exact=True)

    def tap(label):
        button(label).tap()

    def layout():
        assert page.evaluate('document.documentElement.scrollWidth') == width
        assert page.locator('.text-trails-game button:visible').evaluate_all(
            '(nodes)=>nodes.length>0 && nodes.every(n=>{const r=n.getBoundingClientRect();return r.width>=44 && r.height>=44})')

    def capture(name):
        if os.getenv('TRAIL_SCREENSHOTS'):
            page.screenshot(path=str(Path(os.environ['TRAIL_SCREENSHOTS'])/f'trail-{width}-{name}.png'),full_page=True)

    carrots = stars = 0
    for year in [3,4,5,6]:
        page.goto(f'https://trails.test/?year={year}')
        if width == 320:
            page.get_by_role('link', name='Skills by Year', exact=True).tap()
            tap('English')
            tap('Play now')
            page.get_by_role('link', name='Text Trails', exact=True).first.tap()
        else:
            page.locator('#home a[href="#text-trails"]').tap()
        page.wait_for_selector('.text-trails-game')
        assert page.locator('#game-title').inner_text() == 'Text Trails'
        assert page.locator('#game-level-note').is_hidden()
        for i, q in enumerate(decks[str(year)]):
            sources = q['pages']
            assert page.locator('.english-question').inner_text() == q['title']
            assert page.locator('.tt-instruction').inner_text() == q['instruction']
            assert page.locator('.tt-line span:last-child').all_inner_texts() == [line for p in sources for line in p['lines']]
            assert page.locator('.tt-join').is_hidden() and button('Check').is_disabled()
            layout()
            if i==0 and year==3:
                capture('start')
            pins = [source['target'] for source in sources]
            cards = page.locator('.tt-page')

            def line(a, n):
                return cards.nth(a).locator('.tt-line').nth(n)

            # Start with B, reverse a selection, then replace just one line.
            line(1, pins[1]).tap()
            assert page.locator('.tt-join').is_hidden()
            line(1, pins[1]).tap()
            assert not page.locator('.tt-line[aria-pressed=true]').count()
            line(1, (pins[1]+1)%3).tap()
            line(1, pins[1]).tap()
            if width==320 and i==1:
                tap('Hint')
                assert page.locator('.english-feedback.help').inner_text()==q['hint']
            line(0, (pins[0]+1)%3 if i==0 else pins[0]).tap()
            layout()
            assert page.locator('.tt-option').all_inner_texts()==q['options']
            assert button('Check').is_disabled()
            if i==0:
                # Even the right conclusion earns nothing with bad evidence.
                tap(q['link'])
                tap('Check')
                assert int(page.locator('#buddy-carrots').inner_text())==carrots
                assert button('Check').is_disabled() and button('Change A').is_visible()
                assert line(1,pins[1]).get_attribute('aria-pressed')=='true'
                assert 'different line in A' in page.locator('.english-feedback').inner_text()
                tap('Change A')
                line(0,pins[0]).tap()
                assert button('Check').is_disabled()
                if year==3:
                    # Re-selecting an unchanged bad pair cannot resubmit it.
                    line(0,(pins[0]+1)%3).tap()
                    assert 'Move the pin in A' in page.locator('.english-feedback').inner_text()
                    line(0,pins[0]).tap()
                    line(1,(pins[1]+1)%3).tap()
                    tap(q['link'])
                    tap('Check')
                    assert button('Change B').is_visible()
                    assert int(page.locator('#buddy-carrots').inner_text())==carrots
                    tap('Change B')
                    line(1,pins[1]).tap()
            assert page.locator('.tt-clip span').all_inner_texts()==[s['lines'][s['target']] for s in sources]
            if i==0 or (width==320 and i==2):
                other = next(option for option in q['options'] if option!=q['link'])
                tap(other)
                tap('Check')
                assert 'Both lines fit' in page.locator('.english-feedback').inner_text()
                assert button('Check').is_disabled()
                assert int(page.locator('#buddy-carrots').inner_text())==carrots
            if i==0 and year==6:
                capture('links')
            button(q['link']).press('Enter') if i==1 else tap(q['link'])
            assert button('Check').is_enabled()
            tap('Check')
            carrots+=1
            assert int(page.locator('#buddy-carrots').inner_text())==carrots
            assert int(page.locator('#buddy-stars').inner_text())==stars
            assert page.locator('.english-feedback.solved').inner_text()==q['why']
            assert page.locator('.tt-conclusion').inner_text()==q['link']
            assert page.locator('.tt-line:disabled').count()==6
            assert page.locator('.tt-option').count()==0
            layout()
            tap('View my trail' if i==3 else 'Next pair' if i else 'Start the checks')
        stars+=1
        assert int(page.locator('#buddy-stars').inner_text())==stars
        assert ('1 of 3' if width==320 else '3 of 3') in page.locator('.english-end').inner_text()
        assert page.locator('.gear-text-trails').is_visible()==(width==390)
        assert page.locator('.tt-stop').count()==4
        for i,q in enumerate(decks[str(year)]):
            page.locator('.tt-stop').nth(i).tap()
            assert page.locator('.tt-clip span').all_inner_texts()==[p['lines'][p['target']] for p in q['pages']]
            assert page.locator('.tt-conclusion').inner_text()==q['link']
            assert page.locator('.tt-notes p').last.inner_text()==q['why']
        layout()
        if year==6:
            capture('review')
        tap('Play again')
        assert 'Practice' in page.locator('.play-status').inner_text()
        page.locator('#back').tap()
        page.wait_for_selector('#home')
    page.reload()
    page.locator('#home a[href="#text-trails"]').tap()
    page.wait_for_selector('.text-trails-game')
    assert int(page.locator('#buddy-stars').inner_text())==4
    assert int(page.locator('#buddy-carrots').inner_text())==16
    assert not errors, errors
    ctx.close()
    print(f'{width}px: Text Trails Years 3–6, evidence, reselect, correction, hint, links, review, rewards and reload passed.')


if __name__=='__main__':
    with sync_playwright() as api:
        browser = api.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'))
        try:
            run(browser, 320)
            run(browser, 390)
        finally:
            browser.close()
