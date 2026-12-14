import { words5 } from './english-bank-words.mjs';
import { stories5 } from './english-bank-stories.mjs';

// Original Year 5 practice: choose the word form a sentence actually needs.
// [cloze, correct, distractors, nudge, explanation, base word]
export const wordPools = [
  [
    ['Our class celebrated the ___ of the new bridge.', 'completion', ['complete', 'completely'],
      'Which word names the finished event?', 'Complete can be an action. Completion is a noun that names the result.', 'complete'],
    ['The ___ of our hall took six months.', 'construction', ['construct', 'constructive'],
      'Which form names the process of building?', 'Construct is an action. Construction is the noun that names that process.', 'construct'],
    ...words5[0]
  ],
  [
    ['One mouse crept out. Then three more ___ followed.', 'mice', ['mouses', 'mouse'],
      'This animal changes the middle of its name in the plural.', 'One mouse, several mice. There is no extra s.', 'mouse'],
    ['The two ___ waddled across the path, honking loudly.', 'geese', ['gooses', 'goose'],
      'The vowel sound in this plural changes.', 'One goose, two geese. The oo changes to ee.', 'goose'],
    ...words5[1]
  ],
  [
    ['The ___ of a new star delighted the astronomers.', 'discovery', ['discover', 'discoverable'],
      'Choose the noun that names what the scientists found.', 'Discover is an action. Discovery names a find.', 'discover'],
    ['Her clear ___ helped the whole class understand the problem.', 'explanation', ['explain', 'explanatory'],
      'What noun names the act of explaining?', 'Explain changes to explanation. Notice the spelling of the middle syllable.', 'explain'],
    ['The ___ of the two teams filled the stands with cheers.', 'arrival', ['arrive', 'arrived'],
      'Find a noun for the moment the teams turn up.', 'Drop the final e of arrive and add -al to form the noun arrival.', 'arrive'],
    ['After weeks of practice, the choir showed a big ___.', 'improvement', ['improve', 'improved'],
      'Which word names the change for the better?', 'Add -ment to improve to name the change: improvement.', 'improve'],
    ['We waited for the judges to announce their ___.', 'decision', ['decide', 'decisive'],
      'The sentence needs a noun for what the judges chose.', 'Decide is the action. A decision is the result.', 'decide'],
    ['The audience burst into ___ as the curtain fell.', 'applause', ['applaud', 'applauded'],
      'Choose the noun for the sound of clapping.', 'Applaud is the action. Applause names the sound.', 'applaud'],
    ...words5[2]
  ],
  [
    ['The ___ guide showed us where the path divided.', 'helpful', ['helpfully', 'helpfulness'],
      'Which word describes the guide, rather than an action?', 'Adding -ful to help makes an adjective describing the guide.', 'help'],
    ['The dentist checked my teeth ___.', 'carefully', ['careful', 'careless'],
      'The missing word tells how the dentist checked.', 'Careful describes someone. Carefully tells us how they worked.', 'care'],
    ['The twins sailed ___ across the smooth water.', 'silently', ['silent', 'silence'],
      'Find the word that describes how the twins sailed.', 'The adverb silently describes the action, not the twins.', 'silent'],
    ['The rescue was a ___ effort by the whole town.', 'successful', ['successfully', 'succeed'],
      'Look for an adjective describing the effort.', 'Success + -ful gives successful, describing the effort.', 'success'],
    ['The ___ storm tore several branches from the tree.', 'powerful', ['powerfully', 'powers'],
      'The missing word must describe a storm.', 'Powerful is an adjective. Powerfully tells how an action happened.', 'power'],
    ['The visitors waited ___ for the tour to begin.', 'patiently', ['patience', 'patient'],
      'Find an adverb that tells us how they waited.', 'Adding -ly to patient gives the adverb patiently.', 'patient'],
    ...words5[3]
  ],
  [
    ['Ten ___ joined the school garden club.', 'children', ['childs', 'childrens'],
      'This plural is already complete without an extra s.', 'Children is the plural of child. Do not add another s.', 'child'],
    ['The dentist looked at all my back ___.', 'teeth', ['tooths', 'toothes'],
      'The oo sound changes when we mean more than one.', 'Tooth becomes teeth. The vowel changes instead of adding s.', 'tooth'],
    ['The kangaroo left prints from both its hind ___.', 'feet', ['foots', 'feets'],
      'The plural changes oo to ee.', 'Foot changes to feet. Feet already means more than one.', 'foot'],
    ['The two ___ pulled the heavy cart.', 'oxen', ['oxes', 'oxens'],
      'This unusual plural ends in -en.', 'One ox, two oxen. The ending -en is enough.', 'ox'],
    ['Seven ___ grazed in the paddock.', 'sheep', ['sheeps', 'sheepes'],
      'The plural sounds just like the singular.', 'The word sheep does not change after a number.', 'sheep'],
    ['The ranger counted six ___ near the creek.', 'deer', ['deers', 'deeres'],
      'The name of this animal stays the same in the plural.', 'One deer, six deer. No extra ending is needed.', 'deer'],
    ...words5[4]
  ],
  [
    ['The high ___ held all the heavy books.', 'shelves', ['shelfs', 'shelfes'],
      'In the plural of shelf the f changes to v.', 'Shelf changes to shelves: replace f with -ves.', 'shelf'],
    ['Dad packed two ___ of bread for camp.', 'loaves', ['loafs', 'loaveses'],
      'Listen to the sound before the final s.', 'Loaf changes to loaves. Only some words ending in f make this change.', 'loaf'],
    ['A gust of wind scattered the dry ___ across the oval.', 'leaves', ['leafs', 'leafes'],
      'Try changing the end of leaf to -ves.', 'The plural of a leaf on a tree is leaves.', 'leaf'],
    ['Both ___ of the orange were the same size.', 'halves', ['halfs', 'halfes'],
      'Use the plural with a v sound.', 'Half becomes halves. The two halves make a whole.', 'half'],
    ['Three tall ___ rose above the beach.', 'cliffs', ['clives', 'cliffes'],
      'Try simply adding s to cliff.', 'Cliff becomes cliffs. Not every f changes to v.', 'cliff'],
    ['The pack of ___ howled in the distance.', 'wolves', ['wolfs', 'wolfes'],
      'Listen for a v sound in the plural.', 'One wolf, several wolves. The final f changes to -ves.', 'wolf'],
    ...words5[5]
  ]
];

export const storyPools = [
  [
    [
      ['Ad: “Everyone loves our new playground!”', 'Reporter: “I asked five friends near the swings.”', 'Survey: Four liked it. One preferred the old playground.', 'The playground opened on Monday.'],
      'What is the fairest conclusion?', 'Most of that small group liked it.', 'Every pupil loves the playground.', 'None of the children liked it.',
      2, 'Look for the numbers. What can they tell us about this group?',
      'Four out of five is most, not everyone. Five friends cannot speak for the whole school.'
    ],
    [
      ['Poster: “Our garden has doubled in size!”', 'The club sells seeds on Fridays.', 'The gardener measured the beds last summer and again today.', 'Garden record: four square metres then, eight now.'],
      'What does the record support?', 'The garden beds cover twice the area.', 'Twice as many people joined the club.', 'Plant sales have doubled.',
      3, 'Check what the gardener actually measured.',
      'The figures compare area, not people or sales. Eight square metres is twice four.'
    ],
    ...stories5[0]
  ],
  [
    [
      ['Flyer: “Every class chose soccer for sports day.”', 'The school has ten classes.', 'Voting list: Six classes chose soccer. Four chose netball.', 'The oval will open early.'],
      'Which revision matches the facts?', 'Most classes chose soccer.', 'Every class chose netball.', 'Only one class chose soccer.',
      2, 'Find the voting result. Does it justify “every”?',
      'Six out of ten is a majority, but four classes made a different choice.'
    ],
    [
      ['Report: “The new bike shed has ended our parking problem.”', 'The shed holds twenty bikes.', 'It was painted last week.', 'Monitor’s note: Three bikes had no space in the shed today.'],
      'Which claim is supported?', 'The shed still runs out of space sometimes.', 'The shed is always empty.', 'Every bike fitted today.',
      3, 'Which observation tests the report’s claim?',
      'Three bikes did not fit today. One counterexample rules out a complete solution.'
    ],
    [
      ['Sign: “Free entry for every visitor!”', 'Ticket desk: “Children enter free. Adults pay five dollars.”', 'A map shows the picnic area.', 'The gates close at four.'],
      'What should the sign say?', 'Free entry for children.', 'Free entry for adults only.', 'Five dollars for every visitor.',
      1, 'Compare the groups named at the ticket desk.',
      'The ticket information limits free entry to children. Every visitor is too broad.'
    ],
    [
      ['Library post: “Our shelves now have twice as many books.”', 'Last term there were 200 books.', 'Count this term: 260 books, an increase of 60.', 'The library also bought two shelves.'],
      'Which statement is accurate?', 'The collection grew, but it did not double.', 'The number of books stayed the same.', 'There are now 400 books.',
      2, 'Use the latest book count, not the number of shelves.',
      'An increase of 60 brings the total to 260. Twice the old count would be 400.'
    ],
    ...stories5[1]
  ],
  [
    [
      ['Leo thinks the library is always crowded.', 'He visits only at lunchtime.', 'Mia checks the door counter each hour.', 'Counter log: 42 visitors at lunch but just 3 after school.'],
      'Why might Leo and Mia disagree?', 'Leo sees only the busy part of the day.', 'The library is shut at lunch.', 'Mia never looks at visitor numbers.',
      1, 'Which detail limits what Leo has personally observed?',
      'Leo only visits at lunchtime. The log shows that the quieter hours look different.'
    ],
    [
      ['A school message says the carnival is on Friday.', 'The weather report warns of storms that day.', 'Today’s update from the organiser moves the carnival to Monday.', 'A friend still has the old Friday invitation.'],
      'Which information should guide your plans?', 'The organiser’s latest update.', 'The invitation printed earlier.', 'The forecast alone.',
      2, 'Who can change the event date? Which message is newer?',
      'The organiser confirms a new date. A forecast suggests a problem but cannot set the date.'
    ],
    [
      ['A shop says its bag is the strongest in town.', 'A customer likes the colour.', 'The maker says the bag looks sturdy.', 'A class test found it carried eight books while a rival bag carried ten.'],
      'Which source best tests the shop’s claim?', 'The class comparison.', 'The comment about colour.', 'The shop slogan itself.',
      3, 'Which source compared the bags in the same task?',
      'The test measured how many books each carried. The other comments do not measure strength.'
    ],
    [
      ['An old map shows a bridge across the creek.', 'Ranger’s notice today: “The bridge is closed for repairs. Take the marked path.”', 'A postcard shows walkers on the bridge last year.', 'The track is popular with birdwatchers.'],
      'What advice is best supported for today?', 'Follow the marked path instead.', 'Use the bridge shown on the postcard.', 'Assume all walking tracks are closed.',
      1, 'Which report is current and comes from the person managing the track?',
      'The ranger gives current instructions. Older pictures cannot show today’s closure.'
    ],
    ...stories5[2]
  ],
  [
    [
      ['The class counted more birds beside the new pond this week.', 'Ben said the pond must be the only reason.', 'The teacher asked how the counts were made.', 'Log: Last week we watched for ten minutes. This week we watched for an hour.'],
      'Why should the class be cautious?', 'The longer watch could explain the larger count.', 'No one counted any birds this week.', 'The pond certainly drove all birds away.',
      3, 'Compare how long each count lasted.',
      'Watching for longer gives more chances to see birds. A fair comparison needs equal time.'
    ],
    [
      ['A grower wants to know whether music helps seeds sprout.', 'The music tray sat in sunlight, but the silent tray sat in a dark cupboard.', 'Both trays had equal amounts of water.', 'More seeds sprouted in the music tray.'],
      'What stops this test from settling the question?', 'The trays also got different amounts of light.', 'Every seed got the same light.', 'No seeds sprouted in either tray.',
      1, 'Find a difference other than music.',
      'Light changed too. To test music alone, the grower should keep the light the same.'
    ],
    [
      ['A club tested two paper planes.', 'Both were made from the same paper.', 'A fan blew behind the blue plane but was switched off for the red one.', 'The blue plane flew further.'],
      'Which change would make the comparison fairer?', 'Give both planes the same wind conditions.', 'Use a stronger fan only for the blue plane.', 'Measure the blue plane twice but never the red one.',
      2, 'Which condition was different for the two flights?',
      'Only the blue plane had a tailwind. Matching the wind helps isolate the designs.'
    ],
    [
      ['A class tested whether a new book cover attracts more readers.', 'Both copies had the same story.', 'The new copy was borrowed more often.', 'The new copy sat beside the door; the old one was hidden on a high shelf.'],
      'What else might explain the difference?', 'The new copy was easier to spot.', 'The two books had different plots.', 'Nobody borrowed the new copy.',
      3, 'Think about where each copy was displayed.',
      'Readers could see and reach the new copy more easily, so the cover is not the only possible reason.'
    ],
    ...stories5[3]
  ]
];
