import test from 'node:test';
import assert from 'node:assert/strict';
import { makeSentenceRound, checkSentence, matchingLetters } from '../dist/english-sentences-rounds.mjs';
import { mountSentences } from '../dist/english-sentences.mjs';
import { gameYear } from '../dist/year-level.mjs';
import { englishCoverage } from '../dist/english-coverage.mjs';

function* samples(year) {
  let seed = 4314;
  const draw = ()=> (seed = (Math.imul(seed,1664525)+1013904223)>>>0) / 2**32;
  for (const rng of [()=>0,()=>.999999,...Array(100).fill(draw)]) yield makeSentenceRound(year,rng);
}
const original = q=>q.switches.map(s=>s.start);
const target = q=>q.switches.map(s=>s.target);
const settings = q=>q.switches.reduce((rows,s)=>rows.flatMap(values=>s.choices.map(v=>[...values,v])),[[]]);

test('Sentence Workshop: one example and three distinct checks per year, every switch combination usable',()=>{
  assert.equal(typeof mountSentences,'function');
  for (const y of [1,7,null,4.1,'3']) assert.throws(()=>makeSentenceRound(y),RangeError);
  for (const year of [3,4,5,6]) {
    const topics = new Set();
    for (const deck of samples(year)) {
      assert.equal(new Set(deck.map(q=>q.topic)).size,4);
      assert.deepEqual(deck.map(q=>q.practice),[true,false,false,false]);
      assert.equal(new Set(deck.slice(1).map(q=>q.kind)).size,3);
      for (const q of deck) {
        assert.ok(q.brief && q.why && q.year===year);
        assert.equal(checkSentence(q,original(q)).correct,false);
        assert.ok(q.switches.filter(s=>s.start!==s.target).length>=2);
        for (const s of q.switches) {
          assert.ok(s.hint && s.label);
          assert.deepEqual([...new Set(s.choices)],s.choices);
          assert.ok(s.choices.includes(s.start) && s.choices.includes(s.target));
        }
        for (const input of [null,[],[...target(q),'extra'],q.switches.map(()=>false)]) {
          assert.equal(checkSentence(q,input).correct,false);
        }
        const variants = new Set();
        let solutions = 0;
        for (const input of settings(q)) {
          const line = q.line(input);
          assert.match(line,/^[A-Z].*\.$/);
          assert.doesNotMatch(line,/undefined|None|Neither|Stop\b| {2}| ,|,,|\.\./);
          variants.add(line);
          const result = checkSentence(q,Object.freeze(input));
          assert.ok(result.note);
          if (result.correct) solutions++;
          else assert.notEqual(q.switches[result.index].target,input[result.index]);
        }
        assert.equal(solutions,1);
        assert.equal(variants.size,settings(q).length);
        topics.add(q.topic);
      }
    }
    assert.equal(topics.size,year===3 ? 12 : 9);
  }
});

test('Years 3 and 4: the requested number, timeline, coordination, dependent trigger and detail change the sentence',()=>{
  const pairs = new Set(), times = new Set(), frames = new Set(), tails = new Set();
  for (const deck of samples(3)) for (const q of deck) {
    const line = q.line(target(q));
    if (q.kind==='pair') {
      assert.match(q.line(original(q)),/\. [A-Z]/);
      assert.match(line,/, (and|but|so) [a-z]/);
      pairs.add(target(q)[0]);
    } else if (q.kind==='time') {
      assert.match(line,/^(Yesterday .+|Tomorrow .+ will .+)\.$/);
      times.add(target(q)[0]);
    } else {
      assert.match(line,/^(Three pupils walk|Two dogs chase|One hen lays|One child reads) /);
    }
  }
  assert.deepEqual(pairs,new Set(['and','but','so']));
  assert.deepEqual(times,new Set(['Tomorrow','Yesterday']));
  for (const deck of samples(4)) for (const q of deck) {
    const [join,verb,detail] = target(q);
    assert.equal(join,({time:'When',reason:'Because',condition:'If'})[q.kind]);
    const line = q.line(target(q));
    assert.ok(line.startsWith(join+' ') && line.includes(', ') && line.endsWith(detail+'.'));
    assert.equal(verb.startsWith('will '),q.kind==='condition');
    frames.add(q.kind);
    tails.add(q.brief.split(' ').at(-1));
  }
  assert.deepEqual(frames,new Set(['time','reason','condition']));
  assert.deepEqual(tails,new Set(['how.','when.','where.']));
});

test('Year 5: the two qualifiers are both necessary and flipping the lead preserves the nouns',()=>{
  const positions = new Set(), orders = new Set();
  for (const deck of samples(5)) for (const q of deck) {
    const [front,back,lead] = target(q);
    const flip = [front,back,q.switches[2].choices.find(x=>x!==lead)];
    assert.equal(matchingLetters(q,original(q)).length,3);
    assert.equal(matchingLetters(q,[front,'None']).length,2);
    assert.equal(matchingLetters(q,['None',back]).length,2);
    assert.deepEqual(matchingLetters(q,target(q)),[q.letter]);
    for (const input of [target(q),flip]) {
      const line = q.line(input);
      assert.ok(line.includes(front+' '+q.noun+' '+back));
      assert.equal(line.includes(', '),input[2]!=='Action');
    }
    assert.equal(checkSentence(q,flip).correct,false);
    positions.add(q.letter);
    orders.add(lead);
  }
  assert.deepEqual(positions,new Set(['A','B','C']));
  assert.deepEqual(orders,new Set(['Action','Time','Reason','Condition']));
});

test('Year 6: the relative clause attaches to the intended referent without changing the main action',()=>{
  const seen = new Set();
  for (const deck of samples(6)) for (const q of deck) {
    const [noun,verb,time] = target(q);
    const line = q.line(target(q));
    assert.ok(line.toLowerCase().includes(noun.toLowerCase()+', '+q.aside));
    const strip = line.replace(', '+q.aside+',', '').replace(', '+q.aside+'.','.');
    assert.equal(strip,q.line(['Neither',verb,time]));
    assert.ok(verb.startsWith(({earlier:'had ',ongoing:'was ',future:'will '})[q.kind]));
    seen.add(q.switches[0].choices.indexOf(noun));
  }
  assert.deepEqual(seen,new Set([1,2]));
});

test('Sentence Workshop only gets same-year credit for the actual sentence skills, not original writing',()=>{
  const expected = {3:['LA06','LA08'],4:['LA06','LA08','LA09'],5:['LA05','LA06'],6:['LA05','LA06']};
  for (const year of [3,4,5,6]) {
    const rows = englishCoverage[year].filter(r=>r.games.includes('sentences'));
    assert.equal(gameYear('sentences',year),year);
    assert.deepEqual(rows.map(r=>r.evidence[0]),expected[year].map(c=>'AC9E'+year+c));
    for (const row of rows) assert.equal(row.status,'playable');
    assert.equal(rows.filter(r=>r.games.includes('clause')).length,[4,5].includes(year)?1:0);
  }
});
