"""Play 100 complete Year 4 Elapsed Time rounds on a mobile-size browser."""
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
        try: yield f'http://127.0.0.1:{server.server_port}/dist/?year=4#clock'
        finally: server.shutdown(); thread.join()

PLAY = r"""n=>{
  const root=()=>document.querySelector('#game .y3-maths');
  const button=text=>[...root().querySelectorAll('button')].find(b=>b.textContent===text);
  const must=(ok,msg)=>{if(!ok)throw Error(msg)};
  const times=()=>[...root().querySelectorAll('.y4-time')].map(t=>t.textContent);
  const mins=label=>{const [h,m,p]=label.match(/(\d+):(\d+) (am|pm)/).slice(1);return (+h%12)*60+(+m)+(p==='pm'?720:0)};
  const dur=t=>[Math.floor(t/60)?Math.floor(t/60)+' h':'',t%60?t%60+' min':''].filter(Boolean).join(' ');
  const results=[];
  for(let r=0;r<n;r++) {
    const again=[...document.querySelectorAll('#game button')].find(b=>b.textContent==='Play again');
    if(again)again.click();
    for(let i=0;i<=10;i++){
      const prompt=root().querySelector('.y3-question').textContent;
      const t=times().map(mins);
      let signature, answer;
      if(prompt.startsWith('How long was')) {
        answer=dur(t[1]-t[0]); signature=['elapsed',...t];
      } else if(prompt.startsWith('How long is')) {
        const total=+prompt.match(/\d+/)[0];answer=dur(total);signature=['convert',total];
      } else if(prompt.startsWith('Lunch lasts')) {
        const length=+prompt.match(/\d+/)[0];signature=['advance',t[0],length];
        for(let left=length;left>0;) {
          const step=left>=15?15:left>=5?5:1;
          button('+'+step+' min').click();left-=step;
        }
        must(mins(times()[1])===t[0]+length,'finish time');
      } else if(prompt.startsWith('A bus trip')) {
        const length=+prompt.match(/\d+/)[0],at=t[0]-length;
        answer=(Math.floor(at/60)%12||12)+':'+String(at%60).padStart(2,'0')+(at<720?' am':' pm');
        signature=['reverse',t[0],length];
      } else throw Error('Unknown prompt: '+prompt);
      if(answer) {must(button(answer),'correct answer missing');button(answer).click();}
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
            page.locator('.y4-clocks').wait_for()
            got=page.evaluate(PLAY,10)
            assert len(got)==len(set(got))==100
            assert not seen.intersection(got),seen.intersection(got)
            seen.update(got)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert len(seen)==1000 and not errors,errors
        print('Year 4 Elapsed Time: 100 completed rounds, 1,000 distinct questions, nine reloads, 390px browser.')
        browser.close()
