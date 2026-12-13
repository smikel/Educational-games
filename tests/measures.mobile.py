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

# The answer script is independent of the game generator. Exercise both
# boundaries, including an internal decimal zero and non-zero scale origins.
ROUNDS={
    3:[['Longer']*4, ['Ruler','6 cm'], ['50 g','Lighter'], ['Pour in']*2, ['Scales','g'], ['2 cm','Shorter']],
    4:[['50 mL','150 mL'], ['How big:2 cm','Reading:4 cm'], ['Pour in']*3+['25 mL'],
       ['150 g','Lighter'], ['14 °C','Cooler'], ['4 s','Less time']],
    5:[['+ 1 m']+['+ 10 cm']*3, ['mm','32'], ['+ 1 kg','+ 100 g'], ['mL','1050'],
       ['+ 1 L','+ 250 mL'], ['+ 1 cm']*4+['+ 1 mm']],
    6:[['Right →']*3, ['Right →']*2, ['← Left']*3, ['Right →']*3+['0.9 L'],
       ['Right →']*3+['100 m'], ['← Left']*3+['875 g']]
}
MAX_ROUNDS={
    3:[ROUNDS[3][0], ['Ruler','10 cm'], ['250 g','Heavier'], ['Pour in']*5, ['Ruler','cm'], ['7 cm','Longer']],
    4:[ROUNDS[4][0], ['How big:2 cm','Reading:16 cm'], ['Pour in']*7+['25 mL'],
       ['350 g','Heavier'], ['26 °C','Warmer'], ['16 s','More time']],
    5:[ROUNDS[5][0], ['mm','38'], ['+ 1 kg']*3+['+ 100 g']*7, ['mL','1450'],
       ['+ 1 L']*2+['+ 250 mL']*3, ['+ 1 cm']*7+['+ 1 mm']*9],
    6:[ROUNDS[6][0], ['← Left']*2, ['Right →']*3, ['Right →']*3+['1 L'], ['Right →']*3+['100 m'], ['← Left']*3+['125 g']]
}
DISPLAYS={False:['1250 mL','105 cm','1.005 kg','1250 mL','1150 m','1.125 kg'],
          True:['1250 mL','4.08 m','2475 g','1750 mL','1500 m','1.875 kg']}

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
        if ':' in label:
            name,label=label.split(':')
            scope=game.get_by_role('group',name=re.compile('^'+name))
        hit(scope.get_by_role('button',name=label,exact=True))
    def number(key):
        return int(page.locator('#buddy-'+key).inner_text())
    def layout():
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert game.locator('button').evaluate_all('bs => bs.every(b=>b.getBoundingClientRect().width>=44 && b.getBoundingClientRect().height>=44)')
        assert game.locator('.measure-frame').evaluate_all('fs => fs.every(f=>f.getAttribute("aria-label"))')
    for year,rounds in (MAX_ROUNDS if maximum else ROUNDS).items():
        page.locator('#year-level').select_option(str(year))
        if year==3:
            hit(page.locator('#home a[href="#skills"]'))
            page.wait_for_selector('#game a[href="#measures"]')
            assert game.locator('a[href="#measures"]').count()==1
            hit(game.locator('a[href="#measures"]'))
        else:
            hit(page.locator('#home a[href="#measures"]'))
        page.wait_for_selector('.measure-board')
        for index,actions in enumerate(rounds):
            assert check.is_disabled()
            layout()
            if index==0 and year==3:
                assert game.get_by_role('button',name='Shorter').is_disabled()
                press('Longer');press('Shorter')
                assert check.is_disabled()
            if assist and index==1:
                wrong={3:['Ruler','3 cm'],4:['How big:1 cm','Reading:4 cm'],5:['cm','32'],6:['← Left']}[year]
                for item in wrong: press(item)
                press('Check')
                assert game.locator('.y3-feedback').inner_text()
                assert number('carrots')==6*(year-3)+index
                if year==6: press('Right →')
                else:
                    assert len(game.locator('[aria-pressed="true"]').all_text_contents())==2
                    actions={3:['6 cm'],4:['How big:2 cm'],5:['mm']}[year]
            if assist and index==2:
                press('Hint')
                assert game.locator('.y3-feedback').inner_text()
            if year==4 and index==2:
                press('Pour in');press('Pour out')
                assert check.is_disabled()
            if year==5 and index==4:
                press('+ 1 L');press('− 1 L')
                assert check.is_disabled()
            for label in actions: press(label)
            if year==6:
                assert game.locator('.measure-point').inner_text()==DISPLAYS[maximum][index]
            layout()
            if os.environ.get('MEASURE_SCREENSHOTS'):
                page.screenshot(path=os.environ['MEASURE_SCREENSHOTS']+'/'+str(w)+('-max-' if maximum else '-')+str(year)+'-'+str(index)+'.png',full_page=True)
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
            assert page.locator('#buddy').get_attribute('data-outfit')=='measures'
            assert page.locator('.gear-measures').is_visible()
        press('Play again')
        assert page.locator('#buddy-prize').is_hidden()
        hit(page.locator('#back'))
    page.reload()
    assert page.locator('#year-level').input_value()=='6'
    hit(page.locator('#home a[href="#measures"]'))
    page.wait_for_selector('.measure-board')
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
