// A move conserves value unless the student deliberately removes counters.
export const placeValues = Object.freeze([100, 10, 1]);
export const placeNames = Object.freeze(['hundreds','tens','ones']);
const single = ['hundred','ten','one'];
export const counterTotal = counts => counts.reduce((sum,n,i) => sum + n * placeValues[i],0);

export function counterStart(problem,step) {
  // Keep the checked digits on the right: moving on to tens must not
  // bring the ones just taken away back into the depot.
  return problem.upper.map((n, i) => {
    if (i > step.index) return problem.steps.find(s => s.index === i).answer;
    if (problem.op === '−') return step.before[i] ?? n;
    return n + (step.before[i] ?? 0) + (i === step.index ? problem.lower[i] : 0);
  });
}

export function counterActions(problem,step,counts,taken) {
  const i = step.index;
  if (problem.op === '+') return i > problem.first && counts[i] >= 10 ?
    [{ id:'bundle', index:i, label:'Group 10 ' + placeNames[i] + ' into 1 ' + single[i-1] }] : [];
  if (taken) return [];
  const remove = problem.lower[i];
  if (counts[i] >= remove) return remove > 0 ?
    [{ id:'take',index:i,label:'Take away ' + remove + ' ' + (remove === 1 ? single[i] : placeNames[i]) }] : [];
  let source = i - 1;
  while (source >= problem.first && counts[source] === 0) source--;
  return source >= problem.first ?
    [{ id:'split', index:source, label:'Split 1 ' + single[source] + ' into 10 ' + placeNames[source+1] }] : [];
}

export function moveCounters(problem,step,counts,taken,actionId) {
  const action = counterActions(problem,step,counts,taken).find(item => item.id === actionId);
  if (!action) return null;
  const i = action.index, next = counts.slice();
  if (action.id === 'bundle') {
    next[i] -= 10; next[i-1]++;
    return {counts:next,taken,from:i,to:i-1,message:'Packed 10 ' + placeNames[i] + '. 1 ' + single[i-1] + ' moves left.'};
  }
  if (action.id === 'split') {
    next[i]--; next[i+1] += 10;
    return {counts:next,taken,from:i,to:i+1,message:'1 ' + single[i] + ' became 10 ' + placeNames[i+1] + '. The total stayed the same.'};
  }
  next[i] -= problem.lower[i];
  return {counts:next,taken:true,from:i,to:null,message:'After taking away ' + problem.lower[i] + ', you have ' + next[i] + ' left in the ' + placeNames[i] + ' column.'};
}

export function describeBox(problem, step, field) {
  const i = field.index;
  const name = placeNames[i];
  const current = step.before[i] ?? problem.upper[i];
  if (field.slot === 'answer') {
    if (problem.op === '+') {
      const carry = step.before[i] ?? 0;
      const sum = problem.upper[i] + problem.lower[i] + carry;
      return 'Add ' + problem.upper[i] + ' + ' + problem.lower[i] + (carry ? ' + the carried 1' : '') +
        (sum >= 10 ? '. Pack ten together. How many are left?' : '. Write the total below the line.');
    }
    const n = step.after[i] ?? current;
    return 'Take ' + problem.lower[i] + ' from ' + n + '. Write what’s left below the line.';
  }
  if (problem.op === '+') return 'Write the carried 1 above the ' + name + '.';
  if (i === step.index)
    return 'Add 10 to ' + current + '. Write both digits together above the crossed-out ' + problem.upper[i] + '.';
  if (current === 0)
    return 'You made 10 ' + name + '. Exchange 1 for 10 ' + placeNames[i + 1] + '. How many ' + name + ' are left?';
  const why = i < step.index - 1 ? 'No tens to split. ' : '';
  return why + 'Exchange 1 ' + single[i] + ' for 10 ' + placeNames[i + 1] + '. How many ' + name + ' are left?';
}
