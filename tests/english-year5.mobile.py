"""Optional touch check with Python Playwright: python tests/english-year5.mobile.py."""
import json
import os
from pathlib import Path
import runpy
import shutil
import subprocess
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
serve = runpy.run_path(str(ROOT / 'tests' / 'english.mobile.py'))['serve']
bank = json.loads(subprocess.check_output([
    'node', '--input-type=module', '-e',
    """import {wordPools,storyPools} from './dist/english-year5.mjs';
    import {clauseBank5} from './dist/english-clause.mjs';
    import {patches} from './dist/english-stitch.mjs';
    console.log(JSON.stringify({wordPools,storyPools,clauseBank5,patches}))"""
], cwd=ROOT))
words = {text: answer for group in bank['wordPools'] for text, answer, *_ in group}
stories = {q: (answer, lines[i]) for group in bank['storyPools'] for lines, q, answer, _, _, i, *_ in group}
pieces = {f'Keep “{a}” as the main clause.': (a, b, 'if' if kind == 'condition' else 'although')
          for kind, group in bank['clauseBank5'].items() for a, b in group}
order = {topic: lines for group in bank['patches'] for topic, lines, *_ in group}

def run(browser, width):
    context = browser.new_context(viewport={'width':width, 'height':700 if width == 320 else 844},
                                  is_mobile=True, has_touch=True, reduced_motion='reduce')
    page = context.new_page()
    page.set_default_timeout(4500)
    issues = []
    page.on('pageerror', lambda e: issues.append(str(e)))
    page.on('requestfailed', lambda req: issues.append(req.url))
    page.route('http://little.test/**', serve)
    page.goto('http://little.test/')
    select = page.locator('#year-level')
    select.select_option('4')
    assert not page.locator('a[href="#stitch"]').is_visible()
    select.select_option('5')
    page.reload()
    assert select.input_value() == '5'
    def button(label):
        return page.get_by_role('button', name=label, exact=True)
    def tap(label):
        button(label).tap()
    def layout():
        assert page.evaluate('document.documentElement.scrollWidth') == width
        assert page.locator('.english-game button:visible').evaluate_all(
            '(xs) => xs.every(x => { const b=x.getBoundingClientRect();return b.width>=44 && b.height>=44 })')
    carrots = stars = 0
    for route, count, practice in [('workshop',12,2), ('sleuth',12,2), ('clause',12,2), ('stitch',11,1)]:
        page.locator('a[href="#' + route + '"]').first.tap()
        page.wait_for_selector('.english-question')
        for i in range(count):
            layout()
            question = page.locator('.english-question').inner_text()
            retry = i == 0 or (i == practice and width == 320)
            if i == practice + 1 and width == 320:
                tap('Hint')
                assert page.locator('.english-feedback').inner_text()
            if route == 'stitch':
                lines = order[question]
                assert page.locator('.stitch-quilt .sewn').count() == i
                tap(lines[0])
                assert button('Check').is_disabled()
                tap('Undo')
                if retry:
                    for line in [lines[0], *reversed(lines[1:])]:
                        tap(line)
                    tap('Check')
                    assert page.locator('.stitch-line.confirmed').count() == 1
                    assert int(page.locator('#buddy-carrots').inner_text()) == carrots
                    tap(lines[1])
                    tap('Clear')
                    assert page.locator('.stitch-line.confirmed').count() == 1
                for line in lines[int(retry):]:
                    tap(line)
                tap('Check')
                assert page.locator('.stitch-quilt .sewn').count() == i + 1
            elif route == 'clause':
                a, b, link = pieces[question]
                if retry:
                    for item in [a,'because',b]:
                        tap(item)
                    tap('Check')
                    assert 'try again' in page.locator('.english-feedback').inner_text()
                    tap('Clear')
                for item in ([link,b,a] if i % 2 else [a,link,b]):
                    tap(item)
                tap('Check')
            else:
                if route == 'workshop':
                    answer = words[page.locator('.english-context').inner_text()]
                elif i % 2 == 0:
                    answer, evidence = stories[question]
                else:
                    answer = evidence
                if retry:
                    candidates = page.locator('.english-option')
                    miss = next(index for index, val in enumerate(candidates.all_inner_texts()) if val != answer)
                    candidates.nth(miss).tap()
                    assert candidates.nth(miss).is_disabled()
                tap(answer)
            carrots += 1
            assert int(page.locator('#buddy-carrots').inner_text()) == carrots
            assert int(page.locator('#buddy-stars').inner_text()) == stars
            assert page.locator('.english-feedback.solved').inner_text()
            layout()
            page.locator('.english-game .primary-btn').tap()
        stars += 1
        assert int(page.locator('#buddy-stars').inner_text()) == stars
        total = count - practice
        assert f'{total - (2 if width == 320 else 0)} of {total}' in page.locator('.english-end').inner_text()
        if route == 'stitch':
            assert page.locator('.stitch-quilt.finished .sewn').count() == count
        if width == 390:
            assert page.locator('#buddy').get_attribute('data-outfit') == route
            assert page.locator('.gear-' + route).is_visible()
        tap('Play again')
        assert 'Practice' in page.locator('.english-game .play-status').inner_text()
        page.locator('#back').tap()
        page.wait_for_selector('#home')
    select.select_option('4')
    assert not page.locator('a[href="#stitch"]').is_visible()
    page.locator('a[href="#clause"]').first.tap()
    page.wait_for_selector('.clause-join')
    assert sorted(page.locator('.clause-join').all_inner_texts()) == ['after','because','before']
    assert not issues, issues
    print(f'{width}px: all four Year 5 English rounds, locked prefixes, scoring, replay and Year 4 return passed.')
    context.close()

if __name__ == '__main__':
    with sync_playwright() as api:
        browser = api.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'))
        try:
            run(browser, 320)
            run(browser, 390)
        finally:
            browser.close()
