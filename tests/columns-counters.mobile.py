"""Run with Python Playwright and CHROMIUM_PATH; no live network is needed."""
import os
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
# Known answers independent of the question generator. The extension starts
# with 402 − 178 as its fourth sum, then 401 − 122 on the next draw.
DRAWS = [0, .18] + [0] * 14 + [0, .65, .75]
EASY = [
    ('22 + 12 = 34', [4, 3]), ('25 + 15 = 40', [0, 1, 4]),
    ('46 − 12 = 34', [4, 3]), ('42 − 15 = 27', [3, 12, 7, 2]),
    ('111 + 111 = 222', [2, 2, 2]),
]
HARD = [
    ('25 + 15 = 40', [0, 1, 4]), ('51 − 15 = 36', [4, 11, 6, 3]),
    ('252 + 154 = 406', [6, 0, 1, 4]), ('402 − 178 = 224', [3, 9, 12, 4, 2, 2]),
    ('401 − 122 = 279', [3, 9, 11, 9, 7, 2]),
]
MIME = {'.html':'text/html','.mjs':'application/javascript','.css':'text/css','.svg':'image/svg+xml'}

def serve(route):
    name = urlparse(route.request.url).path.lstrip('/') or 'index.html'
    if name == 'dist/': name = 'dist/index.html'
    file = (ROOT / name).resolve()
    if not (file == ROOT/'index.html' or file.parent == ROOT/'dist') or not file.is_file():
        return route.abort()
    route.fulfill(path=file,content_type=MIME[file.suffix])

def run(browser,width):
    touch = width < 500
    context = browser.new_context(viewport={'width':width,'height':760}, has_touch=touch,
                                  is_mobile=touch, reduced_motion='reduce')
    page = context.new_page()
    page.set_default_timeout(5000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('requestfailed', lambda request: errors.append(request.url))
    page.route('http://columns.test/**', serve)
    page.add_init_script('Math.random=()=>window.draws?.shift() ?? 0;')
    page.goto('http://columns.test/' + ('dist/' if width == 390 else ''))
    def hit(target):
        target.tap() if touch else target.press('Enter')
    def press(label):
        hit(page.get_by_role('button', name=label, exact=True))
    def tally():
        return [int(n) for n in page.locator('.counter-bin').evaluate_all('bins => bins.map(b => b.dataset.count)')]
    def verify_layout():
        assert page.evaluate('document.documentElement.scrollWidth') == width
        assert page.locator('#game button:visible').evaluate_all('''buttons => buttons.every(b => {
            const r = b.getBoundingClientRect();
            return r.width >= 44 && r.height >= 44;
        })''')
        assert page.locator('.parcel').evaluate_all('ps => ps.every(p => p.scrollWidth <= p.clientWidth)')
        for i,n in enumerate(tally()):
            bin_ = page.locator('.counter-bin').nth(i)
            assert bin_.locator('.parcel').count() == n
            assert bin_.locator('.packed .parcel').count() == (10 if n >= 10 else 0)
    def enter(number):
        if touch:
            for digit in str(number): press(digit)
            press('Check box')
        else:
            assert page.locator('.column-box.selected:focus').count() == 1
            for digit in str(number): page.keyboard.press(digit)
            page.keyboard.press('Enter')

    link = page.get_by_role('link', name='Column Maths', exact=False).first
    assert link.locator('img').evaluate('img => img.complete && img.naturalWidth > 0 && img.alt === ""')
    hit(link)
    page.locator('.column-board').wait_for()
    assert page.locator('.column-counters').is_hidden()
    assert page.locator('.parcel-depot').is_visible()
    assert page.locator('#buddy').evaluate("b => getComputedStyle(b).position != 'sticky'")
    press('Show counters')
    assert tally() == [0,2,4]
    press('4')
    press('Hide counters')
    assert page.locator('.column-box.selected').inner_text() == '4'
    press('Show counters')
    press('Erase')
    for mode,round_ in enumerate([EASY * 2, HARD * 2]):
        for qi,(equation,entries) in enumerate(round_):
            assert f'Sum {qi+1} of 10' in page.locator('.play-status').inner_text()
            assert page.locator('#buddy-stars').inner_text() == str(mode)
            if mode == 0 and qi == 1:
                assert tally() == [0,2,10]
                verify_layout()
                press('Group 10 ones into 1 ten')
                assert tally() == [0,3,0]
                assert 'moves left' in page.locator('.counter-message').inner_text()
                press('Reset counters')
                assert tally() == [0,2,10]
                press('Group 10 ones into 1 ten')
            if mode == 0 and qi == 3:
                assert tally() == [0,4,2]
                press('Split 1 ten into 10 ones')
                assert tally() == [0,3,12]
                press('Take away 5 ones')
                assert tally() == [0,3,7]
            if mode == 1 and qi == 4:
                assert tally() == [4,0,1]
                press('Split 1 hundred into 10 tens')
                assert tally() == [3,10,1]
                press('Split 1 ten into 10 ones')
                assert tally() == [3,9,11]
                press('Take away 2 ones')
                assert tally() == [3,9,9]
            if not touch: page.locator('.column-box.selected').focus()
            for j,value in enumerate(entries):
                assert page.locator('.column-board button').count() == 1
                box = page.locator('.column-box.selected')
                place = page.locator('.column-head .current').text_content()
                assert box.get_attribute('aria-label').startswith(place)
                assert box.get_attribute('aria-describedby') == 'column-step-guide'
                assert page.locator('.column-task').inner_text().startswith(place.capitalize())
                assert page.locator('.counter-active').get_attribute('data-place') == place
                assert not page.get_by_role('button',name='Check box',exact=True).is_enabled()
                if mode == 0 and qi == 3 and j == 2:
                    carrots = page.locator('#buddy-carrots').inner_text()
                    enter(0)
                    assert page.locator('.column-top .crossed').count()==2
                    assert box.get_attribute('aria-label').startswith('ones answer')
                    assert page.locator('#buddy-carrots').inner_text()==carrots
                if mode == 1 and qi == 3:
                    assert page.locator('.column-board').get_attribute('aria-label') == '402 minus 178'
                    assert tally() == [[4,0,2],[3,10,2],[3,9,12],[3,9,12],[3,9,4],[3,2,4]][j]
                    assert place == ['hundreds','tens','ones','ones','tens','hundreds'][j]
                    if j == 1:
                        press('Split 1 ten into 10 ones')
                        assert tally() == [3,9,12]
                        press('Reset counters')
                        assert tally() == [3,10,2]
                        if not touch: box.focus()
                        enter(8)
                        assert tally() == [3,10,2]
                        assert page.locator('.column-notes .done').all_text_contents() == ['3']
                    if j == 3:
                        assert page.locator('.column-notes .done').all_text_contents() == ['3','9','12']
                        assert page.locator('.column-top .crossed').count() == 3
                    verify_layout()
                enter(value)
                assert page.evaluate('document.documentElement.scrollWidth') == width
            assert page.locator('.column-guide').inner_text() == equation
            if qi < len(round_)-1: press('Next sum')
        assert page.locator('#buddy-stars').inner_text() == str(mode+1)
        if not mode:
            page.evaluate('values => {window.draws=values;}', DRAWS)
            press('Try 3-digit exchanges')
    # 22 easy columns, then 26 extension columns; note entries and retries pay nothing.
    assert page.locator('#buddy-carrots').inner_text() == '48'
    page.reload()
    page.locator('.column-board').wait_for()
    assert page.get_by_role('button', name='Hide counters', exact=True).is_visible()
    assert tally() == [0,2,4]
    assert not errors,errors
    print(f'{width}px: two ten-sum rounds, 402 − 178, exchanges, retries, labels, targets and rewards passed.')
    context.close()

if __name__=='__main__':
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None)
        try:
            for width in [1280,320,390]: run(browser,width)
        finally: browser.close()
