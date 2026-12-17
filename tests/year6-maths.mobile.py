"""Optional full mobile Year 6 maths check. Run with Python playwright and a Chromium runtime."""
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
    'market': [['$10','$5'], ['$10','$1','$1','$1','50c'], ['$18'], ['Hill','$3'], ['Peas','Corn'], ['+1','+1','$1']],
    'clock': [['Bus B'], ['Bus B'], ['Bus D'], ['+15 min','+15 min','+5 min'], ['Ferry B'], ['Bus B','Bus A']],
    'map': [['(2, 1)'],['(-1, 1)'], ['x:1','y:-1'], ['(0, 1)'], ['2 right','2 up'], ['(-1, -1)']]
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
        if label.startswith(('x:', 'y:')):
            scope = page.get_by_role('group', name='Across' if label[0]=='x' else 'Vertical')
            return hit(scope.get_by_role('button', name=label[2:], exact=True))
        hit(page.locator('#game').get_by_role('button', name=re.compile('^'+re.escape(label)+'(?:[, ·].*)?$', re.I)))
    def count(which):
        return int(page.locator('#buddy-'+which).inner_text())
    page.wait_for_selector('#year-level')
    assert page.locator('#year-level').input_value()=='3'
    assert page.locator('a[href="#market"]').is_hidden()
    page.locator('#year-level').select_option('6')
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
            if game=='market' and step==0:
                press('$1');press('Undo')
                assert page.locator('#game .primary-btn').is_disabled()
            if game=='market' and step==4:
                press('Corn')
                assert page.locator('#game .primary-btn').is_disabled()
                press('Corn')
            if game=='clock' and step==3: press('+5 min');press('Reset')
            if game=='map' and step==1: assert page.locator('button.y6-node').count()==25
            if assisted and step==1:
                press({'market':'$5','clock':'Bus D','map':'(-1, -1)'}[game])
                press('Check')
                assert page.locator('.y3-feedback').inner_text()
                assert count('carrots')==carrots
                if game=='market': press('Clear')
            if assisted and step==2: press('Hint')
            for i,item in enumerate(actions):
                press(item)
                if i==0 and assisted and game=='clock' and step==5:
                    press('Check')
                    assert 'any other trips' in page.locator('.y3-feedback').inner_text()
                    assert count('carrots')==carrots
            press('Check')
            assert 'Yes!' in page.locator('.y3-feedback').inner_text(), (game,step,page.locator('#game').inner_text())
            assert page.locator('.y3-feedback').evaluate('e => e.getBoundingClientRect().bottom<=innerHeight + 1')
            carrots+=1
            assert count('carrots')==carrots and count('stars')==stars
            press('Finish' if step==5 else 'Start challenges' if step==0 else 'Next')
        stars+=1
        assert count('stars')==stars
        assert (('2 without hints' if game=='clock' else '3 without hints') if assisted else '5 without hints') in page.locator('.round-end').inner_text()
        if not assisted:
            assert page.locator('#buddy').get_attribute('data-outfit')==game
            assert page.locator('.gear-'+game).is_visible()
        else: assert page.locator('#buddy-closet').is_hidden()
        press('Play again')
        assert page.locator('#buddy-prize').is_hidden()
        hit(page.locator('#back'))
    page.reload()
    assert page.locator('#year-level').input_value()=='6'
    hit(page.locator('#home a[href="#garden"]'))
    assert page.locator('.garden-progress').inner_text()== '5 of 14 decorations earned'
    assert 'Butterflies' in page.locator('.garden-list').inner_text()
    hit(page.locator('#back'))
    page.locator('#year-level').select_option('5')
    assert page.locator('a[href="#market"]').is_hidden()
    hit(page.locator('a[href="#clock"]'))
    assert page.locator('.y3-question').inner_text()=='Build the 24-hour time.'
    hit(page.locator('#back'))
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
    print(width,'×',height,entry,'passed: all 3 games, saved rewards, Garden and Years 5, 4, 3 restored, assisted:',assisted,flush=True)
    ctx.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None,headless=True)
        check(browser,320,640,'',False)
        check(browser,390,844,'dist/',True)
        check(browser,1280,900,'',False)
        browser.close()
