/* One whole icon per berry. No filler glyphs: these pictures are countable. */
const strawberry = '<path d="M4.2 7.8C4.4 4 8 4.5 10 5.7c2-1.2 5.6-1.7 5.8 2.1.2 3.9-2.4 8.2-5.8 10.1-3.4-1.9-6-6.2-5.8-10.1Z" fill="#e37686" stroke="#a63856" stroke-width="1.25"/>'+
  '<path d="m10 6-4.2-2.5 3.5.4.7-2.2 1 2.2 3.2-.4L10 6Z" fill="#72a47b" stroke="#386746" stroke-width="1" stroke-linejoin="round"/>'+
  '<path d="M5.9 8.7q.35-2 1.8-2.2" fill="none" stroke="#ffc3a7" stroke-width="1.3" stroke-linecap="round"/>';
const blueberry = '<path d="M10 4.5c4.1 0 6.2 2.4 6.2 6.1s-2.3 6.3-6.2 6.3-6.2-2.6-6.2-6.3 2.1-6.1 6.2-6.1Z" fill="#8d80c2" stroke="#5b467f" stroke-width="1.25"/>'+
  '<path d="m10 5 1.5-2 1.1 2 2.2.6-1.8 1.3.2 1.6L10 7.8 7.2 8.5l.2-1.6-1.8-1.3L8 5l1-2Z" fill="#c4ade1" stroke="#624d85" stroke-width=".85" stroke-linejoin="round"/>'+
  '<path d="M5.8 9.6q-.6 2.3 .6 3.6" fill="none" stroke="#c7afe9" stroke-width="1.3" stroke-linecap="round"/>';
const face = '<g fill="#542a48"><circle cx="8" cy="10.4" r=".65"/><circle cx="12" cy="10.4" r=".65"/></g>'+
  '<path d="M9.1 12.1q.9 1.1 1.8 0" fill="none" stroke="#542a48" stroke-width=".75" stroke-linecap="round"/>';
const seed = '<path d="M8.1 9.8v1m3.8-1v1m-1.9 2v1" stroke="#ffe0ad" stroke-width="1.1" stroke-linecap="round"/>';
export function glyph(x,y,kind='strawberry',small=false) {
  return '<g data-berry="'+kind+'" transform="translate('+x+' '+y+')">'+
    (kind==='blueberry'?blueberry:strawberry)+(small?(kind==='strawberry'?seed:''):face)+'</g>';
}

export function arrayArt(rows,each,split=0) {
  const w=each*20+6,h=rows*22+5,dense=rows>=8||each>=9;
  const contents=Array.from({length:rows},(_,r)=>{
    const lower=split>0&&r>=split;
    const row='<rect width="'+(w-4)+'" height="20" rx="5" x="2" fill="'+(lower?'#efe5f6':'#fae9da')+'"/>';
    const sprites=Array.from({length:each},(_,c)=>glyph(3+c*20,0,lower?'blueberry':'strawberry',dense)).join('');
    return '<g data-berry-row transform="translate(0 '+(2+r*22)+')">'+row+sprites+'</g>';
  }).join('');
  const line=split>0&&split<rows?'<path d="M2 '+(1+split*22)+'H'+(w-2)+'" stroke="#5f5272" stroke-width="1.5" stroke-dasharray="3 2"/>':'';
  const scale=rows<=5&&each<=6?1.66:1.15;
  return '<svg aria-hidden="true" focusable="false" viewBox="0 0 '+w+' '+h+'" width="'+Math.round(w*scale)+'" height="'+Math.round(h*scale)+'">'+contents+line+'</svg>';
}

export function basketArt(count) {
  // Real games need at most ten per basket. Allow more without truncating
  // when the player deliberately fills one basket unevenly.
  const cols=Math.max(5,Math.ceil(count/2)), w=cols*20;
  const sprites=Array.from({length:count},(_,i)=>{
    const row=Math.floor(i/cols);
    const inRow=Math.min(cols,count-row*cols);
    return glyph((i%cols+(cols-inRow)/2)*20,row*20,'strawberry',true);
  }).join('');
  return '<svg class="berry-basket-fruit" aria-hidden="true" focusable="false" viewBox="0 0 '+w+' '+(count>5?40:20)+'">'+sprites+'</svg>';
}
