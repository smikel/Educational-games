"""Play Picture stories via the real entry point using Chromium touch emulation."""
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
    draw=0 if width==320 else .99999
    decks=json.loads(subprocess.check_output([
        'node','--input-type=module','-e',"""
        import {makePictureStories} from './dist/english-studio-story-rounds.mjs';
        const rng=()=>Number(process.argv[1]);
        console.log(JSON.stringify({3:makePictureStories(3,rng),4:makePictureStories(4,rng)}));
        """,str(draw)
    ],cwd=ROOT))
    ctx=browser.new_context(viewport={'width':width,'height':700 if width==320 else 844},
                            is_mobile=True,has_touch=True,reduced_motion='reduce' if width==320 else 'no-preference')
    page=ctx.new_page()
    page.set_default_timeout(4800)
    page.add_init_script('Math.random=()=>'+str(draw))
    issues=[]
    page.route('https://stories.test/**',serve)
    page.on('request',lambda r: issues.append(r.url) if not r.url.startswith('https://stories.test/') else None)
    page.on('requestfailed',lambda r:issues.append(r.url))
    page.on('console',lambda m:issues.append(m.text) if m.type=='error' else None)
    page.on('pageerror',lambda e:issues.append(str(e)))
    root=page.locator('.studio-game')
    picture=root.locator('.story-canvas .story-scene')
    def button(name):
        return root.get_by_role('button',name=name,exact=True)

    def tap(name):
        button(name).tap()

    def image():
        assert picture.get_attribute('aria-label')
        return picture.screenshot()

    def layout():
        assert page.evaluate('document.documentElement.scrollWidth')==width
        assert root.locator('button:visible').evaluate_all(
            '(xs)=>xs.length && xs.every(x=>{const b=x.getBoundingClientRect();return b.width>=44 && b.height>=44})')

    def capture(name):
        if os.getenv('PICTURE_SCREENSHOTS'):
            page.screenshot(path=str(Path(os.environ['PICTURE_SCREENSHOTS'])/f'story-{width}-{name}.png'),full_page=True)

    carrots=stars=0
    for year in (3,4):
        page.goto(f'https://stories.test/?year={year}')
        if width==320:
            page.get_by_role('link',name='Skills by Year',exact=True).tap()
            page.get_by_role('button',name='English',exact=True).tap()
            page.get_by_role('button',name='Play now',exact=True).tap()
            row=page.locator('.skill-card').filter(has_text=f'AC9E{year}LE03')
            assert 'Picture stories' in row.inner_text()
            row.get_by_role('link',name='Picture Studio',exact=True).tap()
        else:
            page.locator('#home a[href="#studio"]').first.tap()
        root.wait_for()
        home='Picture clues' if year==3 else 'Camera shots'
        assert button(home).is_disabled()
        assert root.locator('.studio-pick').count()==3
        tap('Picture stories')
        assert button('Picture stories').is_disabled()
        tap(home)
        assert root.locator('.studio-pick').count()==3
        button('Picture stories').press('Enter')
        assert page.locator('#game-level-note').is_hidden()
        for i,q in enumerate(decks[str(year)]):
            retry=i==0 or (width==320 and i==2)
            layout()
            assert root.locator('.english-question').inner_text()==q['title']
            assert root.locator('.story-lines').inner_text()==q['text']
            assert root.locator('.story-paths').count()==int(i==0)
            assert root.locator('.english-coach').count()==int(i==0)
            assert button('Check picture').is_disabled()
            if width==320 and i==1:
                tap('Hint')
                assert root.locator('.english-feedback.help').inner_text()
            scene,pose=q['target']
            alternatives=q.get('voices',q['poses'])
            # Verify both layers change rendered pixels, independently of
            # label text or DOM attributes. No carrot for experimenting.
            tap(q['setting'][1-scene])
            assert button('Check picture').is_disabled()
            tap(alternatives[1-pose])
            assert not root.locator('.story-paths').count()
            assert button('Check picture').is_enabled()
            views=[image()]
            if retry:
                tap('Check picture')
                assert button('Check picture').is_disabled()
                assert q['setting'][scene] in root.locator('.english-feedback.help').inner_text()
            button(q['setting'][scene]).press('Enter')
            views.append(image())
            assert button(alternatives[1-pose]).get_attribute('aria-pressed')=='true'
            if retry:
                tap('Check picture')
                assert alternatives[pose] in root.locator('.english-feedback.help').inner_text()
            tap(alternatives[pose])
            views.append(image())
            assert len(set(views))==3
            assert q['setting'][scene] in picture.get_attribute('aria-label')
            assert q['poses'][pose] in picture.get_attribute('aria-label')
            if year==4:
                assert root.locator('.story-voice').inner_text()==alternatives[pose]
                assert root.locator('.story-brief').inner_text()==q['brief']
            if i==1:
                capture(f'edit-{year}')
            layout()
            tap('Check picture')
            assert root.locator('.story-evidence button').count()==3
            assert root.locator('.story-edit').count()==0
            assert root.locator('.story-lines').inner_text()==q['text']
            layout()
            if retry:
                bad=next(c for c in q['choices'] if c!=q['answer'])
                tap(bad)
                assert button(bad).is_disabled()
                assert q['setting'][scene].lower() in root.locator('.english-feedback.help').inner_text()
            if i==2:
                capture(f'clues-{year}')
            assert int(page.locator('#buddy-carrots').inner_text())==carrots
            tap(q['answer'])
            carrots+=1
            assert int(page.locator('#buddy-carrots').inner_text())==carrots
            assert int(page.locator('#buddy-stars').inner_text())==stars
            assert root.locator('.english-feedback.solved').inner_text()==q['answer']
            assert button(q['answer']).count()==0
            tap('Start the checks' if i==0 else 'Open gallery' if i==3 else 'Next picture')
        stars+=1
        assert int(page.locator('#buddy-stars').inner_text())==stars
        assert ('1 of 3' if width==320 else '3 of 3') in root.locator('.english-end').inner_text()
        assert page.locator('.gear-studio').is_visible()==(width==390)
        assert root.locator('.story-tile svg').count()==4
        for q in decks[str(year)]:
            tap(q['title'])
            assert root.locator('.story-caption').inner_text()==q['answer']
            assert root.locator('.story-lines').inner_text()==q['text']
            assert q['setting'][q['target'][0]] in picture.get_attribute('aria-label')
        layout()
        capture(f'gallery-{year}')
        tap('Play again')
        assert button('Picture stories').is_disabled()
        tap(home)
        assert button('Check').is_visible()
        page.locator('#back').tap()
        page.locator('#home').wait_for()
    for year in (5,6):
        page.goto(f'https://stories.test/?year={year}#studio')
        root.wait_for()
        assert button('Picture stories').count()==0
    page.reload()
    root.wait_for()
    assert int(page.locator('#buddy-stars').inner_text())==2
    assert int(page.locator('#buddy-carrots').inner_text())==8
    assert not issues,issues
    ctx.close()
    print(f'{width}px: Picture stories, pixel changes, alternate replies, keyboard, corrections, evidence, gallery and reload passed.')


if __name__=='__main__':
    with sync_playwright() as api:
        browser=api.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'))
        try:
            run(browser,320)
            run(browser,390)
        finally:
            browser.close()
