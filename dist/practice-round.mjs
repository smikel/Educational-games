export const practiceRoundSize = 10;

// Put the authored introduction first, but count only the independent tasks.
// Sample fresh material before repeating a prompt from a small deck.
const promptKey = task => JSON.stringify(task,(key,value) =>
  ['choices','options','hours','minutes','gaps'].includes(key) ? undefined :
  typeof value === 'function' ? String(value) : value);

export function practiceRound(generate, size = practiceRoundSize) {
  const initial = generate();
  const warmups = initial.filter(task=>task.practice);
  const chosen = initial.filter(task=>!task.practice).slice(0,size);
  if (!chosen.length) throw new RangeError('A practice round needs a scored challenge.');
  const used = new Set(chosen.map(promptKey));
  for (let batch = 0; chosen.length < size && batch < 8; batch++) {
    for (const task of generate()) {
      if (task.practice) continue;
      const key = promptKey(task);
      if (used.has(key)) continue;
      chosen.push(task);
      used.add(key);
      if (chosen.length === size) break;
    }
  }
  const available = [...chosen];
  let i = 0;
  while (chosen.length < size) {
    const next = available[i++ % available.length];
    if (used.size > 1 && promptKey(next) === promptKey(chosen.at(-1))) continue;
    chosen.push(next);
  }
  return [...warmups,...chosen];
}

// A separate local-only history, so old reward/save data stays intact. The
// short signatures contain no answers, player details, or full question text.
const memoryHistory = new Map();
const storedHistory = new WeakMap();
const historyPrefix = 'little-thinkers-seen-v1:';
const hiddenFields = new Set(['id','choices','options',
  'hint','tip','why','explain','explanation','fact','feedback','practice']);
export function questionIdentity(task) {
  return JSON.stringify(task,(key,value)=>{
    if (hiddenFields.has(key) || (['hours','minutes','gaps'].includes(key) && Array.isArray(value))) return undefined;
    if (typeof value === 'function') return String(value);
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      return Object.fromEntries(Object.entries(value).sort(([a],[b])=>a < b ? -1 : a > b ? 1 : 0));
    }
    return value;
  });
}
function fingerprint(input) {
  let a=2166136261, b=5381;
  for (let i=0;i<input.length;i++) {
    const code=input.charCodeAt(i);
    a=Math.imul(a^code,16777619);
    b=Math.imul(b,33)^code;
  }
  return (a>>>0).toString(36)+'.'+(b>>>0).toString(36);
}
export function createQuestionHistory(scope, {storage, key=questionIdentity} = {}) {
  if (storage === undefined) {
    try { storage=globalThis.localStorage; } catch {}
  }
  const slot=historyPrefix+scope;
  let cache=memoryHistory;
  if (storage && typeof storage==='object') {
    if (!storedHistory.has(storage)) storedHistory.set(storage,new Map());
    cache=storedHistory.get(storage);
  }
  const local=cache.get(slot) ?? new Set();
  cache.set(slot,local);
  function read() {
    try {
      const saved=JSON.parse(storage?.getItem(slot)??'[]');
      if (Array.isArray(saved)) saved.forEach(s=>{if(typeof s==='string')local.add(s);});
    } catch {}
    return local;
  }
  return {
    id:task=>fingerprint(key(task)),
    seen:()=>new Set(read()),
    record(ids) {
      const all=read();
      for(const id of ids){all.delete(id);all.add(id);}
      // More than the requested 100 rounds; cap storage without clearing other routes.
      while(all.size>1600) all.delete(all.values().next().value);
      try {storage?.setItem(slot,JSON.stringify([...all]));} catch {}
    }
  };
}

export function createFreshRounds(scope,{storage,key,batches=48,onShortfall}={}) {
  const history=createQuestionHistory(scope,{storage,key});
  return (generate,size=practiceRoundSize)=>{
    if (!Number.isInteger(size)||size<1) throw new RangeError('Round size must be positive.');
    const seen=history.seen(), fresh=[], prior=new Map(), chosen=new Set();
    const initial=generate(), warmups=initial.filter(q=>q.practice);
    for(let i=0;i<batches&&fresh.length<size;i++){
      for(const q of i===0?initial:generate()){
        if(q.practice) continue;
        const id=history.id(q);
        if(seen.has(id)){if(!prior.has(id))prior.set(id,q);continue;}
        if(chosen.has(id))continue;
        chosen.add(id);fresh.push(q);
        if(fresh.length===size)break;
      }
    }
    if(fresh.length<size) {
      const shortage=size-fresh.length;
      onShortfall?.(shortage);
      // Tiny legacy decks may remain playable. Fill with least recently seen
      // material rather than reset their history or claim it is all new.
      for(const id of seen) {
        if(!prior.has(id)||chosen.has(id))continue;
        chosen.add(id);fresh.push(prior.get(id));
        if(fresh.length===size)break;
      }
    }
    if(!fresh.length)throw new RangeError('A practice round needs a scored challenge.');
    const available=[...fresh];
    let i=0;
    while(fresh.length<size){
      const q=available[i++%available.length];
      if(available.length>1&&history.id(q)===history.id(fresh.at(-1)))continue;
      fresh.push(q);
    }
    history.record(fresh.map(history.id));
    return [...warmups,...fresh];
  };
}
