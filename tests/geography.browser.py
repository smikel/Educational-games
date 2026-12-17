"""Exercise the actual beginner-to-advanced journeys via the public entry layout."""
import json
import os
from pathlib import Path
import subprocess
from urllib.parse import urlparse
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
MIME = {'.html': 'text/html', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml'}
ROUNDS = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', """
    import {geographyLevels,geographyRound} from './dist/geography-data.mjs';
    console.log(JSON.stringify(Object.fromEntries(Object.keys(geographyLevels).map(
      y=>[y,{title:geographyLevels[y].title,round:geographyRound(y,()=>0.99)}]))));
"""], cwd=ROOT))


def serve(route):
    name = urlparse(route.request.url).path.removeprefix('/Educational-games/').lstrip('/')
    if not name or name.endswith('/'):
        name += 'index.html'
    path = (ROOT / name).resolve()
    if (path.parent != ROOT / 'dist' and path != ROOT / 'index.html') or not path.is_file():
        return route.abort()
    route.fulfill(path=path, content_type=MIME[path.suffix])


def exercise(browser, width, entry):
    touch = width < 500
    with browser.new_context(viewport={'width': width, 'height': 820}, has_touch=touch, is_mobile=touch) as context:
        page = context.new_page()
        page.route('https://geography.test/**', serve)
        page.add_init_script('Math.random=()=>0.99;')
        errors = []
        external_requests = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.on('request', lambda request: external_requests.append(request.url)
                if not request.url.startswith('https://geography.test/') else None)
        page.goto('https://geography.test'+entry)
        hit = lambda locator: locator.tap() if touch else locator.click()
        button = lambda label: page.get_by_role('button', name=label, exact=True)
        choices = lambda label: page.get_by_role('group', name=label, exact=True).get_by_role('button')
        year = page.get_by_label('Play at')
        tile = page.locator('a[href="#geography"]')
        hit(button('Geography'))
        expect(page.locator('.game-catalogue a:visible')).to_have_count(1)
        for value, level in ROUNDS.items():
            year.select_option(value)
            expect(tile).to_contain_text(level['title'])
            hit(tile)
            expect(page.get_by_role('heading', name=level['title'], exact=True)).to_be_visible()
            assert page.evaluate('document.documentElement.scrollWidth') <= width
            check = button('Check')
            expect(check).to_be_disabled()
            for index, q in enumerate(level['round']):
                correct = q['answer']
                kind = q['kind']
                if kind == 'map':
                    expect(page.get_by_role('group', name='Map legend')).to_contain_text('Sea')
                    pick = page.locator('.geo-map button').nth(correct)
                    if touch:
                        hit(pick)
                    else:
                        pick.press('Space')
                elif kind == 'climate':
                    expect(page.get_by_role('table')).to_contain_text('model data (mm)')
                    set_ = choices('Rainfall answer')
                    if index == 0:
                        hit(set_.nth((correct+1)%set_.count()))
                        hit(check)
                        expect(page.locator('.geo-feedback')).to_contain_text('Not quite')
                        hit(button('Hint'))
                        expect(page.locator('.geo-hint')).to_contain_text('same scale')
                    hit(set_.nth(correct))
                elif kind == 'repair':
                    set_ = choices('Repair actions')
                    hit(set_.nth(correct[0]))
                    expect(check).to_be_disabled()
                    hit(set_.nth(correct[1]))
                    expect(page.locator('.geo-budget')).to_contain_text(
                        f"{q['budget']} of {q['budget']} tokens used")
                else:
                    hit(choices('Choose a plan').nth(correct))
                    expect(check).to_be_disabled()
                    hit(choices('Pin its strongest evidence').nth(q['evidence']))
                hit(check)
                expect(page.locator('.geo-feedback')).to_contain_text('You got it!')
                hit(button('Finish expedition' if index == 4 else 'Next mission'))
            expect(page.get_by_text('5 of 5 missions solved.')).to_be_visible()
            expect(page.get_by_role('link', name='Choose another game')).to_be_visible()
            hit(button('Play again'))
            expect(page.get_by_text('Mission 1 of 5')).to_be_visible()
            hit(page.get_by_role('link', name='Back to games'))
            expect(tile).to_be_visible()
            expect(tile).to_be_focused()
        assert page.evaluate('Number(document.querySelector("#buddy-carrots").textContent)') == 20
        assert page.evaluate('Number(document.querySelector("#buddy-stars").textContent)') == 4
        assert page.evaluate("""Object.keys(localStorage).every(key=>[
            'little-thinkers-bunny-v1', 'little-thinkers-year-v1',
            'little-thinkers-catalogue-subject-v1', 'little-thinkers-progress-v1',
            'little-thinkers-garden-games-v1', 'little-thinkers-replay-progress-v1'].includes(key))""")
        hit(page.get_by_role('link', name='Mix it up', exact=False))
        expect(page.get_by_role('heading', name='Mix it up', exact=True)).to_be_visible()
        assert not errors, errors
        assert not external_requests, external_requests
        print(f'{entry} at {width}px: four complete journeys, rewards, replay, focus return and Mix passed')


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        executable_path=os.getenv('CHROMIUM_PATH', '/usr/bin/chromium'), args=['--no-sandbox'])
    for entry in ['/Educational-games/', '/dist/']:
        for width in [360, 1200]:
            exercise(browser, width, entry)
