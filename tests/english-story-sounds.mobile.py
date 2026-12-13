"""Play Story Sounds through the real app and Skill Map with Chromium touch input."""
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
        import {storySoundsRound} from './dist/english-story-sounds-rounds.mjs';
        const d={};
        for(const y of [3,4,5,6]) d[y]=storySoundsRound(y,()=>Number(process.argv[1]));
        console.log(JSON.stringify(d));
        """, str(draw)
    ], cwd=ROOT))
    ctx = browser.new_context(viewport={'width':width,'height':700 if width==320 else 844},
                             is_mobile=True,has_touch=True,reduced_motion='reduce' if width==320 else 'no-preference')
    page = ctx.new_page()
    page.set_default_timeout(4500)
    page.add_init_script('Math.random=()=>'+str(draw))
    errors = []
    page.on('pageerror',lambda error: errors.append(str(error)))
    page.on('console',lambda msg: errors.append(msg.text) if msg.type=='error' else None)
    page.on('requestfailed',lambda req: errors.append(req.url))
    page.on('request',lambda req: errors.append(req.url) if not req.url.startswith('https://verse.test/') else None)
    page.route('https://verse.test/**',serve)
    panel = page.locator('.story-sounds-game')
    carrots = stars = 0

    def button(label):
        return page.get_by_role('button',name=label,exact=True)

    def tap(label):
        button(label).tap()

    def layout(phase):
        assert panel.get_attribute('data-phase') == phase
        assert page.evaluate('document.documentElement.scrollWidth') == width
        assert panel.locator('button:visible').evaluate_all(
            '(nodes)=>nodes.length>0 && nodes.every(n=>{const r=n.getBoundingClientRect();return r.width>=44 && r.height>=44})')

    def capture(name):
        if os.getenv('SOUNDS_SCREENSHOTS'):
            page.screenshot(path=str(Path(os.environ['SOUNDS_SCREENSHOTS'])/f'sounds-{width}-{name}.png'),full_page=True)

    for year in [3,4,5,6]:
        page.goto(f'https://verse.test/?year={year}')
        if width==320:
            page.get_by_role('link',name='Skills by Year',exact=True).tap()
            tap('English')
            tap('Play now')
            page.get_by_role('link',name='Story Sounds',exact=True).first.tap()
        else:
            page.locator('#home a[href="#story-sounds"]').tap()
        panel.wait_for()
        assert page.locator('#game-title').inner_text() == 'Story Sounds'
        assert page.locator('#game-level-note').is_hidden()
        for i,q in enumerate(decks[str(year)]):
            layout('edit')
            assert q['prompt']==panel.locator('.english-question').inner_text()
            assert button('Check').is_disabled()
            choices = panel.locator('.ly-choices .ly-card')
            assert choices.count()==3
            key = q['choices'].index(q['key'])
            other = (key+1)%3
            wrong = i==0 or (i==2 and width==320)
            if year==6:
                assert panel.locator('.ly-choices small').all_inner_texts()==[q['samples'][k] for k in q['choices']]
            if width==320 and i==1:
                tap('Hint')
                assert q['hint'] in panel.locator('.english-feedback').inner_text()
            choices.nth(other).tap()
            assert choices.nth(other).get_attribute('aria-pressed')=='true'
            choices.nth(other).tap()
            assert button('Check').is_disabled()
            choices.nth(other).tap()
            if year==3:
                assert button('Check').is_disabled()
                beats = panel.locator('.ly-beat')
                assert beats.count()==4
                beats.first.tap()
                beats.first.tap()
                assert button('Check').is_disabled()
                for k,bit in enumerate(q['pattern']):
                    if bit=='1':
                        beats.nth(k).tap()
                assert beats.evaluate_all("(nodes)=>nodes.map(b=>b.getAttribute('aria-pressed')==='true'?'1':'0').join('')")==q['pattern']
            if wrong:
                tap('Check')
                assert button('Check').is_disabled()
                assert q['hint'] == panel.locator('.english-feedback').inner_text()
            assert int(page.locator('#buddy-carrots').inner_text()) == carrots
            choices.nth(key).press('Enter') if i==2 else choices.nth(key).tap()
            assert panel.locator('.ly-choices [aria-pressed=true]').count()==1
            if year==3:
                if wrong:
                    beats.first.tap()
                    tap('Check')
                    assert 'beat 1' in panel.locator('.english-feedback').inner_text()
                    beats.first.tap()
                assert panel.locator('.ly-score').inner_text().count(q['key']) == q['pattern'].count('1')
                if width==320:
                    assert button('Show beats').count()==0
                else:
                    tap('Show beats')
                    assert beats.evaluate_all('(nodes)=>nodes.some(b=>b.getAnimations().length>0)')
            if year==4:
                assert panel.locator('.ly-line').all_inner_texts()==[f.replace('_',q['key']) for f in q['frames']]
            if year==5:
                assert panel.locator('.ly-line').inner_text()==q['key']
            if i==1:
                capture('edit'+str(year))
            layout('edit')
            tap('Check')
            layout('second')
            assert int(page.locator('#buddy-carrots').inner_text()) == carrots
            assert panel.locator('.english-question').inner_text() == q['after']
            final = panel.locator('.ly-finish .ly-card')
            assert final.all_inner_texts()==q['options']
            good = q['options'].index(q['answer'])
            if i==0:
                bad = final.nth((good+1)%len(q['options']))
                bad.tap()
                assert bad.is_disabled()
                assert int(page.locator('#buddy-carrots').inner_text()) == carrots
                tap('Hint')
                assert q['answer'] in panel.locator('.english-feedback').inner_text()
            if i==2:
                capture('second'+str(year))
            final.nth(good).tap()
            layout('done')
            assert q['why']==panel.locator('.ly-why').inner_text()
            if year==4:
                tap(q['swap'])
                assert panel.locator('.ly-line').all_inner_texts()==q['options']
                tap(q['key'])
            if year==5:
                assert panel.locator('mark').count()>=3
                assert panel.locator('.ly-line').count()==(3 if q['form']=='Chorus' else 2)
            carrots+=1
            assert int(page.locator('#buddy-carrots').inner_text()) == carrots
            assert int(page.locator('#buddy-stars').inner_text()) == stars
            tap('Start the checks' if i==0 else 'Next page' if i<3 else 'Read my book')
        layout('review')
        stars+=1
        assert int(page.locator('#buddy-stars').inner_text()) == stars
        assert ('1 of 3' if width==320 else '3 of 3') in page.locator('.english-end').inner_text()
        assert page.locator('.gear-story-sounds').is_visible() == (width==390)
        for q in decks[str(year)]:
            tap(q['title'])
            assert q['why'] == panel.locator('.ly-why').inner_text()
            assert q['key'] in panel.locator('.ly-review').inner_text()
        tap('Play again')
        assert 'Practice' in panel.locator('.play-status').inner_text()
        page.locator('#back').tap()
        page.locator('#home').wait_for()
    page.reload()
    page.locator('#home a[href="#story-sounds"]').tap()
    panel.wait_for()
    assert int(page.locator('#buddy-stars').inner_text()) == 4
    assert int(page.locator('#buddy-carrots').inner_text()) == 16
    assert not errors, errors
    ctx.close()
    print(f'{width}px Story Sounds: all years, silent beats, word swaps, imagery, style, review, rewards and reload passed.')


if __name__ == '__main__':
    with sync_playwright() as api:
        browser = api.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'))
        try:
            run(browser,320)
            run(browser,390)
        finally:
            browser.close()
