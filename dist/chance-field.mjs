// Year 4: compare like-sized groups, notice sampling variability and explain
// dependence. Store the actual counts, not a cosmetic seed or a question ID.
const int=(rng,lo,hi)=>lo+Math.floor(rng()*(hi-lo+1));
export function fieldChallenges(rng) {
  const pair=type=>{
    const total=int(rng,6,20);
    return {kind:'field',type,total,a:int(rng,0,total),b:int(rng,0,total)};
  };
  const change=type=>{
    // One colour at a time makes the direction evident without comparing fractions.
    // An equal-colour change to a balanced bag leaves the chance unchanged.
    const mode=int(rng,0,3),a=int(rng,2,12),b=mode===3?a:int(rng,2,12);
    const red=mode===1?0:int(rng,1,Math.min(a-1,4));
    const blue=mode===3?red:mode===1?int(rng,1,Math.min(b-1,4)):0;
    return {kind:'field',type,a,b,red,blue};
  };
  return [pair('bags'),pair('records'),change('remove'),change('add'),pair('difference')];
}
export function fieldDetails(q) {
  const {type,a,b,total,red,blue}=q;
  if(type==='bags'||type==='records'||type==='difference'){
    const bags=type==='bags',diff=type==='difference';
    const noun=bags?'Bag':'Run';
    const rows=[a,b].map((n,i)=>bags?`Bag ${i+1}: ${n} stars and ${total-n} hearts`:`Run ${i+1}: ${n} stars in ${total} spins`);
    if(diff) {
      const answer=Math.abs(a-b);
      const options=[...new Set([answer,Math.max(0,answer-1),answer+1,answer+2])].sort((x,y)=>x-y);
      return {rows,heading:'Two runs of the same spinner',prompt:'How far apart are the star tallies?',options,answer,
        tip:'Start at the smaller tally and count up to the larger tally.',
        why:`The gap is ${Math.max(a,b)} − ${Math.min(a,b)} = ${answer}. Repeating the experiment need not give identical counts.`};
    }
    const options=[noun+' 1',noun+' 2','Equal'];
    return {rows,heading:bags?'Pick one token without looking':'Two runs of the same spinner',
      prompt:bags?'Which bag gives the greater chance of drawing a star?':'Which run actually produced stars more often?',
      options,answer:a===b?'Equal':options[a>b?0:1],
      tip:bags?'There are equally many tokens in each bag. Compare how many are stars.':'Look at the recorded results. Each run had the same number of spins.',
      why:bags?`Both bags hold ${total} tokens: compare ${a} stars with ${b}.`:`The observed counts are ${a} and ${b} out of ${total}. That does not change how the spinner works.`};
  }
  const remove=type==='remove',sgn=remove?-1:1,after=a+sgn*red,size=a+b+sgn*(red+blue);
  const change=after*(a+b)-a*size,options=['Less likely','No change','More likely'];
  return {heading:'The token workshop',rows:[`Before: ${a} stars and ${b} hearts`,`${remove?'Take out':'Add'}: ${red} stars and ${blue} hearts`],
    prompt:'After the change, how likely is a star compared with before?',options,answer:options[Math.sign(change)+1],
    tip:'If only stars change, follow the stars. If only hearts change, think about the stars left in the mix. An equal mix stays even when you change both colours equally.',
    why:`Before, ${a} of ${a+b} tokens were stars. Now ${after} of ${size} are stars: the share is ${change===0?'the same':change>0?'larger':'smaller'}.`};
}
export function fieldLesson(q,change,{element,optionsGroup}) {
  const d=fieldDetails(q),board=element('div','y3-board chance-board');
  board.append(element('p','y3-label',d.heading),...d.rows.map(row=>element('p','chance-reading',row)));
  let selected;
  board.append(optionsGroup('Your finding',d.options,String,v=>{selected=v;change(true);}));
  return {board,prompt:d.prompt,tip:d.tip,why:d.why,check:()=>({ok:selected===d.answer,message:d.tip})};
}
