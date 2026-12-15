"""Exercise Firefly Word Detective on the regular Little Thinkers entries in Chromium."""
import os
from pathlib import Path
import runpy
import shutil
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
serve = runpy.run_path(str(ROOT/'tests'/'garden.mobile.py'))['serve']


def run(browser, width):
    touch = width < 500
    ctx = browser.new_context(viewport={'width':width,'height':780}, is_mobile=touch,
                              has_touch=touch, reduced_motion='reduce')
    page = ctx.new_page()
    page.set_default_timeout(5000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('requestfailed', lambda request: errors.append(request.url))
    page.route('https://detective.test/**', serve)
    page.add_init_script('Math.random=()=>0')
    entry = 'https://detective.test/dist/index.html' if width == 390 else 'https://detective.test/'
    page.goto(entry)
    catalogue = page.locator('#home a[href="#spelling"]')
    year = {320:'3', 390:'4', 1180:'6'}[width]
    page.locator('#year-level').select_option(year)
    page.wait_for_function("""() => document.querySelector('#home a[href="#spelling"] img')?.naturalWidth > 0""")
    def hit(target):
        if touch:
            target.tap()
        else:
            target.focus()
            page.keyboard.press('Enter')
    hit(catalogue)
    page.wait_for_selector('.spelling-game')
    assert page.url.endswith('#spelling'), (page.url, errors)
    game = page.locator('.spelling-game')
    lengths = game.get_by_label('Word length')
    rows = game.locator('.spell-row')
    check = game.get_by_role('button', name='Check', exact=True)
    status = game.locator('.play-status')
    result = game.locator('#spell-result')
    assert lengths.locator('option').all_text_contents() == ['4 letters','5 letters','6 letters','7 letters']
    assert lengths.input_value() == '5'
    assert rows.first.locator('.spell-tile').count() == 5
    assert 'APPLE' not in game.inner_text()
    assert game.locator('.spell-lantern-case .spell-board').count() == 1
    assert page.locator('#year-badge').inner_text() == 'YEAR ' + year

    def guess(word):
        if touch:
            for letter in word:
                game.locator(f'button[data-key="{letter}"]').tap()
            check.tap()
        else:
            page.keyboard.type(word)
            check.press('Enter')

    # A real row displays all three modes with distinct shapes and screen-reader text.
    # No blank pane appears lit before a player enters a letter.
    assert game.locator('.spell-tile.is-lit').count() == 0
    guess('ALERT')
    assert rows.first.get_attribute('aria-label') == (
        'Try 1: A: right spot, L: move it, E: move it, R: not needed, T: not needed')
    assert rows.first.locator('.spell-mark').all_text_contents() == ['✓','↔','↔','×','×']
    assert rows.first.locator('.spell-tile.is-lit').count() == 5
    assert rows.first.locator('.spell-tile').evaluate_all("""tiles=>{
      const luminance=rgb=>rgb.match(/[0-9.]+/g).slice(0,3).map(
        n=>{n=Number(n)/255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4;})
        .reduce((sum,n,i)=>sum+n*[.2126,.7152,.0722][i],0);
      const contrast=(a,b)=>(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
      return tiles.every(tile=>{
        const s=getComputedStyle(tile);
        return contrast(luminance(s.backgroundColor),luminance(s.color))>=4.5;
      });
    }""")
    if os.getenv('FIREFLY_EVIDENCE'):
        game.screenshot(path=f"{os.environ['FIREFLY_EVIDENCE']}/firefly-{width}.png")
    for word in ['CRANE','TRAIN','BREAD','BEACH','GHOST']:
        guess(word)
    assert result.inner_text() == 'The word was APPLE.'
    assert game.locator('.spell-keyboard').is_hidden()
    assert rows.last.locator('.spell-tile.is-lit').count() == 5

    def assert_board(length):
        assert rows.count() == 6
        assert rows.first.locator('.spell-tile').count() == length
        assert rows.first.evaluate('(el)=>getComputedStyle(el).gridTemplateColumns.split(" ").length') == length
        assert game.locator('.spell-board').evaluate('(el)=>el.scrollWidth<=el.clientWidth')
        assert page.evaluate('document.documentElement.scrollWidth') == width

    for length, secret in [(4,'MOON'), (5,'CRANE'), (6,'ROCKET'), (7,'PENGUIN')]:
        lengths.select_option(str(length))
        assert_board(length)
        assert status.inner_text() == 'Try 1 of 6'
        assert secret not in game.inner_text() and result.inner_text() == ''
        if length == 4:
            # Use the touch keyboard and ensure typed letters survive a declined length change.
            hit(game.locator('button[data-key="M"]'))
            lengths.select_option('6')
            assert game.get_by_text('Start a 6-letter round?', exact=False).is_visible()
            hit(game.get_by_role('button',name='Keep playing'))
            assert lengths.input_value() == '4'
            assert rows.first.locator('.spell-letter').first.inner_text() == 'M'
            for letter in 'OON':
                hit(game.locator(f'button[data-key="{letter}"]'))
        elif length == 7:
            # Seven-letter Hard mode blocks a valid word when it abandons a confirmed tile.
            hit(game.get_by_role('button',name='Hard mode', exact=True))
            page.keyboard.type('PENDANT')
            check.press('Enter')
            assert status.inner_text() == 'Try 2 of 6'
            page.keyboard.type('PANTHER')
            check.press('Enter')
            assert 'Keep E in spot 2' in game.locator('.spell-message').inner_text()
            assert status.inner_text() == 'Try 2 of 6'
            page.keyboard.type(secret)
        else:
            page.keyboard.type(secret)
        check.press('Enter')
        assert ('You got it! ' + secret) in result.inner_text()
        assert game.get_by_role('button',name='Play again').is_visible()

    lengths.select_option('4')
    assert_board(4)
    page.keyboard.type('FISH')
    check.press('Enter')
    lengths.select_option('7')
    assert_board(4)
    hit(game.get_by_role('button',name='Start new round'))
    assert_board(7)
    assert status.inner_text() == 'Try 1 of 6'
    assert result.inner_text() == ''
    assert not errors, errors
    ctx.close()
    print(f'{width}px Firefly Word Detective: all lengths, six-guess limit, marks, contrast, Hard mode, reset protection and layout passed.')


if __name__ == '__main__':
    with sync_playwright() as api:
        browser = api.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'))
        for width in [1180, 320, 390]:
            run(browser, width)
        browser.close()
