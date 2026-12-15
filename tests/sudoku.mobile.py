"""Play the browser entry on phone widths and desktop with actual controls."""
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect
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
    context=browser.new_context(viewport={'width':width,'height':820},has_touch=width<500,
                                is_mobile=width<500,reduced_motion='reduce')
    page=context.new_page()
    page.route('https://sudoku.test/**',serve)
    page.set_default_timeout(5000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.add_init_script('Math.random=()=>0;')
    page.goto('https://sudoku.test/?year=6')
    def hit(locator):
        if width<500: locator.tap()
        else: locator.click()
    def press(name):
        hit(page.get_by_role('button',name=name,exact=True))
    def grid_resize(n):
        expect(page.get_by_role('grid',name=f'{n} by {n} Sudoku board')).to_be_visible()
        expect(cells).to_have_count(n*n)
        assert page.evaluate('document.documentElement.scrollWidth')==width
        assert cells.first.bounding_box()['width']>=43
    assert page.locator('#home a[href="#mix"]').is_visible()
    assert page.locator('#home a[href="#sudoku"]').is_visible()
    assert not page.locator('#home a[href="#sudoku"] .catalogue-revision').count()
    hit(page.locator('a[href="#sudoku"]'))
    expect(page.get_by_role('heading',name='Sudoku',exact=True)).to_be_visible()
    expect(page.locator('#year-badge')).to_have_text('JUST FOR FUN')
    expect(page.locator('#buddy')).to_be_hidden()
    tracked = lambda: page.evaluate("""() => [
      'little-thinkers-progress-v1', 'little-thinkers-bunny-v1', 'little-thinkers-garden-games-v1'
    ].map(key => localStorage.getItem(key))""")
    before = tracked()
    cells=page.get_by_role('gridcell')
    grid_resize(4)
    assert 'Use 1 to 4 once' in page.locator('.sudoku-rules').inner_text()
    expect(cells.nth(0)).to_have_attribute('aria-readonly','true')
    hit(cells.nth(0))
    expect(page.get_by_role('button',name='Place 1',exact=True)).to_be_disabled()
    cells.nth(0).focus()
    page.keyboard.press('ArrowRight')
    expect(cells.nth(1)).to_be_focused()
    page.keyboard.press('2')
    expect(cells.nth(1).locator('.sudoku-alert')).to_have_text('!')
    expect(page.locator('.sudoku-status')).to_contain_text('repeats')
    press('Check')
    expect(page.locator('.sudoku-status')).to_contain_text('square marked !')
    cells.nth(1).focus()
    page.keyboard.press('Backspace')
    expect(cells.nth(1)).to_have_text('')
    press('Hint')
    expect(page.locator('.sudoku-status')).to_contain_text('Only')
    assert not page.locator('.sudoku-cell.sudoku-conflict').count()

    # Navigate via the real catalogue, reload, then keep a different entry on each board.
    hit(cells.nth(1))
    press('Place 3')
    expect(cells.nth(1)).to_have_text('3')
    hit(page.locator('#back'))
    hit(page.locator('#home a[href="#sudoku"]'))
    expect(cells.nth(1)).to_have_text('3')
    expect(cells.nth(1)).to_have_attribute('aria-selected','true')
    press('6 × 6 · Challenge')
    first_blank=next(i for i in range(36) if cells.nth(i).get_attribute('aria-readonly')!='true')
    hit(cells.nth(first_blank))
    press('Place '+ '234561561342345126612453423615156234'[first_blank])
    six_entry=cells.nth(first_blank).inner_text()
    page.reload()
    grid_resize(6)
    expect(cells.nth(first_blank)).to_have_text(six_entry)
    press('4 × 4 · Start here')
    expect(cells.nth(1)).to_have_text('3')
    press('6 × 6 · Challenge')
    expect(cells.nth(first_blank)).to_have_text(six_entry)
    press('4 × 4 · Start here')

    for size, expected in [(4,'2341413232141423'),(6,'234561561342345126612453423615156234')]:
        if size==6:
            press('6 × 6 · Challenge')
            grid_resize(6)
            assert '2 × 3 box' in page.locator('.sudoku-rules').inner_text()
        assert len(expected)==size*size
        for i,n in enumerate(expected):
            cell=cells.nth(i)
            if cell.get_attribute('aria-readonly')=='true':
                expect(cell).to_have_text(n)
                continue
            hit(cell)
            if width<500: press('Place '+n)
            else: page.keyboard.press(n)
        expect(page.get_by_role('heading',name='Sudoku solved!')).to_be_visible()
        assert tracked() == before
        assert page.evaluate('document.documentElement.scrollWidth')==width
    page.reload()
    grid_resize(6)
    expect(page.get_by_role('heading',name='Sudoku solved!')).to_be_visible()
    expect(page.get_by_role('button',name='Place 1')).to_be_disabled()
    assert tracked() == before
    press('New puzzle')
    expect(page.get_by_role('heading',name='Sudoku solved!')).to_have_count(0)
    press('4 × 4 · Start here')
    grid_resize(4)
    expect(page.get_by_role('heading',name='Sudoku solved!')).to_be_visible()
    assert tracked() == before
    hit(page.locator('#back'))
    expect(page.locator('#home a[href="#mix"]')).to_be_visible()
    assert not errors,errors
    context.close()
    print(f'{width}px: Sudoku 4 × 4 and 6 × 6, hints, conflicts, keyboard, scoring and catalogue passed.')

if __name__=='__main__':
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None)
        try:
            for width in [320,390,1280]: exercise(browser,width)
        finally:
            browser.close()

