/** A small storybook garden. The reward illustrations are reused in the
 * scene and their collection cards, so a child can recognise what they placed. */
const flower = (x,y,colour,scale=1) => '<g transform="translate('+x+' '+y+') scale('+scale+')"><path d="M0 0v-18m0 14c-3-7-9-7-11-11 6-1 10 2 11 6m0 3c3-6 8-5 10-8-3-2-7 0-10 4" fill="#76a173" stroke="#507953" stroke-width="1.35"/><path d="M0-19c-10 2-8-8-4-7-1-9 9-9 9-1 8 1 5 10-2 8-1 5-5 5-3 0Z" fill="'+colour+'"/><circle cy="-24" r="2.5" fill="#fbd172"/></g>';
const grasses = [
 [24,351,1.1],[54,368,1.4],[91,337,.8],[156,352,.95],[190,367,1.1],[212,300,.8],
 [233,278,.65],[340,359,.9],[360,328,.8],[452,364,1.3],[488,344,.9],[605,362,1.4],
 [616,309,1.1],[591,240,.65],[391,223,.6],[161,245,.75],[62,256,.65],[20,232,.7],
].map(([x,y,s])=>'<use href="#garden-grass" transform="translate('+x+' '+y+') scale('+s+')"/>').join('');
const flowers = [
 [9,372,'#efaaad',1.17],[22,367,'#f7cd76',.8],[43,388,'#e7a7bd',1.23],
 [66,382,'#fff1c1',.93],[176,367,'#f5b2ae',.9],[191,385,'#f4d084',1.1],
 [206,376,'#f6ebff',.82],[570,374,'#dca9d3',1.18],[596,381,'#f6ce77',1.3],
 [618,371,'#f6b0a7',1],[625,390,'#f5c4d0',1.3],[147,260,'#f8dda1',.56],
 [158,258,'#f3c7d2',.55],[445,242,'#fff0ce',.65],[571,226,'#ffd7a4',.67]
].map(args=>flower(...args)).join('');
const icons = {
 flowers:['garden-pot','-40 -55 80 96'],
 veggies:['garden-carrots','-82 -44 164 100'],
 pond:['garden-pond','-108 -54 216 113'],
 wings:['garden-wings','-30 -24 60 48'],
 lantern:['garden-lantern','-24 -35 50 62'],
 tree:['garden-tree','-85 -125 170 176'],
 mushrooms:['garden-mushrooms','-32 -40 64 54'],
 ladybug:['garden-ladybug','-30 -22 60 46'],
 windmill:['garden-windmill','-24 -52 48 64'],
 birdhouse:['garden-birdhouse','-28 -62 56 78'],
 picnic:['garden-picnic','-46 -42 92 65'],
 observatory:['garden-observatory','-46 -65 92 88'],
 rainbow:['garden-rainbow','-60 -56 120 66'],
 dragon:['garden-dragon','-60 -46 120 82'],
};
export function gardenIcon(id){
 const [symbol,viewBox]=icons[id];
 return '<svg viewBox="'+viewBox+'" focusable="false" aria-hidden="true"><use href="#'+symbol+'"/></svg>';
}
export const gardenScene = '<svg class="garden-scene" viewBox="0 0 640 390" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">'+
'<defs>'+
' <linearGradient id="garden-sky" x2="0" y2="1"><stop stop-color="#bfe3df"/><stop offset=".64" stop-color="#f4e9c9"/><stop offset="1" stop-color="#fce2a6"/></linearGradient>'+
' <linearGradient id="garden-lawn" x2=".17" y2="1"><stop stop-color="#bed18b"/><stop offset=".58" stop-color="#9abf79"/><stop offset="1" stop-color="#6fa480"/></linearGradient>'+
' <linearGradient id="garden-path" x2=".08" y2="1"><stop stop-color="#f4e2b2"/><stop offset="1" stop-color="#e9b989"/></linearGradient>'+
' <linearGradient id="garden-water" x2="0" y2="1"><stop stop-color="#a0deda"/><stop offset="1" stop-color="#589eab"/></linearGradient>'+
' <linearGradient id="garden-fur" x2=".7" y2=".9"><stop stop-color="#fff8e3"/><stop offset="1" stop-color="#e5c5a4"/></linearGradient>'+
' <radialGradient id="garden-sun"><stop stop-color="#fff5c1" stop-opacity=".9"/><stop offset="1" stop-color="#fff5c1" stop-opacity="0"/></radialGradient>'+
' <g id="garden-grass" fill="none" stroke-linecap="round" stroke-width="1.55"><path d="M0 0q-2-5-6-7m7 7q1-6 5-8m-5 7q-1-6 0-11" stroke="#588864"/><path d="m11 3 3-4" stroke="#b1c987"/></g>'+
' <g id="garden-fence" stroke-linejoin="round"><path d="M0 1Q38 2 76-4v17Q37 22 0 17Z" fill="#c4aa78"/><path d="M0 0Q38 2 76-5v7Q34 9 0 7Z" fill="#e5cc99"/><path d="M4 24v-33l6-7 6 7v33Zm56-4v-35l6-7 6 7v35Z" fill="#e6c998" stroke="#a89468" stroke-width="1.6"/><path d="m8-8 1 26m55-34 1 30" stroke="#f8dcab" stroke-width="2"/></g>'+
' <g id="garden-stone"><path d="M-6 1q-1-3 4-4 5-1 9 2 2 4-4 5-7 0-9-3Z" fill="#ccad88"/><path d="M-5 0Q1-3 6 0" fill="none" stroke="#f1d3a6" stroke-width="1.2"/></g>'+
' <g id="garden-pot"><ellipse cy="30" rx="38" ry="9" fill="#5e795f" opacity=".25"/><path d="m-29 7 6 21q21 13 44 0l7-21Z" fill="#c87559" stroke="#955741" stroke-width="2"/><path d="m-23 12 5 15q5 3 11 4l-3-17Z" fill="#e39770"/><path d="M-34 1Q-35-7 0-9 33-8 34 0l-2 10q-29 9-64 0Z" fill="#e09671" stroke="#955741" stroke-width="2"/><ellipse cy="0" rx="31" ry="6" fill="#79513e"/>'+
 flower(-19,1,'#fff0ba',1.12)+flower(-3,2,'#e7a0c1',1.63)+flower(16,1,'#efb097',1.24)+flower(22,0,'#fff1d9',.8)+
 ' <path d="M-28 8q24 8 55 0" fill="none" stroke="#ffd0a0" stroke-width="2" stroke-linecap="round"/></g>'+
' <g id="garden-carrot"><path d="M-8 0q8-5 15 0Q5 12-1 19Q-6 13-8 0Z" fill="#f4a14c" stroke="#a85d3c" stroke-width="1.7"/><path d="M-1 1q-8-6-8-13 6 0 9 10-1-13 6-16 3 5-4 16 6-7 10-6-2 6-10 9" fill="#87b86c" stroke="#456e52" stroke-width="1.3" stroke-linejoin="round"/><path d="m-5 6 4 1m1 4 3-1" stroke="#c77943" stroke-width="1.25" stroke-linecap="round"/></g>'+
' <g id="garden-carrots"><ellipse cy="27" rx="77" ry="16" fill="#597457" opacity=".28"/><path d="M-76 3q5 26 76 39 68-11 77-40l-6-12q-71-31-141 1Z" fill="#af7750" stroke="#795b43" stroke-width="2"/><path d="M-76 3q6 21 76 31 69-10 77-31Q74-21 0-24-72-23-76 3Z" fill="#d5a677" stroke="#926746" stroke-width="2.2"/><path d="M-67 4q9 13 67 23 63-12 68-25-8-18-68-19Q-57-16-67 4Z" fill="#866044"/><path d="M-54 6q28 14 53 15m1-28q36 1 56 13m-86 7q29-4 54-4" fill="none" stroke="#9d7553" stroke-width="2.1" stroke-linecap="round"/>'+
'  <use href="#garden-carrot" transform="translate(-38 -1) rotate(-24) scale(.85)"/><use href="#garden-carrot" transform="translate(-10 1) rotate(7)"/><use href="#garden-carrot" transform="translate(19 -4) rotate(-10) scale(.92)"/><use href="#garden-carrot" transform="translate(43 2) rotate(18) scale(.83)"/><use href="#garden-carrot" transform="translate(5 8) rotate(12) scale(.79)"/>'+
'  <path d="M-62 11q31 16 60 18 40-4 64-18" fill="none" stroke="#edc497" stroke-width="2.1" stroke-linecap="round"/></g>'+
' <g id="garden-duck"><path d="M-28 0c6 3 14 6 20 3 6-2 7-7 7-12 0-7 5-11 12-10q11 1 11 11l9 3q-2 4-11 4c-3 12-12 19-27 18Q-25 15-28 0Z" fill="#ffdd85" stroke="#936749" stroke-width="2" stroke-linejoin="round"/><path d="M-16 7q14 4 21-3-3 10-14 10Z" fill="#eeb66c"/><path d="M22-8l9 3q-3 4-12 4" fill="#e39a57"/><circle cx="15" cy="-11" r="2.25" fill="#6c4c39"/><path d="M5-11q4-6 8-4" stroke="#fff3b6" stroke-width="3" fill="none" stroke-linecap="round"/></g>'+
' <g id="garden-pond"><ellipse cy="27" rx="99" ry="21" fill="#5d8163" opacity=".25"/><path d="M-94 5q-9-28 39-38c23-5 52-1 66-8 22-9 70-1 82 18 11 17 1 35-24 42-40 11-105 21-141 10Q-88 22-94 5Z" fill="#bbb08b" stroke="#829573" stroke-width="3"/><path d="M-87 4q-8-24 35-34c23-5 49-1 67-9 26-9 61 1 73 16 14 16-4 34-22 39-43 12-101 20-134 9Q-84 18-87 4Z" fill="url(#garden-water)" stroke="#63999f" stroke-width="2"/><path d="M-78 5q-2-28 46-31m70-8q25 4 34 17m-127 30q34 12 59 6m29-11q23-3 34-10" fill="none" stroke="#d1f3df" stroke-width="2" stroke-linecap="round" opacity=".88"/><path d="M-63-13q12-8 25 2l-13 8-13-4Zm122 6q17-8 24 1l-13 6-12-4Z" fill="#78aa68" stroke="#4f856e" stroke-width="1.8"/><path d="m-61-7 10-4m111 8 12-4" stroke="#b4ca79" stroke-width="1.25"/><ellipse cx="-2" cy="12" rx="30" ry="7" fill="none" stroke="#dbf0e2" opacity=".7" stroke-width="1.4"/><use href="#garden-duck" transform="translate(-5 -4) scale(.82)"/><use href="#garden-duck" transform="translate(44 5) scale(-.44 .44)"/><g fill="#bfbaa2" stroke="#899e86" stroke-width="1.4"><ellipse cx="-77" cy="21" rx="9" ry="5"/><ellipse cx="-66" cy="26" rx="7" ry="4"/><ellipse cx="81" cy="13" rx="9" ry="5"/></g></g>'+
' <g id="garden-wings"><path d="M0 2c-5-4-7-16-19-17-12 0-7 13 4 17-11-2-9 10-2 12 8 2 13-3 17-9 6 7 13 9 19 4 5-5-2-11-7-9 8-4 15-16 5-19C6-23 1-8 0 2Z" fill="#e8a1b2" stroke="#955e83" stroke-width="1.7"/><path d="M-17-7q8 0 12 6m12-3q5-7 9-6m-30 17 7-1m13-2 7 1" fill="none" stroke="#ffd0bf" stroke-width="2.2" stroke-linecap="round"/><path d="M0 7V-4q1-4 4-5m-4 5q-1-4-3-5" fill="none" stroke="#79506b" stroke-width="2" stroke-linecap="round"/></g>'+
' <g id="garden-lantern"><circle cy="7" r="24" fill="url(#garden-sun)"/><path d="M0-27v13" stroke="#88614c" stroke-width="2"/><path d="M0-16l6 10 12 2-8 9 2 12L0 12l-11 5 2-12-8-9 12-2Z" fill="#ffda81" stroke="#a77546" stroke-width="2" stroke-linejoin="round"/><path d="m0-10 4 7 8 1-6 6 1 7-7-4-7 4 1-7-5-6 8-1Z" fill="#fff0b7"/></g>'+
' <g id="garden-tree"><ellipse cx="3" cy="38" rx="52" ry="11" fill="#60865f" opacity=".26"/><path d="M12 34Q6 10 16-22l13-16-7-6-15 19-10-42-10 4 7 47-24-16-6 9 25 22-1 34Z" fill="#a97d62" stroke="#6f6752" stroke-width="2.6"/><path d="M-8-4q5 13 2 34" fill="none" stroke="#dfad83" stroke-width="3" stroke-linecap="round"/><path d="M-2-89c9-27 50-34 63-8 25-4 40 22 26 38 14 26-15 47-35 40-13 19-44 15-53 6-22 16-50 10-62-9-26-1-39-32-15-49-5-23 24-44 46-35 12-10 20-8 30 17Z" fill="#d48fa2" stroke="#967084" stroke-width="2.1"/><path d="M-37-96c18-12 28-7 35 12 15-30 48-25 57-9 24-2 34 20 16 27 11 21-19 32-34 24-20 14-41 8-46 0-16 19-41 1-48-10-24 5-30-18-12-25-1-16 14-23 32-19Z" fill="#eeb0b7"/><path d="M-55-75q5-9 15-5m13-12q8-5 14-1m34-1q10-6 16 0m7 28q9-8 18-5m-88 24q5-7 11-5m23-21q8-8 14-4m-1 35q7-6 14-3m-27-11q-4 4-10 3" fill="none" stroke="#ffded3" stroke-width="3.9" stroke-linecap="round"/><path d="M-48-34q9-6 14-2m84-19q-6 4-11 6m-43 12q-7 3-13 0" fill="none" stroke="#bc7591" stroke-width="2.6" stroke-linecap="round"/></g>'+
' <g id="garden-mushrooms" stroke="#8b5c5a" stroke-width="2" stroke-linejoin="round"><path d="M-17 4l3-15h5l2 14M-3 5l1-26h8L9 5m6-1 2-14h6l3 13" fill="#f8eac8"/><path d="M-29-9q7-18 17-15 10 1 15 15-18 5-32 0Z" fill="#f69b7c"/><path d="M-16-20q7-19 20-19 14 0 21 19-20 7-41 0Z" fill="#da738d"/><path d="M8-8q5-16 14-16 7 1 9 14-9 6-23 2Z" fill="#e9b47f"/><path d="M-5-28h.1m14-4h.1m7 7h.1m8 11h.1m-43-2h.1" fill="none" stroke="#fff1c6" stroke-linecap="round" stroke-width="4"/></g>'+
' <g id="garden-ladybug" stroke="#663f4a" stroke-linejoin="round" stroke-width="2"><path d="M-27 21q0-28 30-43 31 11 23 26Q10 21-27 21Z" fill="#77aa6e" stroke="#4f8055"/><path d="M-18 15Q-1 3 20-9" stroke="#b0cb83"/><circle cx="8" cy="-3" r="8" fill="#59444d"/><path d="M14-9l4-4m-3 10 5 1" fill="none" stroke-linecap="round"/><ellipse cx="-4" cy="3" rx="13" ry="10" transform="rotate(-24 -4 3)" fill="#e97d79"/><path d="M-14 9 7-1" /><g fill="#663f4a" stroke="none"><circle cx="-8" cy="-1" r="2"/><circle cx="-3" cy="7" r="2"/><circle cx="1" cy="-5" r="2"/></g></g>'+
' <g id="garden-windmill" stroke-width="2" stroke-linejoin="round"><path d="M0 9v-41" stroke="#86604e" stroke-width="3"/><path d="M0-29l-21-15q6 21 21 15l-16 18q22-3 16-18l20 15Q12-35 0-29l13-22Q-8-43 0-29Z" fill="#bba5e5" stroke="#7c6599"/><circle cy="-29" r="4" fill="#ffe0a2" stroke="#8a6a78"/></g>'+
' <g id="garden-birdhouse" stroke="#815c55" stroke-width="2" stroke-linejoin="round"><path d="M0 12v-39" stroke-width="4"/><path d="M-18-43 0-56 18-43v24h-36Z" fill="#f6c78e"/><path d="M-25-42 0-62l25 20-5 3L0-54l-20 15Z" fill="#ae789c"/><circle cy="-38" r="6" fill="#6a564d"/><path d="M-4-26h8" stroke-linecap="round"/><path d="M1-41q8-5 12 2-2 6-9 4Z" fill="#8dbab3"/><circle cx="9" cy="-40" r="1" fill="#603d52" stroke="none"/></g>'+
' <g id="garden-picnic" stroke-width="2" stroke-linejoin="round"><path d="M-43 10-27-20l50-1 20 29L7 20Z" fill="#e5a2b1" stroke="#a77988"/><path d="M-34-5 27-6m-67 13L35 6m-51-26L-21 15M0-20l4 39m10-39 12 34" fill="none" stroke="#fbe0ce" stroke-width="3"/><ellipse cx="-4" cy="0" rx="19" ry="11" fill="#fff4d5" stroke="#a98c76"/><path fill="#c89463" stroke="#97694d" fill-rule="evenodd" d="M-20-9a16 10 0 1 1 32 0 16 10 0 1 1-32 0m11 0a5 3 0 1 1 10 0 5 3 0 1 1-10 0Z"/><path fill="#eea9b9" fill-rule="evenodd" d="M-20-11a16 8 0 1 1 32 0 16 8 0 1 1-32 0m11 0a5 3 0 1 1 10 0 5 3 0 1 1-10 0Z"/><path d="M-14-12l3-2m11 1 2 1m4 2 3-1" stroke="#fff2be" stroke-linecap="round"/><path d="M20-18q12-12 14-4 4 9-10 10l-4 6-9-3 1-12q1-4 8-3Z" fill="#aecfba" stroke="#6e9783"/></g>'+
' <g id="garden-observatory" stroke="#625c81" stroke-width="2" stroke-linejoin="round"><path d="M-40 18h80v-30h-80Z" fill="#c3c9d9"/><path d="M-40-12a40 38 0 0 1 80 0Z" fill="#b4a1d3"/><path d="M-22-12q8-23 23-37 9 0 13 2-16 14-24 35Z" fill="#756b9b"/><path d="M-1-32l26-26 8 8L9-25Z" fill="#eed49f"/><path d="M22-59l5-5 13 11-7 6Z" fill="#7e789d"/><path d="M-17 18V7a8 8 0 0 1 16 0v11Z" fill="#ebdda8"/><path d="M8 1h12v9H8Z" fill="#f9ecc2"/><path d="M1-46q-19 3-28 18" fill="none" stroke="#e1d1ee" stroke-width="3" stroke-linecap="round"/></g>'+
' <g id="garden-rainbow" fill="none" stroke-width="6" stroke-linecap="round"><path d="M-52 1a52 52 0 0 1 104 0" stroke="#dc879c"/><path d="M-45 1a45 45 0 0 1 90 0" stroke="#e8bc7e"/><path d="M-38 1a38 38 0 0 1 76 0" stroke="#f6dc98"/><path d="M-31 1a31 31 0 0 1 62 0" stroke="#87b5ab"/><path d="M-24 1a24 24 0 0 1 48 0" stroke="#aba3cc"/><path d="M-56 4h21m70 0h21" stroke="#f8eddb"/></g>'+
' <g id="garden-dragon" stroke="#635479" stroke-width="2" stroke-linejoin="round"><path d="M-15 9q-14-8-26 7-6-5-13 1 10 2 9 9 11-5 18-4l16-6Z" fill="#9caacb"/><path d="M-19 4q-11-23-27-25 8 9 3 19 9-3 17 4m25-3q-2-24 18-37-4 11 3 15-5 6-6 16" fill="#d3a12b" stroke="#8e626e"/><path d="M-26 6q-1-15 15-16 17-1 33 5 12 12-3 23-18 9-35 1Z" fill="#a8a5d5"/><path d="M9 8q-9 2-5 11 10 1 17-7" fill="#f3d2b9" stroke="none"/><path d="M-9-2q-2-13 14-20l4-13 7 11 14-9-2 12q10 5 17 7 4 14-12 16Q8 8-9-2Z" fill="#b9b2df"/><path d="M-9-7q-8-2-13-5m-11-9 2-6m77-1 2-7m5 12 6-1" stroke="#b08352" stroke-linecap="round"/><circle cx="21" cy="-12" r="2.6" fill="#50405b" stroke="none"/><path d="M31-7q4 1 6-1" fill="none" stroke-linecap="round"/><circle cx="23" cy="-5" r="3" fill="#e5a1b5" stroke="none"/></g>'+
'</defs>'+
'<rect width="640" height="390" fill="url(#garden-sky)"/>'+
'<circle cx="531" cy="56" r="98" fill="url(#garden-sun)"/><circle cx="531" cy="56" r="30" fill="#fff3bf"/>'+
'<g fill="#fff8e6" opacity=".78"><path d="M-2 60q21-22 40-10c6-20 39-25 52-6 19-3 33 5 36 16ZM161 53c6-7 22-9 29-5 8-12 34-12 44 0 11-5 25-2 32 5ZM396 83q11-9 26-6c10-14 32-14 39-2 20-6 28 3 33 10Z"/></g>'+
'<path d="M0 169q60-42 126-44 56-3 152 26 78 22 152-13 131-50 210 12v122H0Z" fill="#9abd9a"/><path d="M0 174q92-27 162-12c77 18 129 19 203-4 98-30 167-20 275 17v79H0Z" fill="#87af8e"/>'+
'<path d="M0 199q92-29 172-27 112 19 214 8 178-22 254 11v199H0Z" fill="url(#garden-lawn)"/>'+
'<path d="M0 244q51-52 146-31 40 8 105 5m74-4q144-18 315 27M0 283q115-27 198-23m203-12q115 0 239 32" stroke="#d7df9a" stroke-width="3" opacity=".41" fill="none"/>'+
'<path d="M159 390q43-33 104-67 59-32 63-62 3-28-27-45-14-8-53-15l-36-9 17-2q98 15 114 42 27 42-33 93-48 41-74 65Z" fill="#6e9168" opacity=".42"/>'+
'<path d="M173 390q40-33 95-66 63-35 64-63 2-27-29-44-17-10-56-18l-36-8 17-2q91 13 109 41 24 39-35 91-51 45-74 69Z" fill="url(#garden-path)"/>'+
'<path d="M184 388q34-29 89-63c39-23 54-43 61-62m-96-69q47 10 59 17" fill="none" stroke="#f6dfae" stroke-width="2.5" stroke-linecap="round"/>'+
'<g opacity=".82"><use href="#garden-stone" transform="translate(214 376) scale(1.18)"/><use href="#garden-stone" transform="translate(239 352) scale(.85)"/><use href="#garden-stone" transform="translate(277 334)"/><use href="#garden-stone" transform="translate(319 295) scale(.7)"/><use href="#garden-stone" transform="translate(330 252) scale(.55)"/><use href="#garden-stone" transform="translate(312 223) scale(.5)"/><use href="#garden-stone" transform="translate(285 208) scale(.4)"/></g>'+
'<g transform="translate(70 138)" stroke-linejoin="round">'+
' <ellipse cx="63" cy="78" rx="79" ry="13" fill="#699362" opacity=".3"/>'+
' <path d="M11 41l45-31 45 32v36l-90 2Z" fill="#f3d49f" stroke="#9e8067" stroke-width="2"/>'+
' <path d="m101 43 33-8v32l-33 11Z" fill="#d8b688" stroke="#9e8067" stroke-width="2"/>'+
' <path d="m87 6 12 0v23l-12-6Z" fill="#ab7d6a" stroke="#956c5d" stroke-width="1.5"/>'+
' <path d="m3 40 51-41 48 7 36 30-38 8L55 13 14 47Z" fill="#be7967" stroke="#9b6258" stroke-width="2"/>'+
' <path d="m11 39 43-37 47 7 26 23-24 6-48-28-42 32Z" fill="#d39178"/>'+
' <path d="m63 6 40 29m-29-28 40 26m-28-24 40 22" stroke="#ad6d60" stroke-width="1.5" opacity=".65"/>'+
' <path d="M43 77V54a11 11 0 0 1 22 0v23Z" fill="#698674" stroke="#6d7864" stroke-width="1.8"/>'+
' <path d="M47 76V54a7 7 0 0 1 14 0v22" fill="#7d9a80"/><circle cx="59" cy="65" r="2" fill="#ffe6aa"/>'+
' <rect x="74" y="49" width="14" height="15" rx="2" fill="#a9c6ad" stroke="#7e9479" stroke-width="1.8"/>'+
' <path d="M81 49v14m-7-7h14" stroke="#fff1bc" stroke-width="1.25"/>'+
' <path d="M25 56q4-6 9-6m35 25q15 1 26-1" fill="none" stroke="#fae6bb" stroke-width="2" stroke-linecap="round"/>'+
'</g>'+
'<g opacity=".94"><use href="#garden-fence" transform="translate(-10 224)"/><use href="#garden-fence" transform="translate(54 221) scale(.94)"/><use href="#garden-fence" transform="translate(143 207) scale(.7)"/><use href="#garden-fence" transform="translate(416 220) scale(.72)"/><use href="#garden-fence" transform="translate(499 220) scale(.9)"/><use href="#garden-fence" transform="translate(562 223)"/></g>'+
'<g data-plot="rainbow"><use href="#garden-rainbow" transform="translate(352 145) scale(1.55)"/></g>'+
'<g data-plot="dragon"><use href="#garden-dragon" transform="translate(329 100) scale(.9)"/></g>'+
'<g data-plot="observatory"><use href="#garden-observatory" transform="translate(413 193) scale(.74)"/></g>'+
'<g data-plot="birdhouse"><use href="#garden-birdhouse" transform="translate(193 231) scale(.82)"/></g>'+
'<g data-plot="tree"><use href="#garden-tree" transform="translate(507 190) scale(.88)"/></g>'+
'<g fill="#769e73" opacity=".86"><ellipse cx="33" cy="260" rx="43" ry="17"/><ellipse cx="8" cy="250" rx="32" ry="21"/><ellipse cx="630" cy="257" rx="40" ry="21"/><ellipse cx="605" cy="264" rx="28" ry="12"/></g>'+
 grasses+
'<g data-plot="wings"><use href="#garden-wings" transform="translate(223 140) rotate(-23) scale(.8)"/><use href="#garden-wings" transform="translate(370 169) rotate(19) scale(.62)"/><path d="M191 160q-13-4-22 6m186 12q-9 6-18 4" stroke="#faf1cc" stroke-width="2" stroke-linecap="round" stroke-dasharray="2 5" fill="none"/></g>'+
'<g data-plot="pond"><use href="#garden-pond" transform="translate(522 271) scale(.93)"/></g>'+
'<g data-plot="veggies"><use href="#garden-carrots" transform="translate(112 302)"/></g>'+
'<g data-plot="lantern" transform="translate(365 264)"><ellipse cy="6" rx="13" ry="5" fill="#678564" opacity=".3"/><path d="M0 4v-67q0-8 8-8h13" fill="none" stroke="#846755" stroke-width="4" stroke-linecap="round"/><path d="M1-3v-55" stroke="#b4906d" stroke-width="1.4" stroke-linecap="round"/><use href="#garden-lantern" transform="translate(20 -53) scale(.72)"/></g>'+
'<g data-plot="flowers"><use href="#garden-pot" transform="translate(413 331) scale(.94)"/></g>'+
'<g transform="translate(293 288)" stroke-linejoin="round">'+
' <ellipse cx="4" cy="35" rx="48" ry="12" fill="#50694c" opacity=".33"/>'+
' <path d="M29 12c12-11 24 2 15 10-4 3-11 4-16 1" fill="#faead3" stroke="#986e59" stroke-width="2.1"/>'+
' <path d="M-24 29C-29 14-21-4 0-5c22 0 28 14 24 31l-9 7-34 1Z" fill="url(#garden-fur)" stroke="#986e59" stroke-width="2.3"/>'+
' <path d="M-9 26q-6-13 1-23 14-6 20 9 4 10-2 17Z" fill="#fff2da"/>'+
' <path d="M-28 33c-5-7 6-15 14-11 8 3 11 10 4 14-3 3-14 1-18-3Zm34 2c-8-3-5-12 3-14 9-3 19 4 16 10-2 6-14 6-19 4Z" fill="#f6dfc1" stroke="#986e59" stroke-width="2.2"/>'+
' <path d="M-18-28c-4-7-18-31-11-43 8-12 21 9 22 27l1 15m9 0c0-10 4-39 17-44 13-5 9 15 3 32l-9 14" fill="url(#garden-fur)" stroke="#986e59" stroke-width="2.4"/>'+
' <path d="M-16-35c-6-7-14-25-10-31 4-6 14 14 14 28m20 2c2-11 8-29 13-31 7-2 0 18-5 30" fill="#efaeb1"/>'+
' <path d="M-31-17c0-19 14-26 31-26 19-1 33 8 34 24 2 16-12 23-32 23-19 0-33-7-33-21Z" fill="url(#garden-fur)" stroke="#986e59" stroke-width="2.3"/>'+
' <ellipse cx="-20" cy="-10" rx="6" ry="3" fill="#eca4a2" opacity=".67"/><ellipse cx="22" cy="-10" rx="6" ry="3" fill="#eca4a2" opacity=".67"/>'+
' <g fill="#635042"><ellipse cx="-11" cy="-17" rx="2.75" ry="3.9"/><ellipse cx="13" cy="-17" rx="2.75" ry="3.9"/></g><g fill="#fff9e7"><circle cx="-10" cy="-18" r=".8"/><circle cx="14" cy="-18" r=".8"/></g>'+
' <path d="M-4-12q4-4 9 0l-4 4Z" fill="#ca867e"/><path d="M-5-6q3 4 6-1 3 5 7 1" stroke="#886652" stroke-width="1.5" stroke-linecap="round" fill="none"/>'+
' <path d="M-19 4q18 7 38-1l-2 8q-16 7-34-1Zm34 6 3 14 10-7-8-10Z" fill="#79a499" stroke="#4f736b" stroke-width="1.8"/>'+
' <path d="M-11 6q9 3 17 2" fill="none" stroke="#b2c9af" stroke-width="1.5" stroke-linecap="round"/>'+
'</g>'+
'<path d="M0 359q47 9 78 31H0Zm640-3q-37 13-78 34h78Z" fill="#518d72" opacity=".56"/>'+
 flowers+
'<g data-plot="picnic"><use href="#garden-picnic" transform="translate(143 352) scale(.85)"/></g>'+
'<g data-plot="ladybug"><use href="#garden-ladybug" transform="translate(403 375) scale(.9)"/></g>'+
'<g data-plot="windmill"><use href="#garden-windmill" transform="translate(46 309) scale(.95)"/></g>'+
'<g data-plot="mushrooms"><use href="#garden-mushrooms" transform="translate(528 359) scale(.85)"/></g>'+
'<g transform="translate(589 334) scale(.55)" stroke-linejoin="round"><path d="M-7 3v-13h5l3 13M8 4l3-16 4 2-1 14" fill="#f3deb3" stroke="#937668" stroke-width="1.5"/><path d="M-16-8q5-16 16-11 7 3 9 10-1 4-13 4-11 0-12-3Zm17-5q8-13 17-6 6 4 4 10-13 3-21-4Z" fill="#d88f75" stroke="#a37161" stroke-width="1.5"/><g fill="#ffe3b3"><circle cx="-8" cy="-12" r="2"/><circle cx="-1" cy="-16" r="2.1"/><circle cx="15" cy="-15" r="2"/></g></g>'+
'</svg>';
