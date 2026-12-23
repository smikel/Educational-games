// Year 4 challenge: each inference needs two independent pieces of evidence.
// Tuple shape matches Story Sleuth, with a zero-based pair instead of one clue.
const activities = [
  ['seed swap', 'planting a mystery seed', 'a paper seed packet'],
  ['paper plane contest', 'folding a new plane', 'a sheet of paper'],
  ['puppet show', 'making a puppet', 'a clean sock'],
  ['badge workshop', 'drawing a badge', 'a blank card'],
  ['garden survey', 'counting the butterflies', 'a tally sheet'],
  ['bike safety day', 'riding the course', 'a helmet'],
  ['park clean-up', 'collecting litter', 'a pair of gloves'],
  ['stargazing night', 'finding the first star', 'a star chart'],
  ['library trail', 'following the first clue', 'a route map'],
  ['recipe swap', 'choosing something to cook', 'a recipe card'],
  ['clay workshop', 'shaping a small bowl', 'a lump of clay'],
  ['bird count', 'finding birds by sound', 'a guide to bird calls'],
  ['lantern workshop', 'making a lantern', 'a cardboard tube'],
  ['music club', 'tapping a rhythm', 'a pair of rhythm sticks'],
  ['school fair', 'playing the ring toss', 'a set of rings'],
  ['printmaking club', 'making a leaf print', 'a roller'],
];
const collectionTimes = [
  ['at 9:00 am', 'at 8:45 am', 'at 9:15 am'],
  ['at 9:30 am', 'at 9:15 am', 'at 9:45 am'],
  ['at 10:15 am', 'at 10:00 am', 'at 10:30 am'],
  ['at 11:00 am', 'at 10:45 am', 'at 11:15 am'],
  ['at 11:40 am', 'at 11:30 am', 'at 11:50 am'],
  ['at noon', 'at 11:50 am', 'at 12:10 pm'],
  ['at 1:30 pm', 'at 1:15 pm', 'at 1:45 pm'],
  ['at 2:00 pm', 'at 1:50 pm', 'at 2:10 pm'],
];
const places = ['the desk by the gate', 'the table under the awning', 'the counter by the noticeboard'];
const noticePool = activities.flatMap(([activity, task, item]) =>
  collectionTimes.flatMap(([available, early, late]) =>
    places.map((correct, i) => {
      const tooEarly = places[(i + 1) % places.length], tooLate = places[(i + 2) % places.length];
      return [[
        'The ' + activity + ' is open to beginners.',
        'You need ' + item + ' to begin ' + task + '. Your group can only collect supplies ' + available + '.',
        'The supply times are ' + places.map(place => place + ' ' + (place === correct ? available :
          place === tooEarly ? early : late)).join('; ') + '.',
        'The welcome banner is being painted by the helpers.',
      ], 'Where can your group collect its supplies?', correct, tooEarly, tooLate, [1, 2],
      'Look for a line about when your group is free and a line about where supplies are offered.',
      'Your group can collect supplies ' + available + '. Only ' + correct + ' offers them then.'];
    })));

const trials = [
  ['a toy car', 'rolled down a ramp', 'went further than', 'stopped closer to the start than', 'stopped as far away as'],
  ['a paper plane', 'glided across a hall', 'flew further than', 'landed closer to the start than', 'flew as far as'],
  ['a hand fan', 'blew a paper ball along a table', 'moved the ball further than', 'moved the ball a shorter way than', 'moved the ball as far as'],
  ['a model boat', 'sailed down a water tray', 'reached the end sooner than', 'reached the end later than', 'took the same time as'],
  ['a paper spinner', 'dropped from a chair', 'fell faster than', 'fell slower than', 'fell at the same speed as'],
  ['a marble', 'rolled through a cardboard tunnel', 'left the tunnel sooner than', 'left the tunnel later than', 'took the same time as'],
  ['a block of ice', 'melted in a bowl', 'melted sooner than', 'melted later than', 'melted at the same speed as'],
  ['a damp cloth', 'dried on a line', 'dried sooner than', 'dried later than', 'dried at the same speed as'],
  ['a seedling', 'grew in a pot', 'grew taller than', 'grew less tall than', 'grew as tall as'],
  ['a windmill', 'turned in a breeze', 'turned faster than', 'turned slower than', 'turned at the same speed as'],
  ['a paper bridge', 'held a stack of blocks', 'held more blocks than', 'held fewer blocks than', 'held as many blocks as'],
  ['a toy parachute', 'drifted to the ground', 'landed sooner than', 'landed later than', 'took the same time as'],
  ['a foam rocket', 'shot through a ring', 'travelled further than', 'travelled a shorter way than', 'travelled as far as'],
  ['a tape flag', 'fluttered in front of a fan', 'moved more than', 'moved less than', 'moved as much as'],
  ['a wind chime', 'rang beside an open window', 'sounded louder than', 'sounded quieter than', 'sounded as loud as'],
  ['a toy drum', 'made a sound when tapped', 'sounded louder than', 'sounded quieter than', 'sounded as loud as'],
];
const articleChanges = [
  ['a larger', 'a smaller'], ['a lighter', 'a heavier'], ['a wider', 'a narrower'], ['an older', 'a newer'],
  ['a blue', 'a yellow'], ['a white', 'a grey'], ['a taller', 'a shorter'], ['a decorated', 'an undecorated'],
];
const reportPool = trials.flatMap(([article, action, ...outcomes]) =>
  articleChanges.flatMap(([a, b]) => outcomes.map((outcome, i) => {
    const item = article.slice(2), report = a + ' ' + item, comparison = b + ' ' + item;
    const sentenceCase = text => text[0].toUpperCase() + text.slice(1);
    const claims = outcomes.map(phrase => sentenceCase(report) + ' ' + phrase + ' ' + comparison + '.');
    return [[
      'In the club’s trial, ' + article + ' ' + action + '. Two versions were tested in turn.',
      'The group put a triangle beside ' + report + ' and a circle beside ' + comparison + ' in their results.',
      'The triangle-marked version ' + outcome + ' the circle-marked version.',
      'The group left both versions on the bench for the next club meeting.',
    ], 'What can the club say about the two versions in this trial?', claims[i],
    ...claims.filter((_, j) => j !== i), [1, 2],
    'Find what each shape stands for. Then use the result to compare the versions.',
    'The triangle means ' + report + '. The result compares that version with ' + comparison + '.'];
  })));

// Keep the set-up clue before the result, but let housekeeping and the
// topic sentence occur in any gap. Rotate by the context group, not by the
// outcome: each set of three possible answers gets the same layout.
function placeContext([lines, question, answer, alt1, alt2, , hint, explain], i) {
  const [intro, first, second, aside] = lines;
  const forms = [
    [intro, first, second, aside],
    [first, intro, aside, second],
    [aside, first, second, intro],
    [first, second, intro, aside],
    [intro, aside, first, second],
    [first, aside, second, intro],
    [aside, intro, first, second],
    [first, second, aside, intro],
    [intro, first, aside, second],
    [aside, first, intro, second],
    [first, intro, second, aside],
    [first, aside, intro, second],
  ];
  const story = forms[Math.floor(i / 3) % forms.length];
  return [story, question, answer, alt1, alt2, [story.indexOf(first), story.indexOf(second)], hint, explain];
}
export const sleuthChallengePools = [noticePool.map(placeContext), reportPool.map(placeContext)];
