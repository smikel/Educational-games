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

# Independently worked layouts. Cell and axis indices start at zero.
# A stamp keeps its orientation between placements. L/R are quarter turns.
rounds={
  3:[([6,10],'up'),([1,3],'left'),([14,12],'right'),([5,1,3],'down'),([14,12,4],'down'),([1,3,11],'up')],
  4:[([3,6,10],'Flip left/right'),([9,12,14],'Flip up/down'),([2,7,10,15],'Flip left/right'),
     ([10,13,15],'Half turn'),([7,8,14],'Quarter turn'),([3,5,9,10,12,15],'Quarter turn')],
  5:[(2,'2 right, 2 up'),(3,'2 right, 3 up'),(2,'(2, 3)'),
     ('Slide right','Position'),('Flip left/right','Vertical'),('Quarter turn','Area')],
  6:[[('RR',3)],[('RR',2),('LL',6),('RR',8)],[('FRR',8),('LL',9)],
     [('',2),('RR',5),('',7)],[('R',3),('LL',4),('L',10)],[('FL',2),('FRR',4),('F',7)]]
}
largest={
  3:[rounds[3][0],([2,0],'right'),([13,15],'left'),([6,2,0],'down'),([13,15,7],'down'),([2,0,8],'up')],
  4:[rounds[4][0],([1,3,6],'Flip up/down'),([0,5,8,13],'Flip left/right'),
     ([0,2,5],'Half turn'),([1,7,8],'Quarter turn'),([0,3,5,6,10,12],'Quarter turn')],
  5:[rounds[5][0],(0,'2 left, 3 up'),(1,'(1, 3)'),*rounds[5][3:]],
  6:[rounds[6][0],[('',0),('RR',2),('LL',6)],[('FRR',0),('LL',1)],
     [('',0),('',2),('RR',5)],[('',0),('R',3),('LL',4)],[('FL',0),('F',2),('FRR',5)]]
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
    board=game.locator('.mm-board')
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
        clipped=board.locator('button').evaluate_all('bs=>bs.filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>[b.innerText,b.scrollWidth,b.clientWidth])')
        assert not clipped,(clipped,game.inner_text())
        assert board.locator('button').evaluate_all('bs => bs.every(b=>b.innerText.trim() || b.getAttribute("aria-label"))')
    def place(i):
        hit(board.locator('.mm-cell').nth(i))
    def labels(order):
        for i in order: hit(board.locator('.mm-axis').nth(i))
    def tiles(moves):
        for turns,cell in moves:
            for turn in turns: press({'L':'Turn left','R':'Turn right','F':'Flip'}[turn])
            empty=board.locator('.mm-cell:not(.mm-piece)').count()
            place(cell)
            assert board.locator('.mm-cell:not(.mm-piece)').count()<empty,(moves,turns,cell,game.inner_text())
    def check_error(word):
        assert check.is_enabled()
        press('Check')
        assert word in feedback.inner_text(),game.inner_text()
        assert check.is_disabled()
        assert score('carrots')==6*(year-3)+index
    for year,tasks in (largest if maximum else rounds).items():
        page.locator('#year-level').select_option(str(year))
        if year in (3,5) or maximum:
            hit(page.locator('#home a[href="#skills"]'))
            links=game.locator('a[href="#map-maker"]')
            links.first.wait_for()
            assert links.count()=={3:1,4:1,5:2,6:1}[year]
            hit(links.last)
        else:
            hit(page.locator('#home a[href="#map-maker"]'))
        page.wait_for_selector('.mm-board')
        assert game.get_by_role('region',name='Map Maker').is_visible()
        for index,task in enumerate(tasks):
            assert check.is_disabled()
            layout()
            if assist and index==(1 if year==6 else 2):
                press('Hint')
                assert feedback.inner_text()
            if index==0:
                hit(board.locator('summary'))
                assert 'Row 1:' in board.locator('.mm-text').inner_text()
                layout()
                hit(board.locator('summary'))
            if index==0 and w>=1000:
                page.emulate_media(media='print')
                assert board.locator('.mm-info').is_visible()
                assert board.locator('.mm-text').is_visible(),year
                page.emulate_media(media='screen')
                if year==3:
                    cell=board.locator('.mm-cell').nth(6)
                    cell.focus()
                    page.keyboard.press('Enter')
                    assert 'Tree' in cell.inner_text()
                    undo=board.get_by_role('button',name='Undo')
                    undo.focus()
                    page.keyboard.press('Space')
                    assert not cell.inner_text()
                if year==4:
                    assert 'columns 2 and 3' in board.locator('.mm-text').text_content()
            if year in (3,4):
                spots,answer=task
                if assist and index==1:
                    if year==3:
                        place(9)
                        assert 'taken' in board.locator('.mm-status').inner_text()
                    for i in ([0,3] if year==3 else [8,12,14]): place(i)
                    press(answer)
                    check_error('Tent' if year==3 else 'tiles')
                    if year==3:
                        press('Undo')
                        press('Undo')
                        assert check.is_disabled()
                    else:
                        place(8)
                        assert check.is_disabled()
                        spots=[9]
                for i in spots: place(i)
                if year==4 and index==4:
                    press('Half turn')
                    assert '4 of 4' in board.locator('.mm-status').inner_text()
                press(answer)
                if year==4: assert 'line up' in board.locator('.mm-status').inner_text()
            if year==5:
                target,answer=task
                if index<=2:
                    if assist and index==1:
                        labels([1,0,2,3,4,5,6,7])
                        place(target)
                        press(answer)
                        check_error('Check the scales')
                        press('Reset')
                    if index<2:
                        assert board.locator('.mm-crossing').first.is_disabled()
                        labels(range(8))
                    assert board.locator('.mm-axis').all_inner_texts()==['0','1','2','3']*2
                    assert board.locator('.mm-crossing').first.is_enabled()
                    if index==0:
                        place(4)
                        press('Undo')
                        assert board.locator('.mm-pin').count()==0
                    place(target)
                    assert board.locator('.mm-pin').count()==1
                else:
                    press('Slide down')
                    assert '4 of 4' not in board.locator('.mm-status').inner_text()
                    press(target)
                    assert board.locator('.mm-painted.mm-outline').count()==4
                press(answer)
            if year==6:
                if index==0:
                    place(0)
                    assert 'overlap' in board.locator('.mm-status').inner_text()
                    place(3)
                    assert 'edge' in board.locator('.mm-status').inner_text()
                    assert check.is_disabled()
                if assist and index==2:
                    tiles([('',8),('RR',11)])
                    check_error('Flip')
                    press('Undo')
                    assert check.is_disabled()
                    press('Reset')
                tiles(task)
                assert board.locator('.mm-cell:not(.mm-piece)').count()==0
            assert check.is_enabled(),(year,index,game.inner_text())
            layout()
            if os.environ.get('MAP_SCREENSHOTS'):
                page.screenshot(path=os.environ['MAP_SCREENSHOTS']+'/'+str(w)+('-max-' if maximum else '-')+str(year)+'-'+str(index)+'.png',full_page=True)
            press('Check')
            assert 'Yes!' in feedback.inner_text(),(year,index,game.inner_text())
            assert feedback.evaluate('e=>e.getBoundingClientRect().bottom<=innerHeight+1')
            assert score('carrots')==6*(year-3)+index+1
            assert score('stars')==year-3
            press('Start challenges' if index==0 else 'Finish' if index==5 else 'Next')
        assert score('stars')==year-2
        earned=3 if assist else 5
        assert str(earned)+' without hints' in game.locator('.round-end').inner_text(),game.inner_text()
        if assist:
            assert page.locator('#buddy-closet').is_hidden()
        else:
            assert page.locator('#buddy').get_attribute('data-outfit')=='map-maker'
            assert page.locator('.gear-map-maker').is_visible()
        press('Play again')
        assert page.locator('#buddy-prize').is_hidden()
        hit(page.locator('#back'))
    page.reload()
    assert page.locator('#year-level').input_value()=='6'
    hit(page.locator('#home a[href="#map-maker"]'))
    page.wait_for_selector('.mm-board')
    assert score('carrots')==24 and score('stars')==4
    assert not errors,errors
    print(w,'×',h,'Years 3–6 passed, assisted:',assist,'maximum:',maximum,flush=True)
    context.close()

if __name__=='__main__':
    with serve() as url, sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None,headless=True)
        play(browser,url,1280,900)
        play(browser,url,320,640,maximum=True)
        play(browser,url+'dist/',390,844,assist=True)
        play(browser,url,320,640)
        browser.close()
