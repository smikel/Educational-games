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

# Three hand-worked profiles: both ends of each question pool plus its middle.
samples=[
    ([([6,3,4],'After B',3),([6,6,8],'Same tick',0)],
     [(12,[4,3,7]),(6,[5,3,2]),(12,[6,3,4,5])],
     [1,2,'1/4','Trail B','4/5','2/10']),
    ([([9,8,6],'After B',1),([6,6,4],'Same tick',0)],
     [(6,[3,1,4]),(8,[7,2,5]),(6,[2,3,1,4])],
     [1,3,'3/4','Trail A','2/5','6/10']),
    ([([8,9,6],'Before B',1),([4,4,9],'Same tick',0)],
     [(12,[3,8,11]),(8,[7,2,5]),(12,[8,3,2,9])],
     [1,4,'3/4','Trail A','1/5','8/10'])
]

def play(browser,url,w,h,assist=False,maximum=False):
    context=browser.new_context(viewport=dict(width=w,height=h),has_touch=w<500,is_mobile=w<500,reduced_motion='reduce')
    page=context.new_page()
    page.set_default_timeout(4500)
    errors=[]
    page.on('pageerror',lambda exc:errors.append(str(exc)))
    page.on('response',lambda res:errors.append((res.status,res.url)) if res.status>=400 else None)
    page.on('requestfailed',lambda req:errors.append(req.url))
    page.add_init_script('Math.random=()=>.99999999;' if maximum else 'Math.random=()=>.5;' if assist else 'Math.random=()=>0;')
    page.goto(url)
    page.wait_for_selector('#year-level')
    game=page.locator('#game')
    board=game.locator('.y3-board')
    check=game.get_by_role('button',name='Check',exact=True)
    feedback=game.locator('.y3-feedback')

    def hit(item):
        if w<500: item.tap()
        else:
            item.focus()
            page.keyboard.press('Enter' if item.evaluate("el=>el.tagName==='A'") else 'Space')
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
        if os.environ.get('LINE_SCREENSHOTS'):
            page.screenshot(path=os.environ['LINE_SCREENSHOTS']+'/'+str(w)+('-max-' if maximum else '-')+str(label)+'.png',full_page=True)

    pad=board.locator('.fl-pad')
    slots=board.locator('.fl-slots button')
    clear=board.get_by_role('button',name='Clear',exact=True)
    def key(n):
        hit(pad.get_by_role('button',name=str(n),exact=True))
    def threshold(n):
        hit(board.get_by_role('group',name='Parts in one cup').get_by_role('button',name=str(n),exact=True))
    def distance(n):
        hit(board.get_by_role('group',name='Gap in jumps').get_by_role('button',name=str(n),exact=True))
    page.locator('#year-level').select_option('6')
    if maximum or assist:
        hit(page.locator('#home a[href="#skills"]'))
        pairs=game.locator('a[href="#fractions"]')
        pairs.first.wait_for()
        assert pairs.count()==2
        assert 'Place three fractions' in game.inner_text()
        hit(pairs.last)
    else:
        hit(page.locator('#home a[href="#fractions"]'))
    page.wait_for_selector('.fl-board')
    assert page.locator('#game-level-note').is_hidden()
    lines,recipes,young=samples[2 if maximum else int(assist)]
    for i,(locations,order,gap) in enumerate([([6,4,2],'After B',2),*lines]):
        layout()
        assert check.is_disabled() and clear.is_disabled()
        assert board.locator('.fl-proof').is_hidden()
        if i==0:
            if w>500:
                slots.first.focus()
                page.keyboard.press('Tab')
                assert slots.nth(1).evaluate('e=>e===document.activeElement')
                page.keyboard.press('Space')
                assert slots.nth(1).get_attribute('aria-pressed')=='true'
            key(1)
            hit(clear)
            assert board.locator('.fl-scene circle').count()==0
            assert slots.first.get_attribute('aria-pressed')=='true'
        if assist and i==2:
            press('Hint')
            assert 'bottom' in feedback.inner_text()
        for j,n in enumerate(locations):
            assert slots.nth(j).get_attribute('aria-pressed')=='true'
            key(n-1 if assist and i==1 and j==0 else n)
        assert board.locator('.fl-proof').is_visible()
        assert pad.is_hidden()
        assert board.locator('.fl-scene').evaluate("node=>node.getBoundingClientRect().top>=document.querySelector('#buddy').getBoundingClientRect().bottom-1")
        assert check.is_disabled()
        press('Before B' if assist and i==1 else order)
        assert check.is_disabled()
        distance(gap)
        if assist and i==1:
            error('Check 3/4',1)
            hit(slots.first)
            key(9)
            error('All three pins',1)
            press(order)
            distance(2)
            error('jumps between',1)
            distance(gap)
        assert board.locator('.fl-scene circle').count()==3
        labels=board.locator('.fl-scene').get_attribute('aria-label')
        for j,n in enumerate(locations):
            assert 'ABC'[j]+' at jump '+str(n) in labels
        points=board.locator('.fl-scene circle').evaluate_all('els=>els.map(e=>[e.cx.baseVal.value,e.cy.baseVal.value])')
        assert (points[0][0]==points[1][0])==(order=='Same tick')
        assert len({p[1] for p in points})==3
        screenshot(i)
        success(i,i+1)
    for i,(d,values) in enumerate(recipes,3):
        assert check.is_disabled()
        assert pad.is_hidden()
        if assist and i==3:
            threshold(8)
            key(4)
            threshold(4)
            assert clear.is_disabled() and check.is_disabled()
            for n in [2,1,3]: key(n)
            error('different number',3)
        threshold(d)
        assert check.is_disabled() and clear.is_disabled()
        assert pad.locator('button:visible').count()==d
        assert all(s.startswith('?') for s in slots.locator('strong').all_inner_texts())
        if assist and i==3:
            for n in [3,2,4]: key(n)
            error('Check 1/6',3)
            hit(slots.nth(1))
            key(1)
            hit(slots.last)
            key(3)
            error('Add what goes in',3)
            hit(slots.last)
            key(4)
        else:
            for n in values: key(n)
        assert slots.locator('strong').all_inner_texts()==[str(n)+'/'+str(d) for n in values]
        for j,n in enumerate(values):
            assert slots.nth(j).locator('.fl-strip i').count()==d
            assert slots.nth(j).locator('.fl-filled').count()==n
        screenshot(i)
        success(i,i+1)
    assert ('2 without hints' if assist else '5 without hints') in game.locator('.round-end').inner_text(),game.inner_text()
    assert score('stars')==1 and score('carrots')==6
    if assist: assert page.locator('#buddy-closet').is_hidden()
    else:
        assert page.locator('#buddy').get_attribute('data-outfit')=='fractions'
        assert page.locator('.gear-fractions').is_visible()
    press('Play again')
    assert check.is_disabled() and clear.is_disabled()
    hit(page.locator('#back'))
    for year in [5,4,3]:
        page.locator('#year-level').select_option(str(year))
        hit(page.locator('#home a[href="#fractions"]'))
        page.wait_for_selector('.y3-question')
        assert game.locator('.fl-board').count()==0
        assert page.locator('#game-level-note').is_hidden()
        if year!=3: hit(page.locator('#back'))
    assert game.locator('.y3-question').inner_text()=='Help Bunny hop halfway.'
    for i,answer in enumerate(young):
        if isinstance(answer,int):
            for _ in range(answer): press('Hop →')
        else: press(answer)
        success(i,i+7)
    assert score('stars')==2 and score('carrots')==12
    page.reload()
    page.wait_for_selector('.y3-hops')
    assert score('stars')==2 and score('carrots')==12
    assert not errors,errors
    print(w,'×',h,'touch' if w<500 else 'keyboard','Year 6 + baseline Year 3 passed. Assisted:',assist,'maximum:',maximum,flush=True)
    context.close()

if __name__=='__main__':
    with serve() as url, sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None,headless=True)
        play(browser,url,1280,900)
        play(browser,url,320,640,maximum=True)
        play(browser,url+'dist/',390,844,assist=True)
        play(browser,url,320,640)
        browser.close()
