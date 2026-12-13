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

# Independent answer scripts for both generator boundaries. Prefix buttons
# whose accessible name changes with the count or the ticket text.
def record(names,mode):
    return ['Record '+name for name in names.split()]+[mode]

def build(counts,labels='Fox Bee Owl'):
    return [item for n,label in zip(counts,labels.split()) for item in ['Add '+label]*n]

ROUNDS={
    3:[record('Fox Owl Fox','Fox'), record('Fox Bee Fox Owl Fox Bee','Fox'), build([3,2,1]),
       record('1 2 1 1 0 2','1'), build([1,3,2],'0 1 2'), ['Columns','Fox','3']],
    4:[build([1,2,3]),record('Fox Bee Owl Bee Fox Bee Owl Bee','Bee'), ['2']+build([1,2,1]),
       build([1,2,3],'0 1 2'), ['Columns','Column graph','Bee'], ['A','6']],
    5:[['Ticket 3','Bee'], ['Ticket 4','Ticket 5','Mid'], record('0 2 1 1 1 0','1'),
       build([1,3,2],'Low Mid High'), ['3','Peak in the middle'], ['Ticket 5','Ticket 6','Owl']],
    6:[['Show from zero','No','10'], ['A','3'], ['B','2'], ['A','4','Low'], ['Show from zero','No','4'],
       ['The ten members asked','Pick randomly across all classes']]
}
MAX_ROUNDS={
    3:[ROUNDS[3][0], record('Owl Bee Bee Fox Fox Bee','Bee'), build([2,3,1]),
       record('0 1 2 2 0 2','2'), build([2,1,3],'0 1 2'), ['Columns','Fox','2']],
    4:[ROUNDS[4][0], record('Fox Bee Fox Owl Fox Bee Fox Owl','Fox'), ['2']+build([2,1,1]),
       build([3,1,2],'0 1 2'), ['Columns','Column graph','Owl'], ['B','4']],
    5:[ROUNDS[5][0], ['Ticket 3','Ticket 6','High'], record('1 0 2 0 1 0','0'),
       build([1,2,3],'Low Mid High'), ['5','Peak at the high end'], ['Ticket 3','Ticket 5','Fox']],
    6:[ROUNDS[6][0], ['B','4'], ['A','1.5'], ['B','3','Mid'], ['Show from zero','Yes','8'], ROUNDS[6][5]]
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
    def hit(item):
        if w<500: item.tap()
        else: item.click()
    game=page.locator('#game')
    check=game.get_by_role('button',name='Check',exact=True)
    def press(label):
        scope=game
        if label.startswith(('Ticket ','Record ')):
            hit(scope.get_by_role('button',name=re.compile('^'+label+',')))
        else: hit(scope.get_by_role('button',name=label,exact=True))
    def number(key):
        return int(page.locator('#buddy-'+key).inner_text())
    def layout():
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert game.locator('button').evaluate_all('bs => bs.every(b=>b.getBoundingClientRect().width>=44 && b.getBoundingClientRect().height>=44)')
        assert game.locator('.dl-chart').evaluate_all('fs => fs.every(f=>f.getAttribute("aria-label"))')
    for year,rounds in (MAX_ROUNDS if maximum else ROUNDS).items():
        page.locator('#year-level').select_option(str(year))
        if year==3:
            hit(page.locator('#home a[href="#skills"]'))
            page.wait_for_selector('#game a[href="#data-lab"]')
            assert game.locator('a[href="#data-lab"]').count()==2
            hit(game.locator('a[href="#data-lab"]').first)
        else:
            hit(page.locator('#home a[href="#data-lab"]'))
        page.wait_for_selector('.dl-board')
        for index,actions in enumerate(rounds):
            assert check.is_disabled()
            layout()
            if index==0 and year==3:
                assert game.get_by_role('button',name='Undo').is_disabled()
                press('Record Fox');press('Undo')
                assert check.is_disabled()
            if assist and index==1:
                wrong={3:record('Bee Fox Fox Owl Fox Bee','Fox'),4:record('Fox Bee Owl Bee Fox Bee Owl Bee','Owl'),
                       5:['Ticket 4','Mid'],6:['A','4']}[year]
                for item in wrong: press(item)
                press('Check')
                assert game.locator('.y3-feedback').inner_text()
                assert number('carrots')==6*(year-3)+index
                if year==3:
                    assert 'card 1' in game.locator('.y3-feedback').inner_text()
                    press('Record Fox');press('Check')
                    assert 'card 2' in game.locator('.y3-feedback').inner_text()
                    assert number('carrots')==index
                actions={3:['Record Bee'],4:['Bee'],5:['Ticket 5'],6:['3']}[year]
            if assist and index==2:
                press('Hint')
                assert game.locator('.y3-feedback').inner_text()
            if year==3 and index==2:
                press('Add Fox');press('Remove Fox')
                assert check.is_disabled()
            if (year,index) in [(3,5),(4,4)]:
                for label in actions[1:]: press(label)
                assert check.is_disabled()
                actions=actions[:1]
            if year==6 and index in [0,4]:
                press('Show from zero');press('See cropped scale')
                assert 'starting at 0.' not in game.locator('.dl-chart').get_attribute('aria-label')
            for label in actions: press(label)
            if year==6 and index in [0,4]:
                assert 'starting at 0.' in game.locator('.dl-chart').get_attribute('aria-label')
                unit=10 if index==0 else 8 if maximum else 4
                ticks=game.locator('.dl-chart text').all_text_contents()
                assert ticks[:7]==[str(i*unit) for i in range(7)]
            layout()
            if os.environ.get('DATA_SCREENSHOTS'):
                page.screenshot(path=os.environ['DATA_SCREENSHOTS']+'/'+str(w)+('-max-' if maximum else '-')+str(year)+'-'+str(index)+'.png',full_page=True)
            press('Check')
            assert 'Yes!' in game.locator('.y3-feedback').inner_text(),(year,index,game.inner_text())
            assert game.locator('.y3-feedback').evaluate('e=>e.getBoundingClientRect().bottom<=innerHeight+1')
            assert number('carrots')==6*(year-3)+index+1
            assert number('stars')==year-3
            press('Start challenges' if index==0 else 'Finish' if index==5 else 'Next')
        assert number('stars')==year-2
        earned=3 if assist else 5
        assert str(earned)+' without hints' in game.locator('.round-end').inner_text()
        if assist:
            assert page.locator('#buddy-closet').is_hidden()
        else:
            assert page.locator('#buddy').get_attribute('data-outfit')=='data-lab'
            assert page.locator('.gear-data-lab').is_visible()
        press('Play again')
        assert page.locator('#buddy-prize').is_hidden()
        hit(page.locator('#back'))
    page.reload()
    assert page.locator('#year-level').input_value()=='6'
    hit(page.locator('#home a[href="#data-lab"]'))
    page.wait_for_selector('.dl-board')
    assert number('carrots')==24 and number('stars')==4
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
