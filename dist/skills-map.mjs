export const skillStatuses = Object.freeze({
  playable:'Game ready',
  partial:'Partly covered',
  gap:'Game still to build',
  together:'Practise together'
});
export const curriculumSources = Object.freeze([
  ['Australian Curriculum Years 3–4', 'https://www.australiancurriculum.edu.au/media/7160/primary_scope_and_sequence_years_3-4.pdf'],
  ['Australian Curriculum Years 5–6', 'https://www.australiancurriculum.edu.au/media/7163/primary_scope_and_sequence_years_5-6.pdf'],
  ['NSW Mathematics outcomes', 'https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/outcomes'],
  ['NSW English outcomes', 'https://curriculum.nsw.edu.au/learning-areas/english/english-k-10-2022/outcomes']
].map(Object.freeze));

export function groupSkills(rows, filter = 'all') {
  const strands = new Map();
  for (const row of rows) {
    if (filter === 'play' && !(row.status === 'playable' || row.status === 'partial' && row.games.length)) continue;
    if (filter === 'next' && row.status === 'playable') continue;
    if (!strands.has(row.strand)) strands.set(row.strand, []);
    strands.get(row.strand).push(row);
  }
  return strands;
}

export function coverageCounts(rows) {
  const counts = {playable:0,partial:0,gap:0,together:0};
  for (const row of rows) {
    if (Object.hasOwn(counts,row.status)) counts[row.status]++;
  }
  return counts;
}

export function validateSkillRows(rows, { year, gameTitles, gameYear }) {
  if (!Array.isArray(rows) || rows.length === 0) return ['Missing year ' + year + ' concepts'];
  const seen = new Set();
  const problems = [];
  for (const row of rows) {
    const id = row?.id;
    if (!/^[a-z0-9-]+$/.test(id ?? '') || seen.has(id)) problems.push('Missing or duplicate ID: ' + id);
    seen.add(id);
    if (!row?.concept?.trim() || !row?.strand?.trim() || !row?.practice?.trim())
      problems.push(id + ': missing concept, strand, or specific practice');
    if (!Array.isArray(row?.evidence) || row.evidence.length === 0 ||
      row.evidence.some(x => typeof x !== 'string' || !x.trim())) problems.push(id + ': missing syllabus reference');
    if (!row || !Object.hasOwn(skillStatuses,row.status) || !Array.isArray(row.games)) {
      problems.push(id + ': bad status or games');
      continue;
    }
    if ((row.status === 'gap' || row.status === 'together') && row.games.length > 0)
      problems.push(id + ': a gap or adult-led row must not imply an available game');
    if (row.status === 'playable' && !row.games.some(route => gameYear(route,year) === year))
      problems.push(id + ': playable requires a game targeting this year');
    for (const route of row.games)
      if (!Object.hasOwn(gameTitles,route) || route === 'skills' || route === 'garden' || !gameYear(route,year))
        problems.push(id + ': unavailable game ' + route);
  }
  return problems;
}

export function mountSkills(host, {year, catalogue, gameTitles, gameYear}) {
  const d = host.ownerDocument;
  const make = (tag, cls, text) => {
    const el = d.createElement(tag);
    if (cls) el.className = cls;
    if (text) el.textContent = text;
    return el;
  };
  const root = make('section','skills-map');
  root.setAttribute('aria-label','Year ' + year + ' syllabus map');
  const intro = make('p','skills-intro','Pick something to practise. This map shows which games exist, not what a learner has mastered.');
  const subjectRow = make('div','skills-controls skills-subject');
  subjectRow.setAttribute('role','group');
  subjectRow.setAttribute('aria-label','Subject');
  const filterRow = make('div','skills-controls');
  filterRow.setAttribute('role','group');
  filterRow.setAttribute('aria-label','What to show');
  const count = make('p','skills-summary');
  count.setAttribute('role','status');
  const list = make('div','skills-strands');
  const sources = make('details','skills-sources');
  sources.append(make('summary','','Curriculum sources'));
  for (const [label,url] of curriculumSources) {
    const item = make('a','',label);
    item.href = url;
    sources.append(item);
  }
  let subject = 'Maths', filter = 'all';
  const subjectButtons = new Map(), filterButtons = new Map();
  const buildSwitch = (container, buttons, value, label, change) => {
    const b = make('button','outline-btn',label);
    b.type = 'button';
    b.addEventListener('click',()=>{ change(value); paint(); });
    buttons.set(value,b);
    container.append(b);
  };
  for (const name of ['Maths','English']) buildSwitch(subjectRow,subjectButtons,name,name,n=>{subject=n;});
  for (const [value,label] of [['all','All skills'],['play','Play now'],['next','Still to cover']])
    buildSwitch(filterRow,filterButtons,value,label,n=>{filter=n;});

  function paint() {
    for (const [name,btn] of subjectButtons) btn.setAttribute('aria-pressed',String(name===subject));
    for (const [name,btn] of filterButtons) btn.setAttribute('aria-pressed',String(name===filter));
    const rows = catalogue[subject]?.[year] ?? [];
    const c = coverageCounts(rows);
    count.textContent = subject + ' · Year ' + year + ' · ' + c.playable + ' of ' + rows.length + ' concepts have a game at this level.';
    list.replaceChildren();
    for (const [strand,entries] of groupSkills(rows,filter)) {
      const section = make('section','skills-strand');
      const heading = make('h2','',strand);
      section.append(heading);
      for (const row of entries) {
        const card = make('article','skill-card');
        card.dataset.status = row.status;
        const title = make('h3','',row.concept);
        const badge = make('span','skill-status',skillStatuses[row.status]);
        card.append(title,badge,make('p','skill-practice',row.practice));
        if (row.games.length) {
          const links = make('div','skill-links');
          for (const route of row.games) {
            const level = gameYear(route,year);
            const a = make('a','',gameTitles[route] + (level!==year ? ' · Year ' + level + ' practice' : ''));
            a.href = '#' + route;
            links.append(a);
          }
          card.append(links);
        }
        const evidence = make('p','skill-evidence',row.evidence.join(' · '));
        card.append(evidence);
        section.append(card);
      }
      list.append(section);
    }
    if (!list.children.length) list.append(make('p','skills-empty','Nothing matches this view. Try All skills.'));
  }
  root.append(intro,subjectRow,filterRow,count,list,sources);
  host.replaceChildren(root);
  paint();
  return () => root.remove();
}
