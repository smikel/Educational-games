import test from 'node:test';
import assert from 'node:assert/strict';
import {mathsCurriculum, nswMathsOutcomes, nswMathsFocusAreas, mathsScopeGaps} from '../dist/maths-curriculum-inventory.mjs';
import {mathsCoverage} from '../dist/maths-coverage.mjs';

const ids = rows => rows.map(([key]) => key);
const distinct = keys => assert.equal(new Set(keys).size, keys.length);

test('Every official Maths description has exactly one game-map reference, even when two share a row', () => {
  const totals = {3:23, 4:23, 5:24, 6:24};
  const strands = {N:'Number', A:'Algebra', M:'Measurement', SP:'Space', ST:'Statistics', P:'Probability'};
  for (const [year, count] of Object.entries(totals)) {
    const rows = mathsCoverage[year];
    const official = mathsCurriculum[year];
    assert.equal(official.length, count);
    distinct(ids(official));
    for (const [code, summary] of official) {
      const parts = /^AC9M([3-6])(N|A|M|SP|ST|P)\d\d$/.exec(code);
      assert.equal(parts?.[1], year);
      assert.ok(summary.trim().length > 12);
      assert.equal(rows.find(r => r.evidence.includes(code))?.strand, strands[parts[2]]);
    }
    const references = rows.flatMap(r => r.evidence).filter(code => code.startsWith('AC9M'));
    assert.deepEqual(references.sort(), ids(official).sort());
    const subskills = mathsScopeGaps[year];
    assert.ok(subskills.length);
    distinct(ids(subskills));
    for (const [code, note] of subskills) assert.ok(ids(official).includes(code) && note.trim());
  }
  assert.ok(ids(mathsCurriculum[5]).includes('AC9M5N10'));
  assert.ok(!ids(mathsCurriculum[5]).includes('AC9M5N010'));
  assert.deepEqual(mathsScopeGaps[3].filter(([code]) => /^AC9M3M0[12]$/.test(code)).map(r=>r[0]), ['AC9M3M01','AC9M3M02']);
});

test('NSW outcomes are stage-level: only Working mathematically is shared', () => {
  const byStage = [2,3].map(stage => {
    const rows = nswMathsOutcomes[stage];
    const codes = ids(rows);
    distinct(codes);
    assert.equal(codes.length, stage===2 ? 21 : 22);
    assert.ok(rows.every(([k,v]) => (k.startsWith('MA'+stage+'-') || k==='MAO-WM-01') && v.trim()));
    return codes;
  });
  assert.deepEqual(byStage[0].filter(code=>byStage[1].includes(code)), ['MAO-WM-01']);
  assert.equal(new Set(byStage.flat()).size, 42);
});

test('Each stage has a source and a specific practice gap for both parts of ten focus areas', () => {
  const links=[];
  for (const stage of [2,3]) {
    const rows=nswMathsFocusAreas[stage];
    assert.equal(rows.length,20);
    distinct(ids(rows));
    const areas=new Set();
    for(const [heading,href,gap] of rows) {
      assert.match(heading,/ [AB]$/);
      const family=heading.slice(0,-2);
      areas.add(family);
      for(const part of [' A',' B']) assert.ok(ids(rows).includes(family+part));
      assert.ok(href.startsWith('https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/content/stage-'+stage+'/'));
      assert.ok(gap.trim().length>20);
      links.push(href);
    }
    assert.equal(areas.size,10);
  }
  distinct(links);
});
