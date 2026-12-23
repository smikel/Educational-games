"""Run Standard and Challenge from the Little Thinkers home page (Playwright/Chromium)."""
import json
import os
from pathlib import Path
import runpy
import subprocess
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
serve = runpy.run_path(str(ROOT / 'tests/catalogue.mobile.py'))['serve']
CASE_ROWS = json.loads(subprocess.check_output([
    'node', '--input-type=module', '-e', """
    import { sleuthChallengePools } from './dist/english-sleuth-challenge.mjs';
    console.log(JSON.stringify(sleuthChallengePools.flat()));
    """
], cwd=ROOT))
BY_LINES = {tuple(row[0]): row for row in CASE_ROWS}


def play(browser, width, link):
    touch = width < 500
    with browser.new_context(viewport={'width': width, 'height': 744}, is_mobile=touch, has_touch=touch) as context:
        page = context.new_page()
        page.set_default_timeout(6000)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.route('https://sleuth-challenge.test/**', serve)
        page.goto('https://sleuth-challenge.test/' + link)
        hit = lambda locator: locator.tap() if touch else locator.press('Enter')
        search = page.get_by_role('searchbox')
        level = page.locator('#game-difficulty')
        game = page.locator('.sleuth-game')

        def enter(year):
            page.locator('#year-level').select_option(str(year))
            search.fill('Story Sleuth')
            hit(page.get_by_role('link', name='Story Sleuth', exact=False))

        def answer(value):
            control = game.get_by_role('button', name=value, exact=True)
            expect(control).to_be_visible()
            hit(control)

        enter(4)
        expect(game.locator('.play-status')).to_contain_text('Practice')
        standard_before = page.evaluate('localStorage.getItem("little-thinkers-seen-v1:sleuth:cases:4")')
        assert len(json.loads(standard_before)) == 6
        level.select_option('challenge')
        hit(page.get_by_role('button', name='Start round', exact=True))
        expect(page.locator('#year-badge')).to_have_text('YEAR 4')
        expect(game).to_have_accessible_name('Story Sleuth')
        visited = set()
        for i in range(6):
            expect(game.locator('.play-status')).to_contain_text('Practice' if not i else 'Check ' + str(i*2-1) + ' of 10')
            lines = tuple(game.locator('.english-line').all_inner_texts())
            assert lines not in visited
            visited.add(lines)
            _, question, correct, _, _, pair, _, explain = BY_LINES[lines]
            expect(game.locator('.english-question')).to_have_text(question)
            answer(correct)
            hit(game.get_by_role('button', name='Find the clue', exact=True))
            expect(game.locator('.english-question')).to_have_text('Which two lines work together to support your answer?')
            expect(game.locator('.sleuth-pin')).to_have_text('Answer ' + correct)
            expect(game.locator('.english-line[data-line]')).to_have_count(4)
            for j, line in enumerate(lines):
                row = game.locator('.english-line[data-line]').nth(j)
                expect(row).to_contain_text(line)
            assert page.evaluate('document.documentElement.scrollWidth') == width
            assert game.locator('button:visible').evaluate_all('buttons => buttons.every(b => b.offsetHeight >= 44)')
            label = 'Lines ' + ' and '.join(str(j+1) for j in pair)
            if i == 1:
                wrong = next(x for x in game.locator('.evidence button').all_inner_texts() if x != label)
                answer(wrong)
                expect(game.get_by_role('status')).to_contain_text('Try again.')
            answer(label)
            expect(game.locator('.sleuth-pin').first).to_have_text('Answer ' + correct)
            for j, clue in enumerate(pair):
                expect(game.locator('.sleuth-pin').nth(j+1)).to_have_text('Clue · line ' + str(clue+1) + ' ' + lines[clue])
            expect(game.get_by_role('status')).to_have_text(explain)
            next_button = game.locator('.primary-btn')
            expect(next_button).to_be_focused()
            hit(next_button)

        expect(game.get_by_role('heading', name='Cases closed!')).to_be_visible()
        expect(game.locator('.english-end')).to_contain_text('9 of 10 checks solved without help.')
        expect(page.locator('#buddy-stars')).to_have_text('1')
        expect(page.locator('#buddy-carrots')).to_have_text('12')
        reviews = game.locator('.sleuth-files details')
        expect(reviews).to_have_count(5)
        hit(reviews.first.locator('summary'))
        expect(reviews.first.locator('.sleuth-pin')).to_have_count(3)
        snapshot = page.evaluate('JSON.parse(localStorage.getItem("little-thinkers-seen-v1:sleuth:cases:4:challenge"))')
        assert len(snapshot) == 6 and len(set(snapshot)) == 6
        assert page.evaluate('localStorage.getItem("little-thinkers-seen-v1:sleuth:cases:4")') == standard_before
        level.select_option('default')
        hit(page.get_by_role('button', name='Start round', exact=True))
        expect(game.locator('.play-status')).to_contain_text('Practice')
        assert tuple(game.locator('.english-line').all_inner_texts()) not in BY_LINES
        assert page.evaluate('JSON.parse(localStorage.getItem("little-thinkers-seen-v1:sleuth:cases:4:challenge"))') == snapshot
        assert not errors, errors
        print(f'{width}px: catalogue to Challenge, paired clues, 10 checks, five reviews, one star and separate Standard history passed.')


if __name__ == '__main__':
    with sync_playwright() as api:
        browser = api.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None)
        try:
            for width, link in [(320, ''), (390, 'dist/index.html'), (1280, '')]:
                play(browser, width, link)
        finally:
            browser.close()
