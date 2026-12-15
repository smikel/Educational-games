import test from 'node:test';
import assert from 'node:assert/strict';
import {dialogueRound,dialogueSession,initialEdit,checkDialogue,captionDraft,reportChanges} from '../dist/english-dialogue-studio-rounds.mjs';
import {mountDialogueStudio} from '../dist/english-dialogue-studio.mjs';
import {englishCoverage} from '../dist/english-coverage.mjs';
import {englishScopeGaps} from '../dist/english-curriculum-inventory.mjs';
import {gameYear} from '../dist/year-level.mjs';

// Independent complete captions, not rendered from the exercise fields.
const expected = {
  'Treasure hunt':['I’m ready to start.','Don’t forget the map.'],
  'Pet show':['She’s grooming a pony.','We’re brushing the dog.'],
  'Music practice':['They’re learning a tune.','He’s playing a drum.'],
  'Tinkling bell':['The cat’s bell rang.','The cats’ bell rang.'],
  'Soup time':['The dog’s bowl was full.','The dogs’ bowl was full.'],
  'A high home':['The bird’s nest was in a gum tree.','The birds’ nest was in a gum tree.'],
  'Warm shelter':['The hens’ house kept out the rain.','The hen’s house kept out the rain.'],
  'Open gate':['The goats’ gate swung open.','The goat’s gate swung open.'],
  'Tree hollow':['The owls’ hollow was deep.','The owl’s hollow was deep.'],
  'Practice run':['Nina said, ‘I will sing on stage tomorrow.’','Nina said that she would sing on stage the next day.'],
  'A surprise':['Kai said, ‘I will bring a present tomorrow.’','Kai said that he would bring a present the next day.'],
  'Star club':['Ella said, ‘I will pack a telescope tomorrow.’','Ella said that she would pack a telescope the next day.'],
  'Bike shop':['Ari asked, ‘Is my bike ready?’','Ari asked if his bike was ready.'],
  'Market day':['Tia asked, ‘Is my stall ready?’','Tia asked if her stall was ready.'],
  'Game day':['Ben asked, ‘Is my uniform ready?’','Ben asked if his uniform was ready.'],
  'Paper boat':['‘My boat is afloat now,’ said Ivy.','Ivy said that her boat was afloat then.'],
  'Art class':['‘My painting is dry now,’ said Noah.','Noah said that his painting was dry then.'],
  'Lunch break':['‘My lunch is cold now,’ said Mei.','Mei said that her lunch was cold then.'],
  'Harbour trip':['At the end of the wooden jetty, we spotted one net.','At the end of the wooden jetty, we spotted Bo and Lulu’s net.'],
  'Band night':['Behind the tall school curtain, I found one drum.','Behind the tall school curtain, I found Tom and Ali’s drum.'],
  'Autumn fair':['Near the busiest stall at the fair, we admired one kite.','Near the busiest stall at the fair, we admired Rae and Ned’s kite.'],
  'Race finish':['Beyond the last bend in the track, I saw two bikes.','Beyond the last bend in the track, I saw Kim’s and Max’s bikes.'],
  'Watercolour class':['On the long table by the window, we found two brushes.','On the long table by the window, we found May’s and Sol’s brushes.'],
  'Music club':['After the final song of the concert, we collected two flutes.','After the final song of the concert, we collected Ira’s and Lou’s flutes.'],
  'Camping gear':['Under the back seat of the van, we found two tents.','Under the back seat of the van, we found Nell and Jay’s tents.'],
  'Garden club':['Beside the garden shed at school, I counted two spades.','Beside the garden shed at school, I counted Ash and Fran’s spades.'],
  'Book sale':['Inside the box by the library door, we saw two books.','Inside the box by the library door, we saw Sid and Eve’s books.'],
  'Kite field':['We’re ready to fly.','Don’t step on the string.'],
  'Puppet stage':['I’m hiding behind the curtain.','She’s holding the puppet.'],
  'Rain puddle':['The duck’s pond was full after the rain.','The ducks’ pond was full after the rain.'],
  'Lilypad hop':['The frog’s ledge was slippery.','The frogs’ ledge was slippery.'],
  'Sunny ledge':['The lambs’ blanket was warm.','The lamb’s blanket was warm.'],
  'Feather trail':['The emus’ track crossed the sand.','The emu’s track crossed the sand.'],
  'Craft club':['Mila said, ‘I will build a kite tomorrow.’','Mila said that she would build a kite the next day.'],
  'Library visit':['Leo said, ‘I will return a book tomorrow.’','Leo said that he would return a book the next day.'],
  'Practice match':['Oli asked, ‘Is my helmet ready?’','Oli asked if his helmet was ready.'],
  'Library desk':['Lena asked, ‘Is my book ready?’','Lena asked if her book was ready.'],
  'Lantern walk':['‘My lantern is bright now,’ said Mina.','Mina said that her lantern was bright then.'],
  'Model show':['‘My bridge is safe now,’ said Tariq.','Tariq said that his bridge was safe then.'],
  'Creek walk':['Below the stepping stones at the crossing, we spotted one boot.','Below the stepping stones at the crossing, we spotted Pip and Sam’s boot.'],
  'School concert':['Just before the final song of the evening, we heard one trumpet.','Just before the final song of the evening, we heard Liv and Cam’s trumpet.'],
  'Drawing desk':['On the wide shelf beside the easels, we found two pencils.','On the wide shelf beside the easels, we found Jo’s and Kit’s pencils.'],
  'School race':['At the finish line beyond the flags, I saw two shoes.','At the finish line beyond the flags, I saw Meg’s and Dan’s shoes.'],
  'Craft fair':['Behind the paper screen in the hall, we saw two masks.','Behind the paper screen in the hall, we saw Tess and Ari’s masks.'],
  'Cake stall':['Beside the largest bowl in the kitchen, I found two plates.','Beside the largest bowl in the kitchen, I found Bea and Rob’s plates.']

};

const levels = [3,4,5];
function* draws(year) {
  let seed=185;
  const rng=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32;
  for (const random of [()=>0,()=>.999999,...Array(100).fill(rng)]) yield dialogueRound(year,random);
}
function bank(year) {
  const rows = new Map();
  for (const deck of draws(year)) for (const q of deck) rows.set(q.title,q);
  assert.equal(rows.size,15);
  return [...rows.values()];
}
function* edits([f,...remaining]) {
  if (!f) { yield []; return; }
  for (const value of f.options) for (const rest of edits(remaining)) yield [value,...rest];
}
const answer=s=>s.fields.map(f=>f.key);

test('Dialogue Studio has four native levels without changing the Year 6 Comma Press link',()=>{
  assert.equal(typeof mountDialogueStudio,'function');
  for (const bad of [0,2,7,4.5,'3',null,undefined,NaN]) assert.throws(()=>dialogueRound(bad),RangeError);
  const codes={3:['AC9E3LA11'],4:['AC9E4LA07','AC9E4LA12'],5:['AC9E5LA09'],6:['AC9E6LA01']};
  for (const year of [...levels,6]) {
    assert.equal(gameYear('dialogue-studio',year),year);
    const rows=englishCoverage[year].filter(r=>r.games.includes('dialogue-studio'));
    assert.deepEqual(rows.map(r=>r.evidence[0]),codes[year]);
    for (const row of rows) {
      assert.equal(row.status,'playable');
      assert.ok(englishScopeGaps[year].some(([code,text])=>code===row.evidence[0] && text.length>65));
    }
  }
  assert.deepEqual(englishCoverage[6].find(r=>r.evidence[0]==='AC9E6LA09').games,['press']);
});

test('Four different scenes include coaching and three shuffled skills, with fresh fields',()=>{
  for (const year of levels) {
    const order=new Set();
    for (const deck of draws(year)) {
      assert.deepEqual(deck.map(q=>q.practice),[true,false,false,false]);
      assert.equal(deck[0].group,0);
      assert.equal(new Set(deck.map(q=>q.title)).size,4);
      const checked=deck.slice(1).map(q=>q.group);
      order.add(checked.join(':'));
      assert.deepEqual(checked.sort(),[0,1,2]);
      for (const q of deck) {
        assert.equal(q.year,year);
        assert.equal(q.steps.length,2);
        for (const s of q.steps) {
          const start=initialEdit(s);
          assert.notEqual(initialEdit(s),start);
          assert.equal(checkDialogue(s,start).ready,false);
          for (const f of s.fields) {
            assert.equal(new Set(f.options).size,f.options.length);
            assert.ok(f.options.includes(f.key) && f.hint.length>14);
          }
        }
      }
    }
    assert.equal(order.size,6);
  }
});

test('Every option combination: exactly one complete solution for each of 90 captions',()=>{
  let checked=0;
  for (const year of levels) for (const q of bank(year)) {
    for (const [i,s] of q.steps.entries()) {
      const correct=expected[q.title][i];
      const solutions=[];
      for (const values of edits(s.fields)) {
        checked++;
        const draft=captionDraft(s,values);
        const result=checkDialogue(s,values);
        assert.equal(result.correct,draft===correct,draft);
        if (result.correct) {
          assert.equal(result.note,s.rule);
          solutions.push(values);
        } else if (result.ready) {
          assert.equal(result.miss,values.findIndex((v,j)=>v!==s.fields[j].key));
          assert.equal(result.note,s.fields[result.miss].hint);
        }
      }
      assert.deepEqual(solutions,[answer(s)]);
      const sparse=answer(s);
      delete sparse[0];
      for (const bad of [null,{},[],sparse,answer(s).slice(1),[...answer(s),'?'],['?',...answer(s).slice(1)]]) {
        assert.equal(checkDialogue(s,bad).ready,false);
        assert.equal(checkDialogue(s,bad).correct,false);
      }
    }
  }
  assert.ok(checked>800);
});

test('Year 3: each contraction omits one letter; shifting singular and plural possession preserves the rest',()=>{
  for (const q of bank(3)) {
    for (const s of q.steps) {
      const result=captionDraft(s,answer(s));
      if (s.kind==='contract') {
        const restored=result.replace('’',answer(s)[0]);
        assert.equal(restored,s.bubble.replace(' ',''));
      } else {
        assert.equal(result.replace('’',''),captionDraft(s,initialEdit(s)));
        assert.ok(result.includes(s.bubble.startsWith('One')?'’s ':'s’ '));
      }
    }
    if (q.group) assert.equal(expected[q.title][0].replace('’',''),expected[q.title][1].replace('’',''));
  }
});

test('Year 4: exact speech stays inside single marks and becomes a past-tense report',()=>{
  for (const q of bank(4)) {
    const [a,b]=q.steps;
    const quote=captionDraft(a,answer(a)).match(/‘([^’]+)’/)[1].replace(/,$/,'.');
    assert.equal(quote,a.bubble);
    assert.equal(a.bubble,b.bubble);
    const report=captionDraft(b,answer(b));
    assert.doesNotMatch(report,/[‘’?]/);
    assert.match(report,/\b(would|was)\b/);
    assert.ok(report.endsWith('.'));
  }
});

test('Year 5: opening phrase is retained; one shared set and separate objects need different apostrophes',()=>{
  for (const q of bank(5)) {
    const [a,b]=q.steps;
    assert.equal(a.opening,b.opening);
    for (const s of q.steps) assert.ok(captionDraft(s,answer(s)).startsWith(s.opening+', '+s.action));
    const count=captionDraft(b,answer(b)).split('’s').length-1;
    assert.equal(count,q.group===1?2:1);
    if (q.group===2) assert.match(b.bubble,/share both/);
  }
});


test('Each level has fifteen scenes and draws eleven distinct titles with one practice and balanced checks',()=>{
  for(const year of levels){
    const sequences=new Set();
    let seed=729;
    const random=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32;
    for(const rng of [()=>0,()=>.99999,...Array(24).fill(random)]){
      const deck=dialogueSession(year,rng);
      assert.equal(deck.length,11);
      assert.ok(deck[0].practice&&deck.slice(1).every(q=>!q.practice));
      assert.equal(new Set(deck.map(q=>q.title)).size,11);
      assert.deepEqual([0,1,2].map(i=>deck.slice(1).filter(q=>q.group===i).length).sort(),[3,3,4]);
      for(const q of deck) for(const [i,step] of q.steps.entries()){
        assert.equal(captionDraft(step,answer(step)),expected[q.title][i]);
      }
      sequences.add(deck.map(q=>q.title).sort().join(':'));
    }
    assert.ok(sequences.size>12);
  }
  assert.throws(()=>dialogueSession(7,()=>0),RangeError);
  assert.throws(()=>dialogueSession(4,()=>0,11),RangeError);
});

test('Narration review names the real substitutions without applying them to the original speech',()=>{
  for(const q of bank(4)){
    const [speech,narration]=q.steps;
    assert.deepEqual(reportChanges(speech),[]);
    const rewritten=captionDraft(narration,answer(narration));
    for(const [old,substitute] of reportChanges(narration)){
      assert.ok(speech.bubble.toLowerCase().includes(old.toLowerCase()));
      assert.ok(rewritten.includes(substitute));
      assert.notEqual(old,substitute);
    }
  }
});


// Independent answer key: number, timing, permission and certainty should
// survive the change in wording. The two columns are conversational/formal.
const audienceAnswers = {
  'Microphone loan':['Can we borrow a mic for Thursday’s rehearsal?','Could we borrow one microphone for Thursday’s rehearsal, please?'],
  'Seed tray':['Can we move the bean tray to the greenhouse on Friday?','Could you confirm whether we may move the bean tray to the greenhouse on Friday?'],
  'Library atlas':['Can I bring the atlas back on Monday instead of Friday?','May I return the atlas on Monday rather than Friday?'],
  'Science fair stools':['Can we get two stools for Saturday’s science fair?','Could you provide two stools for Saturday’s science fair?'],
  'Drum music':['Can you send me the drum part before Wednesday?','Would you please send one copy of the drum part before Wednesday?'],
  'Model pick-up':['Pick up the model at our usual door at 3:15.','Please collect the reptile model at the east entrance at 3:15 pm.'],
  'Weather display':['Our display’s in room 5 on Tuesday, not room 2.','On Tuesday, the weather display will be in room 5 instead of room 2.'],
  'Battery box':['Bring the blue kit to our bench by ten.','Please bring the blue battery box to the electronics bench by 10 am.'],
  'Fence gate':['Use the fence gate this Saturday.','For this Saturday’s event, please enter via Gate C.'],
  'Badge rack':['The badges are on rack 4 in the hall, not 3.','Year 6 badges are in the hall on rack 4, not rack 3.'],
  'Rain plan':['If it’s still raining at two, we might take the picnic inside.','At 2 pm the picnic may move indoors if rain continues. The location is not confirmed.'],
  'Bee survey':['We spotted 12 bees in our ten-minute count.','We recorded 12 bees in one ten-minute survey of the school garden.'],
  'Robot result':['Our mini-robot came second!','Our mini-robot placed second in the challenge.'],
  'Friday sessions':['They’ve cancelled the first Friday session. The later one’s still on.','Friday’s first session is cancelled. The later session will run as planned.'],
  'Club invitation':['Come by at three on Wednesday if you can! Everyone in the club is welcome.','All club members are invited to attend at 3 pm on Wednesday. Attendance is optional.']
};

test('Year 6: 15 audience pairs preserve their briefs and check wording and reason independently',()=>{
  let combinations=0;
  for (const scene of bank(6)) {
    const [one,two]=scene.steps;
    assert.equal(one.bubble,two.bubble);
    assert.notEqual(one.speaker,two.speaker);
    assert.notEqual(one.publicDraft,two.publicDraft);
    for (const step of scene.steps) {
      assert.equal(step.kind,'audience');
      const key=audienceAnswers[scene.title][Number(step.publicDraft)];
      const otherAudience=audienceAnswers[scene.title][Number(!step.publicDraft)];
      const selected=answer(step);
      assert.equal(captionDraft(step,selected),key);
      assert.equal(checkDialogue(step,[key]).ready,false);
      assert.equal(checkDialogue(step,initialEdit(step)).ready,false);
      for (const values of edits(step.fields)) {
        combinations++;
        const graded=checkDialogue(step,values);
        assert.equal(graded.correct,values[0]===key && values[1]===step.rule);
        if (values[0]===otherAudience) assert.match(graded.note,/That version suits/);
        if (!audienceAnswers[scene.title].includes(values[0])) assert.match(graded.note,/Keep the facts in the brief/);
      }
    }
  }
  assert.equal(combinations,270);
});

test('Year 6: one coached scene, ten distinct checks and both possible audience orders',()=>{
  const orders = new Set();
  const titles = new Set();
  let seed=759;
  const pick=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32;
  for (const rng of [()=>0,()=>.99999,...Array(30).fill(pick)]) {
    const deck=dialogueSession(6,rng);
    assert.equal(deck.length,11);
    assert.deepEqual(deck.map(q=>q.practice),[true,...Array(10).fill(false)]);
    assert.equal(deck[0].steps[0].publicDraft,false);
    assert.equal(new Set(deck.map(q=>q.title)).size,11);
    assert.deepEqual([0,1,2].map(i=>deck.slice(1).filter(q=>q.group===i).length).sort(),[3,3,4]);
    deck.slice(1).forEach(q=>{orders.add(q.steps[0].publicDraft); titles.add(q.title);});
  }
  assert.equal(orders.size,2);
  assert.equal(titles.size,15);
});
