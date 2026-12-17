// Original fictional maps and model datasets, not navigation tools or climate records.
// NSW teaching links and limitations are recorded in docs/GEOGRAPHY.md.
const map = (title, cards, questions) => ({ title, cards, questions });
const maps = [
  map('Pelican Bay', ['sea','sea','cliff','beach','river','farm','lake','forest','hill'], [
    ['Find the beach where land meets the sea.', 3, 'The sand symbol is the beach. The sea is just north of it.'],
    ['Which square shows flowing fresh water inland?', 4, 'The wavy blue line shows a river. A lake holds water in one place.'],
    ['Find the forest south of the river.', 7, 'Look below B2 for the tree symbol in C2. The top of this map is north.'],
    ['Find the high, steep edge next to the sea.', 2, 'The cliff is next to the sea on the top row. It is steeper than the hill.']
  ]),
  map('Wattle Creek', ['town','farm','forest','lake','beach','river','hill','cliff','sea'], [
    ['Find the inland body of still water.', 3, 'The oval of water is the lake. Look at the legend to tell it apart from the river.'],
    ['Which square shows a place mainly built for people to live?', 0, 'The houses mark the town. The hill and the cliff are natural features.'],
    ['Find the sea south of the river.', 8, 'The sea is one square below the river, at C3.'],
    ['Find the farm between the town and forest.', 1, 'The striped fields mark the farm in A2. Farms are places people change to grow food.']
  ]),
];

export const mapLegend = Object.freeze({
  sea:['≈','Sea','waves'], cliff:['◢','Cliff','steep triangle'], beach:['⁙','Beach','sand dots'],
  river:['∿','River','wavy line'], farm:['▥','Farm','stripes'], lake:['⬭','Lake','oval'],
  forest:['♠','Forest','tree'], hill:['∩','Hill','arch'], town:['⌂','Town','house']
});

const climate = (title, a, b, prompt, choices, answer, why) => ({kind:'climate', title, a, b, prompt, choices, answer, why});
const season = ['Summer','Autumn','Winter','Spring'];
const chartCases = [
  climate('Summer monsoon', ['North coast',190,95,20,60], ['Inland plain',40,35,20,30],
    'Which place has the wetter summer?', ['North coast','Inland plain','Same at both'], 0, 'Summer rainfall is 190 mm at the north coast and 40 mm inland. Compare the same season.'),
  climate('Creek water', ['Rocky coast',35,55,125,65], ['Dry inland',20,30,35,25],
    'Which season is wettest on the rocky coast?', season, 2, 'The rocky coast’s tallest bar is winter: 125 mm.'),
  climate('Comparing two slopes', ['Sea-facing slope',130,110,95,115], ['Inland slope',45,40,35,40],
    'What pattern holds in all four seasons?', ['The inland slope is wetter','It rains equally','The sea-facing slope is wetter'], 2, 'The sea-facing bar is taller in every season in this model.'),
  climate('A winter match', ['Headland',145,90,50,85], ['Tableland',75,65,50,55],
    'In which season do both places receive the same rainfall?', season, 2, 'Both winter bars are 50 mm. The bars for the other seasons have different heights.'),
  climate('A spring field trip', ['Green valley',70,85,100,125], ['Coastal flats',155,105,80,65],
    'Which place is drier in spring?', ['Green valley','Coastal flats','Same at both'], 1, 'The spring bars are 125 mm in the valley and 65 mm on the coastal flats.'),
  climate('Wet and dry seasons', ['Tropical coast',200,110,15,45], ['Southern bay',55,70,115,80],
    'When does the tropical coast have its lowest rainfall?', season, 2, 'The winter bar is shortest at 15 mm. Tropical places can have a dry season.'),
  climate('Two different peaks', ['Northern plain',165,60,20,40], ['Southern hills',35,65,135,80],
    'Which statement is supported by both patterns?', ['Both peak in winter','Both peak in summer','They peak in different seasons'], 2, 'The northern plain peaks in summer; the southern hills peak in winter.'),
  climate('From dry to wet', ['Western ridge',40,70,100,135], ['Eastern valley',65,90,80,85],
    'Which place gets wetter from summer to winter to spring?', ['Western ridge','Eastern valley','Neither place'], 0, 'The western ridge rises from 40 mm in summer to 100 mm in winter and 135 mm in spring.'),
];

const repair = (title, scene, prompt, budget, choices, answer, why) => ({kind:'repair', title, scene, prompt, budget, choices, answer, why});
const repairCases = [
  repair('Creek bank rescue','Mud washes from a bare bank and visitors trample new seedlings.','Slow erosion and keep feet off the seedlings.',5,
    [['Plant local reeds',3],['Mark a track away from seedlings',2],['Add a bench',2],['Clear the rest of the bank',1]],[0,1],'Roots help hold the bank together, and a marked track keeps visitors away from the young plants.'),
  repair('A dune needs breathing room','People cross the dune to reach the beach. There are gaps where dune plants used to grow.','Keep beach access and help the dune hold its sand.',6,
    [['Add lights to the car park',2],['Provide a raised crossing',4],['Remove all sand fences',1],['Restore native dune grasses',2]],[1,3],'A raised crossing keeps people above the fragile dune. Grass roots help trap and hold sand.'),
  repair('Shady playground','Part of the playground gets very hot. After rain, water runs off the paved path.','Add lasting shade and help rain soak into the ground.',6,
    [['Pave the grass',2],['Plant native shade trees',4],['Paint the fence',2],['Add a planted rain garden',2]],[1,3],'Trees grow shade over time. A rain garden can hold run-off so some of it soaks into the soil.'),
  repair('Wetland friends','A shallow wetland is a refuge for birds. Dogs sometimes run into the reeds, and rubbish collects by the path.','Protect the nesting edge and reduce rubbish.',5,
    [['Move a path marker',1],['Fence off the nesting edge',3],['Add a bin near the entrance',2],['Clear the reeds',2]],[1,2],'A protected edge gives nesting birds space, and a bin at the entry helps visitors carry rubbish out.'),
  repair('Paddock after rain','Water cuts grooves in exposed soil. Along the edge, livestock enter the creek.','Keep soil covered and keep livestock out of the creek.',5,
    [['Plant ground cover',2],['Add streamside fencing',3],['Widen the bare track',2],['Put up a farm name sign',1]],[0,1],'Ground cover slows run-off. A fence keeps heavy hooves away from the creek bank.'),
  repair('Town path to the park','A bus stop has no shade. The footpath sends dirty stormwater straight into a drain.','Give waiting people shade now and filter stormwater.',6,
    [['Place a shade shelter',4],['Add a planted filter strip',2],['Add a new bus timetable',1],['Seal the grass verge',2]],[0,1],'The shelter gives immediate shade. A planted strip can trap sediment before water reaches the drain.'),
  repair('Bush track repair','People take a shortcut across recovering ground and weeds are spreading along its edge.','Protect the recovery area and slow the spread of weeds.',5,
    [['Widen the shortcut',2],['Close and mark the shortcut',2],['Install a picnic table',2],['Remove invasive weeds carefully',3]],[1,3],'Closing the shortcut gives plants time to recover. Weed removal reduces competition with native plants.'),
  repair('Birds on the shore','People walk close to beach nests. On busy days food scraps draw animals to the nests.','Give nesting birds space and remove the food scraps.',5,
    [['Mark a safe path away from nests',3],['Place a shelter beside nests',3],['Set out open food trays',1],['Add covered bins at the exit',2]],[0,3],'A marked path creates space around the nests, while covered bins help keep scraps away.'),
];

const caseFile = (title, scene, choices, answer, clues, evidence, why) => ({kind:'case', title, scene, choices, answer, clues, evidence, why});
const caseFiles = [
  caseFile('Reef lookout','A protected reef wants to keep guided visits while preventing anchor damage.',
    ['Require boats to use fixed moorings','Allow anchoring anywhere','Close the site permanently'],0,
    ['Scars cluster at popular anchoring sites.','Guide bookings peak on Fridays.','Visitors can see two kinds of fish near the jetty.'],0,'Mooring boats instead of anchoring keeps visits possible and protects the seabed at the damage sites.'),
  caseFile('Two paths, one habitat','A coastal reserve needs a new viewing route. Keep it open year-round without splitting the nesting area.',
    ['Cross the nesting zone with a new path','Use the existing path around the nesting zone','Close both routes year-round'],1,
    ['There are more parking spaces on rainy days.','The existing path skirts all mapped nesting clusters.','The visitor leaflet needs an update.'],1,'The route around the zone gives visitors access without dividing the nesting area.'),
  caseFile('A river crossing borders','Two councils share a river. The downstream council wants to improve water quality after storms.',
    ['Clean litter only at the river mouth','Work with the upstream council on erosion controls','Move the downstream testing station'],1,
    ['The river mouth has a picnic area.','Sampling is done on Tuesdays.','Muddy water first appears below bare upstream slopes after rain.'],2,'Controlling erosion at the source makes more sense than moving the test point or cleaning up only at the end.'),
  caseFile('Mountain trail in wet weather','A protected mountain park needs a plan that preserves most access while preventing damage on the steepest trail.',
    ['Open all trails regardless of weather','Close the entire park permanently','Temporarily close the steep trail after heavy rain'],2,
    ['Soil loss spikes on the steep trail after downpours.','The park offers two other walking routes.','The car park is usually half full.'],0,'A targeted closure addresses the observed risk without closing the rest of the park.'),
  caseFile('Saving a stopping point','Migrating birds visit wetlands in two countries. Choose a plan that protects the whole journey.',
    ['Protect feeding sites in both countries','Protect only the final destination','Increase shoreline lighting at both sites'],0,
    ['One wetland has a new sign.','Tag records show the same birds resting and feeding at both sites.','Most visitor photos are taken at dawn.'],1,'Migrating birds rely on a network of places. Joint action protects their stopovers as well as their destination.'),
  caseFile('The town and its forest','A town depends on tourism income. A forest path now has wider bare edges as walkers pass each other.',
    ['Close every track forever','Add passing spots on already-hardened ground','Build a wide path through undisturbed forest'],1,
    ['The town office opens at nine.','A cafe sells local produce.','Ground surveys place most vegetation loss at narrow passing points.'],2,'Passing places on already-hardened ground address the mapped damage without expanding into intact forest.'),
  caseFile('Farms and flood risk','A river region wants to slow floodwater while keeping existing farms away from the most flood-prone land.',
    ['Restore low floodplain wetlands','Fill the wetlands for more buildings','Deepen only the roadside drains'],0,
    ['Maps show the lowest wetlands receive overflow before the farm buildings.','The farms grow several kinds of crops.','Some buildings have metal roofs.'],0,'Restoring low wetlands gives floodwater more room to spread and slow away from farm buildings.'),
  caseFile('Viewpoint visitors','A World Heritage reserve wants to protect rare plants while visitors still see the valley.',
    ['Ask visitors to step anywhere','Close all public access','Direct visitors to a fenced lookout on already-disturbed ground'],2,
    ['Most day trips start before lunch.','Plant surveys show rare plants around informal lookouts but none at the disturbed lookout.','Some visitors stay two nights.'],1,'A fenced lookout keeps the view accessible while directing feet away from the mapped sensitive plants.'),
];

export const geographyLevels = Object.freeze({
  3:{title:'Landform Lookout', stage:2, outcome:'HS2-GEO-01', description:'Read map legends and spot land and water features.',
    cards:maps.flatMap(({title,cards,questions})=>questions.map(([prompt,answer,why])=>({kind:'map',title,cards,prompt,answer,why})))},
  4:{title:'Climate Detective', stage:2, outcome:'HS2-GEO-01', description:'Compare seasonal rainfall in two Australian environments.', cards:chartCases},
  5:{title:'Habitat Rescue', stage:3, outcome:'HS3-GEO-01', description:'Spend your work tokens on a two-action plan that cares for a place.', cards:repairCases},
  6:{title:'Conservation Council', stage:3, outcome:'HS3-GEO-01', description:'Choose a plan and pin the evidence that supports it.', cards:caseFiles}
});

export function checkGeography(q, selected) {
  if (q.kind === 'repair') return selected.length === q.answer.length && q.answer.every(i=>selected.includes(i));
  if (q.kind === 'case') return selected.length === 2 && selected[0] === q.answer && selected[1] === q.evidence;
  return selected.length === 1 && selected[0] === q.answer;
}

export function geographyRound(year, rng=Math.random) {
  const result = [...geographyLevels[year].cards];
  for (let i=result.length-1; i>0; i--) {
    const j = Math.floor(rng()*(i+1));
    [result[i],result[j]] = [result[j],result[i]];
  }
  return result.slice(0,5);
}
