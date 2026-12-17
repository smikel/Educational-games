"""Play 100 complete Year 4 Data Lab rounds on a mobile-size browser."""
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
        try: yield f'http://127.0.0.1:{server.server_port}/dist/?year=4#data-lab'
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
      const labels=[...host.querySelectorAll('.y3-label')].map(el=>el.textContent);
      const table=[...host.querySelectorAll('.dl-totals > span')].map(el=>el.textContent.trim().split(' '));
      const chart=()=>host.querySelector('.dl-chart').getAttribute('aria-label');
      const click=text=>{const b=button(text);must(b&&!b.disabled,'available: '+text);b.click();};
      const labelled=name=>[...host.querySelectorAll('button[aria-label]')].find(b=>b.getAttribute('aria-label').startsWith(name));
      let signature;
      if(prompt.includes('record each card')) {
        const entries=[...host.querySelectorAll('.dl-cards button span')].map(el=>el.textContent);
        const counts={};
        for(const name of entries){
          counts[name]=(counts[name]||0)+1;
          labelled('Record '+name+',').click();
        }
        click(Object.keys(counts).reduce((a,b)=>counts[a]>counts[b]?a:b));
        signature=['tally',entries];
      } else if(prompt.startsWith('Build')) {
        const votes=labels.find(label=>label.startsWith('Tallest pile:'));
        const key=votes?Math.max(...table.map(pair=>Number(pair[1])))/Number(votes.match(/\d+/)[0]):
          Number(labels.find(label=>label.startsWith('One ')).split(' ').at(-1));
        if(votes)click(String(key));
        for(const [name,total] of table)for(let n=0;n<Number(total)/key;n++)labelled('Add '+name).click();
        signature=[prompt,table,key];
      } else if(prompt.startsWith('Pick a graph')) {
        click('Columns');click('Column graph');
        click(table.find(([,total])=>Number(total)%2===1)[0]);
        signature=['publish',table];
      } else if(prompt.startsWith('Two classes')) {
        const series=chart().split('. ').slice(1).map(group=>[...group.matchAll(/\d+ (\d+)/g)].map(match=>+match[1]));
        const peaked=series.findIndex(values=>new Set(values).size>1);
        click(['A','B'][peaked]);click(String(series[peaked][2]));
        signature=['compare',[...series].sort()];
      } else throw Error('Unknown prompt: '+prompt);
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
            page.locator('.dl-board').wait_for()
            got=page.evaluate(PLAY,10)
            assert len(got)==len(set(got))==100
            assert not seen.intersection(got),seen.intersection(got)
            seen.update(got)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert len(seen)==1000 and not errors,errors
        print('Year 4 Data Lab: 100 completed rounds, 1,000 distinct questions, nine reloads, 390px browser.')
        browser.close()
