"""Year 6 illustrated writing, including local export via the root menu and Skills by Year, in touch Chromium."""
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
    briefs = json.loads(subprocess.check_output([
        'node', '--input-type=module', '-e', """
        import {pageBriefs} from './dist/english-page-briefs.mjs';
        console.log(JSON.stringify(pageBriefs));
        """
    ], cwd=ROOT))
    ctx = browser.new_context(viewport={'width': width, 'height': 700 if width==320 else 844},
                              is_mobile=True, has_touch=True, reduced_motion='reduce')
    page = ctx.new_page()
    page.set_default_timeout(4500)
    page.route('https://trails.test/**', serve)
    errors = []
    page.on('request',lambda r: errors.append(r.url) if not r.url.startswith('https://trails.test/') else None)
    root = page.locator('.stitch-game')
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('requestfailed', lambda req: errors.append(req.url))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type=='error' else None)

    def button(label):
        return root.get_by_role('button', name=label, exact=True)

    def tap(label):
        button(label).tap()

    def layout():
        assert page.evaluate('document.documentElement.scrollWidth') == width
        assert page.locator('.stitch-game :is(button,input,textarea):visible').evaluate_all(
            '(nodes)=>nodes.length>0 && nodes.every(n=>{const r=n.getBoundingClientRect();return r.width>=44 && r.height>=44})')

    def capture(name):
        if os.getenv('PAGE_SCREENSHOTS'):
            page.screenshot(path=str(Path(os.environ['PAGE_SCREENSHOTS'])/f'page-{width}-{name}.png'),full_page=True)

    page.goto('https://trails.test/?year=6')
    if width==320:
        page.get_by_role('link',name='Skills by Year',exact=True).tap()
        page.get_by_role('button',name='English',exact=True).tap()
        page.get_by_role('button',name='Play now',exact=True).tap()
        card=page.locator('.skill-card').filter(has_text='AC9E6LY06')
        assert 'Partly covered' in card.inner_text() and 'Make a page' in card.inner_text()
        card.get_by_role('link',name='Paragraph Patch',exact=True).tap()
    else:
        page.locator('#home a[href="#stitch"]').first.tap()
    root.wait_for()
    assert button('Order strips').is_disabled()
    tap('Make a page')
    assert button('Make a page').is_disabled()
    tap('Order strips')
    assert root.locator('.stitch-option').count()==4
    button('Make a page').press('Enter')
    assert 'Leaving the game' in root.locator('.maker-private').inner_text()
    capture('choices')
    work=root.locator('.maker-work')
    inputs=work.locator('.maker-input')
    art=work.locator('.maker-art')
    checks=work.locator('.maker-briefs .maker-chip')
    sheet=work.locator('.maker-sheet')

    def balance(carrots,stars):
        assert int(page.locator('#buddy-carrots').inner_text())==carrots
        assert int(page.locator('#buddy-stars').inner_text())==stars
        assert page.locator('.gear-stitch').is_hidden()
        assert 'Perfect round' not in page.locator('#buddy-prize').inner_text()

    def private():
        values=page.evaluate('JSON.stringify([localStorage,sessionStorage])')
        assert 'workbook-private' not in values and 'old-version' not in values
        assert 'workbook-private' not in page.url

    def fields():
        assert inputs.evaluate_all('(xs)=>xs.every(x=>x.autocomplete==="off" && !x.spellcheck && x.labels.length===1)')

    def first_screen(index):
        work.locator('.maker-brief').nth(index).tap()

    for i,b in enumerate(briefs):
        first_screen(i)
        layout()
        tap(b['other'])
        assert button(b['other']).is_disabled()
        assert b['why'] in work.locator('.english-feedback').inner_text()
        balance(i,i)
        tap(b['answer'])
        balance(i+1,i)
        layout()
        tap('Plan my page')
        layout()
        fields()
        assert button('Write my page').is_disabled()
        a=art.screenshot()
        tap(b['pictures'][1][0])
        assert art.screenshot()!=a
        assert art.get_attribute('aria-label')==b['pictures'][1][1]
        if i==1:
            assert 'invented counts' in art.text_content()
        inputs.nth(0).fill('workbook-private plan '+str(i))
        inputs.nth(1).fill('  ')
        assert button('Write my page').is_disabled()
        inputs.nth(1).fill('What happened next')
        if i==1:
            capture('plan')
        tap('Write my page')
        layout()
        fields()
        assert inputs.count()==4 and button('Read and edit').is_disabled()
        assert 'workbook-private plan' in work.locator('.maker-note').first.inner_text()
        title=['The gate & the moon','The butterfly count','A reading spot'][i]
        caption=['A trail leads into the garden.','Three on Monday, six on Friday.','The path stays clear.'][i]
        first=['The moon rose as a shape slipped past the gate.',
               'We counted three butterflies on Monday and six on Friday.',
               'A seat would give readers a spot away from the busy playground.'][i]
        second=['We found a feather where the owl had been.',
                'Although the count doubled, we do not know what caused the change.',
                'Try a seat beside the tree, leaving the path clear.'][i]
        if i==0:
            title+=' <em>words</em>'
            second+=' There was a <b>scratch</b>.'
        for k,val in enumerate([title,caption,'old-version sentence',second]):
            inputs.nth(k).fill(val)
        if i==0:
            inputs.nth(2).fill('a'*600)
            assert len(inputs.nth(2).input_value())==550
            assert work.locator('.maker-count:visible').inner_text()=='Character limit reached'
            inputs.nth(2).fill('old-version sentence')
            assert not work.locator('.maker-count:visible').count()
            layout()
            capture('write')
        tap('Read and edit')
        layout()
        assert button('First draft').count()==0
        assert button('Make reader copy').is_disabled()
        checks.first.tap()
        assert button('Make reader copy').is_disabled()
        tap('Edit words')
        inputs.nth(2).fill(first)
        tap('Plan')
        assert inputs.nth(0).input_value()=='workbook-private plan '+str(i)
        tap(b['pictures'][0][0])
        tap('Page menu')
        if i==0:
            # The other mode does not delete writing. A wholly different game does.
            tap('Order strips')
            tap('Make a page')
        first_screen(i)
        assert inputs.nth(0).input_value()=='workbook-private plan '+str(i)
        tap('Write my page')
        assert [inputs.nth(k).input_value() for k in range(4)]==[title,caption,first,second]
        tap('Read and edit')
        assert checks.first.get_attribute('aria-pressed')=='false'
        tap('First draft')
        assert 'old-version sentence' in sheet.inner_text()
        assert art.get_attribute('aria-label')==b['pictures'][1][1]
        assert button('Make reader copy').count()==0
        tap('Current page')
        assert art.get_attribute('aria-label')==b['pictures'][0][1]
        assert sheet.locator('p').all_inner_texts()==[first,second]
        assert not sheet.locator('em,b').count()
        checks.first.press('Enter')
        checks.last.tap()
        if i==0:
            capture('edit')
        balance(i+1,i)
        tap('Make reader copy')
        balance(i+1,i+1)
        layout()
        private()
        assert 'not a writing score' in work.inner_text()
        assert sheet.locator('h4').inner_text()==title
        assert sheet.locator('figcaption').inner_text()==caption
        assert not sheet.locator('em,b').count()
        assert 'workbook-private' not in work.inner_text() and 'old-version' not in work.inner_text()
        if i==2:
            capture('reader')
        with page.expect_download() as download:
            tap('Save words (.txt)')
        file=download.value
        assert file.suggested_filename=='Little-Thinkers-page.txt'
        text=file.path().read_text(encoding='utf-8')
        assert text=='\n\n'.join([title,'[Picture: '+b['pictures'][0][1]+']',caption,first,second])+'\n'
        tap('Edit again')
        inputs.nth(3).fill(second+' New ending.')
        tap('Read and edit')
        assert button('Make reader copy').is_disabled()
        checks.first.tap()
        checks.last.tap()
        tap('Make reader copy')
        balance(i+1,i+1)
        tap('Page menu')
    first_screen(0)
    assert sheet.locator('p').last.inner_text().endswith('New ending.')
    balance(3,3)
    private()
    page.reload()
    root.wait_for()
    balance(3,3)
    tap('Make a page')
    assert work.get_by_text('Story · Start',exact=True).is_visible()
    first_screen(0)
    assert button(briefs[0]['answer']).is_visible()
    page.goto('https://trails.test/?year=5#stitch')
    root.wait_for()
    assert not button('Make a page').count()
    assert root.locator('.stitch-option').count()==3
    assert not errors,errors
    ctx.close()
    print(f'{width}px: three illustrated pages, edits, review, safe local text copies, star rules, reload and Year 5 passed.')


if __name__=='__main__':
    with sync_playwright() as api:
        browser = api.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'))
        try:
            run(browser, 320)
            run(browser, 390)
        finally:
            browser.close()
