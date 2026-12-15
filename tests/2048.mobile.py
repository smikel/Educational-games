"""Verify 2048 at the real catalogue entry with Chromium."""
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect
import os

ROOT=Path(__file__).resolve().parents[1]
MIME={'.html':'text/html','.mjs':'application/javascript','.css':'text/css','.svg':'image/svg+xml'}
def serve(route):
    name=urlparse(route.request.url).path.lstrip('/') or 'index.html'
    file=(ROOT/name).resolve()
    if (file.parent!=ROOT/'dist' and file!=ROOT/'index.html') or not file.is_file():
        return route.abort()
    route.fulfill(path=file,content_type=MIME[file.suffix])

def exercise(browser,width):
    context=browser.new_context(viewport={'width':width,'height':820},has_touch=width<500,
                                is_mobile=width<500,reduced_motion='reduce')
    page=context.new_page()
    page.route('https://tiles.test/**',serve)
    page.set_default_timeout(5000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.add_init_script('''Math.random=()=>0;
      if (!sessionStorage.seeded) {
        localStorage.setItem('little-thinkers-2048-v1',JSON.stringify({
          mode:3,boards:{3:{cells:[32,32,0,0,0,0,0,0,0],score:0,steps:0},
            4:{cells:[2,2,2,2,0,0,0,0,0,0,0,0,0,0,0,0],score:0,steps:0}}
        }));
        sessionStorage.seeded='yes';
      }''')
    page.goto('https://tiles.test/?year=4')
    def hit(element):
        if width<500: element.tap()
        else: element.click()
    def press(name):
        hit(page.get_by_role('button',name=name,exact=True))
    def reset_to(mode,values,award=False):
        page.evaluate('([mode,cells,goalAwarded]) => localStorage.setItem("little-thinkers-2048-v1", JSON.stringify({mode,boards:{[mode]:{cells,score:0,steps:0,goalAwarded}}}))',
                      [mode,values,award])
        page.reload()
        expect(grid).to_be_visible()
    def check_width(n):
        expect(page.locator('.tile-value')).to_have_count(n*n)
        assert page.evaluate('document.documentElement.scrollWidth')==width
        assert page.locator('.tile-value').first.bounding_box()['width']>=48
    def tiles():
        return page.locator('.tile-value').all_text_contents()

    expect(page.locator('#home a[href="#mix"]')).to_be_visible()
    expect(page.locator('#home a[href="#sudoku"]')).to_be_visible()
    expect(page.locator('#home a[href="#2048"]')).to_be_visible()
    hit(page.locator('#home a[href="#2048"]'))
    expect(page.get_by_role('heading',name='2048',exact=True)).to_be_visible()
    expect(page.locator('#year-badge')).to_have_text('JUST FOR FUN')
    expect(page.locator('#buddy')).to_be_hidden()
    tracked = lambda: page.evaluate("""() => [
      'little-thinkers-progress-v1', 'little-thinkers-bunny-v1', 'little-thinkers-garden-games-v1'
    ].map(key => localStorage.getItem(key))""")
    before = tracked()
    grid=page.locator('.tiles-board')
    expect(grid).to_have_attribute('data-size','3')
    check_width(3)
    expect(page.locator('.tiles-target')).to_have_text('Goal 64')
    expect(page.locator('.tiles-score')).to_have_text('Score 0')
    initial=tiles()
    press('Slide up')
    assert tiles()==initial
    expect(page.locator('.tiles-status')).to_contain_text('No tiles moved')
    if width<500:
        grid.focus()
        cdp=context.new_cdp_session(page)
        rect=grid.bounding_box()
        px=int(rect['x']+rect['width']*.75)
        py=int(rect['y']+rect['height']*.45)
        cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':px,'y':py}]})
        cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':px-85,'y':py+1}]})
        cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
        restored=grid
    else:
        press('Slide left')
        restored=page.get_by_role('button',name='Slide left',exact=True)
    expect(page.get_by_role('heading',name='You made 64!',exact=True)).to_be_visible()
    expect(page.locator('.tiles-score')).to_have_text('Score 64')
    assert tracked() == before
    assert tiles()[:3]==['64','2','']
    # CDP injects the swipe; a keyboard activation checks its exact restored focus
    # without mixing CDP and Playwright synthesised touch in consecutive calls.
    if width<500:
        page.get_by_role('button',name='Undo',exact=True).press('Enter')
    else:
        press('Undo')
    expect(restored).to_be_focused()
    assert tiles()==initial
    expect(page.locator('.tiles-score')).to_have_text('Score 0')
    expect(page.get_by_role('button',name='Undo',exact=True)).to_be_disabled()
    press('Slide left')
    assert tiles()[:3]==['64','2','']
    assert tracked() == before
    press('4 × 4 · Classic')
    check_width(4)
    expect(page.locator('.tiles-target')).to_have_text('Goal 2048')
    expect(page.get_by_role('button',name='Undo',exact=True)).to_have_count(0)
    page.keyboard.press('ArrowLeft')
    assert tiles()[:4]==['4','4','2','']
    expect(page.locator('.tiles-score')).to_have_text('Score 8')
    press('3 × 3 · Beginner')
    assert tiles()[:3]==['64','2','']
    page.reload()
    expect(grid).to_be_visible()
    assert tiles()[:3]==['64','2','']
    press('New game')
    expect(page.locator('.tiles-warning')).to_be_visible()
    press('Keep playing')
    assert tiles()[:3]==['64','2','']
    press('New game')
    press('Start over')
    expect(page.locator('.tiles-score')).to_have_text('Score 0')
    assert tiles()[:3]==['2','2','']
    reset_to(4,[1024,1024]+[0]*14)
    grid.focus()
    page.keyboard.press('ArrowLeft')
    expect(page.get_by_role('heading',name='You made 2048!',exact=True)).to_be_visible()
    assert tracked() == before
    press('Keep playing')
    press('Slide down')
    assert '2048' in tiles()
    assert tracked() == before
    reset_to(3,[2,4,8,0,16,32,64,128,256],True)
    press('Slide left')
    expect(page.get_by_role('heading',name='No moves left',exact=True)).to_be_visible()
    expect(page.get_by_role('button',name='Slide up',exact=True)).to_be_disabled()
    press('Undo')
    expect(page.get_by_role('heading',name='No moves left',exact=True)).to_have_count(0)
    expect(page.get_by_role('button',name='Slide up',exact=True)).to_be_enabled()
    hit(page.locator('#back'))
    expect(page.locator('#home a[href="#mix"]')).to_be_visible()
    assert not errors,errors
    print(f'{width}px: 3 × 3, 4 × 4, win/continue, loss, undo focus, local save and restart passed.')
    context.close()

if __name__=='__main__':
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None)
        try:
            for width in [320,390,1280]: exercise(browser,width)
        finally:
            browser.close()

