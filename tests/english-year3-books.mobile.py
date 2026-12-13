"""Play both Year 3 books through the real app and Skill Map with Chromium touch input."""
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
        import {paragraphRound} from './dist/english-paragraph-garden.mjs';
        import {wordBuildersRound} from './dist/english-word-builders.mjs';
        const rng=()=>Number(process.argv[1]);
        const d={'paragraph-garden':paragraphRound(3,rng),'word-builders':wordBuildersRound(3,rng)};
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
    page.on('request',lambda req: errors.append(req.url) if not req.url.startswith('https://book.test/') else None)
    page.route('https://book.test/**',serve)
    panel = None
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
        if os.getenv('BOOK_SCREENSHOTS'):
            page.screenshot(path=str(Path(os.environ['BOOK_SCREENSHOTS'])/f'book-{width}-{name}.png'),full_page=True)

    def item(group,n):
        return panel.locator(group).nth(n)

    def garden(q,i):
        wrong = i==0 or (width==320 and i==2)
        layout('plant')
        if width==320 and i==1:
            tap('Hint')
            assert panel.locator('.english-feedback').inner_text()
        assert button('Check').is_disabled()
        item('.pg-plant',0).tap()
        panel.locator('.pg-lift').tap()
        assert not panel.locator('.pg-lift').count()
        tap('Undo')
        assert panel.locator('.pg-lift').count()==1
        tap('Undo')
        assert button('Undo').is_disabled()
        for j,c in enumerate(q['cards']):
            assert panel.locator('.pg-leaf strong').inner_text()==c['text']
            target = 1-c['bed'] if wrong and j==1 else c['bed']
            item('.pg-plant',target).tap()
        assert panel.locator('.pg-lift').count()==4
        layout('plant')
        if i==1:
            capture('garden')
        if wrong:
            tap('Check')
            assert button('Check').is_disabled()
            assert panel.locator('.pg-lift').count()==3
            assert panel.locator('.pg-leaf strong').inner_text()==q['cards'][1]['text']
            item('.pg-plant',q['cards'][1]['bed']).press('Enter')
        tap('Check')
        layout('verb')
        assert int(page.locator('#buddy-carrots').inner_text())==carrots
        assert panel.locator('.pg-leaf mark').inner_text()==q['old']
        job=[v[0] for v in q['jobs']].index(q['job'])
        edit=q['options'].index(q['change'])
        if wrong:
            item('.pg-jobs button',(job+1)%5).tap()
            item('.pg-words button',(edit+1)%3).tap()
            tap('Check verbs')
            assert button('Check verbs').is_disabled()
            item('.pg-jobs button',job).tap()
            tap('Check verbs')
            assert int(page.locator('#buddy-carrots').inner_text())==carrots
        else:
            item('.pg-jobs button',job).tap()
        item('.pg-words button',edit).tap()
        assert q['change'] in panel.locator('.pg-preview').inner_text()
        if i==2:
            capture('verbs')
        tap('Check verbs')
        assert panel.locator('.pg-story mark').inner_text()==q['change']
        assert panel.locator('.pg-story h4').all_inner_texts()==[b['heading'] for b in q['beds']]
        for c in q['cards']:
            text=c['template'].replace('*',q['change']) if c['template'] else c['text']
            assert text in item('.pg-story p',c['bed']).inner_text()

    def words(q,i):
        wrong = i==0 or (width==320 and i==2)
        layout('split')
        if width==320 and i==1:
            tap('Hint')
            assert q['parts'][0] in panel.locator('.english-feedback').inner_text()
        cut=q['breaks'].index(q['cut'])
        sound=q['sounds'].index(q['letters'])
        if wrong:
            item('.wb-cuts button',(cut+1)%3).tap()
            item('.wb-sounds button',(sound+1)%3).tap()
            tap('Check')
            assert button('Check').is_disabled()
            item('.wb-cuts button',cut).tap()
            tap('Check')
            assert q['letters'] in panel.locator('.english-feedback').inner_text()
        else:
            item('.wb-cuts button',cut).tap()
        item('.wb-sounds button',sound).tap()
        if i==1:
            capture('split')
        tap('Check')
        layout('blend')
        first,last=q['pieces']
        tap(first)
        assert button(first).is_disabled()
        tap('Undo')
        assert button(first).is_enabled()
        tap(first)
        if wrong:
            tap(next(p for p in q['tiles'] if p not in q['pieces']))
            tap('Check')
            assert button(first).is_disabled() and button(last).is_enabled()
        tap(last)
        assert first+last in panel.locator('.wb-model').inner_text()
        tap('Check')
        layout('meaning')
        if wrong:
            bad=next(w for w in q['homophones'] if w!=q['word'])
            tap(bad)
            assert button(bad).is_disabled()
        tap(q['word'])
        layout('remember')
        assert panel.locator('mark').all_inner_texts()==[q['common'],q['word']]
        tap('Cover both words')
        layout('write')
        assert panel.locator('mark').count()==0
        assert panel.locator('.wb-key').count()==26
        slots=panel.locator('.wb-slot')
        assert slots.all_inner_texts()==['___','___']
        assert button('Check spelling').is_disabled()
        if wrong:
            tap('Look again')
            assert q['word'] in panel.locator('.english-feedback').inner_text()
        tap('x')
        tap('Erase')
        assert slots.first.inner_text()=='___'
        for key in q['common']:
            tap(key)
        slots.last.tap()
        if wrong:
            tap('z')
            tap('Check spelling')
            assert button('Check spelling').is_disabled()
            tap('Clear word')
            assert slots.first.inner_text()==q['common']
        if i==2:
            slots.last.focus()
            page.keyboard.type(q['word']+'z')
            page.keyboard.press('Backspace')
        else:
            for key in q['word']:
                tap(key)
        if i==1:
            capture('spell')
        layout('write')
        assert slots.all_inner_texts()==[q['common'],q['word']]
        assert int(page.locator('#buddy-carrots').inner_text())==carrots
        tap('Check spelling')
        assert panel.locator('.wb-page mark').all_inner_texts()==[q['common'],q['word']]

    for slug,title,play in [('paragraph-garden','Paragraph Garden',garden),('word-builders','Word Builders',words)]:
        panel=page.locator('.'+slug+'-game')
        page.goto('https://book.test/?year=3')
        if width==320:
            page.get_by_role('link',name='Skills by Year',exact=True).tap()
            tap('English')
            tap('Play now')
            page.get_by_role('link',name=title,exact=True).first.tap()
        else:
            page.locator(f'#home a[href="#{slug}"]').tap()
        panel.wait_for()
        assert page.locator('#game-title').inner_text()==title
        assert page.locator('#game-level-note').is_hidden()
        for i,q in enumerate(decks[slug]):
            play(q,i)
            layout('done')
            carrots+=1
            assert int(page.locator('#buddy-carrots').inner_text())==carrots
            assert int(page.locator('#buddy-stars').inner_text())==stars
            tap('Start the checks' if i==0 else 'Next page' if i<3 else 'Read my book')
        stars+=1
        layout('review')
        assert int(page.locator('#buddy-stars').inner_text())==stars
        assert ('1 of 3' if width==320 else '3 of 3') in panel.locator('.english-end').inner_text()
        assert page.locator('.gear-'+slug).is_visible()==(width==390)
        for q in decks[slug]:
            tap(q['title'])
            text=panel.locator('.book-page').inner_text()
            assert (q['source'] if play==words else q['change']) in text
        tap('Play again')
        assert 'Practice' in panel.locator('.play-status').inner_text()
        page.locator('#back').tap()
        page.locator('#home').wait_for()
        for year in (4,5,6):
            page.goto(f'https://book.test/?year={year}')
            page.locator(f'#home a[href="#{slug}"]').tap()
            panel.wait_for()
            assert page.locator('#game-level-note').inner_text()=='Year 3 practice'
    page.reload()
    panel.wait_for()
    assert int(page.locator('#buddy-stars').inner_text())==2
    assert int(page.locator('#buddy-carrots').inner_text())==8
    assert not errors,errors
    ctx.close()
    print(f'{width}px Year 3 books: touch, sorting, verbs, split/blend, cover and type, corrections, review labels, rewards and reload passed.')


if __name__ == '__main__':
    with sync_playwright() as api:
        browser = api.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'))
        try:
            run(browser,320)
            run(browser,390)
        finally:
            browser.close()
