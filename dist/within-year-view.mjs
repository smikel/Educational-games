import { challengeCases, challengeSkill } from './within-year-challenges.mjs';

const el = (type, text, cls) => {
  const node = document.createElement(type);
  if (text !== undefined) node.textContent = text;
  if (cls) node.className = cls;
  return node;
};
function shuffled(choices, random) {
  const result = [...choices];
  for (let i=result.length-1;i>0;i--) {
    const j=Math.floor(random()*(i+1));
    [result[i],result[j]]=[result[j],result[i]];
  }
  return result;
}

// A separate companion mission keeps normal boards and round generators untouched.
export function mountWithinYear(host,{route,year,onRoundStart,onAttempt,onComplete,random=Math.random}) {
  let cases,caseAt,stepAt,firstTry,total,hadMiss;
  function start(moveFocus=false) {
    cases=challengeCases(route,year,random);
    caseAt=0;stepAt=0;firstTry=0;total=cases.reduce((n,c)=>n+c.steps.length,0);hadMiss=false;
    onRoundStart?.();
    paint(moveFocus);
  }
  function paint(moveFocus=false) {
    const frame=el('section',undefined,'within-year-round');
    frame.setAttribute('aria-labelledby','within-year-heading');
    const title=el('h2','Think a little deeper');
    title.id='within-year-heading';
    frame.append(title,el('p',challengeSkill(route,year)),el('p','Earn carrots here. Stars are part of your usual rounds.','within-reward'));
    host.replaceChildren(frame);
    if(caseAt>=cases.length){
      const summary=el('p',`Challenge complete! ${firstTry} of ${total} steps were right on the first try.`,'within-feedback');
      const again=el('button','Play again','outline-btn');
      again.type='button';
      again.addEventListener('click',()=>start(true));
      frame.append(summary,again);
      summary.tabIndex=-1;
      summary.focus({preventScroll:true});
      onComplete?.({firstTry,total,masteryEligible:false});
      return;
    }
    const current=cases[caseAt], task=current.steps[stepAt];
    const progress=el('p',`Mission ${caseAt+1} of ${cases.length} · Step ${stepAt+1} of ${current.steps.length}`,'within-progress');
    const scene=el('p',current.scene,'within-scene');
    const prompt=el('h3',task.prompt);
    prompt.id='within-year-prompt';
    prompt.tabIndex=-1;
    const group=el('div',undefined,'within-options');
    group.setAttribute('role','group');
    group.setAttribute('aria-labelledby',prompt.id);
    const feedback=el('p','','within-feedback');
    feedback.setAttribute('role','status');
    for(const option of shuffled(task.choices,random)){
      const b=el('button',option,'outline-btn');
      b.type='button';
      b.addEventListener('click',()=>{
        if(b.getAttribute('aria-disabled')==='true') return;
        const correct=option===task.answer;
        onAttempt?.(correct);
        if (!correct){
          hadMiss=true;
          b.setAttribute('aria-disabled','true');
          feedback.textContent='Not quite. Read the clues, then choose another answer.';
          return;
        }
        if (!hadMiss) firstTry++;
        for(const choice of group.querySelectorAll('button')) choice.disabled=true;
        feedback.textContent='That’s right: '+option;
        if(stepAt+1<current.steps.length) stepAt++;
        else {caseAt++;stepAt=0;}
        hadMiss=false;
        const next=el('button',caseAt===cases.length?'See results':'Continue','outline-btn');
        next.type='button';
        next.addEventListener('click',()=>paint(true),{once:true});
        frame.append(next);
        next.focus({preventScroll:true});
      });
      group.append(b);
    }
    frame.append(progress,scene,prompt,group,feedback);
    if(moveFocus)prompt.focus({preventScroll:true});
  }
  start();
}
