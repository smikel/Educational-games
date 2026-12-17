"""Verify every selectable game/year opens the right bank at the actual Pages entry."""
import json
import os
from pathlib import Path
import subprocess
from urllib.parse import urlparse
from playwright.sync_api import expect, sync_playwright

ROOT=Path(__file__).resolve().parents[1]
ENTRY='https://within.test/Educational-games/'
MIME={'.html':'text/html','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml'}
DATA=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
import {gameTitles} from './dist/game-titles.mjs';
import {availableYears,gameYear} from './dist/year-level.mjs';
import {hasChallenge,automaticChallengeRoutes} from './dist/within-year-challenges.mjs';
const learning=Object.keys(gameTitles).filter(route=>availableYears.some(y=>hasChallenge(route,y)));
const rows=learning.flatMap(route=>availableYears.map(y=>[route,y,gameYear(route,y)]).filter(([,y,actual])=>actual));
const mastery=Object.fromEntries(rows.filter(([route])=>automaticChallengeRoutes.has(route)).map(([route,y,actual])=>[route+':'+actual,3]));
console.log(JSON.stringify({rows,mastery}));
"""],cwd=ROOT))


def serve(route):
    name=urlparse(route.request.url).path.removeprefix('/Educational-games/').lstrip('/') or 'index.html'
    path=(ROOT/name).resolve()
    if not path.is_file() or (path.parent!=ROOT/'dist' and path!=ROOT/'index.html'):
        return route.abort()
    route.fulfill(path=path,content_type=MIME[path.suffix])


def run(browser,width,rows):
    phone=width<500
    with browser.new_context(viewport={'width':width,'height':820},has_touch=phone,is_mobile=phone) as ctx:
        page=ctx.new_page()
        page.route(ENTRY+'**',serve)
        page.add_init_script("localStorage.setItem('little-thinkers-replay-progress-v1',JSON.stringify({mastery:"+json.dumps(DATA['mastery'])+"}));")
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        for game,requested,actual in rows:
            page.goto(f'{ENTRY}?year={requested}#{game}',wait_until='domcontentloaded')
            trigger=page.get_by_role('button',name='Try a harder challenge',exact=True)
            expect(trigger).to_be_visible()
            if phone: trigger.tap()
            else: trigger.click()
            expect(page.get_by_role('heading',name='Think a little deeper')).to_be_visible()
            heading=f'Year {actual}'+(' review' if actual!=requested else '')+' · Harder companion challenge'
            expect(page.locator('#game-level-note')).to_have_text(heading)
            assert f'?year={requested}' in page.url and page.url.endswith('#'+game)
            assert page.evaluate('document.documentElement.scrollWidth')<=width, (game,requested,width)
            back=page.get_by_role('button',name='Back to usual practice')
            if phone: back.tap()
            else: back.click()
            expect(page.get_by_role('heading',name='Think a little deeper')).to_have_count(0)
        assert not errors,errors
        print(f'{width}px: {len(rows)} catalogue game/year combinations opened a same-bank companion and safely returned.')


with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
    run(browser,1200,DATA['rows'])
    sampled=[r for r in DATA['rows'] if r[0] in ('maths','pattern','columns','geography','sleuth','mix','spelling','safari','map-maker','dialogue-studio')]
    run(browser,360,sampled)
