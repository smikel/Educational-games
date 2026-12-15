import { practiceRound } from './practice-round.mjs';
import { labels, studioArt } from './english-studio-art.mjs';
import { makeStudioRound, checkStudio } from './english-studio-rounds.mjs';
import { makePictureStories } from './english-studio-story-rounds.mjs';
import { showStory, storyAlbum } from './english-studio-story.mjs';

const lesson = {
  3: 'Words can leave clues out. Use the picture to discover what the sentence does not tell us.',
  4: 'A close-up makes a detail stand out. A wide shot shows the surroundings too. Pick a subject and try both views.',
  5: 'The same panels can tell opposite stories. Choose a beginning, a middle and an end. Then imagine reading backwards.',
  6: 'The text gives the topic. Pin a detail on the graphic and choose the precise caption it supports. North points up.'
};

export function mountStudio(host, {year = 3, rng = Math.random, onRoundStart, onAttempt, onComplete} = {}) {
  const doc = host.ownerDocument;
  const el = (tag, cls, text = '') => {
    const node = doc.createElement(tag);
    node.className = cls;
    node.textContent = text;
    return node;
  };
  const button = (cls, text, action) => {
    const node = el('button', cls, text);
    node.type = 'button';
    node.addEventListener('click',()=>{ if (host.contains(root) && root.contains(node) && !node.disabled) action(); });
    return node;
  };
  const art = id => {
    const image = el('span', 'studio-art');
    image.innerHTML = studioArt(id); // Local SVG drawings only.
    return image;
  };
  const root = el('section', 'english-game studio-game');
  root.setAttribute('aria-label', 'Picture Studio');
  const hasStories = year===3 || year===4;
  let round, index, firstTry, stories=false;

  function paths() {
    const box=el('div','story-paths');
    box.setAttribute('role','group');
    box.setAttribute('aria-label','Picture Studio activities');
    [year===3?'Picture clues':'Camera shots','Picture stories'].forEach((name,i)=>{
      const tab=button('story-path',name,()=>{
        stories=Boolean(i);
        start();
      });
      tab.disabled=stories===Boolean(i);
      tab.setAttribute('aria-pressed',String(tab.disabled));
      box.append(tab);
    });
    return box;
  }
  function start() {
    round = stories ? makePictureStories(year,rng) : practiceRound(() => makeStudioRound(year,rng));
    index = firstTry = 0;
    onRoundStart?.();
    show();
  }

  function finish() {
    const total = round.length - 1;
    const title = el('h2', '', 'Bunny’s gallery');
    const end = el('div', 'english-end prompt-card');
    const gallery = stories ? storyAlbum(round,el,button) : el('div', 'studio-gallery');
    if (!stories) round.forEach(q => {
      const tile = el('div', 'studio-print' + (year === 5 ? ' studio-strip-print' : ''));
      if (year === 6) tile.append(el('b', '', q.target), el('span','',q.answer));
      else if (year === 5) for (const id of q.target) tile.append(art(id));
      else tile.append(art(q.target), el('span','',labels[q.target]));
      gallery.append(tile);
    });
    end.append(title, el('p', '', firstTry + ' of ' + total + ' checks solved without help.'), gallery);
    root.replaceChildren(end, button('primary-btn','Play again',start));
    if (hasStories) root.append(paths());
    onComplete?.({ game:'studio', total, solved:total, firstTry });
    title.tabIndex = -1;
    title.focus();
  }

  function show() {
    const q = round[index];
    const active = () => host.contains(root) && round[index] === q;
    const strip = q.type === 'strip', frame = q.type === 'frame';
    let chosen = [], caption, assisted = false, solved = false;
    const status = el('div','play-status', q.practice ? 'Practice' : 'Check ' + index + ' of ' + (round.length-1));
    const dots = el('span','math-progress');
    dots.setAttribute('aria-hidden','true');
    round.forEach((_,i) => dots.append(el('i',i < index ? 'done' : i === index ? 'active' : '')));
    status.append(dots);
    const modes=q.practice && hasStories ? paths() : null;
    function advance(actions) {
      dots.children[index].className='done';
      const last=index===round.length-1;
      const next=button('primary-btn',last?'Open gallery':q.practice?'Start the checks':'Next picture',()=>{
        if (!active() || !solved) return;
        if (++index === round.length) finish();
        else show();
      });
      actions.replaceChildren(next);
      next.focus();
    }
    if (stories) {
      showStory(q,{root,status,modes,el,button,active,onAttempt,finishPage:(helped,actions)=>{
        if (!active() || solved) return;
        solved=true;
        if (!helped && !q.practice) firstTry++;
        onAttempt?.(true);
        advance(actions);
      }});
      return;
    }
    const title = el('h3','english-question', q.text);
    const prompt = el('p','studio-prompt',q.question);
    const board = el('div','studio-board studio-' + q.type);
    board.setAttribute('role','group');
    board.setAttribute('aria-label',q.question);
    const feedback = el('p','english-feedback');
    feedback.setAttribute('role','status');
    const work = el('div','studio-work');
    const extra = el('div','studio-extra');
    const actions = el('div','game-actions');
    const controls = [], responses = [];
    const preview = el('div','studio-viewfinder');
    preview.setAttribute('role','img');
    const ribbon = el('div','studio-ribbon');
    ribbon.setAttribute('aria-live','polite');

    // Use ordinary buttons rather than dragging or relying on colour alone.
    q.options.forEach((id, i) => {
      const pick = button('studio-pick', '', () => {
        if (!active() || solved) return;
        modes?.remove();
        if (strip) {
          if (chosen.includes(id)) chosen = chosen.slice(0, chosen.indexOf(id));
          else chosen.push(id);
          caption = undefined;
        } else {
          chosen = [id];
        }
        paint();
      });
      if (year <= 5) {
        const label = strip ? q.alts[Number(id.split(':')[1])] : labels[id];
        pick.setAttribute('aria-label', label);
        pick.append(art(id));
      } else {
        if (q.values) {
          const rod = el('span','studio-bar', String(q.values[i]));
          // Uniform units from a common zero baseline, including the shortest bar.
          rod.style.height = (q.values[i] * .8) + 'rem';
          pick.append(rod);
        }
        pick.append(el('span','studio-label',id));
      }
      const pin = el('span','studio-pin');
      pin.setAttribute('aria-hidden', 'true');
      pick.append(pin);
      controls.push(pick);
      board.append(pick);
    });

    const captions = frame ? ['close','wide'] : q.captions;
    if (captions) {
      if (strip) extra.append(el('p','studio-prompt','What if you read your pictures backwards?'));
      const choices = el('div', frame ? 'studio-lenses' : 'studio-captions');
      choices.setAttribute('role','group');
      choices.setAttribute('aria-label', frame ? 'Lens' : strip ? 'Backwards story' : 'Caption');
      for (const value of captions) {
        const option = button('studio-answer', frame ? (value === 'close' ? 'Close-up' : 'Wide shot') : value, () => {
          if (!active() || solved) return;
          modes?.remove();
          caption = value;
          paint();
        });
        // Keep the button name stable when the decorative tick appears.
        option.setAttribute('aria-label', option.textContent);
        responses.push(option);
        choices.append(option);
      }
      extra.append(choices);
    }

    function photo() {
      const focus = chosen[0];
      const close = focus && caption === 'close';
      const others = q.options.filter(id => id !== focus);
      const line = !focus ? q.options : close ? [focus] : [others[0], focus, others[1]];
      preview.className = 'studio-viewfinder' + (close ? ' zoomed' : '');
      preview.replaceChildren(...line.map(id => {
        const pic = art(id);
        if (id === focus) pic.classList.add('studio-subject');
        return pic;
      }));
      preview.setAttribute('aria-label', (close ? 'Close-up: ' : 'Wide view, from left: ') + line.map(id => labels[id]).join(', '));
    }

    function sequence() {
      ribbon.replaceChildren();
      for (let i = 0; i < 3; i++) {
        const slot = el('span','studio-cell');
        if (chosen[i]) {
          slot.append(art(chosen[i]));
          slot.setAttribute('role','img');
          slot.setAttribute('aria-label', (i+1) + ': ' + q.alts[Number(chosen[i].split(':')[1])]);
        } else slot.textContent = String(i + 1);
        ribbon.append(slot);
      }
      extra.hidden = chosen.length !== 3;
      prompt.textContent = chosen.length === 3 ? 'Your strip reads left to right. Undo to change it.' : q.question;
    }

    const undo = button('outline-btn', 'Undo', () => {
      if (!active() || solved || !chosen.length) return;
      chosen.pop();
      caption = undefined;
      paint();
    });
    const hint = button('outline-btn', 'Hint', () => {
      if (!active() || solved) return;
      assisted = true;
      feedback.className = 'english-feedback help';
      feedback.textContent = q.hint;
    });
    const check = button('primary-btn', 'Check', () => {
      if (!active() || solved || check.disabled) return;
      const result = checkStudio(q, chosen, caption);
      onAttempt?.(result.correct);
      feedback.textContent = result.advice;
      feedback.className = 'english-feedback ' + (result.correct ? 'solved' : 'help');
      if (!result.correct) {
        assisted = true;
        check.disabled = true;
        return;
      }
      solved = true;
      if (!assisted && !q.practice) firstTry++;
      for (const item of [...controls, ...responses]) item.disabled = true;
      advance(actions);
    });
    function paint() {
      controls.forEach((node,i) => {
        const pos = chosen.indexOf(q.options[i]);
        node.setAttribute('aria-pressed', String(pos !== -1));
        node.lastElementChild.textContent = pos === -1 ? '' : strip ? String(pos + 1) : '✓';
      });
      responses.forEach((node,i) => node.setAttribute('aria-pressed', String(captions[i] === caption)));
      if (strip) sequence();
      if (frame) photo();
      feedback.textContent = '';
      undo.disabled = chosen.length === 0;
      check.disabled = chosen.length !== (strip ? 3 : 1) || (q.answer != null && caption == null);
    }

    if (strip) actions.append(undo);
    actions.append(hint,check);
    if (frame) work.append(preview);
    if (strip) work.append(ribbon);
    if (year === 6) work.append(el('p','studio-key',q.type === 'map' ? 'Map · ↑ North' :
      q.type === 'flow' ? 'Process · follow the arrows' : 'Counts · each bar starts at zero'));
    work.append(board,extra);
    root.replaceChildren(status);
    if (modes) root.append(modes);
    if (q.practice) root.append(el('p','english-coach', lesson[year]));
    root.append(title,prompt,work,feedback,actions);
    paint();
    status.tabIndex = -1;
    status.focus({preventScroll:true});
    if (status.getBoundingClientRect().top < 80) status.scrollIntoView({block:'start'});
  }

  host.replaceChildren(root);
  start();
  return () => root.remove();
}
