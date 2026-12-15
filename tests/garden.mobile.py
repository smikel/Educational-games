"""Chromium touch test for Bunny's earned decorations and game discovery."""
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
import os

ROOT = Path(__file__).resolve().parents[1]
MIME = {'.html': 'text/html', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml'}

def serve(route):
    name = urlparse(route.request.url).path.lstrip('/') or 'index.html'
    file = (ROOT / name).resolve()
    if not (file == ROOT / 'index.html' or file.parent == ROOT / 'dist') or not file.is_file():
        return route.abort()
    route.fulfill(path=file, content_type=MIME[file.suffix])

def run(browser, width):
    ctx = browser.new_context(viewport={'width':width,'height':760}, is_mobile=True,
                              has_touch=True, reduced_motion='reduce')
    page = ctx.new_page()
    page.route('https://garden.test/**', serve)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script("""if(!sessionStorage.seeded){
      localStorage.setItem('little-thinkers-bunny-v1',JSON.stringify({
        carrots:6, stars:2, closet:['spelling'], outfit:'spelling'
      }));
      localStorage.setItem('little-thinkers-garden-games-v1', JSON.stringify(['pattern','match']));
      sessionStorage.seeded='true';
    }
    Math.random=()=>0;
    """)
    page.goto('https://garden.test/')
    assert page.locator('#garden-home-status').inner_text() == '1 of 6 decorations earned'
    page.get_by_role('link',name='Bunny’s Garden',exact=True).tap()
    page.locator('.garden-scene').wait_for()
    assert page.locator('#buddy-stars').inner_text() == '2'
    assert page.locator('#buddy').get_attribute('data-outfit') == 'spelling'
    assert page.locator('.garden-locked',has_text='Butterflies').inner_text().endswith('2/3 different games')
    flowers = page.get_by_role('button',name='Flower pot In the garden')
    flowers.tap()
    assert not page.locator('[data-plot="flowers"]').is_visible()
    page.reload()
    page.locator('.garden-scene').wait_for()
    assert not page.locator('[data-plot="flowers"]').is_visible()
    page.get_by_role('button',name='Flower pot On the shelf').tap()
    assert page.locator('[data-plot="flowers"]').is_visible()
    page.locator('#back').tap()
    page.locator('#home').wait_for()
    page.get_by_role('button',name='Surprise me').tap()
    page.locator('.equation').wait_for()
    assert page.locator('#game-title').inner_text() == 'Missing Number'
    for pos in range(10):
        assert page.locator('#buddy-stars').inner_text() == '2'
        a,op,b,eq,c = page.locator('.equation').locator('span').all_inner_texts()
        val = (int(c)-int(a) if op=='+' else int(a)-int(c)) if b=='?' else (int(c)-int(b) if op=='+' else int(c)+int(b))
        opts = page.get_by_role('group',name='Choose the missing number')
        if pos == 0:
            next(x for x in opts.get_by_role('button').all() if x.inner_text() != str(val)).tap()
            assert page.locator('#buddy-carrots').inner_text() == '6'
        opts.get_by_role('button',name=str(val),exact=True).tap()
        if pos < 9:
            page.get_by_role('button',name='Next puzzle').tap()
    assert page.locator('#buddy-stars').inner_text() == '3'
    assert page.locator('#buddy-carrots').inner_text() == '16'
    assert page.locator('#buddy').get_attribute('data-outfit') == 'spelling'
    assert 'Butterflies' in page.locator('#buddy-garden-link').inner_text()
    page.locator('#buddy-garden-link').tap()
    page.locator('.garden-scene').wait_for()
    assert page.locator('[data-plot="wings"]').is_visible()
    assert page.locator('.garden-progress').inner_text() == '4 of 6 decorations earned'
    assert page.evaluate('document.documentElement.scrollWidth') == width
    assert page.get_by_role('button',name='Butterflies In the garden').evaluate('(b)=>b.offsetHeight') >= 44
    page.locator('#back').tap()
    page.locator('#home').wait_for()
    page.get_by_role('button',name='Surprise me').tap()
    page.locator('#game-title').wait_for()
    assert page.locator('#game-title').inner_text() != 'Missing Number'
    assert not errors, errors
    print(f'{width}px touch: legacy rewards, live round, distinct game milestone, decorating and non-repeat surprise passed.')
    ctx.close()

if __name__ == '__main__':
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None)
        try:
            for width in [320,390]: run(browser,width)
        finally:
            browser.close()
