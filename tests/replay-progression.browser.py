"""Exercise replay rewards and opt-in harder practice through the Pages root."""
import json
import os
from pathlib import Path
import subprocess
from urllib.parse import urlparse
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ENTRY = 'https://replay.test/Educational-games/'
MIME = {'.html':'text/html','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml'}
MAP = json.loads(subprocess.check_output(['node','--input-type=module','-e', """
  import {geographyRound} from './dist/geography-data.mjs';
  process.stdout.write(JSON.stringify(geographyRound(3,()=>0.99).map(q=>q.answer)));
"""], cwd=ROOT))


def serve(route):
    name = urlparse(route.request.url).path.removeprefix('/Educational-games/').lstrip('/') or 'index.html'
    path = (ROOT / name).resolve()
    if not path.is_file() or (path.parent != ROOT / 'dist' and path != ROOT / 'index.html'):
        return route.abort()
    return route.fulfill(path=path, content_type=MIME[path.suffix])


def exercise(browser, width):
    touch = width < 500
    with browser.new_context(viewport={'width':width,'height':820},has_touch=touch,is_mobile=touch) as context:
        page=context.new_page()
        page.route(ENTRY+'**',serve)
        page.add_init_script("""Math.random=()=>0.99;
            if (!localStorage.getItem('little-thinkers-bunny-v1')) {
                localStorage.setItem('little-thinkers-bunny-v1', JSON.stringify({
                    stars:8,carrots:3,closet:['maths'],outfit:'maths'}));
                localStorage.setItem('little-thinkers-garden-games-v1', JSON.stringify(['maths','spelling','match']));
                localStorage.setItem('little-thinkers-year-v1','3');
            }
        """)
        errors=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        page.goto(ENTRY)
        hit=lambda el:el.tap() if touch else el.click()
        button=lambda name:page.get_by_role('button',name=name,exact=True)
        link=lambda name:page.get_by_role('link',name=name,exact=True)
        stars=page.locator('#buddy-stars')
        heading=page.locator('#buddy-prize-heading')
        year=page.get_by_label('Play at')
        title=page.locator('#game-title')

        def open_maps():
            hit(button('Geography'))
            hit(link('Landform Lookout Read map legends and spot land and water features.'))
            expect(title).to_have_text('Landform Lookout')

        def finished_map(assisted=False):
            for i,answer in enumerate(MAP):
                if assisted and i==0:
                    hit(button('Hint'))
                hit(page.locator('.geo-map button').nth(answer))
                hit(button('Check'))
                hit(button('Finish expedition' if i==4 else 'Next mission'))
            expect(page.get_by_text('5 of 5 missions solved.')).to_be_visible()

        open_maps()
        expect(stars).to_have_text('8')
        finished_map(assisted=True)
        expect(stars).to_have_text('9')
        expect(button('Try a harder challenge')).to_have_count(0)
        hit(button('Play again'))
        finished_map()
        expect(stars).to_have_text('10')
        expect(link('Try a different game: Pattern Pop')).to_be_visible()

        # A partial round, catalogue visit and puzzle do not clear the streak.
        hit(button('Play again'))
        expect(page.locator('#replay-note')).to_contain_text('finish a different game')
        hit(page.locator('.geo-map button').nth(MAP[0]))
        hit(button('Check'))
        hit(link('Back to games'))
        hit(button('Puzzles'))
        hit(page.locator('.mini-game[href="#spelling-bee"]'))
        expect(title).to_have_text('Spelling Bee')
        hit(link('Back to games'))
        page.reload()
        open_maps()
        finished_map()
        expect(stars).to_have_text('10')
        expect(heading).to_have_text('Practice round complete!')
        expect(button('Try a harder challenge')).to_have_count(0)
        hit(button('Play again'))
        finished_map()
        expect(stars).to_have_text('10')
        expect(page.locator('#buddy-carrots')).to_have_text('24')
        hit(button('Try a harder challenge'))
        expect(title).to_have_text('Landform Lookout')
        expect(page.locator('#game-level-note')).to_have_text('Year 3 · Harder companion challenge')
        expect(page.get_by_role('heading',name='Think a little deeper')).to_be_visible()
        hit(button('C2'))
        hit(button('Continue'))
        hit(button('C2 matches the hill symbol in the legend.'))
        hit(button('See results'))
        expect(page.get_by_text('Challenge complete!',exact=False)).to_be_visible()
        expect(stars).to_have_text('10')
        assert page.evaluate("localStorage.getItem('little-thinkers-year-v1')")=='3'
        assert '?year=4' not in page.url
        hit(button('Back to usual practice'))
        expect(title).to_have_text('Landform Lookout')
        finished_map()
        hit(link('Try a different game: Pattern Pop'))
        expect(title).to_have_text('Pattern Pop')
        for index in range(10):
            tiles=page.locator('.pattern-tile').all_text_contents()
            values=[int(x) for x in tiles[:-1]]
            answer=2*values[-1]-values[-2]
            hit(page.locator('.pattern-choice').get_by_text(str(answer),exact=True))
            hit(button('Finish' if index==9 else 'Next puzzle'))
        expect(stars).to_have_text('11')
        hit(link('Back to games'))
        expect(year).to_have_value('3')
        open_maps()
        finished_map()
        expect(stars).to_have_text('12')
        assert not errors,errors
        assert page.evaluate('document.documentElement.scrollWidth')<=width
        print(f'{width}px: stars, carrots, alternate game, assist exclusion, legacy save, reload, challenge, and return passed.')


with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
    for size in (360,1200):
        exercise(browser,size)
