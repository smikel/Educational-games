"""Check Clause Quest's whole-paragraph activity and original entry paths with Chromium touch."""
import json
import os
from pathlib import Path
import runpy
import shutil
import subprocess
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
serve=runpy.run_path(str(ROOT/'tests'/'garden.mobile.py'))['serve']


def run(browser,width):
    draw=0 if width==320 else .99999
    deck=json.loads(subprocess.check_output([
        'node','--input-type=module','-e',"""
        import {makeTrailRound} from './dist/english-clause-trails.mjs';
        console.log(JSON.stringify(makeTrailRound(4,()=>Number(process.argv[1]))));
        """,str(draw)
    ],cwd=ROOT))
    ctx=browser.new_context(viewport={'width':width,'height':700 if width==320 else 844},
                            is_mobile=True,has_touch=True,reduced_motion='reduce')
    page=ctx.new_page()
    page.set_default_timeout(4300)
    page.add_init_script('Math.random=()=>'+str(draw))
    errors=[]
    page.route('https://trails.test/**',serve)
    page.on('request',lambda r: errors.append(r.url) if not r.url.startswith('https://trails.test/') else None)
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('requestfailed',lambda r:errors.append(r.url))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    root=page.locator('.clause-game')
    text=root.locator('.trail-copy')
    thread=root.locator('.trail-thread span')
    def btn(name):
        return root.get_by_role('button',name=name,exact=True)

    def tap(name):
        btn(name).tap()

    def verify(stage):
        assert root.locator('.trail-paper').get_attribute('data-step')==stage
        assert page.evaluate('document.documentElement.scrollWidth')==width
        assert root.locator('button:visible').evaluate_all(
            '(xs)=>xs.length && xs.every(x=>{const b=x.getBoundingClientRect();return b.width>=44 && b.height>=44})')

    def capture(name):
        if os.getenv('TRAIL_SCREENSHOTS'):
            page.screenshot(path=str(Path(os.environ['TRAIL_SCREENSHOTS'])/f'trails-{width}-{name}.png'),full_page=True)

    page.goto('https://trails.test/?year=4')
    if width==320:
        page.get_by_role('link',name='Skills by Year',exact=True).tap()
        page.get_by_role('button',name='English',exact=True).tap()
        page.get_by_role('button',name='Play now',exact=True).tap()
        card=page.locator('.skill-card').filter(has_text='AC9E4LA04')
        assert 'Paragraph trails' in card.inner_text()
        card.get_by_role('link',name='Clause Quest',exact=True).tap()
    else:
        page.locator('#home a[href="#clause"]').first.tap()
    root.wait_for()
    assert page.locator('#game-level-note').is_hidden()
    assert btn('Join clauses').is_disabled()
    assert sorted(root.locator('.clause-join').all_inner_texts())==['after','because','before']
    tap('Paragraph trails')
    assert btn('Paragraph trails').is_disabled()
    tap('Join clauses')
    assert root.locator('.clause-part').count()==2
    btn('Paragraph trails').press('Enter')
    completed=[]
    for i,q in enumerate(deck):
        retry=i==0 or (width==320 and i==2)
        original=' '.join(''.join(piece['text'] for piece in sentence) for sentence in q['lines'])
        completed.append(original+' '+q['answer'])
        assert text.text_content()==original
        assert root.locator('.english-question').inner_text()==q['title']
        verify('words')
        assert root.locator('.trail-word').count()==6
        assert btn('Check trail').is_disabled()
        if width==320 and i==1:
            tap('Hint')
            assert q['key'][0] in root.locator('.english-feedback').inner_text()
        words=q['key']
        tap(words[2])
        assert thread.all_inner_texts()==['…','…',words[2]]
        tap(words[2])
        assert thread.all_inner_texts()==['…','…','…']
        assert not root.locator('.trail-tabs').count()
        tap(words[0])
        tap(words[2])
        assert btn('Check trail').is_disabled()
        if retry:
            wrong=next(w for w in q['pairs'][1] if w!=words[1])
            tap(wrong)
            tap('Check trail')
            assert btn('Check trail').is_disabled()
            assert words[1] in root.locator('.english-feedback').inner_text()
            assert thread.all_inner_texts()==[words[0],wrong,words[2]]
        btn(words[1]).press('Enter')
        assert thread.all_inner_texts()==words
        if i==1:
            capture('words')
        tap('Check trail')
        verify('link')
        assert text.text_content()==original
        assert root.locator('.trail-topic').all_inner_texts()==words
        assert root.locator('.trail-link').all_inner_texts()==q['signals']
        if i==2:
            capture('link')
        if retry:
            other=next(s for s in q['signals'] if s!=q['link'])
            tap(other)
            assert btn(other).is_disabled()
            assert q['link'] in root.locator('.english-feedback').inner_text()
        tap(q['link'])
        verify('ending')
        assert text.text_content().strip()==original
        assert text.locator('.trail-signal').inner_text()==q['link']
        assert q['rule'] in root.locator('.trail-tip').inner_text()
        assert btn('Check ending').is_disabled()
        if retry:
            for bad in [q['opposite'],next(x for x in q['choices'] if x not in [q['answer'],q['opposite']])]:
                tap(bad)
                assert text.text_content()==original+' '+bad
                tap('Check ending')
                assert btn('Check ending').is_disabled()
                assert root.locator('.english-feedback').inner_text()
                assert thread.all_inner_texts()==words
        tap(q['answer'])
        assert int(page.locator('#buddy-carrots').inner_text())==i
        assert text.text_content()==completed[i]
        if i==1:
            capture('ending')
        tap('Check ending')
        verify('done')
        assert text.text_content()==completed[i]
        assert text.locator('.trail-finish').inner_text()==q['answer']
        assert int(page.locator('#buddy-carrots').inner_text())==i+1
        assert int(page.locator('#buddy-stars').inner_text())==0
        tap('Start the checks' if i==0 else 'Finish' if i==3 else 'Next trail')
    assert int(page.locator('#buddy-stars').inner_text())==1
    assert ('1 of 3' if width==320 else '3 of 3') in root.locator('.english-end').inner_text()
    assert page.locator('.gear-clause').is_visible()==(width==390)
    for i,q in enumerate(deck):
        tap(q['title'])
        assert text.text_content()==completed[i]
        assert thread.all_inner_texts()==q['key']
        assert q['rule'] in root.locator('.trail-tip').inner_text()
    capture('review')
    tap('Play again')
    assert btn('Paragraph trails').is_disabled()
    tap('Join clauses')
    assert root.locator('.clause-part').count()==2
    for year in (5,6):
        page.goto(f'https://trails.test/?year={year}#clause')
        root.wait_for()
        assert btn('Paragraph trails').count()==0
        assert sorted(root.locator('.clause-join').all_inner_texts())==['although','because','if']
        assert page.locator('#game-level-note').is_visible()==(year==6)
        if year==6:
            assert page.locator('#game-level-note').inner_text()=='Year 5 practice'
    page.reload()
    root.wait_for()
    assert int(page.locator('#buddy-carrots').inner_text())==4
    assert int(page.locator('#buddy-stars').inner_text())==1
    assert not errors,errors
    ctx.close()
    print(f'{width}px: intact trails, time and conditions, endings, corrections, keyboard, review and reload passed.')


if __name__=='__main__':
    with sync_playwright() as api:
        browser=api.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'))
        try:
            run(browser,320)
            run(browser,390)
        finally:
            browser.close()
