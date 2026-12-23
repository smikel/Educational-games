import { createQuestionHistory } from './practice-round.mjs';
import { stamp } from './year4-maths.mjs';

export const clockTripHistory = 'clock:4:0:challenge';

const upTo = n => Array.from({length:n}, (_, i) => i);
const clearHands = time => {
  const gap = Math.abs((time % 720) / 2 - (time % 60) * 6);
  return Math.min(gap, 360 - gap) >= 22;
};
// Minutes since midnight; avoid overlapping analogue hands.
const departures = upTo(26).flatMap(i => upTo(10).map(j => [680 + i, 683 + i + j]))
  .filter(pair => pair.every(clearHands));
const arrival = ({depart, walk, bus}) => depart + walk + bus;
const labels = ['Group A', 'Group B', 'Same time'];
const slots = [
  ['A', 'early'], ['B', 'early'], ['A', 'late'], ['B', 'late'], ['tie', 'early'],
  ['A', 'early'], ['B', 'early'], ['A', 'late'], ['B', 'late'], ['tie', 'late']
];

export function clockTripIdentity({trips}) {
  // The same two numeric routes are not new when their labels swap.
  return JSON.stringify(trips.map(({depart, walk, bus}) => [depart, walk, bus]).sort((a,b) =>
    a[0] - b[0] || a[1] - b[1] || a[2] - b[2]));
}

function candidate(index, [winner, relation]) {
  const take = size => {
    const digit = index % size;
    index = Math.floor(index / size);
    return digit;
  };
  const [start, later] = departures[take(departures.length)];
  const walk = 4 + take(12), laterWalk = 4 + take(12);
  // Both buses get at least six minutes, even when the later group arrives first.
  const earlyArrival = Math.max(735, start + walk + 14, later + laterWalk + 14) + take(19);
  const difference = winner === 'tie' ? 0 : (relation === 'early' ? 1 : -1) * (1 + take(8));
  const trips = [
    {depart:start, walk, bus:earlyArrival - start - walk},
    {depart:later, walk:laterWalk, bus:earlyArrival + difference - later - laterWalk}
  ];
  const aStartsFirst = winner === 'tie' ? relation === 'early' : (winner === 'A') === (relation === 'early');
  if (!aStartsFirst) trips.reverse();
  return {kind:'clock-trip-compare', trips,
    answer: winner === 'tie' ? 'Same time' : 'Group ' + winner};
}

export function createClockTripRounds({rng = Math.random, storage} = {}) {
  const history = createQuestionHistory(clockTripHistory, {key:clockTripIdentity, storage});
  return () => {
    const seen = history.seen();
    const round = slots.map(slot => {
      const size = departures.length * 12 * 12 * 19 * (slot[0] === 'tie' ? 1 : 8);
      // One random starting offset with deterministic scanning for a fresh task.
      // The bank exceeds the shared history cap by orders of magnitude, even for ties.
      const start = Math.floor(rng() * size);
      for (let offset = 0; offset < size; offset++) {
        const task = candidate((start + offset) % size, slot);
        const id = history.id(task);
        if (seen.has(id)) continue;
        seen.add(id);
        return {task, id};
      }
      throw new RangeError('No fresh Clock Quest trips');
    });
    history.record(round.map(({id}) => id));
    for (let i = round.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [round[j], round[i]] = [round[i], round[j]];
    }
    return round.map(({task}) => task);
  };
}

export function renderClockTrip(q, change, {element, clockFace, optionsGroup}) {
  const board = element('div','y3-board y3-clock clock-trip-board');
  const pair = element('div','y4-clocks');
  let answer;
  q.trips.forEach((trip, i) => {
    const name = labels[i];
    const panel = element('div','y4-panel clock-trip');
    panel.setAttribute('role','group');
    panel.setAttribute('aria-label', name + ' trip');
    const face = clockFace(trip.depart);
    face.setAttribute('aria-label', name + ' leaves in the morning. ' + face.getAttribute('aria-label'));
    panel.append(element('strong','y3-label',name), face, element('span','clock-trip-am','Leaves · am'));
    const legs = element('ul','clock-trip-legs');
    legs.append(element('li','',trip.walk + ' min walk'), element('li','',trip.bus + ' min bus ride'));
    panel.append(legs);
    pair.append(panel);
  });
  const options = optionsGroup('Who gets there first?', labels, String, v => {answer=v;change(true);});
  options.classList.add('y4-time-choices');
  board.append(pair, options);
  const tip = 'Read both clocks in the morning. For each group, add the walk and bus times to the departure time. Then compare the two afternoon arrivals.';
  const worked = q.trips.map((t,i) => labels[i] + ': ' + stamp(t.depart) + ' + ' + t.walk + ' min + ' +
    t.bus + ' min = ' + stamp(arrival(t)) + '.');
  const result = q.answer === 'Same time' ? 'Both groups arrive at the same time.' : q.answer + ' arrives first.';
  return {
    board, prompt:'Which group arrives first?', tip,
    why:worked.join(' ') + ' ' + result,
    check:() => ({ok:answer === q.answer, message:'Not quite. ' + tip})
  };
}
