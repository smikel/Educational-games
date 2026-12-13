import {checkPostMap} from './english-post-map-rounds.mjs';

function graph(q,make) {
  const [title,a,x,b,y]=q.chart;
  const figure=make('figure','post-graph');
  figure.append(make('figcaption','',title));
  for (const [label,value] of [[a,x],[b,y]]) {
    const line=make('div','post-bar');
    const track=make('span','post-track');
    track.setAttribute('aria-hidden','true');
    const ink=make('span','post-ink');
    ink.style.width=(100*value/Math.max(x,y))+'%';
    track.append(ink);
    line.append(make('span','',label),track,make('b','',String(value)));
    figure.append(line);
  }
  return figure;
}

// Group the two smaller phases inside the same stage, both during the
// activity and afterwards in the postbag. Show numbers as well as bars.
function sections(q,make,part,link) {
  const text=make('article','post-parts');
  let bracket;
  q.lines.forEach((line,i)=>{
    if (!link && q.stage && i===q.start) {
      bracket=make('section','post-bracket');
      bracket.append(make('h4','',q.stage));
      text.append(bracket);
    }
    (bracket || text).append(part(line,i));
    if (link && i<q.lines.length-1) text.append(link(i));
    if (bracket && i===q.start+1) bracket=null;
  });
  return text;
}

function labelled(q,i,make) {
  const p=make('p','post-part');
  p.append(make('b','post-role',q.labels[i]),q.lines[i]);
  return p;
}

export function readPostMap(q,make) {
  const page=make('article','post-read');
  page.append(make('b','post-address',q.subject+' · '+q.family),
    sections(q,make,(_,i)=>labelled(q,i,make)));
  if (q.chart) page.append(graph(q,make));
  return page;
}

export function showPostMap(q,ui) {
  const {root,title,sheet,feedback,tray,controls,make,button,focus,begin,help,done}=ui;
  let step=q.stage?'link':0;
  const prompt=make('p','post-map-prompt');
  prompt.setAttribute('aria-live','polite');
  const coach=make('p','english-coach',q.stage?
    'A stage has a job. Its smaller parts are called phases. Find two parts that work together.':
    'Each part has a job. Look for the question, what makes it happen and the result.');
  const hint=button('outline-btn','Hint',()=>help(checkPostMap(q,step,null).clue,false));
  function choose(value,node) {
    const result=checkPostMap(q,step,value);
    if (!result.ready) return;
    begin();
    if (!result.correct) {
      node.disabled=true;
      help('Try again. '+result.clue,true);
      return;
    }
    if (step==='why') { done(); return; }
    step=step==='link'?0:step+1===q.stamps.length?'why':step+1;
    coach.remove();
    paint();
    focus(prompt);
  }
  function pick(cls,label,value) {
    const node=button(cls,label,()=>choose(value,node));
    return node;
  }
  function paint() {
    feedback.textContent='';
    tray.replaceChildren();
    sheet.dataset.step=String(step);
    if (step==='link') {
      prompt.textContent='Link two parts next to each other: '+q.stage+'.';
      sheet.replaceChildren(sections(q,make,(line,i)=>make('p','post-part',(i+1)+'. '+line),
        i=>pick('post-link','Link '+(i+1)+' + '+(i+2),i)));
    } else if (step==='why') {
      sheet.replaceChildren(readPostMap(q,make));
      prompt.textContent=q.chart ? 'How do “'+q.quote+'” and the chart work together?' :
        'What does “'+q.quote+'” do in this text?';
      q.choices.forEach(c=>tray.append(pick('post-choice',c,c)));
    } else {
      prompt.textContent='Tap the part to stamp: '+q.labels[q.stamps[step]]+'.';
      sheet.replaceChildren(sections(q,make,(line,i)=>{
        if (q.stamps.slice(step).includes(i)) return pick('post-section',(i+1)+'. '+line,i);
        return labelled(q,i,make);
      }));
    }
  }
  title.textContent=q.topic+' · '+q.subject;
  controls.append(hint);
  if (q.practice) root.append(coach);
  root.append(title,prompt,sheet,feedback,tray,controls);
  paint();
}
