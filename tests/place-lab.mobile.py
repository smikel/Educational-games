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

# Solutions are calculated independently of the JS engine. Mark numbers are
# one-based from the left; leading zeros in digit-card sequences are required.
rounds={
  3:[('build','12006'),('build','14035'),('trade','1 thousand','3426','14'),
     ('line',2,'100'),('order','10 024','10 204','10 240'),('build','13702')],
  4:[('build','106'),('build','037'),('trade','1 tenth','1.43','13'),
     ('order','0.06','0.56','0.6'),('shift',None,'28','L','280'),('shift',None,None,'RR','32')],
  5:[('build','2047'),('build','3052'),('trade','1 hundredth','3.142','12'),
     ('line',2,'0.001'),('order','0.99','0.998','1','1.001'),('line',4,'0.001')],
  6:[('shift','60','6.4','L','64'),('shift','80','7.4','L','74'),('shift','0.4','4.2','R','0.42'),
     ('shift','200',None,'LL','248'),('line',2,'−1'),('line',4,'3')]
}
largest={
  3:[rounds[3][0],('build','31007'),('trade','1 thousand','2643','16'),
     ('line',4,'100'),('order','21 009','21 090','21 900'),('build','30570')],
  4:[rounds[4][0],('build','072'),('trade','1 tenth','1.72','12'),
     ('order','0.09','0.89','0.9'),('shift',None,'68','L','680'),('shift',None,None,'RR','58')],
  5:[rounds[5][0],('build','1063'),('trade','1 hundredth','2.574','14'),
     ('line',4,'0.001'),('order','0.909','0.999','1.009','1.01'),('line',2,'0.001')],
  6:[rounds[6][0],('shift','80','8.4','L','84'),('shift','0.8','7.9','R','0.79'),
     ('shift','800',None,'LL','753'),('line',2,'−4'),('line',4,'2')]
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
    board=game.locator('.pv-board')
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
        assert game.locator('button').evaluate_all('bs => bs.every(b=>b.getBoundingClientRect().width>=44 && b.getBoundingClientRect().height>=44)'),game.inner_text()
        assert board.locator('button').evaluate_all('bs => bs.every(b=>b.scrollWidth<=b.clientWidth+1)'),game.inner_text()
        assert board.locator('button').evaluate_all('bs => bs.every(b=>b.innerText.trim() || b.getAttribute("aria-label"))')
    for year,tasks in (largest if maximum else rounds).items():
        page.locator('#year-level').select_option(str(year))
        if year in (3,5) or maximum:
            hit(page.locator('#home a[href="#skills"]'))
            links=game.locator('a[href="#place-lab"]')
            links.first.wait_for()
            assert links.count()==(2 if year in (4,6) else 1)
            hit(links.last)
        else:
            hit(page.locator('#home a[href="#place-lab"]'))
        page.wait_for_selector('.pv-board')
        assert game.get_by_role('region',name='Place Value Lab').is_visible()
        for index,(action,*answers) in enumerate(tasks):
            assert check.is_disabled()
            layout()
            if assist and index==2:
                press('Hint')
                assert feedback.inner_text()
            wrong=assist and index==1
            if action=='build':
                digits=answers[0]
                slots=board.locator('.pv-card')
                assert slots.count()==len(digits)
                assert board.locator('.pv-point').count()==int(year!=3)
                if index==1 and year==4:
                    assert board.locator('.pv-grid i').count()==100
                    assert board.locator('.pv-shaded').count()==int(digits)
                for i,n in enumerate(digits):
                    assert slots.nth(i).get_attribute('aria-pressed')=='true'
                    press('9' if wrong and i==1 else n)
                if index==0:
                    hit(slots.first)
                    press(digits[0])
                    assert check.is_enabled()
                assert board.locator('.pv-keys button:disabled').count()==10
            elif action=='trade':
                label,value,expected=answers
                press('1 hundred' if year==3 else '1 whole')
                assert check.is_disabled()
                if assist:
                    press(value)
                    press('Check')
                    assert 'count' in feedback.inner_text()
                    assert check.is_disabled()
                press(label)
                assert expected in board.locator('.pv-card').all_inner_texts()
                press(value)
            elif action=='line':
                mark,choice=answers
                ticks=board.locator('.pv-line button')
                assert ticks.count()==5
                hit(ticks.nth(2))
                assert check.is_disabled()
                hit(ticks.nth(mark-1))
                assert ticks.nth(mark-1).get_attribute('aria-pressed')=='true'
                press(choice)
            elif action=='order':
                assert board.get_by_role('button',name='Undo last').is_disabled()
                press(answers[-1]);press('Undo last')
                for n in answers:
                    press(n)
                assert board.locator('.pv-token').all_inner_texts()==answers
            elif action=='shift':
                estimate,fact,moves,expected=answers
                if estimate:
                    press('8' if wrong else estimate)
                if fact:
                    assert board.get_by_role('button',name='← Left').is_disabled()
                    if assist and year==6 and index==2:
                        press('8.4')
                        press('Right →')
                        press('Check')
                        assert 'Halve' in feedback.inner_text()
                    press(fact)
                    assert check.is_disabled()
                keys={'L':'← Left','R':'Right →'}
                press(keys[moves[0]])
                press('Reset')
                assert check.is_disabled()
                for move in moves:
                    press(keys[move])
                assert board.locator('.pv-status').inner_text()=='Cards show '+expected+'.'
            assert check.is_enabled(),(year,index,game.inner_text())
            if wrong:
                press('Check')
                assert ('estimate' if year==6 else 'Look again') in feedback.inner_text(),game.inner_text()
                assert check.is_disabled()
                assert score('carrots')==6*(year-3)+index
                if year==6:
                    press(answers[0])
                else:
                    assert slots.nth(1).get_attribute('aria-pressed')=='true'
                    press(digits[1])
            layout()
            if os.environ.get('PLACE_SCREENSHOTS'):
                page.screenshot(path=os.environ['PLACE_SCREENSHOTS']+'/'+str(w)+('-max-' if maximum else '-')+str(year)+'-'+str(index)+'.png',full_page=True)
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
            assert page.locator('#buddy').get_attribute('data-outfit')=='place-lab'
            assert page.locator('.gear-place-lab').is_visible()
        press('Play again')
        assert page.locator('#buddy-prize').is_hidden()
        hit(page.locator('#back'))
    page.reload()
    assert page.locator('#year-level').input_value()=='6'
    hit(page.locator('#home a[href="#place-lab"]'))
    page.wait_for_selector('.pv-board')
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
