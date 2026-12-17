// Original, composable short reading cases. A combination changes the facts
// that must be read, not just a character's name or a hidden question number.
// The same three evidence skills are practised with different text forms and
// age-specific tasks. Every entry includes one defensible strongest line.
const plans = [
  ['a seed swap','bring a labelled envelope of seeds','share plants people can grow at home','buy pots from a shop'],
  ['a book exchange','bring a book in good condition','help books find new readers','buy new books from a shop'],
  ['a creek clean-up','bring gloves and a reusable sack','remove litter without making more rubbish','swim in the creek'],
  ['a nature walk','bring binoculars and walk quietly','spot birds without disturbing them','teach birds to sing'],
  ['a school concert','practise one short piece to share','let beginners perform to a friendly audience','sell musical instruments'],
  ['an art show','bring one drawing with a title','help visitors learn about the artists’ work','choose a new school uniform'],
  ['a repair café','bring one broken item','show people how to mend things instead of throwing them away','display new products for sale'],
  ['a stargazing night','bring a torch with red paper over it','help eyes adjust to the darkness','make the sky look red'],
  ['a family picnic','bring a named, reusable plate','help everyone recognise their plate and avoid disposable ones','collect antique china'],
  ['a cycling workshop','bring a helmet that fits','help the riders practise safely','choose the fastest cyclist'],
  ['a recipe swap','write down a favourite recipe','pass useful cooking ideas between households','open a new café'],
  ['a wildlife count','record each type of bird you see','collect observations to compare with later counts','name every bird individually'],
  ['a costume parade','make an outfit from things already at home','show what can be made without buying something new','advertise a clothing shop'],
  ['a puppet show','bring an old sock to make a puppet','give a spare sock a new use','choose the best pair of shoes'],
  ['a chess morning','learn one rule to teach a partner','help new players learn from one another','sell board games'],
  ['a geology table','bring one rock and note where you found it','compare rocks from different places','weigh every rock in town'],
  ['a music swap','bring a written list of favourite songs','give listeners new music to try','repair broken headphones'],
  ['a community map','mark your favourite safe walking route','help families find places they can reach on foot','measure which house is tallest'],
  ['a garden survey','draw a flower and note any insects visiting it','find out which flowers attract insects','choose a colour for every garden bed'],
  ['a history display','bring a copy of an old photograph','compare what the area used to look like with today','buy a new camera'],
  ['a beach survey','count shells in one small marked square','compare shell counts in areas of the same size','bring as many shells as possible home'],
  ['a lunchbox challenge','pack food in containers that can be used again','find practical ways to reduce lunch rubbish','test which lunch tastes sweetest'],
  ['a shadow trail','trace a shadow at two different times','notice how a shadow changes during the day','measure the temperature indoors'],
  ['a dance workshop','bring a short movement to share','make a routine from everyone’s ideas','choose the loudest song'],
];
const notices = [
  ['a short sign at the gate', 'A painted arrow pointed towards the meeting place.', 'The sign gave no details about the weather.'],
  ['a class newsletter', 'The item was next to the sports results.', 'A cartoon filled the bottom corner.'],
  ['a message read at assembly', 'The hall was quiet as the speaker began.', 'The next item was about school hats.'],
  ['a community radio announcement', 'A burst of music came before the announcement.', 'The presenter read the time after the message.'],
  ['a notice on the library window', 'There were two other notices on the glass.', 'The library doors were due to open at nine.'],
  ['a caption in the weekend programme', 'The programme had a bright front cover.', 'The back page listed bus stops.'],
  ['a hand-written note in the welcome pack', 'The note had been folded in half.', 'The cover of the pack was made from thick paper.'],
  ['an email to local families', 'The email arrived after dinner.', 'A smaller message at the bottom thanked the volunteers.'],
  ['a short piece in the town paper', 'A photograph of the hall ran beside the piece.', 'The paper printed the issue number in the top corner.'],
];
const observations = [
  ['The seedlings by the window','leaned towards the glass','light can change the direction a seedling grows','the plants need larger pots','the soil changed colour'],
  ['The tadpoles in the pond','began to grow back legs','tadpoles change as they grow into frogs','the pond turned into a river','all frogs grow to the same size'],
  ['The sugar in the warm water','was no longer visible after stirring','sugar can dissolve in water','the cup was too small','warm water is always sweet'],
  ['The icy jar','became wet on the outside while its lid stayed dry inside','water in the air can form drops on a cold surface','the jar was cracked','the water leaked through the lid'],
  ['The scraps in one compost bin','broke down faster after the mix was stirred','turning the compost can change how quickly scraps break down','the largest bin always fills first','the scraps needed more light'],
  ['The wet towel in the breeze','dried before the towel hanging in still air','moving air can help wet cloth dry faster','the heavier towel dried first','the towels had different colours'],
  ['The birds near the path','flew away when a dog ran through the grass','a running dog can disturb resting birds','the birds were waiting to be fed','the grass changed colour'],
  ['The toy car on rough paper','stopped sooner than the same car on smooth paper','a rough surface can slow a moving toy more quickly','the toy was heavier than the paper','the wheels were different sizes'],
  ['The broad paper bridge','held more blocks when its paper was folded into ridges','the shape of paper can affect what it can hold up','all blocks weigh the same','ridges make paper wetter'],
  ['The stones dragged through the tray','left shallow tracks in dry sand but deeper ones in damp sand','the condition of sand can affect the tracks left in it','stones can soften in water','the tray had a hole'],
  ['The empty metal spoon','felt warmer after one end sat in warm water','heat can move along a metal spoon','the spoon soaked up water','the spoon changed shape'],
  ['The two cups with the same amount of ice','melted at different rates, with the wrapped cup staying icy longer','wrapping can slow the melting of ice','the smaller piece of ice was heavier','all cups lose heat equally'],
  ['The magnet moved under the tray and the steel paperclips','slid across it without being touched','a magnet can pull steel through a thin barrier','all metals are attracted to any object','the tray tilted by itself'],
  ['The wheel on the model cart','turned more freely after extra space was left around its axle','clearance can stop a wheel rubbing as it turns','larger wheels make carts taller','heavier carts are always faster'],
  ['The white card behind the prism','showed a band of colours when sunlight passed through the glass','a prism can spread white light into colours','the card produced light by itself','the prism was painted'],
  ['The paper spinning above the heater','turned when warm air rose under it','rising warm air can move light objects','all paper is magnetic','the heater blew water vapour'],
  ['The bean seeds wrapped in moist paper','sprouted sooner than those wrapped in dry paper','moisture can help bean seeds start to grow','all seeds need the same amount of sun','dry paper is a type of soil'],
  ['The sound from the plucked guitar string','was higher when the vibrating part was made shorter','string length can affect the pitch of a sound','short strings are always louder','the colour of a string changes its sound'],
  ['The cardboard windmill','turned faster when a stronger breeze reached it','the strength of the wind can affect a windmill’s speed','cardboard makes its own wind','heavier towers always turn faster'],
  ['The leaves under the sheet of paper','made clear outlines when rubbed with the side of a crayon','a rubbing can show the shape and texture of a leaf','all leaves have the same shape','fresh paper changes a leaf’s size'],
  ['The water poured through different sieves','passed through both, leaving only the largest grains in the coarser sieve','the size of the holes decides what a sieve catches','water is blocked by any sieve','the grains dissolved in both sieves'],
  ['The two equal balls of modelling clay','sank as a solid ball but floated after one was shaped into a wide hollow bowl','the shape of an object can affect whether it floats','the water made clay heavier','solid objects cannot sink'],
  ['The footpath puddles','vanished sooner in the sunny stretch than in the shade','sunlight can help puddles dry faster','the shaded path was painted a different colour','every puddle had the same shape'],
  ['The beam from the torch','lit a larger area when the torch was held further from the wall','the area a torch lights can change with distance','the wall moved away by itself','the torch took more batteries'],
];
const reports = [
  ['notes in a science book','The writer dated the notes before writing the result.','A thumbnail sketch sat in the margin.'],
  ['a class science podcast','The recording began with the title of the project.','The next recording was about a different experiment.'],
  ['a letter to a class at another school','The writer began by thanking the other class for a letter.','The letter ended with a wish to visit one day.'],
  ['the label beside a display case','There was another label a few steps away.','The display had a wooden frame.'],
  ['a science club report','The secretary wrote down who was there.','The meeting ended just before the bell.'],
  ['an article for the junior magazine','The article ran below a photo of the school concert.','There was a puzzle on the reverse of the page.'],
  ['an entry in the field journal','The cover was clipped down in a gust of wind.','Earlier entries were still marked with paper tabs.'],
  ['the caption on a club website','The photo above the caption was loading slowly.','The page header named the club.'],
  ['a talk at the open day','An audience gathered near the front of the room.','Another talk was scheduled just afterwards.'],
];
const situations = [
  ['the first rehearsal','the group had not called everyone onto the stage yet','a single bell sounded in the hall'],
  ['a pottery class','the clay had just been handed out','the speaker was playing very quietly'],
  ['the first swimming lesson','the instructor was still by the shallow steps','some goggles were drying on a rail'],
  ['a sports try-out','the teams had not yet been announced','a whistle sounded from the other oval'],
  ['a night walk','torches were lined up by the door','a moth flickered around the outside light'],
  ['a spelling competition','the organiser had finished reading the rules','a clock hung over the empty judging table'],
  ['a school tour','the group was about to meet a new class','a mural filled a long wall'],
  ['a rock-climbing lesson','everyone was waiting for their turn','a stack of spare mats stood near the entrance'],
  ['an open-mic afternoon','the microphone was waiting on a stand','a tray of biscuits was ready by the door'],
  ['a school assembly','the audience had only just sat down','the projector still showed the school logo'],
  ['a canoe lesson','the boats were still on the bank','water splashed against a low step'],
  ['the first chess club meeting','the games had not started','a few pieces were on a spare board'],
  ['a drawing competition','judging had not yet begun','the organisers had left the door open'],
  ['a dance class','the first song had not started','someone had stood a fan in the corner'],
  ['a photography walk','the group had not left the shelter','someone had a map tucked inside a bag'],
  ['a drama workshop','the room had been cleared for the first exercise','a stack of costumes was folded on a chair'],
  ['the big puzzle challenge','the teams had only just met','a blue timer sat next to the score sheet'],
  ['a model-making workshop','the worktables still stood empty','a volunteer had set out pots of glue'],
  ['a cooking lesson','the demonstrator was about to hand out equipment','an apron hung by the coolroom door'],
  ['a bird-watching outing','the group was still next to the meeting sign','a large feather lay across the path'],
  ['a maker fair','the site had yet to open to visitors','the table signs were all printed in black'],
  ['a campfire evening','the group had not started the first activity','the wood pile was at the edge of the clearing'],
  ['a book club','the group was just about to settle in','a box of books stood below the noticeboard'],
  ['a treasure hunt','the first envelope was still sealed','someone had marked the starting point in chalk'],
];
const reactions = [
  ['kept checking how long there was until it started and asked to be first', 'They are eager to begin.', 'They would rather leave.', 'They have fallen asleep.', 'checking and volunteering to go first suggest eagerness'],
  ['took a half-step back every time their turn was mentioned', 'They are uneasy about taking a turn.', 'They are keen to go first.', 'They are checking a bill.', 'stepping back each time their turn comes up suggests hesitation'],
  ['grinned and clapped when their friend took the lead', 'They are pleased for their friend.', 'They want their friend to stop.', 'They did not notice their friend.', 'their grin and applause show support'],
  ['looked at the person explaining the rules, then asked them to go over the same part once more', 'They are unsure how one part works.', 'They think all the instructions are obvious.', 'They decided to leave early.', 'asking to hear the same part again shows they want clarification'],
  ['kept turning around to make room for someone standing alone', 'They want the other person to feel included.', 'They want the other person to go away.', 'They have forgotten where they are.', 'making room for someone suggests an invitation to join in'],
  ['wrote each instruction down as soon as it was spoken', 'They want to remember what to do.', 'They cannot hear anyone.', 'They dislike all of the instructions.', 'writing each instruction down helps them refer to it later'],
  ['quietly put away the things they had been saving for their own turn after finding out they would miss it', 'They may be disappointed to miss out.', 'They are eager to begin right now.', 'They already knew the result.', 'packing away the things they had saved suggests the change is disappointing'],
  ['checked that the volunteer had a seat, then offered them a glass of water', 'They want the volunteer to feel welcome.', 'They want to stop the volunteer helping.', 'They are looking for their own lunch.', 'offering a seat and water is a considerate welcome'],
  ['asked to see the first demonstration again and copied the steps slowly', 'They are determined to learn how to do it.', 'They refuse to have a go.', 'They are teaching a new method.', 'watching again and then copying the steps shows deliberate effort'],
  ['let out a long breath and smiled as soon as they heard their turn had been moved to next week', 'They are relieved their turn is not today.', 'They are upset about having more time.', 'They believe their turn is next.', 'relaxing as soon as the turn is delayed suggests relief'],
  ['checked their equipment twice and asked what they should do if something stopped working', 'They want to be ready if there is a problem.', 'They are certain nothing can go wrong.', 'They would like to swap places.', 'checking equipment and asking about problems shows they are preparing'],
  ['went back to help gather someone else’s papers even though they could already have left', 'They care about helping the other person.', 'They wanted the papers to stay scattered.', 'They had not noticed the papers.', 'returning when they could leave is evidence they chose to help'],
  ['stood on tiptoe every time the door opened and asked if their friend had arrived yet', 'They are watching for their friend.', 'They are surprised by the date.', 'They hope no one else will come.', 'looking whenever the door opens and asking about their friend have the same purpose'],
  ['leaned forward to hear the instructions, then moved to a seat closer to the speaker', 'They were trying to hear more clearly.', 'They were hoping to lead the session.', 'They thought it was time to go.', 'leaning in and moving nearer both help them hear'],
  ['asked if they could hand out the equipment, then thanked everyone who offered to help', 'They are willing to help the group.', 'They would rather keep the equipment to themselves.', 'They are angry about getting a turn.', 'offering to hand things out and thanking helpers both show cooperation'],
  ['said nothing until a classmate had finished, then asked what the classmate wanted to do next', 'They are listening and taking the other person’s ideas seriously.', 'They are trying to interrupt.', 'They do not want anyone else to have an idea.', 'letting the person finish and asking a follow-up question show attentive listening'],
];

const ending = s => s[0].toUpperCase()+s.slice(1);
function inOrder(cards, clue, order) {
  // Move a real evidence sentence among contextual lines; the evidence follows
  // the content, not a fixed “last line is always correct” position.
  const lines = [...cards];
  const [answer] = lines.splice(clue, 1);
  const index = 1 + order % lines.length;
  lines.splice(index, 0, answer);
  return [lines, index];
}

function invitation(year, plan, notice, n) {
  const [event, action, purpose, falseGoal] = plan;
  const [medium, context, aside] = notice;
  const first = 'An announcement about '+event+' appeared in '+medium+'.';
  const task = (n % 9 + year) % 4;
  const evidence = task === 2
    ? '“We hope to '+purpose+'. To join in, '+action+'.”'
    : '“Please '+action+' for '+event+' so we can '+purpose+'.”';
  const cards = year === 3 ? [first, context, evidence] : [first, context, evidence, aside];
  const [lines, clue] = inOrder(cards,2,n);
  const objective = ending(purpose)+'.', actionAnswer=ending(action)+'.';
  const prompts = [
    ['Which action would help at '+event+'?', actionAnswer, ending(falseGoal)+'.', 'Read the time of the next event.'],
    ['Why are people being asked to '+action+'?', objective, ending(falseGoal)+'.', 'Find out where the notice was placed.'],
    ['Which summary links the '+event+' request to its purpose?', actionAnswer.slice(0,-1)+' to '+purpose+'.', actionAnswer.slice(0,-1)+' to '+falseGoal+'.', 'Tell readers where the message appeared.'],
    ['If you wanted to help '+purpose+', what should you do?', actionAnswer, ending(falseGoal)+'.', 'Copy the title of the message.']
  ];
  return [lines,...prompts[year === 3 && task === 2 ? 0 : task],clue,'Look for what the writer wants readers to do and the reason for it.',
    'The request says to '+action+' so the group can '+purpose+'. The other lines only describe the setting.'];
}

function science(year, observation, report, n) {
  const [things, change, idea, falseA, falseB] = observation;
  const [medium, context, aside] = report;
  const subject = 'A student reported the results in '+medium+'.';
  const evidence = things+' '+change+'.';
  const cards = year === 3 ? [subject, context, evidence] : [subject, context, evidence, aside];
  const [lines, clue] = inOrder(cards,2,n);
  const question = (n % 9 + year) % 4;
  const prompts = [
    ['What does the result in '+medium+' show?', ending(idea)+'.', ending(falseA)+'.', ending(falseB)+'.'],
    ['A classmate only remembers the setting. Which key idea should they add to their notes?', ending(idea)+'.', context, aside],
    ['What would someone repeating the project check for?', 'Whether '+idea+'.', 'Whether '+falseA+'.', 'Whether '+falseB+'.'],
    ['Which idea is supported by the result in '+medium+'?', ending(idea)+'.', ending(falseB)+'.', ending(falseA)+'.']
  ];
  return [lines,...prompts[year === 3 && question === 2 ? 0 : question],clue,
    'Look for what changed, not for where the result was shared.',
    evidence+' This supports the idea that '+idea+'.'];
}

function reaction(year, situation, result, n) {
  const [activity, setup, context] = situation;
  const [action, answer, wrongA, wrongB, reason] = result;
  const evidence = 'One participant '+action+'.';
  const cards = year === 3 ? ['At '+activity+', '+setup+'.', evidence, ending(context)+'.'] :
    ['A group had gathered for '+activity+'.', ending(setup)+'.', evidence, ending(context)+'.'];
  const [lines, clue] = inOrder(cards,year === 3 ? 1 : 2,n);
  const question = {
    3:'What does the person’s action at '+activity+' show?',
    4:'What can you infer about the participant at '+activity+'?',
    5:'What does the participant’s behaviour at '+activity+' most likely tell us?',
    6:'Which interpretation relies on what the participant did at '+activity+' rather than the setting?'
  }[year];
  return [lines,question,answer,wrongA,wrongB,clue,
    'Look at what the participant actually did.',
    ending(reason)+'. The details about the place do not tell us that by themselves.'];
}

function sequence(year, left, right, build) {
  return left.flatMap((a,i)=>right.map((b,j)=>build(year,a,b,i*11+j)));
}

// Materialise only the active school year. Warm-ups stay separate; the three
// scored pools let the two-part game mix purposes, conclusions and inferences.
const cached = new Map();
export function replayStoryPools(year) {
  if (![3,4,5,6].includes(year)) throw new RangeError('Choose a supported school year.');
  if (!cached.has(year)) cached.set(year, [
    sequence(year, observations, reports, science),
    sequence(year, plans, notices, invitation),
    sequence(year, situations, reactions, reaction)
  ]);
  return cached.get(year);
}
