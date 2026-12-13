import {checkCase} from './english-text-cases.mjs';

const steps=['Their view','Sources','Reply'];
const panels={view:0,source:1,reason:1,reply:2};

function entry(q,draft,el) {
  const card=el('article','case-letter');
  card.setAttribute('aria-label','My case');
  card.append(el('h4','',q.plan),el('p','',draft.view));
  const source=el('p','case-record');
  source.append(el('strong','',draft.source+': '),q.records[draft.source]);
  card.append(source,el('p','case-basis',draft.reason));
  if(draft.reply) card.append(el('p','case-response',draft.reply));
  return card;
}

export function caseReview(q,el) {
  const box=el('div','case-review');
  box.append(el('p','case-label','Fictional debate · invented sources'),
    el('p','case-quote','“'+q.quote+'”'),entry(q,q.key,el),el('p','case-summary',q.insight));
  return box;
}

export function showCase(q,{root,status,modes,focus,el,button,onAttempt,solved}) {
  const marks=el('div','case-progress');
  marks.setAttribute('role','group');
  marks.setAttribute('aria-label','Edit my case');
  const section=el('div','case-work');
  const feedback=el('p','english-feedback');
  feedback.setAttribute('role','status');
  const actions=el('div','game-actions');
  const heading=el('h3','english-question',q.title);
  const label=el('p','case-label','Fictional debate · invented sources');
  const prompt=el('p','tt-instruction',q.plan);
  const draft={};
  let step=0,assisted=false,miss;
  const tabs=steps.map((name,i)=>{
    const tab=button('case-tab',name,()=>draw(i));
    marks.append(tab);
    return tab;
  });
  const canOpen=i=>{
    if(miss && draft[miss.field]===miss.value && i>panels[miss.field]) return false;
    return i===0 || (Boolean(draft.view) && (i===1 || Boolean(draft.source && draft.reason)));
  };
  function help(message) {
    assisted=true;
    feedback.className='english-feedback help';
    feedback.textContent=message;
    focus(feedback);
  }
  const hint=button('outline-btn','Hint',()=>help([
    'Keep the concern. Do not turn a request into a ban or a fear into a fact.',
    q.insight,
    'Look for a small step that fits this concern: '+q.key.view
  ][step]));

  function check() {
    const result=checkCase(q,draft);
    if(!result.complete) return;
    if(!result.correct) {
      miss={field:result.field,value:draft[result.field],message:result.clue};
      onAttempt?.(false);
      draw(panels[result.field]);
      help(result.clue);
      return;
    }
    const card=caseReview(q,el);
    root.replaceChildren(status,heading,card,actions);
    solved(assisted,actions);
    focus(heading);
  }

  function draw(next) {
    step=next;
    section.replaceChildren();
    feedback.textContent='';
    const controls=[];
    const sheet=el('div','case-draft');
    sheet.setAttribute('aria-live','polite');
    const proceed=button('primary-btn',['Weigh sources','Try a reply','Check case'][step],()=>{
      if(step<2) draw(step+1);
      else check();
    });
    function refresh() {
      controls.forEach(({node,field,value})=>node.setAttribute('aria-pressed',String(draft[field]===value)));
      tabs.forEach((tab,i)=>{
        tab.setAttribute('aria-pressed',String(i===step));
        tab.disabled=i===step || !canOpen(i);
      });
      if(step===2) sheet.replaceChildren(entry(q,draft,el));
      // Preserve the rest of the draft on every repair, even the reason.
      // A failed choice cannot simply be submitted a second time.
      const repair=miss && draft[miss.field]===miss.value && panels[miss.field]===step;
      proceed.disabled=Boolean(repair) || (step===2 ? !draft.reply : !canOpen(step+1));
      feedback.textContent=repair?miss.message:'';
    }
    function choices(field,question) {
      const title=el('h4','',question);
      const group=el('div','case-choices');
      group.setAttribute('role','group');
      group.setAttribute('aria-label',question);
      for(const value of q.options[field]) {
        const node=button('case-option',value,()=>{
          modes?.remove();
          draft[field]=value;
          refresh();
        });
        if(field==='source') {
          node.replaceChildren(el('strong','',value),el('span','',q.records[value]));
        }
        controls.push({node,field,value});
        group.append(node);
      }
      section.append(title,group);
    }
    if(step===0) {
      if(q.practice) section.append(el('p','english-coach',
        'Build a case for this plan. First show the other person you understand their concern.'));
      section.append(el('blockquote','case-quote','“'+q.quote+'”'));
      choices('view','Which version keeps their meaning?');
    } else if(step===1) {
      if(q.practice) section.append(el('p','english-coach',
        'Both records can be true. Pick the one that best answers this question, then say why.'));
      section.append(el('p','case-question',q.ask));
      choices('source','Pin the stronger source.');
      choices('reason','Why trust it for this question?');
    } else {
      section.append(sheet);
      choices('reply','Use the evidence, answer the concern and avoid promises.');
    }
    actions.replaceChildren(hint,proceed);
    refresh();
    if(!step) focus(status);
    else focus(marks);
  }
  root.replaceChildren(status);
  if(modes) root.append(modes);
  root.append(label,heading,prompt,marks,section,feedback,actions);
  draw(0);
}
