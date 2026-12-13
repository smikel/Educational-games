import {sceneArt} from './english-studio-story-art.mjs';
import {checkPicture,checkPictureEvidence} from './english-studio-story-rounds.mjs';

function picture(q,el) {
  const frame=el('div','story-scene');
  frame.setAttribute('role','img');
  function draw([place,pose]) {
    // Fixed local paths only, keyed by known place, year and two layer IDs.
    frame.innerHTML=sceneArt(q.year,q.place,place,pose);
    frame.setAttribute('aria-label',[
      {wood:'Forest',shore:'Seashore',orchard:'Orchard'}[q.place],
      q.setting[place] || 'choose a scene detail',
      pose===null?'Pip the rabbit waits':'Pip: '+q.poses[pose]
    ].join('. '));
  }
  return {frame,draw};
}

function focus(node) {
  node.tabIndex=-1;
  node.focus({preventScroll:true});
  const rect=node.getBoundingClientRect();
  if (rect.top<80 || rect.bottom>node.ownerDocument.documentElement.clientHeight-12) {
    node.scrollIntoView({block:'center'});
  }
}

export function showStory(q,{root,status,modes,el,button,active,onAttempt,finishPage}) {
  const layers=[null,null];
  let assisted=false,solved=false;
  const title=el('h3','english-question',q.title);
  const brief=el('p','story-brief',q.brief || 'Draw the place and Pip to match the words.');
  const opening=el('p','story-lines',q.text);
  const {frame,draw}=picture(q,el);
  const canvas=el('div','story-canvas');
  const voice=el('p','story-voice');
  voice.setAttribute('aria-live','polite');
  canvas.append(opening,frame);
  if (q.voices) canvas.append(voice);
  const controls=el('div','story-layers');
  const feedback=el('p','english-feedback');
  feedback.setAttribute('role','status');
  const actions=el('div','game-actions');

  function help(note,wrong=false) {
    assisted=true;
    feedback.className='english-feedback help';
    feedback.textContent=note;
    if (wrong) onAttempt?.(false);
    focus(feedback);
  }
  const hint=button('outline-btn','Hint',()=>{
    if (!active() || solved) return;
    const [a,b]=q.target;
    if (layers[0]!==a) help('Start with the scene: '+q.setting[a]+'.');
    else if (layers[1]!==b) help(q.voices?'Try this line: '+q.voices[b]:'Pip looks like this: '+q.poses[b]+'.');
    else help('Look for both clues: '+q.setting[a]+' and '+q.poses[b].toLowerCase()+'.');
  });

  function evidence() {
    const prompt=el('h3','story-ask',q.voices?'Which clues show what happens to the tension?':'Which clues explain the mood?');
    controls.replaceChildren(prompt);
    controls.className='story-evidence';
    feedback.textContent='';
    actions.replaceChildren(hint);
    const options=el('div','studio-captions');
    q.choices.forEach(value=>{
      const pick=button('studio-answer',value,()=>{
        if (!active() || solved) return;
        const result=checkPictureEvidence(q,layers,value);
        if (!result.ready) return;
        if (!result.correct) {
          pick.disabled=true;
          help('Check both clues. The picture shows '+q.setting[layers[0]].toLowerCase()+' and Pip '+q.poses[layers[1]].toLowerCase()+'.',true);
          return;
        }
        solved=true;
        controls.replaceChildren();
        feedback.className='english-feedback solved';
        feedback.textContent=q.answer;
        finishPage(assisted,actions);
      });
      options.append(pick);
    });
    controls.append(options);
    focus(prompt);
  }

  const check=button('primary-btn','Check picture',()=>{
    if (!active() || solved || check.disabled) return;
    const result=checkPicture(q,layers);
    if (!result.ready) return;
    if (!result.correct) {
      check.disabled=true;
      help((result.miss===0?'Adjust the scene: ':'Try a different reaction: ')+result.clue,true);
      return;
    }
    brief.remove();
    evidence();
  });
  const groups=[q.setting,q.voices||q.poses].map((labels,i)=>{
    const group=el('div','story-pair');
    group.setAttribute('role','group');
    group.setAttribute('aria-label',i===0?'Choose a scene detail':q.voices?'Choose Pip’s next line':'Choose Pip’s pose');
    q.order[i].forEach(index=>{
      const pick=button('story-edit',labels[index],()=>{
        if (!active() || solved) return;
        modes?.remove();
        layers[i]=index;
        paint();
      });
      pick.setAttribute('aria-label',labels[index]);
      group.append(pick);
    });
    controls.append(group);
    return group;
  });

  function paint() {
    draw(layers);
    if (q.voices) voice.textContent=q.voices[layers[1]] || 'What will Pip say?';
    groups.forEach((group,i)=>[...group.children].forEach((node,j)=>{
      node.setAttribute('aria-pressed',String(layers[i]===q.order[i][j]));
    }));
    feedback.textContent='';
    check.disabled=!checkPicture(q,layers).ready;
  }
  actions.append(hint,check);
  root.replaceChildren(status);
  if (modes) root.append(modes);
  if (q.practice) root.append(el('p','english-coach',q.voices?
    'Tension means wondering what happens next. Try both pictures and both replies before checking.':
    'Mood is how a scene feels. Tap a setting and a pose. Try a swap to see the mood change.'));
  root.append(title,brief,canvas,controls,feedback,actions);
  paint();
  focus(status);
}

export function storyAlbum(round,el,button) {
  const album=el('div','story-album');
  const tabs=el('div','studio-gallery');
  const page=el('article','story-canvas');
  page.setAttribute('aria-live','polite');
  function open(i) {
    [...tabs.children].forEach((tile,j)=>tile.setAttribute('aria-pressed',String(i===j)));
    const q=round[i];
    const {frame,draw}=picture(q,el);
    draw(q.target);
    page.replaceChildren(el('p','story-lines',q.text),frame);
    if (q.voices) page.append(el('p','story-voice',q.voices[q.target[1]]));
    page.append(el('p','story-caption',q.answer));
  }
  round.forEach((q,i)=>{
    const tile=button('story-tile','',()=>open(i));
    tile.setAttribute('aria-label',q.title);
    const {frame,draw}=picture(q,el);
    draw(q.target);
    tile.append(frame,el('span','',q.title));
    tabs.append(tile);
  });
  album.append(tabs,page);
  open(round.length-1);
  return album;
}
