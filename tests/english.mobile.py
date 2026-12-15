"""Optional Chromium touch test: python tests/english.mobile.py (requires playwright)."""
import json
import os
from pathlib import Path
import shutil
import subprocess
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / 'dist'
BANK = json.loads(subprocess.check_output([
    'node', '--input-type=module', '-e',
    "import * as bank from './dist/english-year3.mjs'; console.log(JSON.stringify(bank))"
], cwd=ROOT))
PREFIX = {text: prefix + '-' for group in BANK['workshop']['prefix'].values() for prefix, base, text in group}
SUFFIX = {text: (base[:-1] if base.endswith('e') else base+base[-1]) + 'ing'
          for group in BANK['workshop']['suffix'].values() for base, text, *_ in group}
CASES = {q: (right, lines[index]) for group in BANK['cases'].values()
         for lines, q, right, _, _, index, *_ in group}

def serve(route):
    path = urlparse(route.request.url).path.strip('/') or 'index.html'
    file = (DIST / path).resolve()
    if file.parent != DIST or not file.is_file():
        return route.abort()
    mime = {'.html': 'text/html', '.mjs': 'application/javascript', '.css': 'text/css', '.svg': 'image/svg+xml'}
    route.fulfill(path=file, content_type=mime[file.suffix])

def run(browser, width):
    ctx = browser.new_context(viewport={'width':width, 'height':700 if width==320 else 844},
                              is_mobile=True, has_touch=True, reduced_motion='reduce')
    page = ctx.new_page()
    page.set_default_timeout(3500)
    problems = []
    page.on('pageerror', lambda e: problems.append(str(e)))
    page.on('requestfailed', lambda req: problems.append(req.url))
    page.route('http://little.test/**', serve)
    page.goto('http://little.test/')
    carrots, stars = 0, 0
    for route, steps in [('workshop', 12), ('sleuth', 12)]:
        page.locator(f'a[href="#{route}"]').first.tap()
        page.wait_for_selector('.english-question')
        hint = width == 320
        for idx in range(steps):
            prompt = page.locator('.english-question').inner_text()
            if route == 'workshop':
                sentence = page.locator('.english-context').inner_text()
                correct = PREFIX.get(sentence) or SUFFIX[sentence]
            elif idx % 2 == 0:
                correct, evidence = CASES[prompt]
            else:
                correct = evidence
            candidates = page.locator('.english-option')
            assert correct in candidates.all_inner_texts(), (correct, candidates.all_inner_texts())
            assert page.evaluate('document.documentElement.scrollWidth') == width
            assert candidates.evaluate_all('(xs) => xs.every(x => { const b=x.getBoundingClientRect();return b.width>=44 && b.height>=44 })')
            if idx == 0 or (idx == 2 and hint):
                wrong = next(i for i, val in enumerate(candidates.all_inner_texts()) if val != correct)
                candidates.nth(wrong).tap()
                assert candidates.nth(wrong).is_disabled()
                assert 'Try again' in page.locator('.english-feedback').inner_text()
                assert int(page.locator('#buddy-carrots').inner_text()) == carrots
            if idx == 3 and hint:
                page.get_by_role('button', name='Hint', exact=True).tap()
                assert page.locator('.english-feedback').inner_text()
            page.get_by_role('button', name=correct, exact=True).tap()
            carrots += 1
            assert int(page.locator('#buddy-carrots').inner_text()) == carrots
            assert page.locator('.english-feedback.solved').inner_text()
            assert page.locator('.english-option:enabled').count() == 0
            assert int(page.locator('#buddy-stars').inner_text()) == stars
            assert page.evaluate('document.documentElement.scrollWidth') == width
            page.locator('.english-game .primary-btn').tap()
        stars += 1
        assert int(page.locator('#buddy-stars').inner_text()) == stars
        checks = steps - 2
        assert f'{checks - (2 if hint else 0)} of {checks}' in page.locator('.english-end').inner_text()
        if hint:
            assert not page.locator('#buddy-closet').is_visible()
        else:
            assert page.locator('#buddy').get_attribute('data-outfit') == route
            assert page.locator('.gear-'+route).is_visible()
        page.get_by_role('button', name='Play again').tap()
        assert 'Practice' in page.locator('.english-game .play-status').inner_text()
        assert not page.locator('#buddy-prize').is_visible()
        page.locator('#back').tap()
        page.wait_for_selector('#home')
    page.reload()
    page.locator('a[href="#spelling"]').first.tap()
    page.wait_for_selector('.spell-row')
    assert page.locator('.spell-row').count() == 6
    assert page.locator('.spell-row').first.locator('.spell-tile').count() == 5
    assert int(page.locator('#buddy-carrots').inner_text()) == 24
    assert int(page.locator('#buddy-stars').inner_text()) == 2
    assert not problems, problems
    print(f'{width}px touch: both games, practice, retries, hints/first try, outfits, navigation, reload and Word Detective passed.')
    ctx.close()

if __name__ == '__main__':
    with sync_playwright() as api:
        browser = api.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'))
        try:
            run(browser, 320)
            run(browser, 390)
        finally:
            browser.close()
