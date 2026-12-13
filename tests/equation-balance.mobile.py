"""Run with Python Playwright and optional CHROMIUM=/path/to/chromium."""
from contextlib import contextmanager
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
import os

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

# Manually worked lower and upper draws, independent of the game code.
samples=[
    [('−1',2,35,85),('−1',3,243,343),('+1',3,350,250),('+1',3,79,321),('Halve',1,8,80),('Double',1,120,12)],
    [('−1',2,35,85),('+1',3,376,476),('−1',3,452,352),('−1',3,90,510),('Halve',1,17,170),('Halve',1,96,32)]
]

def play(browser,url,w,h,assist=False,maximum=False):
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
    game=page.locator('#game')
    board=game.locator('.y3-board')
    check=game.get_by_role('button',name='Check',exact=True)
    feedback=game.locator('.y3-feedback')

    def hit(item):
        if w<500: item.tap()
        else: item.click()
    def press(label):
        hit(game.get_by_role('button',name=label,exact=True))
    def score(key):
        return int(page.locator('#buddy-'+key).inner_text())
    def layout():
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),game.inner_text()
        tiny=game.locator('button:visible').evaluate_all('bs => bs.filter(b=>b.getBoundingClientRect().width<44 || b.getBoundingClientRect().height<44).map(b=>[b.innerText,b.getBoundingClientRect().width,b.getBoundingClientRect().height,getComputedStyle(b).scale])')
        assert not tiny,(tiny,game.inner_text())
        clipped=board.locator('button:visible').evaluate_all('bs=>bs.filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>[b.innerText,b.scrollWidth,b.clientWidth])')
        assert not clipped,(clipped,game.inner_text())
        assert board.locator('button:visible').evaluate_all('bs => bs.every(b=>b.innerText.trim() || b.getAttribute("aria-label"))')
    def success(i,earned):
        assert check.is_enabled(),game.inner_text()
        layout()
        press('Check')
        assert 'Yes!' in feedback.inner_text(),game.inner_text()
        assert score('carrots')==earned
        assert feedback.evaluate('e=>e.getBoundingClientRect().bottom<=innerHeight+1')
        press('Start challenges' if not i else 'Finish' if i==5 else 'Next')
    def error(word,earned):
        assert check.is_enabled()
        press('Check')
        assert word in feedback.inner_text(),game.inner_text()
        assert check.is_disabled()
        assert score('carrots')==earned
    def screenshot(label):
        if os.environ.get('BALANCE_SCREENSHOTS'):
            page.screenshot(path=os.environ['BALANCE_SCREENSHOTS']+'/'+str(w)+('-max-' if maximum else '-')+str(label)+'.png',full_page=True)

    def enter(value):
        for digit in str(value): press(digit)
        assert board.locator('output').inner_text()==str(value)
    def select(year):
        page.locator('#year-level').select_option(str(year))
        hit(page.locator('#home a[href="#maths"]'))
    def start(year):
        select(year)
        page.wait_for_selector('.eb-board')
        assert page.locator('#game-level-note').is_hidden()==(year==4)
        if year!=4: assert page.locator('#game-level-note').inner_text()=='Year 4 practice'
    if maximum or assist:
        page.locator('#year-level').select_option('4')
        hit(page.locator('#home a[href="#skills"]'))
        links=game.locator('a[href="#maths"]')
        links.first.wait_for()
        assert links.count()>=2
        assert 'Adjust a missing part' in game.inner_text()
        hit(links.first)
        page.wait_for_selector('.eb-board')
    else:
        start(4)
    scale=board.locator('.eb-scale')
    blank=board.locator('.eb-blank')
    for i,(move,steps,target,total) in enumerate(samples[int(maximum)]):
        layout()
        assert check.is_disabled() and blank.inner_text()=='?'
        assert scale.get_attribute('data-heavier')==''
        assert 'missing number' in board.get_by_role('math').get_attribute('aria-label')
        assert board.get_by_role('button',name='0',exact=True).is_disabled()
        if i==0:
            press('+1')
            assert scale.get_attribute('data-heavier')=='right'
            assert scale.locator('.eb-sign').inner_text()=='<'
            assert 'less than' in scale.get_attribute('aria-label')
            lp,rp=scale.locator('.eb-pan').evaluate_all("els=>els.map(el=>el.getBoundingClientRect().top)")
            assert rp>lp
            screenshot('unbalanced')
            press('Reset')
            assert blank.inner_text()=='?'
        if assist and i==1:
            press('+1')
            assert scale.get_attribute('data-heavier')=='left'
            assert scale.locator('.eb-sign').inner_text()=='>'
            enter(total)
            assert not board.locator('.eb-keypad button:enabled').count()
            error('heavier',1)
            press('Reset')
            assert board.locator('output').inner_text()=='?'
        if assist and i==2:
            press('Hint')
            assert 'gap' in feedback.inner_text()
        if i==4:
            press('Double')
            assert board.get_by_role('button',name='Double').is_disabled()
            press('Reset')
        for _ in range(steps):
            if w>500:
                btn=board.get_by_role('button',name=move,exact=True)
                btn.focus()
                page.keyboard.press('Space')
            else:
                press(move)
        assert blank.inner_text()==str(target),game.inner_text()
        assert scale.get_attribute('data-heavier')=='equal'
        assert scale.locator('.eb-sign').inner_text()=='='
        assert ' equals ' in scale.get_attribute('aria-label')
        assert 'missing number' not in scale.get_attribute('aria-label')
        assert check.is_disabled()
        if assist and i==3:
            enter(total+1)
            error('just one side',3)
            press('Erase')
            press(str(total%10))
        else:
            enter(total)
        assert game.locator('output').inner_text()==str(total)
        screenshot(i)
        success(i,i+1)
    assert ('2 without hints' if assist else '5 without hints') in game.locator('.round-end').inner_text(),game.inner_text()
    assert score('stars')==1 and score('carrots')==6
    assert page.locator('#buddy-closet').is_hidden()==assist
    if not assist:
        assert page.locator('#buddy').get_attribute('data-outfit')=='maths'
        assert page.locator('.gear-maths').is_visible()
    press('Play again')
    assert blank.inner_text()=='?' and check.is_disabled()
    hit(page.locator('#back'))
    for year in [5,6]:
        start(year)
        assert blank.inner_text()=='?'
        hit(page.locator('#back'))
    select(3)
    page.wait_for_selector('.equation')
    assert game.locator('.eb-board').count()==0
    for mode in ['Warm up','Year 3','Times tables','Year 3']:
        press(mode)
        assert game.locator('.equation').is_visible()
    for i in range(5):
        a,op,b,eq,c=game.locator('.equation span').all_inner_texts()
        assert eq=='='
        if op=='+':
            ans=int(c)-int(b if a=='?' else a)
        else:
            ans=int(c)+int(b) if a=='?' else int(a)-int(c)
        press(str(ans))
        if i<4: press('Next puzzle')
    assert 'Five solved!' in game.inner_text()
    assert score('stars')==2 and score('carrots')==11
    page.reload()
    page.wait_for_selector('.equation')
    assert score('stars')==2 and score('carrots')==11
    assert not errors,errors
    print(w,'×',h,'Balance + original Year 3 Missing Number passed. Assisted:',assist,'maximum:',maximum,flush=True)
    context.close()

if __name__=='__main__':
    with serve() as url, sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None,headless=True)
        play(browser,url,1280,900)
        play(browser,url,320,640,maximum=True)
        play(browser,url+'dist/',390,844,assist=True)
        play(browser,url,320,640)
        browser.close()
