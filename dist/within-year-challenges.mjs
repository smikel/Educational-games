import { availableYears, gameYear } from './year-level.mjs';

const pick = (r,list) => list[Math.floor(r()*list.length)];
const sample = (r,min,max) => min + Math.floor(r()*(max-min+1));
const item = (prompt, answer, wrong) => ({prompt,answer:String(answer),choices:[...new Set([answer,...wrong].map(String))]});
const numeric = (prompt, answer, step=1) => item(prompt,answer,[answer-step,answer+step,answer+step*2]);
const pair = (scene, first, second) => ({scene,steps:[first,second]});
const why = (right,...wrong) => item('Which reason supports your answer?',right,wrong);
const english = (scene,prompt,correct,wrong,reason,distractors) => pair(scene,item(prompt,correct,wrong),why(reason,...distractors));
const names=['Jo','Mia','Noah','Ari'];
const subjects={
  maths:['Work backwards, then verify the missing value in a second equation.',(y,r)=>{
    const n=sample(r,y===3?16:36,y===3?64:136), a=sample(r,9,28), b=sample(r,5,14);
    return pair(`${pick(r,names)} starts with an unknown number, adds ${a} and then takes away ${b}. The result is ${n+a-b}.`,
      numeric('What was the starting number?',n),numeric(`From that starting number, what is left after taking away ${b} first?`,n-b));
  }],
  match:['Work out two clues that share a total and check the difference.',(y,r)=>{
    const a=sample(r,13,31), b=sample(r,6,13), c=sample(r,4,9);
    return pair(`Two puzzle cards must match. The first is ${a} + ${b}. The second starts at ${a-c}.`,
      numeric('What total must both cards show?',a+b),numeric(`What must you add to ${a-c} to make the second card match?`,b+c));
  }],
  pattern:['Infer a hidden rule and apply it beyond the next term.',(y,r)=>{
    let nums,rule,others;
    if(y===3){const x=sample(r,6,15),d=pick(r,[2,5,10]); nums=Array.from({length:6},(_,i)=>x+i*d);rule=`Add ${d} every time.`;others=[`Take away ${d}.`,`Add ${d+1} every time.`,'Double every time.'];}
    if(y===4){const x=sample(r,5,10),d=sample(r,2,4);nums=[x,x+d,x+3*d,x+4*d,x+6*d,x+7*d];rule=`Alternate adding ${d} and ${2*d}.`;others=[`Always add ${d}.`,`Always add ${2*d}.`,'Double each number.'];}
    if(y===5){const d=pick(r,[3,4,6,8]);nums=Array.from({length:6},(_,i)=>(i+4)*d);rule=`Count along in multiples of ${d}.`;others=[`Count along in multiples of ${d+1}.`,'Multiply each term by 2.','Take away the same number.'];}
    if(y===6){const d=pick(r,[2,3,4,7]),x=sample(r,10,21);nums=Array.from({length:6},(_,i)=>((x+d*i)/10).toFixed(1));rule=`Add ${(d/10).toFixed(1)} each time.`;others=[`Add ${d} each time.`,'Double every term.','Subtract 0.1 each time.'];}
    return pair(`${nums.slice(0,3).join(' → ')} → ? → ? → ?`,item('Which rule continues the pattern?',rule,others),
      item('What is the sixth number?',nums[5],[nums[3],nums[4],Number(nums[5])+1]));
  }],
  columns:['Diagnose a regrouping error and check the corrected result.',(y,r)=>{
    const a=sample(r,6,8),b=sample(r,5,8),t=sample(r,2,5),u=sample(r,1,3),sum=10*(t+u)+a+b;
    return pair(`${10*t+a} + ${10*u+b}. A player stacks the numbers and writes the ones column first.`,
      item('What happens when you add the ones?',`Exchange 10 ones for 1 ten; write ${a+b-10} ones.`,[`Write ${a+b} in the ones place.`,'Carry one to the hundreds place.','Skip the ones column.']),
      numeric('What is the corrected total?',sum,10));
  }],
  fractions:['Compare fractions of the same whole and calculate the gap or total.',(y,r)=>{
    if(y===6){
      const a=pick(r,[1,2,3]);
      return pair(`Two teams finish ${a}/5 and 1/10 of the same trail.`,
        item('How many tenths equal the first team’s fraction?',`${2*a}/10`,[`${a}/10`,`${2*a+1}/10`,`${2*a+2}/10`]),
        item('How many tenths do the two fractions make together?',`${2*a+1}/10`,[`${2*a}/10`,`${2*a+2}/10`,`${2*a+3}/10`]));
    }
    const d=pick(r,y===3?[4,8]:[5,8,10]), n=sample(r,1,d-2), k=n+1;
    return pair(`Two equal strips are split into ${d} equal parts each. Strip A has ${n}/${d} shaded; strip B has ${k}/${d} shaded.`,
      item('Which has more shaded?', 'Strip B',['Strip A','Both are equal','Cannot tell']),
      y===3?item('What is the difference?',`1/${d}`,[`2/${d}`,`1/${d-1}`,`${k}/${d}`]):item('If you add the shaded amounts, how many of these parts do you have?',`${n+k} parts of size 1/${d}`,[`${n+k+1} parts of size 1/${d}`,`${n+k} parts of size 1/${d*2}`,`${k} parts of size 1/${d}`]));
  }],
  clock:['Read a timetable with two time changes, including crossing the hour.',(y,r)=>{
    const h=sample(r,8,10),m=pick(r,[35,40,45]), a=pick(r,[25,30,35]),b=y>=5?sample(r,12,21):15;
    const tf=n=>`${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`;
    return pair(`A class leaves at ${tf(h*60+m)}. The walk takes ${a} minutes, then the group waits ${b} minutes.`,
      item('When does the walk end?',tf(h*60+m+a),[tf(h*60+m),tf(h*60+m+a+5),tf(h*60+m+a-5)]),
      item('When does the wait end?',tf(h*60+m+a+b),[tf(h*60+m+b),tf(h*60+m+a),tf(h*60+m+a+b+10)]));
  }],
  map:['Track a two-leg route and reason about its reverse.',(y,r)=>{
    const e=sample(r,2,4),n=sample(r,1,3),x=y===6?-e+1:2;
    return pair(`On a grid, east moves the first number up; north moves the second number up. Start at (${x}, 2), go ${e} east, then ${n} north.`,
      item('What is the end location?',`(${x+e}, ${2+n})`,[`(${x+e}, 2)`,`(${x-e}, ${2+n})`,`(${x+e}, ${2-n})`]),
      item('How could you retrace the same path?',`${n} south, then ${e} west`,[`${e} west, then ${n} south`,`${n} north, then ${e} east`,`${e} south, then ${n} west`]));
  }],
  safari:['Compare a tally and determine what new observations change its mode.',(y,r)=>{
    const n=sample(r,6,13);
    return pair(`A survey records ${n} wallabies, ${n-2} frogs and ${n-4} emus.`,item('Which was seen most often?','Wallabies',['Frogs','Emus','All equal']),
      numeric('What is the fewest extra frog sightings needed for frogs alone to be most common?',3));
  }],
  market:['Apply a discount and check a two-item basket against a budget.',(y,r)=>{
    const p=2*sample(r,6,10), other=sample(r,4,8),budget=p/2+other+2;
    return pair(`At the market, a bag costs $${p} before a 50% discount. A jar costs $${other}. You can spend $${budget}.`,
      numeric('What does the bag cost after the discount, in dollars?',p/2),
      numeric('How many dollars are left after buying both?',2));
  }],
  chance:['Compare outcomes on fair spinners and change the chance model.',(y,r)=>{
    if(y>=5){
      const n=pick(r,[6,8,10]),k=n/2-1;
      return pair(`A ${n}-section fair spinner has ${k} blue sections. The spinner is spun ${n*3} times.`,
        numeric('About how many blue results would you expect?',k*3),
        item('Is that number guaranteed?','No, repeated spins may give a different count.',['Yes, every run gives exactly that count.','Only blue can appear.','The earlier spins determine the final spin.']));
    }
    const n=pick(r,[6,8,10]), k=n/2-1;
    return pair(`A fair spinner has ${n} equal parts. ${k} are blue and the others are yellow.`,
      item('Which outcome is more likely?','Yellow',['Blue','They are equally likely','Blue is impossible']),
      numeric('How many yellow parts must turn blue to make the chances equal?',1));
  }],
  berries:['Compare equal groups and account for leftovers in a new arrangement.',(y,r)=>{
    if(y===3 || y===4){
      const a=sample(r,3,5),b=sample(r,y===3?2:6,y===3?5:9);
      return pair(`The berry grower arranges berries in ${a} rows of ${b} berries. One complete row goes to Jo.`,
        numeric('How many berries were there to start with?',a*b),
        numeric('How many are left after Jo takes a row?',(a-1)*b));
    }
    if (y===6){
      const side=sample(r,4,7);
      return pair(`The berry seller puts ${side*side} berries into an equal number of rows and columns.`,
        numeric('How many berries are in each row?',side),
        numeric('How many more berries are needed for the next larger square?',2*side+1));
    }
    const group=pick(r,[3,4,5,6]),k=sample(r,3,5), rest=sample(r,1,group-1), n=group*k+rest;
    return pair(`There are ${n} berries. Each basket holds exactly ${group} berries.`,
      numeric('How many full baskets can you pack?',k),numeric('How many berries are left after filling those baskets?',rest));
  }],
  measures:['Combine measurements first and select a sensible scale or unit.',(y,r)=>{
    if(y>=5){
      const a=pick(r,[1250,1500,1750]),b=pick(r,[250,350,500]);
      return pair(`A jug holds ${y===6?a/1000+' L':'1 L and '+(a-1000)+' mL'}. A group pours out ${b} mL.`,
        numeric('How many millilitres were in the jug before pouring?',a,50),
        y===6?item('How many litres remain?',(a-b)/1000,[(a-b+100)/1000,(a-b-100)/1000,a/1000]):
        numeric('How many millilitres remain?',a-b,50));
    }
    const a=sample(r,26,52), b=sample(r,12,28);
    return pair(`A strip of ribbon is ${a} cm long. Another is ${b} cm. They are laid end to end without overlap.`,
      numeric('What is the total length in centimetres?',a+b), y>=4?
        numeric('What is that total in millimetres?',(a+b)*10,10):
        item('Which tool is best for checking the length?','A tape measure',['A weighing scale','A thermometer','A litre jug']));
  }],
  'data-lab':['Combine tallies, then check whether the evidence supports the claim.',(y,r)=>{
    const a=sample(r,7,13), b=sample(r,3,6),d=sample(r,1,3);
    return pair(`The tally shows ${a} walking to school and ${b} biking. ${d} more students arrive by bike.`,
      numeric('How many came by bike altogether?',b+d),item('Which statement is supported by this tally?',
        a>b+d?'More walked than biked.':a<b+d?'More biked than walked.':'The two counts are equal.',
        [...['More walked than biked.','More biked than walked.','The two counts are equal.','Every student in the school walked.'].filter(x=>x!==(a>b+d?'More walked than biked.':a<b+d?'More biked than walked.':'The two counts are equal.'))]));
  }],
  'area-lab':['Connect area and perimeter, then compare a footprint with equal area.',(y,r)=>{
    if(y===6){
      const a=sample(r,6,9),b=sample(r,4,6),c=sample(r,2,3),d=sample(r,2,3);
      return pair(`A ${a} m by ${b} m plot has a ${c} m by ${d} m rectangle removed at a corner.`,
        numeric('How many square metres are left?',a*b-c*d),
        numeric('What is its perimeter in metres? The cut at the corner adds two new edges.',2*(a+b),2));
    }
    if(y===5){
      const a=sample(r,2,4),b=sample(r,3,5),k=2;
      return pair(`On a map, a plot is ${a} squares by ${b} squares. Every square is ${k} m on each side.`,
        numeric('How many square metres does one square stand for?',k*k),
        numeric('What is the actual area of the whole plot, in square metres?',a*b*k*k,k*k));
    }
    const a=pick(r,[2,3]), b=2*a;
    return pair(`A rectangular garden covers ${a} rows of ${b} square metres. A second garden is 1 metre wide and has the same area.`,
      numeric('What area do both gardens have, in square metres?',a*b),
      numeric('How many metres of fence surround the second garden?',2*(1+a*b),2));
  }],
  'solid-lab':['Work out a solid in layers and predict the effect of adding a layer.',(y,r)=>{
    if(y===6){
      const a=sample(r,2,4),b=sample(r,2,4),c=sample(r,2,4);
      return pair(`A rectangular stack has ${a} cubes across, ${b} deep and ${c} layers. Slice between cubes straight down, parallel to a side so the exposed face is ${a} cubes across.`,
        numeric('How many cubes were in the stack?',a*b*c,a),
        numeric('How many unit squares are on the exposed face?',a*c,a));
    }
    if(y===5){
      const n=sample(r,2,4);
      return pair(`A net is designed for ${n} identical cubes. Each cube needs its own full sheet of square faces.`,
        numeric('How many square faces does one cube need?',6),
        numeric(`How many square faces in all ${n} separate nets?`,6*n,6));
    }
    const a=sample(r,2,4), b=sample(r,2,4), c=sample(r,2,3);
    return pair(`A rectangular stack of unit cubes has ${c} layers. Every layer is ${a} cubes long and ${b} cubes wide.`,
      numeric('How many cubes are in one layer?',a*b),numeric('How many cubes if you add one whole layer?',a*b*(c+1),a*b));
  }],
  'place-lab':['Reason about a digit exchange, then check the numerical value.',(y,r)=>{
    if(y===6){
      const d=sample(r,4,9),rise=sample(r,2,3),fall=sample(r,2,5);
      return pair(`The mountain sensor starts at −${d} °C. It warms by ${rise} °C, then cools by ${fall} °C.`,
        numeric('What temperature does it reach before cooling?',-d+rise),numeric('What is the final temperature?',-d+rise-fall));
    }
    if(y>=4){
      const p=y===4?2:3, d=Math.pow(10,p),a=sample(r,2,7),b=sample(r,2,8),n=a*d+b*(d/10)+1;
      return pair(`A decimal model starts at ${(n/d).toFixed(p)}. Exchange one whole for tenths without changing its value.`,
        numeric('How many tenths does the model now show?',b+10),
        item('What is its unchanged value?',(n/d).toFixed(p),[(n/d-1).toFixed(p),(n/d+1).toFixed(p),((n+1)/d).toFixed(p)]));
    }
    const a=sample(r,2,7),b=sample(r,1,8),c=sample(r,1,8),n=100*a+10*b+c;
    return pair(`A place-value model shows ${a} hundreds, ${b} tens and ${c} ones. Exchange one hundred for tens.`,
      numeric('How many tens are showing just after the exchange?',b+10),
      numeric('What number is still represented?',n,10));
  }],
  'angle-lab':['Combine turns and justify the resulting direction or angle.',(y,r)=>{
    if(y===6){
      const a=sample(r,38,55),b=sample(r,47,68);
      return pair(`Three angles make a straight line. Two measure ${a}° and ${b}°.`,
        numeric('What is the total of the two known angles?',a+b),
        numeric('How many degrees is the missing angle?',180-a-b));
    }
    if(y===5){
      const a=pick(r,[105,115,125,135,145]);
      return pair(`On a protractor the left-hand starting ray meets 0 on the inner scale and 180 on the outer scale. The other ray meets ${a} on the inner scale.`,
        numeric('What is the angle in degrees?',a,5),numeric('What number is at that same mark on the outer scale?',180-a,5));
    }
    if(y===4){
      const a=pick(r,[120,135,150]),b=90;
      return pair(`A robot turns clockwise ${a}°, then another ${b}°.`,
        numeric('What is the total turn in degrees?',a+b,15),
        item('Which describes that total angle?','Reflex',['Acute','Obtuse','Straight']));
    }
    const a=pick(r,[30,45,60]), b=90;
    return pair(`A pointer facing up turns ${b}° clockwise, then turns back ${a}° anticlockwise.`,
      numeric('How far clockwise from up is the pointer now, in degrees?',b-a,15),
      item('The angle from up is what kind of angle?','Acute',['Right','Obtuse','Straight']));
  }],
  'number-machines':['Run a two-step rule, then undo both steps in reverse.',(y,r)=>{
    const x=sample(r,3,9),m=pick(r,[2,3,4]), a=sample(r,2,5);
    return pair(`A number machine multiplies by ${m}, then adds ${a}.`,
      numeric(`What comes out if you put in ${x}?`,x*m+a),
      item('Which steps undo the machine?',`Subtract ${a}, then divide by ${m}.`,[`Divide by ${m}, then subtract ${a}.`,`Add ${a}, then multiply by ${m}.`,`Subtract ${m}, then divide by ${a}.`]));
  }],
  'map-maker':['Read a plan; reason about landmarks, reflection or tiling according to the year bank.',(y,r)=>{
    if(y===3){
      const a=sample(r,1,3), b=sample(r,1,3);
      return pair(`On a playground plan, the pond is ${a} squares east of the gate, and the tree is ${b} squares north of the pond.`,
        item('Which way is the pond from the tree?','South',['North','East','West']),
        numeric('How many grid squares would you walk going from tree to pond to gate?',a+b));
    }
    if(y===6){
      const a=sample(r,3,4),b=sample(r,4,6);
      return pair(`Cover a ${a}-by-${b} floor using only L-shaped pieces covering three squares each. Tiles must not overlap, leave gaps or stick out.`,
        numeric('How many squares must be covered?',a*b),
        item('What can you conclude from the area alone?',
          a*b%3===0?'The tile count works; you still need to check that the L-shapes fit.':'It is impossible: the area is not a multiple of 3.',
          a*b%3===0?['The pieces definitely fit.','No three-square tile can ever cover a rectangle.','There is no need to cover the floor.']:
          ['It always works if you rotate the pieces.','You can ignore leftover squares.','The shape of a tile changes its area.']));
    }
    const a=sample(r,1,3),b=sample(r,2,4);
    return pair(`Fold a playground plan on a vertical line. A gate is ${a} squares left of the fold and ${b} squares up from the bottom.`,
      item('Where will the reflected gate be?',`${a} right and ${b} up`,[`${a} left and ${b} up`,`${b} right and ${a} up`,`${a} right and ${b+1} up`]),
      numeric('How many squares apart are the two gates across the fold?',2*a));
  }],
  'plan-lab':['Combine two costs, then check whether the remaining budget covers a third.',(y,r)=>{
    if(y===6){
      const a=sample(r,10,16),b=sample(r,4,8),c=sample(r,3,6);
      return pair(`A basket has two items at $${a}.50 and one item at $${b}.25. Your budget is $${2*a+b+c}.00.`,
        item('What is the exact cost of the basket?',`$${2*a+b+1}.25`,[`$${a+b}.75`,`$${2*a+b}.75`,`$${2*a+b+2}.00`]),
        item('How much money remains?',`$${c-2}.75`,[`$${c}.00`,`$${c-1}.75`,`$${c-2}.25`]));
    }
    const a=sample(r,12,24), b=sample(r,9,19), spare=sample(r,4,7);
    return pair(`You have $${a+b+spare}. A group ticket costs $${a} plus $${b} for transport. A snack costs $${spare+2}.`,
      numeric('What is the total for ticket and transport?',a+b),numeric('How much more would you need to buy the snack too?',2));
  }],
};

const cards = {
  workshop:['Build a word and explain why the spelling or word part changes.',[
    ['The story says we will ___ the muddy path tomorrow. Use the prefix re– with build.','Which word fits?','rebuild',['unbuild','rebiuld','builds'],'Re– means again, and the base word stays build.',['Re– means not.','Build must lose its last letter.','The sentence needs a past-tense word.']],
    ['A sign says to be ___ when you cross the road. Add –ful to care.','Which spelling fits?','careful',['carful','carefull','careing'],'The suffix –ful means full of and has one final l.',['Care must lose its e before every suffix.','The word should end in –ing.','Full is unchanged at the end of every word.']],
    ['The coach said the team showed ___ when they tried again. Start with determine.','Which noun fits?','determination',['determines','determinationly','determinement'],'The ending makes a noun for the quality the team showed.',['The sentence needs a verb.','–ly names the people playing.','The ending means not.']],
    ['The group will ___ the damaged wetland after the flood. A noun for their action is restoration.','Which verb fits?','restore',['restoration','restoring','restored'],'Will needs the base form restore; restoration is the related noun.',['Will needs past tense.','Restoration is a verb here.','Every word in the family has the same ending.']],
  ]],
  sleuth:['Choose an inference, then identify the clue that makes it strongest.',[
    ['Ari put a paper boat by the gutter. The sun came out, but they got their gumboots when drops began ticking on the roof.','What probably changed?','Rain began again.',['It was bedtime.','The road was closed.','Ari lost the boat.'],'Drops ticking on the roof is direct evidence of returning rain.',['Paper boats are small.','Sun always means a whole day of dry weather.','Gumboots tell us what time it is.']],
    ['Mia wrapped the parcel in newspaper, checked that she had three coins, and rode to the post office one minute before closing.','What did Mia most likely want?','To send the parcel that day.',['To buy a newspaper.','To spend time riding.','To close the office.'],'The wrapped parcel and the rush before closing support that idea.',['Three coins prove the parcel was heavy.','Riding always means someone is exercising.','Newspaper tells us who will receive it.']],
    ['Noah praised the path as very easy, but his note lists two steep steps and shows the ramp was locked.','Which reader should be cautious about that description?','Someone who needs the ramp.',['Only a reader who likes steps.','Only someone walking uphill.','No reader needs to check.'],'The locked ramp changes accessibility even if Noah found the steps easy.',['Praise makes a source accurate for all readers.','Two steps means all paths are steep.','A note cannot contain facts.']],
    ['A town newsletter calls a trail empty. Its writer visited Tuesday at dawn. A ranger counted many walkers on Saturday afternoon.','What can we conclude?','Use changes by time and day; the two reports need not conflict.',['The ranger must be wrong.','The newsletter proves nobody uses it.','The trail was closed all week.'],'The sources observed different times and different days.',['The longer report must be correct.','One empty visit proves the usual pattern.','The reports describe different trails.']],
  ]],
  clause:['Choose a connector that preserves the intended relationship.',[
    ['We drew the blinds ___ the sun was shining in our eyes.','Which connector explains the reason?','because',['before','but','while'],'What follows explains why the first action happened.',['It shows what happened earlier.','It shows opposites.','It lists another place.']],
    ['___ the bell rang, the class packed the maps away.','Which connector shows when?','After',['Because','Although','Unless'],'The bell rings first; packing follows.',['The bell never rang.','The second clause contradicts the first.','Packing caused the bell.']],
    ['___ the puddle looked shallow, we walked around it.','Which connector signals a contrast?','Although',['Because','After','If'],'Looking shallow might suggest walking through; the choice contrasts with it.',['It gives the order in which two events happened.','It lists the cause as certain.','It gives a future condition only.']],
  ]],
  stitch:['Select a sentence that connects two ideas and explain its role.',[
    ['Topic sentence: “The school garden helps insects.” Detail: “Bees visit its native flowers.” Last sentence: “This makes the garden useful to pollinators.”','Which detail best bridges the two sentences?','Some butterflies feed there too.',['The paint on the gate is blue.','Please turn to page eight.','Last year we changed our uniforms.'],'It adds another example of an insect using the same garden.',['It introduces the author.','It tells the reader what to do.','It changes to an unrelated subject.']],
    ['A paragraph compares two lunches: wraps make less rubbish; lunch boxes make it easy to bring leftovers.','Which ending brings both ideas together?','Both choices can help reduce waste, in different ways.',['Wraps must always cost less.','All rubbish is the same.','Leftovers are never useful.'],'It draws a conclusion supported by both details.',['It adds a fact about price.','It turns one example into an absolute rule.','It introduces a different topic.']],
  ]],
  press:['Edit punctuation, then explain what that punctuation does for readers.',[
    ['The headline text reads “After the final whistle the players waved to the crowd.”','Which edit separates the opener?','After the final whistle, the players waved to the crowd.',['After, the final whistle the players waved to the crowd.','After the final whistle the players, waved to the crowd.','After the final whistle the players waved, to the crowd.'],'The comma marks the end of the opening time phrase.',['A comma belongs after every verb.','A comma splits a subject from its verb.','Commas are only for lists.']],
  ]],
  studio:['Read a visual layout and justify how its design shapes meaning.',[
    ['Panel one shows dark clouds; panel two shows an open umbrella; panel three shows wet boots.','Which order makes the best three-panel story?','Clouds, umbrella, boots',['Boots, clouds, umbrella','Umbrella, boots, clouds','Boots, umbrella, clouds'],'The clouds set up rain; the umbrella and boots show the response and effect.',['The darkest picture must be last.','Umbrellas tell us the season.','Panels can never show different times.']],
    ['A diagram of a seed uses an arrow from the label “root” to a thin shoot below the soil.','What does the arrow help you identify?','The exact part the label names.',['The time the picture was taken.','How far the seed moved.','The type size.'],'It connects a text label with the relevant part of the picture.',['Arrows only show movement.','All labels are titles.','Only the colour explains the arrow.']],
    ['A comic shows a close-up of a shaking hand, then a wide shot of a crowded stage.','What does the shift in framing do?','It links a small clue about feelings to the larger situation.',['It proves the crowd is angry.','It changes the story to a different day.','It makes the hand bigger in real life.'],'The close-up draws attention to the shake, while the wide shot reveals the setting.',['Pictures can only show size.','A wide shot hides the setting.','A close-up cannot suggest emotion.']],
    ['One wildlife poster shows a tiny frog from above. A second fills the frame with its eye and skin.','Which design best helps a viewer notice its skin texture?','The second poster.',['The first poster.','Neither can show more detail.','Only the poster with more words.'],'The close crop makes small details take up more space.',['A crop changes the frog itself.','Distance always reveals more texture.','No design choice can guide attention.']],
  ]],
  'info-quest':['Choose a source, then justify why it answers the exact research question.',[
    ['A leaflet has headings Opening Hours, Trail Map and Snacks. You want to know when to arrive.','Which heading is most useful?','Opening Hours',['Trail Map','Snacks','Cover picture'],'It gives times rather than places or food.',['The first picture always gives times.','A heading changes the weather.','A map gives the snack list.']],
    ['You need the shortest walking route to the library. You have a street map with distances and a poster listing story times.','Which source should you open first?','The street map.',['The poster.','A novel.','A menu.'],'Distances and connections let you compare routes.',['The poster has the largest writing.','A novel has more pages.','A menu names places to sit.']],
    ['One timetable is marked “School holidays.” A newer timetable is marked “School days.” You are planning a school-holiday trip.','Which timetable matches your question?','The School holidays timetable.',['Always the newest timetable.','Either one gives the same times.','Neither mentions travel.'],'The day type must match, not just the date printed on the timetable.',['Newer always means relevant.','The headings are decorative.','Dates and day types are interchangeable.']],
    ['A park blog repeats last year’s dates. The official events page gives dates, locations and a revision date last week.','Which would you cite for this year’s event?','The official events page.',['The old blog.','An undated photograph.','Whichever uses fewer words.'],'It comes from the organiser, identifies the event and shows a recent update.',['Pictures always have the latest dates.','Old information cannot ever be useful.','Official sources never need checking.']],
  ]],
  'story-sounds':['Interpret an effect of sound or figurative wording and support it.',[
    ['The sign in a poem says “Tap, tap, tap” just before a visitor appears.','What does that repetition sound like here?','Someone knocking.',['Someone singing a long note.','A sunny day.','A clock breaking.'],'Repeating the short word copies the separate little sounds.',['Repeating always makes words silent.','The poem names the visitor.','The words are a rhyme with visitor.']],
    ['“The wind whispered through the wheat.”','What does whispered suggest about the wind?','It sounded soft.',['It was very hot.','It could speak real words.','It did not move.'],'A quiet human sound describes the way the wind sounded.',['The word lists a temperature.','All wind is a person.','The wheat is doing the whispering.']],
    ['In a poem about a storm, “Crash! Clatter!” appears after three quiet lines.','What effect does the change make?','It makes the storm feel sudden and loud.',['It makes the poem slower and quieter.','It tells us how old the storm is.','It says the storm is over.'],'The abrupt noisy words contrast with the earlier quiet lines.',['The short lines name a place.','Every exclamation has the same meaning.','The word after means the poem has no sound.']],
    ['A verse begins “We packed,” “We ran,” “We waited.” The last line reads “Then stillness.”','Why might the poet break the repeated pattern?','To make the pause stand out.',['To say there is no narrator.','To make the actions happen twice.','To add a rhyme with waited.'],'The repeated action openings build momentum, then the stillness interrupts it.',['All poetry must have repetition.','The first word lists a place.','Breaking repetition proves the lines are wrong.']],
  ]],
  'word-builders':['Combine meaningful word parts and test the new meaning in a sentence.',[
    ['The teacher said Mia can read the clue again. Add a beginning to read.','Which word means read again?','reread',['unread','reader','reading'],'The prefix re– adds the meaning again.',['The suffix –er means again.','Un– always makes an action repeat.','The base word stops meaning read.']],
  ]],
  'paragraph-garden':['Select the best support for a topic and explain why it belongs.',[
    ['The paragraph begins “Our playground has places for quiet breaks.” It already mentions a shady seat.','Which detail belongs next?','There is a reading corner under the tree.',['The football team won last week.','Our bus is yellow.','The lake is in another town.'],'It gives another place where someone can take a quiet break.',['It has the longest words.','Every sentence must mention transport.','A detail should always change the subject.']],
  ]],
};
Object.assign(cards,{
  'dialogue-studio':['Make a dialogue edit fit the year skill and the intended audience.',[
    ['A story says: “I can carry the map” said Jo.','Which sentence punctuates the speech correctly?','“I can carry the map,” said Jo.',['“I can carry the map” said, Jo.','“I can carry the map, said Jo.”','I can carry the map, said Jo.'],'Quotation marks enclose the spoken words, and a comma separates them from the speaker tag.',['The speaker tag is always spoken too.','Quotation marks belong around Jo only.','A speaker tag is a question.']],
    ['Mia told us, “The gate opens at nine.” You are writing a factual report.','Which version reports her words without quoting?','Mia said that the gate opens at nine.',['“Mia said” the gate opens.','Mia asked if the gate was locked.','Mia said the gate closes at nine.'],'It identifies who said it and keeps the message without claiming to quote it.',['Every report must ask a question.','Opens and closes mean the same thing.','It omits the speaker.']],
    ['Ari said, “Please put the maps by the door.” The request rather than the exact words matters.','Which version reports the request faithfully?','Ari asked us to put the maps by the door.',['Ari said the maps were already there.','Ari asked us to close the door.','Ari said not to move the maps.'],'The reporting verb and infinitive keep the request and its meaning.',['It adds a completed action.','It is necessary to change what Ari meant.','The speaker needs to become unknown.']],
    ['The hall opens at 9. Staff want a notice, then a friendly message to your group.','Which pair fits the audiences while keeping the fact?','Hall opens at 9. / Meet at the hall at 9!',['Hall opens at 9. / Meet at 8!','Doors close at 9. / Meet at 9!','Hi Jo! / Staff must meet at 10.'],'The tone and purpose change, but the opening time does not.',['It is useful to change facts for every audience.','Both messages must use the same wording.','A friendly message cannot include times.']],
  ]],
  'text-trails':['Compare evidence from two short texts, then test what follows.',[
    ['Text A: “The pool is closed Monday.” Text B: “Lessons run Tuesday and Thursday.”','Which day might you have a lesson?','Tuesday',['Monday','Saturday','Sunday'],'Text B lists Tuesday, and Text A only closes Monday.',['Monday is always a lesson day.','The closure tells us the exact lesson list.','The texts say no lesson runs.']],
    ['A weather board warns of wind after lunch. The event plan has an outdoor game before lunch and a museum after lunch.','Which activity has the lower risk of a windy interruption?','The outdoor game before lunch.',['The outdoor game moved to after lunch.','Any activity only after lunch.','The plans tell us nothing about time.'],'The outdoor activity is scheduled before the period of warned wind.',['The museum is in a different town.','A board predicts when it rains.','All winds always last all day.']],
    ['A school poster says students may plant on Friday. A letter says only the north garden is open that day.','Which plan follows both texts?','Plant in the north garden on Friday.',['Plant in the south garden on Friday.','Plant in the north garden Thursday.','Do not plant anywhere.'],'One text gives the day and the other gives the restriction on place.',['The letter changes the day.','The poster names the north garden.','One text automatically cancels the other.']],
    ['An advertisement calls a drink “better.” A table shows it has less sugar but the same serving size; it does not report other ingredients.','Which claim is best supported?','It has less sugar per equal serving.',['It is best for every person.','It is cheaper.','It has less of every ingredient.'],'The table supports a narrower claim than the advertisement.',['Any advertisement is experimental evidence.','Sugar proves the price.','The table lists all nutrients.']],
  ]],
  'spelling-studio':['Repair spelling and transfer or explain the pattern.',[
    ['“Ari is hop___ across the chalk squares.” Start with hop.','Which spelling fits?','hopping',['hoping','hoppping','hopin'],'A short vowel with one final consonant often doubles the consonant before –ing.',['Always drop p before –ing.','The e in hope must be added.','–ing never changes a base word.']],
    ['“The younger child is ___ today.” Change happy to compare two people.','Which spelling fits?','happier',['happyer','happir','happyear'],'Change consonant + y to i before adding –er.',['Change every y to e.','Drop the suffix.','Always keep y when adding –er.']],
    ['“The players showed their ___.” Start with able and use it as a noun.','Which spelling fits?','ability',['ableity','abilitty','abillity'],'The related noun is built with the spelling abil– plus –ity.',['Add –ness to form this exact word.','Keep all the base letters regardless of the word family.','The double t comes from able.']],
    ['Look at decide → decision and revise → revision.','Which word fits “The team made a final ___”?','decision',['decition','decishun','decidion'],'The related words help explain the spelling –sion even though it sounds different.',['Spell every word exactly by sound only.','Final always requires a verb.','Decide and decision are unrelated.']],
  ]],
  post:['Edit a message for a purpose and justify what readers need first.',[
    ['You are writing to a friend who missed the class picnic.','Which beginning fits?','Hi Mia, we had our picnic today!',['NOTICE OF CLOSURE','To whom it may concern','The picnic has no date or place.'],'The greeting and first detail suit a friendly letter about a shared event.',['All messages must be formal.','It must start with a warning.','The reader already saw it.']],
    ['Write a notice about bags for a school walk on Friday.','Which line gives the essential instruction?','Bring a small bag for the walk on Friday.',['Bags come in many colours.','There are trees on the walk.','We have a library card.'],'It tells the intended readers what to do and when.',['The longest sentence is the best instruction.','Readers must guess the day.','Instructions cannot use a verb.']],
    ['Two paragraphs in a park newsletter explain opening times and how to reach the park.','Which layout helps a reader find the bus information?','Separate headings: Opening times and Getting there.',['One heading: Important things.','Put the bus stop in a footnote with no heading.','Use only coloured dots.'],'A purpose-specific heading directs readers to the right paragraph.',['More colour always replaces words.','Footnotes are the fastest starting point.','Those topics must use one heading.']],
    ['You share an event update with families: The start moves to 10 because the hall is unavailable at 9.','Which opening gives the update clearly?','The event will start at 10, not 9, because the hall is unavailable earlier.',['The hall is very large and has a roof.','We are grateful for the support we have received.','The event begins before sunrise.'],'Families immediately see the changed time and the reason.',['The venue size explains the timing.','A long greeting prevents confusion about the time.','Earlier times always belong first.']],
  ]],
  sentences:['Choose a sentence edit and explain how it improves meaning.',[
    ['These ideas are related: “The gate shut. The wind blew hard.”','Which sentence clearly gives the cause?','The gate shut because the wind blew hard.',['The gate shut although the wind blew hard.','The gate shut until the wind blew hard.','The gate shut where the wind blew hard.'],'Because introduces the reason for the gate shutting.',['The sentence asks a question.','Although gives the cause directly.','The connector must give a place.']],
    ['“The picnic continued. There was light rain.” Show an unexpected contrast.','Which combines the ideas best?','Although there was light rain, the picnic continued.',['Before there was light rain, the picnic continued.','The picnic continued because it rained.','The picnic continued so that it rained.'],'Although signals that the rain did not prevent the picnic.',['It tells us that the picnic caused the rain.','It expresses a purpose.','It says there was no rain.']],
    ['“The creek was rising. The group chose the hill path.” Give the result without adding unsupported claims.','Which edit works best?','The creek was rising, so the group chose the hill path.',['The group chose the hill path, so the creek rose.','The creek was rising and the group ran for hours.','The creek was rising until it turned into a sea.'],'The result follows the information already given.',['The sentence gives an exact time.','It reverses the likely cause.','It adds a new event that was not given.']],
    ['“Unlike the first report, it lists dates.” The last named things were a notice and a survey.','Which edit makes the reference clear if you mean the survey?','Unlike the first report, the survey lists dates.',['Unlike the first report, it lists those.','Unlike it, it lists dates.','The first report, unlike it, lists them.'],'Naming the survey removes uncertainty about what it refers to.',['Pronouns always make the meaning clearer.','Dates are the subject of the sentence.','The edit changes which document shows the dates.']],
  ]],
  'word-garden':['Use context to choose a meaning, then pin down the decisive clue.',[
    ['“Jo banked the fire with sand so it would burn more slowly.”','What does banked mean here?','Piled something against it.',['Deposited money.','Turned a plane.','Watched from a river bank.'],'Sand piled around the fire fits the action and the purpose.',['Bank always means a building.','Every fire is next to a river.','Slowly identifies an amount of money.']],
    ['“The scouts found a spring in the hillside and filled their bottles.”','Which meaning of spring fits?','Water flowing out of the ground.',['A season.','A coil of metal.','A jump.'],'Filling bottles gives a clue that spring names a source of water.',['All hillsides have coils.','The word scouts names the season.','Finding always means leaping.']],
    ['“His explanation was thin. None of the details answered the question.”','What does thin suggest about the explanation?','It lacked convincing detail.',['It was written on narrow paper.','It was very quiet.','It had too many pages.'],'The next sentence explains what was missing from the answer.',['Thin must describe a physical measurement.','Quiet and thin have identical meanings.','The word question gives the page count.']],
    ['“The old song was an anchor on an unfamiliar journey.”','What does anchor suggest about the song?','It gave a feeling of steadiness.',['It stopped the trip at sea.','It was heavy to carry.','It told them their speed.'],'The contrast with unfamiliar suggests the song helped them feel grounded.',['Every anchor in a sentence is a literal object.','An unfamiliar place is always at sea.','The song gives a measurement.']],
  ]],
  spelling:['Work with word length and positional clues without changing the Word Detective game itself.',[
    ['Target clues: four letters, begins with B, ends with K, and you read it.','Which word fits all the clues?','BOOK',['BARK','BOOT','LOOK'],'It matches the letters and the meaning clue.',['Only its first letter matters.','Every word ending in K is something you read.','Four letters is the only condition.']],
    ['Target clues: five letters, begins with P, has A as the third letter, and names a long, flat piece of wood.','Which guess uses all the clues?','PLANK',['PLANT','PLATE','PAINT'],'It fits the positions and names a long, flat piece of wood.',['Every word with P and A names a type of wood.','Only the last letter matters.','A good guess ignores the meaning.']],
    ['Target clues: six letters, begins with P, ends in T, and can mean an official permission.','Which word fits?','PERMIT',['PILOT','PRINT','PICKET'],'It matches the length, letters and meaning.',['Official permissions are always five letters.','Only the word’s first letter matters.','Every word ending in T means permission.']],
    ['Target clues: seven letters, begins with L, and names a light you can carry.','Which word fits?','LANTERN',['LIGHT','LANDING','LAMPPOST'],'It has seven letters, starts with L and is a portable light.',['Every portable light has the same spelling.','L is the only clue.','The longest guess must be right.']],
  ]],
});

const authored=(card)=>{
  const [scene,prompt,correct,wrong,reason,wrongReasons]=card;
  return english(scene,prompt,correct,wrong,reason,wrongReasons);
};
const geography = [
  ['Connect a legend with a grid location, then justify which symbols match what is on the map.',
    ['On a grid, the legend gives ≈ = river and ▲ = hill. B2 shows ≈, C2 shows ▲, and north is up.','Where is the hill?','C2',['B2','A2','B1'],'C2 matches the hill symbol in the legend.',['B2 has the hill symbol.','All hills are at B2.','The letter C means river.']]],
  ['Compare seasonal rainfall across climates and justify a comparison from data.',
    ['Practice data: Site A summer 80 mm, winter 20 mm; Site B summer 30 mm, winter 65 mm. Both gauges use the same units.','Which site is wetter in winter?','Site B',['Site A','Both the same','Cannot compare'],'Site B has 65 mm in winter, which is more than Site A’s 20 mm.',['Site A has more summer rain.','The numbers use different units.','65 is smaller than 20.']]],
  ['Balance a budget and target two documented environmental problems.',
    ['Practice case: A hill path has bare soil and walkers are trampling seedlings. Barriers cost 2 tokens, native planting 3, a sign 2 and a bench 4. You have 5 tokens.','Which affordable pair directly addresses both problems?','Barriers and native planting.',['A bench and a sign.','A bench and native planting.','A sign and native planting.'],'Barriers protect seedlings and planting can help cover bare soil; together they cost 5.',['A bench can prevent all trampling.','The most expensive action is always best.','A sign plants native cover by itself.']]],
  ['Choose an environmental management action, then justify it with evidence and trade-offs.',
    ['Practice case: A coastal reserve counted 21 nest disturbances at unfenced access points and 2 near boardwalks. Rangers want to protect nests while keeping visitor access.','Which action best fits both goals?','Guide visitors onto boardwalks near the nests.',['Close the entire coastline forever.','Remove all signs and barriers.','Build a parking lot beside each nest.'],'The boardwalk sites recorded fewer disturbances while still allowing access.',['The figures give a nationwide cause for all disturbances.','The goal is to stop all visits permanently.','A parking lot does not affect coastal access.']]],
];

export const automaticChallengeRoutes = Object.freeze(new Set([
  'maths','pattern','fractions','clock','map','safari','market','chance','berries','measures','data-lab','area-lab','solid-lab','place-lab','angle-lab','number-machines','map-maker','plan-lab',
  'workshop','sleuth','clause','info-quest','story-sounds','spelling-studio','word-garden','sentences','geography',
]));
const bankYears={clause:[4,5],stitch:[5,6],press:[6],'word-builders':[3],'paragraph-garden':[3]};
export const hasChallenge = (route,year) => gameYear(route,year)===year &&
  (route==='geography'||route==='mix'||Object.hasOwn(cards,route)||Object.hasOwn(subjects,route));
export function challengeSkill(route, year) {
  if (!hasChallenge(route,year)) return null;
  if (route==='geography') return geography[year-3][0];
  if (route==='mix') return 'Switch between multi-step Maths, Geography evidence, and English reasoning.';
  return (cards[route]??subjects[route])[0];
}
export function challengeCases(route, year, rng=Math.random) {
  if (!hasChallenge(route,year)) return [];
  if (route==='geography') return [authored(geography[year-3][1])];
  if (route==='mix') return [
    ...challengeCases('pattern',year,rng).slice(0,1),
    ...challengeCases('geography',year,rng),
    ...challengeCases('sleuth',year,rng),
  ];
  if(Object.hasOwn(subjects,route)) {
    const create=subjects[route][1];
    const seen=new Set();
    const round=[];
    for(let i=0;i<18&&round.length<3;i++){
      const next=create(year,rng), key=JSON.stringify(next);
      if(!seen.has(key)){seen.add(key);round.push(next);}
    }
    return round;
  }
  const card=cards[route][1][(bankYears[route]??availableYears).indexOf(year)];
  return card ? [authored(card)] : [];
}
