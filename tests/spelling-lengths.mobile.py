"""Exercise Word Detective on the regular Little Thinkers entry in Chromium."""
import os
from pathlib import Path
import runpy
import shutil
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
serve = runpy.run_path(str(ROOT/'tests'/'garden.mobile.py'))['serve']


def run(browser, width):
    ctx = browser.new_context(viewport={'width':width,'height':740}, is_mobile=True,
                              has_touch=True, reduced_motion='reduce')
    page = ctx.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('requestfailed', lambda request: errors.append(request.url))
    page.route('https://detective.test/**', serve)
    page.add_init_script('Math.random=()=>0')
    page.goto('https://detective.test/')
    page.locator('#home a[href="#spelling"]').tap()
    page.wait_for_url('**/#spelling')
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
            game.locator('button[data-key="M"]').tap()
            lengths.select_option('6')
            assert game.get_by_text('Start a 6-letter round?', exact=False).is_visible()
            game.get_by_role('button',name='Keep playing').tap()
            assert lengths.input_value() == '4'
            assert rows.first.locator('.spell-letter').first.inner_text() == 'M'
            for letter in 'OON':
                game.locator(f'button[data-key="{letter}"]').tap()
        elif length == 7:
            # Seven-letter Hard mode blocks a valid word when it abandons a confirmed tile.
            game.get_by_role('button',name='Hard mode', exact=True).tap()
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
    game.get_by_role('button',name='Start new round').tap()
    assert_board(7)
    assert status.inner_text() == 'Try 1 of 6'
    assert result.inner_text() == ''
    assert not errors, errors
    ctx.close()
    print(f'{width}px Word Detective: all lengths, touch + keyboard, Hard mode, reset protection and layout passed.')


if __name__ == '__main__':
    with sync_playwright() as api:
        browser = api.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'))
        for width in [320, 390]:
            run(browser, width)
        browser.close()
