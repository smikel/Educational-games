"""Find and launch a suitable game through the actual catalogue on a narrow screen."""
from os import getenv
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
MIME = {'.html': 'text/html', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml'}


def serve(route):
    name = urlparse(route.request.url).path.lstrip('/')
    if not name or name.endswith('/'):
        name += 'index.html'
    path = (ROOT / name).resolve()
    if (path.parent != ROOT / 'dist' and path != ROOT / 'index.html') or not path.is_file():
        return route.abort()
    route.fulfill(path=path, content_type=MIME[path.suffix])


def exercise(browser, width):
    touch = width < 500
    with browser.new_context(viewport={'width': width, 'height': 820}, has_touch=touch, is_mobile=touch) as context:
        page = context.new_page()
        page.route('https://catalogue.test/**', serve)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto('https://catalogue.test/')
        year = page.locator('#year-level')
        search = page.get_by_role('searchbox', name='Find a game by name or skill')
        status = page.get_by_role('status').and_(page.locator('#catalogue-status'))
        maths = page.get_by_role('button', name='Maths', exact=True)
        english = page.get_by_role('button', name='English', exact=True)
        puzzles = page.get_by_role('button', name='Puzzles', exact=True)
        all_games = page.get_by_role('button', name='All', exact=True)
        found = page.locator('.game-catalogue a:visible')
        hit = lambda locator: locator.tap() if touch else locator.click()

        expect(all_games).to_have_attribute('aria-pressed', 'true')
        assert found.count() >= 30
        assert page.evaluate('document.documentElement.scrollWidth') == width
        expect(page.get_by_role('link', name='Mix it up', exact=False)).to_be_visible()

        hit(english)
        expect(english).to_have_attribute('aria-pressed', 'true')
        expect(page.get_by_role('heading', name='Choose an English game')).to_be_visible()
        expect(page.get_by_role('heading', name='Choose a maths game')).to_be_hidden()
        search.fill('wordle')
        expect(found).to_have_count(1)
        expect(status).to_have_text('1 learning game for Year 3')
        hit(found)
        expect(page.get_by_role('heading', name='Word Detective')).to_be_visible()
        hit(page.locator('#back'))
        expect(search).to_have_value('wordle')
        expect(english).to_have_attribute('aria-pressed', 'true')
        hit(page.get_by_role('button', name='Clear search'))
        expect(search).to_be_focused()
        expect(search).to_have_value('')
        assert found.count() > 1

        hit(maths)
        search.fill('market')
        expect(found).to_have_count(0)
        expect(status).to_contain_text('No matches')
        year.select_option('6')
        expect(found).to_have_count(1)
        expect(found).to_contain_text('Garden Market')
        search.fill('borrowing')
        expect(found).to_have_count(1)
        expect(found).to_contain_text('Column Maths')
        expect(found.locator('.catalogue-revision')).to_have_text('Year 3 review')

        hit(page.get_by_role('button', name='Clear search'))
        hit(puzzles)
        expect(puzzles).to_have_attribute('aria-pressed', 'true')
        expect(found).to_have_count(2)
        expect(status).to_have_text('2 just-for-fun puzzles')
        assert {'#sudoku', '#2048'} == set(found.evaluate_all('links => links.map(a => a.hash)'))
        page.reload()
        expect(puzzles).to_have_attribute('aria-pressed', 'true')
        expect(year).to_have_value('6')
        hit(page.locator('#home a[href="#sudoku"]'))
        expect(page.get_by_role('heading', name='Sudoku')).to_be_visible()
        expect(page.locator('#year-badge')).to_have_text('JUST FOR FUN')
        expect(page.locator('#game-level-note')).to_be_hidden()
        expect(page.locator('#buddy')).to_be_hidden()
        hit(page.locator('#back'))
        expect(page.locator('#year-badge')).to_have_text('YEAR 6')
        expect(puzzles).to_have_attribute('aria-pressed', 'true')
        hit(all_games)
        assert found.count() >= 35
        # Last eligible game used to be Sudoku with a draw near 1.
        page.evaluate('Math.random = () => 0.999999')
        hit(page.get_by_role('button', name='Surprise me'))
        expect(page.locator('#game-title')).to_have_text('Word Garden')
        expect(page.locator('#buddy')).to_be_visible()
        assert page.evaluate('document.documentElement.scrollWidth') == width
        assert not errors, errors
        print(f'{width}px: subject and skill filter, game launch, return, year eligibility and reload passed')



def exercise_return(browser, entry, width, height, replay):
    # Authors' fixed Year 4 progression; the real board, checks, score and
    # completion controls are still active for all ten scored challenges.
    first = [('Right', '1'), ('Obtuse', '1'), ('Straight', '2'),
             ('Reflex', '2'), ('Revolution', '4'), ('Acute', '0')]
    with browser.new_context(viewport={'width': width, 'height': height},
                             has_touch=True, is_mobile=True) as context:
        page = context.new_page()
        page.route('https://catalogue.test/**', serve)
        page.add_init_script('Math.random=()=>0;')
        page.goto('https://catalogue.test' + entry + '?year=4')
        hit = lambda parent, name: parent.get_by_role('button', name=name, exact=True).tap()
        home = page.locator('#home')
        angle = home.get_by_role('link', name='Angle Lab', exact=False)
        game = page.locator('#game')
        hit(home, 'Maths')
        if replay:
            home.get_by_role('searchbox').fill('turns')
        else:
            assert angle.evaluate("a => a.getBoundingClientRect().top > innerHeight")
        angle.tap()
        expect(page.locator('#game-title')).to_have_text('Angle Lab')
        for index, (kind, count) in enumerate([*first, *first[1:]]):
            expect(game.locator('.play-status')).to_contain_text(
                'Learn together' if not index else f'Challenge {index} of 10')
            for choice in (kind, count, 'Check'):
                hit(game, choice)
            expect(game.locator('.y3-feedback')).to_contain_text('Yes!')
            hit(game, 'Start challenges' if not index else 'Finish' if index == 10 else 'Next')
        expect(game.locator('.round-end')).to_contain_text('All 10 challenges solved!')
        if replay:
            hit(game, 'Play again')
            expect(game.locator('.play-status')).to_contain_text('Learn together')
            page.locator('#back').tap()
        else:
            game.get_by_role('link', name='Choose another game', exact=True).tap()
        expect(angle).to_be_focused()
        assert angle.evaluate("a => {const r=a.getBoundingClientRect(); return r.top>=0 && r.bottom<=innerHeight}")
        expect(home.get_by_role('button', name='Maths', exact=True)).to_have_attribute('aria-pressed', 'true')
        expect(home.get_by_role('searchbox')).to_have_value('turns' if replay else '')
        assert page.evaluate('document.documentElement.scrollWidth') == width

        # A new load has no originating catalogue card.
        page.goto('https://catalogue.test' + entry + '?year=4&direct=1#angle-lab')
        expect(page.locator('#game-title')).to_have_text('Angle Lab')
        page.locator('#back').tap()
        expect(home.get_by_role('heading', name='Ready to play?')).to_be_focused()
        assert page.evaluate('window.scrollY') == 0
        print(f'{entry} {width}×{height}: all ten, catalogue position, and direct-link fallback passed')


if __name__ == '__main__':
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=getenv('CHROMIUM_PATH') or None)
        try:
            for width in [320, 390, 1280]:
                exercise(browser, width)
            exercise_return(browser, '/', 320, 568, replay=False)
            exercise_return(browser, '/dist/', 390, 640, replay=True)
        finally:
            browser.close()
