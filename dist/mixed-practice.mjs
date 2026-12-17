import { createQuestionHistory, practiceRoundSize, questionIdentity } from './practice-round.mjs';
import { gameTitles } from './game-titles.mjs';
import { availableYears, gameYear } from './year-level.mjs';
import { mountJourney, fractionBoard, makeFractionRound, makeClockRound, clockBoard } from './year3-maths.mjs';
import { makeFractionRound4, renderFraction4, makeClockRound4, renderClock4, makeMapRound, renderMap4 } from './year4-maths.mjs';
import { makeFractionRound5, renderFraction5, makeClockRound5, renderClock5, makeSafariRound, renderSafari5 } from './year5-maths.mjs';
import { makeMapRound6, renderMap6, makeMarketRound, renderMarket6, makeClockRound6, renderClock6 } from './year6-maths.mjs';
import { makeFractionRound6, renderFraction6 } from './fraction-line.mjs';
import { makeDurationRound, renderDuration } from './clock-duration.mjs';
import { makeRound, hintFor, checkAnswer, equationGroups } from './math.mjs';
import { makePatternPractice, patternHint } from './pattern.mjs';
import { makeBalanceRound, renderBalance } from './equation-balance.mjs';
import { makeBerryRound, renderBerry } from './berries.mjs';
import { makePlaceRound, renderPlace } from './place-lab.mjs';
import { makeMachineRound, machineBoard } from './number-machines.mjs';
import { makePlanRound, renderPlan } from './plan-lab.mjs';
import { makeMeasureRound, renderMeasure } from './measures.mjs';
import { makeAreaRound, renderArea } from './area-lab.mjs';
import { makeSolidRound, renderSolid } from './solid-lab.mjs';
import { makeAngleRound, renderAngle } from './angle-lab.mjs';
import { makeMapMakerRound, renderMapMaker } from './map-maker.mjs';
import { makeDataRound, renderData } from './data-lab.mjs';
import { makeChanceRound, renderChance } from './chance.mjs';
import { makeWorkshopRound, makeSleuthRound, makeSleuthReplayCandidates } from './english.mjs';
import { contextClueRounds } from './english-context-clues.mjs';
import { makeTrailRound, checkTrail } from './english-text-trails-rounds.mjs';
import { makeSentenceRound, checkSentence } from './english-sentences-rounds.mjs';
import { spellingStudioRound } from './english-spelling-studio-rounds.mjs';
import { evidenceRounds } from './english-reading-evidence.mjs';

function shuffled(items, rng) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
function pickChoice(prompt, context, choices, answer, tip, why, change, {element, optionsGroup}) {
  const board = element('div', 'y3-board');
  let choice;
  const row = optionsGroup('Choose an answer', choices, String, value => {
    choice = value;
    change(true);
  });
  if (choices.some(value=>String(value).length>8)) row.classList.add('mix-stacked');
  board.append(context, row);
  return {board, prompt, tip, why, check:() => ({ok: choice === answer, message: tip})};
}
function arithmetic(q, change, ui) {
  const missing = q.missing === 'left' ? {...q,left:'?'} : {...q,right:'?'};
  const context = ui.element('p','mix-context', equationGroups(missing).flat().join(' '));
  return pickChoice('What number is missing?', context, q.choices, q.answer, hintFor(q), checkAnswer(q,q.answer).fact, change, ui);
}
function numberPattern(q, change, ui) {
  const context = ui.element('p','mix-context', q.sequence.join(' · ') + ' · ?');
  return pickChoice(q.prompt, context, q.choices, q.answer, patternHint(q), q.fact, change, ui);
}
function word(q, change, ui) {
  const context = ui.element('div','mix-context');
  context.append(ui.element('p','',q.text));
  if (q.base) context.append(ui.element('p','', 'Start with: ' + q.base + (q.ending ? ' + ' + q.ending : '')));
  return pickChoice(q.question, context, q.choices, q.answer, q.hint, q.explain, change, ui);
}
function reading(q, change, ui) {
  const context = ui.element('div','mix-context');
  for (const line of q.lines) context.append(ui.element('p','',line));
  return pickChoice('Which line supports this idea: ' + q.inference, context, q.choices, q.answer, q.hint, q.explain, change, ui);
}

function sentence(q, change, {element, optionsGroup}) {
  const board = element('div','y3-board');
  const settings = q.switches.map(item=>item.start);
  const context = element('p','mix-context',q.line(settings));
  context.setAttribute('aria-live','polite');
  board.append(context);
  if (q.matches) q.matches.forEach(([before,after],i)=>
    board.append(element('p','y3-coach','ABC'[i] + ' · ' + before + ' ' + q.noun + ' ' + after)));
  q.switches.forEach((item,i)=>{
    const row = optionsGroup(item.label,item.choices,String,choice=>{
      settings[i] = choice;
      context.textContent = q.line(settings);
      change(true);
    });
    if (item.choices.some(choice=>String(choice).length>15)) row.classList.add('mix-stacked');
    const initial = item.choices.indexOf(item.start);
    row.children[initial]?.setAttribute('aria-pressed','true');
    board.append(element('span','y3-label',item.label),row);
  });
  return {board,prompt:q.brief,tip:'Read the edited sentence against the goal above.',why:q.why,check:()=>{
    const result = checkSentence(q,settings);
    return {ok:result.correct,message:result.note};
  }};
}
function spellingPattern(q, change, {element, optionsGroup}) {
  const board = element('div','y3-board');
  let stamp, bonus;
  const update = () => change(stamp !== undefined && (!q.bonus || bonus !== undefined));
  const gap = element('p','y3-coach','Missing letters: '+q.gap.replace('_','___'));
  gap.setAttribute('aria-label','Missing letters: '+q.gap.split('').map(c=>c==='_'?'blank':c).join(' '));
  board.append(
    element('p','mix-context',q.clue),
    gap,
    optionsGroup('Choose the missing letters',q.stamps,String,value=>{stamp=value;update();})
  );
  if (q.bonus) {
    board.append(
      element('p','mix-context',q.context.replace('___',q.word)),
      element('p','y3-coach',q.bonus.prompt),
      optionsGroup(q.bonus.prompt,q.bonus.options,String,value=>{bonus=value;update();})
    );
  }
  return {
    board,prompt:'Fix the word to fit the sentence.',
    tip:'Read the sentence and listen for '+q.firstSound+' in the missing word.',
    why:q.modelNote+(q.bonus?' '+q.finishNote:''),
    check:()=>stamp!==q.letters
      ? {ok:false,message:'Check the missing letters in the first sentence.'}
      : q.bonus && bonus!==q.bonus.key
        ? {ok:false,message:'Your missing letters fit. '+q.bonus.hint}
        : {ok:true}
  };
}

function explainFromText(q, change, {element, optionsGroup}) {
  const wordClue = Boolean(q.word);
  const choiceLabel = wordClue ? 'Choose the word meaning' : 'Choose a conclusion';
  const evidenceLabel = wordClue ? 'Choose the context clue' : 'Choose the best evidence';
  const board = element('div','y3-board');
  const passage = element('div','mix-context');
  passage.append(element('p','y3-label',q.title));
  let conclusion, evidence;
  const update = () => change(conclusion !== undefined && Number.isInteger(evidence));
  const conclusions = optionsGroup(choiceLabel,q.conclusions,String,value=>{
    conclusion = value;
    update();
  });
  const clues = optionsGroup(evidenceLabel,q.lines.map((_,i)=>i),i=>q.lines[i],value=>{
    evidence = value;
    update();
  });
  conclusions.classList.add('mix-stacked');
  clues.classList.add('mix-stacked');
  passage.append(element('p','', wordClue
    ? 'Read the passage. Tap the other sentence that best helps you work out the word.'
    : 'Read the passage. Tap the sentence that best supports your answer.'), clues);
  board.append(passage, element('p','y3-label',choiceLabel), conclusions);
  return {
    board, prompt:q.question,
    tip:wordClue ? 'Try each meaning in the sentence, then look for a detail in another sentence that fits.'
      : 'Find the sentence that gives the clearest reason for your answer.',
    why:q.why, check:()=>{
      if (conclusion !== q.answer) return {ok:false,message:wordClue
        ? 'Try another meaning. Read the word in its sentence and see which meaning fits here.'
        : 'Check your conclusion: what can you tell from the passage?'};
      if (evidence !== q.evidence) return {ok:false,message:wordClue
        ? 'Your meaning fits. Choose the other sentence that gives the strongest clue.'
        : 'Your conclusion fits. Pick the sentence that supports it most directly.'};
      return {ok:true};
    }
  };
}

function pairedReading(q,change,{element,optionsGroup}) {
  const board = element('div','y3-board');
  const pins = [null,null];
  let link;
  const update = ()=>change(pins.every(Number.isInteger) && link !== undefined);
  q.pages.forEach((page,i)=>{
    const label = (i?'B':'A') + ' · ' + page.label;
    const row = optionsGroup(label,page.lines.map((_,j)=>j),j=>page.lines[j],value=>{pins[i]=value;update();});
    row.classList.add('mix-stacked');
    board.append(element('span','y3-label',label),row);
  });
  const conclusion = optionsGroup('What links these texts?',q.options,String,value=>{link=value;update();});
  conclusion.classList.add('mix-stacked');
  board.append(element('span','y3-label','What links these texts?'),conclusion);
  return {board,prompt:q.instruction,tip:q.hint,why:q.why,check:()=>{
    const result = checkTrail(q,pins,link);
    return {ok:result.correct,message:result.note};
  }};
}

// A round is four maths and two English domains. Pick one independent question
// per domain, rotating source activities over replays rather than launching nested rounds.
const adaptable = (route, generate, draw, label) => ({
  route, label, make:(year,rng) => ({questions:generate(year,rng),draw})
});
const subjectLevel = (route, versions) => ({
  route, make:(year,rng) => {
    const [generate, draw] = versions[gameYear(route,year)];
    return {questions:generate(rng),draw};
  }
});
const spareClocks = {
  3:[makeDurationRound,renderDuration],4:[makeClockRound4,renderClock4],
  5:[makeClockRound5,renderClock5],6:[makeClockRound6,renderClock6]
};
const pools = [
  ['Number', [
    {route:'maths', make:(year,rng) => gameYear('maths',year) === 4
      ? {questions:makeBalanceRound(rng),draw:renderBalance}
      : {questions:makeRound('year3',rng),draw:arithmetic}},
    subjectLevel('fractions',{3:[makeFractionRound,fractionBoard],4:[makeFractionRound4,renderFraction4],
      5:[makeFractionRound5,renderFraction5],6:[makeFractionRound6,renderFraction6]}),
    adaptable('pattern',(year,rng)=>makePatternPractice(year,rng,{extended:true}),numberPattern),
    adaptable('place-lab',makePlaceRound,renderPlace),
    adaptable('berries',makeBerryRound,renderBerry),
    adaptable('number-machines',makeMachineRound,machineBoard),
    adaptable('plan-lab',makePlanRound,renderPlan),
    adaptable('market',(_year,rng)=>makeMarketRound(rng),renderMarket6)
  ]],
  ['Time', [
    {...adaptable('clock',(_year,rng)=>makeClockRound(rng),clockBoard,'Clock hands'), years:[3]},
    subjectLevel('clock',spareClocks)
  ]],
  ['Shape and measure', [
    adaptable('measures',makeMeasureRound,renderMeasure),
    adaptable('area-lab',makeAreaRound,renderArea),
    adaptable('solid-lab',makeSolidRound,renderSolid),
    adaptable('angle-lab',makeAngleRound,renderAngle),
    adaptable('map-maker',makeMapMakerRound,renderMapMaker),
    subjectLevel('map',{4:[makeMapRound,renderMap4],6:[makeMapRound6,renderMap6]})
  ]],
  ['Data and chance', [
    adaptable('data-lab',makeDataRound,renderData),
    {route:'chance',make:(year,rng)=>({questions:makeChanceRound(year,rng),draw:(q,change,ui)=>renderChance(q,change,ui,rng)})},
    adaptable('safari',(_year,rng)=>makeSafariRound(rng),renderSafari5)
  ]],
  ['Words and sentences', [
    adaptable('workshop',(year,rng)=>makeWorkshopRound(rng,year),word),
    {...adaptable('word-garden',contextClueRounds,explainFromText,'Context Clues'), rotate:true},
    adaptable('sentences',makeSentenceRound,sentence),
    adaptable('spelling-studio',spellingStudioRound,spellingPattern)
  ]],
  ['Reading', [
    adaptable('sleuth',(year,rng)=>makeSleuthRound(rng,year).filter(q=>q.kind==='evidence'),reading),
    adaptable('text-trails',makeTrailRound,pairedReading),
    {...adaptable('sleuth',evidenceRounds,explainFromText,'Reading Evidence'), rotate:true}
  ]]
];

export function createMixedRounds(year, rng = Math.random, size = practiceRoundSize, {persist = false, storage} = {}) {
  if (size !== practiceRoundSize && size !== pools.length) throw new RangeError('Choose a full mixed round or one pass through the six topics.');
  if (!availableYears.includes(year)) throw new RangeError('Choose Year 3 to 6.');
  const groups = pools.map(([topic,sources]) => ({
    topic, sources:sources.filter(s=>gameYear(s.route,year)===year && (!s.years || s.years.includes(year))), bag:[], last:null
  }));
  if (persist) {
    for (const group of groups) group.sources = group.sources.map(source =>
      source.route==='sleuth' && !source.rotate ?
      {...source,make:(_year,rng)=>({questions:makeSleuthReplayCandidates(rng,year).filter(q=>q.kind==='evidence'),draw:reading})} :
      source);
  }
  const history = persist ? createQuestionHistory('mix:' + year, {
    storage, key: ({route, question}) => route + ':' + questionIdentity(question)
  }) : null;
  let lastTopic, bonusStart = 0;
  const questionKeys = new Map();
  const usedCasesBySource = new Map();
  return () => {
    const order = shuffled(groups,rng);
    // The first six cover every topic. Rotate the four extra slots so each
    // topic gets the same number of turns across three completed rounds.
    if (order[0].topic === lastTopic) order.push(order.shift());
    const extraCount = size - groups.length;
    if (extraCount) {
      const extra = Array.from({length:extraCount},(_,i)=>groups[(bonusStart+i)%groups.length]);
      bonusStart = (bonusStart+extraCount)%groups.length;
      if (extra[0] === order.at(-1)) extra.push(extra.shift());
      order.push(...extra);
    }
    lastTopic = order.at(-1).topic;
    const seen = history?.seen();
    const newIds = [];
    const tasks = order.map(group => {
      if (!group.bag.length) {
        group.bag = shuffled(group.sources,rng);
        if (group.bag.length > 1 && group.bag[0] === group.last) group.bag.push(group.bag.shift());
      }
      const source = group.bag.shift();
      group.last = source;
      let {questions,draw} = source.make(year,rng);
      const candidates = shuffled(questions.filter(q=>!q.practice),rng);
      // Choices can be shuffled; identify by the rest of the prompt instead.
      const identify = q => JSON.stringify(q, (key,value)=>['choices','options','hours','minutes'].includes(key) ? undefined : value);
      let question;
      if (history) {
        const id = (s,q) => history.id({route:s.route,question:q});
        const unseen = (s,list) => list.find(q=>!q.practice && !seen.has(id(s,q)));
        let usedSource = source;
        question = unseen(source,candidates);
        // A fixed English deck can run dry; try alternatives in the same
        // domain before revisiting a question. Keep the topic mix unchanged.
        if (!question) {
          const alternates = [source,...group.sources.filter(s=>s!==source)];
          for (let attempt=0;attempt<12 && !question;attempt++) {
            for (const alternate of alternates) {
              const next = alternate.make(year,rng);
              question = unseen(alternate,next.questions);
              if (question) { usedSource=alternate;draw=next.draw;break; }
            }
          }
        }
        if (!question) question = candidates.find(q=>id(source,q)!==questionKeys.get(source)) ?? candidates[0];
        const signature = id(usedSource,question);
        questionKeys.set(usedSource,signature);
        newIds.push(signature);
        seen.add(signature);
        if (usedSource.rotate) question={...question,conclusions:shuffled(question.conclusions,rng)};
        return {topic:group.topic,activity:usedSource.label ?? gameTitles[usedSource.route],route:usedSource.route,question,draw};
      }
      if (source.rotate) {
        if (!usedCasesBySource.has(source)) usedCasesBySource.set(source,new Set());
        const usedCases = usedCasesBySource.get(source);
        if (candidates.every(q=>usedCases.has(q.id))) usedCases.clear();
        const next = candidates.find(q=>!usedCases.has(q.id) && q.id!==questionKeys.get(source)) ??
          candidates.find(q=>!usedCases.has(q.id));
        usedCases.add(next.id);
        questionKeys.set(source,next.id);
        question = {...next,conclusions:shuffled(next.conclusions,rng)};
      } else {
        question = candidates.find(q=>identify(q) !== questionKeys.get(source)) ?? candidates[0];
        questionKeys.set(source,identify(question));
      }
      return {topic:group.topic, activity:source.label ?? gameTitles[source.route], route:source.route, question, draw};
    });
    history?.record(newIds);
    return tasks;
  };
}

const mixedStudyRoutes = new Set(pools.flatMap(([, sources]) => sources.map(source => source.route)));
const clockSkills = {3:'Durations', 4:'Elapsed time', 5:'12- and 24-hour time', 6:'Timetables'};

export function chooseMixedFollowUp(outcomes, year) {
  const skills = new Map();
  for (const {task, hinted, retried} of outcomes) {
    if (!task?.activity || !mixedStudyRoutes.has(task.route) || gameYear(task.route, year) !== year) continue;
    const clock = task.route === 'clock' && task.activity !== 'Clock hands';
    const skill = clock
      ? year === 4 && task.question?.kind === 'convert' ? 'Hours and minutes' : clockSkills[year]
      : task.activity;
    const key = task.route + ':' + skill;
    if (!skills.has(key)) skills.set(key, {route:task.route, skill, seen:0, retries:0, hintOnly:0});
    const result = skills.get(key);
    result.seen++;
    // Count challenges, not failed submissions or how often Hint was tapped.
    if (retried) result.retries++;
    else if (hinted) result.hintOnly++;
  }
  // A retry is stronger evidence of a practice opportunity than using a hint.
  // Ties keep round order. Nothing here claims to measure overall mastery.
  return [...skills.values()].filter(s => s.retries || s.hintOnly)
    .sort((a,b) => b.retries-a.retries || b.hintOnly-a.hintOnly)[0] ?? null;
}

function drawMixedFollowUp(outcomes, year, {element}) {
  const next = chooseMixedFollowUp(outcomes, year);
  if (!next) return null;
  const section = element('section', 'mix-review');
  const heading = element('h3', '', 'Try next: ' + next.skill);
  heading.id = 'mix-review-heading';
  section.setAttribute('aria-labelledby', heading.id);
  const reason = next.retries ? 'You needed another try' : 'You used a hint';
  const count = next.seen === 1 ? 'this challenge' :
    (next.retries || next.hintOnly) + ' of ' + next.seen + ' challenges for this skill in this mix';
  const link = element('a', 'mix-review-link', 'Open ' + gameTitles[next.route]);
  link.href = '#' + next.route;
  section.append(heading, element('p', '', reason + ' on ' + count + '.'), link);
  if (year === 3 && next.route === 'clock' && next.skill === 'Durations') {
    section.append(element('p', 'mix-review-mode', 'In Clock Quest, choose How long?'));
  }
  return section;
}

export function mountMix(host, options = {}) {
  const year = options.year ?? 3;
  const generate = createMixedRounds(year, options.rng, practiceRoundSize, {persist:true});
  return mountJourney(host,'mix',generate,
    ({question,draw},change,ui)=>draw(question,change,ui),
    {...options, renderRoundReview:(outcomes,ui)=>drawMixedFollowUp(outcomes,year,ui)});
}

