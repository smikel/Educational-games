// The SVG is built from fixed shapes and two fixed counts, never from a draft.
function night(paws) {
  const marks=paws?[0,1,2].map(i=>`<g transform="translate(${164+i*29} ${116-i*9}) rotate(48)" fill="#693e54">
    <ellipse rx="6.5" ry="5"/><circle cx="-6" cy="-6" r="2.5"/><circle cy="-9" r="2.5"/><circle cx="6" cy="-6" r="2.5"/>
    </g>`).join(''):`<path fill="#ffd960" stroke="#774732" stroke-width="1.3" d="M168 117Q171 96 221 95Q212 119 168 117Z"/>
    <path d="M157 121L209 100M183 111L186 104M193 107L205 108" fill="none" stroke="#774732" stroke-width="2"/>`;
  return `<rect width="320" height="134" fill="#38446f"/>
    <circle cx="257" cy="30" r="19" fill="#fff2b9"/>
    <path d="M0 71Q33 25 88 67T193 61Q248 25 320 66V134H0Z" fill="#567b78"/>
    <path d="M0 96Q119 77 320 89V134H0Z" fill="#2d545a"/>
    <path d="M46 136Q101 109 116 90H175Q221 101 320 109V134H46Z" fill="#edd5be"/>
    <g stroke="#eedbb4" stroke-width="8" stroke-linecap="round">
      <path d="M0 58H279M0 79H279M66 42V96M211 42V96M80 79L196 58M18 45V94M255 49V93"/>
      <path d="M96 48V87M124 48V87M152 48V87M180 48V87" stroke="#d6b499" stroke-width="6"/>
    </g>
    <path d="M192 63h16v6h-16Z" fill="#684a56"/>
    <g fill="#fff2b9">${[[40,24],[85,10],[142,34],[191,17],[298,22]].map(([x,y])=>`<path transform="translate(${x} ${y})" d="M0 -5L1 -1L5 0L1 1L0 5L-1 1L-5 0L-1 -1Z"/>`).join('')}</g>
    ${marks}`;
}

function counts(bars) {
  function row(day,n,y) {
    const symbol=`<g stroke="#603352" stroke-width="1.25" fill="#f4a44c">
      <path d="M0 -4C-11 -18 -17 -4 -8 1C-13 8 -4 15 0 5C4 15 13 8 8 1C17 -4 11 -18 0 -4Z"/>
      <path d="M0 6V-5L4 -10M0 -5L-4 -10" stroke-width="2"/>
    </g>`;
    const drawing=bars ? `<rect y="-10" width="${30*n}" height="20" rx="2" fill="#386b69"/>` :
      Array.from({length:n},(_,i)=>`<g transform="translate(${i*30+15} 0)">${symbol}</g>`).join('');
    return `<g transform="translate(85 ${y})"><text x="-76" y="6">${day}</text>${drawing}
      <text x="${n*30+7}" y="6">${n}</text></g>`;
  }
  return `<rect width="320" height="134" fill="#eff5dd"/>
    <g font-size="17" font-family="system-ui,sans-serif" fill="#1d4545">
      <text x="9" y="24" font-weight="bold">Butterflies · invented counts</text>
      ${row('Mon',3,51)}${row('Fri',6,87)}
      <text x="9" y="122" font-size="15">${bars?'Number of butterflies':'One picture = one butterfly'}</text>
    </g>`;
}

function garden(nearFlowers) {
  return `<rect width="320" height="134" fill="#c5dfaa"/>
    <path d="M135 0H188V134H135Z" fill="#f6d9ae"/>
    <path d="M140 0V134M183 0V134" fill="none" stroke="#b79970" stroke-width="2" stroke-dasharray="4 5"/>
    <text transform="translate(168 89) rotate(-90)" fill="#67411c" font-size="19" font-family="system-ui,sans-serif">Path</text>
    <g fill="#468167"><circle cx="69" cy="41" r="32"/><circle cx="93" cy="47" r="23"/><circle cx="43" cy="51" r="22"/></g>
    <path d="M68 67V46M68 52L49 35M68 56L87 38" stroke="#bdd99b" stroke-width="4" fill="none"/>
    <g>${[[219,43],[250,28],[278,48],[243,63],[298,22]].map(([x,y])=>`<g transform="translate(${x} ${y})" fill="#c95473">
      <circle cy="-6" r="6"/><circle cy="6" r="6"/><circle cx="-6" r="6"/><circle cx="6" r="6"/><circle r="5" fill="#fff0a8"/></g>`).join('')}</g>
    <g transform="translate(${nearFlowers?215:31} 92)" stroke="#653937" stroke-width="3">
      <rect width="72" height="24" rx="3" fill="#e09a68"/>
      <path d="M0 12H72M8 -4V28M64 -4V28"/>
    </g>`;
}

export function pageArt(brief,picture) {
  const render={story:night,report:counts,proposal:garden}[brief.id];
  return '<svg viewBox="0 0 320 134" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'+render(Boolean(picture))+'</svg>';
}
