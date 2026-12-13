// Original miniatures for Picture Studio. The only markup below comes from
// local drawings and integer frame numbers, never typed or downloaded text.
const cloud = '<path fill="#fffcf3" d="M16 54a12 12 0 0 1 8-23 18 18 0 0 1 35-2 14 14 0 0 1 20 9 9 9 0 0 1-1 18Z"/>';
const sun = '<circle cx="49" cy="48" r="23" fill="#ffd062"/><path stroke="#bc7821" stroke-width="4" d="M49 9v8m0 63v8M10 48h8m62 0h8M21 20l6 6m44 44 6 6M21 76l6-6m44-44 6-6"/>';
const face = '<g fill="#393240" stroke="none"><circle cx="40" cy="48" r="3.1"/><circle cx="60" cy="48" r="3.1"/><ellipse cx="33" cy="54" rx="5" ry="3" fill="#ffb5aa"/><ellipse cx="67" cy="54" rx="5" ry="3" fill="#ffb5aa"/></g><path d="M46 53q4 6 8 0"/>';
const flowerHead = '<path d="M50 16a10 10 0 1 1 15 12 10 10 0 1 1 1 19 10 10 0 1 1-16 13 10 10 0 1 1-16-13 10 10 0 1 1 1-19 10 10 0 1 1 15-12Z" fill="#ff9cac"/><circle cx="50" cy="37" r="12" fill="#ffdc77"/>';
const stem = '<path stroke="#417c4e" stroke-width="5" d="M50 85V43"/><path fill="#69b878" d="M50 75Q25 79 23 57q21-1 27 18Zm0-7q23 3 26-16-18 0-26 16Z"/>';
const splash = '<path d="M7 70q5-10 24-9 18-13 42-3 26 3 15 16-7 9-33 6-6 6-22 2-32 0-26-12Z" fill="#75c9df"/><path stroke="#effaff" d="M19 70h15m24 3h14"/>';
const rain = '<path d="M28 61l-5 11m27-11-5 11m26-11-5 11" stroke="#2b81a0" stroke-width="4"/>';
const objects = {
  bunny: '<path fill="#fff7e7" d="M32 34Q18 2 36 6q8 1 11 24h7Q58 2 69 6q13 2 0 28 25 27-3 37-12 5-32 0-29-10-2-37Z"/><path stroke="#f6b9ac" stroke-width="4" d="M35 15l4 13m25-13-4 13"/>' + face,
  cat: '<path fill="#efb067" d="M24 39l1-24 20 12h11l18-12 2 25q21 39-26 38-44 0-26-39Z"/><path d="M47 28l3 8 4-8" fill="#b97046"/>' + face + '<path d="M16 55l10 2m-11 6 11-2m58-6-10 2m11 6-11-2"/>',
  frog: '<path fill="#81c679" d="M25 43a14 14 0 1 1 24-12h2a14 14 0 1 1 24 12c22 40-74 40-50 0Z"/><circle fill="#fff" cx="35" cy="34" r="10"/><circle fill="#fff" cx="65" cy="34" r="10"/><path d="M35 34h.2m30 0h.2" stroke-width="6"/><path d="M33 50q17 15 34 0"/>',
  shell: '<path fill="#ffb49e" d="M34 78 11 48Q4 35 20 30q1-15 17-13 12-14 25 0 16-2 18 13 16 4 9 18L66 78Z"/><path d="M20 30l20 42m-3-55 9 55m16-55-9 55m27-42L59 72M33 78h34" stroke="#9d5454"/>',
  feather: '<path fill="#99bbf7" d="M24 71q-1-28 12-39l-1 13 12-22Q57 13 80 9q3 20-5 32L55 52l12-1Q49 73 24 71Z"/><path d="M14 85l54-61"/>',
  acorn: '<path d="M20 42q-3 30 29 44 30-9 31-44Z" fill="#e3a364"/><path d="M49 25q-2-10 11-15M16 44q0-25 34-25 33 0 34 25Z" stroke="#674537" fill="#996040"/><path d="M32 54q0 10 12 15" stroke="#ffdd9b"/>',
  puddle: splash + '<path fill="#74cde2" d="M49 18q22 30 1 30-20 0-1-30Z"/>',
  flower: stem + '<g transform="translate(7 5) scale(.86)">' + flowerHead + '</g>',
  book: '<path fill="#8a87cb" d="M9 25h82v53H9Z"/><path fill="#fffae8" d="M14 19q24-5 36 5 12-10 36-5v51q-24-3-36 4-15-7-36-4Z"/><path d="M50 24v50M23 34h17m-17 9h17m-17 9h13m25-18h16m-16 9h16m-16 9h12"/>',
  cup: '<path d="M74 45Q101 42 84 64H71" fill="#fff7e8"/><path fill="#f1a5b0" d="M18 40h58l-4 23Q69 79 46 79 23 79 20 65Z"/><path d="M35 32q8-5 0-11t1-11m19 22q8-5 0-11t1-11" stroke="#76627a"/><path fill="#fff4dc" stroke="none" d="M47 58c-6-12-18 0 0 8 17-9 6-20 0-8Z"/>',
  kite: '<path d="M50 61q25 6 12 16t13 10"/><path d="M50 5 82 30 50 65 18 30Z" fill="#ef8499"/><path d="M50 5v25H18ZM50 65V30h32Z" fill="#ffdd74"/><path d="m55 70 15 1-2 11Z" fill="#8fb0d9"/>',
  moon: '<path fill="#ffda82" d="M71 12C35 4 5 58 40 77 61 89 84 76 87 56 51 69 38 28 71 12Z"/><path fill="#ffce58" d="m73 20 4 8 8 3-8 4-4 8-4-8-8-4 8-3Z"/>',
  sun,
  paint: '<path fill="#f5c271" d="M22 47Q8 73 28 81l26-10 13-23Z"/><path d="m38 52 31-39q11-10 17 2L57 61Z" fill="#69b9bb"/><path d="M34 57q-11 17-20 11 2 25 27 17 11-4 13-14Z" fill="#bd8ac8"/><path d="m38 51 18 14" stroke="#eee7d9" stroke-width="6"/>',
  snow: '<g stroke="#3978a5" stroke-width="5"><path d="M50 9v82M14 30l72 40M14 70l72-40M39 17l11 11 11-11M39 83l11-11 11 11M18 43l15-3-3-14M18 57l15 3-3 14M81 43l-15-3 3-14M81 57l-15 3 3 14"/></g>',
  medal: '<path d="M19 10h17l15 31 12-31h18L60 48H39Z" fill="#83afe0"/><circle cx="50" cy="60" r="25" fill="#ffce5c"/><path fill="#fff1a8" d="m50 43 6 11 12 2-9 8 2 12-11-6-11 6 2-12-9-8 12-2Z"/>',
  torch: '<path d="M36 44h28v42H36Z" fill="#95abdf"/><path d="M26 30h48l-9 19H35Z" fill="#6c7fae"/><path d="M50 20V7M31 22l-7-12m45 12 7-12" stroke="#bf7118" stroke-width="5"/><circle cx="50" cy="61" r="4" fill="#ffdd82"/>',
  envelope: '<rect x="9" y="23" width="82" height="54" rx="5" fill="#fff8e6"/><path d="m9 73 33-27h16l33 27M9 25l41 32 41-32" fill="#ffe8a2"/><circle cx="50" cy="54" r="6" fill="#e57878"/>',
  magnifier: '<path stroke-width="10" d="m60 60 21 21"/><circle cx="40" cy="40" r="28" fill="#a8deee" stroke-width="6"/><path stroke="white" stroke-width="5" d="M25 37q0-9 12-11"/>'
};

export const labels = {
  bunny:'Rabbit', cat:'Cat', frog:'Frog', shell:'Seashell', feather:'Feather', acorn:'Acorn',
  puddle:'Drop over a puddle', flower:'Flower', book:'Open book', cup:'Steaming cup', kite:'Kite',
  moon:'Crescent moon', sun:'Sun', paint:'Paintbrush', snow:'Snowflake', medal:'Medal',
  torch:'Torch', envelope:'Envelope', magnifier:'Magnifying glass'
};

function panel(theme, i) {
  switch (theme) {
    case 'weather':
      return [sun, '<g transform="translate(20 -3) scale(.75)">' + sun + '</g>' + cloud, cloud + rain][i];
    case 'flower':
      return '<path fill="#a27452" d="M15 90q35-17 70 0Z"/>' + [
        '<g transform="translate(22 45) scale(.55)">' + stem + '</g>',
        stem + '<ellipse cx="50" cy="40" rx="9" ry="13" fill="#f6aabe"/>', objects.flower][i];
    case 'balloon':
      return '<path d="M50 65q8 10 0 24"/><ellipse cx="50" cy="' + [54,44,36][i] + '" rx="' +
        [10,19,27][i] + '" ry="' + [11,21,29][i] + '" fill="#f7929e"/><path d="m50 65-5 6h10Z" fill="#da7286"/>';
    case 'harbour': {
      const boat = '<path fill="#e89772" d="M12 63h76L71 81H28Z"/><path fill="#fff6e0" d="M47 12v43H18ZM55 22v33h24Z"/>';
      return '<path d="M3 47H97M3 84q10 8 19 0t19 0 19 0 19 0 18 0" stroke="#68a9c2"/>' +
        '<g transform="translate(' + [35,20,0][i] + ' ' + [28,18,0][i] + ') scale(' + [.30,.60,1][i] + ')">' + boat + '</g>';
    }
    case 'egg':
      return [
        '<ellipse cx="50" cy="51" rx="28" ry="36" fill="#fff9ec"/>',
        '<ellipse cx="50" cy="51" rx="28" ry="36" fill="#fff9ec"/><path d="m49 15-9 17 14 12-12 11 14 14"/>',
        '<circle cx="50" cy="44" r="28" fill="#f6cb52"/><path fill="#fff9ec" d="m19 57 14 8 10-10 12 10 12-10 14 2q-29 58-62 0Z"/><path d="M39 36h.4m21 0h.4" stroke-width="6"/><path fill="#ef8b48" d="M44 45h12l-6 7Z"/>'
      ][i];
    case 'sky':
      return '<circle fill="#ffce64" cx="50" cy="' + [66,48,22][i] + '" r="17"/><path fill="#83c49b" d="M2 64q26-19 53 1 25-14 43-1V96H2Z"/>';
  }
}

export function studioArt(id) {
  const [theme, i] = id.split(':');
  const drawing = i == null ? objects[id] : panel(theme, Number(i));
  if (!drawing) throw new Error('Unknown studio picture: ' + id);
  return '<svg aria-hidden="true" viewBox="0 0 100 100" fill="none" stroke="#514157" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">' + drawing + '</svg>';
}
