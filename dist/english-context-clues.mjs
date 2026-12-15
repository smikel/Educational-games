// Original passages. The clue is separate from the sentence containing the word:
// players infer the meaning, then show which sentence made the inference possible.
const clue = (id, title, word, lines, answer, alternatives, evidence, why) => ({
  id, title, word, lines, answer, conclusions:[answer,...alternatives], evidence, why,
  question:'What does “'+word+'” mean in this passage?'
});
const cases = {
  3:[
    clue('parched','After the race','parched',[
      'The race finished beside the oval.',
      'After running, the runner felt parched.',
      'Their mouth was dry and they asked for water.'
    ],'Very thirsty',['Very sleepy','Very excited'],2,'A dry mouth and asking for water are clues that the runner was very thirsty.'),
    clue('sturdy','At the market','sturdy',[
      'We carried the apples in a sturdy basket.',
      'It held every apple without bending or breaking.',
      'We bought some bread at the next stall.'
    ],'Strong',['Soft','Shiny'],1,'If the basket held a heavy load without bending or breaking, it must have been strong.'),
    clue('snug','A resting spot','snug',[
      'The old towel lay against the wall.',
      'The puppy looked snug under it.',
      'The towel wrapped closely around the puppy and kept it warm.'
    ],'Warm and comfortable',['Wet and cold','Lost and confused'],2,'The towel fits closely and keeps the puppy warm, which explains how snug the spot feels.')
  ],
  4:[
    clue('reluctant','The first audition','reluctant',[
      'The audition was held in the music room.',
      'One pupil was reluctant to take a turn.',
      'They kept offering their spot to someone else and only went after a friend encouraged them.'
    ],'Not keen to do it',['Unable to hear','Ready to lead'],2,'Offering the spot to others and needing encouragement suggest the pupil did not really want to go.'),
    clue('gingerly','The uneven path','gingerly',[
      'The guide stepped across the stones gingerly.',
      'She tested each stone with one foot before putting her weight on it.',
      'The other walkers waited near the bend.'
    ],'Very carefully',['With great speed','With great force'],1,'Testing the stones first shows careful movement, not speed or force.'),
    clue('improvise','A missing prop','improvise',[
      'Just before the play, the cardboard telescope went missing.',
      'The cast had to improvise.',
      'They rolled up a spare sheet of paper and used it as a telescope.'
    ],'Make up a solution on the spot',['Wait until the original is found','Follow a prepared plan exactly'],2,'The rolled paper is a quick substitute made from what was available, not the planned prop.')
  ],
  5:[
    clue('pitch','The rehearsal','pitch',[
      'The class met for rehearsal shortly after lunch.',
      'The teacher asked the group to change its pitch.',
      'The singers tried the same note higher while keeping the volume the same.'
    ],'How high or low a sound is',['How loud a sound is','The field used for a game'],2,'The note got higher but stayed the same loudness, so pitch describes note height here.'),
    clue('current','The creek crossing','current',[
      'A red post marked the shallow crossing.',
      'The ranger checked the current before letting the group cross.',
      'A leaf swept rapidly downstream as soon as it touched the water.'
    ],'Movement of water',['Flow of electricity','Something happening now'],2,'The moving leaf shows flowing water, so the water sense of current fits the creek.'),
    clue('fine','A close look','fine',[
      'Under the lens, the feather had fine strands.',
      'Each strand was even thinner than a strand of hair.',
      'The feather came from a bird found in the park.'
    ],'Very thin',['Good enough','Money charged as a penalty'],1,'The writer compares the strands with a hair to show their small width, not quality or a charge.')
  ],
  6:[
    clue('thin','An incomplete explanation','thin',[
      'The newspaper printed the explanation beside a large photo.',
      'The evidence for blaming the new timetable was thin.',
      'The writer quoted one passenger and did not compare any travel records.'
    ],'Not strong enough to support the claim',['Printed on light paper','Carefully checked from several sources'],2,'One quote and no comparison provide weak support. Thin describes the strength of the evidence, not the paper.'),
    clue('distil','A guide for visitors','distil',[
      'The welcome board had room for only the three most useful facts.',
      'The writers needed to distil their findings for it.',
      'The board would be installed by the entrance.'
    ],'Keep only the essential ideas',['Collect more details from visitors','Copy every note without change'],0,'The limit of three facts means selecting the most useful information, rather than keeping it all.'),
    clue('echoed','Later accounts','echoed',[
      'The first reporter described the repairs as overdue.',
      'Two later articles echoed that judgement.',
      'Both articles called the repairs long delayed and quoted the original report.'
    ],'Repeated the same judgement',['Measured the sound of the repairs','Argued for the opposite view'],2,'The later writers used similar descriptions and quoted the earlier report. Echoed means repeating its judgement, not a sound.')
  ]
};
export function contextClueRounds(year) {
  return cases[year] ?? [];
}
