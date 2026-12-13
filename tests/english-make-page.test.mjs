import test from 'node:test';
import assert from 'node:assert/strict';
import {pageBriefs,pageLimits,newPage,ready,changePage,reviewPage,revised,pageWords} from '../dist/english-page-briefs.mjs';
import {pageArt} from '../dist/english-page-art.mjs';
import {englishCoverage} from '../dist/english-coverage.mjs';
import {englishScopeGaps} from '../dist/english-curriculum-inventory.mjs';
import {gameYear} from '../dist/year-level.mjs';
import {finishBuddy,loadBuddy} from '../dist/buddy.mjs';

const words={idea:'unpublished clue',ending:'private plan',title:'Arrival',caption:'A feather by the gate',
  first:'A sound came from the gate.',second:'A bird had dropped a feather.'};

function fullPage() {
  const page=newPage(pageBriefs[0]);
  page.modelDone=true;
  Object.entries(words).forEach(([key,value])=>changePage(page,key,value));
  return page;
}

test('All three reader briefs have one editing model, a two-part plan and two distinct labelled illustrations',()=>{
  assert.deepEqual(pageBriefs.map(b=>b.id),['story','report','proposal']);
  const keys=['A scratch came from the garden gate.','We saw twice as many butterflies on Friday as on Monday.',
    'Put the seat off the path so walkers can pass.'];
  const art=new Set();
  for(const [i,b] of pageBriefs.entries()) {
    assert.equal(b.answer,keys[i]);
    assert.notEqual(b.answer,b.other);
    assert.ok(b.example && b.why && b.ask && b.tip && b.review);
    assert.equal(b.notes.length,2);
    assert.equal(b.prompts.length,2);
    assert.equal(b.pictures.length,2);
    for(const [j,[short,description]] of b.pictures.entries()) {
      const picture=pageArt(b,j);
      assert.ok(short && description);
      assert.match(picture,/^<svg /);
      assert.doesNotMatch(picture,/script|foreignObject|href=|<image|<iframe/i);
      art.add(picture);
    }
  }
  assert.equal(art.size,6);
  for(const index of [0,1]) {
    const diagram=pageArt(pageBriefs[1],index);
    assert.match(diagram,/>Mon<.*?>3<.*?>Fri<.*?>6</s);
  }
  assert.match(pageArt(pageBriefs[1],1),/width="90".*width="180"/s);
});

test('Planning needs two notes. The writing itself is not automatically marked',()=>{
  const page=fullPage();
  assert.equal(ready(page,'write'),true);
  assert.equal(ready(page,'edit'),false);
  page.modelDone=false;
  assert.equal(reviewPage(page),false);
  for(const key of Object.keys(pageLimits)) {
    const p=fullPage();
    assert.ok(changePage(p,key,'   '));
    assert.equal(ready(p,'plan'), !['idea','ending'].includes(key));
    assert.equal(ready(p,'write'),false);
    assert.equal(reviewPage(p),false);
    assert.equal(pageWords(p),null);
    assert.ok(changePage(p,key,'a'.repeat(pageLimits[key])));
    assert.equal(ready(p,'write'),true);
    assert.equal(changePage(p,key,'a'.repeat(pageLimits[key]+1)),false);
    assert.equal(p.text[key].length,pageLimits[key]);
  }
  const p=fullPage();
  for(const k of ['__proto__','toString','bad field']) assert.equal(changePage(p,k,'change'),false);
  for(const value of [2,'0',null,undefined,-1]) assert.equal(changePage(p,'picture',value),false);
});

test('A first draft survives every edit and every changed field clears the previous checks',()=>{
  const p=fullPage();
  assert.ok(reviewPage(p));
  const original=p.original;
  assert.equal(revised(p),false);
  for(const key of ['picture',...Object.keys(pageLimits)]) {
    p.review=[true,true];
    assert.ok(ready(p,'edit'));
    assert.ok(changePage(p,key,key==='picture'?1:'revision: '+key));
    assert.deepEqual(p.review,[false,false]);
    assert.ok(revised(p));
    assert.equal(pageWords(p),null);
    assert.ok(reviewPage(p));
    assert.equal(p.original,original);
    assert.deepEqual(p.original,{picture:0,...words});
  }
  assert.equal(revised(fullPage()),false);
  assert.ok(Object.isFrozen(p.original));
});

test('The plain text copy includes only approved visible content and the chosen illustration description',()=>{
  const p=fullPage();
  reviewPage(p);
  changePage(p,'first','  One <em>tap</em> & a rustle.  ');
  changePage(p,'picture',1);
  p.review=[true,false];
  assert.equal(pageWords(p),null);
  p.review=[true,true];
  assert.equal(pageWords(p),[
    'Arrival','[Picture: '+p.brief.pictures[1][1]+']','A feather by the gate',
    'One <em>tap</em> & a rustle.','A bird had dropped a feather.'
  ].join('\n\n')+'\n');
  assert.deepEqual(newPage(p.brief).text,{idea:'',ending:'',picture:0,title:'',caption:'',first:'',second:''});
});

test('A reader copy earns a completion star, never a perfect-round judgement; Year 6 writing remains partial',()=>{
  const reward=finishBuddy(loadBuddy(null),'stitch',{game:'stitch',activity:'writing'});
  assert.equal(reward.state.stars,1);
  assert.equal(reward.unlocked,'');
  assert.equal(gameYear('stitch',6),6);
  const row=englishCoverage[6].find(r=>r.evidence.includes('AC9E6LY06'));
  assert.equal(row.status,'partial');
  assert.deepEqual(row.games,['press','stitch']);
  assert.match(row.practice,/Make a page/);
  assert.match(englishScopeGaps[6].find(([code])=>code==='AC9E6LY06')[1],/longer.*reader/);
});
