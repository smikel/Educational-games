"""From repository root, run: python tests/english-year6.mobile.py (Playwright + Chromium)."""
import json
import os
from pathlib import Path
import runpy
import shutil
import subprocess
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
serve = runpy.run_path(str(ROOT / 'tests' / 'garden.mobile.py'))['serve']
bank = json.loads(subprocess.check_output([
    'node', '--input-type=module', '-e',
    """import {roots,storyPools} from './dist/english-year6.mjs';
    import {patches6} from './dist/english-stitch-year6.mjs';
    import {pressPools} from './dist/english-press.mjs';
    console.log(JSON.stringify({roots,storyPools,patches6,pressPools}))"""
], cwd=ROOT))
words = {text: answer for group in bank['roots'] for text, answer, *_ in group}
stories = {q: (answer, lines[i]) for group in bank['storyPools'] for lines, q, answer, _, _, i, *_ in group}
pieces = {topic: (lines, spare) for group in bank['patches6'] for topic, lines, _, _, spare in group}
press = {headline: line for group in bank['pressPools'] for headline, line, _ in group}

def run(browser, width):
    context = browser.new_context(viewport={'width':width, 'height':700 if width == 320 else 844},
                                  is_mobile=True, has_touch=True, reduced_motion='reduce')
    page = context.new_page()
    page.set_default_timeout(4500)
    issues = []
    page.on('pageerror', lambda e: issues.append(str(e)))
    page.on('requestfailed', lambda req: issues.append(req.url))
    page.route('https://garden.test/**', serve)
    page.goto('https://garden.test/')
    select = page.locator('#year-level')
    select.select_option('5')
    assert not page.locator('a[href="#press"]').is_visible()
    select.select_option('6')
    page.reload()
    assert select.input_value() == '6'

    def button(label):
        return page.get_by_role('button', name=label, exact=True)
    def tap(label):
        button(label).tap()
    def layout():
        assert page.evaluate('document.documentElement.scrollWidth') == width
        assert page.locator('.english-game button:visible').evaluate_all(
            '(xs) => xs.every(x => { const b=x.getBoundingClientRect();return b.width>=44 && b.height>=44 })')

    carrots = stars = 0
    printed = []
    for route, count, practice in [('press',7,3), ('workshop',12,2), ('sleuth',12,2), ('stitch',11,1)]:
        page.locator('a[href="#' + route + '"]').first.tap()
        page.wait_for_selector('.english-question')
        for i in range(count):
            layout()
            question = page.locator('.english-question').inner_text()
            retry = i == 0 or (i == practice and width == 320)
            if i == practice + 1 and width == 320:
                tap('Hint')
                assert page.locator('.english-feedback').inner_text()

            if route == 'press':
                line = press[question]
                tokens = page.locator('.press-word')
                proof = page.locator('.press-copy')
                original = proof.inner_text()
                assert button('Check').is_disabled()
                tokens.first.tap()
                assert proof.inner_text() != original
                tap('Reset')
                assert proof.inner_text() == original
                if retry:
                    tokens.nth(1).tap()
                    tap('Check')
                    assert page.locator('.english-feedback.help').inner_text()
                    assert button('Check').is_disabled()
                    assert int(page.locator('#buddy-carrots').inner_text()) == carrots
                    tap('Reset')
                for n, word in enumerate(line.split(' ')[:-1]):
                    marked = tokens.nth(n).get_attribute('aria-pressed') == 'true'
                    if marked != (',' in word):
                        tokens.nth(n).tap()
                assert proof.inner_text() == line
                if width == 390 and ' and ' in line:
                    tokens.nth(line.split(' ').index('and') - 1).tap()
                    line = line.replace(' and ', ', and ')
                assert proof.inner_text() == line
                tap('Check')
                if i >= practice:
                    printed.append(line)
                assert page.locator('.press-proof.approved').is_visible()
            elif route == 'stitch':
                lines, spare = pieces[question]
                assert page.locator('.stitch-option').count() == len(lines) + 1
                tap(spare)
                tap('Undo')
                if retry:
                    for line in [lines[0], spare, *lines[2:]]:
                        tap(line)
                    assert button(lines[1]).is_disabled()
                    tap('Check')
                    assert page.locator('.stitch-line.confirmed').count() == 1
                    assert int(page.locator('#buddy-carrots').inner_text()) == carrots
                    tap(spare)
                    tap('Clear')
                    assert page.locator('.stitch-line.confirmed').count() == 1
                for line in lines[int(retry):]:
                    tap(line)
                assert button(spare).is_disabled()
                assert page.locator('.stitch-unused').inner_text() == 'Left out'
                tap('Check')
                assert page.locator('.stitch-quilt .sewn').count() == i + 1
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
        if route == 'press':
            assert page.locator('.press-page p').all_inner_texts() == printed
            assert page.locator('.press-page h3').inner_text() == 'The Burrow Times'
        if route == 'stitch':
            assert page.locator('.stitch-quilt.finished .sewn').count() == count
        if width == 390:
            assert page.locator('#buddy').get_attribute('data-outfit') == route
            assert page.locator('.gear-' + route).is_visible()
        layout()
        tap('Play again')
        assert 'Practice' in page.locator('.english-game .play-status').inner_text()
        page.locator('#back').tap()
        page.wait_for_selector('#home')
    page.get_by_role('link', name='Bunny’s Garden', exact=True).tap()
    page.locator('.garden-scene').wait_for()
    assert page.locator('[data-plot="wings"]').is_visible()
    assert page.locator('.garden-progress').inner_text() == '5 of 14 decorations earned'
    page.locator('#back').tap()
    page.wait_for_selector('#home')
    select.select_option('5')
    assert not page.locator('a[href="#press"]').is_visible()
    page.locator('a[href="#stitch"]').first.tap()
    page.wait_for_selector('.stitch-option')
    assert page.locator('.stitch-option').count() == 3
    assert not issues, issues
    print(f'{width}px: Year 6 English, actual root entry, newspaper, hints, retries, scoring, replay, garden and Year 5 return passed.')
    context.close()

if __name__ == '__main__':
    with sync_playwright() as api:
        browser = api.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'))
        try:
            run(browser, 320)
            run(browser, 390)
        finally:
            browser.close()
