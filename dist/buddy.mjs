const accessories = Object.freeze({ maths:'Coral scarf', spelling:'Golden crown', match:'Mint bow', pattern:'Star glasses', columns:'Flower clip', fractions:'Trail badge', clock:'Pocket watch', workshop:'Pencil pin', sleuth:'Detective cap', map:'Compass pin', clause:'Book badge', safari:'Binoculars', stitch:'Patchwork heart', market:'Market basket', press:'Press badge', chance:'Lucky clover', studio:'Camera pin', berries:'Strawberry pin', measures:'Ruler pin', 'data-lab':'Graph badge', 'area-lab':'Tile badge', 'solid-lab':'Cube charm', 'place-lab':'Digit badge', 'angle-lab':'Angle badge', 'number-machines':'Machine pin', 'map-maker':'Map badge', 'plan-lab':'Plan badge', 'info-quest':'Magnifier pin', 'story-sounds':'Poetry pin', 'word-builders':'Puzzle pin', 'paragraph-garden':'Daisy pin', 'dialogue-studio':'Speech bubble pin', 'text-trails':'Bookmark charm', 'spelling-studio':'Letter pin', post:'Envelope charm', sentences:'Quill charm', 'word-garden':'Sprout clip' });
const idList = Object.keys(accessories);
const saturate = (n, max = 999999) => Number.isSafeInteger(n) ? Math.max(0, Math.min(n, max)) : 0;
export const outfitNames = accessories;
export function loadBuddy(value) {
  try {
    const data = typeof value === 'string' ? JSON.parse(value) : value;
    const closet = idList.filter(id => data?.closet?.includes?.(id) && Array.isArray(data.closet));
    return { mood:0, carrots:saturate(data?.carrots), stars:saturate(data?.stars), closet, outfit:closet.includes(data?.outfit) ? data.outfit : '' };
  } catch { return { mood:0, carrots:0, stars:0, closet:[], outfit:'' }; }
}
export function answerBuddy(state, correct) {
  if (typeof correct !== 'boolean') return state;
  return { ...state, mood:Math.max(-2, Math.min(3, state.mood + (correct ? 1 : -1))), carrots:saturate(state.carrots + Number(correct)) };
}
export function finishBuddy(state, route, result, {awardStar = true} = {}) {
  const perfect = route === 'spelling' ? result?.won === true
    : route === 'match' ? result?.pairs > 0 && result.turns === result.pairs
    : result?.total > 0 && result.firstTry === result.total;
  const unlocked = perfect && idList.includes(route) && !state.closet.includes(route) ? route : '';
  return {
    state: { ...state, stars:saturate(state.stars + Number(awardStar)), closet:unlocked ? [...state.closet, unlocked] : state.closet, outfit:unlocked || state.outfit },
    unlocked
  };
}
export function dressBuddy(state, outfit) {
  return outfit === '' || state.closet.includes(outfit) ? { ...state, outfit } : state;
}
export function buddyExpression(mood) {
  if (mood >= 3) return 'thrilled';
  if (mood === 2) return "happy";
  if (mood === 1) return "pleased";
  if (mood === 0) return 'calm';
  return mood === -1 ? 'disappointed' : 'sad';
}
