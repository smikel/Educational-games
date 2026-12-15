// Original, short passages for Mixed Practice. Keep each bank at the selected
// year: finding facts, inferring intent, weighing a claim, then qualifying it.
const caseFor = (id, title, lines, question, answer, distractors, evidence, why) => ({
  id, title, lines, question, answer, conclusions:[answer,...distractors], evidence, why
});
const cases = {
  3:[
    caseFor('seedlings','The class garden',[
      'The class planted beans on Monday.',
      'On Friday, Maya counted six shoots above the soil.',
      'She wrote the date on a yellow label.'
    ],'What did Maya see on Friday?','Six bean shoots',['Six beans ready to eat','Six yellow labels'],1,
    'Maya saw six new shoots. The yellow label tells us what she wrote on, not what she counted.'),
    caseFor('library','A wet walk',[
      'Luca borrowed a book about wombats.',
      'Rain began before he left the library.',
      'He put the book inside a waterproof bag before walking home.'
    ],'How did Luca keep the book dry?','He put it in a waterproof bag.',['He covered it with his hat.','He left it at the library.'],2,
    'The last sentence tells us what Luca did to protect the book from the rain.'),
    caseFor('oval','A change of plan',[
      'The class usually ate lunch beside the oval.',
      'That day the teacher saw a large puddle by their seats.',
      'The class ate lunch under the covered walkway instead.'
    ],'Where did the class eat lunch that day?','Under the covered walkway',['Beside the oval','Inside the classroom'],2,
    'The word “instead” shows where they ate that day, not where they usually ate.')
  ],
  4:[
    caseFor('bus','A quiet wait',[
      'Priya usually stood by the front gate for the bus.',
      'The magpie swooped each time she walked near the gate.',
      'Today she waited with her bag by the far fence.'
    ],'Why did Priya probably move?','To stay away from the magpie',['To catch a different bus','To see over the front gate'],1,
    'The swooping gives Priya a reason to wait farther away. Nothing says she changed buses.'),
    caseFor('theatre','The last rehearsal',[
      'Eli’s name was first on the cast list.',
      'When his cue came, his hands shook and his voice went quiet.',
      'His friend offered to practise the scene with him.'
    ],'How did Eli probably feel at his cue?','Nervous',['Bored','Proud'],1,
    'Shaking hands and a suddenly quiet voice suggest nerves. Being first on the list does not tell us how he felt.'),
    caseFor('water','A changed sign',[
      'A path by the creek was popular with walkers.',
      'Overnight rain had washed away part of the path.',
      'At dawn, the ranger put up a sign asking walkers to turn back.'
    ],'Why did the ranger probably put up the sign?','To protect walkers from a damaged path',['To count people walking before dawn','To tell walkers that rain had stopped'],1,
    'The washed-away path gives a reason to turn walkers back. The time the sign went up does not explain why.')
  ],
  5:[
    caseFor('shade','What does the shade trial show?',[
      'A class put one tray on the sunny steps and one under the veranda.',
      'Both trays started with the same amount of water.',
      'After an hour, the sunny tray held less water than the shaded tray.',
      'The class did not test whether the same result would happen in winter.'
    ],'Which claim can the class make about its result?','The sunny tray lost more water during the trial.',['The sunny tray always loses more water in winter.','Both trays lost the same amount.'],2,
    'The trays started equal, then the sunny tray held less. That supports the result for this trial, not an all-season rule.'),
    caseFor('saltdunes','Two visits to the dunes',[
      'The ranger’s report compared two visits to the same beach.',
      'The report recorded footprints beside the fence on both visits.',
      'The ranger did not see who made the footprints, and the report included no photographs.',
      'A local sign reminded people to walk on the marked track.'
    ],'Which claim is supported without guessing who left the footprints?','The report recorded footprints on both visits.',['The ranger saw two people leave the track.','The sign stopped everyone leaving the track.'],1,
    'The report records where footprints were found. It does not identify who made them or establish whether the sign changed anyone’s behaviour.'),
    caseFor('sound','The class sound test',[
      'Two groups decided to test how much sound got through a closed door.',
      'One group used a bell. The other used a drum.',
      'Only the drum could be heard in the corridor.',
      'The groups did not measure how loud either instrument was inside.'
    ],'Which claim is backed by what the groups heard?','They heard only the drum in the corridor.',['The door blocks every bell sound.','The drum and bell were equally loud inside.'],2,
    'They recorded what could be heard in the corridor. They did not test every bell or measure the instruments’ starting volumes.')
  ],
  6:[
    caseFor('poll','Who answered the canteen poll?',[
      'The canteen asked for feedback about adding a soup option.',
      'The survey link was printed only on receipts for hot lunches.',
      'Of 40 students who replied, 30 supported soup.',
      'The school has more than 300 students.'
    ],'Which conclusion best accounts for how the evidence was collected?','Most respondents wanted soup, but the poll may not represent the whole school.',['Most students at the school wanted soup.','The poll proves students who pack lunch dislike soup.'],1,
    'Receipts for hot lunches mainly reached students already buying those lunches. The result shows what respondents preferred, not what the whole school preferred.'),
    caseFor('beetle','An overdue garden survey',[
      'Volunteers counted 18 beetles this autumn and 9 last autumn.',
      'They searched the garden for 40 minutes this autumn but only 20 minutes last autumn.',
      'Both counts took place shortly after rain.',
      'The newsletter said the garden now had twice as many beetles.'
    ],'What should a careful reader say about the newsletter’s claim?','More were counted, but that does not prove the population doubled.',['The beetle population definitely doubled.','Rain proves the two counts cannot be compared at all.'],1,
    'Twice as much search time could explain a higher count. To compare populations, the volunteers would need the same search effort and a consistent method.'),
    caseFor('travel','Did the bus route get faster?',[
      'A local article compared two journeys on the same bus route.',
      'The first took 35 minutes at 8 am and the second took 25 minutes at noon.',
      'Roadworks on the route were finished the day before the second trip.',
      'No other journeys were timed.'
    ],'Why can the writer not conclude that finishing the roadworks saved ten minutes?','The trips were at different times, so traffic may have differed.',['The measurements show both journeys took the same time.','Noon journeys must always be ten minutes shorter.'],1,
    'Time of day changed as well as the roadworks. Similar trips at the same time of day would give a fairer comparison.')
  ]
};
export function evidenceRounds(year) {
  return cases[year] ?? [];
}
