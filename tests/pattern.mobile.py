"""Exercise the catalogue, full Pattern Pop rounds and a mixed puzzle in Chromium."""
from decimal import Decimal
from os import getenv
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
MIME = {'.html': 'text/html', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml'}
# Independently worked answers with the smallest starting values.
ANSWERS = {
    3: ('2s', [12,30,60,15,30,14,35,70,20,40]),
    4: ('doubles', [12,25,33,32,20,14,27,35,64,24]),
    5: ('common multiples', [42,18,48,3,72,49,24,51,4,84]),
    6: ('decimal', [1.2,2.5,3.3,3.2,2,1.4,2.7,3.5,6.4,2.4]),
}


def serve(route):
    path = (ROOT / (urlparse(route.request.url).path.lstrip('/') or 'index.html')).resolve()
    if (path.parent != ROOT / 'dist' and path != ROOT / 'index.html') or not path.is_file():
        return route.abort()
    route.fulfill(path=path, content_type=MIME[path.suffix])


def exercise(browser, width):
    touch = width < 500
    with browser.new_context(viewport={'width': width, 'height': 730}, has_touch=touch,
                             is_mobile=touch, reduced_motion='reduce') as context:
        page = context.new_page()
        page.set_default_timeout(5000)
        page.route('https://pattern.test/**', serve)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.add_init_script('Math.random = () => 0')
        page.goto('https://pattern.test/' + ('dist/index.html' if width == 390 else ''))
        game = page.locator('#game')
        hit = lambda loc: loc.tap() if touch else loc.press('Enter')
        press = lambda label: hit(game.get_by_role('button', name=str(label), exact=True))
        status = game.locator('.play-status')
        stars = page.locator('#buddy-stars')
        carrots = page.locator('#buddy-carrots')
        for completed, (year, (skill, answers)) in enumerate(ANSWERS.items()):
            page.locator('#year-level').select_option(str(year))
            page.get_by_role('searchbox').fill(skill)
            tile = page.locator('#home a[href="#pattern"]')
            expect(tile).to_be_visible()
            expect(tile.locator('.catalogue-revision')).to_have_count(0)
            expect(page.locator('.mix-start')).to_contain_text('Ten challenges across six')
            hit(tile)
            expect(page.locator('#game-level-note')).to_be_hidden()
            expect(page.locator('#year-badge')).to_have_text(f'YEAR {year}')
            tracks = set()
            for i, correct in enumerate(answers):
                expect(status).to_have_text(f'Pattern {i+1} of 10')
                expect(stars).to_have_text(str(completed))
                tracks.add(game.locator('.pattern-track').get_attribute('aria-label'))
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
                assert game.locator('button').evaluate_all(
                    'nodes => nodes.every(b => b.offsetHeight >= 44 && b.offsetWidth >= 44)')
                if i == 3 and year != 6:
                    press('Hint')
                    expect(game.locator('.math-feedback.hint')).to_be_visible()
                if i == 9 and year == 5:
                    expect(game.locator('.game-intro')).to_contain_text('both 3 and 4')
                    choices = game.locator('.number-choice')
                    wrong = next(n for n in choices.all_text_contents() if n != str(correct))
                    press(wrong)
                    expect(status).to_have_text('Pattern 10 of 10')
                    expect(game.locator('.math-feedback')).to_contain_text('Try again')
                expect(carrots).to_have_text(str(completed*11+i))
                press(correct)
                expect(game.locator('.math-feedback.success')).to_contain_text(f'= {correct}.')
                expect(stars).to_have_text(str(completed))
                press('Finish' if i == 9 else 'Next puzzle')
            assert len(tracks) == 10
            independent = {3:9,4:9,5:8,6:10}[year]
            expect(game.locator('.round-end')).to_contain_text(f'{independent} without hints or retries')
            expect(page.locator('#buddy-prize-detail')).to_contain_text(
                'Star glasses' if year == 6 else 'One more star')
            expect(stars).to_have_text(str(completed+1))
            hit(page.get_by_role('link', name='Choose another game'))
            expect(page.locator('#year-level')).to_be_visible()
            expect(page.locator('#year-level')).to_have_value(str(year))
            # Leave Number first, bring Pattern Pop to the front of the year's
            # eligible sources, and select the second pattern from its deck.
            page.evaluate("""year => {
                const draws = [...Array(year === 6 ? 10 : 9).fill(.999), 0, .999];
                Math.random = () => draws.shift() ?? 0;
            }""", year)
            hit(page.locator('.mix-start'))
            expect(game.locator('.mix-topic')).to_have_text('Number · Pattern Pop')
            # Mixed Practice draws the extended deck, not the standalone
            # opening deck. Work from the displayed constant-step sequence.
            terms = list(map(Decimal, game.locator('.mix-context').inner_text().split(' · ')[:-1]))
            step = terms[1] - terms[0]
            assert all(b - a == step for a, b in zip(terms, terms[1:]))
            press(format((terms[-1] + step).normalize(), 'f'))
            press('Check')
            expect(game.locator('.y3-success')).to_contain_text('Yes!')
            press('Next')
            expect(status).to_have_text('Challenge 2 of 10')
            hit(page.locator('#back'))
            expect(page.locator('#year-level')).to_be_visible()
            expect(page.locator('#year-level')).to_have_value(str(year))
        assert not errors, errors
        print(f'{width}px: Years 3–6, four ten-pattern rounds plus mixed play, hints, retries and rewards passed')


if __name__ == '__main__':
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=getenv('CHROMIUM_PATH') or None)
        try:
            for width in [1280,320,390]:
                exercise(browser, width)
        finally:
            browser.close()
