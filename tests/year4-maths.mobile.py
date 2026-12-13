"""Optional full mobile Year 4 maths check. Run with Python playwright and a Chromium runtime."""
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
    'fractions': [['Hop →']*2, ['Hop →']*4, ['2/6'], ['0.2'], ['1 1/3'], ['Hop →']*5],
    'clock': [['25 min'],['30 min'],['1 h 15 min'],['+15 min','+5 min','+5 min'],['9:40 am'],['1 h 25 min']],
    'map': [['B2'],['B4'],['A4'],['C3'],['East'],['C4','B4','A4','A3','A2','A1']]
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
    assert page.locator('a[href="#map"]').is_hidden()
    page.locator('#year-level').select_option('4')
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
                press({'fractions':'Hop →','clock':'40 min','map':'C4'}[game]); press('Check')
                assert page.locator('.y3-feedback').inner_text()
                assert count('carrots')==carrots
                if game=='fractions': press('← Back')
            if assisted and step==2: press('Hint')
            if game=='map' and step==5:
                press('C3')
                assert 'dry square' in page.locator('.y4-map [role=status]').inner_text()
                press('C4'); press('Undo'); press('C4'); press('Reset')
            if game=='clock' and step==3: press('+5 min'); press('Reset')
            for item in actions: press(item)
            press('Check')
            assert 'Yes!' in page.locator('.y3-feedback').inner_text(), (game,step,page.locator('#game').inner_text())
            assert page.locator('.y3-feedback').evaluate('e => e.getBoundingClientRect().bottom<=innerHeight + 1')
            carrots+=1
            assert count('carrots')==carrots and count('stars')==stars
            press('Finish' if step==5 else 'Start challenges' if step==0 else 'Next')
        stars+=1
        assert count('stars')==stars
        assert ('3 without hints' if assisted else '5 without hints') in page.locator('.round-end').inner_text()
        if not assisted:
            assert page.locator('#buddy').get_attribute('data-outfit')==game
            assert page.locator('.gear-'+game).is_visible()
        else: assert page.locator('#buddy-closet').is_hidden()
        press('Play again')
        assert page.locator('#buddy-prize').is_hidden()
        hit(page.locator('#back'))
    page.reload()
    assert page.locator('#year-level').input_value()=='4'
    page.locator('#year-level').select_option('3')
    assert page.locator('a[href="#map"]').is_hidden()
    hit(page.locator('a[href="#fractions"]'))
    assert page.locator('.y3-question').inner_text()=='Help Bunny hop halfway.'
    assert count('carrots')==18 and count('stars')==3
    assert not problems,problems
    print(width,'×',height,entry,'passed: all 3 games, saved rewards, Year 3 restored, assisted:',assisted,flush=True)
    ctx.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None,headless=True)
        check(browser,320,640,'',False)
        check(browser,390,844,'dist/',True)
        check(browser,1280,900,'',False)
        browser.close()
