"""Play complete Pattern Pop Challenge rounds from the real catalogue at phone and desktop sizes."""
from decimal import Decimal
from os import getenv
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
MIME = {'.html': 'text/html', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml'}
KINDS = {3: ('fixed',) * 5, 4: ('fixed', 'fixed', 'growing', 'double', 'alternate'),
         5: ('fixed', 'fixed', 'growing', 'halve', 'fixed'),
         6: ('fixed', 'fixed', 'growing', 'double', 'alternate')}


def serve(route):
    path = (ROOT / (urlparse(route.request.url).path.lstrip('/') or 'index.html')).resolve()
    if (path.parent != ROOT / 'dist' and path != ROOT / 'index.html') or not path.is_file():
        return route.abort()
    route.fulfill(path=path, content_type=MIME[path.suffix])


def solve_from_tiles(tiles, kind):
    gap = tiles.index('?')
    nums = [Decimal(n) if n != '?' else None for n in tiles]
    steps = {i: right - left for i, (left, right) in enumerate(zip(nums, nums[1:]), 1)
             if left is not None and right is not None}
    following = nums[gap + 1]
    j, step = next(iter(steps.items()))
    if kind == 'double':
        answer = following / 2
    elif kind == 'halve':
        answer = following * 2
    elif kind == 'growing':
        answer = following - step * (gap + 1) / j
    elif kind == 'alternate':
        answer = following - next(v for i, v in steps.items() if i % 2 == (gap + 1) % 2)
    else:
        answer = following - step
    return gap, str(answer.normalize()) if not answer == answer.to_integral() else str(int(answer))


def exercise(browser, width, years, entry):
    touch = width < 500
    with browser.new_context(viewport={'width': width, 'height': 720}, has_touch=touch,
                             is_mobile=touch, reduced_motion='reduce') as context:
        page = context.new_page()
        page.set_default_timeout(5000)
        page.route('https://levels.test/**', serve)
        errors = []
        page.on('pageerror', lambda err: errors.append(str(err)))
        page.add_init_script("""let seed = 900; Math.random = () =>
          ((seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 2**32);""")
        page.goto('https://levels.test/' + entry)
        picker = page.locator('#difficulty-picker')
        selection = picker.get_by_label('Difficulty')
        note = picker.locator('#difficulty-note')
        start = picker.get_by_role('button', name='Start round')
        game = page.locator('#game')
        stars = page.locator('#buddy-stars')
        track = game.locator('.pattern-track')
        hit = lambda loc: loc.tap() if touch else loc.press('Enter')
        for round_number, year in enumerate(years):
            page.get_by_label('Play at').select_option(str(year))
            tile = page.locator('#home a[href="#pattern"]')
            hit(tile)
            expect(picker).to_be_visible()
            expect(selection).to_have_value('default')
            expect(note).to_contain_text(f'Year {year} · Standard')
            expect(game.locator('.pattern-tile').last).to_have_text('?')
            opening = track.get_attribute('aria-label')
            current_history = page.evaluate("y => localStorage.getItem('little-thinkers-seen-v1:pattern:' + y)", year)
            assert len(current_history) > 2
            selection.select_option('challenge')
            expect(note).to_contain_text('Start a fresh round to switch')
            expect(track).to_have_attribute('aria-label', opening)
            hit(start)
            expect(note).to_contain_text(f'Year {year} · Challenge')
            expect(start).to_be_hidden()
            expect(page.locator('#year-badge')).to_have_text(f'YEAR {year}')
            expect(stars).to_have_text(str(round_number))
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            seen = set()
            for i in range(10):
                expect(game.locator('.play-status')).to_have_text(f'Pattern {i + 1} of 10')
                options = game.get_by_role('group', name='Choose the missing number')
                expect(options.get_by_role('button')).to_have_count(4)
                tiles = game.locator('.pattern-tile').all_text_contents()
                assert len(tiles) == 6 and tuple(tiles) not in seen
                seen.add(tuple(tiles))
                gap, answer = solve_from_tiles(tiles, KINDS[year][i % 5])
                assert gap == 0 if i < 5 else 1 <= gap <= 4
                expect(track).to_have_attribute('aria-label', ', '.join('missing number' if n == '?' else n for n in tiles))
                if i == 0:
                    wrong = next(n for n in options.get_by_role('button').all_text_contents() if n != answer)
                    hit(options.get_by_role('button', name=wrong, exact=True))
                    expect(game.get_by_role('status')).to_contain_text('Try again')
                    expect(game.locator('.play-status')).to_have_text('Pattern 1 of 10')
                hit(options.get_by_role('button', name=answer, exact=True))
                expect(game.get_by_role('status')).to_contain_text(answer + ' fits the pattern')
                hit(game.get_by_role('button', name='Finish' if i == 9 else 'Next puzzle'))
            expect(game.locator('.round-end')).to_contain_text('9 without hints or retries')
            expect(stars).to_have_text(str(round_number + 1))
            assert page.evaluate("y => localStorage.getItem('little-thinkers-seen-v1:pattern:' + y)", year) == current_history
            assert len(page.evaluate("y => JSON.parse(localStorage.getItem('little-thinkers-seen-v1:pattern:' + y + ':challenge'))", year)) == 10
            hit(game.get_by_role('button', name='Play again'))
            expect(selection).to_have_value('challenge')
            expect(game.locator('.play-status')).to_have_text('Pattern 1 of 10')
            assert tuple(game.locator('.pattern-tile').all_text_contents()) not in seen
            selection.select_option('default')
            hit(start)
            expect(note).to_contain_text(f'Year {year} · Standard')
            expect(game.locator('.pattern-tile').last).to_have_text('?')
            hit(page.locator('#back'))
            expect(tile).to_be_focused()
        hit(page.locator('#home a[href="#clock"]'))
        expect(page.locator('#game-title')).to_have_text('Clock Quest')
        expect(picker).to_be_hidden()
        hit(page.locator('#back'))
        expect(page.get_by_label('Play at')).to_be_visible()
        hit(page.locator('#home a[href="#sudoku"]'))
        expect(page.locator('#game-title')).to_have_text('Sudoku')
        expect(picker).to_be_hidden()
        expect(page.locator('#year-badge')).to_have_text('JUST FOR FUN')
        expect(page.locator('#buddy')).to_be_hidden()
        assert not errors, errors
        print(f'{width}px: {entry or "root"} Years {years}, default-to-challenge, ten solved, rewards, replay, switch back and free play passed')


if __name__ == '__main__':
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=getenv('CHROMIUM_PATH') or None)
        try:
            exercise(browser, 1280, (3,4,5,6), '')
            exercise(browser, 320, (4,), '')
            exercise(browser, 390, (6,), 'dist/index.html')
        finally:
            browser.close()
