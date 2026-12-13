// Year 5, AC9E5LA02. All proposals, voices and records are fictional.
// A stronger record is stronger for a particular question. The other
// record may still answer a different question, or show a personal view.
const examples = {
  place: [
    {
      title:'Library chairs',
      plan:'Try extra chairs at Hill Library.',
      quote:'I need to push my pram between the shelves.',
      view:['Visitors with prams need room to pass.', 'Visitors with prams want the chairs removed.'],
      ask:'How often were all the seats taken at Hill Library?',
      source:[
        ['Hill librarian','All 20 seats were full on four of five afternoons.'],
        ['Lake librarian','All 60 seats were full every afternoon this week.']
      ],
      reason:['It covers the branch in our plan.', 'It reports the larger number of seats.'],
      insight:'Both librarians counted seats. Only the Hill count describes the branch we want to change.',
      reply:[
        'Seats fill often. Try two chairs in a corner so prams can pass.',
        'Two chairs out of the aisle will end all waiting for seats.',
        'Put two chairs in the aisle, even if it blocks prams.'
      ]
    },
    {
      title:'A quiet table',
      plan:'Try a quiet study table in the lunch hall.',
      quote:'I still want somewhere to chat with my friends.',
      view:['Some pupils want space to talk at lunch.', 'Some pupils want chatter at every table.'],
      ask:'Did pupils ask for a quiet place in the hall?',
      source:[
        ['Hall survey','Twelve pupils asked for a quiet table in the hall.'],
        ['Oval survey','Twenty pupils asked for a quiet spot on the oval.']
      ],
      reason:['It asks about the space we might change.', 'It has the bigger group asking for quiet.'],
      insight:'The oval result may help outdoors. It does not tell us what pupils want in the hall.',
      reply:[
        'Some want quiet. Set aside one table and keep the rest open for chatting.',
        'One quiet table beside the chat area will fix every study problem.',
        'Try a quiet table and stop all talk in the hall.'
      ]
    },
    {
      title:'More sports kits',
      plan:'Try lending extra cricket kits at lunch.',
      quote:'Please don’t use up the shelf space for our footballs.',
      view:['The footballs still need storage space.', 'The football team wants to stop all lending.'],
      ask:'How many pupils missed out on a cricket kit?',
      source:[
        ['Cricket loans','Seven pupils asked for a kit after the last one went.'],
        ['Tennis loans','Nine pupils asked for a racquet after the last one went.']
      ],
      reason:['It tracks requests for this sport.', 'It shows the largest waiting list.'],
      insight:'Both records track demand. A queue for racquets cannot tell us how many cricket kits were needed.',
      reply:[
        'Some missed out. Try kits in a tub and keep the football shelf free.',
        'With one more kit in a tub, nobody will ever miss out.',
        'Put extra kits where the footballs are and leave the balls outside.'
      ]
    }
  ],
  timing: [
    {
      title:'Chess club',
      plan:'Bring back a lunchtime chess session.',
      quote:'Some of us can only play after school.',
      view:['Some players still need the later session.', 'The players want the lunch session banned.'],
      ask:'When chess ran at lunch last term, did anyone come?',
      source:[
        ['Last term’s roll','Eleven pupils came to lunch chess on most Fridays.'],
        ['This term’s roll','Fifteen pupils usually come after school on Fridays.']
      ],
      reason:['It records the old lunch sessions.', 'It is the newest roll available.'],
      insight:'A newer roll helps with today’s club. Only the earlier one records the lunch sessions in question.',
      reply:[
        'Players came at lunch. Try Fridays and keep the later session.',
        'Adding lunch chess will double attendance at both sessions.',
        'Replace the after-school session with a lunch game.'
      ]
    },
    {
      title:'The new gate',
      plan:'Trial a second bike rack near the new gate.',
      quote:'We need a clear path for people walking in.',
      view:['People on foot need a clear entrance.', 'People on foot want bikes kept away from school.'],
      ask:'Was the first rack full after the new gate opened?',
      source:[
        ['After opening','The caretaker found the rack full on four mornings.'],
        ['Before opening','The caretaker found the rack half full on five mornings.']
      ],
      reason:['It shows use under the new arrangement.', 'It covers one more morning.'],
      insight:'The earlier count covers more mornings, but it was taken before people could use the new gate.',
      reply:[
        'The rack fills up. Try a second beside the path and check walking space.',
        'One rack off the path will fit every bike for years.',
        'Try another rack across the entrance to save space.'
      ]
    },
    {
      title:'Art room',
      plan:'Test an extra drying shelf after the class moved rooms.',
      quote:'Please leave the windows clear for light.',
      view:['The class wants to keep the light from the windows.', 'The class would rather stop painting than add a shelf.'],
      ask:'Was there too little drying space in the new room?',
      source:[
        ['After the move','The teacher logged six paintings with no drying space.'],
        ['Before the move','The teacher logged ten paintings with no drying space.']
      ],
      reason:['It describes the room we use now.', 'It lists more paintings needing space.'],
      insight:'The earlier log describes the old room. The newer log shows whether the problem continued after the move.',
      reply:[
        'Paintings need space. Try a low shelf away from the windows.',
        'One low shelf by the door will solve every space problem.',
        'Put the extra shelf across the windows to catch the sun.'
      ]
    }
  ],
  method: [
    {
      title:'More shade',
      plan:'Try a shade sail by the sandpit.',
      quote:'I like seeing the sky from the swings.',
      view:['Children on the swings want a view of the sky.', 'The children want every play area in full sun.'],
      ask:'How much of the sandpit was in sun at noon this week?',
      source:[
        ['Pupil team','We mapped the shade at noon each day. Most sand was in sun.'],
        ['Head teacher','I imagine most of the sand was in shade. I didn’t check.']
      ],
      reason:['It uses repeated observations at noon.', 'The head teacher knows the school best.'],
      insight:'A senior person can make a guess. The team recorded the shade at the time we asked about.',
      reply:[
        'Most sand is in sun at noon. Cover part and keep the swings clear.',
        'A small sail over the sandpit will shade every grain all day.',
        'Try one big sail over the sandpit and the swings.'
      ]
    },
    {
      title:'The class trip',
      plan:'Suggest a museum visit for our class of 28.',
      quote:'I was hoping to spend part of the day outdoors.',
      view:['Some outdoor time matters to this pupil.', 'This pupil refuses to go inside any building.'],
      ask:'How many in the whole class would like to visit?',
      source:[
        ['Class vote','All 28 pupils voted once. Nineteen chose the museum.'],
        ['Trip organiser','All five friends I asked chose the museum.']
      ],
      reason:['It includes one vote from every class member.', 'The small group all agreed.'],
      insight:'Five friends can speak for themselves. The class vote includes the other pupils as well.',
      reply:[
        'Most voted for the museum. Suggest a picnic in the park next door too.',
        'A museum and picnic trip will delight every class member.',
        'Book the museum and spend the whole day indoors.'
      ]
    },
    {
      title:'The lunch queue',
      plan:'Test a second lunch counter.',
      quote:'I don’t want more work for our volunteers.',
      view:['Extra duties could put pressure on helpers.', 'The helpers refuse to serve lunch.'],
      ask:'How long did pupils wait for lunch this week?',
      source:[
        ['Queue monitors','We timed 40 pupils this week. Most waited over ten minutes.'],
        ['Canteen manager','I would guess five minutes. We didn’t time it.']
      ],
      reason:['It measures several waits instead of guessing.', 'The manager has a senior job at the canteen.'],
      insight:'A manager may know the canteen well, but the monitors actually timed waits. They did not time every pupil.',
      reply:[
        'Long waits were common. Try two counters on one shift and check workloads.',
        'Two counters on the same shift will end all queues for good.',
        'Open another counter and give every helper an extra shift.'
      ]
    }
  ]
};

function shuffled(items,rng) {
  const results=[...items];
  for(let n=results.length-1;n>0;n--) {
    const j=Math.floor(rng()*(n+1));
    [results[n],results[j]]=[results[j],results[n]];
  }
  return results;
}

export function makeCaseRound(year,rng=Math.random) {
  if(year!==5) throw new RangeError('Build a case is for Year 5.');
  const groups=Object.fromEntries(Object.entries(examples).map(([k,v])=>[k,shuffled(v,rng)]));
  function card(kind,practice=false) {
    const item=groups[kind][practice?1:0];
    const {title,plan,quote,ask,view,source,reason,reply,insight}=item;
    const key={view:view[0],source:source[0][0],reason:reason[0],reply:reply[0]};
    const options={view:shuffled(view,rng),source:shuffled(source.map(s=>s[0]),rng),
      reason:shuffled(reason,rng),reply:shuffled(reply,rng)};
    return {title,plan,quote,ask,year,practice,kind,key,options,insight,
      records:Object.fromEntries(source),promise:reply[1]};
  }
  return [card('place',true),...shuffled(Object.keys(groups).map(kind=>card(kind)),rng)];
}

// Review a complete draft rather than grading a child's own opinion.
// Keep valid parts in place and point to just the first unsupported choice.
export function checkCase(q,draft) {
  const parts=['view','source','reason','reply'];
  const missing=parts.find(k=>!q.options[k].includes(draft?.[k]));
  if(missing) return {complete:false,correct:false,field:missing};
  const field=parts.find(k=>draft[k]!==q.key[k]);
  if(!field) return {complete:true,correct:true};
  const clues={
    view:'Read the other person’s words again. Keep the concern without adding a stronger claim.',
    source:q.insight,
    reason:q.insight+' Choose the reason that makes this record useful here.',
    reply:draft.reply===q.promise?'That promises more than the evidence shows. Suggest a step to try.':
      'That misses the concern. Back the plan while making room for the other view.'
  };
  return {complete:true,correct:false,field,clue:clues[field]};
}
