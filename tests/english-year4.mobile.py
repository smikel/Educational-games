"""Optional browser check: python tests/english-year4.mobile.py with Chromium + Playwright."""
import json
import os
from pathlib import Path
import runpy
import shutil
import subprocess
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
serve = runpy.run_path(str(ROOT / 'tests' / 'english.mobile.py'))['serve']
BANK = json.loads(subprocess.check_output([
    'node', '--input-type=module', '-e',
    """import {words, storyPools} from './dist/english-year4.mjs';
    import {clauseBank} from './dist/english-clause.mjs';
    console.log(JSON.stringify({words, storyPools, clauseBank}))"""
], cwd=ROOT))
WORDS = {text: answer for group in BANK['words'].values() for text, answer, *_ in group}
CASES = {q: (right, lines[index]) for group in BANK['storyPools']
         for lines, q, right, _, _, index, *_ in group}
PAIRS = {('Explain why ' + a + '.' if kind == 'why' else 'First, ' + a + '. Then ' + b + '.'): (a, b, kind)
         for kind, group in BANK['clauseBank'].items() for a, b in group}

def run(browser, width):
    context = browser.new_context(viewport={'width':width, 'height':700 if width == 320 else 844},
                                  is_mobile=True, has_touch=True, reduced_motion='reduce')
    page = context.new_page()
    page.set_default_timeout(4500)
    issues = []
    page.on('pageerror', lambda error: issues.append(str(error)))
    page.on('requestfailed', lambda req: issues.append(req.url))
    page.route('http://little.test/**', serve)
    page.goto('http://little.test/')
    sel = page.locator('#year-level')
    assert sel.input_value() == '3'
    assert not page.locator('a[href="#clause"]').is_visible()
    sel.select_option('4')
    page.reload()
    assert sel.input_value() == '4'
    carrots, stars = 0, 0
    def tap(label):
        page.get_by_role('button', name=label, exact=True).tap()
    def check_layout():
        assert page.evaluate('document.documentElement.scrollWidth') == width
        assert page.locator('.english-game button:visible').evaluate_all(
            '(xs) => xs.every(x => { const b=x.getBoundingClientRect();return b.width>=44 && b.height>=44 })')
    for route, steps in [('workshop',12), ('sleuth',12), ('clause',12)]:
        page.locator('a[href="#' + route + '"]').first.tap()
        page.wait_for_selector('.english-question')
        for index in range(steps):
            check_layout()
            question = page.locator('.english-question').inner_text()
            if index == 3 and width == 320:
                tap('Hint')
                assert page.locator('.english-feedback').inner_text()
            if route == 'clause':
                a, b, kind = PAIRS[question]
                join = 'because' if kind == 'why' else 'before'
                tap(a)
                assert page.get_by_role('button', name='Check', exact=True).is_disabled()
                tap('Undo')
                if index == 0 or (index == 2 and width == 320):
                    for value in [b,join,a]:
                        tap(value)
                    tap('Check')
                    assert 'try again' in page.locator('.english-feedback').inner_text()
                    assert page.get_by_role('button', name='Check', exact=True).is_disabled()
                    assert int(page.locator('#buddy-carrots').inner_text()) == carrots
                    tap('Clear')
                trial = [a,join,b] if index < 2 else [join,b,a] if kind == 'why' else ['after',a,b]
                for value in trial:
                    tap(value)
                if index >= 2:
                    assert ',' in page.locator('.clause-build').inner_text()
                tap('Check')
                assert page.locator('.clause-build.solved').inner_text().endswith('.')
            else:
                if route == 'workshop':
                    answer = WORDS[page.locator('.english-context').inner_text()]
                elif index % 2 == 0:
                    assert page.locator('.english-line').count() == 4
                    answer, evidence = CASES[question]
                else:
                    answer = evidence
                if index == 0 or (index == 2 and width == 320):
                    choices = page.locator('.english-option')
                    miss = next(i for i, txt in enumerate(choices.all_inner_texts()) if txt != answer)
                    choices.nth(miss).tap()
                    assert choices.nth(miss).is_disabled()
                tap(answer)
            carrots += 1
            assert int(page.locator('#buddy-carrots').inner_text()) == carrots
            assert int(page.locator('#buddy-stars').inner_text()) == stars
            assert page.locator('.english-feedback.solved').inner_text()
            check_layout()
            page.locator('.english-game .primary-btn').tap()
        stars += 1
        assert int(page.locator('#buddy-stars').inner_text()) == stars
        total = steps - 2
        assert f'{total - (2 if width == 320 else 0)} of {total}' in page.locator('.english-end').inner_text()
        if width == 390:
            assert page.locator('#buddy').get_attribute('data-outfit') == route
            assert page.locator('.gear-' + route).is_visible()
        else:
            assert not page.locator('#buddy-closet').is_visible()
        tap('Play again')
        assert 'Practice' in page.locator('.english-game .play-status').inner_text()
        page.locator('#back').tap()
        page.wait_for_selector('#home')
    sel.select_option('3')
    assert not page.locator('a[href="#clause"]').is_visible()
    page.locator('a[href="#sleuth"]').first.tap()
    page.wait_for_selector(".english-line")
    assert page.locator('.english-line').count() == 3
    assert int(page.locator('#buddy-carrots').inner_text()) == 36
    assert int(page.locator('#buddy-stars').inner_text()) == 3
    assert not issues, issues
    print(f'{width}px touch: Year 4 menu, three full English rounds, corrections, scoring, replay and return to Year 3 passed.')
    context.close()

if __name__ == '__main__':
    with sync_playwright() as api:
        browser = api.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'))
        try:
            run(browser, 320)
            run(browser, 390)
        finally:
            browser.close()
