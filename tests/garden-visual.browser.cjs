/* Exercise the real Garden entry, both sizes of the illustration, and the
   original hide/restore interaction. Optional screenshots use actual renders. */
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');
const root = path.resolve(process.env.GARDEN_SITE || path.join(__dirname, '..'));
const photo = process.env.GARDEN_EVIDENCE;
const phase = process.argv[2] || 'after';
const mime = {'.html':'text/html','.css':'text/css','.svg':'image/svg+xml','.mjs':'text/javascript'};
const rewardIds = ['flowers','veggies','pond','wings','lantern','tree','mushrooms','ladybug','windmill','birdhouse','picnic','observatory','rainbow','dragon'];
(async () => {
  const browser = await chromium.launch({ executablePath:process.env.CHROMIUM_PATH,
    args:['--no-sandbox'] });
  try {
    for (const [width, touch] of [[1180,false],[390,true],[320,true]]) {
      const context = await browser.newContext({ viewport:{width,height:860}, hasTouch:touch,
        isMobile:touch, reducedMotion:'reduce',deviceScaleFactor:1 });
      try {
        const page = await context.newPage(), errors = [];
        page.on('pageerror',e=>errors.push(e.message));
        await page.route('http://garden.test/**', async route => {
          const name = new URL(route.request().url()).pathname.slice(1) || 'index.html';
          const file = path.resolve(root,name);
          if (file !== root+'/index.html' && !file.startsWith(root+'/dist/')) return route.abort();
          await route.fulfill({path:file,contentType:mime[path.extname(file)]});
        });
        await page.goto('http://garden.test/');
        const open = page.getByRole('link',{name:'Bunny’s Garden',exact:true});
        await (touch?open.tap():open.click());
        const scene=page.locator('.garden-scene');
        await scene.waitFor();
        assert.equal(await page.locator('.garden-progress').innerText(),'0 of 14 decorations earned');
        for (const id of rewardIds) assert.equal(await page.locator('[data-plot="'+id+'"]').isVisible(),false);
        if (photo && width===390) await page.locator('.garden').screenshot({path:path.join(photo,phase+'-starter-390.png')});
        await page.evaluate(() => {
          localStorage.setItem('little-thinkers-bunny-v1',JSON.stringify({carrots:18,stars:100,closet:[],outfit:'plain'}));
          localStorage.setItem('little-thinkers-garden-games-v1',JSON.stringify(['pattern','match','maths']));
        });
        await page.reload();
        await scene.waitFor();
        assert.equal(await page.locator('.garden-progress').innerText(),'14 of 14 decorations earned');
        for (const id of rewardIds) assert.equal(await page.locator('[data-plot="'+id+'"]').isVisible(),true);
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
        const buttons=page.locator('button.garden-item');
        assert.equal(await buttons.count(),14);
        assert(await buttons.evaluateAll(nodes=>nodes.every(node=>node.offsetHeight>=44&&node.offsetWidth>=44)));
        if (phase!=='before') {
          const art=await scene.boundingBox();
          assert(art.width<=width&&art.height>=160);
          assert.equal(await page.locator('.garden-icon svg').count(),14);
        }
        if (photo && width!==320) await page.locator('.garden').screenshot({path:path.join(photo,phase+'-full-'+width+'.png')});
        const potted=page.getByRole('button',{name:'Flower pot In the garden'});
        if (touch) await potted.tap();
        else { await potted.focus(); await page.keyboard.press('Space'); }
        assert.equal(await page.locator('[data-plot="flowers"]').isVisible(),false);
        await page.reload();
        await scene.waitFor();
        assert.equal(await page.locator('[data-plot="flowers"]').isVisible(),false);
        const shelved=page.getByRole('button',{name:'Flower pot On the shelf'});
        if (touch) await shelved.tap();
        else {await shelved.focus(); await page.keyboard.press('Enter');}
        assert.equal(await page.locator('[data-plot="flowers"]').isVisible(),true);
        assert.deepEqual(errors,[]);
        console.log(width+'px '+(touch?'touch':'keyboard')+': starter/full art, visible button focus targets, intact rewards and decoration save');
      } finally { await context.close(); }
    }
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
