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

# Signs, rounded answer, exact answer and decision solved independently.
# Piles are equivalent amounts with different denominations, not permutations.
rounds={
  3:[('+','30','32','Yes'),('stars','30','34','No'),('−','20','24','No'),('×','40','36','Too high'),
     ('coins','135c',['20c','10c','5c'],None),('−','30',['20c','10c','5c'],'Yes')],
  4:[('+','60','62','Yes'),('−','50','49','No'),('×','120','112','Too high'),
     ('÷','30','31','Too low'),('−','40','36','Yes'),('×','100','95','Estimate only')],
  5:[('×+','90','81','No'),('×+','170','156','Reserve enough'),('−÷','40','39','Too high'),
     ('×−','130','115','No'),('×+','130','141','Yes'),('×+','160','184','Exact only')],
  6:[('+','3','3.75','Yes'),('−','3','2.525','No'),('+','10','10.025','Too low'),
     ('−','10','9.875','No'),('+','4','3.975','No'),('−','0.7','0.665','Too high')]
}
largest={
  3:[rounds[3][0],('stars','50','47','Yes'),('−','30','33','Yes'),('×','30','24','Too high'),
     ('coins','140c',['20c','20c'],None),('−','20',['20c','5c'],'No')],
  4:[rounds[4][0],('−','50','52','Yes'),('×','180','192','Too low'),
     ('÷','30','29','Too high'),('−','20','24','No'),('×','120','126','Exact only')],
  5:[rounds[5][0],('×+','180','163','Reserve enough'),('−÷','26','25','Too high'),
     ('×−','130','119','Yes'),('×+','220','230','No'),('×+','190','206','Neither')],
  6:[rounds[6][0],('−','2','2.335','Yes'),('+','8','7.865','Too high'),
     ('−','8','8.035','Yes'),('+','5','5.575','Yes'),('−','0.3','0.365','Too low')]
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
    board=game.locator('.pl-board')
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
    def choose(which,name):
        hit(board.locator('.y3-row[role="group"]:not([aria-label="Choose a sign"])').nth(which).get_by_role('button',name=name,exact=True))
    def enter(number):
        for n in number:
            if n=='.':
                press('Decimal point')
            else:
                hit(board.locator('.pl-keys').get_by_role('button',name=n,exact=True))
    def add(coins):
        for coin in coins: press('Add '+coin)
    symbols={'+':'Add','−':'Subtract','×':'Multiply','÷':'Divide'}
    for year,tasks in (largest if maximum else rounds).items():
        page.locator('#year-level').select_option(str(year))
        if year in (3,5) or maximum:
            hit(page.locator('#home a[href="#skills"]'))
            links=game.locator('a[href="#plan-lab"]')
            links.first.wait_for()
            assert links.count()=={3:3,4:2,5:2,6:1}[year]
            hit(links.last)
        else:
            hit(page.locator('#home a[href="#plan-lab"]'))
        page.wait_for_selector('.pl-board')
        assert game.get_by_role('region',name='Plan Lab').is_visible()
        for index,(ops,estimate,exact,decision) in enumerate(tasks):
            assert check.is_disabled()
            layout()
            if assist and index==2:
                press('Hint')
                assert feedback.inner_text()
            wrong=assist and index==1
            if ops=='stars':
                assert game.get_by_role('button',name='Make tens').is_disabled()
                assert board.locator('.pl-stars i').count()==int(exact)
                choose(0,'40' if wrong else estimate)
                press('Make tens')
                assert str(int(exact)//10)+' complete rows' in board.locator('.pl-stars').get_attribute('aria-label')
                press('Mix again')
                assert check.is_disabled()
                press('Make tens')
            elif ops=='coins':
                choose(0,estimate)
                add(['$1',*exact])
                assert check.is_disabled()
                hit(board.locator('.pl-tray').last)
                if assist:
                    add([*exact,'$1'])
                    press('Check')
                    assert 'different mix' in feedback.inner_text() or 'new mix' in feedback.inner_text()
                    press('Undo coin')
                    add(['50c','50c'])
                else:
                    add(['50c','50c',*exact])
                assert board.locator('.pl-tray').last.get_attribute('aria-pressed')=='true'
            else:
                for i,op in enumerate(ops):
                    press('Add' if wrong and i==0 and year==4 else symbols[op])
                assert board.locator('.pl-sentence button').count()==len(ops)
                choose(0,estimate)
                if year==6:
                    mat=board.locator('.pl-mat')
                    assert 'aligned' not in mat.get_attribute('aria-label')
                    press('Slide left' if maximum else 'Slide right')
                    assert 'aligned' in mat.get_attribute('aria-label')
                    assert mat.locator('.pl-point').evaluate_all('ps=>ps.length===2 && ps[0].getBoundingClientRect().left===ps[1].getBoundingClientRect().left')
                    assert mat.locator('.pl-pad').count()>=1
            if ops!='coins':
                if isinstance(exact,list):
                    add(['$1']);press('Undo coin')
                    add(exact)
                else:
                    assert game.get_by_role('button',name='Erase').is_disabled()
                    enter('9');press('Erase')
                    enter(exact if not(wrong and year==6) else exact[:-1]+'4')
                    if year==6:
                        assert game.get_by_role('button',name='Decimal point').is_disabled()
                assert check.is_disabled()
                choose(1,'Pay less' if wrong and year==5 else decision)
                if year==6 and index==0:
                    assert check.is_enabled()
                    press('Slide right')
                    assert check.is_disabled()
                    press('Slide left')
            assert check.is_enabled(),(year,index,game.inner_text())
            if wrong:
                press('Check')
                expected={3:'loose stars',4:'sign',5:'reserve',6:'thousandths'}
                assert expected[year] in feedback.inner_text(),game.inner_text()
                assert check.is_disabled()
                assert score('carrots')==6*(year-3)+index
                if year==3: choose(0,estimate)
                if year==4: press('Subtract')
                if year==5: choose(1,decision)
                if year==6:
                    press('Erase');enter(exact[-1])
            layout()
            if os.environ.get('PLAN_SCREENSHOTS'):
                page.screenshot(path=os.environ['PLAN_SCREENSHOTS']+'/'+str(w)+('-max-' if maximum else '-')+str(year)+'-'+str(index)+'.png',full_page=True)
            press('Check')
            assert 'Yes!' in feedback.inner_text(),(year,index,game.inner_text())
            assert feedback.evaluate('e=>e.getBoundingClientRect().bottom<=innerHeight+1')
            assert score('carrots')==6*(year-3)+index+1
            assert score('stars')==year-3
            press('Start challenges' if index==0 else 'Finish' if index==5 else 'Next')
        assert score('stars')==year-2
        # Assisted Year 3 also submits a repeated coin mix on challenge 4.
        earned=(2 if year==3 else 3) if assist else 5
        assert str(earned)+' without hints' in game.locator('.round-end').inner_text(),game.inner_text()
        if assist:
            assert page.locator('#buddy-closet').is_hidden()
        else:
            assert page.locator('#buddy').get_attribute('data-outfit')=='plan-lab'
            assert page.locator('.gear-plan-lab').is_visible()
        press('Play again')
        assert page.locator('#buddy-prize').is_hidden()
        hit(page.locator('#back'))
    page.reload()
    assert page.locator('#year-level').input_value()=='6'
    hit(page.locator('#home a[href="#plan-lab"]'))
    page.wait_for_selector('.pl-board')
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
