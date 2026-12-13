"""Run Word Garden via the actual root HTML at two touch viewport sizes."""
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
    rng = 0 if width == 320 else .999999
    decks = json.loads(subprocess.check_output([
        'node','--input-type=module','-e',"""
        import { makeWordGardenRound } from './dist/english-word-garden-rounds.mjs';
        const decks = {};
        for (const year of [3,4,5,6]) decks[year] = makeWordGardenRound(year,()=>Number(process.argv[1]));
        console.log(JSON.stringify(decks));""",str(rng)
    ],cwd=ROOT))
    ctx=browser.new_context(viewport={'width':width,'height':700 if width==320 else 844},
                            is_mobile=True,has_touch=True,reduced_motion='reduce')
    page=ctx.new_page()
    page.set_default_timeout(4500)
    page.add_init_script('Math.random=()=>'+str(rng))
    page.route('https://word-garden.test/**',serve)
    errors=[]
    page.on('pageerror',lambda error: errors.append(str(error)))
    page.on('requestfailed',lambda req: errors.append(req.url))
    page.on('console',lambda msg: errors.append(msg.text) if msg.type=='error' else None)
    def btn(label):
        return page.get_by_role('button',name=label,exact=True)
    def tap(label):
        btn(label).tap()
    def layout():
        assert page.evaluate('document.documentElement.scrollWidth')==width
        assert page.locator('.word-garden-game button:visible').evaluate_all(
            '(nodes)=>nodes.length>0 && nodes.every(n=>{const r=n.getBoundingClientRect();return r.width>=44 && r.height>=44})')
    def planted():
        return page.locator('.wg-planted').all_inner_texts()
    carrots=stars=0
    for year in [3,4,5,6]:
        page.goto(f'https://word-garden.test/?year={year}')
        if width==320:
            page.get_by_role('link',name='Skills by Year',exact=True).tap()
            tap('English')
            tap('Play now')
            page.get_by_role('link',name='Word Garden',exact=True).first.tap()
        else:
            page.locator('#home a[href="#word-garden"]').tap()
        page.wait_for_selector('.word-garden-game')
        assert page.locator('#game-level-note').is_hidden()
        deck=decks[str(year)]
        for i,q in enumerate(deck):
            assert page.locator('.english-question').inner_text()==q['title']
            assert page.locator('.wg-clue').all_inner_texts()==[plot[0] for plot in q['plots']]
            assert page.locator('.wg-line').all_inner_texts()==q['excerpt']
            assert btn('Check').is_disabled() and btn('Undo').is_disabled()
            assert page.locator('.wg-seed').count()==4
            layout()
            a,b=[plot[1] for plot in q['plots']]
            other=next(seed for seed in q['seeds'] if seed not in [a,b])
            slots=page.locator('.wg-pot')
            tap(other)
            assert other in planted()[0]
            tap(other)  # transfer a seed into an empty pot
            assert 'Plant here' in planted()[0] and other in planted()[1]
            tap('Undo')
            assert other in planted()[0] and 'Plant here' in planted()[1]
            tap('Undo')
            assert btn('Undo').is_disabled()
            if width==320 and i==2:
                tap('Hint')
                assert page.locator('.english-feedback.help').inner_text()
            if i==0 or (width==320 and i==1):
                tap(b)
                tap(a)
                tap('Check')
                assert page.locator('.english-feedback.help').inner_text()
                assert btn('Check').is_disabled()
                assert int(page.locator('#buddy-carrots').inner_text())==carrots
                assert slots.first.get_attribute('aria-pressed')=='true'
                tap(a)  # swap the planted seeds without losing either
            else:
                slots.nth(1).tap()
                tap(b)
                btn(other).press('Enter')
                slots.first.tap()
                tap(a)
            assert planted()==['1 · '+a,'2 · '+b]
            layout()
            tap('Check')
            assert page.locator('.english-feedback.solved').inner_text()==q['explain']
            assert page.locator('.wg-art.grown svg').count()==2
            assert page.locator('.wg-seeds').is_hidden()
            assert slots.first.is_disabled() and slots.last.is_disabled()
            carrots+=1
            assert int(page.locator('#buddy-carrots').inner_text())==carrots
            assert int(page.locator('#buddy-stars').inner_text())==stars
            tap('See my flowers' if i==3 else 'Next pair' if i else 'Start the checks')
        stars+=1
        assert int(page.locator('#buddy-stars').inner_text())==stars
        assert ('1 of 3' if width==320 else '3 of 3') in page.locator('.english-end').inner_text()
        assert page.locator('.gear-word-garden').is_visible()==(width==390)
        assert page.locator('.wg-pair svg').count()==8
        for n,item in enumerate(deck):
            page.locator('.wg-tile').nth(n).tap()
            assert page.locator('.wg-review strong').all_inner_texts()==[plot[1] for plot in item['plots']]
            assert page.locator('.wg-summary').inner_text()==item['explain']
        layout()
        tap('Play again')
        assert 'Practice' in page.locator('.play-status').inner_text()
        page.locator('#back').tap()
        page.wait_for_selector('#home')
    page.reload()
    page.locator('#home a[href="#word-garden"]').tap()
    page.wait_for_selector('.word-garden-game')
    assert int(page.locator('#buddy-stars').inner_text())==4
    assert int(page.locator('#buddy-carrots').inner_text())==16
    assert not errors,errors
    ctx.close()
    print(f'{width}px: Word Garden Years 3–6, move, swap, replace, undo, retry, hints, flower review, rewards and reload passed.')

if __name__=='__main__':
    with sync_playwright() as api:
        browser=api.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'))
        try:
            run(browser,320)
            run(browser,390)
        finally:
            browser.close()
