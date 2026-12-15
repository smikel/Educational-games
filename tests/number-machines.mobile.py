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

# Build the blocks, predict an unseen input and explain the pattern.
# Worked answers at both RNG boundaries; do not read the game logic to solve.
rounds={
  3:[('0 or 5','Pass','Pass','The endings alternate: 5, 0'),
     ('0 2 4 6 8','Pass','Pass','Ten makes five pairs'),
     ('+2','×2','32','First equal jumps, then doubles'),
     ('0','Stop','Stop','All full tens end in 0'),
     ('×2','+2','14','The last jumps are +2'),
     ('0 or 5','Stop','Pass','Every full ten also makes fives')],
  4:[('+1','+2','12','Only the start is odd'),
     ('0 2 4 6 8','Stop','Pass','An odd number leaves one unpaired'),
     ('+3','+5','22','Odd jumps swap odd and even'),
     ('+3','×2','29','Doubling always makes pairs'),
     ('×3','+4','25','Three lots of an odd stay odd'),
     ('+3','×3','99','Odd + odd is even, odd × odd is odd')],
  5:[('Multiple of 3','Both','Pass','Every sixth number passes'),
     ('Multiple of 4','Both','Pass','12 is the first positive match'),
     ('Factor of 36','Both','Pass','12 divides both numbers exactly'),
     ('Multiple of 6','At least one','Pass','12 passes both tests'),
     ('Multiple of 10','A but not B','Stop','Passing numbers end in 5'),
     ('Multiple of 3','Both','Stop','A factor fits into the target')],
  6:[('+0.25','+0.5','2.5','The step doubles at 1'),
     ('+1/4','+2/4','8/4','Four tiles make one whole'),
     ('+1.25','×2','22','Once doubling, the jumps grow'),
     ('×2','+2','14','Doubling depends on the input'),
     ('Add □','2','30','Divide by 3, then take off the key'),
     ('Subtract □','4','11','Double, then add the key')]
}
largest={
  3:[rounds[3][0],('0 2 4 6 8','Pass','Stop',rounds[3][1][-1]),('+3','×2','48',rounds[3][2][-1]),
     ('0','Stop','Pass',rounds[3][3][-1]),('×2','+2','18',rounds[3][4][-1]),('0 or 5','Stop','Stop',rounds[3][5][-1])],
  4:[rounds[4][0],('0 2 4 6 8','Stop','Stop',rounds[4][1][-1]),('+5','+3','26',rounds[4][2][-1]),('+3','×2','37',rounds[4][3][-1]),
     ('×3','+4','31',rounds[4][4][-1]),('+5','×3','171',rounds[4][5][-1])],
  5:[rounds[5][0],('Multiple of 4','Both','Stop',rounds[5][1][-1]),('Factor of 36','Both','Stop',rounds[5][2][-1]),
     ('Multiple of 6','At least one','Stop',rounds[5][3][-1]),('Multiple of 10','A but not B','Pass',rounds[5][4][-1]),
     ('Multiple of 4','Both','Pass',rounds[5][5][-1])],
  6:[rounds[6][0],('+1/4','+2/4','10/4',rounds[6][1][-1]),('+1.25','×2','24',rounds[6][2][-1]),
     ('×2','+2','22',rounds[6][3][-1]),('Add □','4','36',rounds[6][4][-1]),('Subtract □','8','9',rounds[6][5][-1])]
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
    board=game.locator('.nm-board')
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
    answer_groups=board.locator('.nm-controls [role=group], .nm-finish [role=group]')
    def choose(i,name):
        hit(answer_groups.nth(i).get_by_role('button',name=name,exact=True))
    def wrong_choice(i,right):
        for btn in answer_groups.nth(i).get_by_role('button').all():
            if btn.inner_text()!=right:
                hit(btn)
                return
        raise AssertionError(right)
    def run():
        press('Run machine')
        assert check.is_disabled()
        assert answer_groups.count()==4
        assert '?' not in board.locator('tbody').inner_text()
    for year,base in (largest if maximum else rounds).items():
        # Fixed RNG leaves the same five challenge types; the common round
        # wrapper uses them twice when no fresh generated variants exist.
        tasks=base+base[1:]
        prior_reward=11*(year-3)
        page.locator('#year-level').select_option(str(year))
        if year in (3,5) or maximum:
            hit(page.locator('#home a[href="#skills"]'))
            links=game.locator('a[href="#number-machines"]')
            links.first.wait_for()
            assert links.count()=={3:1,4:2,5:2,6:3}[year]
            hit(links.last)
        else:
            hit(page.locator('#home a[href="#number-machines"]'))
        page.wait_for_selector('.nm-board')
        assert game.get_by_role('region',name='Number Machines').is_visible()
        for index,(a,b,prediction,why) in enumerate(tasks):
            assert check.is_disabled()
            assert board.get_by_role('button',name='Run machine').is_disabled()
            assert answer_groups.count()==2
            layout()
            if assist and index==2:
                press('Hint')
                assert feedback.inner_text()
            choose(0,a)
            assert board.get_by_role('button',name='Run machine').is_disabled()
            choose(1,b)
            if assist and index==1:
                wrong_choice(0,a)
                run()
                bad=board.locator('tbody').inner_text()
                choose(2,prediction)
                choose(3,why)
                press('Check')
                assert 'Row ' in feedback.inner_text(),game.inner_text()
                assert check.is_disabled()
                assert score('carrots')==prior_reward+index
                choose(0,a)
                assert answer_groups.count()==2
                assert board.locator('tbody').inner_text().count('?')==4
            run()
            trace=board.get_by_role('group',name='Inspect trial')
            assert trace.get_by_role('button').count()==4
            hit(trace.get_by_role('button',name='Trial 4'))
            assert board.locator('tbody tr.nm-inspected').inner_text()==board.locator('tbody tr').nth(3).inner_text()
            assert board.locator('.nm-route-result').inner_text().startswith('✓ Matches the goal')
            assert check.is_disabled()
            if assist and index==1:
                assert bad!=board.locator('tbody').inner_text()
                wrong_choice(2,prediction)
                choose(3,why)
                press('Check')
                assert 'four trials match' in feedback.inner_text(),game.inner_text()
                choose(2,prediction)
                wrong_choice(3,why)
                press('Check')
                assert 'explanation' in feedback.inner_text(),game.inner_text()
                assert score('carrots')==prior_reward+index
            if year==6 and index==1:
                assert board.locator('.nm-strip i').count()==(21 if maximum else 15)
            choose(2,prediction)
            choose(3,why)
            assert check.is_enabled(),(year,index,game.inner_text())
            layout()
            if os.environ.get('MACHINE_SCREENSHOTS'):
                page.screenshot(path=os.environ['MACHINE_SCREENSHOTS']+'/'+str(w)+('-max-' if maximum else '-')+str(year)+'-'+str(index)+'.png',full_page=True)
            press('Check')
            assert 'Yes!' in feedback.inner_text(),(year,index,game.inner_text())
            assert feedback.evaluate('e=>e.getBoundingClientRect().bottom<=innerHeight+1')
            assert score('carrots')==prior_reward+index+1
            assert score('stars')==year-3
            press('Start challenges' if index==0 else 'Finish' if index==10 else 'Next')
        assert score('stars')==year-2
        earned=8 if assist else 10
        assert str(earned)+' without hints' in game.locator('.round-end').inner_text(),game.inner_text()
        if assist:
            assert page.locator('#buddy-closet').is_hidden()
        else:
            assert page.locator('#buddy').get_attribute('data-outfit')=='number-machines'
            assert page.locator('.gear-number-machines').is_visible()
        press('Play again')
        assert page.locator('#buddy-prize').is_hidden()
        hit(page.locator('#back'))
    page.reload()
    assert page.locator('#year-level').input_value()=='6'
    hit(page.locator('#home a[href="#number-machines"]'))
    page.wait_for_selector('.nm-board')
    assert score('carrots')==44 and score('stars')==4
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
