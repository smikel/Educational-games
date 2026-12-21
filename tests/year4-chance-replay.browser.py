"""Play 100 complete Year 4 Chance Lab rounds on a mobile-size browser."""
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
        try: yield f'http://127.0.0.1:{server.server_port}/?year=4#chance'
        finally: server.shutdown(); thread.join()

PLAY = r"""n=>{
  const root=()=>document.querySelector('#game .y3-maths');
  const button=text=>[...root().querySelectorAll('button')].find(b=>b.textContent===text);
  const must=(ok,msg)=>{if(!ok)throw Error(msg)};
  const results=[];
  for(let r=0;r<n;r++) {
    const again=[...document.querySelectorAll('#game button')].find(b=>b.textContent==='Play again');
    if(again)again.click();
    for(let i=0;i<=10;i++) {
      const host=root(), prompt=host.querySelector('.y3-question').textContent;
      const board=host.querySelector('.chance-board');
      const click=text=>{const b=button(String(text));must(b&&!b.disabled,'available: '+text);b.click();};
      const rows=[...board.querySelectorAll('.chance-reading')].map(el=>el.textContent);
      const ints=text=>Array.from(text.matchAll(/\d+/g),m=>Number(m[0]));
      const wheel=board.querySelector('.chance-wheel')?.getAttribute('aria-label')||'';
      let signature=[prompt,rows,wheel];
      if(prompt.startsWith('Tap from least')) {
        const ranked=['★ Star','♥ Heart','● Dot'].sort((x,y)=>wheel.split(x.slice(2)).length-wheel.split(y.slice(2)).length);
        ranked.forEach(click);
      } else if(prompt.startsWith('Will the chance')) {
        const replace=!!button('Put it back');
        signature.push(replace);
        click(replace?'Put it back':'Keep it out');
        click(replace?'No change':rows[0].endsWith('a star.')?'Less likely':'More likely');
      } else if(prompt.startsWith('Run two batches')) {
        click('Spin 6 times');click('Spin 6 again');
        const [a,b]=[...board.querySelectorAll('.chance-log span')].map(el=>ints(el.textContent)[0]);
        click(a===b?'Same count':a>b?'First':'Second');
      } else if(prompt.startsWith('After eight spins')) {
        click('Spin 8 times');click('No change');
      } else if(prompt.startsWith('After the change')) {
        const [a,b]=ints(rows[0]),[x,y]=ints(rows[1]),sign=rows[1].startsWith('Add')?1:-1;
        const dir=sign*(b*x-a*y);
        click(dir===0?'No change':dir>0?'More likely':'Less likely');
      } else {
        const [a,b]=rows.map(el=>ints(el)[1]);
        if(prompt.startsWith('How far')) click(Math.abs(a-b));
        else if(a===b)click('Equal');
        else click((prompt.startsWith('Which bag')?'Bag ':'Run ')+(a>b?'1':'2'));
      }
      if(i>0)results.push(JSON.stringify(signature));
      must(!button('Check').disabled,'check unlocks');
      button('Check').click();
      must(root().querySelector('.y3-feedback').textContent.startsWith('Yes!'),'wrong answer: '+prompt);
      button(i===0?'Start challenges':i===10?'Finish':'Next').click();
    }
    must(root().textContent.includes('All 10 challenges solved!'),'completed 10 scored');
  }
  return results;
}"""

if __name__=='__main__':
    with serve() as url, sync_playwright() as playwright:
        browser=playwright.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
        context=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
        page=context.new_page()
        errors=[]
        page.on('pageerror',lambda exc:errors.append(str(exc)))
        seen=set()
        for block in range(10):
            if block: page.reload()
            else: page.goto(url)
            page.locator('.chance-board').wait_for()
            got=page.evaluate(PLAY,10)
            assert len(got)==len(set(got))==100
            assert not seen.intersection(got),seen.intersection(got)
            seen.update(got)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert len(seen)==1000 and not errors,errors
        print('Year 4 Chance Lab: 100 completed rounds, 1,000 distinct questions, nine reloads, 390px browser.')
        browser.close()
