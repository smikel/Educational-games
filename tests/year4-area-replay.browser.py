"""Play 100 complete Year 4 Area Lab rounds on a mobile-size browser."""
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
        try: yield f'http://127.0.0.1:{server.server_port}/?year=4#area-lab'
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
      const board=host.querySelector('.al-board');
      const click=text=>{const b=button(String(text));must(b&&!b.disabled,'available: '+text);b.click();};
      const ints=text=>Array.from(text.matchAll(/\d+/g),m=>Number(m[0]));
      const labeled=name=>board.querySelector('button[aria-label="'+name+'"]');
      const measures=grid=>{
        let a=0,p=0;
        grid.forEach((row,y)=>row.forEach((c,x)=>{
          if(c!=='filled')return;
          a++;
          for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])if(grid[y+dy]?.[x+dx]!=='filled')p++;
        }));
        return [a,p];
      };
      const pictures=[...board.querySelectorAll('.al-picture')].map(x=>x.getAttribute('aria-label'));
      const gridOf=text=>text.replace(/^[^;]*?\b(filled|blank)/,'$1').split('.')[0].split('; ').map(t=>t.split(', '));
      const aGrid=pictures[0]&&gridOf(pictures[0]), [area,perimeter]=aGrid?measures(aGrid):[];
      let signature=[prompt,pictures];
      if(prompt.startsWith('Walk')) {
        const [sx,sy]=ints(pictures[0].match(/Starting corner \([^)]+\)/)[0]);let x=sx,y=sy;
        const g=(x,y)=>aGrid[y]?.[x]==='filled';
        const next=[[1,0,'Right',(x,y)=>g(x,y)&&!g(x,y-1)],[0,1,'Down',(x,y)=>g(x-1,y)&&!g(x,y)],
          [-1,0,'Left',(x,y)=>g(x-1,y-1)&&!g(x-1,y)],[0,-1,'Up',(x,y)=>g(x,y-1)&&!g(x-1,y-1)]];
        for(let j=0;j<perimeter;j++){const [dx,dy,dir]=next.find(d=>d[3](x,y));labeled(dir).click();x+=dx;y+=dy;}
        click(i===0?perimeter:perimeter+' m');click(i===0?area:area+' m²');
      } else if(prompt.startsWith('Cover')) {
        const cells=[...board.querySelectorAll('.al-cell')], grid=[];
        for(const cell of cells){
          const [y,x]=ints(cell.getAttribute('aria-label')).map(n=>n-1);
          (grid[y]??=[])[x]=cell.classList.contains('al-path')?'blank':'filled';
          if(grid[y][x]==='filled')cell.click();
        }
        signature.push(grid);
        const [a,p]=measures(grid);
        click(a+' cm²');click(p+' cm');
      } else if(prompt.startsWith('Pave one')) {
        const [a,p]=ints(prompt);
        const mask=p===12?'###..###....':a===6?'###.###.....':'###.##......';
        [...board.querySelectorAll('.al-cell')].forEach((cell,j)=>{if(mask[j]==='#')cell.click()});
      } else if(prompt.startsWith('Two corners')) {
        const [w,h]=ints(pictures[0]);
        const groups=board.querySelectorAll('.y3-row[role=group]');
        [w*h-1,Math.round(2*(w+h)-4+2*Math.sqrt(2))].forEach((n,j)=>[...groups[j].querySelectorAll('button')].find(el=>+el.textContent===n).click());
      } else if(prompt.startsWith('Both gardens')) {
        const b=measures(gridOf(pictures[1]))[1];
        click(perimeter<b?'A':'B');click(Math.abs(perimeter-b));
      } else if(prompt.startsWith('How many square'))click(area+' m²');
      else if(prompt.startsWith('How many metres'))click(perimeter+' m');
      else if(prompt.startsWith('How many more'))click((aGrid.length*aGrid[0].length-area)+' m²');
      else if(prompt.startsWith('Leave one'))click((perimeter-1)+' m');
      else if(prompt.startsWith('How many joins'))click((2*area-perimeter/2)+' joins');
      else throw Error('Unknown prompt: '+prompt);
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
            page.locator('.al-board').wait_for()
            got=page.evaluate(PLAY,10)
            assert len(got)==len(set(got))==100
            assert not seen.intersection(got),seen.intersection(got)
            seen.update(got)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert len(seen)==1000 and not errors,errors
        print('Year 4 Area Lab: 100 completed rounds, 1,000 distinct questions, nine reloads, 390px browser.')
        browser.close()
