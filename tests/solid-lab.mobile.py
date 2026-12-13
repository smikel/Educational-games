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

# Worked examples at opposite generator boundaries, independently solved.
# l = layers, m = stack heights, n = net squares (zero-based row-major),
# c = compare, s = slices, p = end panels, r = choose a roof.
cylinder=('', 'Cylinder','Two flat ends and a curve')
tent=('p','2 triangles','Triangular prism')
pyramid=('p','4 triangles','Square pyramid')
rounds={
    3:[('l2','4'),('', 'Cube','Flat square faces'),('l2','8','Yes'),cylinder,
       ('c','A','8 cm³'),('m222','Equal heights')],
    4:[('m12','3'),('m123123','12'),('m3311','8'),('l2','8'),('r','Triangular prism','Ridge'),('m222200','4')],
    5:[('n9','F'),('n7','F'),pyramid,tent,('n7,9','F'),('c','Same','12 cm³')],
    6:[('s','Square','Same size'),('s','Square','Smaller','No'),('s','Triangle','Same size','Yes'),
       ('s','Circle','Same size','No'),('l4','6','24 cm³'),('l3','4','12 m³')]
}
largest={
    3:[rounds[3][0],('', 'Ball','Curved all over'),('l3','6','No'),cylinder,('c','B','6 cm³'),('m22','Equal heights')],
    4:[rounds[4][0],('m321321','12'),('m333111','12'),('l3','18'),('r','Square pyramid','Point'),('m222002','4')],
    5:[rounds[5][0],('n8','B'),tent,pyramid,('n10,4','E'),('c','Same','18 cm³')],
    6:[*rounds[6][:4],('l2','9','18 cm³'),('l4','3','12 m³')]
}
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
    board=game.locator('.sl-board')
    check=game.get_by_role('button',name='Check',exact=True)
    feedback=game.locator('.y3-feedback')

    def hit(item):
        if w<500: item.tap()
        else: item.click()
    def press(label):
        hit(game.get_by_role('button',name=label,exact=True))
    def answer(index,label):
        group=board.locator('.y3-row[role=group]:not([aria-label="Look from"]):not([aria-label="Cut height"])').nth(index)
        hit(group.get_by_role('button',name=label,exact=True))
    def score(key):
        return int(page.locator('#buddy-'+key).inner_text())
    def layout():
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),game.inner_text()
        assert game.locator('button').evaluate_all('bs => bs.every(b=>b.getBoundingClientRect().width>=44 && b.getBoundingClientRect().height>=44)'),game.inner_text()
        assert board.locator('button').evaluate_all('bs => bs.every(b=>b.scrollWidth<=b.clientWidth+1)'),game.inner_text()
        assert board.locator('.sl-picture').evaluate_all('fs => fs.every(f=>f.getAttribute("aria-label"))')
    for year,tasks in (largest if maximum else rounds).items():
        page.locator('#year-level').select_option(str(year))
        if year in (3,5):
            hit(page.locator('#home a[href="#skills"]'))
            page.wait_for_selector('#game a[href="#solid-lab"]')
            assert game.locator('a[href="#solid-lab"]').count()==1
            hit(game.locator('a[href="#solid-lab"]'))
        else:
            hit(page.locator('#home a[href="#solid-lab"]'))
        page.wait_for_selector('.sl-board')
        for index,(action,*answers) in enumerate(tasks):
            assert check.is_disabled()
            layout()
            if assist and index==2:
                press('Hint')
                assert feedback.inner_text()
            wrong=assist and index==1
            if action.startswith('l'):
                assert board.get_by_role('button',name='Remove layer').is_disabled()
                press('Add layer');press('Remove layer')
                for _ in range(int(action[1])-1): press('Add layer')
                press('Separate layers')
                assert 'Layers' in board.locator('.sl-view').last.get_attribute('aria-label')
                press('Stack layers')
            if action.startswith('m'):
                stacks=board.locator('.sl-stack button')
                assert stacks.count()==len(action)-1
                hit(stacks.first);press('Undo')
                assert stacks.first.inner_text()=='0'
                for i,hgt in enumerate(action[1:]):
                    for _ in range(int(hgt)): hit(stacks.nth(i))
                if stacks.count()>3:
                    for angle in ['Front','Top','Solid']:
                        press(angle)
                        assert board.locator('.sl-view').first.get_attribute('aria-label').startswith(angle)
                if wrong: hit(stacks.nth(2))
            if action.startswith('n'):
                def place(id):
                    hit(board.locator('.sl-net').locator(':scope > *').nth(id))
                assert board.get_by_role('button',name='Fold').is_disabled()
                if not maximum and index==1:
                    place(2);press('Fold')
                    assert 'overlap' in board.locator('.sl-status').inner_text()
                    assert board.get_by_role('button',name='Turn over').is_disabled()
                for k in action[1:].split(','): place(int(k))
                press('Fold')
                assert 'net folds' in board.locator('.sl-status').inner_text()
                cube=board.locator('.sl-view')
                side1=cube.get_attribute('aria-label')
                press('Turn over')
                side2=cube.get_attribute('aria-label')
                labels=lambda s:{word[-1] for word in s.split(', ')}
                assert labels(side1) | labels(side2)==set('ABCDEF')
                if index==0:
                    answer(0,'F')
                    assert check.is_enabled()
                    place(9)
                    assert check.is_disabled() and cube.is_hidden()
                    place(9);press('Fold')
                    assert check.is_disabled()
            if action=='s':
                press('High')
                assert 'Low too' in board.locator('.sl-status').inner_text()
                assert check.is_disabled()
                press('Low')
                assert 'Both cuts' in board.locator('.sl-status').inner_text()
                press('High')
                if index==1: assert '25%' in board.locator('.sl-view').get_attribute('aria-label')
            if action=='c':
                press('Separate layers')
                assert board.locator('.sl-view').count()==2
            if action=='p':
                answer(0,'2 squares')
                assert 'will not close' in board.locator('.sl-status').inner_text()
            if action=='r': answer(0,'Box')
            for i,value in enumerate(answers):
                if wrong and i==0: value={3:'Ball',4:'12',5:'A',6:'Circle'}[year]
                answer(i,value)
            if wrong:
                press('Check')
                expected={3:'surfaces',4:'stack 3',5:'share an edge',6:'gold shape'}[year]
                assert expected in feedback.inner_text(),feedback.inner_text()
                assert check.is_disabled()
                assert score('carrots')==6*(year-3)+index
                if year==4:
                    for _ in range(3): hit(stacks.nth(2))
                else: answer(0,answers[0])
            layout()
            if os.environ.get('SOLID_SCREENSHOTS'):
                page.screenshot(path=os.environ['SOLID_SCREENSHOTS']+'/'+str(w)+('-max-' if maximum else '-')+str(year)+'-'+str(index)+'.png',full_page=True)
            press('Check')
            assert 'Yes!' in feedback.inner_text(),(year,index,game.inner_text())
            assert feedback.evaluate('e=>e.getBoundingClientRect().bottom<=innerHeight+1')
            assert score('carrots')==6*(year-3)+index+1
            assert score('stars')==year-3
            press('Start challenges' if index==0 else 'Finish' if index==5 else 'Next')
        assert score('stars')==year-2
        earned=3 if assist else 5
        assert str(earned)+' without hints' in game.locator('.round-end').inner_text()
        if assist:
            assert page.locator('#buddy-closet').is_hidden()
        else:
            assert page.locator('#buddy').get_attribute('data-outfit')=='solid-lab'
            assert page.locator('.gear-solid-lab').is_visible()
        press('Play again')
        assert page.locator('#buddy-prize').is_hidden()
        hit(page.locator('#back'))
    page.reload()
    assert page.locator('#year-level').input_value()=='6'
    hit(page.locator('#home a[href="#solid-lab"]'))
    page.wait_for_selector('.sl-board')
    assert score('carrots')==24 and score('stars')==4
    assert not errors,errors
    print(w,'×',h,'Years 3–6 passed, assisted:',assist,'maximum:',maximum,flush=True)
    context.close()

if __name__=='__main__':
    with serve() as url, sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None,headless=True)
        play(browser,url,320,640,maximum=True)
        play(browser,url+'dist/',390,844,assist=True)
        play(browser,url,320,640)
        play(browser,url,1280,900)
        browser.close()
