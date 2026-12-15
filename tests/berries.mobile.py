"""Run with Python Playwright and optional CHROMIUM=/path/to/chromium."""
from contextlib import contextmanager
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
import os, re

ROOT=Path(__file__).resolve().parents[1]

class Assets(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

@contextmanager
def serve():
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Assets,directory=str(ROOT))) as server:
        thread=Thread(target=server.serve_forever,daemon=True)
        thread.start()
        try:
            yield 'http://127.0.0.1:'+str(server.server_port)+'/'
        finally:
            server.shutdown()
            thread.join()

# A fixed RNG makes each round reproducible. The generator tests also exercise
# random data, maximum sizes and every supported type of remainder.
ROUNDS={
  3:[['Add row']*3+['6'], ['Add row']*3+['9'],
     ['Basket 1','Basket 2','Basket 3','One each','2'],
     ['Pack tray']*3+['3'], ['Turn patch','2','4'], ['Add row','Add row','20']],
  4:[['Split after 5 rows','12','42'], ['Add row']*6+['42'],
     ['One each']*6+['6'], ['Split after 5 rows','18','48'],
     ['Turn patch','3','6'], ['Pack tray']*5+['5']],
  5:[['Pack tray']*4+['Full:4','Trays:5'], ['Pack tray']*3+['Full:3','Trays:4'],
     ['1','Keep pair','2','Keep pair','4','Keep pair'], ['Turn patch','4','7'],
     ['One cup each','One cup each','Share rest','2 1/4'], ['Split after 10 rows','24','144']],
  6:[['3','Composite','Square'], ['1','Keep pair','2','Keep pair','3','Keep pair','Composite'],
     ['2','3','Prime'], ['Grow square']*4+['1'],
     ['1','Square','Neither prime nor composite'], ['4','Composite','Square']]
}

# Large arrays, 8 baskets, 3/4 cup, 80 berries and reverse classification order.
MAX_ROUNDS={
  3:[ROUNDS[3][0], ['Add row']*3+['27'], ['One each']*5+['5'],
     ['Pack tray']*6+['6'], ['Turn patch','5 ×:6','30 ÷:5'], ['Add row']*5+['50']],
  4:[ROUNDS[4][0], ['Add row']*10+['100'], ['One each']*10+['10'],
     ['Split after 5 rows','45','90'], ['Turn patch','9 ×:10','90 ÷:9'], ['Pack tray']*10+['10']],
  5:[ROUNDS[5][0], ['Pack tray']*7+['Full:7','Trays:8'],
     ['1','Keep pair','2','Keep pair','3','Keep pair','5','Keep pair'], ['Turn patch','10 ×:11','110 ÷:10'],
     ['One cup each']*4+['Share rest','4 3/4'], ['Split after 10 rows','80','240']],
  6:[ROUNDS[6][0], ['1','Keep pair','2','Keep pair','3','Keep pair','6','Keep pair','Composite'],
     ['7','Composite','Square'], ['Grow square']*8+['16'], ROUNDS[6][4], ['2','3','5','Prime']]
}

def play(browser,url,w,h,assist,maximum=False):
    context=browser.new_context(viewport=dict(width=w,height=h),has_touch=w<500,is_mobile=w<500,reduced_motion='reduce')
    page=context.new_page()
    page.set_default_timeout(4500)
    errors=[]
    page.on('pageerror',lambda exc:errors.append(str(exc)))
    page.on('response',lambda res:errors.append((res.status,res.url)) if res.status>=400 else None)
    page.on('requestfailed',lambda req:errors.append(req.url))
    page.add_init_script('Math.random=()=>.99999999;' if maximum else 'Math.random=()=>0;')
    page.goto(url)
    page.wait_for_selector('#year-level')
    def hit(item):
        if w<500: item.tap()
        else: item.click()
    def press(label):
        if ':' in label:
            name,label=label.split(':')
            scope=page.locator('#game').get_by_role('group',name=re.compile('^'+name))
        else: scope=page.locator('#game')
        if label.startswith('Basket'):
            hit(scope.get_by_role('button',name=re.compile('^'+label+',')))
        else: hit(scope.get_by_role('button',name=label,exact=True))
    def number(key):
        return int(page.locator('#buddy-'+key).inner_text())
    def layout():
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert page.locator('#game button').evaluate_all('bs => bs.every(b=>b.getBoundingClientRect().width>=44 && b.getBoundingClientRect().height>=44)'), page.locator('#game button').evaluate_all('bs => bs.map(b=>[b.innerText,b.getBoundingClientRect().width,b.getBoundingClientRect().height,getComputedStyle(b).scale])')
    for year,rounds in (MAX_ROUNDS if maximum else ROUNDS).items():
        page.locator('#year-level').select_option(str(year))
        if year==3:
            hit(page.locator('#home a[href="#skills"]'))
            page.wait_for_selector('#game a[href="#berries"]')
            assert page.locator('#game a[href="#berries"]').count()==2
            hit(page.locator('#game a[href="#berries"]').first)
        else:
            hit(page.locator('#home a[href="#berries"]'))
        page.wait_for_selector('.berry-board')
        # With the fixed RNG, the five scored prompts repeat in the same
        # order to make ten. The authored warm-up still runs only once.
        rounds=rounds+[round_actions for round_actions in rounds[1:]]
        for index,actions in enumerate(rounds):
            assert page.locator('#game .primary-btn').is_disabled()
            layout()
            if os.environ.get('BERRY_SCREENSHOTS'):
                page.screenshot(path=os.environ['BERRY_SCREENSHOTS']+'/'+str(w)+('-max-' if maximum else '-')+str(year)+'-'+str(index)+'.png',full_page=True)
            if assist and index==1:
                wrong={3:['Add row','6'],4:['Add row','35'],5:['Pack tray']*3+['Full:3','Trays:3'],
                       6:['4','Keep pair','Composite']}[year]
                for item in wrong: press(item)
                press('Check')
                assert page.locator('.y3-feedback').inner_text()
                assert number('carrots')==11*(year-3)+index
                if year in [3,4]: press('Remove row')
                if year==5:
                    assert page.locator('.berry-board [aria-pressed="true"]').all_text_contents()==['3','3']
                    actions=['Trays:4']
                if year==6: press('Remove pair')
            if assist and index==2: press('Hint')
            if year==3 and index==2:
                press('One each');press('Undo')
                assert page.locator('.berry-status').inner_text()==('15' if maximum else '6')+' still to share'
                if assist:
                    for item in ['Basket 1','Basket 1','Basket 1','Basket 2','Basket 2','Basket 3','2']: press(item)
                    press('Check')
                    assert 'Uneven' in page.locator('.y3-feedback').inner_text()
                    for _ in range(6): press('Undo')
            if year==5 and index==4:
                assert page.get_by_role('button',name='Share rest').is_disabled()
            grow=page.locator('.berry-growing')
            initial_height=grow.bounding_box()['height'] if grow.count() else None
            for label in actions:
                press(label)
                if initial_height: assert grow.bounding_box()['height']==initial_height
            layout()
            if os.environ.get('BERRY_SCREENSHOTS'):
                page.screenshot(path=os.environ['BERRY_SCREENSHOTS']+'/'+str(w)+('-max-' if maximum else '-')+str(year)+'-'+str(index)+'-solved.png',full_page=True)
            press('Check')
            assert 'Yes!' in page.locator('.y3-feedback').inner_text(),(year,index,page.locator('#game').inner_text())
            assert page.locator('.y3-feedback').evaluate('e=>e.getBoundingClientRect().bottom<=innerHeight+1')
            assert number('carrots')==11*(year-3)+index+1
            assert number('stars')==year-3
            press('Start challenges' if index==0 else 'Finish' if index==len(rounds)-1 else 'Next')
        assert number('stars')==year-2
        earned=8 if assist else 10
        assert str(earned)+' without hints' in page.locator('.round-end').inner_text()
        if assist:
            assert page.locator('#buddy-closet').is_hidden()
        else:
            assert page.locator('#buddy').get_attribute('data-outfit')=='berries'
            assert page.locator('.gear-berries').is_visible()
        press('Play again')
        assert page.locator('#buddy-prize').is_hidden()
        hit(page.locator('#back'))
    page.reload()
    assert page.locator('#year-level').input_value()=='6'
    hit(page.locator('#home a[href="#berries"]'))
    page.wait_for_selector('.berry-board')
    assert number('carrots')==44 and number('stars')==4
    assert not errors,errors
    print(w,'×',h,'Years 3–6 passed, assisted:',assist,'maximum:',maximum,flush=True)
    context.close()

if __name__=='__main__':
    with serve() as url, sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None,headless=True)
        play(browser,url,320,640,False,True)
        play(browser,url,320,640,False)
        play(browser,url+'dist/',390,844,True)
        play(browser,url,1280,900,False)
        browser.close()
