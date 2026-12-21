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

# Constant RNG deliberately tests the boundary where all trials are stars.
# In particular the nearest experiment is a 3-way tie, not just the largest run.
ROUNDS={
  3:[['Likely'],['Impossible'],['Certain'],['Unlikely','Less than half'],['Spin 6 times','6'],['Spin 6 times','Spin 6 again','Same count']],
  4:[['Star','Heart','Dot'],['Heart','Star','Dot'],['Keep it out','Less likely'],['Put it back','No change'],['Spin 6 times','Spin 6 again','Same count'],['Spin 8 times','No change'],['Equal'],['Equal'],['Less likely'],['More likely'],['0']],
  5:[['Star','Heart'],['Star','Dot'],['Slice 2','Slice 3'],['Spin 20 times','Star'],['Spin 20 times','20 of 20'],['Spin 12 times','Unequal chances']],
  6:[['2/4','0.5','50%'],['1/4','0.25','25%'],['Slice 2'],['5'],['Spin 20 times','Grow to 100 spins','More'],['Spin 10 times','Grow to 100 spins','Grow to 1000 spins','100 spins','10 spins','1000 spins']]
}

def play(browser,url,w,h,assist):
    context=browser.new_context(viewport=dict(width=w,height=h),has_touch=w<500,is_mobile=w<500,reduced_motion='reduce')
    page=context.new_page()
    page.set_default_timeout(4500)
    errors=[]
    page.on('pageerror',lambda exc:errors.append(str(exc)))
    page.on('response',lambda res:errors.append((res.status,res.url)) if res.status>=400 else None)
    page.on('requestfailed',lambda req:errors.append(req.url))
    page.add_init_script('Math.random=()=>0;')
    page.goto(url)
    page.wait_for_selector('#year-level')
    def hit(item):
        if w<500: item.tap()
        else: item.click()
    def press(label):
        if '/' in label: return hit(page.locator('#game').get_by_role('button',name=label,exact=True))
        regex='^(?:[★♥●◆] )?'+re.escape(label)+'(?:,.*)?$'
        hit(page.locator('#game').get_by_role('button',name=re.compile(regex)))
    def number(key):
        return int(page.locator('#buddy-'+key).inner_text())
    def layout():
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert page.locator('#game button').evaluate_all('bs => bs.every(b=>b.getBoundingClientRect().width>=44 && b.getBoundingClientRect().height>=44)'), page.locator('#game button').evaluate_all('bs => bs.map(b=>[b.innerText,b.getBoundingClientRect().width,b.getBoundingClientRect().height,getComputedStyle(b).scale])')
    for year,rounds in ROUNDS.items():
        # With constant RNG the legacy years replay their first five scored tasks.
        if year!=4: rounds=[*rounds,*rounds[1:]]
        page.locator('#year-level').select_option(str(year))
        if year==3:
            hit(page.locator('#home a[href="#skills"]'))
            page.wait_for_selector('#game a[href="#chance"]')
            assert page.locator('#game a[href="#chance"]').count()==2
            hit(page.locator('#game a[href="#chance"]').first)
        else:
            hit(page.locator('#home a[href="#chance"]'))
        page.wait_for_selector('.chance-board')
        for index,actions in enumerate(rounds):
            assert page.locator('#game .primary-btn').is_disabled()
            layout()
            if os.environ.get('CHANCE_SCREENSHOTS'):
                page.screenshot(path=os.environ['CHANCE_SCREENSHOTS']+'/'+str(w)+'-'+str(year)+'-'+str(index)+'.png',full_page=True)
            if assist and index==1:
                for choice in {3:['Likely'],4:['Star','Heart','Dot'],5:['Heart'],6:['2/4','0.25','25%']}[year]:
                    press(choice)
                    if year==6 and choice!='25%':
                        assert page.locator('#game .primary-btn').is_disabled()
                press('Check')
                assert page.locator('.y3-feedback').inner_text()
                assert number('carrots')==11*(year-3)+index
                if year==4:
                    for _ in range(3): press('Undo')
                if year==5: press('Heart')
            if assist and index==2: press('Hint')
            if year>=5 and index==2:
                press('Slice 2');press('Slice 2')
                assert page.locator('#game .primary-btn').is_disabled()
            for i,label in enumerate(actions):
                press(label)
                if label.startswith(('Spin','Grow','Keep','Put')): layout()
                if i==0 and year==6 and index==1 and assist:
                    # Correct decimal and percentage survive the mistaken fraction.
                    assert page.locator('.chance-board button[aria-pressed=true]').all_text_contents()==['1/4','0.25','25%']
                    assert page.locator('#game .primary-btn').is_enabled()
                    break
                if i==0 and ((year==3 and index==3) or (year==6 and index==1)):
                    assert page.locator('#game .primary-btn').is_disabled()
                if year==6 and index==5 and i==3 and assist:
                    press('Check')
                    assert 'Ties' in page.locator('.y3-feedback').inner_text()
            press('Check')
            assert 'Yes!' in page.locator('.y3-feedback').inner_text(),(year,index,page.locator('#game').inner_text())
            assert page.locator('.y3-feedback').evaluate('e=>e.getBoundingClientRect().bottom<=innerHeight+1')
            assert number('carrots')==11*(year-3)+index+1
            assert number('stars')==year-3
            if page.locator('.chance-log').count() and os.environ.get('CHANCE_SCREENSHOTS'):
                page.screenshot(path=os.environ['CHANCE_SCREENSHOTS']+'/'+str(w)+'-'+str(year)+'-'+str(index)+'-result.png',full_page=True)
            press('Start challenges' if index==0 else 'Finish' if index==10 else 'Next')
        assert number('stars')==year-2
        earned=(7 if year==6 else 8) if assist else 10
        assert str(earned)+' without hints' in page.locator('.round-end').inner_text()
        if assist:
            assert page.locator('#buddy-closet').is_hidden()
        else:
            assert page.locator('#buddy').get_attribute('data-outfit')=='chance'
            assert page.locator('.gear-chance').is_visible()
        press('Play again')
        assert page.locator('#buddy-prize').is_hidden()
        hit(page.locator('#back'))
    page.reload()
    assert page.locator('#year-level').input_value()=='6'
    hit(page.locator('#home a[href="#chance"]'))
    page.wait_for_selector('.chance-board')
    assert number('carrots')==44 and number('stars')==4
    assert not errors,errors
    print(w,'×',h,'Years 3–6 passed, assisted:',assist,flush=True)
    context.close()

if __name__=='__main__':
    with serve() as url, sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None,headless=True)
        play(browser,url,320,640,False)
        play(browser,url+'dist/',390,844,True)
        play(browser,url,1280,900,False)
        browser.close()
