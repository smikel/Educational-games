"""Run the actual HTML and modules through the repository's touch harness."""
import json
import os
from pathlib import Path
import runpy
import shutil
import subprocess
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
serve = runpy.run_path(str(ROOT/'tests'/'garden.mobile.py'))['serve']
bank = json.loads(subprocess.check_output([
    'node', '--input-type=module', '-e', """
    import { makePostRound, finalCopy } from './dist/english-post-rounds.mjs';
    let seed = 701;
    const rng = () => (seed = (Math.imul(seed,1664525)+1013904223)>>>0)/2**32;
    const data = {};
    for (const y of [3,4,5,6]) for (let i=0;i<120;i++) {
      for (const q of makePostRound(y,rng)) {
        const draft = Object.fromEntries(q.fields.map(f=>[f.key,f.answer]));
        data[q.letters?.[0].text || q.topic] = {...q, copy:finalCopy(q,draft)};
      }
    }
    console.log(JSON.stringify(data));"""
], cwd=ROOT))
assert len(bank) == 45

def run(browser, width):
    ctx = browser.new_context(viewport={'width': width, 'height': 700 if width==320 else 844},
                              is_mobile=True, has_touch=True, reduced_motion='reduce')
    page = ctx.new_page()
    page.set_default_timeout(4500)
    page.route('https://post.test/**', serve)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('requestfailed', lambda req: errors.append(req.url))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type=='error' else None)
    def btn(label):
        return page.get_by_role('button', name=label, exact=True)
    def tap(label):
        btn(label).tap()
    def layout():
        assert page.evaluate('document.documentElement.scrollWidth') == width
        assert page.locator('.post-game button:visible').evaluate_all(
            '(xs)=>xs.length>0 && xs.every(x=>{const r=x.getBoundingClientRect();return r.width>=44 && r.height>=44})')

    carrots = stars = 0
    for year in [3,4,5,6]:
        page.goto(f'https://post.test/?year={year}')
        if width == 320:
            page.get_by_role('link',name='Skills by Year',exact=True).tap()
            tap('English')
            tap('Play now')
            page.get_by_role('link',name='Bunny Post',exact=True).first.tap()
        else:
            page.locator('#home a[href="#post"]').first.tap()
        page.wait_for_selector('.post-game')
        assert page.locator('#game-level-note').is_hidden()
        sent = []
        for i in range(4):
            topic = page.locator('.post-game .english-question').inner_text()
            key = page.locator('.post-sheet p').first.inner_text() if year==3 else topic
            task = bank[key]
            assert task['year']==year and task['topic']==topic
            assert page.locator('.english-coach').count()==int(i==0)
            layout()
            if year==6:
                assert page.locator('.post-sheet p').all_inner_texts()==task['source']
                tap('Edit this page')
            assert btn('Stamp & deliver').is_disabled()
            retry = i==0 or (width==320 and i==1)
            if width==320 and i==2:
                tap('Hint')
                assert page.locator('.english-feedback.help').inner_text()
            retry_key = {3:'reader',4:'opening',5:'cut',6:'stamp'}[year]
            for field in task['fields']:
                answer = field['answer']
                picked = answer
                if retry and field['key']==retry_key:
                    repair = answer
                    picked = next(v for v in field['options'] if v!=answer)
                layout()
                tap(picked)
                if field['key']=='cut':
                    assert btn(picked).get_attribute('aria-pressed')=='true'
                if field['key']=='reader':
                    assert page.locator('.post-address').inner_text()=='To: '+next(v for v in field['options'] if v!=picked)
                if year==6 and field['key']=='opening':
                    tap('Original')
                    assert page.locator('.post-sheet p').all_inner_texts()==task['source']
                    tap('Back to my edit')
                    assert picked in page.locator('.post-sheet').inner_text()
            if retry:
                tap('Stamp & deliver')
                assert btn('Stamp & deliver').is_disabled()
                assert page.locator('.english-feedback.help').inner_text()
                assert int(page.locator('#buddy-carrots').inner_text())==carrots
                tap(repair)
            elif year!=5:
                # Reopen a finished part. Other work must stay in place.
                page.locator('.post-slot').first.tap()
                assert btn('Stamp & deliver').is_disabled()
                btn(task['fields'][0]['answer']).press('Enter')
            layout()
            tap('Stamp & deliver')
            assert page.locator('.english-feedback.solved').inner_text()
            assert page.locator('.post-sheet.delivered p').all_inner_texts()==task['copy']
            assert page.locator('.post-sheet .post-art svg').count()==1
            assert btn('Stamp & deliver').count()==0
            carrots += 1
            assert int(page.locator('#buddy-carrots').inner_text())==carrots
            assert int(page.locator('#buddy-stars').inner_text())==stars
            sent.append(task['copy'])
            tap('Open postbag' if i==3 else 'Start the checks' if not i else 'Next letter')
        stars += 1
        assert int(page.locator('#buddy-stars').inner_text())==stars
        assert ('1 of 3' if width==320 else '3 of 3') in page.locator('.english-end').inner_text()
        assert page.locator('.post-tile').count()==4
        for n,copy in enumerate(sent):
            page.locator('.post-tile').nth(n).tap()
            assert page.locator('.post-copy p').all_inner_texts()==copy
        assert page.locator('.gear-post').is_visible()==(width==390)
        layout()
        tap('Play again')
        assert 'Practice' in page.locator('.post-game .play-status').inner_text()
        page.locator('#back').tap()
        page.wait_for_selector('#home')

    page.reload()
    page.locator('#home a[href="#post"]').first.tap()
    page.wait_for_selector('.post-game')
    assert int(page.locator('#buddy-stars').inner_text())==4
    assert int(page.locator('#buddy-carrots').inner_text())==16
    assert not errors, errors
    ctx.close()
    print(f'{width}px: four Bunny Post levels, revision, correction, postbag, touch controls and saved rewards passed.')

if __name__=='__main__':
    with sync_playwright() as api:
        browser = api.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'))
        try:
            run(browser,320)
            run(browser,390)
        finally:
            browser.close()
