const assert=require('node:assert/strict');
const {chromium}=require('playwright');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
  try {
    for (const viewport of [{width:360,height:740},{width:1200,height:800}]) {
      const page=await browser.newPage({viewport,hasTouch:viewport.width<400});
      const errors=[];
      page.on('pageerror',error=>errors.push(String(error)));
      await page.addInitScript(()=>{
        Object.defineProperty(window,'speechSynthesis',{value:{
          speak(voice){window.beeWord=voice.text},
          cancel(){window.beeAudioCancelled=true}
        }});
      });
      await page.goto(process.env.GAME_URL||'http://127.0.0.1:8000/');
      const initial=await page.evaluate(()=>({...localStorage}));
      await page.getByRole('link',{name:/Spelling Bee/}).click();
      await page.getByRole('heading',{name:'Spelling Bee',exact:true}).waitFor();
      assert.equal(await page.locator('#buddy').isVisible(),false);
      assert.match(await page.locator('#year-badge').textContent(), /JUST FOR FUN/);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),true);
      await page.getByRole('button',{name:'Show first letter'}).click();
      assert.match(await page.locator('#bee-hint').textContent(),/Starts with [A-Z]/);
      await page.getByRole('button',{name:'Hear word'}).click();
      const word=await page.evaluate(()=>window.beeWord);
      assert.match(word,/^[a-z]+$/);
      const input=page.getByRole('textbox',{name:'Your spelling'});
      await input.fill('x');
      await input.press('Enter');
      assert.match(await page.getByRole('status').filter({hasText:'Not quite'}).textContent(),/Try again/);
      await input.fill(word.toUpperCase());
      await page.getByRole('button',{name:'Check'}).click();
      assert.match(await page.getByRole('status').filter({hasText:'You got it!'}).textContent(),new RegExp(word));
      await page.getByRole('button',{name:'Next word'}).click();
      for (let i=0;i<4;i++) {
        await page.getByRole('button',{name:'Show word'}).click();
        await page.getByRole('button',{name:i===3?'Finish round':'Next word'}).click();
      }
      await page.getByText('Round complete',{exact:true}).waitFor();
      await page.getByRole('button',{name:'Play again'}).click();
      await page.getByText('Word 1 of 5',{exact:true}).waitFor();
      await page.getByRole('button',{name:'Hear word'}).click();
      await page.getByRole('link',{name:'Back to games'}).click();
      await page.getByRole('link',{name:/Spelling Bee/}).waitFor();
      assert.equal(await page.evaluate(()=>window.beeAudioCancelled),true);
      const saved=await page.evaluate(()=>({...localStorage}));
      const key='little-thinkers-seen-v1:spelling-bee:words';
      const signatures=JSON.parse(saved[key]);
      assert.equal(signatures.length,10);
      assert.ok(signatures.every(value=>/^[0-9a-z]+\.[0-9a-z]+$/.test(value)));
      delete saved[key];
      assert.deepEqual(saved,initial);
      assert.deepEqual(errors,[]);
      console.log('Spelling Bee passed at '+viewport.width+'px');
      await page.close();
    }
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
