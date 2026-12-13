// Each fictional mini-publication has three pages, each with three entries.
// A mission names a page and entry, then (in Year 6) a source edition.
// Index entries, page numbers and displayed facts all come from the same copy.
const books = {
  3:[
    {
      title:'Lantern fair',
      pages:[
        ['Games',['Beanbags','Red tent'],['Duck pond','Garden'],['Hoops','Blue tent']],
        ['Show times',['Magic','11 am'],['Puppets','1 pm'],['Singing','2 pm']],
        ['Prizes',['First prize','Kite'],['Second prize','Book'],['Third prize','Puzzle']]
      ],
      tasks:[['Where can you play hoops?',0,2],['What time is the puppet show?',1,1],['What is the first prize?',2,0]]
    },
    {
      title:'Camp handbook',
      pages:[
        ['Meals',['Breakfast','7 am'],['Lunch','Noon'],['Dinner','6 pm']],
        ['Cabins',['Koalas','Cabin 8'],['Wombats','Cabin 5'],['Possums','Cabin 3']],
        ['Pack a bag',['Beach','Towel'],['Walk','Hat'],['Art','Smock']]
      ],
      tasks:[['Which cabin is for Wombats?',1,1],['What should you pack for art?',2,2],['When is breakfast?',0,0]]
    },
    {
      title:'Pet parade',
      pages:[
        ['Animal names',['Rabbit','Bean'],['Dog','Mo'],['Lizard','Sunny']],
        ['Parade jobs',['Flags','Jo'],['Music','Kit'],['Photos','Rowan']],
        ['Route',['Start','Sports oval'],['Drink stop','Fountain'],['Finish','Town hall']]
      ],
      tasks:[['Where does the parade start?',2,0],['What is the lizard called?',0,2],['Who is in charge of music?',1,1]]
    },
    {
      title:'Garden guide',
      pages:[
        ['Plant beds',['Peas','Bed 3'],['Corn','Bed 5'],['Beans','Bed 1']],
        ['Garden club',['Seed swap','Monday'],['Planting','Tuesday'],['Harvest','Friday']],
        ['Tool shed',['Gloves','Top shelf'],['Pots','Middle shelf'],['Buckets','Floor']]
      ],
      tasks:[['Which day is the seed swap?',1,0],['Where are the beans growing?',0,2],['Where are the spare pots kept?',2,1]]
    }
  ],
  4:[
    // Headlines and teasers introduce the same pages as the menu and icons.
    // Icons always have visible text and never supply the sole clue.
    {
      title:'Star club',
      features:[
        ['calendar','Club nights are back','See which day each activity runs.'],
        ['map','Find your way after dark','Check where your group meets.'],
        ['bag','Get ready for star club','Equipment for each activity.']
      ],
      pages:[
        ['Dates to circle',['Moon walk','Tuesday'],['Sky sketch','Friday'],['Planet tour','Sunday']],
        ['Meeting places',['Moon walk','North gate'],['Sky sketch','Art hut'],['Planet tour','Dome']],
        ['Packing list',['Moon walk','Torch'],['Sky sketch','Pencils'],['Planet tour','Notebook']]
      ],
      tasks:[['What should you pack for the planet tour?',2,2],['On which day is the moon walk?',0,0],['Where does the sky sketch group meet?',1,1]]
    },
    {
      title:'River festival',
      features:[
        ['bag','Festival kit explained','A packing tip for each event.'],
        ['calendar','The festival runs all day','Check the starting times.'],
        ['map','Follow the river trail','Find the venue for your event.']
      ],
      pages:[
        ['What to bring',['Boat models','Glue'],['Frog watch','Torch'],['Drum circle','Drumsticks']],
        ['Event times',['Boat models','10 am'],['Frog watch','7 pm'],['Drum circle','3 pm']],
        ['Venues',['Boat models','Shed 4'],['Frog watch','Jetty'],['Drum circle','Picnic lawn']]
      ],
      tasks:[['When does the drum circle start?',1,2],['Where is the boat model workshop?',2,0],['What do you need for frog watch?',0,1]]
    },
    {
      title:'Creative week',
      features:[
        ['map','Classes spread across campus','Find your room before you set off.'],
        ['bag','Raid the craft cupboard','See what to bring for each class.'],
        ['calendar','Plan your creative week','A day for each craft.']
      ],
      pages:[
        ['Room guide',['Weaving','Studio B'],['Pottery','Room 6'],['Collage','Hall']],
        ['Materials',['Weaving','Wool'],['Pottery','Apron'],['Collage','Magazines']],
        ['Workshop days',['Weaving','Wednesday'],['Pottery','Monday'],['Collage','Thursday']]
      ],
      tasks:[['Which room is used for the pottery class?',0,1],['What do you need for a collage?',1,2],['Which day is weaving?',2,0]]
    },
    {
      title:'Bike week',
      features:[
        ['calendar','An early start for riders','When to arrive for each session.'],
        ['bag','Check your backpack','Extra gear for each event.'],
        ['map','Three places to meet','See where each ride begins.']
      ],
      pages:[
        ['Start times',['Hill ride','8 am'],['Park loop','9 am'],['Lake race','10 am']],
        ['Things to pack',['Hill ride','Jumper'],['Park loop','Picnic'],['Lake race','Race number']],
        ['Starting points',['Hill ride','Oval'],['Park loop','Bridge'],['Lake race','Café']]
      ],
      tasks:[['Where does the park loop begin?',2,1],['What extra gear is needed for the hill ride?',1,0],['When does the lake race start?',0,2]]
    }
  ],
  5:[
    // First find the printed entry. An update is only opened afterwards.
    // Some updates matter to a different group, so keep as well as revise.
    {
      title:'Creek camp plan',
      previews:['Meet your instructor before collecting a paddle.','Pick up binoculars at your survey point.','Find your coach before trying the climbing ropes.'],
      pages:[
        ['Canoeing',['Otters','Jetty'],['Geckos','Ramp'],['Herons','Creek bend']],
        ['Bird survey',['Otters','Orchard'],['Geckos','Water tank'],['Herons','Lookout']],
        ['Rope course',['Otters','Oval'],['Geckos','Tall gums'],['Herons','Climbing wall']]
      ],
      tasks:[
        ['Where do Geckos meet for the bird survey?',1,1,'Bird survey: Herons now meet at the orchard. Other meeting points stay the same.','Water tank','Orchard','Lookout'],
        ['Where do Otters meet for canoeing?',0,0,'Canoeing: the jetty is closed. Anyone due there should go to the ramp instead.','Ramp','Jetty','Creek bend'],
        ['Where do Herons meet for the rope course?',2,2,'Rope course groups move to the oval, except the group at the climbing wall.','Climbing wall','Tall gums','Oval']
      ]
    },
    {
      title:'Library timetable',
      previews:['Bring a book and exchange it for another.','Design a maze for a little robot.','Share a favourite poem with the group.'],
      pages:[
        ['Book swaps',['Tuesday','9 am'],['Thursday','3 pm'],['Saturday','11 am']],
        ['Coding club',['Tuesday','4 pm'],['Thursday','5 pm'],['Saturday','2 pm']],
        ['Poetry corner',['Tuesday','1 pm'],['Thursday','4 pm'],['Saturday','10 am']]
      ],
      tasks:[
        ['When is the Saturday book swap?',0,2,'Book swaps: Saturday and Thursday now both start at the printed Thursday time of 3 pm.','3 pm','9 am','11 am'],
        ['When does poetry corner start on Tuesday?',2,0,'Poetry corner: Thursday’s session starts at 5 pm now. The other two sessions are unchanged.','1 pm','4 pm','5 pm'],
        ['What time does coding club start on Thursday?',1,1,'Coding club: all weekday sessions now start at 4 pm. Keep the Saturday time.','4 pm','5 pm','2 pm']
      ]
    },
    {
      title:'Market order sheet',
      previews:['The baker will deliver one bag for each stall.','The orchard van is bringing trays of apples.','Bouquets are wrapped in brown paper.'],
      pages:[
        ['Baked goods',['Hill stall','18 rolls'],['Lake stall','24 rolls'],['Beach stall','30 rolls']],
        ['Fresh fruit',['Hill stall','12 apples'],['Lake stall','18 apples'],['Beach stall','15 apples']],
        ['Fresh flowers',['Hill stall','9 bunches'],['Lake stall','6 bunches'],['Beach stall','12 bunches']]
      ],
      tasks:[
        ['How many flower bunches go to the hill stall?',2,0,'Flowers: the hill and lake stalls have swapped orders. The old lake order was 6 bunches.','6 bunches','9 bunches','12 bunches'],
        ['How many apples go to the beach stall?',1,2,'Fruit: only the hill order has changed. It now matches the lake order of 18 apples.','15 apples','18 apples','12 apples'],
        ['How many rolls go to the lake stall?',0,1,'Bread: all orders except the beach stall are reduced to 18 rolls.','18 rolls','24 rolls','30 rolls']
      ]
    },
    {
      title:'Show rehearsal list',
      previews:['Try each colour before the actors arrive.','The sound crew will play a weather recording.','Each actor needs an object to carry.'],
      pages:[
        ['Lighting tests',['Act 1','Blue'],['Act 2','Green'],['Act 3','Gold']],
        ['Sound effects',['Act 1','Thunder'],['Act 2','Wind'],['Act 3','Rain']],
        ['Stage props',['Act 1','Lantern'],['Act 2','Rope'],['Act 3','Flag']]
      ],
      tasks:[
        ['Which sound effect opens Act 3?',1,2,'Sound: replace thunder with wind in Act 1. Keep the other sounds as printed.','Rain','Thunder','Wind'],
        ['Which prop will the actors use for Act 2?',2,1,'Props: the rope has gone missing. Use the lantern in its place.','Lantern','Rope','Flag'],
        ['What colour is the lighting for Act 1?',0,0,'Lights: turn all lights gold except those already marked blue.','Blue','Green','Gold']
      ]
    }
  ],
  6:[
    // Values follow source order. Different editions deliberately disagree.
    // Local terms have fictional meanings specific to each publication.
    {
      title:'Beach patrol',
      sources:['Cove club · 2023','Cove club · 2026','Bay club · 2026'],
      pages:[
        ['Arrival',['Start time','8 am','9 am','10 am'],['Meeting point','Flagpole','Boat shed','Pier'],['Welcome pack','Badge','Map','Cap']],
        ['Patrol teams',['Shells','North beach','Main beach','Jetty'],['Turtles','Dunes','Jetty','Main beach'],['Waves','Pier','South beach','Dunes']],
        ['Glossary',['Blue key','Radio hut','Locker room','Surf shed'],['Sand bell','Start signal','Lunch break','End signal'],['White tag','Spotter','Team leader','Rookie']]
      ],
      tasks:[
        ['For a history display, find the meeting point in the Cove club’s 2023 guide.',0,1,0],
        ['For the Bay club’s 2026 roster, where is the Turtles patrol?',1,1,2],
        ['In the Cove club’s 2026 guide, what does “sand bell” mean?',2,1,1]
      ]
    },
    {
      title:'Night hike',
      sources:['Peak school · 2026','Peak school · 2022','Hill school · 2026'],
      pages:[
        ['Trail stops',['First rest','Gum tree','Lookout','Gate'],['Supper','Old mill','Creek','Ridge'],['Finish','Hall','Oval','Shelter']],
        ['Navigation kit',['Map colour','Orange','Yellow','Red'],['Lamp mark','Circle','Star','Moon'],['Trail arrows','Purple','Blue','Green']],
        ['Glossary',['Base','Shelter','Meeting tent','Bus stop'],['Glow','Marker lamp','Reflective vest','Head torch'],['Tail','Map keeper','Last walker','Timekeeper']]
      ],
      tasks:[
        ['Plan supper: where does the Hill school’s 2026 guide say to eat?',0,1,2],
        ['Check the map colour on the Peak school’s 2026 kit list.',1,0,0],
        ['For the old club journal, what did “tail” mean to Peak school in 2022?',2,2,1]
      ]
    },
    {
      title:'Puppet festival',
      sources:['Star theatre · 2025','Moon theatre · 2025','Star theatre · 2021'],
      pages:[
        ['Programme',['Opening act','Parade','Juggling','Music'],['Interval','2 pm','3 pm','1 pm'],['Finale','Shadow play','Lanterns','Circus']],
        ['Backstage',['String puppets','Box 5','Box 8','Box 6'],['Hand puppets','Box 3','Box 2','Box 7'],['Shadow puppets','Box 1','Box 4','Box 3']],
        ['Glossary',['Gold pass','Guest ticket','Staff pass','Artist badge'],['Moon tag','Costume code','Scene number','Sound cue'],['Spark','Bell','Torch','Spotlight']]
      ],
      tasks:[
        ['For a programme note, find the opening act at Star theatre in 2025.',0,0,0],
        ['Recreate the 2021 Star theatre show. Which box held the shadow puppets?',1,2,2],
        ['In Moon theatre’s 2025 guide, what does “gold pass” mean?',2,0,1]
      ]
    },
    {
      title:'Rocket challenge',
      sources:['Orbit crew · 2024','Comet crew · 2026','Orbit crew · 2026'],
      pages:[
        ['Launch day',['Check-in','8 am','10 am','9 am'],['Test flight','Noon','2 pm','11 am'],['Awards','Hall','Marquee','Oval']],
        ['Scoring',['Distance','5 points','8 points','6 points'],['Design','4 points','3 points','5 points'],['Teamwork','2 points','6 points','4 points']],
        ['Glossary',['Blue zone','Practice pad','Viewing area','Launch pad'],['Dust off','Pack up','Test run','Briefing'],['Flight log','Score sheet','Crew list','Plan book']]
      ],
      tasks:[
        ['For the 2026 Orbit crew invitation, where are awards presented?',0,2,2],
        ['Check the 2026 Comet crew’s scoring. How much is design worth?',1,1,1],
        ['For an archive label, what did Orbit crew call a “flight log” in 2024?',2,2,0]
      ]
    }
  ]
};

const modes = {
  3:['contents','index','links'],
  4:['menu','headlines','pictures'],
  5:['plan','plan','plan'],
  6:['results','results','results']
};
const tools = {
  3:[
    'The contents list showed where each topic started.',
    'The index put key words in A to Z order with page numbers.',
    'A link opened a new page without a page number.'
  ],
  4:[
    'A menu dropped down to show places I could visit.',
    'A headline and a short summary helped me choose a story.',
    'A picture beside a label helped me spot the right link.'
  ],
  6:[
    'The contents paired chapter titles with page numbers.',
    'Subheadings split the chapter into items I could scan.',
    'The glossary explained local terms in alphabetical order.'
  ]
};

function mix(values,rng) {
  const list = [...values];
  for (let i=list.length-1;i>0;i--) {
    const j = Math.floor(rng()*(i+1));
    [list[i],list[j]] = [list[j],list[i]];
  }
  return list;
}

function mission(year,book,kind,practice,rng) {
  const [question,page,row,extra,key,other,third] = book.tasks[kind];
  const sources = book.sources || [book.title];
  const source = year===6?extra:0;
  const pages = book.pages.map(([title,...lines],i)=>{
    const [icon,headline,summary] = book.features?.[i] || [];
    const entries = lines.map(([label,...values])=>({label,values}));
    return {title,number:4*(i+1),entries,icon,headline,summary:summary || book.previews?.[i]};
  });
  const goal = {source,page,row};
  const label = pages[page].entries[row].label;
  const check = year===5?{
    notice:extra,prompt:'After this update, which detail should you keep?',
    options:mix([key,other,third],rng),key,
    note:'The printed entry was '+pages[page].entries[row].values[0]+'. After checking the update: '+key+'.'
  }:{
    prompt:year===6?[
      'Which feature showed the page number for “'+pages[page].title+'”?',
      'What helped you spot “'+label+'” inside this chapter?',
      'Which feature gave you the meaning of “'+label+'”?'
    ][kind]:'How did the first screen help you find this page?',
    options:mix(tools[year],rng),key:tools[year][kind],note:tools[year][kind]
  };
  const index = pages.flatMap((p,i)=>p.entries.map(entry=>({label:entry.label,page:i})))
    .sort((a,b)=>a.label.localeCompare(b.label,'en-AU'));
  return {
    year,kind,practice,title:book.title,mode:modes[year][kind],question,goal,pages,index,
    sources,sourceOrder:mix(sources.map((_,i)=>i),rng),check
  };
}

export function infoQuestRound(year,rng=Math.random) {
  if (!Number.isInteger(year) || !Object.hasOwn(books,year)) throw new RangeError('Choose Year 3 to 6.');
  const [intro,...rest] = mix(books[year],rng);
  const checks = rest.map((book,i)=>mission(year,book,i,false,rng));
  return [mission(year,intro,0,true,rng),...mix(checks,rng)];
}

// Looking around is free. Evaluate only a deliberate submission of a
// specific, complete bookmark. Identical-looking rows in old editions count
// as different sources, even when their answer text happens to match.
export function readBookmark(task,mark) {
  if (!mark || !['source','page','row'].every(k=>Number.isInteger(mark[k]) && mark[k]>=0)) return null;
  const {source,page,row} = mark;
  const line = task.pages[page]?.entries[row];
  if (!task.sources[source] || !line?.values[source]) return null;
  return {publication:task.sources[source],heading:task.pages[page].title,label:line.label,value:line.values[source]};
}

export function directoryClue(task) {
  const p = task.pages[task.goal.page];
  return task.mode==='index'?p.entries[task.goal.row].label:task.mode==='headlines'?p.headline:p.title;
}

export function checkBookmark(task,mark) {
  if (!readBookmark(task,mark)) return {correct:false,miss:'empty',note:'Choose a page and tap one detail to bookmark it.'};
  const {goal} = task;
  if (mark.source!==goal.source) return {correct:false,miss:'source',note:'Go back to results. Match both the publisher and the year, not just the newest date.'};
  if (mark.page!==goal.page) return {correct:false,miss:'page',note:'Try another section. Look for “'+directoryClue(task)+'”.'};
  if (mark.row!==goal.row) return {correct:false,miss:'row',note:'This page is right. Look for “'+task.pages[goal.page].entries[goal.row].label+'”.'};
  return {correct:true};
}
