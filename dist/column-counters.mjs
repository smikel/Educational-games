// A move conserves value unless the student deliberately removes counters.
export const placeValues = Object.freeze([100, 10, 1]);
export const placeNames = Object.freeze(['hundreds','tens','ones']);
const single = ['hundred','ten','one'];
export const counterTotal = counts => counts.reduce((sum,n,i) => sum + n * placeValues[i],0);

export function counterStart(problem,step) {
  if (problem.op === '−') return problem.upper.map((n,i) => step.before[i] ?? n);
  const i = step.index;
  // Earlier columns are done. Only the current pile includes the bottom row.
  return problem.upper.map((n,j) => j > i ? 0 : n + (step.before[j] ?? 0) + (j === i ? problem.lower[j] : 0));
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
    return {counts:next,taken,from:i,to:i-1,message:next[i] + ' ' + placeNames[i] + ' stay. 1 ' + single[i-1] + ' moves left.'};
  }
  if (action.id === 'split') {
    next[i]--; next[i+1] += 10;
    return {counts:next,taken,from:i,to:i+1,message:'1 ' + single[i] + ' became 10 ' + placeNames[i+1] + '. The total stayed the same.'};
  }
  next[i] -= problem.lower[i];
  return {counts:next,taken:true,from:i,to:null,message:next[i] + ' ' + placeNames[i] + ' left. Write that in the bottom box.'};
}

export function describeBox(problem, step, field) {
  const name = placeNames[field.index];
  if (field.slot === 'answer') {
    if (problem.op === '+') {
      const carry = step.before[field.index] ?? 0;
      const sum = problem.upper[field.index] + problem.lower[field.index] + carry;
      return (carry ? 'Add the carried 1 too. ' : '') +
        (sum >= 10 ? 'Write the ' + single[field.index] + 's left after grouping ten.' : 'Write the answer below the line.');
    }
    const n = step.after[field.index] ?? problem.upper[field.index];
    return 'Take ' + problem.lower[field.index] + ' from ' + n + '. Write what’s left below the line.';
  }
  if (problem.op === '+') return 'Write the carried 1 above the ' + name + '.';
  if (field.index === step.index) return 'Write the new total of ' + name + ' above the crossed-out number. Include the ten you made.';
  if ((step.before[field.index] ?? problem.upper[field.index]) === 0)
    return 'You made 10 ' + name + ', then gave 1 away. Write how many are left.';
  return 'Exchange 1 ' + single[field.index] + '. Write how many ' + name + ' are left.';
}
