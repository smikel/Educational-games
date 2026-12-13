"""Chromium touch: both additional Bunny Post paths from home and Skills by Year."""
import json
import os
from pathlib import Path
import runpy
import shutil
import subprocess
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
serve = runpy.run_path(str(ROOT/'tests'/'garden.mobile.py'))['serve']


def run(browser,width):
    draw = 0 if width==320 else .99999
    decks = json.loads(subprocess.check_output([
        'node','--input-type=module','-e',"""
        import {makePostMaps} from './dist/english-post-map-rounds.mjs';
        const rng=()=>Number(process.argv[1]);
        console.log(JSON.stringify({3:makePostMaps(3,rng),5:makePostMaps(5,rng)}));
        """,str(draw)
    ],cwd=ROOT))
    ctx=browser.new_context(viewport={'width':width,'height':700 if width==320 else 844},
                            is_mobile=True,has_touch=True,reduced_motion='reduce')
    page=ctx.new_page()
    page.set_default_timeout(4500)
    page.add_init_script('Math.random=()=>'+str(draw))
    errors=[]
    page.route('https://maps.test/**',serve)
    page.on('request',lambda r: errors.append(r.url) if not r.url.startswith('https://maps.test/') else None)
    page.on('pageerror',lambda err: errors.append(str(err)))
    page.on('requestfailed',lambda r: errors.append(r.url))
    page.on('console',lambda msg: errors.append(msg.text) if msg.type=='error' else None)
    app=page.locator('.post-game')
    sheet=app.locator('.post-sheet')
    def btn(text):
        return app.get_by_role('button',name=text,exact=True)

    def tap(text):
        btn(text).tap()

    def layout():
        assert page.evaluate('document.documentElement.scrollWidth')==width
        assert app.locator('button:visible').evaluate_all(
            '(xs)=>xs.length && xs.every(x=>{const r=x.getBoundingClientRect();return r.width>=44 && r.height>=44})')

    def picture(name):
        if os.getenv('POST_SCREENSHOTS'):
            page.screenshot(path=str(Path(os.environ['POST_SCREENSHOTS'])/f'post-{width}-{name}.png'),full_page=True)

    def graph(q):
        if not q['chart']:
            assert app.locator('.post-graph').count()==0
            return
        title,a,x,b,y=q['chart']
        assert app.locator('figcaption').inner_text()==title
        assert app.locator('.post-bar > span:first-child').all_inner_texts()==[a,b]
        assert app.locator('.post-bar > b').all_inner_texts()==[str(x),str(y)]
        widths=app.locator('.post-ink').evaluate_all('(bars)=>bars.map(bar=>bar.getBoundingClientRect().width)')
        assert min(widths)>0 and abs(widths[0]/widths[1]-x/y)<.02

    carrots=stars=0
    for year in (3,5):
        page.goto(f'https://maps.test/?year={year}')
        if width==320:
            page.get_by_role('link',name='Skills by Year',exact=True).tap()
            page.get_by_role('button',name='English',exact=True).tap()
            page.get_by_role('button',name='Play now',exact=True).tap()
            page.get_by_role('link',name='Bunny Post',exact=True).first.tap()
        else:
            page.locator('#home a[href="#post"]').first.tap()
        app.wait_for()
        assert btn('Deliver letters').is_disabled()
        assert btn('Stamp & deliver').is_visible()
        assert page.locator('#game-level-note').is_hidden()
        layout()
        tap('Map a whole text')
        assert btn('Map a whole text').is_disabled()
        tap('Deliver letters')
        assert btn('Stamp & deliver').is_visible()
        btn('Map a whole text').press('Enter')
        for i,q in enumerate(decks[str(year)]):
            retry=i==0 or (width==320 and i==2)
            assert q['topic'] in app.locator('.english-question').inner_text()
            assert app.locator('.english-coach').count()==int(i==0)
            assert app.locator('.post-paths').count()==int(i==0)
            assert all(line in sheet.inner_text() for line in q['lines'])
            if width==320 and i==1:
                tap('Hint')
                assert app.locator('.english-feedback.help').inner_text()
            if year==5:
                layout()
                assert sheet.get_attribute('data-step')=='link'
                assert app.locator('.post-link').count()==3
                assert q['stage'] in app.locator('.post-map-prompt').inner_text()
                if i==1:
                    picture('link')
                if retry:
                    wrong=app.locator('.post-link').nth((q['start']+1)%3)
                    wrong.tap()
                    assert wrong.is_disabled()
                    assert app.locator('.english-feedback.help').inner_text()
                    assert not app.locator('.post-bracket').count()
                app.locator('.post-link').nth(q['start']).tap()
                bracket=app.locator('.post-bracket')
                assert bracket.locator('h4').inner_text()==q['stage']
                assert bracket.locator('button').count()==2
                if i==1:
                    picture('phases')
            for j,n in enumerate(q['stamps']):
                layout()
                assert sheet.get_attribute('data-step')==str(j)
                assert app.locator('.post-section').count()==len(q['stamps'])-j
                assert q['labels'][n] in app.locator('.post-map-prompt').inner_text()
                if j==0 and retry:
                    k=q['stamps'][1]
                    wrong=btn(f"{k+1}. {q['lines'][k]}")
                    wrong.tap()
                    assert wrong.is_disabled()
                    assert q['lines'][n] in app.locator('.english-feedback.help').inner_text()
                target=btn(f"{n+1}. {q['lines'][n]}")
                if j==1:
                    target.press('Enter')
                else:
                    target.tap()
                assert not app.locator('.post-paths').count()
                assert q['labels'][n] in sheet.locator('.post-role').all_inner_texts()
                if j==0 and i==1 and year==3:
                    picture('stamp')
            layout()
            assert sheet.get_attribute('data-step')=='why'
            graph(q)
            assert q['quote'] in app.locator('.post-map-prompt').inner_text()
            if retry:
                wrong=btn(next(c for c in q['choices'] if c!=q['answer']))
                wrong.tap()
                assert wrong.is_disabled()
                assert q['answer'] in app.locator('.english-feedback.help').inner_text()
            if i==1:
                picture('why'+str(year))
            assert int(page.locator('#buddy-carrots').inner_text())==carrots
            tap(q['answer'])
            layout()
            carrots+=1
            assert app.locator('.post-delivered').is_visible()
            assert sheet.locator('.post-role').all_inner_texts()==q['labels']
            assert app.locator('.english-feedback.solved').inner_text()==q['answer']
            assert int(page.locator('#buddy-carrots').inner_text())==carrots
            assert int(page.locator('#buddy-stars').inner_text())==stars
            tap('Start the checks' if i==0 else 'Open postbag' if i==3 else 'Next page')
        layout()
        stars+=1
        assert int(page.locator('#buddy-stars').inner_text())==stars
        assert ('1 of 3' if width==320 else '3 of 3') in app.locator('.english-end').inner_text()
        assert page.locator('.gear-post').is_visible()==(width==390)
        for i,q in enumerate(decks[str(year)]):
            app.locator('.post-tile').nth(i).tap()
            assert sheet.locator('.post-role').all_inner_texts()==q['labels']
            assert sheet.locator('.post-caption').inner_text()==q['answer']
            graph(q)
        tap('Play again')
        assert btn('Map a whole text').is_disabled()
        tap('Deliver letters')
        assert btn('Stamp & deliver').is_visible()
        page.locator('#back').tap()
        page.locator('#home').wait_for()
    for year in (4,6):
        page.goto(f'https://maps.test/?year={year}#post')
        app.wait_for()
        assert btn('Map a whole text').count()==0
    page.reload()
    app.wait_for()
    assert int(page.locator('#buddy-carrots').inner_text())==8
    assert int(page.locator('#buddy-stars').inner_text())==2
    assert not errors,errors
    ctx.close()
    print(f'{width}px: maps by stage, meaning, chart scales, correction, album, switch, gear and reload passed.')


if __name__=='__main__':
    with sync_playwright() as api:
        browser=api.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'))
        try:
            run(browser,320)
            run(browser,390)
        finally:
            browser.close()
