import { words6 } from './english-bank-words.mjs';
import { stories6 } from './english-bank-stories.mjs';

// Stage 3: hear a word part in a familiar word, then apply it to a new one.
// [sentence, correct, alternatives, nudge, explanation]. Pools 0 and 1 teach;
// the next four mix new technical terms with meaning-based spelling decisions.
export const roots = [
  [
    ['Jin spoke into the ___ so everyone could hear.', 'microphone', ['microscope', 'microfone'],
      'Think of the ph in telephone. Both have to do with sound.', 'The Greek part phon means sound. Keep ph in microphone.'],
    ['A ___ measured the temperature in the greenhouse.', 'thermometer', ['telescope', 'thermometre'],
      'Thermal blankets keep you warm. Look for therm and the ending for a measuring tool.', 'Greek therm means heat. An instrument uses -meter; a unit of length is a metre.'],
    ...words6[0]
  ],
  [
    ['A safety officer came to ___ the new climbing frame.', 'inspect', ['inspekt', 'inject'],
      'An inspector looks closely. Keep the same letters for looking.', 'Latin spect means look. Inspect means to check by looking closely.'],
    ['We used a trolley to ___ the books to the hall.', 'transport', ['transplant', 'transpourt'],
      'A portable radio is easy to carry. Find the same part here.', 'Latin port means carry. Transport means to carry something from one place to another.'],
    ...words6[1]
  ],
  [
    ['Kai used a ___ to see cells in a leaf.', 'microscope', ['microphone', 'microskope'],
      'Micro means small. Think about how telescope ends.', 'The Greek parts micro and scope tell us this is a tool for looking at tiny things.'],
    ['A ___ let us see the rings of a distant planet.', 'telescope', ['telephone', 'tellescope'],
      'The beginning of television means far away. The ending is about seeing.', 'Greek tele means far away. A telescope brings distant sights into view.'],
    ['The camera used light to make a ___.', 'photograph', ['fotograph', 'phonograph'],
      'Find the part in photography that means light, not sound.', 'Photo comes from the Greek for light. Graph means write or record. Keep both ph pairs.'],
    ['The scientist studies living things. Her subject is ___.', 'biology', ['geology', 'bioligy'],
      'Biodegradable starts with a part meaning life. Look for the ending -logy.', 'Greek bio refers to life. Biology is the study of living things.'],
    ['A ___ is a written account of someone’s life.', 'biography', ['geography', 'biografy'],
      'Bio has to do with life. Look for the spelling of graph.', 'Bio means life and graph relates to writing. Biography keeps the ph.'],
    ['To learn about rocks and the history of the Earth, we studied ___.', 'geology', ['biology', 'geolegy'],
      'Look for the start of geography and the ending for a field of study.', 'Greek geo means earth. Add -logy to make geology.'],
    ...words6[2]
  ],
  [
    ['One ___ cheered from the grandstand.', 'spectator', ['spectater', 'projector'],
      'Think about who is watching. Keep spect and the ending -ator.', 'Spect is from the Latin for look. A spectator watches an event.'],
    ['This ___ radio is light enough to carry.', 'portable', ['portible', 'visible'],
      'The root in transport means carry. Use -able for something you can carry.', 'Portable keeps the Latin root port and adds -able.'],
    ['The exhibition used a ___ to throw an image onto a wall.', 'projector', ['protector', 'projecter'],
      'Find the same root as eject. The machine ends in -or.', 'Latin ject means throw. A projector throws light forwards.'],
    ['Press the button to ___ the disc from the player.', 'eject', ['inject', 'ejeckt'],
      'Think of the root in project. Here the disc moves out, not in.', 'The e- in eject means out. The Latin root ject means throw.'],
    ['The clock has a swinging weight called a ___.', 'pendulum', ['pendulom', 'projector'],
      'A pendant hangs down. Keep pend and finish with -ulum.', 'Latin pend means hang. A pendulum hangs and swings.'],
    ['The tiny charm hanging from the chain is a ___.', 'pendant', ['pendulum', 'pendunt'],
      'Use the same start as pendulum, then -ant.', 'The Latin root pend means hang. A pendant hangs from a chain.'],
    ...words6[3]
  ],
  [
    ['A ___ made the coach’s voice louder across the oval.', 'megaphone', ['megafone', 'megaphon'],
      'Think of a telephone. The same five letters go at the end.', 'Greek mega means large and phon means sound. A megaphone makes sound carry.'],
    ['We wore ___ socks to keep our feet warm.', 'thermal', ['thermel', 'thurmal'],
      'Use the start of thermometer and the ending -al.', 'The Greek part therm is about heat. Thermal socks help keep heat in.'],
    ['A ___ let the team listen to whale calls underwater.', 'hydrophone', ['hidrophone', 'hydrofone'],
      'Use hydr for water and phone for sound.', 'The Greek parts hydr and phon point to water and sound. A hydrophone records sound underwater.'],
    ['The instrument that measures air pressure is a ___.', 'barometer', ['barometre', 'baromiter'],
      'Like a thermometer, this device ends in -meter.', 'Greek metr is about measure. A barometer measures air pressure.'],
    ['The council uses ___ power from flowing water.', 'hydroelectric', ['hidroelectric', 'hydroelektric'],
      'Think of the water in a hydrant. Then add electric.', 'Greek hydr means water. Hydroelectric power uses moving water to generate electricity.'],
    ['After a hot run, the team drank water to avoid ___.', 'dehydration', ['dehidration', 'dehydrasion'],
      'Hydrate has a y. Drop its final e before -ion.', 'Keep hydr, from the Greek for water. Dehydration happens when you lose too much water.'],
    ...words6[4]
  ],
  [
    ['Regular ___ of the bridge helps the council spot cracks.', 'inspection', ['inspektion', 'inspecshun'],
      'Start with inspect. Add -ion and listen to the change in sound.', 'The Latin root spect stays in inspection. The letters tion sound like “shun”.'],
    ['A film ___ filled the screen with light.', 'projection', ['projektion', 'projecsion'],
      'Start with project, then add -ion.', 'Project keeps the Latin part ject in projection, even though the t sounds different.'],
    ['Cocoa from another country is an ___ in Australia.', 'import', ['impoort', 'inport'],
      'Port means carry. Before p, the beginning meaning in becomes im-.', 'An import is carried into a country. Latin port keeps its spelling after im-.'],
    ['Wool sent to another country is an ___.', 'export', ['exsport', 'expourt'],
      'Use the beginning ex- for out and the root for carry.', 'An export is carried out of a country. Keep the Latin root port.'],
    ['The tiny print was barely ___ without a magnifying glass.', 'visible', ['visable', 'vizible'],
      'Think of vision. Keep vis and finish with -ible.', 'The Latin part vis relates to seeing. Visible means able to be seen.'],
    ['The first draft needed ___ before we published it.', 'revision', ['revition', 'revizion'],
      'Read it again with fresh eyes. Think about the spelling of vision.', 'Re- means again. The Latin part vis means see. Revision means looking again to make changes.'],
    ...words6[5]
  ]
];

// The two voices discuss the same event. Each second step asks for a single
// strongest piece of evidence, not a second guess at the author’s opinion.
export const storyPools = [
  [
    [['Notice: The skate park will open on Saturday.', 'Ari: At last, our dull park will come alive!', 'Lee: I liked the quiet corner we had.', 'Notice: The entrance is on Hill Road.'],
      'How does Ari feel compared with Lee?', 'Ari welcomes the change; Lee misses the quiet.', 'Both wish the park would stay quiet.', 'Lee is more excited than Ari.', 1,
      'Which speaker makes the old park sound boring?', '“At last” shows eagerness. “Dull” tells us what Ari thought of the old park.'],
    [['Record: Our school planted twelve trees.', 'Jo: We planted them next to the courts.', 'Sam: Just twelve? What a tiny effort!', 'Record: Two classes helped.'],
      'Who makes the number sound disappointing?', 'Sam, by making twelve sound too few.', 'Jo, by naming the courts.', 'The record keeper, by counting trees.', 2,
      'Find a judgement rather than a count or a place.', '“Just” and “tiny” make the count sound disappointing. The number itself does not.'],
    ...stories6[0]
  ],
  [
    [['Report: The lunch break grew by ten minutes.', 'Ali: Ten more minutes means another round of tiggy.', 'Bea: Those endless minutes drag on forever.', 'Report: Lunch starts at noon.'],
      'How does Bea make the longer break sound?', 'Tedious, by exaggerating its length.', 'Useful, by naming a game.', 'Exciting, by describing the bell.', 2,
      'Can a school break really last forever?', '“Endless” and “forever” exaggerate to show boredom. Ali sees a chance to play.'],
    [['Note: The class visited a frog pond.', 'Dot: What a filthy swamp! Keep my shoes away.', 'Pia: I loved finding tadpoles in the shallows.', 'Note: We left after lunch.'],
      'Which choice of words pushes readers away from the pond?', 'Dot uses an unpleasant label.', 'Pia names a small animal.', 'The note reports the time.', 1,
      'Which writer uses a word that means very dirty?', '“Filthy swamp” is a judgement. Pia describes the same place with affection.'],
    [['Record: A bus now stops outside the library.', 'Lou: It blocks my view of the trees.', 'Record: It stops twice an hour.', 'Sol: Our little bus is a lifeline for readers!'],
      'How does Sol frame the bus service?', 'As essential help, not just a ride.', 'As a nuisance outside the window.', 'As a service that rarely runs.', 3,
      'Which comparison makes the bus sound vital?', 'Calling the bus a “lifeline” compares it to something that keeps people safe. Lou notices a drawback instead.'],
    [['Billie: A sea of rubbish swallowed the beach.', 'Count: We collected 16 wrappers.', 'Rae: I found fewer wrappers than last week.', 'Count: The clean-up took half an hour.'],
      'Who uses dramatic imagery instead of a measurement?', 'Billie, to make the problem feel enormous.', 'Rae, to compare two visits.', 'The counter, to report how long it took.', 0,
      'A beach cannot literally be swallowed by wrappers.', 'Billie’s “sea of rubbish” paints a dramatic picture. The count and comparison give other ways to judge the problem.'],
    ...stories6[1]
  ],
  [
    [['Shop advert: Our new jackets are half price!', 'Parent: The discount applies to adult sizes only.', 'Receipt: An adult jacket cost $30.', 'Shop advert: Visit our store today.'],
      'Why could a family reading the advert be misled?', 'It leaves out which sizes qualify.', 'It names the wrong shop.', 'It says the jackets are free.', 1,
      'Which detail would matter when buying for a child?', 'The advert omits the size limit. A parent adds the detail a family would need.'],
    [['Survey: Eight chess club members replied.', 'Club poster: Everybody loves chess!', 'Report: All eight chose chess over cards.', 'Report: The final starts at noon.'],
      'How might the survey group sway the result?', 'Only people already in the club replied.', 'The final is held at lunchtime.', 'Cards were offered as another choice.', 0,
      'Who is missing from the survey?', 'The replies come from chess club members, not the whole school. “Everybody” overstates what eight replies can show.'],
    [['Flyer: A free ride for every visitor!', 'Guide: The train circles the lake.', 'Map: The station is beside the gate.', 'Ticket office: Riders still pay a $5 park entry fee.'],
      'What would a visitor budgeting for the whole trip need to know?', 'The ride is free but the park is not.', 'The park is free but the ride is not.', 'A ticket includes lunch.', 3,
      'Compare the offer with the cost of getting to the ride.', 'The entry fee matters even when the ride costs nothing. The flyer only describes one part of the visit.'],
    [['Team post: We won every game this month!', 'Scores: Two wins at home.', 'Coach: That post counts home games only.', 'Scores: The next match is on Friday.'],
      'Why is the team post less conclusive than it sounds?', 'Its claim is broader than the games it counts.', 'It reports a match that has not happened.', 'The scores do not list any wins.', 2,
      'Which voice tells you what the team left out?', 'The coach explains the limit. Two wins at home tell us nothing about games played away.'],
    ...stories6[2]
  ],
  [
    [['Reporter: The music festival moved to the oval.', 'Resident: My baby could finally sleep at home.', 'Organiser: We lost our shelter from the rain.', 'Reporter: Six bands played.'],
      'What matters more to the organiser than to the resident?', 'Weather protection rather than quiet.', 'A shorter concert rather than a longer one.', 'Free tickets rather than good seats.', 2,
      'Which problem is caused by rain, not noise?', 'The organiser misses shelter. The resident values a quieter home. Both can be true.'],
    [['Cyclist: A smooth path would get me to school faster.', 'Ranger: The rough track keeps bikes away from nests.', 'Map: The track is 400 metres long.', 'Map: The entrance is by the creek.'],
      'What is the cyclist’s priority, compared with the ranger’s?', 'A quicker trip rather than protecting nests.', 'A longer track rather than a smooth one.', 'A better view rather than a shorter trip.', 0,
      'Find what would improve the rider’s journey.', '“Faster” gives the cyclist’s aim. The ranger focuses on the birds instead.'],
    [['Timetable: The library now closes at six.', 'Teacher: Pupils can stay to finish homework.', 'Poster: The change starts on Monday.', 'Caretaker: I will get home after my children’s bedtime.'],
      'What cost of the change does the caretaker notice?', 'Less time with family, unlike the benefit to pupils.', 'Less time to do homework in the library.', 'An extra fee to borrow books.', 3,
      'Whose evening changes once work finishes later?', 'Missing bedtime is a personal cost. The teacher focuses on extra study time for pupils.'],
    [['News: A new bridge has opened.', 'Ferry owner: Half my regular customers now walk across.', 'Walker: I no longer need to wait for a boat.', 'News: The bridge is 90 metres long.'],
      'Why might the owner feel differently from the walker?', 'The shortcut may cost the ferry business.', 'The owner takes longer to cross on foot.', 'The walker now needs more ferry tickets.', 1,
      'Which change affects the owner’s income?', 'When regular customers walk instead, the ferry can lose fares. The walker saves time.'],
    ...stories6[3]
  ]
];
