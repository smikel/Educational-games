import { words4 } from './english-bank-words.mjs';
import { stories4 } from './english-bank-stories.mjs';

// Australian Curriculum v9 Year 4, NSW Stage 2. All passages written for this game.
// Word rows: sentence, answer, other choices, nudge, explanation, optional base and ending.
export const words = {
  warmSound: [
    ['Will you read the poem ___ so everyone can hear?', 'aloud', ['allowed', 'around'],
      'The class needs to hear the poem.', 'Aloud means out loud. Allowed means permitted.'],
    ['The baker mixed ___ and water to make dough.', 'flour', ['flower', 'floor'],
      'Which word is an ingredient?', 'Flour goes into dough. A flower grows on a plant.'],
    ...words4.warmSound
  ],
  warmEnding: [
    ['The baby waved ___ at the puppy.', 'happily', ['happyly', 'happilly'],
      'What happens to the y after a consonant?', 'Change the y to i, then add -ly.', 'happy', 'ly'],
    ['The puzzle looked ___, but we solved it.', 'tricky', ['trickey', 'triky'],
      'Look at the letters that end trick.', 'Keep the whole base trick and add -y.', 'trick', 'y'],
    ...words4.warmEnding
  ],
  sound: [
    ['Please put the library books over ___.', 'there', ['their', 'they’re'],
      'The sentence points to a place.', 'There points to a place. Their shows belonging. They’re means they are.'],
    ['The twins packed ___ lunch boxes.', 'their', ['there', 'they’re'],
      'Whose lunch boxes were they?', 'Their tells us the lunch boxes belong to the twins.'],
    ['The birds spread their wings. Now ___ flying away.', 'they’re', ['their', 'there'],
      'Try saying “they are” in the gap.', 'They’re is short for they are.'],
    ['The bus is ___ tall to fit under this bridge.', 'too', ['two', 'to'],
      'Is the bus taller than it should be?', 'Too means more than is needed here. Two is a number.'],
    ['My friend and I each bought a ticket. That makes ___ tickets.', 'two', ['to', 'too'],
      'You need a word that tells how many.', 'Two is the number. Too can mean also.'],
    ['I take the bus ___ school every morning.', 'to', ['too', 'two'],
      'Find the word that shows where you are going.', 'To points to a destination here. Too can mean also.'],
    ...words4.sound
  ],
  meaning: [
    ['Our robot needs a new ___ of wheels.', 'pair', ['pear', 'pare'],
      'How many wheels make up the set?', 'A pair is a set of two. A pear is a fruit. Pare means to trim.'],
    ['I found a ripe ___ in the fruit bowl.', 'pear', ['pair', 'pare'],
      'What can you eat?', 'A pear is fruit. A pair is a set of two.'],
    ['The knight rode a horse with a long black ___.', 'mane', ['main', 'mean'],
      'Think about the hair on a horse’s neck.', 'A mane is long hair. Main means most important.'],
    ['Turn left at the ___ entrance to the hall.', 'main', ['mane', 'mean'],
      'The biggest or most important entrance is meant here.', 'Main means most important. A mane is hair.'],
    ['After the rain, the ___ flowed past the campsite.', 'creek', ['creak', 'crack'],
      'Choose the word for a small stream.', 'A creek is a stream. A creak is a sound.'],
    ['The gate gave a long, squeaky ___ as it opened.', 'creak', ['creek', 'crack'],
      'Listen for the long squeaky sound, not a snap.', 'A creak is a squeaky sound. A creek is a stream.'],
    ['The puppy wagged its ___ as we opened the gate.', 'tail', ['tale', 'tile'],
      'Look for the name of a body part.', 'A tail belongs to the puppy. A tale is a story.'],
    ['Grandpa told us a ___ about a giant wombat.', 'tale', ['tail', 'tile'],
      'What can you tell someone at story time?', 'A tale is a story. A tail is a body part.'],
    ...words4.meaning
  ],
  change: [
    ['The campers packed their bags ___ before the storm.', 'quickly', ['quickley', 'quikly'],
      'Does quick need to lose a letter?', 'Keep quick intact and add -ly to say how they packed.', 'quick', 'ly'],
    ['The team cheered ___ for the youngest runner.', 'loudly', ['loudley', 'loudlly'],
      'Keep the word loud. Which ending describes how?', 'Loud + -ly tells us how the team cheered.', 'loud', 'ly'],
    ['The child carried the full glass ___.', 'carefully', ['carefuly', 'carefullly'],
      'Look at the last letter of careful and the first letter of -ly.', 'Careful ends in l and -ly starts with l, so use two ls.', 'careful', 'ly'],
    ['The kitten slept ___ beside the fire.', 'peacefully', ['peacefuly', 'peacefullly'],
      'How many ls meet where the two parts join?', 'Keep the l in peaceful. Add the l and y of -ly.', 'peaceful', 'ly'],
    ['The visitor spoke ___ to the worried child.', 'kindly', ['kindley', 'kindlly'],
      'Say the two parts separately: kind, then -ly.', 'Keep the word kind and add -ly to say how the visitor spoke.', 'kind', 'ly'],
    ...words4.change
  ],
  family: [
    ['The tiny fish slipped ___ through the net.', 'easily', ['easyly', 'easely'],
      'Look at the y after s.', 'Change the final y to i before adding -ly.', 'easy', 'ly'],
    ['Tess ___ tied the ribbons again.', 'busily', ['busyly', 'busilly'],
      'What happens to y after a consonant?', 'Change the final y to i, then add -ly.', 'busy', 'ly'],
    ['The pirates sang ___ as they sailed home.', 'merrily', ['merryly', 'merily'],
      'Keep both rs. What happens to the y?', 'Keep both rs, change y to i and add -ly.', 'merry', 'ly'],
    ['The surprise party filled us with ___.', 'happiness', ['happyness', 'hapiness'],
      'Keep both ps. What happens to the y?', 'Change the final y to i before adding -ness.', 'happy', 'ness'],
    ['The parcel took up a lot of space. I noticed its ___.', 'bulkiness', ['bulkyness', 'bulkinness'],
      'Start with bulky. Change the final y before -ness.', 'Bulky changes to bulki- before -ness.', 'bulky', 'ness'],
    ['The baby rubbed her eyes with ___.', 'sleepiness', ['sleepyness', 'sleepines'],
      'Think about the y in sleepy and the two ss in -ness.', 'Change the y to i and keep both ss in -ness.', 'sleepy', 'ness'],
    ...words4.family
  ]
};

// Four-sentence texts move past Year 3 single-clue riddles to purpose, evidence and main ideas.
export const storyPools = [
  [
    [
      ['The school newsletter arrived on Friday.', 'A note inside said our old books could find new homes.', '“Bring a book to swap in the hall on Tuesday!” it said.', 'The library opens at nine every day.'],
      'What is the note mainly trying to do?', 'Invite children to a book swap.', 'List the library’s opening times.', 'Review a new story.',
      2, 'Look for the action readers are asked to take.',
      'The invitation gives an action, a place and a day. Opening times are only a detail.'
    ],
    [
      ['Jin put some sand in a tray.', 'He ran water over it and watched a channel form.', '“Now we can see how moving water shapes the land,” he told the class.', 'His tray had a blue rim.'],
      'Why did Jin use the tray?', 'To model what flowing water does.', 'To wash the sand.', 'To choose a colour for a tray.',
      2, 'What did Jin want his classmates to notice?',
      'Jin tells the class what the channel shows. The tray is a model of a much larger process.'
    ],
    ...stories4[0]
  ],
  [
    [
      ['Two weeks ago the playground had no shade at lunch.', 'Our class wrote to the principal.', 'Now a wide sail blocks the midday sun over the sandpit.', 'The sail is dark green.'],
      'Which headline sums up the news?', 'Sandpit gets shade at last.', 'Class learns to write letters.', 'Green wins the colour vote.',
      2, 'Compare the playground before and after the letter.',
      'The new sail has solved the problem of the midday sun. The letter and colour are details.'
    ],
    [
      ['The gardeners have found a way to waste less water.', 'They spread leaves over the garden beds.', 'The plants grow close together.', 'After a hot day, soil under the leaves is still damp.'],
      'What is the main idea?', 'A cover of leaves helps soil hold water.', 'The plants are too close together.', 'Every leaf must be cleared away.',
      3, 'Look for evidence that water stayed in the soil.',
      'Damp soil after a hot day supports the idea that a cover of leaves helps water stay in the ground.'
    ],
    [
      ['Our new lunch club teaches us to make meals together.', 'Each week we choose a recipe, share the jobs and cook as a team.', 'The first week we made wraps.', 'The bowls are kept below the bench.'],
      'Which title fits the whole report?', 'Learning to cook as a team.', 'How to store bowls.', 'The only food we eat is wraps.',
      1, 'Find the sentence about what happens every week.',
      'The weekly pattern of sharing jobs and cooking shows what the club is for, not just what happened once.'
    ],
    [
      ['We used to throw food scraps in the bin.', 'Our school now has a worm farm.', 'Every day our worms turn lunch scraps into food for the garden.', 'One class painted a sign for the farm.'],
      'Which is the best summary?', 'Worms help reuse our food scraps.', 'The school needs a bigger bin.', 'Painting is our new lunchtime activity.',
      2, 'What happens to the scraps now?',
      'The worms turn waste into something the garden can use. The painted sign is a smaller detail.'
    ],
    ...stories4[1]
  ],
  [
    [
      ['The football club newsletter has four pages.', 'This week’s cover shows a row of empty seats.', '“Come and cheer for our team this Saturday!” reads the headline.', 'The match will be held at the local oval.'],
      'What does the writer want readers to do?', 'Turn up to support the team.', 'Buy new seats for the club.', 'Learn the rules of football.',
      2, 'Which sentence speaks directly to the reader?',
      'The call to come and cheer is an invitation. The location only tells us where.'
    ],
    [
      ['The sign beside the rock pool shows a tiny crab.', '“Leave shells where you find them so animals can use them as homes.”', 'There is a map of the beach underneath.', 'The sign is on a wooden post.'],
      'Why did the ranger put up the message?', 'To protect homes for small animals.', 'To sell shells to visitors.', 'To say when the tide will turn.',
      1, 'Find the reason for leaving shells in the pool.',
      'The message asks visitors to leave shells behind and explains why animals need them.'
    ],
    [
      ['The canteen has a new poster.', 'It shows a bottle with a smiling face.', 'A new tap is outside the classroom.', '“Refill here instead of buying another plastic bottle!”'],
      'What is the poster trying to change?', 'How often people buy new bottles.', 'What colour bottles people like.', 'When the canteen opens.',
      3, 'Look for an action and the thing it replaces.',
      'The poster asks people to refill instead of buying another bottle. The smiling face catches attention.'
    ],
    [
      ['“Keep dogs on leads here so the chicks can nest safely.”', 'The notice appeared beside the walking track.', 'A photo showed a fluffy brown chick.', 'The track continued towards a lookout.'],
      'What is the purpose of this notice?', 'To tell walkers how to protect nesting birds.', 'To advertise a new pet shop.', 'To describe the view from the lookout.',
      0, 'Find the instruction and the reason for it.',
      'The notice explains both what dog walkers should do and why it matters for the chicks.'
    ],
    ...stories4[2]
  ],
  [
    [
      ['Mara said she did not mind missing the relay.', 'At lunch, she sat outside the team tent.', 'When the race began, she wiped away a tear and turned her back on the track.', 'The runners wore yellow shirts.'],
      'What do Mara’s actions suggest?', 'Missing the race upset her.', 'She wanted a yellow shirt.', 'She was pleased to miss the race.',
      2, 'Compare what Mara said with what she did.',
      'The tear and turning away suggest disappointment, even though her words say otherwise.'
    ],
    [
      ['Bo said he had never tried the new maze.', 'He offered to lead the way.', 'His friends followed in single file.', 'At every fork he chose the right path without even looking at the signs.'],
      'What might the others suspect?', 'Bo already knew the way.', 'Bo had forgotten his glasses.', 'The maze had no turns.',
      3, 'Look for something surprising for a first visit.',
      'Bo’s quick, accurate choices are a clue he may have seen the route before. They are not proof.'
    ],
    [
      ['Lin packed her hat, towel and goggles at night.', 'By sunrise she was dressed and waiting by the door, an hour early.', 'Her brother was still asleep.', 'Today would be her first trip to the swimming carnival.'],
      'What do Lin’s actions suggest about the carnival?', 'She is eager to go.', 'She wants to stay in bed.', 'She forgot it was on today.',
      1, 'What does the time tell you about her feelings?',
      'Waiting at the door an hour early is stronger evidence of excitement than simply packing.'
    ],
    [
      ['Theo said his drawing was nothing special.', 'After art, the class lined up for lunch.', 'He carefully framed his picture and placed it where visitors would see it.', 'A pencil rolled under a desk.'],
      'What can you infer about Theo?', 'He values his drawing more than he says.', 'He wants to throw it away.', 'He dislikes drawing with a pencil.',
      2, 'Compare what Theo said with how he treated the picture.',
      'Framing and displaying a picture takes care. His actions suggest the drawing matters to him.'
    ],
    ...stories4[3]
  ]
];
