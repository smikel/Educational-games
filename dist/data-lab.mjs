// All records are fictional and generated in memory. No surveys or student data leave the game.
import {mountJourney} from './year3-maths.mjs';

const animals=['Fox','Bee','Owl'],ratings=['Low','Mid','High'],pods=['0','1','2'];
export const frequencies=(entries,labels)=>labels.map(v=>entries.filter(item=>item===v).length);
export function modeLabels(labels,counts) {
  const max=Math.max(...counts);
  return labels.filter((_,i)=>max>0 && counts[i]===max);
}
// A zero-height column is not an observation. Compare values, not bar heights.
export function observedRange(labels,counts) {
  const observed=labels.map(Number).filter((_,i)=>counts[i]>0);
  return observed.length?Math.max(...observed)-Math.min(...observed):null;
}
// Keep the first valid response on each ticket. A missing value is NOT a zero.
export function checkRecords(records,labels) {
  const used=new Set(),reject=[],entries=[];
  records.forEach(([ticket,value],i)=>{
    if(used.has(ticket) || !labels.includes(value)) reject.push(i);
    else {used.add(ticket); entries.push(value);}
  });
  return {reject,counts:frequencies(entries,labels)};
}

const integers = (min,max) => Array.from({length:max-min+1}, (_,i)=>i+min);
const triples = values => values.flatMap(a=>values.flatMap(b=>values.map(c=>[a,b,c])));
const same = (a,b) => a.join(',')===b.join(',');
function withBounds(items,first,last) {
  return [first, ...items.filter(item=>!same(item,first)&&!same(item,last)), last];
}
const pictureTables = withBounds(triples(integers(1,4)).flatMap(levels =>
  integers(1,5).filter(step=>!same(levels,[1,2,3])||step!==2)
    .map(step=>[step,...levels])),[2,1,2,1],[2,2,1,1]);
const columnTables = withBounds(triples(integers(1,4)).flatMap(levels =>
  integers(2,6).map(step=>[step,...levels])),[2,1,2,3],[6,3,1,2]);
const publishTables = withBounds(triples(integers(0,8)).filter(counts=>
  counts.filter(n=>n%2===1).length===1),[4,5,8],[6,4,7]);
const classTables = integers(1,4).flatMap(flat=>integers(3,6).flatMap(peak=>
  Array.from({length:peak**4},(_,i)=>{
    const outer=Array.from({length:4},(_,j)=>Math.floor(i/peak**j)%peak);
    return outer.reduce((sum,n)=>sum+n,peak)===flat*5 ? [flat,outer[0],outer[1],peak,outer[2],outer[3]] : null;
  }).filter(Boolean)
));
const peakTables = withBounds(classTables,[2,1,1,6,1,1],[2,1,2,4,2,1]);
const pollTables = triples(integers(1,8)).filter(counts=>
  counts.reduce((a,b)=>a+b)>=7 && counts.reduce((a,b)=>a+b)<=12 &&
  counts.filter(n=>n===Math.max(...counts)).length===1
);
function shuffle(items,rng) {
  const copy=[...items];
  for(let i=copy.length-1;i>0;i--) {
    const j=Math.floor(rng()*(i+1));
    [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return copy;
}

export function makeDataRound(year=3,rng=Math.random) {
  const one=xs=>xs[Math.floor(rng()*xs.length)];
  const flip=()=>rng()>=.5;
  function collect(title,labels,indices,practice=false) {
    const entries=indices.map(i=>labels[i]);
    return {kind:'collect',title,labels,entries,counts:frequencies(entries,labels),practice};
  }
  function build(survey,picture,step=1,extra={}) {
    return {kind:'build',title:survey.title,labels:survey.labels,counts:survey.counts,picture,step,...extra};
  }
  function paired(topic,labels,a,b) {
    const swap=flip();
    return {kind:'paired',topic,labels,groups:swap?[b,a]:[a,b]};
  }
  function audit(title,labels,rows,practice=false) {
    const records=rows.map(([id,index])=>[id,labels[index]??'Blank']);
    return {kind:'audit',title,labels,records,...checkRecords(records,labels),practice};
  }
  function claim(unit,accurate,practice=false) {
    return {kind:'claim',labels:['Fox','Owl'],floor:unit*4,counts:[unit*5,unit*6],accurate,practice};
  }
  if(year===6) return [
    claim(10,false,true),
    paired('scores',['1','2','3','4','5'],one([[0,2,4,2,0],[0,4,2,2,0],[0,2,2,4,0]]),one([[1,1,1,1,4],[4,1,1,1,1]])),
    paired('jumps',['1','1.5','2','2.5','3'],one([[0,3,3,2,0],[0,2,2,4,0]]),one([[1,2,1,3,1],[1,3,3,1,0]])),
    paired('ratings',ratings,one([[1,2,5],[2,2,4]]),one([[4,3,1],[2,5,1]])),
    claim(one([4,6,8]),flip()),
    {kind:'sample',club:one(['bike','music','chess']),votes:one([7,8,9])}
  ];
  if(year===5) {
    const ordinal=audit('Trail ratings',ratings,one([
      [['A',0],['B',1],['C',1],['B',2],['D',-1],['E',2],['F',1],['G',2]],
      [['A',1],['B',2],['C',-1],['D',2],['H',1],['A',1],['E',0],['F',2]]
    ]));
    const counts=one([[1,2,5,2,1],[5,3,2,1,0],[0,1,2,3,5]]);
    return [
      audit('Favourite animal',animals,[['A',0],['B',1],['A',0],['C',1]],true),
      ordinal,
      collect('Pods per plant',pods,one([[0,2,1,1,1,0],[2,0,2,1,2,0],[1,0,2,0,1,0]])),
      build(ordinal,false),
      {kind:'shape',title:'Flowers per plant',labels:['1','2','3','4','5'],counts},
      audit('Favourite animal',animals,one([
        [['A',1],['B',2],['C',0],['D',2],['E',-1],['A',1],['F',2]],
        [['A',1],['B',0],['C',-1],['D',0],['B',0],['E',2],['F',0]]
      ]))
    ];
  }
  if(year===4) {
    const polls=shuffle(one(pollTables).flatMap((count,i)=>Array(count).fill(i)),rng);
    const poll=collect('Animal votes',animals,polls);
    const [iconKey,...iconLevels]=one(pictureTables);
    const [step,...levels]=one(columnTables);
    const [flat,...peak]=one(peakTables);
    const counts=iconLevels.map(n=>n*iconKey);
    const tallest=Math.max(...iconLevels);
    const even=Array(5).fill(flat);
    return [
      build({title:'Sticker votes',labels:animals,counts:[2,4,6]},true,2,{practice:true}),
      poll,
      build({title:'Sticker votes',labels:animals,counts},true,iconKey,{setKey:tallest}),
      build({title:'Plants by pod count',labels:pods,counts:levels.map(n=>n*step)},false,step),
      {kind:'publish',labels:animals,counts:one(publishTables)},
      {kind:'paired',topic:'shape',labels:['1','2','3','4','5'],groups:peak[2]%3===0?[peak,even]:[even,peak]}
    ];
  }
  const visits=collect('Animal visits',animals,one([[0,1,0,2,0,1],[0,2,2,0,1,2],[2,1,1,0,0,1]]));
  const walks=collect('Shells per walk',pods,one([[1,2,1,1,0,2],[1,0,0,0,2,2],[0,1,2,2,0,2]]));
  return [
    collect('Animal visits',animals,[0,2,0],true),
    visits,
    build(visits,true),
    walks,
    build(walks,false),
    {kind:'repair',labels:animals,counts:visits.counts,changed:visits.counts.indexOf(one([3,2]))}
  ];
}

// All chart labels and values come from the static task generator. Marks are
// visual, not touch targets. Paired series use both position and colour.
function chart(host,labels,groups,{picture=false,step=1,top=5,base=0}={}) {
  const paired=groups.length===2;
  const x=i=>31+(i+.5)*262/labels.length;
  const y=n=>128-(n-base)*112/(top-base);
  const h=(top-base)/step;
  const alt=groups.map((values,g)=>(paired?(g?'B: ':'A: '):'')+
    labels.map((l,i)=>l+' '+values[i]+(picture?' stars':'')).join(', ')).join('. ');
  host.setAttribute('role','img');
  host.setAttribute('aria-label',(picture?'Pictures':('Columns starting at '+base))+'. '+alt);
  const grid=picture?'':Array.from({length:h+1},(_,i)=>{
    const v=base+i*step;
    return '<path d="M31 '+y(v)+'H293" stroke="#a1b6ae"/><text x="15" y="'+(y(v)+5)+'">'+v+'</text>';
  }).join('');
  const marks=labels.map((label,i)=>{
    const bars=groups.map((counts,g)=>{
      const count=counts[i];
      if(picture) return Array.from({length:count},(_,j)=>
        '<path transform="translate('+x(i)+' '+(116-23*j)+')" d="M0-10 3-3 10-3 5 2 6 9 0 5-6 9-5 2-10-3-3-3Z" fill="#ffbe4a" stroke="#965123" stroke-width="1.3"/>').join('');
      const left=x(i)+(paired?(g?1:-19):-15);
      return '<rect x="'+left+'" y="'+y(count)+'" width="'+(paired?18:30)+'" height="'+(128-y(count))+'" fill="'+(g?'#984781':'#226757')+'"/>';
    }).join('');
    return bars+'<text x="'+x(i)+'" y="148">'+label+'</text>';
  }).join('');
  host.innerHTML='<svg aria-hidden="true" viewBox="0 0 300 156" text-anchor="middle">'+grid+marks+'</svg>';
}

export function renderData(q,change,{element,button,optionsGroup}) {
  const board=element('div','y3-board dl-board');
  const frame=()=>element('div','dl-chart');
  const note=text=>board.append(element('p','y3-coach',text));
  const label=text=>board.append(element('span','y3-label',text));
  const row=(...children)=>{
    const box=element('div','y3-row');
    box.append(...children);
    board.append(box);
    return box;
  };
  const picks=[];
  let active=()=>true,prompt,tip,why,check;
  const refresh=()=>change(active() && picks.every(v=>v!=null));
  function ask(title,choices,long=false) {
    const index=picks.push(null)-1;
    label(title);
    const choicesRow=optionsGroup(title,choices,String,value=>{picks[index]=value;refresh();});
    if(long) choicesRow.classList.add('dl-wide');
    board.append(choicesRow);
  }
  const {labels,counts}=q;
  const result=(ok,message=tip)=>({ok,message});
  const table=(values,title)=>{
    if(title) label(title);
    const block=element('div','dl-totals');
    labels.forEach((name,i)=>{
      const cell=element('span','',name+' ');
      cell.append(element('strong','',values[i]));
      block.append(cell);
    });
    board.append(block);
    return block;
  };
  if(q.kind==='collect') {
    const raw=q.entries;
    const records=raw.map(()=>null),history=[];
    const mode=modeLabels(labels,counts)[0];
    let index=0;
    prompt=q.title+': record each card in the tally below.';
    tip='Read the outlined card. Tap the matching tally button once. A zero counts as a real observation.';
    why=labels.map((l,i)=>l+': '+counts[i]).join(', ')+'. The most common entry is '+mode+'.';
    const strip=element('div','dl-cards');
    const cards=raw.map((entry,i)=>{
      const tile=button(entry,()=>{index=i;update();});
      strip.append(tile);
      return tile;
    });
    board.append(strip);
    const status=element('div','dl-status');
    status.setAttribute('aria-live','polite');
    board.append(status);
    const pads=labels.map(name=>button('',()=>{
      if(index<0) return;
      history.push([index,records[index]]);
      records[index]=name;
      index=records.indexOf(null);
      update();
    }));
    row(...pads);
    const undo=button('Undo',()=>{
      const [i,value]=history.pop();
      records[i]=value;
      index=i;
      update();
    });
    row(undo);
    ask('Most common entry?',labels);
    note(q.practice?'Tap Fox, Owl, Fox below the cards. Fox appears twice, so choose Fox.':
      'Use the buttons with tallies. Tap an earlier card to change its entry.');
    active=()=>!records.includes(null) && index<0;
    function update() {
      const totals=frequencies(records,labels);
      cards.forEach((card,i)=>{
        card.setAttribute('aria-pressed',String(i===index));
        card.setAttribute('aria-label','Card '+(i+1)+': '+raw[i]+(records[i]!=null?', recorded '+records[i]:''));
        card.replaceChildren(element('span','',raw[i]),
          element('small','dl-recorded',records[i]!=null?'→ '+records[i]:'Card '+(i+1)));
      });
      status.textContent=index<0?'All recorded':('Card '+(index+1)+' of '+raw.length+' · '+raw[index]);
      pads.forEach((pad,i)=>{
        const n=totals[i];
        pad.disabled=index<0;
        pad.setAttribute('aria-label','Record '+labels[i]+', current count '+n);
        const tally=element('span','dl-tally');
        if(!n) tally.textContent='–';
        else {
          if(n>=5) tally.append(element('span','dl-five','||||'));
          tally.append('|'.repeat(n%5));
        }
        pad.replaceChildren(element('span','',labels[i]+' · '+n),tally);
      });
      undo.disabled=history.length===0;
      refresh();
    }
    update();
    check=()=>{
      const wrong=records.findIndex((v,i)=>v!==raw[i]);
      if(wrong!==-1) {
        index=wrong;
        update();
        return result(false,'Check card '+(wrong+1)+' again. It shows '+raw[wrong]+'. Fix just that tally.');
      }
      return result(picks[0]===mode,'Your tallies are right. Pick the entry with the greatest count.');
    };
  } else if(q.kind==='build') {
    const levels=labels.map(()=>0),view=frame();
    const picture=q.picture;
    const key=picture?'star':'step';
    prompt=picture?'Build the picture graph to match the table.':'Build columns to match the table.';
    tip='Each '+key+' stands for '+q.step+'. Divide each count by '+q.step+' to find how many to add.';
    why=labels.map((name,i)=>name+': '+(counts[i]/q.step)+' × '+q.step+' = '+counts[i]).join('. ')+'.';
    table(counts,q.title);
    if(q.setKey) {
      const keys=[1,2,4].includes(q.step)?[1,2,4]:[2,q.step,q.step+1];
      ask('Tallest pile: '+q.setKey+' '+(q.setKey===1?'star':'stars')+'. Votes per star?',keys);
    }
    else label('One '+key+' = '+q.step);
    board.append(view);
    function control(i,d) {
      const b=button(d===1?'+':'−',()=>{levels[i]+=d;update();});
      b.setAttribute('aria-label',(d===1?'Add ':'Remove ')+labels[i]);
      return b;
    }
    const add=labels.map((_,i)=>control(i,1)),remove=labels.map((_,i)=>control(i,-1));
    row(...add);
    row(...remove);
    if(q.practice) note('Each star is worth two votes. Tap + once under Fox, twice under Bee and three times under Owl.');
    else note('Tap + or − under each label to adjust its '+(picture?'stars.':'height.'));
    active=()=>levels.some(n=>n>0);
    function update() {
      chart(view,labels,[levels.map(n=>picture?n:n*q.step)],{picture,step:q.step,top:4*q.step});
      levels.forEach((n,i)=>{add[i].disabled=n===4;remove[i].disabled=n===0;});
      refresh();
    }
    update();
    check=()=>{
      if(q.setKey && picks[0]!==q.step) return result(false,'Divide the biggest count ('+Math.max(...counts)+') by the stars in the tallest pile ('+q.setKey+').');
      const wrong=levels.findIndex((v,i)=>v*q.step!==counts[i]);
      return wrong===-1?result(true):result(false,'Check '+labels[wrong]+'. '+levels[wrong]+' × '+q.step+' = '+levels[wrong]*q.step+'. You need '+counts[wrong]+'.');
    };
  } else if(q.kind==='repair'||q.kind==='publish') {
    const publish=q.kind==='publish';
    const shown=['Pictures','Columns'],seen=new Set();
    const wrong=publish?counts.findIndex(v=>v%2):q.changed;
    const key=publish?2:1;
    const picture=counts.map(n=>Math.floor(n/key));
    const bars=counts.map((n,i)=>n-Number(!publish && i===wrong));
    const view=frame();
    prompt=publish?'Pick a graph that shows every vote exactly. No half stars allowed.':
      'The pictures are correct. Which column is missing one visit?';
    tip=publish?'Each whole star is worth two votes. An odd total needs half a star.':'Look at each label in both views. Which pile has one more star than its column?';
    why=publish?counts[wrong]+' votes cannot be shown with whole stars worth two. The columns show the exact totals.':
      labels[wrong]+' needs '+counts[wrong]+' visits, not '+bars[wrong]+'. Both graphs should tell the same story.';
    if(publish) table(counts,'Votes');
    const keyText=element('p','dl-status');
    const toggle=optionsGroup('View graph',shown,String,name=>{
      const stars=name===shown[0];
      seen.add(name);
      chart(view,labels,[stars?picture:bars],{picture:stars,top:publish?8:4,step:publish?2:1});
      keyText.textContent=stars?'One star = '+key+(publish?' votes':' visit'):'Read the column heights.';
      refresh();
    });
    board.append(toggle,keyText,view);
    note('Look at Pictures and Columns before you check.');
    active=()=>seen.size===2;
    toggle.firstElementChild.click();
    if(publish) ask('Which graph is exact?',['Picture graph','Column graph']);
    ask(publish?'Which vote needs half a star?':'Fix this label',labels);
    if(!publish) ask('Correct height?',[1,2,3]);
    check=()=>result(publish?picks[0]==='Column graph' && picks[1]===labels[wrong]:
      picks[0]===labels[wrong] && picks[1]===counts[wrong]);
  } else if(q.kind==='audit') {
    const reject=new Set();
    const mode=modeLabels(labels,counts)[0];
    prompt=q.title+': cross out blanks and repeated tickets. Keep the first valid vote for each letter.';
    tip='Read left to right. Keep a letter once. A blank is not a vote. Count only the cards still in play.';
    why='Exclude cards '+q.reject.map(i=>i+1).join(' and ')+'. '+mode+' has the most valid votes ('+Math.max(...counts)+').';
    const strip=element('div','dl-cards dl-tickets');
    board.append(strip);
    active=()=>reject.size>0;
    q.records.forEach(([id,value],i)=>{
      const card=button('',()=>{
        if(reject.has(i)) reject.delete(i); else reject.add(i);
        card.setAttribute('aria-pressed',String(reject.has(i)));
        refresh();
      });
      card.setAttribute('aria-label','Ticket '+(i+1)+', '+id+' '+value);
      card.setAttribute('aria-pressed','false');
      card.append(element('small','',String(i+1)),element('span','',id+' · '+value));
      strip.append(card);
    });
    ask('Mode after cleaning?',labels);
    note(q.practice?'Tap the second A (card 3). Then only one Fox and two Bees count. Choose Bee.':
      'Tap again to keep a card. The mode is the most frequent valid answer.');
    check=()=>{
      const exact=q.reject.length===reject.size && q.reject.every(i=>reject.has(i));
      return exact?result(picks[0]===mode,'The records are clean. Now find the most common answer.'):result(false);
    };
  } else if(q.kind==='shape') {
    const view=frame();
    prompt='How many flowers do plants usually have? Read the mode and describe the shape.';
    label('Flowers per plant · height = number of plants');
    chart(view,labels,[counts]);
    board.append(view);
    const mode=modeLabels(labels,counts)[0];
    const shapes=['Peak at the low end','Peak in the middle','Peak at the high end'];
    const shape=shapes[labels.indexOf(mode)/2];
    ask('Mode in flowers?',labels);
    ask('Which pattern fits?',shapes,true);
    tip='The mode is the label below the tallest bar, not its height. Where is that peak?';
    why='The tallest bar is at '+mode+'. '+shape+'. The height tells how many plants have that flower count.';
    check=()=>result(picks[0]===mode && picks[1]===shape);
  } else if(q.kind==='paired') {
    const view=frame();
    const [a,b]=q.groups;
    const names=['A','B'];
    let target,number,description;
    if(q.topic==='shape') {
      prompt='Two classes scored a puzzle out of five. Which class has a middle peak?';
      description='Score · height = pupils';
      target=q.groups.findIndex(series=>new Set(series).size>1);
      number=q.groups[target][2];
      tip='A peak is taller than the bars beside it. One class has equal counts all the way across.';
      why='Class '+names[target]+' has '+number+' pupils at score 3. The other class has '+q.groups[1-target][2]+' pupils at every score.';
    } else if(q.topic==='ratings') {
      prompt='Which camp had more High ratings?';
      description='Rating · height = campers';
      target=a[2]>b[2]?0:1;
      number=Math.abs(a[2]-b[2]);
      tip='Compare just the two bars at High. Then subtract the smaller count.';
      why='Camp '+names[target]+' leads by '+number+' High ratings. Each camp has eight replies.';
    } else {
      const jumps=q.topic==='jumps';
      const ranges=q.groups.map(series=>observedRange(labels,series));
      target=ranges.indexOf(jumps?Math.max(...ranges):Math.min(...ranges));
      prompt=jumps?'Which team has the larger range of jump lengths?':'Which team’s scores have the smaller range?';
      description=jumps?'Jump length (m) · height = jumps':'Score · height = players';
      number=jumps?ranges[target]:modeLabels(labels,q.groups[target])[0];
      tip='Ignore empty bars. Range is the largest observed value minus the smallest. The mode is the value under the tallest bar.';
      why='Range: A = '+ranges[0]+', B = '+ranges[1]+(jumps?' metres.':' points. Team '+names[target]+' has mode '+number+'.');
    }
    label(description);
    chart(view,labels,q.groups,{top:q.topic==='shape'?6:5});
    board.append(view);
    const legend=element('div','dl-key');
    legend.append(element('span','','A · left'),element('span','','B · right'));
    board.append(legend);
    ask('Choose a group',names);
    const questions={
      shape:['How many pupils at its peak?',number%2===0?[2,4,6]:[3,5,6]],
      ratings:['How many more High ratings?',[2,3,4]],
      scores:['Mode of that team?',labels],
      jumps:['Range of that team (m)?',[1,1.5,2]]
    };
    ask(...questions[q.topic]);
    const otherMode=q.topic==='ratings'?modeLabels(labels,q.groups[1-target])[0]:null;
    if(otherMode) {
      ask('Where does the other camp peak?',ratings);
      why+=' The other camp peaks at '+otherMode+'.';
    }
    check=()=>{
      if(picks[0]!==names[target] || picks[1]!==number) return result(false);
      return result(!otherMode || picks[2]===otherMode,'The counts are right. Find the other camp’s tallest bar.');
    };
  } else if(q.kind==='claim') {
    const view=frame();
    const gap=counts[1]-counts[0];
    prompt='Park News: “Owls got '+(q.accurate?gap+' more votes than':'twice as many votes as')+' foxes.” Check the headline.';
    tip='Read the numbers, not just the visible heights. For twice as many, double the Fox total.';
    why='A scale starting at '+q.floor+' makes the Owl column look twice as tall. The actual difference is '+counts[1]+' − '+counts[0]+' = '+gap+'.';
    let restored=false;
    const axis=element('div','dl-status');
    const draw=()=>{
      const base=restored?0:q.floor;
      axis.textContent='Votes · scale starts at '+base;
      chart(view,labels,[counts],{base,top:counts[1],step:restored?gap:gap/2});
    };
    active=()=>restored;
    draw();
    board.append(axis,view);
    const reset=button('Show from zero',()=>{
      restored=!restored;
      reset.textContent=restored?'See cropped scale':'Show from zero';
      draw();refresh();
    });
    row(reset);
    note(q.practice?'Show from zero. Owl has 60 votes, Fox has 50. Not double: 10 more. Choose No and 10.':
      'Show the full scale from zero before checking.');
    ask('Is the headline correct?',['Yes','No']);
    ask('Actual difference in votes?',[gap/2,gap,2*gap]);
    check=()=>result(picks[0]===(q.accurate?'Yes':'No') && picks[1]===gap);
  } else if(q.kind==='sample') {
    const pct=q.votes*10;
    const club=q.club+' club';
    prompt='School News: “'+pct+'% of our school wants a new '+club+' room.”';
    tip='Who actually answered? People already in the club may be more interested than other pupils.';
    why='Only club members were asked. For a school-wide claim, sample pupils at random across the school.';
    const summary=element('p','dl-story','The reporter asked 10 '+club+' members. '+q.votes+' said yes.');
    board.append(summary);
    const group='The ten members asked';
    const answers=['The whole school',group,'All club members'];
    ask('Who does the '+pct+'% describe?',q.votes===8?[group,answers[2],answers[0]]:answers,true);
    const method='Pick randomly across all classes';
    const choices=[method,'Ask the same club twice','Ask only my friends'];
    ask('A fairer way to ask the school?',q.votes===7?choices:choices.reverse(),true);
    check=()=>result(picks[0]===group && picks[1]===method);
  }
  refresh();
  return {board,prompt,tip,why,check};
}

export function mountDataLab(host,options={}) {
  return mountJourney(host,'data-lab',rng=>makeDataRound(options.year,rng),renderData,options);
}
