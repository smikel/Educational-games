import {pageBriefs,pageLimits,newPage,ready,changePage,reviewPage,revised,pageWords} from './english-page-briefs.mjs';
import {pageArt} from './english-page-art.mjs';

// All drafts belong to this visit to Paragraph Patch. A normal round and
// each brief are independent. Never pass writing to the reward callbacks.
export function writingDesk({root,el,button,modes,rng,onAttempt,onComplete,onRoundStart}) {
  const pages=pageBriefs.map(newPage);
  let page,brief;
  const chip=(text,click,active)=>{
    const tab=button('maker-chip',text,click);
    tab.setAttribute('aria-pressed',String(active));
    return tab;
  };
  function focus(node) {
    node.tabIndex=-1;
    node.focus({preventScroll:true});
    if(node.getBoundingClientRect().top<75) node.scrollIntoView({block:'start'});
  }
  function screen(step) {
    const title=el('h3','maker-heading',step);
    const panel=el('div','maker-work');
    panel.append(title);
    root.replaceChildren(panel);
    focus(title);
    return panel;
  }
  function notice() {
    return el('p','maker-private','No real names or private details. Leaving the game or reloading clears your drafts.');
  }
  function picture(index) {
    const holder=el('div','maker-art');
    holder.setAttribute('role','img');
    holder.setAttribute('aria-label',brief.pictures[index][1]);
    // Only module-owned artwork goes through this sink.
    holder.innerHTML=pageArt(brief,index);
    return holder;
  }
  function field(name,label,refresh,rows=0) {
    const box=el('label','maker-field');
    const input=el(rows?'textarea':'input','maker-input');
    if(rows) input.rows=rows;
    input.maxLength=pageLimits[name];
    input.autocomplete='off';
    input.spellcheck=false;
    input.value=page.text[name];
    input.setAttribute('translate','no');
    const remaining=el('small','maker-count');
    remaining.setAttribute('aria-hidden','true');
    function updateCount() {
      const n=input.maxLength-input.value.length;
      remaining.hidden=n>20;
      remaining.textContent=n===0?'Character limit reached':n+' characters left';
    }
    input.addEventListener('input',()=>{
      if(!root.contains(input)) return;
      changePage(page,name,input.value);
      updateCount();
      refresh();
    });
    updateCount();
    box.append(el('span','',label),input,remaining);
    return box;
  }
  function actions(...buttons) {
    const row=el('div','game-actions maker-actions');
    row.append(...buttons);
    return row;
  }

  function choose() {
    onRoundStart?.();
    const panel=screen('Choose a writing mission');
    panel.prepend(modes(true));
    panel.append(el('p','maker-guide','Give Bunny an edit, then make a two-paragraph page. Your words are yours to judge.'),notice());
    const choices=el('div','maker-briefs');
    pages.forEach(({brief:b,modelDone,earned},i)=>{
      const name=earned?'Read or revise':modelDone?'Continue':'Start';
      const option=button('maker-brief','',()=>{
        page=pages[i];
        brief=page.brief;
        onRoundStart?.();
        if(!page.modelDone) example();
        else if(page.earned && ready(page,'edit')) reader();
        else plan();
      });
      option.append(el('strong','',b.name+' · '+name),el('span','',b.aim));
      choices.append(option);
    });
    panel.append(choices);
  }

  function example() {
    const panel=screen(brief.name+' · warm-up');
    const choices=el('div','maker-briefs');
    const note=el('p','english-feedback');
    note.setAttribute('role','status');
    const options=[brief.answer,brief.other];
    if(rng()<.5) options.reverse();
    for(const value of options) {
      const pick=button('maker-brief',value,()=>{
        const ok=value===brief.answer;
        onAttempt?.(ok);
        pick.disabled=true;
        note.className='english-feedback '+(ok?'solved':'help');
        if(!ok) {
          note.textContent=brief.why+' Try the other edit.';
          return;
        }
        page.modelDone=true;
        choices.replaceChildren(el('strong','',brief.answer));
        note.textContent=brief.why;
        note.after(button('primary-btn','Plan my page',plan));
        focus(note);
      });
      choices.append(pick);
    }
    panel.append(el('p','maker-guide',brief.example),choices,note,button('outline-btn','Page menu',choose));
  }

  function plan() {
    const panel=screen(brief.name+' · 1. Plan');
    const art=el('div','');
    const options=el('div','maker-choices');
    const next=button('primary-btn','Write my page',write);
    const refresh=()=>{next.disabled=!ready(page,'plan');};
    function usePicture(index) {
      changePage(page,'picture',index);
      art.replaceChildren(picture(index));
      [...options.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
      refresh();
    }
    brief.pictures.forEach(([name],i)=>options.append(chip(name,()=>usePicture(i),i===page.text.picture)));
    usePicture(page.text.picture);
    panel.append(el('p','maker-guide',brief.aim),art,options,
      el('p','maker-help','Pick a picture. Jot one idea in each box.'),
      field('idea',brief.notes[0],refresh),field('ending',brief.notes[1],refresh),
      actions(button('outline-btn','Page menu',choose),next),notice());
  }

  function write() {
    const panel=screen(brief.name+' · 2. Write');
    const next=button('primary-btn','Read and edit',()=>{
      if(reviewPage(page)) edit();
    });
    const refresh=()=>{next.disabled=!ready(page,'write');};
    panel.append(el('p','maker-guide',brief.aim),field('title','Title',refresh),picture(page.text.picture),
      field('caption','Caption for your picture',refresh),el('p','maker-help',brief.tip));
    ['first','second'].forEach((key,i)=>{
      const idea=page.text[i?'ending':'idea'];
      panel.append(el('p','maker-note','Your note: '+idea),field(key,'Paragraph '+(i+1)+': '+brief.prompts[i],refresh,4));
    });
    panel.append(actions(button('outline-btn','Plan',plan),next),notice());
    refresh();
  }

  function copy(text) {
    const sheet=el('article','maker-sheet');
    const figure=el('figure','');
    figure.append(picture(text.picture),el('figcaption','',text.caption.trim()));
    sheet.append(el('h4','',text.title.trim()),figure,el('p','',text.first.trim()),el('p','',text.second.trim()));
    return sheet;
  }

  function edit() {
    const panel=screen(brief.name+' · 3. Review');
    const preview=el('div','');
    preview.setAttribute('aria-live','polite');
    const versions=el('div','maker-choices');
    const checks=el('div','maker-briefs');
    const next=button('primary-btn','Make reader copy',reader);
    const revise=button('outline-btn','Edit words',write);
    function refresh() {
      [...checks.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(page.review[i])));
      next.disabled=!ready(page,'edit');
    }
    function show(first) {
      [...versions.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===(first?0:1))));
      preview.replaceChildren(copy(first?page.original:page.text));
      checks.hidden=next.hidden=revise.hidden=first;
    }
    panel.append(el('p','maker-guide',brief.review));
    if(revised(page)) {
      versions.append(chip('First draft',()=>show(true),false),chip('Current page',()=>show(false),true));
      panel.append(versions);
    }
    ['I checked the order, picture and caption.','I checked tense, spelling and punctuation.'].forEach((line,i)=>{
      const b=chip(line,()=>{
        page.review[i]=!page.review[i];
        refresh();
      },page.review[i]);
      checks.append(b);
    });
    panel.append(preview,revise,el('p','maker-help','Reread your page. Fix anything that needs it, then tap both checks on the current page.'),checks,next);
    refresh();
    show(false);
  }

  function saveWords() {
    const text=pageWords(page);
    if(text===null) return;
    // A deliberate local download, not a public post or a saved profile.
    const link=el('a','');
    const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
    link.href=url;
    link.download='Little-Thinkers-page.txt';
    link.hidden=true;
    root.append(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  }

  function reader() {
    if(!ready(page,'edit')) return;
    const panel=screen('Reader copy');
    panel.append(copy(page.text),el('p','maker-guide',brief.ask),
      el('p','maker-help','The star is for finishing, not a writing score. Save the words with a picture description before leaving.'),
      actions(button('outline-btn','Edit again',write),button('primary-btn','Save words (.txt)',saveWords)),
      button('maker-return','Page menu',choose));
    if(!page.earned) {
      page.earned=true;
      onComplete?.({game:'stitch',activity:'writing'});
    }
  }
  return choose;
}
