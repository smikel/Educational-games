const assert = require('node:assert/strict');
const path = require('node:path');
const {chromium} = require('playwright');

const phase = process.argv[2] || 'after';
const root = path.resolve(process.env.BERRY_SITE || path.join(__dirname,'..'));
const evidence = process.env.BERRY_EVIDENCE;
const mime = {'.html':'text/html','.css':'text/css','.svg':'image/svg+xml','.mjs':'text/javascript'};

(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
  try {
    for (const [width,touch] of [[1180,false],[390,true],[320,true]]) {
      const ctx = await browser.newContext({viewport:{width,height:844},hasTouch:touch,isMobile:touch,
        reducedMotion:'reduce',deviceScaleFactor:1});
      try {
        const page=await ctx.newPage(), errors=[];
        page.on('pageerror',e=>errors.push(e.message));
        await page.route('http://berry.test/**',async route=>{
          const name=new URL(route.request().url()).pathname.slice(1)||'index.html';
          const file=path.resolve(root,name);
          if(file!==root+'/index.html'&&!file.startsWith(root+'/dist/'))return route.abort();
          await route.fulfill({path:file,contentType:mime[path.extname(file)]});
        });
        await page.addInitScript(()=>{Math.random=()=>0;});
        const hit = async locator => {
          if (touch) await locator.tap();
          else { await locator.focus(); await page.keyboard.press('Enter'); }
        };
        const button = (name,exact=true) => page.locator('#game').getByRole('button',{name,exact});
        const press = (name,exact=true) => hit(button(name,exact));
        await page.goto('http://berry.test/');
        await page.locator('#year-level').selectOption('3');
        await hit(page.locator('#home a[href="#skills"]'));
        await hit(page.locator('#game a[href="#berries"]').first());
        await page.locator('.berry-board').waitFor();
        const hud=page.locator('.berry-stage');
        const stageHeight=(await hud.boundingBox()).height;
        await press('Add row');
        await press('Add row');
        await press('Add row');
        if (phase!=='before') {
          assert.equal(await hud.locator('[data-berry-row]').count(),3);
          const quantities=await hud.locator('[data-berry-row]').evaluateAll(rows=>rows.map(r=>r.querySelectorAll('[data-berry]').length));
          assert.deepEqual(quantities,[2,2,2]);
          assert.equal((await hud.boundingBox()).height,stageHeight);
          await press('Remove row');
          assert.equal(await hud.locator('[data-berry]').count(),4);
          await press('Add row');
          assert.equal(await hud.locator('[data-berry]').count(),6);
        }
        if(evidence&&width!==320)await page.locator('.berry-board').screenshot({path:path.join(evidence,phase+'-rows-'+width+'.png')});
        await press('6');
        await press('Check');
        await press('Start challenges');
        await press('Add row');
        await press('Add row');
        await press('Add row');
        await press('9');
        await press('Check');
        await press('Next');
        const baskets=page.locator('.berry-basket');
        assert.equal(await baskets.count(),3);
        await press('Basket 1',false);
        await press('One each');
        if (phase!=='before') {
          const byBasket=()=>baskets.evaluateAll(nodes=>nodes.map(n=>n.querySelectorAll('[data-berry]').length));
          assert.deepEqual(await byBasket(),[2,1,1]);
          await press('Undo');
          assert.deepEqual(await byBasket(),[1,0,0]);
          await press('One each');
          assert.deepEqual(await byBasket(),[2,1,1]);
          assert(await baskets.evaluateAll(nodes=>nodes.every(n=>n.offsetWidth>=44&&n.offsetHeight>=44)));
        }
        if(evidence&&width!==320)await page.locator('.berry-board').screenshot({path:path.join(evidence,phase+'-baskets-'+width+'.png')});
        await press('Basket 2',false);
        await press('Basket 3',false);
        assert.match(await page.locator('.berry-status').innerText(),/^0 still to share$/);
        await press('2');
        await press('Check');
        assert.match(await page.locator('.y3-feedback').innerText(),/Yes!/);
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
        assert.deepEqual(errors,[]);
        console.log(width+'px '+(touch?'touch':'keyboard')+' checked and scored planting/sharing, accurate undo and quantities');
      } finally {await ctx.close();}
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
