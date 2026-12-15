import { practiceRound } from './practice-round.mjs';
import { makePostRound, checkPost, finalCopy, otherReader } from './english-post-rounds.mjs';
import { makePostMaps } from './english-post-map-rounds.mjs';
import { showPostMap, readPostMap } from './english-post-map.mjs';
import { studioArt } from './english-studio-art.mjs';

const lessons = {
  3: 'Look for who needs each note. Then choose one stamp for the job both notes do.',
  4: 'A report gives facts. A story sets up a problem. An appeal asks for support. Make the start and end fit the job.',
  5: 'Cut a line that gets in the way. Choose an ending, then explain what it does for this reader.',
  6: 'A new audience can change where a text starts and how it ends. Keep the middle fact. Check how both edits work together.'
};

export function mountPost(host, {year = 3, rng = Math.random, onRoundStart, onAttempt, onComplete} = {}) {
  const doc = host.ownerDocument;
  const make = (tag, cls, text = '') => {
    const node = doc.createElement(tag);
    node.className = cls;
    node.textContent = text;
    return node;
  };
  const button = (cls, text, run) => {
    const node = make('button', cls, text);
    node.type = 'button';
    node.addEventListener('click',()=>{ if (host.contains(root) && root.contains(node) && !node.disabled) run(); });
    return node;
  };
  const root = make('section','english-game post-game');
  root.setAttribute('aria-label','Bunny Post');
  const stamp = i => {
    const node = make('span','post-art');
    node.setAttribute('aria-hidden','true');
    node.innerHTML = studioArt(['flower','cat','frog','bunny'][i]); // Fixed local miniatures.
    return node;
  };
  function focus(node) {
    node.tabIndex = -1;
    node.focus({preventScroll:true});
    const rect = node.getBoundingClientRect();
    if (rect.top < 80 || rect.bottom > doc.documentElement.clientHeight - 20) {
      node.scrollIntoView({block:'center'});
    }
  }

  let round, index, firstTry, sent, mapping=false;

  // Switch before making the first edit or after a full round. No half-sent
  // letter or completed check is lost by changing activities.
  function paths() {
    const modes = make('div','post-paths');
    modes.setAttribute('role','group');
    modes.setAttribute('aria-label','Bunny Post activities');
    ['Deliver letters','Map a whole text'].forEach((label,i)=>{
      const tab=button('post-path',label,()=>{
        mapping=Boolean(i);
        start();
      });
      tab.disabled=mapping===Boolean(i);
      tab.setAttribute('aria-pressed',String(tab.disabled));
      modes.append(tab);
    });
    return modes;
  }
  const supportsMaps = year===3 || year===5;
  function copy(i) {
    return mapping ? [readPostMap(round[i],make)] : sent[i].map(s=>make('p','',s));
  }
  function start() {
    if (!host.contains(root)) return;
    round = mapping ? makePostMaps(year,rng) : practiceRound(() => makePostRound(year,rng));
    index = firstTry = 0;
    sent = [];
    onRoundStart?.();
    show();
  }

  function finish() {
    const total = sent.length - 1;
    const title = make('h2','','Bunny’s postbag');
    const bag = make('div','english-end prompt-card');
    const collection = make('div','post-album');
    const preview = make('div','post-sheet post-copy');
    preview.setAttribute('aria-live','polite');
    function open(i) {
      [...collection.children].forEach((node,n)=>node.setAttribute('aria-pressed',String(i===n)));
      preview.replaceChildren(...copy(i));
      if (mapping) preview.append(make('p','post-caption',round[i].answer));
    }
    round.forEach((q,i) => {
      const tile = button('post-tile','',()=>open(i));
      tile.append(stamp(i), make('span','',q.topic));
      collection.append(tile);
    });
    bag.append(title,make('p','',firstTry+' of '+total+' checks solved without help. Tap a stamp to read your work.'),collection);
    open(sent.length-1);
    root.replaceChildren(bag,preview,button('primary-btn','Play again',start));
    if (supportsMaps) root.append(paths());
    onComplete?.({game:'post',total,solved:total,firstTry});
    focus(title);
  }

  function show() {
    const task = round[index];
    const draft = {};
    const modes = task.practice && supportsMaps ? paths() : null;
    let field = task.fields?.[0], assisted = false, solved = false, original = year === 6;
    const active = () => host.contains(root) && round[index] === task;
    const status = make('div','play-status',task.practice ? 'Practice' : 'Check '+index+' of '+(round.length-1));
    const dots = make('span','math-progress');
    dots.setAttribute('aria-hidden','true');
    round.forEach((_,n) => dots.append(make('i', n < index ? 'done' : n === index ? 'active' : '')));
    status.append(dots);
    const title = make('h3','english-question',task.topic);
    const brief = make('p','post-brief',task.brief);
    const sheet = make('div','post-sheet');
    const feedback = make('p','english-feedback');
    feedback.setAttribute('role','status');
    const tray = make('div','post-tray');
    const controls = make('div','game-actions');
    function deliver(lines) {
      if (!active() || solved) return;
      solved = true;
      if (!assisted && !task.practice) firstTry++;
      sent.push(lines);
      dots.children[index].className = 'done';
      sheet.classList.add('delivered');
      const mark = make('strong','post-delivered','Delivered');
      mark.prepend(stamp(index));
      sheet.replaceChildren(mark,...copy(index));
      if (mapping) root.replaceChildren(status,title,sheet,feedback,controls);
      tray.replaceChildren();
      feedback.className = 'english-feedback solved';
      const last = index === round.length-1;
      const next = button('primary-btn',last ? 'Open postbag' : task.practice ? 'Start the checks' : mapping ? 'Next page' : 'Next letter',()=>{
        if (!active() || !solved) return;
        if (++index === round.length) finish();
        else show();
      });
      controls.replaceChildren(next);
      onAttempt?.(true);
      focus(mark);
    }

    root.replaceChildren(status);
    if (modes) root.append(modes);
    if (mapping) {
      showPostMap(task,{root,title,sheet,feedback,tray,controls,make,button,focus,
        begin:()=>modes?.remove(),
        help:(note,wrong)=>{
          assisted=true;
          feedback.textContent=note;
          feedback.className='english-feedback help';
          if (wrong) onAttempt?.(false);
          focus(feedback);
        },
        done:()=>{
          feedback.textContent=task.answer;
          deliver(task.lines);
        }
      });
      focus(status);
      return;
    }

    const hint = button('outline-btn','Hint',()=>{
      if (!active() || solved) return;
      assisted = true;
      feedback.textContent = task.hint;
      feedback.className = 'english-feedback help';
      focus(feedback);
    });
    const send = button('primary-btn','Stamp & deliver',()=>{
      if (!active() || solved || original || send.disabled) return;
      const result = checkPost(task,draft);
      if (!result.complete) return;
      feedback.textContent = result.note;
      if (!result.correct) {
        assisted = true;
        feedback.className = 'english-feedback help';
        field = task.fields.find(f=>f.key===result.key);
        paint();
        onAttempt?.(false);
        focus(feedback);
        return;
      }
      deliver(finalCopy(task,draft));
    });

    function edit(key) {
      if (!active() || solved) return;
      field = task.fields.find(f=>f.key===key);
      feedback.textContent = '';
      paint();
      focus(tray.firstChild);
    }
    function choose(key,value) {
      if (!active() || solved || original) return;
      modes?.remove();
      draft[key] = value;
      feedback.textContent = '';
      field = task.fields.find(f=>!draft[f.key]);
      paint();
      // Keep the prompt and active choices near the keyboard/touch focus.
      focus(field ? tray.firstChild : sheet);
    }
    function slot(key, label) {
      const f = task.fields.find(f=>f.key===key);
      const value = draft[key];
      const slot = button('post-slot','',()=>edit(key));
      slot.dataset.part = key;
      slot.append(make('b','',f.label),make('span','',value || label));
      slot.setAttribute('aria-expanded', String(field===f));
      slot.setAttribute('aria-label',f.label+': '+(value || label)+'. Change');
      return slot;
    }

    function paint() {
      sheet.replaceChildren();
      tray.replaceChildren();
      delete tray.dataset.part;
      controls.replaceChildren();
      if (original) {
        sheet.append(make('b','post-original','Original page'),...task.source.map(s=>make('p','',s)));
        const resume = button('primary-btn',Object.keys(draft).length ? 'Back to my edit' : 'Edit this page',()=>{
          if (!active() || solved) return;
          original = false;
          paint();
          focus(sheet);
        });
        controls.append(resume);
        return;
      }
      if (year === 3) {
        const [first,second] = task.letters;
        const other = otherReader(task,draft.reader);
        sheet.append(slot('reader','First reader'),make('p','',first.text),
          make('b','post-address','To: '+(other || 'Second reader')),make('p','',second.text));
      } else if (year === 5) {
        sheet.append(make('p','',task.lead),make('b','post-cut-label','Tap one line to cut it.'));
        for (const line of task.fields[0].options) {
          const cut = button('post-cut',line,()=>choose('cut',line));
          cut.setAttribute('aria-pressed',String(draft.cut===line));
          cut.setAttribute('aria-label',line);
          sheet.append(cut);
        }
        sheet.append(slot('ending','Choose ending'));
      } else {
        sheet.append(slot('opening','Choose opening'),make('p','',task.body),slot('ending','Choose ending'));
      }
      if (task.fields.some(f=>f.key==='stamp')) sheet.append(slot('stamp',year===3 ? 'Shared purpose' : 'Explain your edit'));
      if (field) {
        const prompt = make('p','post-prompt',field.key==='cut' ? 'Keep the detail that fits the brief.' : field.prompt);
        tray.append(prompt);
        const {key, options} = field;
        tray.dataset.part = key;
        for (const value of key === 'cut' ? [] : options) {
          const choice = button('post-choice',value,()=>choose(key,value));
          choice.setAttribute('aria-pressed',String(draft[key]===value));
          tray.append(choice);
        }
      } else {
        tray.append(make('p','post-ready','Read your page. Tap any edit to change it.'));
      }
      if (year === 6) controls.append(button('outline-btn','Original',()=>{
        if (!active() || solved) return;
        original = true;
        feedback.textContent = '';
        paint();
        focus(sheet);
      }));
      send.disabled = field != null;
      controls.append(hint,send);
    }

    if (task.practice) root.append(make('p','english-coach',lessons[year]));
    root.append(title,brief,sheet,feedback,tray,controls);
    paint();
    focus(status);
  }

  host.replaceChildren(root);
  start();
  return () => root.remove();
}
