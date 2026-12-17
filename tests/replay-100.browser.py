"""100 genuine Pattern Pop rounds through the UI, preserving local saves across reloads."""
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
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=Path(__file__).resolve().parents[1])) as server:
        thread=Thread(target=server.serve_forever,daemon=True)
        thread.start()
        try: yield f'http://127.0.0.1:{server.server_port}/dist/?year=4#pattern'
        finally: server.shutdown(); thread.join()

PLAY = """rounds=>{
  const out=[];
  const button=text=>[...document.querySelectorAll('#game button')].find(b=>b.textContent===text);
  const must=(ok,message)=>{if(!ok)throw Error(message)};
  const same=(a,b)=>Math.abs(a-b)<1e-8;
  for(let i=0;i<rounds;i++){
    if(button('Play again'))button('Play again').click();
    for(let n=0;n<10;n++){
      const root=document.getElementById('game');
      const prompt=root.querySelector('.game-intro').textContent;
      const s=[...root.querySelectorAll('.pattern-tile:not(.missing)')].map(x=>Number(x.textContent));
      must(s.length===5,'five visible terms');
      const gap=s.slice(1).map((v,j)=>v-s[j]);
      const d=gap.at(-1), step=d-gap.at(-2);
      let answer;
      if(s.slice(1).every((v,j)=>same(v,2*s[j])))answer=s.at(-1)*2;
      else if(s.slice(1).every((v,j)=>same(v,s[j]/2)))answer=s.at(-1)/2;
      else if(gap.every(x=>same(x,d)))answer=s.at(-1)+d;
      else if(same(gap[0],gap[2])&&same(gap[1],gap[3]))answer=s.at(-1)+gap[0];
      else if(gap.slice(1).every((x,j)=>same(x-gap[j],step)))answer=s.at(-1)+d+step;
      else throw Error('unexpected sequence '+s);
      const answers=[...root.querySelectorAll('.pattern-choice')].filter(b=>same(Number(b.textContent),answer));
      must(answers.length===1,'need one independent answer '+s);
      out.push(JSON.stringify([prompt,s]));
      if(n===0) button('Hint').click();
      answers[0].click();
      must(root.querySelector('.math-feedback').textContent.startsWith('Yes!'),'teacher feedback');
      const next=button(n===9?'Finish':'Next puzzle');must(next,'advance');next.click();
    }
    must(document.querySelector('#game .round-end').textContent.includes('all 10 number patterns'),'finished 10');
  }
  return out;
}"""

with serve() as url, sync_playwright() as playwright:
    browser=playwright.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
    context=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    page=context.new_page()
    errors=[]
    page.on('pageerror',lambda exc:errors.append(str(exc)))
    seen=set()
    for group in range(10):
        if group: page.reload()
        else: page.goto(url)
        try: page.locator('.pattern-track').wait_for(timeout=4000)
        except Exception: raise AssertionError((page.url,errors,page.locator('body').inner_text()[:300]))
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        result=page.evaluate(PLAY,10)
        assert len(result)==100 and len(set(result))==100
        assert not seen.intersection(result), seen.intersection(result)
        seen.update(result)
    assert len(seen)==1000 and not errors,errors
    print('Year 4 Pattern Pop: 100 completed rounds, 1,000 distinct on-screen questions, nine reloads, 390px browser.')
    browser.close()
