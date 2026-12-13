"""Optional full mobile Year 5 maths check. Run with Python playwright and a Chromium runtime."""
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
import os, re

ROOT = Path(__file__).resolve().parents[1]
MIME = {'.html':'text/html','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml'}

def serve(route):
    name = urlparse(route.request.url).path.lstrip('/') or 'index.html'
    path = (ROOT / name).resolve()
    if path == (ROOT / 'dist'): path = path / 'index.html'
    if not (path == (ROOT / 'index.html') or path.parent == (ROOT / 'dist')) or not path.is_file():
        return route.abort()
    route.fulfill(path=path,content_type=MIME[path.suffix])

TESTS = {
    'fractions': [['Hop →']*2, ['Hop →'], ['1/4','0.25'], ['1/2'], ['Hop →']*2, ['← Back']*2],
    'clock': [['15'],['1','pm'],['00'],['12','pm'],['13:05'],['+15 min','+5 min','+5 min']],
    'safari': [['6'],['Thu'],['4'],['Tue → Wed'],['Tue'],[]]
}
def check(browser, width, height, entry, assisted):
    ctx=browser.new_context(viewport=dict(width=width,height=height),is_mobile=width<500,
                            has_touch=width<500,reduced_motion='reduce')
    page=ctx.new_page()
    problems=[]
    page.on('pageerror', lambda issue: problems.append(str(issue)))
    page.on('requestfailed', lambda req: problems.append(req.url))
    page.route('http://little.test/**',serve)
    page.add_init_script('Math.random=()=>0;')
    page.set_default_timeout(4000)
    page.goto('http://little.test/'+entry)
    def hit(el):
        if width<500: el.tap()
        else: el.click()
    def press(label):
        hit(page.get_by_role('button', name=label, exact=True) if '/' in label else
            page.get_by_role('button', name=re.compile('^'+re.escape(label)+'(?:,.*)?$', re.I)))
    def count(which):
        return int(page.locator('#buddy-'+which).inner_text())
    page.wait_for_selector('#year-level')
    assert page.locator('#year-level').input_value()=='3'
    assert page.locator('a[href="#safari"]').is_hidden()
    page.locator('#year-level').select_option('5')
    carrots=stars=0
    for game,tasks in TESTS.items():
        hit(page.locator('a[href="#'+game+'"]'))
        for step,actions in enumerate(tasks):
            page.wait_for_selector('.y3-board')
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            assert page.locator('#game button').evaluate_all(
                'xs => xs.every(b=> b.getBoundingClientRect().width>=44 && b.getBoundingClientRect().height>=44)')
            assert page.locator('#game .primary-btn').is_disabled()
            if os.environ.get('MATHS_SCREENSHOTS'):
                page.screenshot(path=os.environ['MATHS_SCREENSHOTS']+'/'+str(width)+game+str(step)+'.png',full_page=True)
            if assisted and step==1:
                if game=='fractions': press('Hop →');press('Hop →')
                if game=='clock': press('1');press('am')
                if game=='safari': press('Fri')
                press('Check')
                assert page.locator('.y3-feedback').inner_text()
                assert count('carrots')==carrots
                if game=='fractions': press('← Back'); press('← Back')
            if assisted and step==2: press('Hint')
            if game=='clock' and step==5: press('+5 min'); press('Reset')
            if game=='safari' and step==4:
                assert page.locator('.y5-chart svg polyline').count() == 2
                assert page.locator('.y5-chart svg rect').count() == 5
            if game=='safari' and step==1:
                assert page.locator('.y5-point').count()==5
                assert not page.locator('.y5-days').count()
            if game=='safari' and step==5:
                cards=page.locator('.y5-tags button').filter(has_text='3')
                assert cards.count()==3
                hit(cards.first); hit(cards.first)
                assert page.locator('#game .primary-btn').is_disabled()
                if assisted:
                    hit(cards.first); press('Check')
                    assert 'every card' in page.locator('.y3-feedback').inner_text()
                    assert count('carrots')==carrots
                    hit(cards.first)
                for card in cards.all(): hit(card)
            for item in actions: press(item)
            press('Check')
            assert 'Yes!' in page.locator('.y3-feedback').inner_text(), (game,step,page.locator('#game').inner_text())
            assert page.locator('.y3-feedback').evaluate('e => e.getBoundingClientRect().bottom<=innerHeight + 1')
            carrots+=1
            assert count('carrots')==carrots and count('stars')==stars
            press('Finish' if step==5 else 'Start challenges' if step==0 else 'Next')
        stars+=1
        assert count('stars')==stars
        assert (('2 without hints' if game=='safari' else '3 without hints') if assisted else '5 without hints') in page.locator('.round-end').inner_text()
        if not assisted:
            assert page.locator('#buddy').get_attribute('data-outfit')==game
            assert page.locator('.gear-'+game).is_visible()
        else: assert page.locator('#buddy-closet').is_hidden()
        press('Play again')
        assert page.locator('#buddy-prize').is_hidden()
        hit(page.locator('#back'))
    page.reload()
    assert page.locator('#year-level').input_value()=='5'
    page.locator('#year-level').select_option('4')
    assert page.locator('a[href="#safari"]').is_hidden()
    hit(page.locator('a[href="#clock"]'))
    assert page.locator('.y3-question').inner_text()=='How long was Bunny’s swim?'
    hit(page.locator('#back'))
    page.locator('#year-level').select_option('3')
    assert page.locator('a[href="#safari"]').is_hidden()
    hit(page.locator('a[href="#fractions"]'))
    assert page.locator('.y3-question').inner_text()=='Help Bunny hop halfway.'
    assert count('carrots')==18 and count('stars')==3
    assert not problems,problems
    print(width,'×',height,entry,'passed: all 3 games, saved rewards, Years 4 and 3 restored, assisted:',assisted,flush=True)
    ctx.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None,headless=True)
        check(browser,320,640,'',False)
        check(browser,390,844,'dist/',True)
        check(browser,1280,900,'',False)
        browser.close()
