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

# One list per generator boundary. Readings and angles are solved here,
# independently of the JS scoring helpers. Turns use 45° steps.
line,point,opposite='Line: 180°','Point: 360°','Opposite: equal'
rounds={
    3:[(2,'Same'),(1,'Smaller'),(3,'Bigger'),(4,'2'),(2,'1'),(6,'3')],
    4:[('Right','1'),('Obtuse','1'),('Straight','2'),('Reflex','2'),('Revolution','4'),('Acute','0')],
    5:[('45°','Inner',50),('135°','Outer',120),('45°','Inner',30),
       (None,'Outer',40),(None,'Inner',120),('90°','Inner',80)],
    6:[(line,60),(line,75),(point,80),(opposite,55),(line,65),(point,125)]
}
largest={
    3:rounds[3],
    4:[('Right','1'),('Acute','0'),('Obtuse','1'),('Straight','2'),('Reflex','3'),('Revolution','4')],
    5:[('45°','Inner',50),('135°','Outer',140),('45°','Inner',60),
       (None,'Outer',60),(None,'Inner',150),('90°','Outer',100)],
    6:[(line,60),(line,72),(point,65),(opposite,65),(line,45),(point,135)]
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
    board=game.locator('.al-board')
    check=game.get_by_role('button',name='Check',exact=True)
    feedback=game.locator('.y3-feedback')

    def hit(item):
        if w<500: item.tap()
        else: item.press('Enter')
    def press(label):
        hit(game.get_by_role('button',name=label,exact=True))
    def score(key):
        return int(page.locator('#buddy-'+key).inner_text())
    def layout():
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),game.inner_text()
        assert game.locator('button').evaluate_all('bs => bs.every(b=>b.getBoundingClientRect().width>=44 && b.getBoundingClientRect().height>=44)'),game.inner_text()
        assert board.locator('button').evaluate_all('bs => bs.every(b=>b.scrollWidth<=b.clientWidth+1)'),game.inner_text()
        assert board.locator('button').evaluate_all('bs => bs.every(b=>b.innerText.trim() || b.getAttribute("aria-label"))')
    view=board.locator('.al-view')
    def measure():
        assert view.get_attribute('aria-label')
        assert view.get_attribute('role')=='img'
        assert view.locator('svg').get_attribute('aria-hidden')=='true'
        assert view.locator('.al-sweet-base').count()==1
        assert view.locator('.al-pivot').count()==1
        assert view.locator('svg').evaluate("""svg=>{
            const plate=svg.querySelector('.al-sweet-crust');
            return !plate.isPointInFill(new DOMPoint(0,0))
              && plate.isPointInFill(new DOMPoint(0,-39))
              && !plate.isPointInFill(new DOMPoint(104,0))
        }"""),view.inner_html()
        assert view.locator('svg').evaluate("""s=>{
            const b=s.getBoundingClientRect();
            return [...s.querySelectorAll("text")].every(t=>{
                const r=t.getBoundingClientRect();
                return r.left>=b.left && r.right<=b.right && r.top>=b.top && r.bottom<=b.bottom;
            })
        }"""),view.inner_html()
    for year,fixture in (largest if maximum else rounds).items():
        # An extreme constant RNG reproduces the first five independent
        # exercises on the second pass. The worked example runs only once.
        tasks=fixture+fixture[1:]
        page.locator('#year-level').select_option(str(year))
        if year in (3,5) or maximum:
            hit(page.locator('#home a[href="#skills"]'))
            links=game.locator('a[href="#angle-lab"]')
            links.first.wait_for()
            assert links.count()==1
            hit(links.first)
        else:
            hit(page.locator('#home a[href="#angle-lab"]'))
        page.wait_for_selector('.al-board')
        assert game.get_by_role('region',name='Angle Lab').is_visible()
        for index,data in enumerate(tasks):
            assert check.is_disabled()
            layout();measure()
            if assist and index==2:
                press('Hint')
                assert feedback.inner_text()
            wrong=assist and index==1
            if year==3:
                taps,answer=data
                back,forward=('Turn back','Turn more')
                assert game.get_by_role('button',name=back).is_disabled()
                press(forward);press(back)
                assert check.is_disabled()
                for _ in range(taps+wrong): press(forward)
                assert str(taps+wrong)+' of 8' in view.get_attribute('aria-label')
                assert view.locator('.al-selected-sweep .al-sweet-sector').count()==1
                press(answer)
            elif year==4:
                name,count=data
                first=view.get_attribute('aria-label')
                if index==0: assert view.locator('.al-selected-sweep .al-sweet-sector').is_visible()
                press('Rotate picture')
                rotated=view.get_attribute('aria-label')
                assert first!=rotated
                shape=view.locator('.al-selected-sweep .al-sweet-sector')
                rotated_path=shape.get_attribute('d')
                press('Swap lengths')
                assert shape.get_attribute('d')==rotated_path
                changed=view.get_attribute('aria-label')
                assert rotated!=changed and rotated.split('.')[0]==changed.split('.')[0]
                press('Acute' if wrong else name)
                press(count)
                # Test painted area, not just SVG flags. A reflex wedge
                # must contain a point on the far side; a full turn has no seam.
                sweep={'Acute':60 if maximum else 30,'Right':90,'Obtuse':150 if maximum else 120,
                       'Straight':180,'Reflex':330 if maximum else 210,'Revolution':360}[name]
                assert shape.evaluate('''(ring,n)=>{
                    const at=angle=>new DOMPoint(61*Math.cos(angle*Math.PI/180),61*Math.sin(angle*Math.PI/180));
                    // Both inside and outside are sampled apart from the exact edges.
                    let inside=0;
                    for(let d=0;d<360;d+=5) inside+=ring.isPointInFill(at(d+.19));
                    return !ring.isPointInFill(new DOMPoint(0,0)) && Math.abs(inside*5-n)<=5;
                }''',sweep)
                if name=='Revolution':
                    assert 'whole doughnut' in changed
                    assert shape.get_attribute('d').count(' A')==4
            elif year==5:
                estimate,scale,degrees=data
                if estimate:
                    assert board.locator('.al-tool').is_hidden()
                    assert view.locator('text').count()==0
                    press(estimate)
                assert board.locator('.al-tool').is_visible()
                assert view.locator('text').count()==14
                press('Inner' if wrong else scale)
                if estimate: press(str(degrees)+'°')
                else:
                    assert check.is_disabled()
                    move='Smaller' if degrees<90 else 'Larger'
                    reverse='Larger' if degrees<90 else 'Smaller'
                    press(move);press(reverse)
                    assert check.is_disabled()
                    for _ in range(abs(degrees-90)//10): press(move)
                inner=degrees if scale=='Inner' else 180-degrees
                assert 'right, orange ray at '+str(inner)+'°' in view.get_attribute('aria-label')
                assert 'left, orange ray at '+str(180-inner)+'°' in view.get_attribute('aria-label')
                press('Acute' if degrees<90 else 'Obtuse')
            else:
                reason,degrees=data
                assert game.get_by_role('button',name='Erase').is_disabled()
                press(reason)
                press('2');press('Erase')
                assert check.is_disabled()
                for n in str(degrees+wrong): press(n)
                assert board.locator('.al-answer').inner_text()=='Angle: '+str(degrees+wrong)+'°'
                assert view.locator('text').all_text_contents().count('?')==1,view.inner_html()
                assert view.locator('.al-missing-sweep .al-sweet-sector').count()==1
                assert view.locator('.al-attempt-sweep .al-sweet-sector').count()==1
            assert check.is_enabled(),(year,index,game.inner_text())
            if wrong:
                press('Check')
                expected={3:'too far',4:'pink sweep',5:'0°',6:'subtract'}
                assert expected[year] in feedback.inner_text(),game.inner_text()
                assert check.is_disabled()
                assert score('carrots')==11*(year-3)+index
                if year==3: press(back)
                if year==4: press(name)
                if year==5: press(scale)
                if year==6:
                    press('Erase');press(str(degrees)[-1])
            layout();measure()
            if os.environ.get('ANGLE_SCREENSHOTS') and year==4 and name=='Reflex' and index<6:
                page.screenshot(path=os.environ['ANGLE_SCREENSHOTS']+'/'+str(w)+('-max-' if maximum else '-')+str(year)+'-'+str(index)+'.png',full_page=True)
            press('Check')
            assert 'Yes!' in feedback.inner_text(),(year,index,game.inner_text())
            assert feedback.evaluate('e=>e.getBoundingClientRect().bottom<=innerHeight+1')
            assert score('carrots')==11*(year-3)+index+1
            assert score('stars')==year-3
            press('Start challenges' if index==0 else 'Finish' if index==len(tasks)-1 else 'Next')
        assert score('stars')==year-2
        earned=8 if assist else 10
        assert str(earned)+' without hints' in game.locator('.round-end').inner_text()
        if assist:
            assert page.locator('#buddy-closet').is_hidden()
        else:
            assert page.locator('#buddy').get_attribute('data-outfit')=='angle-lab'
            assert page.locator('.gear-angle-lab').is_visible()
        press('Play again')
        assert page.locator('#buddy-prize').is_hidden()
        hit(page.locator('#back'))
    page.reload()
    assert page.locator('#year-level').input_value()=='6'
    hit(page.locator('#home a[href="#angle-lab"]'))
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
