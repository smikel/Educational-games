// Year 6 mini-publication. Only the editing example has an answer key.
// The pupil's own words, their choice of picture and their review are not graded.
export const pageBriefs=[
  {
    id:'story',name:'Story',aim:'Write a garden mystery for a younger reader. Something moved by the gate at dusk.',
    example:'Bunny wrote “I heard something.” Which edit names a sound and its location?',
    answer:'A scratch came from the garden gate.',other:'I heard something when it grew dark.',
    why:'“Scratch” names the sound. The gate tells us where to listen.',
    pictures:[
      ['Feather','A single golden feather lies beside a garden gate under the moon.'],
      ['Paw prints','A trail of paw prints crosses the path beside a garden gate under the moon.']
    ],
    notes:['What clue will start the mystery?', 'What will the clue lead to?'],
    prompts:['Set the scene. Drop a clue.', 'Reveal what happened.'],
    tip:'Try a vivid verb instead of “went”. Choose a tense and keep it steady.',
    review:'Does your ending pick up a clue? Does the caption add to the mystery?',
    ask:'Ask a reader: when did you start to suspect what had happened?'
  },
  {
    id:'report',name:'Report',aim:'Tell the garden club how the butterfly count changed. These are invented observations.',
    example:'The club saw 3 butterflies on Monday and 6 on Friday. Which line sticks to the count?',
    answer:'We saw twice as many butterflies on Friday as on Monday.',other:'The number of butterflies doubled every day.',
    why:'The club counted on two days. We do not know what happened in between.',
    pictures:[
      ['Butterflies','An invented count showing three butterflies on Monday and six on Friday. Each symbol stands for one butterfly.'],
      ['Bar chart','A bar chart of invented counts comparing three butterflies on Monday with six on Friday.']
    ],
    notes:['Which two counts will you compare?', 'What can the counts tell us?'],
    prompts:['Introduce the observations.', 'Explain the change and a limit.'],
    tip:'Name the days and quantities. Use “although” to separate what you know from what you cannot tell.',
    review:'Do your figures agree with the picture? Have you avoided guessing a cause?',
    ask:'Ask a reader: what can these two counts tell you, and what is still unknown?'
  },
  {
    id:'proposal',name:'Proposal',aim:'Ask the school council to try a garden reading seat. Walkers need a clear path.',
    example:'Bunny wrote “We need a seat.” Which edit also answers the walkers’ concern?',
    answer:'Put the seat off the path so walkers can pass.',other:'Buy a seat now so readers can sit outside.',
    why:'A reason for a seat is useful, but the council also needs to know how walkers will get past.',
    pictures:[
      ['By the tree','A plan shows a bench beside the tree on the left, away from the central path.'],
      ['By the flowers','A plan shows a bench near the flowers on the right, away from the central path.']
    ],
    notes:['Where would the seat go and why?', 'How will walkers get past?'],
    prompts:['Propose a spot and give a reason.', 'Answer the concern. Request a trial.'],
    tip:'Explain the benefit with “because”. Try “could” or “might” for a result you cannot promise.',
    review:'Can the council link your request to the picture? Have you answered the walkers’ concern?',
    ask:'Ask a reader: what is your strongest reason? What would they still like to know?'
  }
];

export const pageLimits={idea:96,ending:96,title:72,caption:140,first:550,second:550};

export function newPage(brief) {
  return {brief,modelDone:false,review:[false,false],earned:false,original:null,
    text:{picture:0,idea:'',ending:'',title:'',caption:'',first:'',second:''}};
}

function filled(text,key) {
  return typeof text[key]==='string' && text[key].trim().length>0 && text[key].length<=pageLimits[key];
}

export function ready(page,step) {
  const {text,modelDone,review}=page;
  if(!modelDone || ![0,1].includes(text.picture) || !filled(text,'idea') || !filled(text,'ending')) return false;
  if(step==='plan') return true;
  if(!['title','caption','first','second'].every(key=>filled(text,key))) return false;
  return step==='write' || (step==='edit' && page.original!==null && review[0] && review[1]);
}

export function changePage(page,key,value) {
  if(key==='picture' ? ![0,1].includes(value) :
    (!Object.hasOwn(pageLimits,key) || typeof value!=='string' || value.length>pageLimits[key])) return false;
  if(page.text[key]!==value) {
    page.text[key]=value;
    page.review=[false,false];
  }
  return true;
}

export function reviewPage(page) {
  if(!ready(page,'write')) return false;
  if(!page.original) page.original=Object.freeze({...page.text});
  return true;
}

export function revised(page) {
  return Boolean(page.original && ['title','picture','caption','first','second'].some(k=>page.original[k]!==page.text[k]));
}

// Export only the reviewed words and an accessible description of the artwork.
// Exclude notes, first-draft history, feedback and any reward state.
export function pageWords(page) {
  if(!ready(page,'edit')) return null;
  const {title,picture,caption,first,second}=page.text;
  return [title,'[Picture: '+page.brief.pictures[picture][1]+']',caption,first,second]
    .map(s=>s.trim()).join('\n\n')+'\n';
}
