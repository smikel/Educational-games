"""Play 100 complete Year 4 Solid Lab rounds on a mobile-size browser."""
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
import os

@contextmanager
def serve():
    class Quiet(SimpleHTTPRequestHandler):
        def log_message(self,*_): pass
    root=Path(__file__).resolve().parents[1]
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root)) as server:
        thread=Thread(target=server.serve_forever,daemon=True)
        thread.start()
        try: yield f'http://127.0.0.1:{server.server_port}/?year=4#solid-lab'
        finally: server.shutdown(); thread.join()

PLAY = r"""n=>{
  const root=()=>document.querySelector('#game .y3-maths');
  const button=text=>[...root().querySelectorAll('button')].find(b=>b.textContent===String(text));
  const must=(ok,msg)=>{if(!ok)throw Error(msg)};
  const click=text=>{const b=button(text);must(b&&!b.disabled,'available: '+text);b.click();};
  const results=[];
  for(let r=0;r<n;r++) {
    if(button('Play again'))click('Play again');
    for(let i=0;i<=10;i++) {
      const host=root(), prompt=host.querySelector('.y3-question').textContent;
      const board=host.querySelector('.sl-board');
      const initial=Array.from(board.querySelectorAll('.sl-view'),v=>v.getAttribute('aria-label'));
      let key=[prompt,...initial].join('|');
      if(board.querySelector('.sl-stack')) {
        const plan=initial[0].match(/back to front: (.+)\.$/)[1].split('; ').map(row=>row.split(', ').map(Number));
        const stacks=[...board.querySelectorAll('.sl-stack button')];
        for(const [index,h] of plan.flat().entries())for(let t=0;t<h;t++)stacks[index].click();
        click(plan.flat().reduce((a,b)=>a+b,0));
      } else if(board.querySelector('.sl-stepper')) {
        const h=Number(prompt.match(/Build (\d+)/)[1]);
        const [w,d]=board.querySelector('.sl-caption').textContent.match(/\d+/g).map(Number);
        key+='|'+w+'×'+d;
        for(let step=1;step<h;step++)board.querySelector('[aria-label="Add layer"]').click();
        click(h*w*d);
      } else if(prompt.startsWith('Build a toy house')) {
        const ridge=initial[0].includes('ridge');
        click(ridge?'Triangular prism':'Square pyramid');
        click(ridge?'Ridge':'Point');
      } else {
        const [back,front]=initial[0].match(/back to front: (.+)\.$/)[1].split('; ').map(row=>row.split(', ').map(Number));
        const sum=xs=>xs.reduce((a,b)=>a+b,0);
        const plan=back.concat(front);
        const coords=[];
        for(const [y,row] of [back,front].entries())for(const [x,height] of row.entries())
          for(let z=1;z<=height;z++)coords.push([x,y,z]);
        const ref=[
          [/whole sculpture/,coords.length],
          [/visible directly from above/,new Set(coords.map(([x,y])=>x+','+y)).size],
          [/visible directly from the front/,new Set(coords.map(([x,,z])=>x+','+z)).size],
          [/in the second layer/,coords.filter(c=>c[2]===2).length],
          [/^How many cubes are in the third layer/,coords.filter(c=>c[2]===3).length],
          [/hidden when/,coords.length-new Set(coords.map(([x,y])=>x+','+y)).size],
          [/difference between the two rows/,Math.abs(sum(back)-sum(front))],
          [/make all six stacks/,plan.reduce((a,b)=>a+3-b,0)],
          [/will remain/,coords.filter(c=>c[2]<3).length],
        ];
        const match=ref.find(([pattern])=>pattern.test(prompt));
        must(match,'unknown prompt: '+prompt);
        const alternate=prompt.includes('front')?'Front':prompt.includes('above')?'Top':'Layers';
        click(alternate);
        must(board.querySelector('.sl-view').getAttribute('aria-label').startsWith(alternate),'accessible changed view');
        click(match[1]);
      }
      must(document.documentElement.scrollWidth<=innerWidth,'no horizontal scrolling');
      if(i)results.push(key);
      click('Check');
      must(root().querySelector('.y3-feedback').textContent.startsWith('Yes!'),'wrong answer: '+prompt);
      click(i===0?'Start challenges':i===10?'Finish':'Next');
    }
    must(root().textContent.includes('All 10 challenges solved!'),'completed 10 scored');
  }
  return results;
}"""

if __name__=='__main__':
    with serve() as url, sync_playwright() as playwright:
        browser=playwright.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
        context=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,reduced_motion='reduce')
        page=context.new_page()
        errors=[]
        page.on('pageerror',lambda exc:errors.append(str(exc)))
        seen=set()
        for block in range(10):
            if block: page.reload()
            else: page.goto(url)
            page.locator('.sl-board').wait_for()
            got=page.evaluate(PLAY,10)
            assert len(got)==len(set(got))==100
            assert not seen.intersection(got),seen.intersection(got)
            seen.update(got)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert len(seen)==1000 and not errors,errors
        assert len({item.split('|')[0] for item in seen}) >= 12
        assert page.locator('#buddy-stars').inner_text()=='100'
        assert page.locator('#buddy').get_attribute('data-outfit')=="solid-lab"
        print('Year 4 Solid Lab: 100 completed rounds, 1,000 distinct questions, nine reloads, 390px browser.')
        browser.close()
