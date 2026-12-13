"""Touch checks against the repository root menu. Needs Python Playwright + Chromium."""
import json
import os
from pathlib import Path
import runpy
import shutil
import subprocess
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
serve = runpy.run_path(str(ROOT/'tests'/'garden.mobile.py'))['serve']
bank = json.loads(subprocess.check_output([
    'node', '--input-type=module', '-e', """
    import { makeStudioRound } from './dist/english-studio-rounds.mjs';
    import { labels } from './dist/english-studio-art.mjs';
    let seed = 17;
    const rng = () => (seed = (Math.imul(seed,1664525)+1013904223)>>>0)/2**32;
    const tasks = {};
    for(const y of [3,4,5,6]) for(let i=0;i<200;i++) {
      for(const q of makeStudioRound(y,rng)) tasks[q.text] = q;
    }
    console.log(JSON.stringify({tasks,labels}));"""
], cwd=ROOT))

def run(browser, width):
    context = browser.new_context(viewport={'width':width, 'height':700 if width==320 else 844},
                                  is_mobile=True, has_touch=True, reduced_motion='reduce')
    page = context.new_page()
    page.set_default_timeout(4500)
    page.route('https://studio.test/**', serve)
    issues = []
    page.on('pageerror', lambda e: issues.append(str(e)))
    page.on('requestfailed', lambda req: issues.append(req.url))
    page.on('console', lambda msg: issues.append(msg.text) if msg.type == 'error' else None)

    def by_name(name):
        return page.get_by_role('button',name=name,exact=True)
    def tap(name):
        by_name(name).tap()
    def layout():
        assert page.evaluate('document.documentElement.scrollWidth') == width
        assert page.locator('.studio-game button:visible').evaluate_all(
            '(xs) => xs.length > 0 && xs.every(x=>{const b=x.getBoundingClientRect();return b.width>=44 && b.height>=44})')
    carrots = stars = 0
    for y in [3,4,5,6]:
        page.goto(f'https://studio.test/?year={y}')
        if width == 320:
            page.get_by_role('link',name='Skills by Year',exact=True).tap()
            tap('English')
            tap('Play now')
            # The second activity links to the same game. Open the original visual row specifically.
            code = 'AC9E'+str(y)+'LA'+{3:'09',4:'10',5:'07',6:'07'}[y]
            card = page.locator('.skill-card').filter(has_text=code)
            card.get_by_role('link',name='Picture Studio',exact=True).tap()
        else:
            page.locator('#home a[href="#studio"]').first.tap()
        page.wait_for_selector('.studio-game')
        assert page.locator('#game-level-note').is_hidden()
        for i in range(4):
            text = page.locator('.studio-game .english-question').inner_text()
            q = bank['tasks'][text]
            assert q['practice'] == (i == 0)
            assert by_name('Check').is_disabled()
            assert page.locator('.studio-' + q['type']).is_visible()
            layout()
            retry = not i or (width == 320 and i == 1)
            if width == 320 and i == 2:
                tap('Hint')
                assert page.locator('.english-feedback').inner_text()
            options = page.locator('.studio-pick')
            responses = page.locator('.studio-answer')
            if y == 5:
                order = [q['alts'][int(key[-1])] for key in q['target']]
                tap(order[0])
                assert page.locator('.studio-ribbon svg').count()==1
                tap('Undo')
                assert page.locator('.studio-ribbon svg').count()==0
                for label in order:
                    tap(label)
                assert page.locator('.studio-ribbon svg').count()==3
                assert by_name('Check').is_disabled()
            elif y == 6:
                if q['type'] == 'bars':
                    rects = page.locator('.studio-bar').evaluate_all(
                        '(bars)=>bars.map(b=>b.getBoundingClientRect().toJSON())')
                    assert len(rects) == len(q['values'])
                    units = [r['height']/v for r,v in zip(rects,q['values'])]
                    assert max(units) - min(units) < .02
                    assert max(r['bottom'] for r in rects) - min(r['bottom'] for r in rects) < .1
                options.nth(q['options'].index(q['target'])).tap()
            else:
                tap(bank['labels'][q['target']])
            if retry:
                if y == 3:
                    bad = next(k for k in q['options'] if k != q['target'])
                    tap(bank['labels'][bad])
                elif y == 4:
                    tap('Wide shot' if q['answer']=='close' else 'Close-up')
                else:
                    tap(next(c for c in q['captions'] if c != q['answer']))
                tap('Check')
                assert by_name('Check').is_disabled()
                assert page.locator('.english-feedback.help').inner_text()
                assert int(page.locator('#buddy-carrots').inner_text()) == carrots
            if y == 3:
                if retry:
                    tap(bank['labels'][q['target']])
            elif y == 4:
                tap('Close-up')
                assert page.locator('.studio-viewfinder svg').count()==1
                tap('Wide shot')
                assert page.locator('.studio-viewfinder svg').count()==3
                if q['answer']=='close':
                    tap('Close-up')
            else:
                tap(q['answer'])
            layout()
            tap('Check')
            assert page.locator('.english-feedback.solved').inner_text()
            assert options.evaluate_all('(xs)=>xs.every(x=>x.disabled)')
            assert responses.evaluate_all('(xs)=>xs.every(x=>x.disabled)')
            carrots += 1
            assert int(page.locator('#buddy-carrots').inner_text()) == carrots
            assert int(page.locator('#buddy-stars').inner_text()) == stars
            page.locator('.studio-game .primary-btn').tap()
        stars += 1
        assert int(page.locator('#buddy-stars').inner_text()) == stars
        assert page.locator('.studio-print').count()==4
        assert ('1 of 3' if width==320 else '3 of 3') in page.locator('.english-end').inner_text()
        if width == 390:
            assert page.locator('#buddy').get_attribute('data-outfit') == 'studio'
            assert page.locator('.gear-studio').is_visible()
        else:
            assert page.locator('#buddy').get_attribute('data-outfit') != 'studio'
        layout()
        tap('Play again')
        assert 'Practice' in page.locator('.studio-game .play-status').inner_text()
        page.locator('#back').tap()
        page.wait_for_selector('#home')
    page.reload()
    page.locator('#home a[href="#studio"]').first.tap()
    page.wait_for_selector('.studio-game')
    assert int(page.locator('#buddy-stars').inner_text()) == 4
    assert int(page.locator('#buddy-carrots').inner_text()) == 16
    assert not issues, issues
    print(f'{width}px: four Picture Studio levels, retries, hints, framing, sequencing, evidence, gallery and saved rewards passed.')
    context.close()

if __name__ == '__main__':
    with sync_playwright() as api:
        browser = api.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'))
        try:
            run(browser, 320)
            run(browser, 390)
        finally:
            browser.close()
