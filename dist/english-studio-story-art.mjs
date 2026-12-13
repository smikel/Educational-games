// All paths are local drawings. Only enumerated choices, not user text,
// reach the SVG. Selection names and the current scene are voiced by the UI.
const sun='<g fill="#ffdb74"><circle cx="169" cy="31" r="17"/><path stroke="#fff3ba" stroke-width="3" d="M169 6v-3m0 53v4m-25-29h-5m55 0h5m-48-18-3-3m39 39 3 3m-39-3-3 3m39-39 3-3"/></g>';
const moon='<path fill="#fff1bd" d="M173 8a21 21 0 1 0 14 34A20 20 0 0 1 173 8Z"/>';
const stars=[[25,19],[73,29],[108,9],[128,43],[195,18],[213,39],[246,9],[288,25]].map(([x,y])=>
  '<path fill="#ffe9a4" transform="translate('+x+' '+y+')" d="M0-5 1-1 4 0 1 1 0 5-1 1-4 0-1-1Z"/>').join('');
const cloud='<path d="M0 10q-1-9 9-9 6-16 22-6 15-8 18 6 10 0 11 10Z"/>';
const clouds='<g fill="#ffffff" opacity=".8"><g transform="translate(20 26)">'+cloud+'</g><g transform="translate(219 17) scale(.72)">'+cloud+'</g></g>';
const rain='<g fill="#708498"><g transform="translate(8 13) scale(1.5)">'+cloud+'</g><g transform="translate(106 20) scale(1.6)">'+cloud+'</g><g transform="translate(235 10) scale(1.3)">'+cloud+'</g></g>'+
  '<path stroke="#f6fbfd" stroke-width="2.4" d="M19 40l-5 10m30-8-5 10m23-6-5 10m35-14-5 10m40 0-5 10m26-19-5 10m35-12-6 12m24-8-6 12m36-22-5 10m37-14-6 12m38-2-5 10m-156 36-6 12m28-27-5 10m25 10-5 10M27 76l-5 10m36-13-5 10"/>';
const blush='<g fill="#f6978c" opacity=".67"><ellipse cx="-18" cy="5" rx="5" ry="3"/><ellipse cx="18" cy="5" rx="5" ry="3"/></g>';

function pip(pose) {
  const shy=pose===1, bold=pose===0;
  const head=shy?-39:-53;
  const ears=shy?'M-16-10C-57-6-45-36-17-23L-6-13M15-10C55-5 47-36 17-23L6-13':
    'M-17-12Q-33-52-18-52Q-5-52-4-13M6-13'+(bold?'Q6-52 20-52Q33-52 17-11':'Q33-47 41-30Q46-18 17-11');
  const mouth=shy?'M-5 13q5-6 10 0':bold?'M-6 9q6 9 12 0':'M-3 10h6';
  return '<g transform="translate(78 141)" stroke="#50364b" stroke-width="2.2" fill="#fff5df">'+
    '<ellipse cy="2" rx="38" ry="6" fill="#152f45" stroke="none" opacity=".24"/>'+
    '<ellipse cx="-10" cy="-1" rx="10" ry="5"/><ellipse cx="13" cy="-1" rx="10" ry="5"/>'+
    '<circle cx="-20" cy="-11" r="8"/><path fill="#e36564" d="M-18-7Q-22-31-8-38H10Q22-30 19-7Q0-1-18-7Z"/>'+
    '<path d="m-13-29 23 21" stroke="#ffd583" stroke-width="4"/>'+
    (bold?'<path d="M16-22Q30-42 35-33Q39-23 20-15Z"/>':'<ellipse cx="14" cy="-15" rx="6" ry="7"/>')+
    '<ellipse cx="-15" cy="-16" rx="6" ry="7"/>'+
    '<g transform="translate(0 '+head+')"><path d="'+ears+'"/>'+
    '<path stroke="#faac99" stroke-width="6" d="'+(shy?'M-18-18q-11-4-16 0M18-18q11-4 16 0':
      'M-16-22l-4-22'+(bold?'M15-22l4-22':'M15-22l17-6'))+'"/>'+
    '<path d="M-26 3Q-28-20 0-20Q28-20 26 3Q25 21 0 21Q-25 21-26 3Z"/>'+blush+
    '<g fill="#402f45" stroke="none"><ellipse cx="-9" cy="0" rx="2.7" ry="3.7"/><ellipse cx="12" cy="0" rx="2.7" ry="3.7"/><path d="M-2 4h6L1 7Z"/></g>'+
    '<path d="'+mouth+'" fill="none"/>'+
    (shy?'<path fill="none" d="M-14-7l7-3m17 0 7 3"/><path fill="#8fdaef" d="M-29-8q-9 14 0 14t0-14Z"/>':'')+
    '</g></g>';
}

function woods(night,event) {
  const hills=night?['#515783','#38426a','#25545e','#438276']:['#acd9b2','#79b998','#377965','#74b461'];
  const trees=[[13,6,1.35],[55,34,.9],[115,32,.8],[207,30,.85],[276,11,1.1],[314,4,1.35]].map(([x,y,s],i)=>
    '<g transform="translate('+x+' '+y+') scale('+s+')"><path stroke="'+hills[1]+'" stroke-width="7" d="M0 44v53"/><path fill="'+hills[1+i%2]+'" d="M0 0-20 37h8l-17 29h58L12 37h8Z"/></g>').join('');
  let bug='';
  if (event===0) bug='<g transform="translate(235 75)" stroke="#513957" stroke-width="2">'+
    '<circle r="32" fill="#ffe380" opacity=".2" stroke="none"/><ellipse fill="#e1f6ff" cx="-15" cy="-7" rx="14" ry="8" transform="rotate(22)"/>'+
    '<ellipse fill="#e1f6ff" cx="15" cy="-7" rx="14" ry="8" transform="rotate(-22)"/>'+
    '<ellipse fill="#ffe784" cy="9" rx="10" ry="15"/><path d="M-8 6h16M-6-14l-5-8M5-14l5-8"/>'+
    '<circle fill="#ffc983" cy="-6" r="12"/><path d="M-5-8v1m10-1v1M-3-3q3 4 6 0" stroke-width="2.2" fill="none"/></g>';
  if (event===1) bug='<ellipse cx="235" cy="99" rx="40" ry="24" fill="#23304f"/>'+
    '<g fill="#ffe478"><ellipse cx="225" cy="92" rx="6" ry="8"/><ellipse cx="245" cy="92" rx="6" ry="8"/></g>'+
    '<path stroke="#413653" stroke-width="4" d="M224 92v2m20-2v2"/>';
  return '<path d="M0 72Q64 40 115 74Q152 48 220 70T320 64V162H0Z" fill="'+hills[0]+'"/>'+trees+
    '<path d="M0 101Q96 93 151 103T320 95V162H0Z" fill="'+hills[2]+'"/>'+
    '<path d="M159 99Q219 105 176 122T232 162H92Q93 140 150 124T145 99Z" fill="'+(night?'#8f83a7':'#efd59d')+'"/>'+
    bug+'<path d="M177 130Q177 94 216 109Q216 95 230 107Q249 98 251 115Q280 97 291 129Z" fill="'+hills[3]+'"/>'+
    '<path d="M0 162V126q12-14 26 0 8-33 25 10l7 26Zm222 0q27-49 54-20 10-36 44-25v45Z" fill="'+hills[1]+'"/>';
}

function shore(rough,event) {
  const sea='<path d="M0 57H320V162H0Z" fill="#58b3c9"/><path d="M0 69h44m26-1h19m40 8h50m25-9h13m58 23h37M35 96h49m36 4h24m50 11h53m8 14h38" stroke="#a5ecf3" stroke-width="3"/>';
  const waves='<path fill="#337b9b" d="M0 98Q34 36 78 65Q49 72 91 103Q127 40 169 66Q138 73 175 108Q233 34 264 75Q241 65 269 101Q301 68 320 81V162H0Z"/>'+
    '<path fill="none" stroke="#fff8eb" stroke-width="6" d="M9 86Q44 44 78 65Q65 71 68 78M110 78Q146 51 169 66Q154 70 158 78M202 79Q243 48 264 75Q249 69 257 84M288 92Q303 77 318 82"/>';
  const jetty='<path stroke="#694652" stroke-width="8" d="M157 126v21m48-38v23"/><path d="M78 141 179 97H222L113 150Z" fill="#bc855f" stroke="#694652" stroke-width="3"/>'+
    '<path stroke="#805541" stroke-width="2" d="M102 131l37 5m-15-15 41 3m-19-13 43 2m-22-11 41 1"/>';
  const boat='<g transform="translate('+(event===0?'239 104)':'275 63) scale(.42)')+'" stroke="#4f3b51" stroke-width="2">'+
    '<path stroke-width="4" d="M-2-7V-56"/><path fill="#fff5cc" d="M-7-51-35-15H-7ZM3-42V-15H31Z"/>'+
    '<path fill="#f27365" d="M-2-59h25L-2-47ZM-39-10H40L28 5H-23Z"/>'+
    '<path d="M-30 10h61" stroke="#d6f9ff" stroke-width="3"/></g>';
  return sea+(rough?waves:'')+(event!==undefined?jetty:'')+(event===0||event===1?boat:'')+
    '<path fill="#f5d69c" d="M0 105Q83 108 124 138T215 145Q262 137 320 149V162H0Z"/>'+
    '<path stroke="#b58264" stroke-width="3" d="M16 130h5m7-7h6m102 23h12m132 7h5"/>';
}

function orchard(event) {
  const tree='<path fill="#926149" d="M227 123 235 32 247 52 253 125ZM240 76 213 54 244 69 269 43 243 84"/>'+
    '<path fill="#48845f" d="M208 72q-35-11-12-39 0-22 27-22 23-23 40 0 29-5 30 23 24 26-9 41-33 12-50-3-12 15-26 0Z"/>'+
    '<path stroke="#7d5246" stroke-width="6" fill="none" d="M237 90 202 64 182 65m17-1-5-11M242 80l26-27"/>'+
    '<g fill="#ff8c69"><circle cx="254" cy="44" r="6"/><circle cx="279" cy="30" r="6"/><circle cx="225" cy="25" r="6"/></g>';
  const kite='<g transform="translate('+(event===1?'186 58) rotate(-32)':'139 30) rotate(14)')+'" stroke="#763b60" stroke-width="2">'+
    '<path fill="none" d="M0 26q-13 16 2 21t-3 22"/><path fill="#ee6c93" d="M0-21 20-4 0 26-20-4Z"/>'+
    '<path fill="#fff0a1" d="M0-21V-4H-20ZM0 26V-4H20Z"/><path fill="#d68fec" d="m-8 36 14-4v11Z"/></g>';
  return '<path d="M0 97Q58 60 149 88T320 72V162H0Z" fill="#9ece7e"/>'+tree+
    '<path d="M0 125Q53 109 173 125T320 115V162H0Z" fill="#68ab63"/>'+
    (event===0||event===1?kite:'')+
    '<g fill="#fff5c6"><circle cx="19" cy="135" r="4"/><circle cx="33" cy="141" r="4"/><circle cx="260" cy="146" r="4"/><circle cx="281" cy="137" r="4"/></g>';
}

// null means an undecided layer. Controls change physical forms, not only
// colour: star shapes, waves, rain, distance, concealment, pose and ears.
export function sceneArt(year,place,setting,pose) {
  if (![3,4].includes(year)||!['wood','shore','orchard'].includes(place)||
      ![null,0,1].includes(setting)||![null,0,1].includes(pose)) throw new RangeError('Unknown picture layer');
  const event=year===4?setting:undefined;
  const night=place==='wood' && (year===4||setting===1);
  const storm=year===3 && place==='orchard' && setting===1;
  const sky=night?'#333462':storm?'#b0c3d6':'#a3def0';
  const light=night?stars+moon:storm?rain:(year===3 && setting===0?sun:'')+clouds;
  const land=place==='wood'?woods(night,event):place==='shore'?shore(year===3 && setting===1,event):orchard(event);
  return '<svg aria-hidden="true" viewBox="0 0 320 162" stroke-linejoin="round" stroke-linecap="round">'+
    '<rect width="320" height="162" fill="'+sky+'"/>'+light+land+pip(pose)+'</svg>';
}
