// Original short texts. A case asks first for an inference and then for its
// strongest evidence; cue indices count from zero. Unrelated lines give
// context, but should not independently settle the question.
export const stories3 = {
  warm: [
    [['We reached the bus stop at eight.', 'The bus pulled away just as we arrived.', 'We put our bags down on the bench.'],
      'Why did we probably put our bags down?', 'We had to wait for another bus.', 'Our bags had broken.', 'The driver asked us to get on.', 1,
      'Look at what the bus was doing.', 'It was already leaving, so they probably missed it and had to wait.'],
    [['A cold wind blew through the yard.', 'Our lunch boxes were by the door.', 'We each pulled a beanie down over our ears.'],
      'What did we do to keep our ears warm?', 'Put on warm hats.', 'Closed the door.', 'Ate something hot.', 2,
      'Find the clothing touching the children’s ears.', 'A beanie is a warm hat that can cover the ears.'],
    [['Our tomato plants stood in a row.', 'The soil was dry and dusty when I touched it.', 'A kookaburra landed on a nearby fence.'],
      'What will I probably do next in the garden?', 'Give the plants some water.', 'Pick flowers for a vase.', 'Move the plants into the shade.', 1,
      'Which line tells you what the soil needs?', 'Dry, dusty soil suggests the plants could use a drink.']
  ],
  feelings: [
    [['The class started packing up the art tables.', 'Ivy held up her paper and quietly asked, “Could I have a turn next time?”', 'She had not had a chance to try the new paints.'],
      'How does Ivy feel about trying the paints?', 'Keen to have a go.', 'Glad she missed it.', 'Angry that the tables are clean.', 1,
      'What does Ivy ask for?', 'She asks for a turn next time, which shows she is eager to try.'],
    [['Arlo put the wrong hat in his school bag.', 'When his classmate pointed it out, Arlo’s cheeks went red and he looked at his shoes.', 'The two hats were both green.'],
      'How did Arlo probably feel when his mistake was noticed?', 'Embarrassed.', 'Delighted.', 'Puzzled by the colour.', 1,
      'Notice what happened to Arlo’s face.', 'Blushing and looking down are clues that he felt awkward about the mix-up.'],
    [['The choir finished its song.', 'The music teacher packed away the stand.', 'Without being asked, Maya grinned and began humming the tune again.'],
      'How does Maya probably feel about the song?', 'She enjoys it.', 'She wants to forget it.', 'She thinks it needs to go faster.', 2,
      'What does she choose to do after the song ends?', 'She smiles and keeps humming of her own accord. That suggests she enjoys the tune.']
  ],
  cause: [
    [['Ben opened the cupboard.', 'All three plates lay in pieces beneath a loose shelf.', 'The kitchen window looked out over the yard.'],
      'What most likely broke the plates?', 'The shelf gave way.', 'The kitchen window opened.', 'Someone washed them with cold water.', 1,
      'Find a clue above the broken plates.', 'A loose shelf above the pieces suggests the plates fell when it shifted.'],
    [['We had never used the side gate before.', 'A bold sign on the main gate said “Fresh paint”.', 'A blackbird landed on the fence.'],
      'Why did we use the side gate today?', 'To leave the newly painted gate alone.', 'To watch the blackbird fly away.', 'To be closer to the bus stop.', 1,
      'What has changed about the main gate?', 'Fresh paint can be marked or rubbed off, so using the other gate makes sense.'],
    [['The shop closed at five.', 'The ice in the display tray had melted into a pool.', 'The owner’s freezer had lost power that afternoon.'],
      'Why did the ice melt?', 'The freezer stopped keeping it cold.', 'The shop turned its lights off.', 'The tray was too small.', 2,
      'Which line tells you why the tray warmed up?', 'Without power, the freezer could not keep the tray cold enough for ice.']
  ],
  meaning: [
    [['We walked down to the jetty.', 'The water was shallow; even in the middle it barely reached my ankles.', 'There were three boats nearby.'],
      'What does “shallow” mean in this passage?', 'Not deep.', 'Full of boats.', 'Hard to see.', 1,
      'Compare the water with the height of an ankle.', 'If the water only reaches your ankles, there is little depth.'],
    [['The afternoon sky grew dark.', 'A sudden gust lifted a hat and rolled an empty cup along the footpath.', 'It was nearly time to leave.'],
      'What is a “gust” here?', 'A short burst of wind.', 'A shadow from a cloud.', 'A fall of light rain.', 1,
      'What could briefly move both a hat and a cup?', 'A gust is a sudden burst of wind that can push light objects.'],
    [['We visited the aquarium after lunch.', 'Tiny sea horses clung to stems instead of drifting with the water.', 'The last tank was painted blue.'],
      'What does “clung” tell you the sea horses did?', 'Held on tightly.', 'Changed colour.', 'Swam away quickly.', 1,
      'Imagine what stopped them from drifting.', 'They held the stems with their tails rather than floating away.']
  ]
};

export const stories4 = [
  [
    [['Our hall has a new sign.', 'A clock hangs directly over it.', '“Stack cushions on this trolley after the show.”', 'The trolley has a handle at each end.'],
      'Why has the school put the sign beside the trolley?', 'To tell people where to put cushions.', 'To show when the next performance starts.', 'To explain how to carry a trolley.', 2,
      'Find the instruction, not the description of the hallway.', 'The sign tells visitors to stack cushions on that trolley.'],
    [['A card in the park reads “Every Friday: meet at the fountain for a 20-minute bird walk.”', 'The fountain was built last year.', 'The park has two gates.', 'My uncle drew a picture of a cockatoo.'],
      'What can a reader arrange using the card?', 'When and where to join a bird walk.', 'When to see the fountain being built.', 'Where to buy the bird drawing.', 0,
      'Find a day and a meeting point in the same line.', 'The card combines a repeating day with an exact meeting spot.'],
    [['Amal poured the same cup of water into two different jars.', 'One jar was short and wide; the other was tall and narrow.', '“It looks deeper in this jar, but I have not added any water,” Amal explained.', 'The jars stood beside the sink.'],
      'What is Amal’s demonstration meant to show?', 'The same amount can look different in different jars.', 'Tall jars are always heavier than short ones.', 'Water can disappear when it is moved.', 2,
      'Find the line that explains what stayed the same.', 'Amal has not changed the amount. Only the container has changed.']
  ],
  [
    [['The oval used to flood when water ran off the path.', 'Last term, the council planted a strip of grasses between the path and the oval.', 'After yesterday’s heavy rain, the grass strip was wet but the oval was open for play.', 'The oval has white goalposts.'],
      'Which headline best captures the change at the oval?', 'New grass strip helps keep oval playable.', 'Council paints the goalposts.', 'Heavy rain cancels all outdoor play.', 2,
      'Look for what happened after the rain this time.', 'The planted strip was wet but the oval remained open. The goalposts are a side detail.'],
    [['Broken pencils, crayons and rulers started filling a box in our class.', 'We sorted the pieces to see what could still be used.', 'We made shorter pencils and mixed the crayons into new drawing sticks.', 'The box is stored on top of a cupboard.'],
      'Which summary includes the central idea of the classroom report?', 'The class found ways to reuse broken supplies.', 'Everyone prefers long pencils.', 'The class bought a new cupboard.', 2,
      'Which line shows that something old was made useful again?', 'The pupils turned broken supplies into things they can still draw with.'],
    [['The swimming club used to train in a small indoor pool.', 'This term, two clubs agreed to share the larger outdoor pool on different evenings.', 'Now there is space to practise longer swims without adding a new building.', 'The swimmers wear orange caps.'],
      'What is the main change in this swimming report?', 'Sharing a pool gives the club room for longer swims.', 'The club has changed the colour of its caps.', 'The clubs are building a new indoor pool.', 2,
      'What is possible now that was not possible before?', 'The shared pool makes longer swims possible without constructing another one.']
  ],
  [
    [['A poster shows a bicycle with a flat tyre.', 'The school office is next to the bike racks.', '“Come to the repair table at lunch and learn to mend a puncture.”', 'An older notice is pinned beside it.'],
      'What is the bike poster inviting pupils to learn?', 'How to repair a flat tyre.', 'How to make a poster.', 'How to find the office.', 2,
      'Choose the line with an action, time and skill.', 'The invitation explicitly offers a lunch session on mending punctures.'],
    [['The lift is behind the main stairwell.', '“Please hold the door for passengers who need extra time.”', 'It takes us to the library upstairs.', 'The notice is printed in blue.'],
      'What behaviour is the lift notice asking for?', 'Give others enough time to enter.', 'Use the stairs instead of the lift.', 'Do not carry library books upstairs.', 1,
      'What should a person do with the door, and why?', 'Holding it can help someone who takes longer to reach the lift.'],
    [['“Put empty yoghurt tubs in this tray so we can grow seedlings in them.”', 'The tray has space for twenty tubs.', 'We have two packets of seeds.', 'The tray stands beside the art shelf.'],
      'Why are families being asked to save yoghurt tubs?', 'To use them again as plant pots.', 'To measure how much yoghurt everyone eats.', 'To find out which tubs are the brightest.', 0,
      'Find the line that gives a reason for putting tubs in the tray.', 'The collection gives the tubs a second use: holding seedlings.']
  ],
  [
    [['Rae said she was fine with reading aloud.', 'Before her turn, she quietly read the opening paragraph three times to herself.', 'The room was quiet.', 'A book sat on every desk.'],
      'Why might Rae read the opening softly before her turn?', 'She wants to be ready when called on.', 'She hopes to finish every book in the room.', 'She wants to avoid opening her book.', 1,
      'What does repeating the exact part she will read suggest?', 'Rehearsing the opening before her turn suggests she is preparing for it.'],
    [['Dara said the gift was for a friend.', 'The wrapping paper had tiny yellow stars.', 'Before leaving, Dara tucked in a note thanking the bus driver for waiting when she dropped her bag.', 'They wrapped it on Friday.'],
      'Who is the gift most likely for?', 'The bus driver.', 'The shop assistant who sold the paper.', 'The classroom teacher.', 2,
      'Read who receives the thanks in the note.', 'The enclosed note thanks the bus driver directly.'],
    [['I saw Kit glance at the cloudy sky.', 'He took his umbrella from the stand and set it beside the friend heading out in shorts.', 'Then he went back to finishing his tea.', 'The front door was already unlocked.'],
      'Who is most likely meant to use the umbrella?', 'The friend who is about to leave.', 'Kit, on his way out immediately.', 'Someone delivering the tea.', 1,
      'Where did Kit put the umbrella?', 'Kit placed it by the person leaving, then stayed inside.']
  ]
];

export const stories5 = [
  [
    [['The launch poster says the club’s workshop is sold out.', 'The coordinator said only the morning session is full and the afternoon still has six places.', 'The poster had been designed a week earlier.', 'A volunteer is bringing spare pens.'],
      'What should a friend who wants to attend the workshop do?', 'Ask about the afternoon places.', 'Assume there is no place at any time.', 'Book a place in the full morning session.', 1,
      'Which source names a session with spaces?', 'The poster is too broad. The coordinator gives the current position for both sessions.'],
    [['Someone said the track was closed all day.', 'The table lists its opening times by day.', 'Today’s park log reads “Open at 12 noon after morning maintenance”.', 'The track is two kilometres long.'],
      'Which conclusion is safest about access today?', 'It is due to reopen at noon.', 'It is closed until tomorrow.', 'It opened before maintenance began.', 2,
      'Look for the line that combines today and an opening time.', 'The dated log gives a specific expected reopening time.'],
    [['The sports club announced that every age group played five games.', 'The club has two colours.', 'The official scores show the juniors had five games but the seniors completed only four.', 'The last fixture was in spring.'],
      'What correction should the club make?', 'The five-game figure applies to juniors, not both groups.', 'The seniors completed more games than the juniors.', 'Neither group finished a game.', 2,
      'Which line separates the two groups?', 'The scores list different totals for juniors and seniors, so “every” is not supported.']
  ],
  [
    [['The canteen board says there was no food waste on Wednesday.', 'The kitchen wrote down four unwanted sandwiches and an empty fruit tray.', 'Wednesday was a sports day.', 'The lunch menu had three items.'],
      'How should the food waste claim be corrected?', 'There were no leftover fruit pieces, but some sandwiches remained.', 'All the sandwiches and the fruit were wasted.', 'Fruit also remained on the tray.', 1,
      'Use the item-by-item record.', 'The tray was empty, but the kitchen still recorded four leftover sandwiches.'],
    [['The website boasts “twice the seating at the hall”.', 'Last year the hall had 80 chairs.', 'The inspection counted 100 chairs after the changes.', 'The hall also has a new stage curtain.'],
      'Which update matches the seating record?', 'There are 20 more chairs, not twice as many.', 'The number fell by 20.', 'There are now 160 chairs.', 2,
      'Compare the recorded new total with the old total.', 'There are 100 instead of 80. Doubling 80 would give 160.'],
    [['The headline says “an entire class bikes to school”.', 'The writer interviewed two cyclists outside the gate.', 'The class register shows 11 children cycle, 13 walk and 4 take the bus.', 'The bike rack has been painted green.'],
      'Which headline would better match the register?', 'Eleven children in the class cycle to school.', 'Not one child in the class takes the bus.', 'Nearly the whole class cycles to school.', 2,
      'Use the full count, not just the cyclists who were interviewed.', 'The register counts each form of transport and shows that cycling is one choice, not everyone’s.']
  ],
  [
    [['A café’s old menu says there is cake every day.', 'A photo shows a cake in the cabinet.', 'Today the staff member on duty said the cabinet is empty until tomorrow.', 'The café has moved tables outdoors.'],
      'Which source should guide a visit for cake this afternoon?', 'Today’s information from the staff member.', 'The menu printed before today.', 'The photo with no date.', 2,
      'Which source directly says what is available today?', 'The staff member can confirm what is in the cabinet now.'],
    [['Luca says there are no runners on the oval after school.', 'He walks past at 4:45 pm after his own class.', 'The athletics coach’s log lists practice from 3:30 to 4:15 pm.', 'The grass is cut every Tuesday.'],
      'Why might Luca miss all the runners?', 'He usually arrives after their practice ends.', 'The runners only practise during the school holidays.', 'The oval is never open for sport.', 2,
      'Compare Luca’s passing time with the coach’s schedule.', 'Practice finishes before he normally passes. His own observation does not cover the earlier time.'],
    [['The packet calls one torch brighter than all others.', 'A colour chart shows the torch comes in red and yellow.', 'The science class tested both torches with fresh batteries at an equal distance and recorded light meter readings.', 'A customer liked the handle.'],
      'Which source directly checks the brightness claim?', 'The class’s light meter comparison.', 'The colour chart.', 'The comment about the handle.', 2,
      'Which source used a measure of brightness?', 'The measurement compares brightness with distance and battery condition kept alike.']
  ],
  [
    [['A class tested which paper towel soaks up more water.', 'Both towels were dipped for ten seconds.', 'One towel was twice the size of the other.', 'The larger towel held more water.'],
      'Why is it too soon to say one brand absorbs better?', 'A larger sheet can hold more water even if its material is no better.', 'The towels were dipped for different lengths of time.', 'Neither towel absorbed any water.', 2,
      'Which difference should be removed in a fair test?', 'Use equal-sized pieces so the comparison tests the material, not the amount of towel.'],
    [['A team compared two ways of cooling drink bottles.', 'The bottle in the cooler started at 8°C, while the other started at 16°C.', 'After half an hour, the cooler’s bottle was colder.', 'Both bottles were green.'],
      'What should be matched before repeating the cooling test?', 'The bottles’ starting temperatures.', 'The colour of the cooler’s lid.', 'The name of the drink.', 1,
      'Which difference was already there before the test began?', 'Matching the starting temperature will show how much difference the method makes.'],
    [['Two reading groups tried different ways of remembering a word list.', 'The first group studied eight words and the second studied sixteen.', 'Both groups had three minutes.', 'The first group remembered a higher share of its words.'],
      'Why might the method not explain the whole result?', 'The groups did not have the same number of words to learn.', 'Only one group was allowed to use a list.', 'The first group was given much more time.', 1,
      'Count how many items each group had to read in the same time.', 'More words in the same time may make the task harder, regardless of the memory method.']
  ]
];

export const stories6 = [
  [
    [['Notice: The book sale moved from Friday to Monday.', 'Reader: At last, I can join it after my swimming lesson!', 'Helper: I had set aside all of Friday afternoon to set up.', 'Notice: Books still cost one dollar.'],
      'Who presents the date change as welcome news?', 'The reader, who can now go.', 'The helper, who had planned for Monday.', 'The notice, which complains about the change.', 1,
      'Who uses an expression of relief or eagerness?', '“At last” shows the reader is pleased, while the helper has to rearrange plans.'],
    [['Report: Eighteen riders finished the course.', 'Coach: A magnificent effort after just one week of practice.', 'Volunteer: I handed out drinking water.', 'Report: The course ran around the lake.'],
      'Which voice makes the result sound especially impressive?', 'The coach, through praise.', 'The volunteer, by reporting a task.', 'The report, by naming the location.', 1,
      'Find an adjective expressing judgement rather than a neutral count.', '“Magnificent” praises the effort. Eighteen is a count, not an opinion.'],
    [['Notice: A new footbridge now connects the two paths.', 'Passenger: That little link will save my legs on grocery day!', 'Walker: I liked taking the long way beside the creek.', 'Notice: Works finished on Thursday.'],
      'Who welcomes the footbridge because of an everyday benefit?', 'The passenger carrying groceries.', 'The walker who likes the longer route.', 'Neither person, because both prefer the old path.', 1,
      'Which line turns the change into a practical advantage?', 'The passenger links the bridge with less walking on grocery day. The walker enjoyed the detour.']
  ],
  [
    [['Report: The pupils waited in line for twelve minutes.', 'Pupil: The queue stretched to the moon!', 'Helper: I could see the end from the front door.', 'Report: The line began near the desk.'],
      'How does the pupil make the wait seem worse?', 'By exaggerating how long the line was.', 'By giving its actual length.', 'By saying the line moved quickly.', 1,
      'Could the line literally reach the moon?', 'The huge distance is deliberate exaggeration. It shows how the wait felt.'],
    [['Notice: A playground is being built on the old car park.', 'Comment 1: The design replaces 14 spaces with swings and shade.', 'Comment 2: The council is ripping away our last bit of parking.', 'Notice: Work will start in May.'],
      'Which wording frames the lost parking as an attack?', '“Ripping away” in Comment 2.', '“Swings and shade” in Comment 1.', '“Will start in May” in the notice.', 2,
      'Find words that make removal sound forceful.', '“Ripping away” suggests a harsh action. The schedule just states a fact.'],
    [['Record: Twelve tickets were returned.', 'Volunteer: Each spare seat is an open door for another family.', 'Notice: Ticket collection stops at six.', 'Visitor: I paid for two tickets.'],
      'What does the volunteer’s metaphor emphasise?', 'Returned tickets give others an opportunity.', 'Families have to open a particular door.', 'All families can enter without a ticket.', 1,
      'An open door can stand for a chance to take part.', 'The seat is not a real door. The phrase makes a spare place sound like an opportunity.']
  ],
  [
    [['Poster: Join the fun run and enter the prize draw!', 'Route map: The run goes around the school grounds.', 'Small print: Only sponsored runners are eligible for the prize draw.', 'Reminder: Water stations open at eight.'],
      'What condition could readers miss from the headline?', 'Runners need sponsorship to enter the draw.', 'Runners must carry their own water.', 'The run is open only to one school.', 2,
      'Compare the general headline with the eligibility rule.', 'The small print narrows who can enter the draw. Joining the run alone is not enough.'],
    [['A post says this is the most popular club in town.', 'Its evidence is a poll shared only in that club’s member newsletter.', 'The club meets on Thursdays.', 'The poll listed three hobbies.'],
      'Why does the poll give weak support for the claim about the whole town?', 'It sampled the club’s own members rather than the town.', 'Thursday is not a popular day for meetings.', 'One of the hobbies did not have a name.', 1,
      'Think about who could see the survey.', 'Members are more likely to favour their own club. The sample does not represent the whole town.'],
    [['Advert: “Pay nothing for your first month.”', 'Terms: A one-year access card must be bought before the free month starts.', 'Centre map: The pool is by the main entrance.', 'Timetable: The centre closes at nine.'],
      'What does the advert leave out about the cost of joining?', 'There is an upfront fee for the access card.', 'Every monthly visit costs extra.', 'Visitors pay only for using the pool.', 1,
      'Find a cost that comes before the monthly charge.', 'A free month does not make joining free when the access card still costs money.']
  ],
  [
    [['Notice: The market opens two hours earlier on Sundays.', 'Seller: I can now sell breakfast before it gets hot.', 'Resident: The delivery vans wake our household before sunrise.', 'Notice: The stalls close at noon.'],
      'Why does the resident object to the earlier start?', 'It brings noise when people nearby are still sleeping.', 'It means breakfast food will not be sold.', 'It gives shoppers too little time before lunch.', 2,
      'Which voice explains a cost to people not running a stall?', 'The resident values quiet at dawn; the seller values a better time for customers.'],
    [['Update: The reserve now has night-time lights near the shelters.', 'Player: I can find my kit after the late match.', 'Ranger: Bright lights near the trees can disturb the gliders that come out after dark.', 'Update: The lights use less power than the old model.'],
      'What trade-off does the ranger notice?', 'Better visibility for people may disturb night-active animals.', 'The new lights prevent players from finding their kit.', 'The lights make the old model use more power.', 2,
      'Contrast the effect on players and on animals.', 'The lighting helps a person see but can disrupt animals that are active after dark.'],
    [['Notice: No cars will enter the school street during pickup time.', 'Cyclist: I can ride past the gate without weaving through cars.', 'Parent: Our child uses a walking frame and needs to be picked up close to the gate.', 'Notice: The trial runs for a month.'],
      'What concern might matter to the parent but not be met by the current notice?', 'Whether there is an accessible pickup point near the gate.', 'Whether the trial runs for a full month.', 'Whether the street has enough room for cycling.', 2,
      'What does the parent say about how far their child can move?', 'The benefit for riders does not answer the family’s need for close pickup access.']
  ]
];
