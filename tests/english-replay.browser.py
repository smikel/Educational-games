"""Play 100 complete Year 4 Story Sleuth rounds through the real catalogue.

Run with Playwright installed: CHROMIUM_PATH=/path/to/chromium python tests/english-replay.browser.py
"""
import json
import os
from pathlib import Path
import runpy
import subprocess
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
serve = runpy.run_path(str(ROOT / 'tests/catalogue.mobile.py'))['serve']
bank = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', """
    import { storyPools } from './dist/english-year4.mjs';
    import { replayStoryPools } from './dist/english-sleuth-bank.mjs';
    console.log(JSON.stringify([...storyPools, ...replayStoryPools(4)].flat()));
"""], cwd=ROOT))


def play(browser):
    errors = []
    with browser.new_context(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True,
                             reduced_motion='reduce') as context:
        page = context.new_page()
        page.on('pageerror', lambda err: errors.append(str(err)))
        page.route('https://replay.test/**', serve)
        page.add_init_script('Math.random=()=>0')
        page.goto('https://replay.test/dist/index.html')
        page.locator('#year-level').select_option('4')
        page.get_by_role('link', name='Story Sleuth', exact=False).tap()
        seen = set()
        for portion in [1,49,50]:
            expect(page.locator('.sleuth-game')).to_have_accessible_name('Story Sleuth')
            keys = page.evaluate("""({bank,count})=>{
                const exact = (lines,question)=>JSON.stringify([lines,question]);
                const rows = new Map(bank.map(([lines,question,answer,,,clue])=>
                    [exact(lines,question), [answer,lines[clue]]]));
                const result=[];
                for(let i=0;i<count;i++){
                  for(let p=0;p<6;p++){
                    const lines=[...document.querySelectorAll('.english-line')].map(e=>e.textContent);
                    const question=document.querySelector('.english-question').textContent;
                    const problem=rows.get(exact(lines,question));
                    if(!problem) throw Error('No authored case matching the text on the screen.');
                    result.push(exact(lines.slice().sort(),question));
                    for(let step=0;step<2;step++){
                       const choice=[...document.querySelectorAll('.english-option')].find(b=>b.textContent===problem[step]);
                       if(!choice||choice.disabled) throw Error('Expected visible choice not found.');
                       choice.click();
                       const advance=document.querySelector('.sleuth-game .primary-btn');
                       if(!advance) throw Error('Correct answer failed to advance.');
                       advance.click();
                    }
                  }
                  if(!document.querySelector('.english-end')?.textContent.includes('10 of 10'))
                    throw Error('Not a full ten-check round.');
                  if(i<count-1) document.querySelector('.sleuth-game .primary-btn').click();
                }
                return result;
            }""", {'count':portion, 'bank':bank})
            for k in keys:
                assert k not in seen, k
                seen.add(k)
            if portion == 1:
                page.get_by_role('button',name='Play again').tap()
            if portion == 49:
                page.reload()
        assert len(seen) == 600
        assert page.evaluate('document.documentElement.scrollWidth') == 390
        assert not errors, errors
        print('Story Sleuth Year 4: 100 complete ten-check rounds; 600 unique passages including warmups; no repeated case across reload.')


if __name__ == '__main__':
    with sync_playwright() as api:
        browser = api.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None)
        play(browser)
        browser.close()
