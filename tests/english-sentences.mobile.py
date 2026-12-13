"""Play the real root HTML in a touch Chromium context at two phone widths."""
import os
import json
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
        import { makeSentenceRound } from './dist/english-sentences-rounds.mjs';
        const decks = {};
        for (const year of [3,4,5,6]) {
          decks[year] = makeSentenceRound(year,()=>Number(process.argv[1])).map(q=>({
            ...q, before:q.line(q.switches.map(s=>s.start)), after:q.line(q.switches.map(s=>s.target))
          }));
        }
        console.log(JSON.stringify(decks));""",str(rng)
    ],cwd=ROOT))
    ctx = browser.new_context(viewport={'width':width,'height':700 if width==320 else 844},
                              is_mobile=True,has_touch=True,reduced_motion='reduce')
    page = ctx.new_page()
    page.set_default_timeout(4500)
    page.add_init_script('Math.random=()=>'+str(rng))
    page.route('https://sentence.test/**',serve)
    errors = []
    page.on('pageerror',lambda error: errors.append(str(error)))
    page.on('requestfailed',lambda req: errors.append(req.url))
    page.on('console',lambda msg: errors.append(msg.text) if msg.type=='error' else None)
    def btn(name):
        return page.get_by_role('button',name=name,exact=True)
    def tap(name):
        btn(name).tap()
    def layout():
        assert page.evaluate('document.documentElement.scrollWidth')==width
        assert page.locator('.sentences-game button:visible').evaluate_all(
            '(nodes)=>nodes.length>0 && nodes.every(n=>{const r=n.getBoundingClientRect();return r.width>=44 && r.height>=44})')
    def line():
        return page.locator('.sentence-copy').inner_text()
    carrots = stars = 0
    for year in [3,4,5,6]:
        page.goto(f'https://sentence.test/?year={year}')
        if width==320:
            page.get_by_role('link',name='Skills by Year',exact=True).tap()
            tap('English')
            tap('Play now')
            page.get_by_role('link',name='Sentence Workshop',exact=True).first.tap()
        else:
            page.locator('#home a[href="#sentences"]').first.tap()
        page.wait_for_selector('.sentences-game')
        assert page.locator('#game-level-note').is_hidden()
        deck = decks[str(year)]
        for i,q in enumerate(deck):
            assert page.locator('.english-question').inner_text()==q['topic']
            assert line()==q['before']
            assert btn('Check').is_disabled() and btn('Undo').is_disabled()
            rows = page.locator('.sentence-row')
            assert rows.count()==len(q['switches'])
            layout()

            def switch(n,value):
                return rows.nth(n).get_by_role('button',name=value,exact=True)

            changes = [(n,s['target']) for n,s in enumerate(q['switches']) if s['target']!=s['start']]
            n,value = changes[0]
            switch(n,value).tap()
            assert line()!=q['before']
            tap('Undo')
            assert line()==q['before']
            assert btn('Check').is_disabled()
            if width==320 and i==2:
                tap('Hint')
                assert page.locator('.english-feedback.help').inner_text()
            for j,(n,value) in enumerate(changes):
                if j==0:
                    switch(n,value).press('Enter')
                else:
                    switch(n,value).tap()
                assert switch(n,value).get_attribute('aria-pressed')=='true'
                if j==0 and (i==0 or (width==320 and i==1)):
                    tap('Check')
                    assert page.locator('.english-feedback.help').inner_text()
                    assert page.locator('.sentence-row.revisit').count()==1
                    assert btn('Check').is_disabled()
                    assert int(page.locator('#buddy-carrots').inner_text())==carrots
            if year==5:
                assert 'Matches: '+q['letter'] in page.locator('.sentence-flag').inner_text()
                assert page.locator('.sentence-item.out').count()==2
            layout()
            assert line()==q['after']
            tap('Check')
            assert page.locator('.english-feedback.solved').inner_text()
            assert page.locator('.sentence-controls').is_hidden()
            carrots+=1
            assert int(page.locator('#buddy-carrots').inner_text())==carrots
            assert int(page.locator('#buddy-stars').inner_text())==stars
            tap('See my edits' if i==3 else 'Next sentence' if i else 'Start the checks')
        stars+=1
        assert int(page.locator('#buddy-stars').inner_text())==stars
        assert ('1 of 3' if width==320 else '3 of 3') in page.locator('.english-end').inner_text()
        assert page.locator('.gear-sentences').is_visible()==(width==390)
        entries = page.locator('.sentence-notebook p')
        assert entries.all_inner_texts()==[q['after'] for q in deck]
        tap('Show drafts')
        assert entries.all_inner_texts()==[q['before'] for q in deck]
        tap('Show my edits')
        assert entries.all_inner_texts()==[q['after'] for q in deck]
        layout()
        tap('Play again')
        assert 'Practice' in page.locator('.play-status').inner_text()
        page.locator('#back').tap()
        page.wait_for_selector('#home')
    page.reload()
    page.locator('#home a[href="#sentences"]').first.tap()
    page.wait_for_selector('.sentences-game')
    assert int(page.locator('#buddy-stars').inner_text())==4
    assert int(page.locator('#buddy-carrots').inner_text())==16
    assert not errors, errors
    ctx.close()
    print(f'{width}px: four Sentence Workshop levels, undo, retry, hints, draft comparison, rewards and reload passed.')

if __name__=='__main__':
    with sync_playwright() as api:
        browser = api.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'))
        try:
            run(browser,320)
            run(browser,390)
        finally:
            browser.close()
