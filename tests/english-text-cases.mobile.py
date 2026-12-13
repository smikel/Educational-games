"""Year 5 short debates via the root menu and Skills by Year, in touch Chromium."""
import json
import os
from pathlib import Path
import runpy
import shutil
import subprocess
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
serve = runpy.run_path(str(ROOT/'tests'/'garden.mobile.py'))['serve']


def run(browser, width):
    draw = 0 if width == 320 else .999999
    deck = json.loads(subprocess.check_output([
        'node', '--input-type=module', '-e', """
        import {makeCaseRound} from './dist/english-text-cases.mjs';
        console.log(JSON.stringify(makeCaseRound(5,()=>Number(process.argv[1]))));
        """, str(draw)
    ], cwd=ROOT))
    ctx = browser.new_context(viewport={'width': width, 'height': 700 if width==320 else 844},
                              is_mobile=True, has_touch=True, reduced_motion='reduce')
    page = ctx.new_page()
    page.set_default_timeout(4500)
    page.add_init_script('Math.random=()=>'+str(draw))
    page.route('https://trails.test/**', serve)
    errors = []
    page.on('request',lambda r: errors.append(r.url) if not r.url.startswith('https://trails.test/') else None)
    root = page.locator('.text-trails-game')
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('requestfailed', lambda req: errors.append(req.url))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type=='error' else None)

    def button(label):
        return root.get_by_role('button', name=label, exact=True)

    def tap(label):
        button(label).tap()

    def layout():
        assert page.evaluate('document.documentElement.scrollWidth') == width
        assert page.locator('.text-trails-game button:visible').evaluate_all(
            '(nodes)=>nodes.length>0 && nodes.every(n=>{const r=n.getBoundingClientRect();return r.width>=44 && r.height>=44})')

    def capture(name):
        if os.getenv('CASE_SCREENSHOTS'):
            page.screenshot(path=str(Path(os.environ['CASE_SCREENSHOTS'])/f'case-{width}-{name}.png'),full_page=True)

    page.goto('https://trails.test/?year=5')
    if width==320:
        page.get_by_role('link',name='Skills by Year',exact=True).tap()
        page.get_by_role('button',name='English',exact=True).tap()
        page.get_by_role('button',name='Play now',exact=True).tap()
        row=page.locator('.skill-card').filter(has_text='AC9E5LA02')
        assert 'Build a case' in row.inner_text() and 'Partly covered' in row.inner_text()
        row.get_by_role('link',name='Text Trails',exact=True).tap()
    else:
        page.locator('#home a[href="#text-trails"]').tap()
    root.wait_for()
    assert button('Pair texts').is_disabled()
    assert root.locator('.tt-page').count()==2
    tap('Build a case')
    assert button('Build a case').is_disabled()
    tap('Pair texts')
    assert root.locator('.tt-line').count()==6
    button('Build a case').press('Enter')
    feedback=root.locator('.english-feedback')

    def verify(q):
        assert root.locator('.case-label').inner_text()=='Fictional debate · invented sources'
        assert root.locator('.english-question').inner_text()==q['title']
        assert root.locator('.tt-instruction').inner_text()==q['plan']
        layout()

    def source(value):
        return root.locator('.case-option').filter(has=page.locator('strong',has_text=value))

    def record(q,answer):
        box=root.locator('.case-letter')
        assert box.locator('h4').text_content()==q['plan']
        assert root.locator('.tt-instruction:visible, .case-letter h4:visible').count() == 1
        assert box.locator('p').all_inner_texts()==[answer['view'],
                answer['source']+': '+q['records'][answer['source']],answer['reason'],answer['reply']]

    for i,q in enumerate(deck):
        key=q['key']
        other={k:next(v for v in values if v!=key[k]) for k,values in q['options'].items()}
        retry=i==0 or (width==320 and i==2)
        verify(q)
        assert q['quote'] in root.locator('.case-quote').inner_text()
        assert button('Sources').is_disabled() and button('Reply').is_disabled()
        assert button('Weigh sources').is_disabled()
        if width==320 and i==1:
            tap('Hint')
            assert feedback.inner_text()
        if i==1:
            capture('view')
        tap(other['view'])
        if not retry:
            button(key['view']).press('Enter')
        assert not root.locator('.case-modes').count()
        tap('Weigh sources')
        verify(q)
        assert q['ask']==root.locator('.case-question').inner_text()
        assert root.locator('.case-option strong').all_inner_texts()==q['options']['source']
        assert button('Try a reply').is_disabled()
        source(other['source']).tap()
        assert button('Try a reply').is_disabled()
        if not retry:
            source(key['source']).tap()
        tap(other['reason'] if retry else key['reason'])
        if i==1:
            capture('sources')
        tap('Try a reply')
        verify(q)
        assert button('Check case').is_disabled()
        tap(q['promise'])
        if retry:
            record(q,{**other,'reply':q['promise']})
            tap('Check case')
            assert button('Weigh sources').is_disabled() and button('Reply').is_disabled()
            assert 'concern' in feedback.inner_text()
            assert button(other['view']).get_attribute('aria-pressed')=='true'
            tap(key['view'])
            tap('Reply')
            record(q,{**other,'view':key['view'],'reply':q['promise']})
            tap('Check case')
            assert feedback.inner_text()==q['insight']
            assert source(other['source']).get_attribute('aria-pressed')=='true'
            assert button('Reply').is_disabled()
            source(key['source']).tap()
            assert button(other['reason']).get_attribute('aria-pressed')=='true'
            tap('Try a reply')
            tap('Check case')
            assert q['insight'] in feedback.inner_text() and 'reason' in feedback.inner_text()
            tap(key['reason'])
            tap('Try a reply')
            tap('Check case')
            assert 'promises' in feedback.inner_text()
            assert button('Check case').is_disabled()
            tap(next(r for r in q['options']['reply'] if r!=q['promise'] and r!=key['reply']))
            tap('Check case')
            assert 'misses the concern' in feedback.inner_text()
            assert button('Check case').is_disabled()
        tap(key['reply'])
        record(q,key)
        # Look back at the quote and record, then return to an intact draft.
        tap('Their view')
        assert button(key['view']).get_attribute('aria-pressed')=='true'
        tap('Sources')
        assert source(key['source']).get_attribute('aria-pressed')=='true'
        tap('Reply')
        record(q,key)
        verify(q)
        if i==1:
            capture('reply')
        assert int(page.locator('#buddy-carrots').inner_text())==i
        tap('Check case')
        assert int(page.locator('#buddy-carrots').inner_text())==i+1
        assert root.locator('.case-summary').inner_text()==q['insight']
        record(q,key)
        assert not root.locator('.case-option').count()
        assert int(page.locator('#buddy-stars').inner_text())==0
        layout()
        tap('View my trail' if i==3 else 'Next case' if i else 'Start the checks')
    assert int(page.locator('#buddy-stars').inner_text())==1
    assert ('1 of 3' if width==320 else '3 of 3') in root.locator('.english-end').inner_text()
    assert page.locator('.gear-text-trails').is_visible()==(width==390)
    assert root.locator('.tt-stop').count()==4
    for i,q in enumerate(deck):
        root.locator('.tt-stop').nth(i).tap()
        assert root.locator('.case-summary').inner_text()==q['insight']
        assert 'invented sources' in root.locator('.case-label').inner_text()
        record(q,q['key'])
        layout()
    capture('review')
    tap('Play again')
    assert button('Build a case').is_disabled()
    tap('Pair texts')
    assert root.locator('.tt-page').count()==2
    page.reload()
    root.wait_for()
    assert int(page.locator('#buddy-stars').inner_text())==1
    assert int(page.locator('#buddy-carrots').inner_text())==4
    for year in (3,4,6):
        page.goto(f'https://trails.test/?year={year}#text-trails')
        root.wait_for()
        assert button('Build a case').count()==0 and root.locator('.tt-line').count()==6
    assert not errors, errors
    ctx.close()
    print(f'{width}px: Year 5 opposing views, sources, reasons, replies, corrections, review and rewards passed.')


if __name__=='__main__':
    with sync_playwright() as api:
        browser = api.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'))
        try:
            run(browser, 320)
            run(browser, 390)
        finally:
            browser.close()
