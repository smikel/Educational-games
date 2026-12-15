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
