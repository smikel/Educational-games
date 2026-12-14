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

# Independent, worked results at both random boundaries.
hands=[['1','30'],['1','45'],['+5 min']*2,['3','10'],['3','07'],['+5 min','+1 min','+1 min']]
late=[['12','30'],['12','45'],['+5 min']*2,['12','50'],['12','57'],['+5 min','+1 min','+1 min']]
timers=[
    ('1 minute',['+1 min','+10 sec','+5 sec'],'Longer',['01','15']),
    ('1 minute',['+30 sec','+10 sec','+10 sec'],'Shorter',['00','50']),
    ('1 hour',['+1 hr','+5 min'],'Longer',['01','05']),
    ('1 day',['+12 hr','+6 hr','+2 hr','+2 hr'],'Shorter',['00','22'])
]
longer=[
    timers[0],
    ('2 minutes',['+1 min','+30 sec','+10 sec','+5 sec'],'Longer',['01','45']),
    ('1 hour',['+30 min','+10 min','+10 min'],'Shorter',['00','50']),
    ('2 days',['+1 day','+12 hr','+6 hr'],'Longer',['01','18'])
]
schedules=[['Clap · 15 seconds','Dance · 45 seconds','60 sec'],['Dance · 75 seconds','Juggle · 45 seconds','120 sec']]
ordered=[['Sprint · 45 seconds','Lunch · 30 minutes','Art class · 1 hour','Film · 75 minutes'],
         ['Bus ride · 3 hours','Train trip · 22 hours','Island stay · 1 day','Ferry trip · 26 hours']]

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
    board=game.locator('.y3-board')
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
        if os.environ.get('DURATION_SCREENSHOTS'):
            page.screenshot(path=os.environ['DURATION_SCREENSHOTS']+'/'+str(w)+('-max-' if maximum else '-')+str(label)+'.png',full_page=True)

    page.locator('#year-level').select_option('3')
    if maximum or assist:
        hit(page.locator('#home a[href="#skills"]'))
        links=game.locator('a[href="#clock"]')
        links.first.wait_for()
        assert links.count()==2
        assert 'Choose How long?' in game.inner_text()
        hit(links.first)
    else:
        hit(page.locator('#home a[href="#clock"]'))
    page.wait_for_selector('.y3-clock')
    assert game.locator('.cd-modes [aria-pressed=true]').inner_text()=='Clock hands'
    assert game.locator('.y3-question').inner_text()=='Build a digital time.'
    first=(late if maximum else hands)[0]
    press(first[0])
    assert game.locator('.y3-digital').inner_text()==first[0]+':––'
    press('How long?')
    assert game.locator('.cd-modes [aria-pressed=true]').inner_text()=='How long?'
    digits=game.locator('.cd-timer strong')
    for i,(estimate,steps,compare,values) in enumerate(longer if maximum else timers):
        layout()
        assert check.is_disabled()
        assert game.locator('.cd-timer').is_hidden()
        if assist and i==2:
            press('Hint')
            assert '60' in feedback.inner_text()
        press('30 seconds' if assist and i==1 else estimate)
        assert digits.all_inner_texts()==['00','00']
        if i==0:
            press('+1 min')
            press('Clock hands')
            assert game.locator('.y3-digital').inner_text()==first[0]+':––'
            press('How long?')
            assert digits.all_inner_texts()==['01','00']
            press('Reset timer')
            assert check.is_disabled()
        for step in steps: press(step)
        assert digits.all_inner_texts()==values
        assert check.is_disabled()
        press(compare)
        if assist and i==1:
            error('closer estimate',i)
            press(estimate)
            press('+30 sec')
            error('went too far',i)
            press('Undo')
            press('Same')
            error('timer fits',i)
            press(compare)
        screenshot(i)
        success(i,i+1)
    plan=schedules[int(maximum)]
    press(plan[0])
    assert check.is_disabled()
    press('Stretch · 30 seconds' if maximum else 'Stretch · 20 seconds')
    press('Undo')
    press(plan[1])
    if assist:
        press('90 sec')
        error('how many seconds',4)
        press(plan[1])
        press('Hop · 30 seconds')
        press(plan[2])
        error('still free',4)
        press('Hop · 30 seconds')
        press(plan[1])
    press(plan[2])
    screenshot(4)
    success(4,5)
    cards=ordered[int(maximum)]
    press(cards[-1])
    press('Clear')
    if assist:
        for card in reversed(cards): press(card)
        error('Compare',5)
        press(cards[-1])
        assert check.is_disabled()
    for card in cards: press(card)
    screenshot(5)
    success(5,6)
    assert ('1 without hints' if assist else '5 without hints') in game.locator('.round-end').inner_text(),game.inner_text()
    assert score('stars')==1
    assert page.locator('#buddy-closet').is_hidden()==assist
    if not assist:
        assert page.locator('#buddy').get_attribute('data-outfit')=='clock'
        assert page.locator('.gear-clock').is_visible()
    press('Clock hands')
    assert game.locator('.y3-digital').inner_text()==first[0]+':––'
    press('How long?')
    assert game.locator('.round-end').is_visible()
    assert score('stars')==1
    press('Play again')
    assert game.locator('.cd-timer').is_hidden()
    press('Clock hands')
    assert game.locator('.y3-digital').inner_text()==first[0]+':––'
    for i,steps in enumerate(late if maximum else hands):
        for step in (steps[1:] if i==0 else steps): press(step)
        success(i,i+7)
    assert score('stars')==2
    assert score('carrots')==12
    assert '5 without hints' in game.locator('.round-end').inner_text()
    hit(page.locator('#back'))
    for year in [4,5,6,3]:
        page.locator('#year-level').select_option(str(year))
        hit(page.locator('#home a[href="#clock"]'))
        page.wait_for_selector('.y3-question')
        assert game.locator('.cd-modes').count()==1
        assert game.get_by_role('button',name='Clock hands',exact=True).is_visible()
        if year!=3:
            press('Clock hands')
            assert game.locator('.clock-hour-hand').is_visible()
            assert game.locator('.clock-minute-hand').count()==1
        assert game.locator('.cd-board').count()==0
        hit(page.locator('#back'))
    page.reload()
    hit(page.locator('#home a[href="#clock"]'))
    page.wait_for_selector('.y3-clock')
    assert score('carrots')==12 and score('stars')==2
    assert not errors,errors
    print(w,'×',h,'Clock hands + How long? passed. Assisted:',assist,'maximum:',maximum,flush=True)
    context.close()

if __name__=='__main__':
    with serve() as url, sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None,headless=True)
        play(browser,url,1280,900)
        play(browser,url,320,640,maximum=True)
        play(browser,url+'dist/',390,844,assist=True)
        play(browser,url,320,640)
        browser.close()
