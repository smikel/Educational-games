"""Play 100 complete Year 4 Fraction Trail rounds on a mobile-size browser."""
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
        try: yield f'http://127.0.0.1:{server.server_port}/dist/?year=4#fractions'
        finally: server.shutdown(); thread.join()

PLAY = r"""n=>{
  const root=()=>document.querySelector('#game .y3-maths');
  const button=text=>[...root().querySelectorAll('button')].find(b=>b.textContent===text);
  const must=(ok,msg)=>{if(!ok)throw Error(msg)};
  const value=text=>{
    const [part,whole]=text.trim().split(' ').reverse();
    return (parseInt(whole)||0)+(part.includes('/')?part.split('/').map(Number).reduce((a,b)=>a/b):Number(part));
  };
  const results=[];
  for(let r=0;r<n;r++) {
    const again=[...document.querySelectorAll('#game button')].find(b=>b.textContent==='Play again');
    if(again)again.click();
    for(let i=0;i<=10;i++){
      const host=root(), prompt=host.querySelector('.y3-question').textContent;
      const lanes=[...host.querySelectorAll('.y4-line .y3-label')].map(el=>el.textContent);
      const trail=[...host.querySelectorAll('.y3-trail')].map(el=>el.getAttribute('aria-label'));
      let signature, answer, hops=0;
      const answerFor=n=>[...host.querySelectorAll('.y3-board button')].find(b=>Math.abs(value(b.textContent)-n)<1e-8)?.textContent;
      if(prompt.startsWith('Match')) {
        const [,numerator,denominator]=lanes[0].match(/(\d+)\/(\d+)/);
        const spaces=+trail[1].match(/in (\d+) equal/)[1];
        hops=(+numerator)*spaces/(+denominator);
        signature=['match',numerator,denominator,spaces];
      } else if(prompt.startsWith('Which fraction equals')) {
        const [f]=prompt.match(/\d+\/\d+/);
        answer=answerFor(value(f));signature=['equivalent',f];
      } else if(prompt.startsWith('Write')) {
        const [f]=prompt.match(/\d+\/\d+/);
        answer=answerFor(value(f));signature=['decimal',f];
      } else if(prompt.startsWith('Where is Bunny')) {
        const steps=+trail[0].match(/hopped (\d+) space/)[1];
        const splits=+trail[0].match(/in (\d+) equal/)[1];
        answer=answerFor(2*steps/splits);signature=['read',steps,splits];
      } else if(prompt.startsWith('Hop to')) {
        const [f]=prompt.match(/\d+ \d+\/\d+/);
        const splits=+trail[0].match(/in (\d+) equal/)[1];
        hops=Math.round(value(f)*splits/2);signature=['hop',f];
      } else if(prompt.startsWith('Which distance')) {
        const pair=lanes.map(s=>s.split(': ')[1]);
        const d=value(pair[0])-value(pair[1]);
        answer=Math.abs(d)<1e-8?'Equal':d>0?'Left':'Right';
        signature=['compare',...pair.sort()];
      } else if(prompt.startsWith('What is')) {
        const pair=prompt.match(/\d+\/\d+/g);
        answer=answerFor(pair.reduce((sum,f)=>sum+value(f),0));
        signature=['sum',...pair.sort()];
      } else throw Error('Unknown prompt: '+prompt);
      if(answer)button(answer).click();
      for(let n=0;n<hops;n++)button('Hop →').click();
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
            page.locator('.y4-line').first.wait_for()
            got=page.evaluate(PLAY,10)
            assert len(got)==len(set(got))==100
            assert not seen.intersection(got),seen.intersection(got)
            seen.update(got)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert len(seen)==1000 and not errors,errors
        print('Year 4 Fraction Trail: 100 completed rounds, 1,000 distinct questions, nine reloads, 390px browser.')
        browser.close()
