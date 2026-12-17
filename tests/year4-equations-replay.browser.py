"""Play 100 complete Year 4 Missing Number rounds on a mobile-size browser."""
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
        try: yield f'http://127.0.0.1:{server.server_port}/dist/?year=4#maths'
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
      const host=root();
      const sides=[...host.querySelectorAll('.eb-pan')].map(el=>el.textContent.trim());
      const unknown=sides.find(s=>s.includes('?'));
      const known=sides.find(s=>!s.includes('?'));
      const [a,op,b]=known.split(' ').map((v,i)=>i===1?v:Number(v));
      const target={'+':a+b,'−':a-b,'×':a*b,'÷':a/b}[op];
      const start=Number(host.querySelector('.eb-report').textContent.match(/\d+/)[0]);
      const [left,,right]=unknown.split(' ');
      const f=Number(left==='?'?right:left);
      const missing={'+':target-f,'−':left==='?'?target+f:f-target,
        '×':target/f,'÷':target*f}[op];
      if(op==='+'||op==='−') {
        for(let n=0;n<Math.abs(missing-start);n++)button(missing>start?'+1':'−1').click();
      } else button(missing>start?'Double':'Halve').click();
      for(const digit of String(target))button(digit).click();
      const signature=[...sides];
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
            page.locator('.eb-board').wait_for()
            got=page.evaluate(PLAY,10)
            assert len(got)==len(set(got))==100
            assert not seen.intersection(got),seen.intersection(got)
            seen.update(got)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert len(seen)==1000 and not errors,errors
        print('Year 4 Missing Number: 100 completed rounds, 1,000 distinct questions, nine reloads, 390px browser.')
        browser.close()
