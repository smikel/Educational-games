"""Chromium touch and wide-screen regression for the Little Thinkers entry."""
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import expect, sync_playwright
import os

ROOT=Path(__file__).resolve().parents[1]
MIME={'.html':'text/html','.mjs':'application/javascript','.css':'text/css','.svg':'image/svg+xml'}

def serve(route):
    name=urlparse(route.request.url).path.lstrip('/') or 'index.html'
    path=(ROOT/name).resolve()
    if (path.parent!=ROOT/'dist' and path!=ROOT/'index.html') or not path.is_file():
        return route.abort()
    route.fulfill(path=path,content_type=MIME[path.suffix])

def exercise(browser,width):
    context=browser.new_context(viewport={'width':width,'height':800},has_touch=width<500,
                                is_mobile=width<500,reduced_motion='reduce')
    page=context.new_page()
    page.set_default_timeout(4000)
    page.route('https://learning.test/**',serve)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.add_init_script('Math.random=()=>window.draws?.shift() ?? window.seed ?? .6;')
    page.goto('https://learning.test/')
    def hit(locator):
        if width<500: locator.tap()
        else: locator.click()
    def press(name,scope=page):
        hit(scope.get_by_role('button',name=name,exact=True))
    def after_change(route):
        page.get_by_role('heading',name=route,exact=True).wait_for()
        assert page.evaluate('document.documentElement.scrollWidth')==width
    assert page.locator('.game-tile').count()==0
    assert page.locator('.mix-start').count()==1
    assert all(page.locator('#home a[href="#'+r+'"]').is_visible() for r in ['maths','spelling','columns'])
    hit(page.locator('a[href="#mix"]'))
    after_change('Mix it up')
    assert 'Challenge 1 of 6' in page.locator('.play-status').inner_text()
    # The independent English bank can grow without fixing its fixture to one exact story.
    english=page.evaluate('''async () => {
      const {createMixedRounds}=await import('/dist/mixed-practice.mjs');
      return Object.fromEntries(createMixedRounds(3,()=>.6)()
        .filter(q=>['Word Workshop','Story Sleuth'].includes(q.activity))
        .map(q=>[q.activity,q.question.answer]));
    }''')
    seen=[]
    for i,activity in enumerate(['Missing Number','Word Workshop','Clock hands','Measure Lab','Story Sleuth','Data Lab']):
        label=page.locator('.mix-topic').inner_text()
        assert label.endswith(activity)
        seen.append(label.split(' · ')[0])
        if i==0:
            press('2')
            press('Check')
            assert page.locator('#buddy-carrots').inner_text()=='0'
            press('4')
        elif i==1:
            press(english[activity])
        elif i==2:
            svg=page.locator('.y3-face')
            assert svg.locator('text').count()==12
            assert svg.locator('.clock-hour-hand').get_attribute('transform')=='rotate(232.5 100 100)'
            assert svg.locator('.clock-minute-hand').get_attribute('transform')=='rotate(270 100 100)'
            assert '7:45' not in page.locator('.y3-board').inner_text()
            assert ':' not in svg.get_attribute('aria-label')
            press('7');press('45')
        elif i==3:
            press('Ruler')
            press('8 cm')
        elif i==4:
            press(english[activity])
        else:
            for animal in ['Fox','Owl','Owl','Fox','Bee','Owl']:
                hit(page.get_by_role('button',name='Record '+animal+',',exact=False))
            press('Owl')
        assert page.get_by_role('button',name='Check',exact=True).is_enabled(), (i,activity,page.locator('.dl-status').all_text_contents(), page.locator('.y3-digital').all_text_contents())
        press('Check')
        assert page.locator('.y3-feedback.y3-success').is_visible()
        assert page.evaluate('document.documentElement.scrollWidth')==width
        press('Finish' if i==5 else 'Next')
    assert len(set(seen))==6
    assert page.get_by_role('heading',name='Mix complete!').is_visible()
    assert page.locator('#buddy-stars').inner_text()=='1'
    assert page.locator('#buddy-carrots').inner_text()=='6'
    assert '5 without hints' in page.locator('.round-end').inner_text()
    press('Play again')
    assert not page.locator('.mix-topic').inner_text().startswith(seen[-1]+' ·')
    hit(page.locator('#back'))
    page.locator('#year-level').select_option('6')
    assert page.locator('a[href="#columns"] .catalogue-revision').inner_text()=='Year 3 review'
    hit(page.locator('a[href="#clock"]'))
    after_change('Clock Quest')
    assert page.locator('.y6-schedule').is_visible()
    press('Clock hands')
    assert page.locator('.y3-face svg').is_visible()
    assert page.locator('.y3-face').get_attribute('aria-label').startswith('Short hand')
    press('Timetables')
    assert page.locator('.y6-schedule').is_visible()
    hit(page.locator('#back'))
    page.locator('#year-level').select_option('3')
    page.evaluate('window.seed=0')
    hit(page.locator('a[href="#columns"]'))
    after_change('Column Maths')
    # Generate the four easier/mixed sums and then an exact 402 − 178 extension.
    prior=page.evaluate("""async () => {
        const {makeColumnRound}=await import('/dist/columns.mjs');
        return makeColumnRound(()=>0).map(q=>q.steps.flatMap(s=>s.entries.map(f=>f.value)));
    }""")
    def enter(value):
        for digit in str(value):press(digit)
        press('Check box')
    for i,values in enumerate(prior):
        for value in values:enter(value)
        if i<4:press('Next sum')
    seq=[0,.18]+[0]*14+[0,.65,.75]
    page.evaluate('values => {window.draws=values;}',seq)
    press('Try 3-digit exchanges')
    extension=page.evaluate("""async values => {
        const {makeColumnRound}=await import('/dist/columns.mjs');
        return makeColumnRound(()=>values.shift()??0,'extension').map(q=>q.steps.flatMap(s=>s.entries.map(f=>f.value)));
    }""",seq)
    for i,values in enumerate(extension[:3]):
        for value in values:enter(value)
        press('Next sum')
    assert page.locator('.column-board').get_attribute('aria-label')=='402 minus 178'
    for value in [3,9,12]:
        enter(value)
    assert page.locator('.column-notes .done').all_text_contents()==['3','9','12']
    assert page.locator('.column-top .crossed').count()==3
    for value in [4,2,2]:
        enter(value)
    assert page.locator('.column-answers .done').all_text_contents()==['2','2','4']
    assert page.locator('.column-guide').inner_text()=='402 − 178 = 224'
    assert page.evaluate("""() => {
      const right=el=>{const range=document.createRange();range.selectNodeContents(el); return range.getBoundingClientRect().right};
      const notes=[...document.querySelectorAll('.column-notes .done')];
      const digits=[...document.querySelectorAll('.column-top .column-numeral')];
      return notes.every((n,i)=>Math.abs(right(n)-right(digits[i]))<1);
    }""")
    assert not errors,errors
    context.close()
    print(str(width)+'px: home, six-topic round, retries and rewards, clocks and 402 − 178 passed.')

def spelling_in_mix(browser, year, width, answer, transfer=None):
    with browser.new_context(viewport={'width':width,'height':820},has_touch=True,is_mobile=True) as context:
        page=context.new_page()
        page.route('https://learning.test/**',serve)
        page.add_init_script("""{
          const draws=[.999,0,.999,.999,.999,0,.999,.999];
          Math.random=()=>draws.shift()??.6;
        }""")
        page.goto(f'https://learning.test/?year={year}')
        page.locator('a[href="#mix"]').tap()
        expect(page.locator('.mix-topic')).to_have_text('Words and sentences · Spelling Studio')
        check=page.get_by_role('button',name='Check',exact=True)
        expect(check).to_be_disabled()
        letters=page.get_by_role('group',name='Choose the missing letters')
        letter=letters.get_by_role('button',name=answer,exact=True)
        if transfer:
            letter.tap()
            expect(check).to_be_disabled()
            options=page.get_by_role('group',name='Which other word uses',exact=False)
            wrong=options.get_by_role('button',name='chest',exact=True)
            wrong.tap()
            check.tap()
            expect(page.locator('.y3-feedback')).to_contain_text('Your missing letters fit.')
            expect(page.locator('#buddy-carrots')).to_have_text('0')
            options.get_by_role('button',name=transfer,exact=True).tap()
        else:
            letter.tap()
        check.tap()
        expect(page.locator('.y3-success')).to_contain_text('Yes!')
        expect(page.locator('#buddy-carrots')).to_have_text('1')
        assert page.evaluate('document.documentElement.scrollWidth')==width
        page.get_by_role('button',name='Next',exact=True).tap()
        expect(page.locator('.play-status')).to_contain_text('Challenge 2 of 6')
        print(f'{width}px: Year {year} mixed spelling challenge and feedback passed')


def evidence_in_mix(browser, year, width, answer, evidence, incorrect):
    mobile = width < 500
    with browser.new_context(viewport={'width':width,'height':820},has_touch=mobile,is_mobile=mobile) as context:
        page=context.new_page()
        page.set_default_timeout(5000)
        page.route('https://learning.test/**',serve)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        # Draw Reading first, then the new Reading Evidence activity and first passage.
        page.add_init_script('''{
          window.chooseEvidenceRound = () => {
            const draws=[0,.999,.999,.999,.999,0,.999];
            Math.random=()=>draws.shift()??.999;
          };
        }''')
        page.goto('https://learning.test/')
        page.locator('#year-level').select_option(str(year))
        def hit(target):
            target.tap() if mobile else target.click()
        page.evaluate('chooseEvidenceRound()')
        hit(page.locator('a[href="#mix"]'))
        expect(page.locator('.mix-topic')).to_have_text('Reading · Reading Evidence')
        check=page.get_by_role('button',name='Check',exact=True)
        expect(check).to_be_disabled()
        choices=page.get_by_role('group',name='Choose a conclusion')
        clues=page.get_by_role('group',name='Choose the best evidence')
        def choice(label):
            return choices.get_by_role('button',name=label,exact=True)
        good_clue=clues.get_by_role('button',name=evidence,exact=True)
        wrong_clue=clues.get_by_role('button',name=incorrect,exact=True)
        hit(choice(answer))
        expect(check).to_be_disabled()
        hit(wrong_clue)
        hit(check)
        expect(page.locator('.y3-feedback')).to_contain_text('Your conclusion fits.')
        expect(page.locator('#buddy-carrots')).to_have_text('0')
        hit(choice(answer))
        hit(good_clue)
        wrong_answer=choices.get_by_role('button').filter(has_not_text=answer).first
        hit(wrong_answer)
        hit(check)
        expect(page.locator('.y3-feedback')).to_contain_text('Check your conclusion')
        expect(page.locator('#buddy-carrots')).to_have_text('0')
        hit(choice(answer))
        expect(good_clue).to_have_attribute('aria-pressed','true')
        hit(check)
        expect(page.locator('.y3-success')).to_contain_text('Yes!')
        expect(page.locator('#buddy-carrots')).to_have_text('1')
        assert page.evaluate('document.documentElement.scrollWidth')==width
        hit(page.get_by_role('button',name='Next',exact=True))
        expect(page.locator('.play-status')).to_contain_text('Challenge 2 of 6')
        hit(page.locator('#back'))
        page.evaluate("history.replaceState(null,'','/')")
        page.reload()
        expect(page.locator('#year-level')).to_have_value(str(year))
        page.evaluate('chooseEvidenceRound()')
        hit(page.locator('a[href="#mix"]'))
        expect(page.locator('.mix-topic')).to_have_text('Reading · Reading Evidence')
        expect(page.locator('#buddy-carrots')).to_have_text('1')
        assert not errors, errors
        print(f'{width}px: Year {year} evidence and answer selection, retries, reward and restored year passed')

if __name__=='__main__':
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None)
        try:
            for width in [320,390,1280]: exercise(browser,width)
            spelling_in_mix(browser,3,320,"igh")
            spelling_in_mix(browser,6,390,"ch","chorus")
            evidence_in_mix(browser,3,320,"Six bean shoots",
                            "On Friday, Maya counted six shoots above the soil.",
                            "She wrote the date on a yellow label.")
            evidence_in_mix(browser,4,390,"To stay away from the magpie",
                            "The magpie swooped each time she walked near the gate.",
                            "Priya usually stood by the front gate for the bus.")
            evidence_in_mix(browser,5,390,"The sunny tray lost more water during the trial.",
                            "After an hour, the sunny tray held less water than the shaded tray.",
                            "The class did not test whether the same result would happen in winter.")
            evidence_in_mix(browser,6,390,
                            "Most respondents wanted soup, but the poll may not represent the whole school.",
                            "The survey link was printed only on receipts for hot lunches.",
                            "The school has more than 300 students.")
            evidence_in_mix(browser,6,1280,
                            "Most respondents wanted soup, but the poll may not represent the whole school.",
                            "The survey link was printed only on receipts for hot lunches.",
                            "The school has more than 300 students.")
        finally: browser.close()

