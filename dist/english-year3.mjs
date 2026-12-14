import { words3 } from './english-bank-words.mjs';
import { stories3 } from './english-bank-stories.mjs';

// Original, short read-aloud-friendly prompts. Each group is sampled separately:
// two examples with coaching, then four independent words in a mixed order.
// Prefix rows: [word part, base, sentence]. Suffix rows: [base, sentence, two near misses].
export const workshop = {
  prefix: {
    warm: [
      ['re', 'fill', 'My bottle is empty. I need to ___ it with water again.'],
      ['un', 'lock', 'The gate is locked. Can you ___ it with this key?'],
      ['mis', 'count', 'If you count one shell twice, you will ___ the shells.'],
      ['pre', 'heat', 'The cook must ___ the oven before putting in the cake.'],
      ...words3.prefix.warm
    ],
    familiar: [
      ['re', 'read', 'I missed a clue. I will ___ the story from the start.'],
      ['un', 'fair', 'One team gets ten turns. We get one. That seems ___.'],
      ['re', 'build', 'The storm broke our fort. Let’s ___ it using the same sticks.'],
      ['un', 'tie', 'Can you ___ the knot so I can take my shoe off?'],
      ['re', 'play', 'The song was so good. Please ___ it so I can hear it again.'],
      ['un', 'well', 'My throat hurts and I feel ill. I am ___.'],
      ['re', 'paint', 'The old paint is peeling. Let’s ___ the fence.'],
      ['un', 'pack', 'We are home. Please ___ your bag and put your clothes away.'],
      ...words3.prefix.familiar
    ],
    stretch: [
      ['mis', 'spell', 'If I leave out a letter, I will ___ the word.'],
      ['pre', 'view', 'We saw a short ___ of the film before it came out.'],
      ['mis', 'place', 'I keep putting my key in the wrong spot. I often ___ it.'],
      ['pre', 'pay', 'We must ___ for the bus ride. We can’t pay on board.'],
      ['mis', 'hear', 'Did I ___ you? I thought you said “goat”, not “coat”.'],
      ['pre', 'order', 'The new book comes out next month. I can ___ a copy now.'],
      ['mis', 'print', 'The sign says “sotp” instead of “stop”. It has a ___.'],
      ['pre', 'wash', 'Before the main wash, Mum will ___ the muddy socks.'],
      ...words3.prefix.stretch
    ]
  },
  suffix: {
    warm: [
      ['hop', 'The rabbit is ___ over a log.', 'hoping', 'hopeing'],
      ['wave', 'Dad is ___ to us from the train.', 'waveing', 'wavving'],
      ...words3.suffix.warm
    ],
    double: [
      ['run', 'I am ___ in the school carnival.', 'runing', 'runneing'],
      ['sit', 'My cat is ___ in the empty box.', 'siting', 'siteing'],
      ['dig', 'The wombat is ___ a burrow.', 'diging', 'digeing'],
      ['hug', 'Sam is ___ a soft toy.', 'huging', 'hugeing'],
      ['cut', 'We are ___ circles out of paper.', 'cuting', 'cuteing'],
      ['swim', 'The penguin is ___ under the ice.', 'swiming', 'swimeing'],
      ['skip', 'Lee is ___ over a rope.', 'skiping', 'skipeing'],
      ['tap', 'Rain is ___ on the tin roof.', 'taping', 'tapeing'],
      ...words3.suffix.double
    ],
    drop: [
      ['ride', 'Zoe is ___ her bike to the park.', 'rideing', 'ridding'],
      ['make', 'We are ___ a kite.', 'makeing', 'makking'],
      ['smile', 'The baby is ___ at the puppy.', 'smileing', 'smilling'],
      ['take', 'Dad is ___ a photo of the koala.', 'takeing', 'takking'],
      ['bake', 'Auntie is ___ a loaf of bread.', 'bakeing', 'bakking'],
      ['hide', 'A little lizard is ___ under the rock.', 'hideing', 'hidding'],
      ['write', 'I am ___ a postcard to my friend.', 'writeing', 'writting'],
      ['slide', 'The otter is ___ down the bank.', 'slideing', 'slidding'],
      ...words3.suffix.drop
    ]
  }
};

// Each mystery has three sentences and one uniquely strongest piece of evidence.
// [sentences, question, best inference, two alternatives, clue index, nudge, explanation]
export const cases = {
  warm: [
    [
      ['It was Saturday morning.', 'A trail of wet paw prints led from the bath to the sofa.', 'Bunny found the dog under a cushion.'],
      'What probably happened to the dog?', 'It just had a bath.', 'It just ate lunch.', 'It just went for a run.',
      1, 'Look for a sign that tells you where the dog came from.',
      'The wet prints start at the bath. They tell us the dog walked out with wet paws.'
    ],
    [
      ['Leo and his sister went to the oval.', 'His sister sat on the grass.', 'Leo pulled on his batting gloves and picked up a cricket bat.'],
      'What is Leo about to do?', 'Play cricket.', 'Eat a picnic lunch.', 'Walk the dog.',
      2, 'What is Leo holding? Think about when you use it.',
      'A cricket bat and batting gloves are clues that Leo is getting ready to play.'
    ],
    ...stories3.warm
  ],
  feelings: [
    [
      ['Asha peeped through the stage curtain.', 'Her hands shook as she whispered, “What if I forget my lines?”', 'The teacher called her name.'],
      'How does Asha probably feel?', 'Nervous.', 'Bored.', 'Cross.',
      1, 'Think about Asha’s body and the words she whispers.',
      'Shaking hands and worrying about her lines suggest she feels nervous.'
    ],
    [
      ['Max leapt up, cheered and hugged his coach.', 'He was still in his muddy boots.', 'His team gathered near the gate.'],
      'How is Max feeling?', 'Thrilled.', 'Sleepy.', 'Disappointed.',
      0, 'Which actions might you see after good news?',
      'Cheering, jumping and hugging his coach all point to excitement.'
    ],
    [
      ['Ruby walked into the kitchen.', 'It was nearly dinner time.', 'She let out a long breath and said, “Phew, the missing kitten is safe.”'],
      'How does Ruby feel now?', 'Relieved.', 'Lonely.', 'Annoyed.',
      2, 'Listen for a word that tells us a worry is over.',
      '“Phew” and the long breath tell us her worry has lifted. That feeling is relief.'
    ],
    [
      ['Zac put his puzzle on the table.', 'He frowned and pushed it away when the last piece would not fit.', 'The puzzle showed a boat.'],
      'How does Zac probably feel?', 'Frustrated.', 'Proud.', 'Relaxed.',
      1, 'Watch what Zac does when he gets stuck.',
      'The frown and the push suggest he is frustrated that he cannot finish.'
    ],
    [
      ['Mina beamed as she held up the first scarf she had knitted without help.', 'It had blue stripes.', 'She put it in a box.'],
      'How does Mina feel about her work?', 'Proud.', 'Worried.', 'Upset.',
      0, 'What does Mina’s face tell you about her scarf?',
      'Beaming means smiling widely. She is proud that she made it herself.'
    ],
    ...stories3.feelings
  ],
  cause: [
    [
      ['The class returned from lunch.', 'Mrs Lee opened the cupboard.', 'A burst drink bottle lay beside a puddle on the shelf.'],
      'Why is the shelf wet?', 'Water leaked from the bottle.', 'A window was left open.', 'Someone cleaned the shelf.',
      2, 'Look for something broken close to the water.',
      'A burst bottle next to a puddle is better evidence of a leak than an open cupboard.'
    ],
    [
      ['Crumbs and tiny beak marks covered the picnic blanket.', 'Taj put down his book.', 'Half his sandwich was gone.'],
      'Who most likely took a bite?', 'A bird.', 'A dog.', 'Taj’s friend.',
      0, 'What sort of mouth could make those marks?',
      'Birds have beaks. The missing sandwich tells us what happened, but the marks tell us who.'
    ],
    [
      ['The sandcastle was gone.', 'Waves washed right over the spot where the towers had stood.', 'A kite flew above the beach.'],
      'What most likely flattened the castle?', 'The tide came in.', 'A dog dug it up.', 'A child sat on it.',
      1, 'Look for something that moved across the sand.',
      'The waves now reach the towers’ old spot. Moving water can wash sand away.'
    ],
    [
      ['Tilly’s bike was by the steps.', 'She wheeled it home instead of riding.', 'The back tyre was flat and a thorn stuck out of it.'],
      'Why did Tilly walk home?', 'The tyre was punctured.', 'The chain was missing.', 'It was too dark to ride.',
      2, 'Why might a wheel stop rolling smoothly?',
      'A thorn can make a hole in a tyre and let the air out. The flat tyre explains the walk.'
    ],
    [
      ['A gust snapped the line and sent the kite spinning away.', 'Ben ran across the field.', 'His cousin called to him from the gate.'],
      'Why is Ben probably running?', 'To catch the lost kite.', 'To join a race.', 'To fetch his lunch.',
      0, 'Look at what happened just before Ben ran.',
      'The line broke and the kite flew away. Chasing it is the best explanation for Ben’s rush.'
    ],
    ...stories3.cause
  ],
  meaning: [
    [
      ['Nan gave Ella a parcel.', 'The box was enormous.', 'It was so big that it would not fit through the front door.'],
      'What does “enormous” mean here?', 'Very large.', 'Very heavy.', 'Very fragile.',
      2, 'Look for a detail about the size of the box.',
      'A box too big for the door must be very large. The story does not tell us its weight.'
    ],
    [
      ['A single loud clap made every bird fly away.', 'The birds had been resting in a gum tree.', 'The sudden sound had startled them.'],
      'What does “startled” mean here?', 'Gave them a fright.', 'Made them hungry.', 'Helped them rest.',
      0, 'Think about how the birds reacted to the sound.',
      'Flying away at a loud clap is a sudden reaction to a fright.'
    ],
    [
      ['Jai felt parched after the game.', 'He drank two cups of water and asked for another.', 'His team wore green shirts.'],
      'What does “parched” mean here?', 'Very thirsty.', 'Very tired.', 'Very cold.',
      1, 'Think about what Jai needed after the game.',
      'Wanting more water after two cups suggests Jai was very thirsty.'
    ],
    [
      ['Nia crouched beside the pond.', 'A tiny frog sat on a leaf.', 'She bent her knees and stayed low to see it better.'],
      'What does “crouched” mean?', 'Bent down low.', 'Stood on tiptoe.', 'Stretched out flat.',
      2, 'Look for a description of Nia’s body.',
      'Bending her knees to stay low tells us what Nia did when she crouched.'
    ],
    [
      ['The coins made a soft ringing sound as they knocked together.', 'They jingled in Kira’s pocket.', 'Kira was on her way to the canteen.'],
      'What does “jingled” mean here?', 'Made a light ringing sound.', 'Fell to the ground.', 'Shone in the light.',
      0, 'Look for a sound the coins made together.',
      'The first sentence describes the sound. Jingling means making a light ringing noise.'
    ],
    ...stories3.meaning
  ]
};
