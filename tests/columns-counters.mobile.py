"""Run with Python Playwright and CHROMIUM_PATH; no live network is needed."""
import json
import os
from pathlib import Path
import subprocess
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ROUNDS = json.loads(subprocess.check_output(['node','--input-type=module','-e',
  "import {makeColumnRound as r} from './dist/columns.mjs';import {practiceRound as ten} from './dist/practice-round.mjs';console.log(JSON.stringify([ten(()=>r(()=>0)),ten(()=>r(()=>0,'extension'))]))"],
  cwd=ROOT))
MIME = {'.html':'text/html','.mjs':'application/javascript','.css':'text/css','.svg':'image/svg+xml'}

def serve(route):
    name = urlparse(route.request.url).path.lstrip('/') or 'index.html'
    file = (ROOT / name).resolve()
    if not (file == ROOT/'index.html' or file.parent == ROOT/'dist') or not file.is_file():
        return route.abort()
    route.fulfill(path=file,content_type=MIME[file.suffix])

def run(browser,width):
    context = browser.new_context(viewport={'width':width,'height':760},has_touch=True,
                                  is_mobile=True,reduced_motion='reduce')
    page = context.new_page()
    errors = []
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.route('http://columns.test/**',serve)
    page.add_init_script('Math.random=()=>0;')
    page.goto('http://columns.test/')
    page.get_by_role('link',name='Column Maths',exact=False).first.tap()
    page.locator('.column-board').wait_for()
    def tap(label):
        page.get_by_role('button',name=label,exact=True).tap()
    def tally(place):
        return page.locator('.counter-bin[data-place="'+place+'"]').get_attribute('data-count')
    def verify_width():
        assert page.evaluate('document.documentElement.scrollWidth') == width
    assert page.locator('.column-counters').is_hidden()
    tap('Show counters')
    assert tally('ones') == '4'
    tap('4')
    tap('Hide counters')
    assert page.locator('.column-box.selected').inner_text() == '4'
    tap('Show counters')
    tap('Erase')
    for mode,round_ in enumerate(ROUNDS):
        for qi,problem in enumerate(round_):
            for si,step in enumerate(problem['steps']):
                location = ['hundreds','tens','ones'][step['index']]
                if mode==0 and qi==1 and si==0:
                    assert tally('ones') == '10'
                    tap('Group 10 ones into 1 ten')
                    assert tally('ones') == '0'
                    assert tally('tens') == '3'
                    assert 'moves left' in page.locator('.counter-message').inner_text()
                    tap('Reset counters')
                    assert tally('ones') == '10'
                    tap('Group 10 ones into 1 ten')
                if mode==0 and qi==3 and si==0:
                    assert tally('ones') == '2'
                    tap('Split 1 ten into 10 ones')
                    assert tally('tens') == '3'
                    assert tally('ones') == '12'
                    tap('Take away 5 ones')
                    assert tally('ones') == '7'
                if mode==1 and qi==3 and si==0:
                    assert tally('tens') == '0'
                    tap('Split 1 hundred into 10 tens')
                    assert (tally('hundreds'),tally('tens')) == ('3','10')
                    tap('Split 1 ten into 10 ones')
                    assert (tally('tens'),tally('ones')) == ('9','11')
                    tap('Take away 2 ones')
                    assert tally('ones') == '9'
                for j,field in enumerate(step['entries']):
                    assert page.locator('.column-board button').count() == 1
                    which = ['hundreds','tens','ones'][field['index']]
                    assert page.locator('.column-box.selected').get_attribute('aria-label').startswith(which)
                    assert not page.get_by_role('button',name='Check box',exact=True).is_enabled()
                    if mode==0 and qi==3 and si==0 and field['slot']=='answer':
                        carrots = page.locator('#buddy-carrots').inner_text()
                        tap('0'); tap('Check box')
                        assert page.locator('.column-top .crossed').count()==2
                        assert page.locator('.column-box.selected').get_attribute('aria-label').startswith('ones answer')
                        assert page.locator('#buddy-carrots').inner_text()==carrots
                    for digit in str(field['value']): tap(digit)
                    tap('Check box')
                    verify_width()
            if qi<len(round_)-1: tap('Next sum')
        assert page.locator('.column-guide').inner_text().endswith(str(round_[-1]['result']))
        if not mode: tap('Try 3-digit exchanges')
    assert int(page.locator('#buddy-carrots').inner_text()) == sum(len(p['steps']) for run in ROUNDS for p in run)
    assert page.locator('#buddy-stars').inner_text() == '2'
    page.reload()
    page.locator('.column-board').wait_for()
    assert page.get_by_role('button',name='Hide counters',exact=True).is_visible()
    assert tally('ones') == '4'
    assert not errors,errors
    print(f'{width}px touch: default, one-box order, persistent toggle, carry, borrow across zero, retry and earned rewards passed.')
    context.close()

if __name__=='__main__':
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None)
        try:
            for width in [320,390]: run(browser,width)
        finally: browser.close()
