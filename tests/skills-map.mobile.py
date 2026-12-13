"""Run with Python Playwright and CHROMIUM_PATH. Uses repository root HTML, not the network."""
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
import json
import os
import subprocess

ROOT = Path(__file__).resolve().parents[1]
CATALOGUE = json.loads(subprocess.check_output([
    'node', '--input-type=module', '-e',
    "import {mathsCoverage} from './dist/maths-coverage.mjs';"
    "console.log(JSON.stringify(mathsCoverage));"
], cwd=ROOT))
MIME = {'.html':'text/html','.mjs':'application/javascript','.css':'text/css','.svg':'image/svg+xml'}

def serve(route):
    name = urlparse(route.request.url).path.strip('/') or 'index.html'
    file = (ROOT / name).resolve()
    if not (file == ROOT/'index.html' or file.parent == ROOT/'dist') or not file.is_file():
        return route.abort()
    route.fulfill(path=file,content_type=MIME[file.suffix])

def run(browser,width):
    context=browser.new_context(viewport={'width':width,'height':760},is_mobile=True,has_touch=True)
    page=context.new_page()
    page.route('https://skill-map.test/**',serve)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    for year in [3,4,5,6]:
        page.goto(f'https://skill-map.test/?year={year}')
        page.get_by_role('link',name='Skills by Year',exact=True).tap()
        summary=page.locator('.skills-summary')
        summary.wait_for()
        assert f'Maths · Year {year}' in summary.inner_text()
        assert page.evaluate('document.documentElement.scrollWidth') == width
        rows = CATALOGUE[str(year)]
        assert page.locator('.skill-card').count() == len(rows)
        for status in ['playable', 'partial', 'gap', 'together']:
            expected = sum(row['status'] == status for row in rows)
            assert page.locator(f'.skill-card[data-status={status}]').count() == expected
        page.get_by_role('button',name='Still to cover').tap()
        assert page.locator('.skill-card').count() == sum(row['status'] != 'playable' for row in rows)
        assert page.locator('.skill-card[data-status=gap]').count() == sum(row['status'] == 'gap' for row in rows)
        page.get_by_role('button',name='Play now').tap()
        assert page.locator('.skill-card[data-status=gap]').count() == 0
        chance=page.get_by_role('link',name='Chance Lab',exact=True).first
        assert chance.evaluate('(el)=>el.offsetHeight')>=44
        chance.tap()
        page.get_by_role('heading',name='Chance Lab',exact=True).wait_for()
        assert page.locator('#game-level-note').is_hidden()
        page.locator('#back').tap()
        page.get_by_role('link',name='Skills by Year',exact=True).tap()
        page.get_by_role('button',name='English',exact=True).tap()
        assert f'English · Year {year}' in summary.inner_text()
        page.get_by_role('button',name='Still to cover').tap()
        assert page.locator('.skill-card[data-status=playable]').count() == 0
        assert page.locator('.skill-card[data-status=together]').count() > 0
        page.get_by_role('button',name='Play now').tap()
        page.get_by_role('link',name='Picture Studio',exact=True).first.tap()
        page.get_by_role('heading',name='Picture Studio',exact=True).wait_for()
        assert page.locator('#game-level-note').is_hidden()
        assert page.locator('#buddy-stars').inner_text() == '0'
        assert not errors,errors
    print(f'{width}px touch: all years, both subjects, status filters, correct-level routes and reward isolation passed.')
    context.close()

if __name__ == '__main__':
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None)
        try:
            for width in [320,390]: run(browser,width)
        finally: browser.close()
