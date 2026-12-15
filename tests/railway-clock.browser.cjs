const assert = require('node:assert/strict');
const path = require('node:path');
const {chromium} = require('playwright');

const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html','.css':'text/css','.svg':'image/svg+xml','.mjs':'text/javascript'};
const warmup=['1','30'];
// With random fixed at zero these are the worked times, independently checked.
const answers=[['1','45'],['+5 min','+5 min'],['3','10'],['3','07'],['+5 min','+1 min','+1 min']];
const slug='http://railway.test';

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
  try {
    for(const [width,touch] of [[1180,false],[320,true],[390,true]]){
      const context=await browser.newContext({viewport:{width,height:width===320?650:850},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
      try {
        const page=await context.newPage(), errors=[];
        page.on('pageerror',e=>errors.push(e.message));
        page.on('requestfailed',r=>errors.push(r.url()+': '+r.failure()?.errorText));
        await page.route(slug+'/**',async route=>{
          const relative=new URL(route.request().url()).pathname.slice(1);
          const file=path.resolve(root,!relative?'index.html':relative.endsWith('/')?relative+'index.html':relative);
          if(file!==root+'/index.html'&&!file.startsWith(root+'/dist/'))return route.abort();
          await route.fulfill({path:file,contentType:mime[path.extname(file)]});
        });
        await page.addInitScript(()=>{Math.random=()=>0;});
        await page.goto(slug+(width===390?'/dist/':'/'));
        const catalogue=page.locator('#home a[href="#clock"]');
        await catalogue.scrollIntoViewIfNeeded();
        await page.waitForFunction(()=>document.querySelector('#home a[href="#clock"] img')?.naturalWidth>0);
        const hit=async locator=>{
          if(touch)await locator.tap();
          else{await locator.focus();await page.keyboard.press('Enter');}
        };
        const game=page.locator('#game');
        const btn=name=>game.getByRole('button',{name,exact:true});
        const press=name=>hit(btn(name));
        const feedback=game.locator('.y3-feedback');
        const status=game.locator('.play-status');
        const assertFit=async()=>{
          assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'horizontal page overflow');
          assert(await game.locator('button:visible').evaluateAll(buttons=>buttons.every(b=>b.getBoundingClientRect().width>=44&&b.getBoundingClientRect().height>=44)),'button smaller than 44 CSS px');
        };
        const correct=async(next)=>{
          assert(await btn('Check').isEnabled());
          await press('Check');
          assert.match(await feedback.innerText(),/^Yes!/);
          await press(next);
        };
        await page.locator('#year-level').selectOption('3');
        await hit(catalogue);
        const face=game.getByRole('img',{name:'Short hand between 1 and 2. Long hand on 6.',exact:true});
        await face.waitFor();
        assert.equal(await face.locator('.clock-hour-hand').getAttribute('transform'),'rotate(45 100 100)');
        assert.equal(await face.locator('.clock-minute-hand').getAttribute('transform'),'rotate(180 100 100)');
        assert.equal(await face.locator('svg text').count(),12);
        assert.equal(await face.locator('svg g').first().locator('path').count(),60);
        await assertFit();
        for(const choice of warmup)await press(choice);
        await correct('Start challenges');
        assert.equal(await status.innerText(),'Challenge 1 of 10');
        await press('2');
        await press('45');
        await press('Check');
        assert.match(await feedback.innerText(),/Minutes right!/);
        assert(await btn('Check').isDisabled());
        // Swapping platforms must not lose the current answer selection.
        await press('How long?');
        await press('30 seconds');
        await press('+1 min');
        await press('+10 sec');
        await press('+5 sec');
        await press('Longer');
        await press('Check');
        assert.match(await feedback.innerText(),/closer estimate/);
        await press('1 minute');
        await correct('Start challenges');
        assert.equal(await status.innerText(),'Challenge 1 of 10');
        await assertFit();
        await press('Clock hands');
        assert.equal(await game.locator('.y3-digital').innerText(),'2:45');
        for(let index=0;index<10;index++){
          assert.equal(await status.innerText(),'Challenge '+(index+1)+' of 10');
          for(const answer of (index===0?['1']:answers[index%5]))await press(answer);
          await correct(index===9?'Finish':'Next');
        }
        const result=game.locator('.round-end');
        assert.match(await result.innerText(),/All 10 challenges solved! 9 without hints or retries/);
        assert.equal(await page.locator('#buddy-stars').innerText(),'1');

        await hit(page.locator('#back'));
        for(const [year,activity] of [[4,'Elapsed time'],[5,'12- and 24-hour time'],[6,'Timetables']]){
          await page.locator('#year-level').selectOption(String(year));
          await hit(catalogue);
          assert.equal(await game.locator('.cd-modes [aria-pressed="true"]').innerText(),activity);
          await assertFit();
          if(year===6){
            const a=game.getByRole('button',{name:'Bus A, leaves 09:00, arrives 09:25',exact:true});
            const b=game.getByRole('button',{name:'Bus B, leaves 09:20, arrives 09:45',exact:true});
            await hit(a);
            await press('Check');
            assert.match(await feedback.innerText(),/Leaves column/);
            await hit(b);
            await correct('Start challenges');
            assert.equal(await status.innerText(),'Challenge 1 of 10');
          }
          await press('Clock hands');
          await face.waitFor();
          await assertFit();
          await hit(page.locator('#back'));
        }
        assert.deepEqual(errors,[]);
        console.log(width+'px: '+(touch?'touch':'keyboard')+', full 10-puzzle clock round, elapsed/timetable retry, exact face and year modes');
      } finally{await context.close();}
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
