"""Play Clock Quest through the catalogue; long replay uses real DOM controls."""
import json
import os
import re
from pathlib import Path
import runpy
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
serve = runpy.run_path(str(ROOT / 'tests/catalogue.mobile.py'))['serve']
CLOCK_URL = 'https://clock-challenge.test'
HISTORY = 'little-thinkers-seen-v1:clock:4:0'


def route_data(game):
    trips = []
    for group in ('A', 'B'):
        panel = game.get_by_role('group', name=f'Group {group} trip')
        face = panel.get_by_role('img')
        expect(face).to_have_accessible_name(re.compile(f'Group {group} leaves in the morning. Short hand .+ Long hand .+'))
        expect(panel.get_by_text('Leaves · am')).to_be_visible()
        rotations = [int(float(re.search(r'rotate\(([^ ]+)', face.locator(cls).get_attribute('transform'))[1]))
                     for cls in ('.clock-hour-hand', '.clock-minute-hand')]
        hour, minute = rotations[0] // 30, rotations[1] // 6
        walks, buses = [int(option.split()[0]) for option in panel.get_by_role('listitem').all_inner_texts()]
        carry, end_minutes = divmod(minute + walks + buses, 60)
        assert hour + carry == 12
        trips.append((hour * 60 + minute, walks, buses, end_minutes))
    return trips


def manual(browser, width, entry):
    touch = width < 500
    with browser.new_context(viewport={'width': width, 'height': 744}, is_mobile=touch, has_touch=touch,
                             reduced_motion='reduce') as context:
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.route(CLOCK_URL + '/**', serve)
        page.goto(CLOCK_URL + '/' + entry)
        hit = lambda loc: loc.tap() if touch else loc.press('Enter')
        game = page.locator('#game')
        button = lambda name: game.get_by_role('button', name=name, exact=True)
        chooser = page.get_by_label('Difficulty')
        page.get_by_label('Play at').select_option('4')
        hit(page.locator('#home a[href="#clock"]'))
        expect(chooser).to_have_value('default')
        expect(button('Elapsed time')).to_have_attribute('aria-pressed', 'true')
        expect(game.locator('.mix-topic')).to_have_text('Bunny’s swim')
        original = game.locator('.y3-question').inner_text()
        hit(button('Clock hands'))
        expect(game.get_by_role('img', name=re.compile('Short hand'))).to_be_visible()
        hit(button('Elapsed time'))
        expect(game.locator('.y3-question')).to_have_text(original)
        standard_before = page.evaluate('key=>localStorage.getItem(key)', HISTORY)
        chooser.select_option('challenge')
        expect(game.locator('.y3-question')).to_have_text(original)
        hit(page.get_by_role('button', name='Start round', exact=True))
        expect(page.locator('#year-badge')).to_have_text('YEAR 4')
        expect(button('Compare trips')).to_have_attribute('aria-pressed', 'true')
        expect(button('Clock hands')).to_have_attribute('aria-pressed', 'false')
        expect(page.locator('#difficulty-note')).to_contain_text('Clock hands stays the same')
        current = route_data(game)
        hit(button('Clock hands'))
        expect(game.locator('.clock-trip-board')).to_have_count(0)
        hit(button('Compare trips'))
        assert route_data(game) == current
        for check in range(1, 11):
            expect(game.locator('.play-status')).to_have_text(f'Challenge {check} of 10')
            expect(game.get_by_role('heading', name='Which group arrives first?')).to_be_visible()
            expect(button('Check')).to_be_disabled()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            assert game.locator('button:visible').evaluate_all(
                'buttons=>buttons.every(button=>button.offsetWidth>=44 && button.offsetHeight>=44)')
            assert game.locator('.clock-trip-board').inner_text().count('12:') == 0
            a, b = data = route_data(game)
            correct = 'Same time' if a[-1] == b[-1] else 'Group ' + ('A' if a[-1] < b[-1] else 'B')
            expect(page.locator('#buddy-carrots')).to_have_text(str(check - 1))
            if check == 1:
                hit(button(next(label for label in ['Group A', 'Group B', 'Same time'] if label != correct)))
                hit(button('Check'))
                expect(game.get_by_role('status')).to_contain_text('Not quite')
                expect(button('Check')).to_be_disabled()
                expect(game.locator('.play-status')).to_have_text('Challenge 1 of 10')
            hit(button(correct))
            expect(button(correct)).to_have_attribute('aria-pressed', 'true')
            expect(button('Check')).to_be_enabled()
            hit(button('Check'))
            for i, (dep, walk, bus, arrive) in enumerate(data):
                line = f'Group {"AB"[i]}: {dep//60}:{dep%60:02d} am + {walk} min + {bus} min = 12:{arrive:02d} pm.'
                expect(game.get_by_role('status')).to_contain_text(line)
            next_button = button('Next' if check < 10 else 'Finish')
            expect(next_button).to_be_focused()
            hit(next_button)
        expect(game.get_by_role('heading', name='Clock quest complete!')).to_be_visible()
        expect(game.locator('.round-end')).to_contain_text('9 without hints or retries')
        expect(page.locator('#buddy-stars')).to_have_text('1')
        expect(page.locator('#buddy-carrots')).to_have_text('10')
        assert page.evaluate('key=>localStorage.getItem(key)', HISTORY) == standard_before
        assert len(json.loads(page.evaluate('key=>localStorage.getItem(key)', HISTORY + ':challenge'))) == 10
        chooser.select_option('default')
        hit(page.get_by_role('button', name='Start round', exact=True))
        expect(button('Elapsed time')).to_have_attribute('aria-pressed', 'true')
        expect(game.locator('.mix-topic')).to_have_text('Bunny’s swim')
        hit(page.locator('#back'))
        expect(page.get_by_label('Play at')).to_be_visible()
        for year, tab in [(3, 'Clock hands'), (5, '12- and 24-hour time'), (6, 'Timetables')]:
            page.get_by_label('Play at').select_option(str(year))
            hit(page.locator('#home a[href="#clock"]'))
            expect(button(tab)).to_have_attribute('aria-pressed', 'true')
            expect(chooser).to_be_hidden()
            hit(page.locator('#back'))
            expect(page.get_by_label('Play at')).to_be_visible()
        assert not errors, errors
        print(f'{width}px {entry or "root"}: full ten-trip round with real controls, retry/arrival feedback/rewards, both Standard activities and other years passed.')


RUN = r"""n => {
  const game=document.querySelector('#game');
  const button=label=>[...game.querySelectorAll('button')].find(b=>b.textContent===label);
  const out=[];
  for(let r=0;r<n;r++){
    button('Play again')?.click();
    for(let i=0;i<10;i++){
      const times=[...game.querySelectorAll('.clock-trip')].map(panel=>{
        const angle=cls=>+panel.querySelector(cls).getAttribute('transform').match(/rotate\(([^ ]+)/)[1];
        const hour=Math.floor(angle('.clock-hour-hand')/30), minute=angle('.clock-minute-hand')/6;
        const legs=[...panel.querySelectorAll('li')].map(li=>parseInt(li.textContent,10));
        return [hour*60+minute,...legs];
      });
      if(times.length!==2) throw Error('Incomplete trip');
      const arrivals=times.map(t=>t.reduce((a,b)=>a+b));
      const answer=arrivals[0]===arrivals[1]?'Same time':arrivals[0]<arrivals[1]?'Group A':'Group B';
      out.push(JSON.stringify(times.sort((a,b)=>a[0]-b[0])));
      button(answer).click();
      button('Check').click();
      if(!game.querySelector('.y3-success')) throw Error('Visible solution rejected');
      button(i===9?'Finish':'Next').click();
    }
    if(!game.querySelector('.round-end').textContent.includes('All 10 challenges solved!')) throw Error('Incomplete round');
  }
  return out;
}"""


def replay(browser):
    with browser.new_context(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True,
                             reduced_motion='reduce') as context:
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.route(CLOCK_URL + '/**', serve)
        page.goto(CLOCK_URL + '/?year=4#clock')
        seen = set()
        for chunk in range(10):
            if chunk:
                page.reload()
            page.get_by_label('Difficulty').select_option('challenge')
            page.get_by_role('button', name='Start round', exact=True).tap()
            expect(page.locator('.clock-trip-board')).to_be_visible()
            new = page.evaluate(RUN, 10)
            assert len(new) == len(set(new)) == 100
            assert not seen.intersection(new)
            seen.update(new)
            expect(page.locator('#buddy-stars')).to_have_text(str((chunk + 1) * 10))
        assert not errors, errors
        assert len(seen) == 1000
        print('390px: 100 completed rounds, 1,000 unique visible trip comparisons, nine reloads, 100 stars.')


if __name__ == '__main__':
    with sync_playwright() as api:
        with api.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None) as browser:
            for w, entry in [(320, ''), (390, 'dist/index.html'), (1280, '')]:
                manual(browser, w, entry)
            replay(browser)
