import {newsSources,checkNews} from './english-news-rounds.mjs';

// Reading never requires a connection. Create external links only if the
// reader asks for the original sources, with no referrer or opener access.
function originals(el) {
  const box=el('details','news-sources');
  box.append(el('summary','','Original NASA sources'));
  box.addEventListener('toggle',()=>{
    if(!box.open || box.querySelector('a')) return;
    box.append(el('p','','Optional. Each original opens nasa.gov in a new tab.'));
    for(const {date,type,url} of newsSources) {
      const link=el('a','',date+' · '+type);
      link.target='_blank';
      link.rel='noopener noreferrer';
      link.referrerPolicy='no-referrer';
      link.href=url;
      box.append(link);
    }
  });
  return box;
}

function reports(q,el,control) {
  const sources=el('div','news-reports');
  sources.append(el('p','news-credit','Our summaries of two NASA updates for reporters'));
  q.pages.forEach((lines,i)=>{
    const card=el('section','news-clip');
    const name='NASA · '+newsSources[i].date;
    card.setAttribute('aria-label',name);
    card.append(el('h4','',name));
    if(control) lines.forEach((line,j)=>card.append(control(line,i,j)));
    else card.append(el('p','',lines.join(' ')));
    sources.append(card);
  });
  return sources;
}

function spread(q,el) {
  const news=el('div','news-page');
  for(const [i,slot] of q.slots.entries()) {
    const item=el('p','news-sorted');
    item.append(el('b','',slot+': '),q.labels[i]);
    news.append(item);
  }
  return news;
}

export function newsReview(q,el) {
  const wrap=el('div','news-review');
  wrap.append(el('p','news-credit','Editor’s labels, not quotations'),spread(q,el),
    el('p','news-note',q.why),reports(q,el),originals(el));
  return wrap;
}

export function showNews(q,{root,status,modes,focus,el,button,onAttempt,solved}) {
  const order=[...q.initial];
  const pins=[null,null];
  let changed=false,picked=null,step='layout',assisted=false;
  const heading=el('h3','english-question',q.title);
  const note=el('p','tt-instruction');
  const sheet=el('div','news-desk');
  const feedback=el('p','english-feedback');
  feedback.setAttribute('role','status');
  const actions=el('div','game-actions');
  const help=button('outline-btn','Hint',()=>{
    if(step==='layout') {
      const i=q.labels.findIndex((label,n)=>label!==order[n]);
      tip(i<0?'The labels fit. Check your layout.':q.slots[i]+' needs “'+q.labels[i]+'”.');
    } else {
      const i=q.proof.findIndex((line,n)=>line!==pins[n]);
      tip(i<0?'The evidence fits. Check your links.':'Look at sentence '+(q.proof[i]+1)+' in the '+newsSources[i].year+' summary.');
    }
  });
  const check=button('primary-btn','Check layout',()=>{
    const result=checkNews(q,order,pins);
    if(result.step==='proof' && step==='layout') {
      proof();
      return;
    }
    if(!result.complete) return;
    if(result.step!=='done') {
      check.disabled=true;
      if(step==='layout') changed=false;
      onAttempt?.(false);
      tip(step==='layout'?'Check the label beside “'+q.slots[result.miss]+'”. Swap it with another label.':
        'Look again at the '+newsSources[result.miss].year+' report. Move that pin to the other sentence.');
      return;
    }
    const why=el('p','english-feedback solved',q.why);
    root.replaceChildren(status,heading,spread(q,el),why,actions,originals(el));
    solved(assisted,actions);
    focus(heading);
  });
  function tip(message) {
    assisted=true;
    feedback.className='english-feedback help';
    feedback.textContent=message;
    focus(feedback);
  }

  function layout() {
    note.textContent=q.year===4?'What is in each summary? Put the shared idea in Both.':
      'Match each report’s angle. Put the claim neither supports in No support.';
    const rows=el('div','news-board');
    const prompt=el('p','news-task','Tap two labels to swap them.');
    prompt.setAttribute('role','status');
    const strips=[];
    function render() {
      check.disabled=!changed || picked!==null;
      strips.forEach((strip,i)=>{
        strip.textContent=order[i];
        strip.setAttribute('aria-label',q.slots[i]+': '+order[i]);
        strip.setAttribute('aria-pressed',String(i===picked));
      });
      prompt.textContent=picked===null?'Tap two labels to swap them.':'Tap another label to swap. Tap again to cancel.';
    }
    for(const [i,slot] of q.slots.entries()) {
      const row=el('div','news-row');
      const strip=button('news-strip',order[i],()=>{
        modes?.remove();
        if(picked===null) picked=i;
        else {
          if(picked!==i) {
            [order[i],order[picked]]=[order[picked],order[i]];
            feedback.textContent='';
            changed=true;
          }
          picked=null;
        }
        render();
      });
      strips.push(strip);
      row.append(el('b','',slot),strip);
      rows.append(row);
    }
    render();
    sheet.append(reports(q,el),prompt,rows);
    check.disabled=true;
  }

  function proof() {
    step='proof';
    feedback.textContent='';
    check.textContent='Check evidence';
    check.disabled=true;
    const lines=[];
    note.textContent=q.year===4?'Tap one sentence in each report that shows “'+q.labels[1]+'”.':
      'Tap the sentence in each summary that best supports its own label.';
    const sources=reports(q,el,(line,i,j)=>{
      const pick=button('news-pin',line,()=>{
        pins[i]=pins[i]===j?null:j;
        lines.forEach(([node,source,k])=>node.setAttribute('aria-pressed',String(pins[source]===k)));
        check.disabled=pins.includes(null);
        feedback.textContent='';
      });
      pick.setAttribute('aria-pressed','false');
      lines.push([pick,i,j]);
      return pick;
    });
    if(q.year===6) [...sources.querySelectorAll('h4')].forEach((h,i)=>h.after(el('p','news-lead',q.labels[i])));
    sheet.replaceChildren(sources);
    focus(note);
  }

  root.replaceChildren(status);
  if(modes) root.append(modes);
  if(q.practice) root.append(el('p','english-coach',q.year===4?
    'Ingenuity was a little helicopter on Mars. One NASA update shares a first success. The other looks back when the mission ends.':
    'NASA’s 2021 release reports a new success. Its 2024 advisory can look back. Even a later report cannot prove every claim.'));
  root.append(heading,note,sheet,feedback,actions,originals(el));
  actions.append(help,check);
  layout();
  focus(status);
}
