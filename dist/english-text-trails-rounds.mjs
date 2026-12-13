// All texts are original miniatures. Dates and reports are fictional, not sources
// for history. A star marks the single line requested by the instruction.
// Keep the three sentences in their original reading order in every round.
function page(label, ...lines) {
  const target = lines.findIndex(line=>line.startsWith('*'));
  return { label, lines:lines.map(line=>line.replace(/^\*/,'')), target };
}

function pair(title, instruction, a, b, link, other, distractor, hint, why) {
  return {title, instruction, pages:[a,b], link, options:[link,other,distractor], hint, why};
}

const bank = {
  3: [
    [ // Recommendation or rule?
      pair('Kite day', 'Pin what each writer asks you to bring.',
        page('Club note', 'We meet on the oval.', '*You could bring a hat.', 'We have spare kites.'),
        page('Race note', '*You must bring a hat.', 'The race starts at ten.', 'Flags mark the start.'),
        'B makes it a rule.', 'A makes it a rule.', 'Both give a choice.',
        'Find the two hat lines. Which one gives you a choice?',
        '“Could” offers a choice. “Must” makes the hat a rule in B.'),
      pair('Reading den', 'Pin how each note asks for quiet.',
        page('While we record', 'The red light is on.', 'The microphone is ready.', '*You must stay silent.'),
        page('While we read', 'Our story is starting.', '*You could use a whisper.', 'Take a seat on the rug.'),
        'A is firmer.', 'B is firmer.', 'Both insist on silence.',
        'Listen to the difference between a rule and an idea.',
        'A requires silence. B suggests a quiet way to speak.'),
      pair('Snacks', 'Pin the advice about fruit.',
        page('After sport', '*We should pack fruit.', 'There is water at the gate.', 'Lunch is at noon.'),
        page('Picnic plans', 'We have rolls for lunch.', 'We can sit by the pond.', '*We might pack fruit.'),
        'A recommends it more strongly.', 'B recommends it more strongly.', 'Both say fruit is a rule.',
        'Look for “should” and “might”. Which sounds more like advice?',
        'A says packing fruit is a good idea. B leaves it as a possibility.')
    ],
    [ // How sure is each writer?
      pair('Little seeds', 'Pin each guess about when the seeds will sprout.',
        page('First diary', 'I watered the seeds.', '*They might sprout today.', 'I left the pot in the sun.'),
        page('Second diary', 'I see a crack in a seed.', 'It has grown bigger.', '*They will sprout today.'),
        'B sounds more certain.', 'A sounds more certain.', 'Neither expects sprouts.',
        'Find what the writers think will happen today.',
        '“Might” leaves room for doubt. “Will” sounds certain, even if B could be wrong.'),
      pair('Cloud watch', 'Pin the rain forecast in each message.',
        page('From the hill', '*It will rain soon.', 'The sky is grey.', 'I have my boots.'),
        page('From the bay', 'It is cool here.', '*It may rain soon.', 'My coat is in my bag.'),
        'A sounds more certain.', 'B sounds more certain.', 'Both rule out rain.',
        'Look for what each writer thinks is about to happen.',
        'A predicts rain with “will”. B allows for rain with “may”.'),
      pair('Lost rabbit', 'Pin where each writer thinks Pip is.',
        page('First message', 'Pip missed breakfast.', 'Her bowl is full.', '*She may be in the shed.'),
        page('Reply', '*She might be in the shed.', 'I heard a rustle there.', 'I am going to look.'),
        'Both are unsure.', 'Only B is sure.', 'Both are sure.',
        'Do either of the lines about the shed say Pip is definitely there?',
        'Both “may” and “might” suggest a place to look, not a sure answer.')
    ],
    [ // Strength of feeling.
      pair('The show', 'Pin each writer’s opinion of the dance.',
        page('Front row', 'The dancers wore green.', '*I liked the dance a little.', 'The lights went out.'),
        page('Back row', 'A drum began to play.', '*I absolutely loved the dance!', 'We clapped at the end.'),
        'B shows more delight.', 'A shows more delight.', 'Both dislike the dance.',
        'Find the lines about liking the dance, not what happened on stage.',
        '“A little” softens A’s praise. “Absolutely loved” makes B’s delight stronger.'),
      pair('The slide', 'Pin the words that show how scared each rider felt.',
        page('First ride', '*I was terrified at the top.', 'I slid down fast.', 'Dad waved from the bottom.'),
        page('Next ride', 'I climbed the ladder.', 'A gull flew past.', '*I felt a bit nervous.'),
        'A shows greater fear.', 'B shows greater fear.', 'Both sound fearless.',
        'Compare a small worry with a very strong fear.',
        'A’s “terrified” shows far more fear than B’s “a bit nervous”.'),
      pair('The wait', 'Pin how each writer felt about the delay.',
        page('On the bus', 'We waited ten minutes.', 'Another bus went by.', '*I was a little cross.'),
        page('At the stop', 'The bus was late.', '*I was furious!', 'I walked home.'),
        'B sounds angrier.', 'A sounds angrier.', 'Neither sounds cross.',
        'Decide which feeling word is stronger than “a little cross”.',
        'Both writers are cross, but “furious” shows much stronger anger in B.')
    ]
  ],
  4: [
    [ // Compare two reports of similar events for the school paper.
      pair('Sports day', 'Pin what each report says about the relay result.',
        page('School paper · 1985', 'Two teams ran the relay.', '*Blue won by two seconds.', 'The race finished at noon.'),
        page('School paper · 2025', 'Four teams ran in the rain.', 'We watched from the stand.', '*Blue had the most thrilling win ever!'),
        'A gives a fact. B adds a judgement.', 'B gives a fact. A adds a judgement.', 'Both give a winning time.',
        'Look for the winner in each report. Can a stopwatch measure excitement?',
        'A reports a gap a timer could check. “Most thrilling” tells us what B thought of the win.'),
      pair('The new mural', 'Pin the descriptions of the finished mural.',
        page('School paper · 1990', 'Class 4 painted the wall.', 'The last brush dried on Friday.', '*Our mural is a masterpiece!'),
        page('School paper · 2025', '*The new mural shows twelve parrots.', 'Two classes helped paint it.', 'The principal thanked them.'),
        'A praises it. B gives a count.', 'A counts birds. B praises the mural.', 'Both praise the mural.',
        'Find a judgement about the picture and a detail you could count.',
        'Calling a painting a masterpiece is an opinion. The birds in B can be counted.'),
      pair('The concert', 'Pin each report’s description of the singing.',
        page('School paper · 1978', '*The choir sang three songs.', 'The hall had fifty chairs.', 'The concert ended at six.'),
        page('School paper · 2025', 'We met in the new hall.', '*The voices sounded magical.', 'The concert ended at seven.'),
        'Only B gives a personal view of the singing.', 'Only A gives a personal view of the singing.', 'Both tell us the number of songs.',
        'Compare a musical detail that can be checked with how the music felt.',
        'The three songs can be checked against a programme. “Magical” is B’s own judgement.')
    ],
    [ // Similar school events, different tools.
      pair('Excursion news', 'Pin how families gave permission for the trip.',
        page('School news · 1982', 'Year 4 visited a farm.', '*Parents signed paper slips.', 'We fed the lambs.'),
        page('School news · 2025', '*Parents gave permission in the school app.', 'We took a bus to the farm.', 'The lambs came to the fence.'),
        'Paper in A, digital approval in B.', 'Digital approval in A, paper in B.', 'Both needed a paper slip.',
        'Find the job the parents did before the trip.',
        'Both trips needed permission. The later report mentions an app instead of a paper slip.'),
      pair('Festival photos', 'Pin where families saw the class photos.',
        page('School news · 1975', 'The class posed beside the stage.', 'A teacher took our picture.', '*Families saw the prints on a noticeboard.'),
        page('School news · 2025', 'The class gathered under the lights.', '*Families opened the photos in an online album.', 'The teacher packed up the camera.'),
        'A used a physical display. B used an online album.', 'A used an online album. B used a physical display.', 'Both displayed prints at school.',
        'Find where the pictures could be viewed, rather than where they were taken.',
        'Only A points to prints on a board. B describes looking at pictures online.'),
      pair('A message home', 'Pin how the campers sent news to their families.',
        page('Camp paper · 1989', '*Campers posted handwritten cards home.', 'The trip lasted a week.', 'Everyone returned on Friday.'),
        page('Camp paper · 2025', 'The camp lasted four days.', 'It rained on Friday.', '*Campers sent a video message home.'),
        'The news changed from written to recorded.', 'Both groups posted cards.', 'The later campers wrote instead of filming.',
        'Look for the kind of message sent home, not how long camp lasted.',
        'A used words on cards sent by post. B recorded moving pictures and sound.')
    ],
    [ // Discover continuities as well as changes.
      pair('The fun run', 'Pin where each run ended.',
        page('Town paper · 1964', 'Runners left from the pool.', '*They finished beside the clock tower.', 'A bell rang for the winner.'),
        page('Town paper · 2025', 'The run began at the oval.', 'Families waved from the footpath.', '*The clock tower marked the finish.'),
        'The start changed but the finish stayed.', 'The finish changed but the start stayed.', 'Both runs started and ended at the pool.',
        'Look for the place beside the finish, then compare the two starts.',
        'Both runs ended at the clock tower. The starts moved from the pool to the oval.'),
      pair('Book week', 'Pin who chose the winning costume.',
        page('School news · 1980', '*The pupils voted for the winner.', 'A pirate took first place.', 'We cheered from the steps.'),
        page('School news · 2025', 'This year a dragon won.', '*Students chose the winner by voting.', 'The prize was a book.'),
        'Different costumes won the same kind of vote.', 'Only teachers chose the later winner.', 'A dragon won both votes.',
        '“Pupils” and “students” describe the same group. What did they do?',
        'Both results came from a student vote, but a pirate and a dragon won in different years.'),
      pair('Cake stall', 'Pin what the money from each sale paid for.',
        page('School news · 1970', 'Our stall sold apple cakes.', 'We raised thirty dollars.', '*The money bought library books.'),
        page('School news · 2025', '*The school bought books for the library with the takings.', 'The stall sold cupcakes.', 'We raised two hundred dollars.'),
        'Different totals paid for the same kind of gift.', 'Both stalls raised the same amount.', 'The later sale paid for cakes instead of books.',
        'Compare what the money bought, not what was on the stall.',
        'The dollar amounts differ. Both reports say the money paid for books for the library.')
    ]
  ],
  5: [
    [ // Infer the setting from the constraints behind everyday writing.
      pair('Two ways to school', 'Pin the travel clue that reveals each school’s setting.',
        page('School welcome', 'Lessons begin at nine.', '*Our boat picks up children at each island jetty.', 'Your teacher will meet you.'),
        page('School welcome', '*Catch the tram outside the central railway station.', 'The school gates open at eight.', 'Meet your teacher in the hall.'),
        'A serves islands. B has a city transport network.', 'A relies on rail. B needs water transport.', 'Both depend on boats.',
        'Find the collection points. What kind of place needs a jetty?',
        'The boat stops show an island route. A tram and a central station suggest an urban network in B.'),
      pair('Weekend walks', 'Pin the local hazard that shapes each walking plan.',
        page('Trail guide', '*Wait until the tide uncovers the rock path.', 'Follow the blue markers.', 'The walk takes half an hour.'),
        page('Trail guide', 'Leave the car park before noon.', 'Stay between the orange poles.', '*Deep snow can hide the track.'),
        'A follows sea levels. B allows for snow cover.', 'Both walks depend on low tide.', 'A crosses snow. B follows a tidal path.',
        'Find what could cover the route in each place.',
        'A is a coastal route that appears as the tide drops. In B, snow can hide the route.'),
      pair('Morning deliveries', 'Pin how the local setting changes the final delivery step.',
        page('Delivery note', 'Leave the depot at six.', 'Check the parcel labels.', '*Take the lift to each flat in the tower.'),
        page('Delivery note', 'The van leaves after breakfast.', '*Leave each parcel at the farm gate beside its cattle grid.', 'Note the time on the sheet.'),
        'A plans for high-rise homes. B plans for farms.', 'A is rural. B serves city flats.', 'Both deliver to a tower.',
        'Find the destination, not the time the van leaves.',
        'The lift and flats suggest a tall residential building. Cattle grids at farm gates suggest a rural route.')
    ],
    [ // What a dated text tells us about tools available to its writer.
      pair('Sending a story', 'Pin the step that dates the way each paper receives stories.',
        page('Junior paper · 1960', 'Write about a local event.', 'Keep your story to one page.', '*Post your entry in a stamped envelope.'),
        page('Junior paper · 2025', 'Tell us what happened in your street.', '*Upload your story through our website.', 'Winners appear on Friday.'),
        'The later paper accepts online entries.', 'The earlier paper accepts uploads.', 'Both ask for stamps.',
        'Look for the submission method rather than the writing topic.',
        'The older instructions rely on post. The later paper can receive a digital file directly.'),
      pair('Results desk', 'Pin how each reporter sent the score from the ground.',
        page('Reporter’s diary · 1952', '*I queued at the public telephone to ring the desk.', 'I had written down every score.', 'My report made the evening paper.'),
        page('Reporter’s diary · 2025', 'The final siren sounded.', 'I checked my figures twice.', '*I sent the score from my mobile at the boundary.'),
        'B could report without leaving the boundary.', 'A reported from a mobile.', 'Both reporters queued to make a call.',
        'Which reporter needed a particular place to use a phone?',
        'A had to reach a shared telephone. B carried the device, so the score could be sent from beside the field.'),
      pair('A photo for the front page', 'Pin what affected how soon each photographer could check the picture.',
        page('Diary · 1984', 'The winner held up the cup.', '*I had to wait for the film to be developed.', 'The photograph went on page one.'),
        page('Diary · 2025', '*The camera screen showed the photo straight away.', 'The winner was still waving.', 'We chose the sharpest picture.'),
        'B could check the image during the event.', 'Both waited for film to be developed.', 'Only A saw an instant preview.',
        'Find when the picture became visible to the photographer.',
        'A waited for processing. B’s screen gave immediate feedback, leaving time for another shot.')
    ],
    [ // Infer why writers in different places emphasise different needs.
      pair('Garden rules', 'Pin the local reason for each watering rule.',
        page('Hill garden notice', 'Please water with a small can.', '*The rainwater tank is almost empty.', 'Return the can to the shed.'),
        page('Valley garden notice', 'Leave the hoses rolled up.', 'The shed will be locked tonight.', '*The beds are still soaked after the flood.'),
        'A must save scarce water. B already has too much.', 'Both gardens are short of water.', 'B is trying to refill an empty tank.',
        'A rule says what to do. Find the reason the garden needs it.',
        'Both notices limit watering, but the hill has too little water and the valley has too much.'),
      pair('An early market', 'Pin why each market starts before sunrise.',
        page('Inland bulletin', '*The midday heat wilts our fresh herbs.', 'The herb stall opens at five.', 'Bring a shopping bag.'),
        page('Harbour bulletin', 'The fish market opens at five.', '*The boats land their catch just before dawn.', 'Baskets are available at the gate.'),
        'A avoids heat. B meets the returning fleet.', 'Both open early to avoid the heat.', 'A follows boats. B protects herbs.',
        'The opening time is shared. Look for the local reason behind it.',
        'Heat threatens the inland produce. At the harbour, stallholders can sell fish as soon as the boats return.'),
      pair('Two libraries', 'Pin what makes a different service useful in each place.',
        page('Valley library', 'Our book van starts next week.', 'Borrowers can keep books for a month.', '*The nearest town is a two-hour drive away.'),
        page('Station library', '*Hundreds of commuters pass this doorway each morning.', 'We now open at seven.', 'Drop books into the return box.'),
        'A reaches distant readers. B fits the morning rush.', 'Both are far from public transport.', 'A serves a rush of commuters. B serves remote farms.',
        'Which place has many people passing, and which is far from town?',
        'Distance explains why A takes books to readers. The flow of commuters explains B’s early opening.')
    ]
  ],
  6: [
    [ // Two complete micro-stories with contrasting responses to one dilemma.
      pair('A prize to share', 'Pin the moment each winner decides whether to share the credit.',
        page('The lantern', 'Ivy’s lantern won the cup.', '*She called the class up beside her for the photo.', 'Thirty paper stars shone over their heads.'),
        page('The kite', 'Three friends built a kite that won first prize.', 'The photographer asked for the builders.', '*Finn stepped forward alone and tucked the team list away.'),
        'A shares recognition. B keeps it for one person.', 'Both winners hide their teams.', 'A claims the whole prize. B shares it.',
        'Find the decisions about who appears in the photographs.',
        'Ivy invites others into the picture. Finn hides the list, suggesting he wants the credit alone.'),
      pair('An unexpected guest', 'Pin how each group first responds to an outsider.',
        page('Tide pool', '*When the striped fish arrived, the shoal closed ranks against it.', 'The tide swept over the rocks.', 'The visitor slipped into a quieter pool.'),
        page('Winter shelter', 'A dripping moth reached the shelter.', '*The beetles shuffled apart to make room.', 'Rain drummed on their leaf all night.'),
        'A shuts someone out. B makes space.', 'Both groups turn away a visitor.', 'A welcomes a stranger. B sends one away.',
        'Look at the groups’ movements, not the weather.',
        'Closing ranks blocks the newcomer. Moving apart creates shelter for a stranger.'),
      pair('The request', 'Pin what each character does after being asked to keep a secret.',
        page('The costume', 'Mira promised not to reveal the costume.', 'Someone asked what was inside the box.', '*She changed the subject to the music.'),
        page('The ending', 'Rory agreed not to spoil the play.', '*At lunch he whispered the final twist to his neighbour.', 'That evening the curtain rose.'),
        'A protects the surprise. B reveals it.', 'A gives a clue. B avoids the question.', 'Both keep their promises.',
        'Find the action that tests each promise, not the promise itself.',
        'Mira avoids an answer. Even a whisper gives away the ending, so Rory breaks his promise.')
    ],
    [ // Find a shared idea beneath different plot details.
      pair('Starting again', 'Pin the decision that shows how each character responds to a setback.',
        page('First flight', 'The paper plane nosedived into the grass.', 'A crow watched from the fence.', '*Lara folded the wings again and launched it once more.'),
        page('First concert', '*After missing the last note, Jo practised that bar every morning.', 'A week passed.', 'At the concert the final note rang clear.'),
        'Both keep trying, but only B confirms success.', 'Both give up after a mistake.', 'Only A learns from an early setback.',
        'Look for what happens after the mistake. Is the result of each second attempt known?',
        'Lara and Jo both try again. Only Jo’s ending tells us the next performance worked.'),
      pair('Paying attention', 'Pin what each character notices that changes the search.',
        page('The missing lamb', 'We had searched all morning.', '*A patch of white wool snagged on the gate caught my eye.', 'Beyond that gate, a lamb peered from the ferns.'),
        page('The lost keys', 'Every drawer in the kitchen stood open.', 'I sat down beside the sofa.', '*A small jingle under the cushion made me reach inside.'),
        'Both follow a clue, one seen and one heard.', 'Both are guided by a sound.', 'Only B spots a visual clue.',
        'Which detail draws the searcher’s attention to a new place?',
        'Wool is a visual clue. A jingle is a sound clue. Both shift the search towards a likely hiding place.'),
      pair('A small kindness', 'Pin the choice that costs each character something to help another.',
        page('Last seat', '*Nico gave his place on the bus to a tired walker.', 'The doors closed behind her.', 'The next bus was half an hour away.'),
        page('Last bun', 'A hungry child waited by the empty stall.', '*I split my only bun and handed over half.', 'We ate in the sunshine.'),
        'Both give something up, a seat or part of a meal.', 'Both help by giving food.', 'Only A loses something by helping.',
        'Look for what each character could have kept.',
        'Nico loses a place on the bus. The narrator keeps less food. The shared theme is generosity.')
    ],
    [ // Fictional media: source, place, date and purpose shape the same event.
      pair('The harbour bridge', 'Pin the effect of the bridge opening on each group of readers.',
        page('Island radio · opening day, 1996', 'The ribbon fell at noon.', '*Island families can now reach the hospital after the last ferry.', 'Our reporter is at the ceremony.'),
        page('Port news · anniversary, 2026', 'Thirty years ago the bridge opened.', 'The old bell still hangs on the wharf.', '*Within a year our ferry crews had lost their regular work.'),
        'A welcomes access. B looks back on lost jobs.', 'Both celebrate new ferry jobs.', 'A counts past job losses. B predicts easier travel.',
        'Whose needs matter to the island broadcast and to the port’s later account?',
        'The island broadcast stresses immediate access. The port has since seen what the change meant for its crews.'),
      pair('The new railway', 'Pin what each report says the rail opening meant for the local community.',
        page('Town news · opening day, 1970', '*Today our growers can send peaches to the city overnight.', 'The first train left at dusk.', 'The brass band played it out.'),
        page('City review · fifty years later, 2020', 'The railway opened in 1970.', '*Our central market soon had fresh peaches on more stalls.', 'The first engine is now in a museum.'),
        'A focuses on growers. B recalls the effect on city shoppers.', 'Both focus on the museum collection.', 'A reports city shopping. B predicts farm deliveries.',
        'One account is from the growing town. The other looks back from the city.',
        'The town reports a new route for sellers. The city can look back at the wider choice for buyers.'),
      pair('The coastal reserve', 'Pin the change each report links to the reserve opening.',
        page('Beach bulletin · opening week, 2005', 'The new reserve opened on Monday.', 'A ranger cut the ribbon.', '*Our club must move its beach races outside the nesting zone.'),
        page('Regional wildlife news · 2025', '*In the twenty years since opening, nesting birds have returned to three beaches.', 'The reserve turns twenty this week.', 'A new map marks the boundaries.'),
        'A gives an immediate restriction. B reports a later wildlife observation.', 'Both prove the reserve caused the birds to return.', 'A reports a long-term trend. B gives a rule for runners.',
        'Which source serves runners now, and which can look back over many breeding seasons?',
        'The club needs a new course. The wildlife report has a longer view, but a trend alone cannot prove its cause.')
    ]
  ]
};

function shuffle(rows,rng) {
  const list = [...rows];
  for (let n=list.length-1;n>0;n--) {
    const i = Math.floor(rng()*(n+1));
    [list[n],list[i]] = [list[i],list[n]];
  }
  return list;
}

// Practice and the three checks never reuse a text. Every set of checks
// includes one pair from each of the year's three distinct comparisons.
export function makeTrailRound(year,rng=Math.random) {
  if (!Number.isInteger(year) || !Object.hasOwn(bank,year)) throw new RangeError('Choose Year 3 to 6.');
  const groups = bank[year].map(group=>shuffle(group,rng));
  const checks = groups.map(([pair],group)=>({...pair, group}));
  return [{...groups[0][1],group:0},...shuffle(checks,rng)].map((item,i)=>({
    ...item, practice:i===0, options:shuffle(item.options,rng),
    pages:item.pages.map(p=>({...p,lines:[...p.lines]}))
  }));
}

export function checkTrail(task,pins,link) {
  if (!Array.isArray(pins) || pins.length!==2 || !task.options.includes(link) ||
      !task.pages.every((p,i)=>Number.isInteger(pins[i]) && pins[i]>=0 && pins[i]<p.lines.length)) {
    return {complete:false, correct:false, note:'Pin a line in A and B, then choose a link.'};
  }
  // Give feedback on the evidence before judging a conclusion. Do not
  // accept an unsupported guess, even if the chosen link happens to fit.
  const miss = task.pages.findIndex((p,i)=>pins[i]!==p.target);
  if (miss>=0) return {complete:true,correct:false,miss,
    note:'Try a different line in '+(miss===0?'A':'B')+'. '+task.hint};
  if (link!==task.link) return {complete:true,correct:false,miss:2,
    note:'Both lines fit. Try a different link. '+task.hint};
  return {complete:true,correct:true,note:task.why};
}
