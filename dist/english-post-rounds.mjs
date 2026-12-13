// Original mini-texts. The same topic appears in contrasting versions so a
// reader needs the language, not a lucky topic match. First group in each
// bank supplies a coached example as well as a different independent check.

// Year 3: two letters, two readers, one purpose. [topic, reader, letter,
// other reader, letter, clue]. Each pass can reverse the letters.
const letters = [
  ['Give information', [
    ['Swimming day', 'Swimmers', 'Your race starts at noon. Bring your goggles.', 'Spectators', 'Cheer from the seats by the pool. The first race starts at noon.', 'Goggles are for racing; seats are for watching. Both notes give useful details.'],
    ['Book swap', 'Book owners', 'Label the book you are giving away. Drop it off by nine.', 'Helpers', 'Collect the books at nine. Put them on the tables by size.', 'One reader brings a book. The other sorts the books. Both notes give directions.'],
    ['Camping trip', 'Campers', 'Pack a torch and a sleeping bag. The bus leaves at ten.', 'Bus drivers', 'Pick up the campers at ten. Park the bus by the hall.', 'Packing a bag and parking the bus are different jobs. Both notes explain what to do.']
  ]],
  ['Tell a story', [
    ['A night in space', 'Cat fans', 'Your favourite kitten leapt onto the moon. One purr woke a star!', 'Dog fans', 'Your favourite pup ran across the moon. A star threw him a stick!', 'Purring and fetching are clues to the readers. Both notes turn the moon into a make-believe playground.'],
    ['Magic boots', 'Dancers', 'Put on your ballet shoes. In this tale, every twirl turns you into a butterfly!', 'Footballers', 'Lace up your footy boots. In this tale, your first kick sends you to Mars!', 'A twirl and a kick suit different readers. The impossible changes make both pieces stories.'],
    ['The tiny dragon', 'Gardeners', 'In your veggie patch, a dragon sneezed. All your pumpkins turned to gold!', 'Bakers', 'In your bakery, a dragon hiccupped. Your loaves grew wings and flew away!', 'A veggie patch and a bakery suit different readers. Both dragons do something magical.']
  ]],
  ['Win support', [
    ['A shady school', 'Students', 'Vote for more trees! You’ll have a cool place to play at lunch.', 'Families', 'Please donate a tree! Your children will have shade at lunch.', 'Voting and donating are different ways to help. Each note asks for action and gives a reason.'],
    ['Save the creek', 'Walkers', 'Take your litter home! A clean path makes your next walk safer.', 'Paddlers', 'Keep rubbish in your kayak! A clean creek is better for paddling.', 'The path and the kayak identify the readers. Each appeal gives a reason to stop littering.'],
    ['School concert', 'Singers', 'Join our choir! Your voice can make the final song soar.', 'Audience', 'Come and listen! Your cheers will help our choir shine.', 'One reader performs; the other listens. Both messages try to get someone to help.']
  ]]
];

// Year 4: three possible jobs for a page on the same topic. Every opening
// and ending belongs to a different genre. The brief selects a pair, not
// the order of some already correct sentences.
const pages = [
  ['Report', [
    ['The oval', 'Report the results for school news.', 'Four teams competed on Friday.',
      ['Blue wins sports day', 'Back the blue team!', 'The running track woke up'],
      ['Blue finished on 40 points, two ahead of Red.', 'Please cheer for Blue next time!', 'At dusk the track curled up and went to sleep.'],
      'A news headline states the result. The final scores let a reader check it.'],
    ['Seedlings', 'Give the class a factual garden update.', 'The class planted twelve seeds in June.',
      ['Ten seedlings appear', 'Plant your own garden!', 'The seeds had a secret'],
      ['Two seeds had not sprouted by July.', 'Buy a packet and start growing today!', 'At midnight they whispered the secret to a beetle.'],
      'The heading gives a count. The ending reports what happened by July.'],
    ['New books', 'Report what changed in our library.', 'On Monday the library received 20 books.',
      ['Book collection grows', 'Help fill our shelves!', 'The books escape at dawn'],
      ['The delivery included six picture books.', 'Donate your old books now!', 'By breakfast they had sailed into a fairy tale.'],
      'The headline states a change. The last detail describes the delivery without asking for anything.']
  ]],
  ['Story', [
    ['The lost key', 'Write a make-believe mystery with a solution.', 'At the gate, a tiny voice called for help.',
      ['A silver key whispered in my pocket.', 'A new gate opened on Monday.', 'Please help us fix the gate!'],
      ['I turned the key and freed the trapped fairy.', 'The gate is two metres high.', 'Give a gold coin today!'],
      'A talking key sets up a mystery. Freeing the fairy solves the problem.'],
    ['At the beach', 'Start with a talking animal and end in a magical place.', 'Suddenly the tide rushed in.',
      ['A dolphin offered me a ride to a secret island.', 'High tide was at ten.', 'Help protect the beach!'],
      ['We rode a wave right into the mermaid palace.', 'Water covered half the sand.', 'Join the beach clean-up on Sunday!'],
      'A talking dolphin begins the adventure. Reaching the palace finishes the journey.'],
    ['Star watch', 'Write a funny tale that solves the problem.', 'The night sky went dark.',
      ['A giant sneezed out all the stars.', 'Clouds arrived just after sunset.', 'Our town needs better streetlights.'],
      ['I tickled his nose and he sneezed them back!', 'The clouds stayed until dawn.', 'Ask the council for brighter lights!'],
      'The giant creates the problem. A second sneeze brings back the stars.']
  ]],
  ['Appeal', [
    ['Quiet corner', 'Persuade classmates to support a reading corner.', 'A quiet spot would help us finish our books.',
      ['We need a reading corner!', 'The library has two rooms.', 'Our rug grew wings and took off.'],
      ['Vote for a reading corner today!', 'Both rooms open at nine.', 'We landed on a cloud full of books.'],
      'A clear opinion leads into a reason. The final request tells readers how to help.'],
    ['Lunch club', 'Convince classmates to try chess.', 'You can learn new moves with a friend.',
      ['Chess is the best way to spend lunch!', 'Chess uses a board with 64 squares.', 'A chess piece challenged me to a duel.'],
      ['Come and play with us on Friday!', 'Each player begins with 16 pieces.', 'I won, and the king gave me his crown.'],
      'An opinion makes a claim. The invitation turns the reason into a next step.'],
    ['The big ride', 'Encourage families to join a bike ride.', 'The ride raises money for our playground.',
      ['Let’s ride for better play equipment!', 'The bike track is three kilometres long.', 'My bike turned into a rocket.'],
      ['Sign up for the ride with your family!', 'The track starts at the oval.', 'We zoomed past a surprised astronaut.'],
      'A shared goal comes first. The last line asks families to act on it.']
  ]]
];

// Year 5: cross out an off-purpose line, complete the text, then explain
// how the chosen language/structure works.
// [topic, brief, lead, keep, cut, finish, foil, why, foil, nudge]
const edits = [
  ['Explanation', [
    ['Rain tanks', 'Explain how a tank fills. Cut the opinion and finish the process.',
      'Rainwater lands on the roof.', 'Gutters carry it to a pipe.', 'A shiny tank looks fantastic!',
      'The pipe directs the water into the tank.', 'Treat your garden to a new tank!',
      'The final step shows where the water goes.', 'The ending asks the reader to buy something.',
      'Keep the step between the roof and the tank. Avoid selling anything.'],
    ['Paper recycling', 'Explain how paper is recycled. Cut the command and finish the process.',
      'Used paper is mixed with water.', 'The mixture breaks down into pulp.', 'Buy recycled notebooks today!',
      'The pulp is pressed and dried into sheets.', 'Our paper is the finest in town!',
      'The last step links the pulp to the finished product.', 'The last line praises one product.',
      'Look for actions in the process, not an instruction to a shopper.'],
    ['A cool drink', 'Explain why ice melts. Cut the preference and end with the result.',
      'An ice cube sits in a warm drink.', 'Heat passes from the drink into the ice.', 'Apple juice is my favourite drink.',
      'As the ice melts, it becomes liquid water.', 'Add a slice of lemon for the best flavour!',
      'Cause and effect explain a change of state.', 'A serving tip encourages us to try the drink.',
      'Trace a change in the ice. Flavour is not part of that change.']
  ]],
  ['Adventure', [
    ['The locked shed', 'Keep the mystery. Cut the sales pitch and finish on an unanswered question.',
      'A light flickered under the shed door.', 'Something inside scratched three times.', 'Get your new garden shed here!',
      'Who was tapping back from inside my pocket?', 'I opened the door and found our missing cat.',
      'A new puzzle leaves the reader wondering.', 'A solution explains the strange sound.',
      'Leave the reader in suspense. Do not solve the mystery or sell a shed.'],
    ['The rescue', 'Cut the guidebook fact and resolve the danger in the story.',
      'I dangled from a branch above the rapids.', 'My sister threw me a rope.', 'This river is listed on three local maps.',
      'I grabbed it and she hauled me to safety.', 'The rope began to fray. Would it snap?',
      'The rescue settles the problem raised at the start.', 'The last question leaves the danger unresolved.',
      'Keep the detail that could save the narrator. The ending needs to make them safe.'],
    ['The tunnel', 'Keep the spooky story. Cut the travel advice and end with a sound.',
      'We crept into the abandoned tunnel.', 'Our torch went out.', 'Take the coastal road to avoid delays.',
      'Behind us, a chain rattled against the stone.', 'A pale shape hovered in the doorway.',
      'An unseen noise builds tension in the dark.', 'A visible shape shows us what is waiting.',
      'Which sentence belongs in a traffic update? Choose something the characters hear.']
  ]],
  ['Appeal', [
    ['School garden', 'Ask families for help. Cut the unrelated fact and finish with a specific action.',
      'Our garden needs weekend helpers.', 'Without watering, the seedlings may wilt.', 'Our school bell rings at three.',
      'Please choose a watering shift on the roster.', 'What a wonderful garden it is!',
      'A direct request turns concern into a useful action.', 'An exclamation only tells us how the writer feels.',
      'Keep the reason plants need help. Name exactly what readers should do.'],
    ['Library hours', 'Ask the principal for later hours. Cut the insult and finish with a polite request.',
      'Please keep our library open after school.', 'Some students need a quiet place to study.', 'Only a fool would close it early.',
      'Could we trial a later closing time on Tuesdays?', 'Unlock those doors now!',
      'A polite question suggests a change the principal could test.', 'A shouted command pressures the reader.',
      'Keep the reason, not a personal attack. Look for a courteous proposal.'],
    ['Lunch waste', 'Persuade classmates to waste less. Cut the fantasy and give one practical step.',
      'Let’s stop throwing away so much food.', 'Our class binned ten whole apples on Friday.', 'The apples marched off to find a better school.',
      'Pack only the fruit you expect to eat.', 'Isn’t that a shocking amount of waste?',
      'An instruction shows how to act on the evidence.', 'A question expresses concern without suggesting a step.',
      'Keep the count. Look for a change classmates can make when packing lunch.']
  ]]
];

// Year 6: retain one detail while adapting the surrounding text. Both
// candidate leads and endings address the same issue. The precise brief,
// not a judgement of literary quality, determines the accepted revision.
// [topic, audience/brief, source opening, retained middle, source close,
// new opening, foil, new close, foil, combined effect, foil, nudge]
const rewrites = [
  ['Feature', [
    ['The late bus', 'For the school magazine: lead with one rider’s experience and end by inviting other stories.',
      'The school bus arrived late last week.', 'The bus was over ten minutes late on four mornings.', 'The office logged the delays.',
      '“I missed the first race,” said Priya.', 'Four delays disrupted the school week.',
      'How did the delays affect you? Write to us.', 'A revised timetable will appear on Friday.',
      'A personal voice makes the figures real; a question opens the story to readers.', 'A number leads into an official update with no call for replies.',
      'Find a rider’s own words first, then a direct invitation to respond.'],
    ['The night walk', 'For a nature magazine: start inside a scene, then close with a question for readers.',
      'The club held an evening walk.', 'Volunteers recorded five possums on the trail.', 'The count ended at nine.',
      'Torchlight caught two bright eyes in the gum tree.', 'Five possums were recorded by the club.',
      'What might you spot on your next night walk?', 'The next survey is in May.',
      'A vivid scene draws readers in; the last question links the survey to their lives.', 'A tally leads into dates so readers can plan a survey.',
      'Look for a detail you can picture at once. Finish by addressing the reader.'],
    ['Concert day', 'For a student blog: open with the performer’s words and finish by asking readers to share advice.',
      'The school staged a concert.', 'Thirty pupils performed for the first time.', 'The concert lasted one hour.',
      '“My hands shook until the first note,” said Max.', 'Thirty performers made their debut.',
      'What helped you beat stage fright? Send in your tips.', 'Next term’s concert will be in the hall.',
      'A nervous voice invites empathy; the closing question asks for help from peers.', 'An attendance figure and a venue make this a timetable notice.',
      'Use a quotation from the stage. End with an invitation for practical ideas.']
  ]],
  ['Briefing', [
    ['Playground shade', 'For the council: put the measured result first and close with a proposal to test.',
      '“Our bench is too hot!” cried a pupil.', 'The bench is in full sun all afternoon.', 'Give us shade now!',
      'At noon the bench surface measured 48 °C.', 'Have you ever tried sitting on a hot bench?',
      'Trial a shade sail and record temperatures for a week.', 'Support our amazing shade campaign!',
      'A measured lead and a testable proposal give decision-makers evidence and a next step.', 'A personal question and a slogan build enthusiasm without a test.',
      'Find the actual reading. Which ending says how to check whether a change works?'],
    ['Drinking taps', 'For a school committee: lead with a count, then close by suggesting a trial with a measure.',
      'The queue for water feels endless!', 'Only one tap serves the oval.', 'Please rescue thirsty players!',
      'At lunch, 18 pupils queued for the tap.', 'How long should a thirsty player wait?',
      'Open a second tap for a week and compare queue lengths.', 'Let’s make long queues history!',
      'The count gives a baseline; the trial invites a comparison.', 'An emotional question ends with a slogan instead of a measure.',
      'Use a number the committee can compare with a later count.'],
    ['Cycle parking', 'For the principal: lead with a survey finding and end with an action whose effect can be measured.',
      'Everyone loves riding to school!', 'The bike rack holds 12 bikes.', 'Give us the best bike shed ever!',
      'In our survey, 22 pupils asked for cycle parking.', 'Imagine riding to school with all your friends!',
      'Add a temporary rack and count its users for a month.', 'Show everyone that our school loves bikes!',
      'A survey establishes demand; a defined trial checks actual use.', 'An imagined scene and a slogan appeal to school pride.',
      'Begin with what pupils reported. End with a way to collect evidence.']
  ]],
  ['Response', [
    ['School fair', 'For neighbours worried about noise: acknowledge the concern before the plan and finish with a safeguard.',
      'Join us for a wonderful fair!', 'The outdoor stage will host three bands.', 'Don’t miss a note!',
      'Nearby residents have raised concerns about noise.', 'How exciting would three live bands be?',
      'Amplified music will stop at six.', 'Invite your friends to enjoy the music!',
      'Naming a concern before the plan and giving a limit shows neighbours it was considered.', 'A question and an invitation mainly encourage attendance.',
      'Name the objection, then offer a firm limit on the source of noise.'],
    ['Public garden', 'For residents worried about water use: state their objection first and end with a concrete safeguard.',
      'A colourful new garden is coming!', 'Volunteers will plant two new flower beds.', 'Come and admire the blooms!',
      'Some residents fear the garden will waste drinking water.', 'Would you like a street full of colour?',
      'Only rainwater from the storage tank will be used.', 'Bring your camera on planting day!',
      'Starting with the objection and ending with a water rule answers a specific worry.', 'An upbeat question and a photo invitation attract visitors.',
      'Whose worry should come first? Find the rule that addresses water use.'],
    ['The book exchange', 'For families concerned about cost: recognise the worry first and finish with a clear guarantee.',
      'Discover a whole shelf of new adventures!', 'The school is opening a book exchange.', 'Bring your favourite books!',
      'Some families worry that taking part will be expensive.', 'Why not find your next favourite story?',
      'No payment or donation will be required.', 'Come along and browse on Friday!',
      'A concern placed first and a cost guarantee at the end make the response easy to find.', 'A question and an invitation focus on getting visitors through the door.',
      'Start with the worry about money. Close with a promise about cost.']
  ]]
];

function shuffled(values, rng) {
  const result = [...values];
  for (let i = result.length-1; i>0; i--) {
    const j = Math.floor(rng() * (i+1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Each round covers all three families, never repeating the example in
// the independent checks. Each field is a real edit on the letter itself.
export function makePostRound(year, rng = Math.random) {
  const bank = {3:letters, 4:pages, 5:edits, 6:rewrites}[year];
  if (!Number.isInteger(year) || !bank) throw new RangeError('Bunny Post: choose Year 3 to 6.');
  function item(group, row, practice) {
    const family = bank[group][0];
    const [topic, ...detail] = row;
    const task = { year, family, topic, practice, fields:[] };
    function field(key, label, prompt, answer, choices) {
      task.fields.push({ key, label, prompt, answer, options:shuffled(choices,rng) });
    }
    if (year === 3) {
      const [a,first,b,second,why] = detail;
      task.letters = shuffled([{reader:a,text:first},{reader:b,text:second}],rng);
      task.brief = 'Find the readers. Both notes have the same job.';
      field('reader','To','Who gets the first note?',task.letters[0].reader,[a,b]);
      field('stamp','Stamp','What do both notes aim to do?',family,bank.map(g=>g[0]));
      task.hint = why;
      task.explain = why;
    } else if (year === 4) {
      const [brief,body,starts,ends,why] = detail;
      Object.assign(task,{brief,body,hint:why,explain:why});
      field('opening','Start','Choose an opening.',starts[0],starts);
      field('ending','End','Choose an ending.',ends[0],ends);
    } else if (year === 5) {
      const [brief,lead,keep,cut,finish,other,why,foil,hint] = detail;
      Object.assign(task,{brief,lead,hint,explain:why});
      field('cut','Cut','Tap one line to cross it out.',cut,[keep,cut]);
      field('ending','End','Choose an ending.',finish,[finish,other]);
      field('stamp','Why?','How does the ending work?',why,[why,foil]);
    } else {
      const [brief,start,body,end,opening,altStart,closing,altEnd,why,foil,hint] = detail;
      Object.assign(task,{brief,body,source:[start,body,end],hint,explain:why});
      field('opening','Start','Replace the opening.',opening,[opening,altStart]);
      field('ending','End','Replace the ending.',closing,[closing,altEnd]);
      field('stamp','Why?','How do your edits work together?',why,[why,foil]);
    }
    return task;
  }
  const pools = bank.map(([,rows]) => shuffled(rows,rng));
  const demo = item(0,pools[0][1],true);
  const checks = pools.map((rows,group) => item(group,rows[0],false));
  return [demo,...shuffled(checks,rng)];
}

// Do not infer correctness for unfinished fields. Keep the other work intact
// on retry and reopen just the first part that needs another look.
export function checkPost(task, draft) {
  const missing = task.fields.find(f => !f.options.includes(draft?.[f.key]));
  if (missing) return {correct:false, complete:false, key:missing.key, note:missing.prompt};
  const miss = task.fields.find(f => draft[f.key] !== f.answer);
  if (!miss) return {correct:true, complete:true, note:task.explain};
  return {correct:false, complete:true, key:miss.key,
    note:miss.key === 'stamp' ? 'Check the stamp. ' + task.explain : task.hint};
}

export function finalCopy(task, draft) {
  if (task.year === 3) {
    return task.letters.map((note, i) => 'To: ' + (i ? otherReader(task,draft.reader) : draft.reader) + '. ' + note.text);
  }
  if (task.year === 5) {
    const keep = task.fields[0].options.find(line => line !== draft.cut);
    return [task.lead,keep,draft.ending];
  }
  return [draft.opening,task.body,draft.ending];
}

export function otherReader(task, first) {
  return first && task.fields[0].options.find(reader => reader !== first);
}
