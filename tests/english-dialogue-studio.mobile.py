"""Play Dialogue Studio through the game catalogue with Chromium touch input."""
import json
import os
from pathlib import Path
import runpy
import shutil
import subprocess
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
serve = runpy.run_path(str(ROOT / 'tests' / 'garden.mobile.py'))['serve']


def run(browser, width):
    draw = 0 if width == 320 else .99999
    decks = json.loads(subprocess.check_output([
        'node', '--input-type=module', '-e', """
        import {dialogueSession,captionDraft,initialEdit} from './dist/english-dialogue-studio-rounds.mjs';
        const d={};
        for(const y of [3,4,5,6]) {
          d[y]=dialogueSession(y,()=>Number(process.argv[1]));
          for(const q of d[y]) for(const step of q.steps) {
            step.clean=captionDraft(step,step.fields.map(f=>f.key));
            step.draft=captionDraft(step,initialEdit(step));
          }
        }
        console.log(JSON.stringify(d));
        """, str(draw)
    ], cwd=ROOT))
    ctx = browser.new_context(viewport={'width':width,'height':700 if width==320 else 844},
                             is_mobile=True,has_touch=True,reduced_motion='reduce')
    page = ctx.new_page()
    page.set_default_timeout(4500)
    page.add_init_script('Math.random=()=>'+str(draw))
    errors = []
    page.on('pageerror',lambda error: errors.append(str(error)))
    page.on('console',lambda msg: errors.append(msg.text) if msg.type=='error' else None)
    page.on('requestfailed',lambda req: errors.append(req.url))
    page.on('request',lambda req: errors.append(req.url) if not req.url.startswith('https://dialogue.test/') else None)
    page.route('https://dialogue.test/**',serve)
    panel = page.locator('.dialogue-studio-game:visible')
    carrots = stars = 0

    def button(label):
        return page.get_by_role('button',name=label,exact=True)

    def tap(label):
        button(label).tap()

    def layout(phase):
        assert panel.get_attribute('data-phase') == phase
        assert page.evaluate('document.documentElement.scrollWidth') == width
        assert panel.locator('button:visible,summary:visible,select:visible').evaluate_all(
            '(nodes)=>nodes.length>0 && nodes.every(n=>{const r=n.getBoundingClientRect();return r.width>=44 && r.height>=44})')

    def capture(name):
        if os.getenv('DIALOGUE_SCREENSHOTS'):
            page.screenshot(path=str(Path(os.environ['DIALOGUE_SCREENSHOTS'])/f'dialogue-{width}-{name}.png'),full_page=True)

    for year in [3,4,5,6]:
        page.goto(f'https://dialogue.test/?year={year}')
        if width==320:
            tap('English')
        page.locator('#home a[href="#dialogue-studio"]').tap()
        panel.wait_for()
        assert page.locator('#game-title').inner_text() == 'Dialogue Studio'
        assert page.locator('#game-level-note').is_hidden()
        for i,q in enumerate(decks[str(year)]):
            for n,s in enumerate(q['steps']):
                layout(s['kind'])
                assert panel.locator('.ds-bubble p').inner_text()==s['bubble']
                assert panel.locator('.ds-draft').inner_text()==s['draft']
                assert button('Check').is_disabled() and button('Undo').is_disabled()
                assert panel.locator('.ds-field').count()==len(s['fields'])
                if n==1:
                    summary = panel.locator('summary')
                    summary.tap()
                    assert q['steps'][0]['clean']==panel.locator('.ds-last strong').inner_text()
                    summary.tap()
                fields = panel.locator('.ds-field')
                names = s['kind']=='names'

                def pick(j,v):
                    b=fields.nth(j).locator('button').nth(0 if names else s['fields'][j]['options'].index(v))
                    if j==0 and i==2:
                        b.press('Enter')
                    else:
                        b.tap()

                first = s['fields'][0]
                pick(0,first['key'])
                assert button('Undo').is_enabled()
                tap('Undo')
                assert button('Undo').is_disabled() and button('Check').is_disabled()
                assert panel.locator('.ds-draft').inner_text()==s['draft']
                if width==320 and i==1 and n==0:
                    tap('Hint')
                    assert first['hint']==panel.locator('.english-feedback').inner_text()
                wrong = i==0 or (i==2 and width==320 and n==1)
                for j,f in enumerate(s['fields']):
                    v = f['key']
                    if j==0 and wrong:
                        v = next(x for x in f['options'] if x!=v)
                    if not names or v:
                        pick(j,v)
                    if j==0:
                        chosen_draft=v
                assert button('Check').is_enabled()
                if wrong:
                    tap('Check')
                    assert button('Check').is_disabled()
                    assert panel.locator('.ds-fix').get_attribute('aria-label')==first['label']
                    assert panel.locator('.english-feedback').inner_text()==first.get('corrections',{}).get(chosen_draft,first['hint'])
                    assert int(page.locator('#buddy-carrots').inner_text())==carrots
                    pick(0,first['key'])
                assert panel.locator('.ds-draft').inner_text()==s['clean']
                assert button('Check').is_enabled()
                if year==6 and i==2 and n==0:
                    tap('Year 5 review')
                    layout('comma')
                    assert panel.get_attribute('data-year')=='5'
                    tap('Year 6: Audience edits')
                    layout('audience')
                    assert panel.locator('.ds-draft').inner_text()==s['clean']
                    assert button('Check').is_enabled()
                layout(s['kind'])
                if i==2 or i==0:
                    capture(s['kind'])
                assert int(page.locator('#buddy-carrots').inner_text())==carrots
                tap('Check')
            layout('done')
            assert panel.locator('.ds-correct strong').all_inner_texts()==[s['clean'] for s in q['steps']]
            carrots+=1
            assert int(page.locator('#buddy-carrots').inner_text())==carrots
            assert int(page.locator('#buddy-stars').inner_text())==stars
            tap('Start the checks' if i==0 else 'Next scene' if i<10 else 'See my scenes')
        layout('review')
        stars+=1
        assert int(page.locator('#buddy-stars').inner_text())==stars
        assert ('8 of 10' if width==320 else '10 of 10') in page.locator('.english-end').inner_text()
        assert page.locator('.gear-dialogue-studio').is_visible()==(width==390)
        review=panel.get_by_role('combobox',name='Review a scene')
        assert len(set(q['title'] for q in decks[str(year)]))==11
        for i,q in enumerate(decks[str(year)]):
            review.select_option(str(i))
            assert panel.locator('.ds-correct strong').all_inner_texts()==[s['clean'] for s in q['steps']]
            assert panel.locator('.ds-correct p').all_inner_texts()==[s['rule'] for s in q['steps']]
        tap('Play again')
        assert 'Practice' in panel.locator('.play-status').inner_text()
        page.locator('#back').tap()
        page.locator('#home').wait_for()
    page.goto('https://dialogue.test/?year=6')
    page.locator('#home a[href="#dialogue-studio"]').tap()
    panel.wait_for()
    layout('audience')
    assert page.locator('#game-level-note').is_hidden()
    tap('Year 5 review')
    layout('comma')
    assert button('Year 5 review').get_attribute('aria-pressed')=='true'
    page.reload()
    panel.wait_for()
    layout('audience')
    assert page.locator('#year-badge').inner_text()=='YEAR 6'
    assert button('Year 6: Audience edits').get_attribute('aria-pressed')=='true'
    assert int(page.locator('#buddy-stars').inner_text())==4
    assert int(page.locator('#buddy-carrots').inner_text())==44
    assert not errors, errors
    ctx.close()
    print(f'{width}px Dialogue Studio: native levels, audience draft and reason, preserved Year 5 review, awards and reload passed.')


if __name__ == '__main__':
    with sync_playwright() as api:
        browser = api.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'))
        try:
            run(browser,320)
            run(browser,390)
        finally:
            browser.close()
