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

# Paths and answers are independently worked, not copied from the game's evaluator.
# Commands: t=toggle given row-major tiles, f=walk unit steps, d=adjust down,
# r=adjust rows, l=build a rectangle with the chosen width and height.
walk='fRRRDDLLLUU'
rounds={
    3:[('t######','6'),('t########','8'),('r2','4 ÷ 2'),
       ('t#..###','4 cm²'),('','A','2'),('t#####.......',)],
    4:[(walk,'10','6'),('t#####.#..','6 cm²','12 cm'),('fRDRRDLLLUU','10 m','4 m²'),
       ('','8','11'),('','A','4'),('t###.###.....',),
       ('','9 m²'),('','14 m'),('','3 m²'),('','13 m'),('','11 joins')],
    5:[(walk,'10 m','6 m²'),('t####','4 cm²','8 cm'),('fRDRURDDLLLUU','12 m','5 m²'),
       ('t#..###','16 m²','20 m'),('','A','4'),('t######.#....',)],
    6:[('d3','3 × 4'),('d3','Length × width','15 m²'),('','28 m²','$84'),('d4','20 ÷ 5'),
       ('','6 m²','29 m²'),('l46',)]
}
largest={
    3:[rounds[3][0],('t############','12'),('r4','16 ÷ 4'),
       ('t.#####','5 cm²'),('','B','1'),('t########....',)],
    4:[rounds[4][0],('t##..####','6 cm²','12 cm'),('fRRDDLLLURU','10 m','5 m²'),
       ('','11','13'),('','B','4'),('t######......',),
       ('','27 m²'),('','28 m'),('','3 m²'),('','27 m'),('','40 joins')],
    5:[rounds[5][0],('t#########','9 cm²','12 cm'),('fRRRRDDLULDLLUU','14 m','7 m²'),
       ('t.#####','20 m²','20 m'),('','B','4'),('t#####.#.#...',)],
    6:[rounds[6][0],('d4','Length × width','28 m²'),('','45 m²','$135'),('d6','48 ÷ 8'),
       ('','12 m²','42 m²'),('l74',)]
}
directions=dict(L='Left',R='Right',U='Up',D='Down')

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
    board=game.locator('.al-board')
    check=game.get_by_role('button',name='Check',exact=True)
    feedback=game.locator('.y3-feedback')

    def hit(item):
        if w<500: item.tap()
        else: item.click()
    def press(label):
        hit(game.get_by_role('button',name=label,exact=True))
    def answer(index,label):
        group=board.locator('.y3-row[role=group]:not(.al-controls)').nth(index)
        hit(group.get_by_role('button',name=label,exact=True))
    def score(key):
        return int(page.locator('#buddy-'+key).inner_text())
    def layout():
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),game.inner_text()
        assert game.locator('button').evaluate_all('bs => bs.every(b=>b.getBoundingClientRect().width>=44 && b.getBoundingClientRect().height>=44)'),game.inner_text()
        assert board.locator('button').evaluate_all('bs => bs.every(b=>b.scrollWidth<=b.clientWidth+1)'),game.inner_text()
        assert board.locator('.al-picture').evaluate_all('fs => fs.every(f=>f.getAttribute("aria-label"))')
    for year,tasks in (largest if maximum else rounds).items():
        page.locator('#year-level').select_option(str(year))
        hit(page.get_by_role('button',name='Maths',exact=True))
        hit(page.locator('#home a[href="#area-lab"]'))
        page.wait_for_selector('.al-board')
        # Each seeded batch has the same five scored puzzles, then the shared
        # round wrapper replays them after checking for unseen variants.
        if year!=4: tasks=[*tasks,*tasks[1:]]
        for index,(action,*answers) in enumerate(tasks):
            assert check.is_disabled()
            layout()
            if assist and index==2:
                press('Hint')
                assert feedback.inner_text()
            wrong=assist and index==1
            if action.startswith('t'):
                mask=action[1:]
                cells=board.locator('.al-cell')
                assert cells.count()==len(mask)
                hit(cells.first)
                hit(cells.first)
                assert check.is_disabled()
                for i,flag in enumerate(mask):
                    if flag=='#': hit(cells.nth(i))
                if wrong and year==3: hit(cells.first)
                if wrong and year==4: hit(cells.nth(5))
                if year==4 and index==5:
                    before=board.locator('.al-status').inner_text()
                    assert before=='Tiles placed: 6'
                    toggle=board.get_by_role('button',name='Inspect tile sides')
                    hit(toggle)
                    first=cells.first
                    if w<500: first.tap()
                    else: first.press('Space')
                    details=board.locator('.al-inspection').inner_text()
                    expected=['Top: fence','Right: shared join','Bottom: shared join','Left: fence']
                    assert all(label in details for label in expected),details
                    assert first.get_attribute('data-paved')=='true' and first.get_attribute('data-examined')=='true'
                    assert board.locator('.al-status').inner_text()==before
                    assert cells.evaluate_all('cells => cells.some(cell=>cell.disabled && cell.dataset.paved==="false")')
                    hit(toggle)
                    assert board.locator('.al-inspection').is_hidden()
                    assert board.locator('.al-status').inner_text()==before
            if action.startswith('f'):
                sequence=action[1:]
                if maximum: sequence=sequence[::-1].translate(str.maketrans('LRDU','RLUD'))
                press('Up')
                assert 'dotted edge' in board.locator('.al-status').inner_text()
                press(directions[sequence[0]])
                press('Undo')
                assert game.get_by_role('button',name='Undo').is_disabled()
                for ch in sequence:
                    if w<500: press(directions[ch])
                    else: board.get_by_role('button',name='Up',exact=True).press('Arrow'+directions[ch])
                assert 'Loop closed' in board.locator('.al-status').inner_text()
            if action.startswith(('r','d')):
                name='Rows' if action.startswith('r') else 'Down'
                assert board.get_by_role('button',name='Remove '+name).is_disabled()
                for _ in range(int(action[1])-1): press('Add '+name)
                if wrong: press('Remove Down')
            if action.startswith('l'):
                for _ in range(int(action[1])-2): press('Add Across')
                for _ in range(int(action[2])-1): press('Add Down')
            for i,value in enumerate(answers):
                if wrong and year==5 and i==0: value='4 cm'
                answer(i,value)
            if action.startswith('f'):
                press('Undo')
                assert check.is_disabled()
                press(directions[sequence[-1]])
            if wrong:
                press('Check')
                expected={3:'A dot',4:'striped path',5:'square units',6:'full rows'}[year]
                assert expected in feedback.inner_text(),feedback.inner_text()
                assert check.is_disabled()
                assert score('carrots')==11*(year-3)+index
                if year==3: hit(cells.first)
                if year==4: hit(cells.nth(5))
                if year==5: answer(0,answers[0])
                if year==6: press('Add Down')
            layout()
            if os.environ.get('AREA_SCREENSHOTS'):
                page.screenshot(path=os.environ['AREA_SCREENSHOTS']+'/'+str(w)+('-max-' if maximum else '-')+str(year)+'-'+str(index)+'.png',full_page=True)
            press('Check')
            assert 'Yes!' in feedback.inner_text(),(year,index,game.inner_text())
            assert feedback.evaluate('e=>e.getBoundingClientRect().bottom<=innerHeight+1')
            assert score('carrots')==11*(year-3)+index+1
            assert score('stars')==year-3
            press('Start challenges' if index==0 else 'Finish' if index==10 else 'Next')
        assert score('stars')==year-2
        earned=8 if assist else 10
        assert str(earned)+' without hints' in game.locator('.round-end').inner_text()
        if assist:
            assert page.locator('#buddy-closet').is_hidden()
        else:
            assert page.locator('#buddy').get_attribute('data-outfit')=='area-lab'
            assert page.locator('.gear-area-lab').is_visible()
        press('Play again')
        assert page.locator('#buddy-prize').is_hidden()
        hit(page.locator('#back'))
    page.reload()
    assert page.locator('#year-level').input_value()=='6'
    hit(page.locator('#home a[href="#area-lab"]'))
    page.wait_for_selector('.al-board')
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
