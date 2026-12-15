"""Play the actual case files with touch and desktop keys (Playwright + Chromium)."""
import json
import os
from pathlib import Path
import runpy
import subprocess
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
serve = runpy.run_path(str(ROOT / 'tests/catalogue.mobile.py'))['serve']
# Check what is shown against the authored books, not the game's scorer.
BANKS = json.loads(subprocess.check_output([
    'node', '--input-type=module', '-e', """
    const banks = {};
    for (const year of [3,4,5,6]) {
      const book = await import('./dist/english-year' + year + '.mjs');
      banks[year] = book.storyPools ?? Object.values(book.cases);
    }
    console.log(JSON.stringify(banks));
    """
], cwd=ROOT))


def play(browser, width, year):
    touch = width < 500
    context = browser.new_context(viewport={'width': width, 'height': 700 if width == 320 else 844},
                                  is_mobile=touch, has_touch=touch, reduced_motion='reduce')
    page = context.new_page()
    page.set_default_timeout(4000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('requestfailed', lambda request: errors.append(request.url))
    page.route('https://story.test/**', serve)
    page.goto('https://story.test/' + ('dist/index.html' if width == 390 else ''))
    page.locator('#year-level').select_option(year)
    page.get_by_role('searchbox').fill('raccoon')
    link = page.get_by_role('link', name='Story Sleuth', exact=False)
    expect(link).to_have_count(1)
    assert link.locator('img').evaluate('i => i.complete && i.naturalWidth > 0 && i.alt === ""')

    def layout():
        assert page.evaluate('document.documentElement.scrollWidth') == width
        assert page.locator('#game button:visible,#game summary:visible').evaluate_all('''items =>
            items.every(b => b.offsetWidth >= 44 && b.offsetHeight >= 44 && b.clientWidth >= b.scrollWidth)''')

    def hit(control):
        if touch:
            control.tap()
        else:
            control.press('Enter')

    def answer(value):
        button = page.get_by_role('button', name=value, exact=True)
        if touch:
            button.tap()
        else:
            # From the case heading, Tab reaches the actual choices in reading order.
            for _ in range(5):
                if button.evaluate('b => b === document.activeElement'):
                    break
                page.keyboard.press('Tab')
            expect(button).to_be_focused()
            assert button.evaluate("b => getComputedStyle(b).outlineStyle !== 'none'")
            page.keyboard.press('Enter')

    hit(link)
    expect(page.locator('#year-badge')).to_have_text('YEAR ' + year)
    expect(page.locator('.sleuth-game')).to_have_accessible_name('Story Sleuth')
    pools = BANKS[year]
    solved = []
    for step in range(12):
        status = page.locator('.sleuth-game .play-status')
        expect(status).to_contain_text('Practice' if step < 2 else f'Check {step - 1} of 10')
        if step:
            expect(status).to_be_focused()
        if step % 2 == 0:
            prompt = page.locator('.english-question').inner_text()
            pool = pools[:1] if step == 0 else pools[1:]
            [(lines, _, correct, _, _, clue, _, why)] = [
                row for group in pool for row in group if row[1] == prompt]
            assert page.locator('.english-line').all_inner_texts() == lines
            assert page.locator('.sleuth-pin').count() == 0
            if step:
                solved.append((prompt, correct, lines[clue], why))
        else:
            expect(page.locator('.sleuth-prompt')).to_have_text(prompt)
            expect(page.locator('.sleuth-pin')).to_contain_text(correct)
            expect(page.locator('.evidence')).to_have_accessible_description('Answer ' + correct)
            options = page.locator('.evidence button')
            assert options.all_inner_texts() == lines
            assert options.evaluate_all('bs => bs.map(b => +b.dataset.line)') == list(range(1, len(lines) + 1))
        layout()
        target = lines[clue] if step % 2 else correct
        if step == 3 and touch:
            wrong = next(line for line in lines if line != target)
            answer(wrong)
            expect(page.locator('.english-feedback[role=status]')).to_contain_text('Try again')
            expect(page.locator('.sleuth-pin')).to_have_count(1)
            expect(page.locator('#buddy-carrots')).to_have_text(str(step))
            expect(page.locator('.english-option:enabled').first).to_be_focused()
        answer(target)
        expect(page.locator('#buddy-carrots')).to_have_text(str(step + 1))
        expect(page.locator('#buddy-stars')).to_have_text('0')
        if step % 2:
            expect(page.locator('.sleuth-pin').last).to_contain_text(lines[clue])
            expect(page.locator('.english-feedback')).to_have_text(why)
        next_step = page.locator('.sleuth-game .primary-btn')
        expect(next_step).to_be_focused()
        layout()
        hit(next_step)

    assert len({entry[0] for entry in solved}) == 5
    expect(page.locator('.english-end')).to_contain_text('9 of 10' if touch else '10 of 10')
    expect(page.locator('#buddy-stars')).to_have_text('1')
    files = page.locator('.sleuth-files details')
    expect(files).to_have_count(5)
    for n, (question, correct, evidence, why) in enumerate(solved):
        file = files.nth(n)
        expect(file.locator('summary')).to_have_text(question)
        hit(file.locator('summary'))
        expect(file.locator('.sleuth-pin').first).to_contain_text(correct)
        expect(file.locator('.sleuth-pin').last).to_contain_text(evidence)
        expect(file.locator('p').last).to_have_text(why)
        layout()
    expect(page.locator('#buddy-carrots')).to_have_text('12')
    expect(page.locator('#buddy-stars')).to_have_text('1')
    hit(page.get_by_role('button', name='Play again'))
    expect(page.locator('.sleuth-files, .sleuth-pin')).to_have_count(0)
    assert not errors, errors
    print(f'{width}px · Year {year}: 1 practice + 5 unique cases, 10 scored checks, five reviews and replay passed.')
    context.close()


if __name__ == '__main__':
    with sync_playwright() as api:
        browser = api.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None)
        try:
            for width in (320, 390, 1280):
                for year in BANKS:
                    play(browser, width, year)
        finally:
            browser.close()
