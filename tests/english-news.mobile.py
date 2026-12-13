"""Year 4/6 Mars newsroom via the root menu and Skills by Year, in touch Chromium."""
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
    fixtures = json.loads(subprocess.check_output([
        'node', '--input-type=module', '-e', """
        import {makeNewsRound,newsSources} from './dist/english-news-rounds.mjs';
        const draw=()=>Number(process.argv[1]);
        console.log(JSON.stringify({4:makeNewsRound(4,draw),6:makeNewsRound(6,draw),newsSources}));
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
        assert page.locator('.text-trails-game :is(button,a,summary):visible').evaluate_all(
            '(nodes)=>nodes.length>0 && nodes.every(n=>{const r=n.getBoundingClientRect();return r.width>=44 && r.height>=44})')

    def capture(name):
        if os.getenv('NEWS_SCREENSHOTS'):
            page.screenshot(path=str(Path(os.environ['NEWS_SCREENSHOTS'])/f'news-{width}-{name}.png'),full_page=True)

    def sources():
        box=root.locator('.news-sources')
        assert not box.locator('a').count()
        box.locator('summary').tap()
        links=box.locator('a')
        links.first.wait_for()
        assert links.count()==2
        for i,s in enumerate(fixtures['newsSources']):
            link=links.nth(i)
            assert link.get_attribute('href')==s['url']
            assert link.get_attribute('target')=='_blank'
            assert link.get_attribute('rel')=='noopener noreferrer'
            assert link.get_attribute('referrerpolicy')=='no-referrer'
            assert link.inner_text()==s['date']+' · '+s['type']
        layout()
        box.locator('summary').tap()

    for year in [4,6]:
        page.goto('https://trails.test/?year='+str(year))
        if width==320:
            page.get_by_role('link',name='Skills by Year',exact=True).tap()
            page.get_by_role('button',name='English',exact=True).tap()
            page.get_by_role('button',name='Play now',exact=True).tap()
            row=page.locator('.skill-card').filter(has_text=f'AC9E{year}LY01')
            assert 'Mars newsroom' in row.inner_text() and 'Partly covered' in row.inner_text()
            row.get_by_role('link',name='Text Trails',exact=True).tap()
        else:
            page.locator('#home a[href="#text-trails"]').first.tap()
        root.wait_for()
        assert button('Pair texts').is_disabled()
        assert root.locator('.tt-line').count()==6
        tap('Mars newsroom')
        assert button('Mars newsroom').is_disabled()
        tap('Pair texts')
        assert root.locator('.tt-line').count()==6
        button('Mars newsroom').press('Enter')
        deck=fixtures[str(year)]
        carrots=4 if year==6 else 0
        stars=carrots//4
        for i,q in enumerate(deck):
            def pin(s,n):
                return root.locator('.news-clip').nth(s).locator('.news-pin').nth(n)

            def swap(a,b):
                strips.nth(a).tap()
                assert strips.nth(a).get_attribute('aria-pressed')=='true'
                assert button('Check layout').is_disabled()
                strips.nth(b).press('Enter')

            strips=root.locator('.news-strip')
            assert root.locator('.english-question').inner_text()==q['title']
            assert root.locator('.news-clip h4').all_inner_texts()==['NASA · '+s['date'] for s in fixtures['newsSources']]
            assert root.locator('.news-clip p').all_inner_texts()==[' '.join(lines) for lines in q['pages']]
            assert 'summaries' in root.locator('.news-credit').inner_text()
            assert root.locator('.news-row b').all_inner_texts()==q['slots']
            assert strips.all_inner_texts()==q['initial']
            assert button('Check layout').is_disabled()
            layout()
            if i==0:
                sources()
                swap(0,0)
                assert strips.all_inner_texts()==q['initial']
                assert button('Check layout').is_disabled()
                swap(0,1)
                if strips.all_inner_texts()==q['labels']:
                    swap(0,2)
                tap('Check layout')
                assert 'Swap it' in root.locator('.english-feedback').inner_text()
                assert button('Check layout').is_disabled()
                assert int(page.locator('#buddy-carrots').inner_text())==carrots
            if width==320 and i==1:
                tap('Hint')
                assert 'needs' in root.locator('.english-feedback').inner_text()
            if i==1:
                capture(str(year)+'-layout')
            for j,target in enumerate(q['labels']):
                old=strips.all_inner_texts()
                if old[j]!=target:
                    swap(j,old.index(target))
            assert strips.all_inner_texts()==q['labels']
            tap('Check layout')
            layout()
            assert root.locator('.news-pin').all_inner_texts()==[line for clip in q['pages'] for line in clip]
            if year==6:
                assert root.locator('.news-lead').all_inner_texts()==q['labels'][:2]
            else:
                assert q['labels'][1] in root.locator('.tt-instruction').inner_text()
            assert button('Check evidence').is_disabled()
            a,b=q['proof']
            pin(1,b).tap()
            pin(1,b).tap()
            assert pin(1,b).get_attribute('aria-pressed')=='false'
            pin(1,b).tap()
            assert button('Check evidence').is_disabled()
            if i==0 or (width==320 and i==2):
                pin(0,1-a).tap()
                tap('Check evidence')
                assert '2021' in root.locator('.english-feedback').inner_text()
                assert button('Check evidence').is_disabled()
                assert pin(1,b).get_attribute('aria-pressed')=='true'
                assert int(page.locator('#buddy-carrots').inner_text())==carrots
                pin(0,a).tap()
                pin(1,1-b).tap()
                tap('Check evidence')
                assert '2024' in root.locator('.english-feedback').inner_text()
                pin(1,b).tap()
            else:
                pin(0,a).press('Enter')
            if i==1:
                capture(str(year)+'-evidence')
            tap('Check evidence')
            carrots+=1
            assert int(page.locator('#buddy-carrots').inner_text())==carrots
            assert int(page.locator('#buddy-stars').inner_text())==stars
            assert root.locator('.english-feedback.solved').inner_text()==q['why']
            assert root.locator('.news-sorted').all_inner_texts()==[k+': '+v for k,v in zip(q['slots'],q['labels'])]
            layout()
            tap('View my trail' if i==3 else 'Next layout' if i else 'Start the checks')
        assert int(page.locator('#buddy-stars').inner_text())==stars+1
        assert ('1 of 3' if width==320 else '3 of 3') in root.locator('.english-end').inner_text()
        assert page.locator('.gear-text-trails').is_visible()==(width==390)
        for i,q in enumerate(deck):
            root.locator('.tt-stop').nth(i).tap()
            assert root.locator('.news-note').inner_text()==q['why']
            assert root.locator('.news-clip p').all_inner_texts()==[' '.join(lines) for lines in q['pages']]
            layout()
        sources()
        capture(str(year)+'-review')
        tap('Play again')
        assert button('Mars newsroom').is_disabled()
        tap('Pair texts')
        assert root.locator('.tt-line').count()==6
        page.reload()
        root.wait_for()
        assert int(page.locator('#buddy-stars').inner_text())==stars+1
        assert int(page.locator('#buddy-carrots').inner_text())==carrots
    for year in [3,5]:
        page.goto('https://trails.test/?year='+str(year)+'#text-trails')
        root.wait_for()
        assert button('Mars newsroom').count()==0 and root.locator('.tt-line').count()==6
        assert button('Build a case').count()==int(year==5)
    assert not errors,errors
    ctx.close()
    print(f'{width}px: Years 4 and 6 newsroom, date labels, evidence, repair, source opt-in, review and rewards passed.')


if __name__=='__main__':
    with sync_playwright() as api:
        browser = api.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'))
        try:
            run(browser, 320)
            run(browser, 390)
        finally:
            browser.close()
