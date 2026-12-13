import assert from 'node:assert/strict';
import test from 'node:test';
import { englishCoverage } from '../dist/english-coverage.mjs';
import {
  englishCurriculum, englishScopeGaps,
  nswEnglishOutcomes, nswEnglishFocusAreas
} from '../dist/english-curriculum-inventory.mjs';

// ACARA v9 workbook (Learning areas, Level Years 3–6, Code, Content Description).
// These are ranges in the source, not counts inferred from catalogue rows.
const strands = { 3:[11,5,12], 4:[12,5,11], 5:[9,5,10], 6:[9,5,9] };
const outcomes = {
  2: 'OLC-01 VOCAB-01 REFLU-01 RECOM-01 CWT-01 CWT-02 CWT-03 SPELL-01 HANDW-01 HANDW-02 UARL-01',
  3: 'OLC-01 VOCAB-01 RECOM-01 CWT-01 SPELL-01 HANDW-01 HANDW-02 UARL-01 UARL-02'
};

function codes(rows) {
  for (const row of rows) {
    assert.equal(row.length, 2);
    assert.equal(typeof row[1], 'string');
    assert.ok(row[1].trim().length >= 18, row[0]);
  }
  const ids = rows.map(([id]) => id);
  assert.equal(new Set(ids).size, ids.length, 'duplicate code');
  return ids.sort();
}

test('English inventory: all 103 national descriptions, without elaborations or cross-year substitutions', () => {
  assert.deepEqual(Object.keys(englishCurriculum), Object.keys(strands));
  for (const [year, counts] of Object.entries(strands)) {
    const expected = counts.flatMap((count, strand) =>
      Array.from({ length:count }, (_, index) =>
        'AC9E' + year + ['LA','LE','LY'][strand] + String(index+1).padStart(2,'0')));
    assert.deepEqual(codes(englishCurriculum[year]), expected);
  }
  assert.equal(Object.values(englishCurriculum).flat().length, 103);
});

test('NSW stages: all 20 outcomes, including each digital outcome and Stage 3 handwriting', () => {
  assert.deepEqual(Object.keys(nswEnglishOutcomes), ['2', '3']);
  for (const [stage, expected] of Object.entries(outcomes)) {
    const fullIds = expected.split(' ').map(suffix => 'EN' + stage + '-' + suffix).sort();
    assert.deepEqual(codes(nswEnglishOutcomes[stage]), fullIds);
    const labels = Object.fromEntries(nswEnglishOutcomes[stage]);
    assert.match(labels['EN' + stage + '-HANDW-01'], /handwriting/);
    assert.match(labels['EN' + stage + '-HANDW-02'], /digital/);
  }
});

test('Each practice reference belongs to its national year or corresponding NSW stage; gaps do not create extra IDs', () => {
  for (const [year, entries] of Object.entries(englishCurriculum)) {
    const national = codes(entries);
    const stage = year <= 4 ? 2 : 3;
    const allowed = new Set([...national, ...codes(nswEnglishOutcomes[stage])]);
    const references = englishCoverage[year].flatMap(row => row.evidence);
    for (const code of references) assert.ok(allowed.has(code), code);
    // One national code may underpin several skills; only the official list is unique.
    assert.deepEqual([...new Set(references.filter(id => id.startsWith('AC9')))].sort(), national);
    const residuals = codes(englishScopeGaps[year]);
    for (const id of residuals) assert.ok(national.includes(id), id);
    for (const suffix of ['LY06','LY07']) assert.ok(residuals.includes('AC9E' + year + suffix));
  }
});

test('All 15 NSW focus areas link to their own stage; Stage 3 embeds fluency in comprehension', () => {
  const core = ['Oral language and communication', 'Vocabulary', 'Reading comprehension',
    'Creating written texts', 'Spelling', 'Handwriting and digital transcription',
    'Understanding and responding to literature'];
  const seen = new Set();
  for (const stage of [2,3]) {
    const rows = nswEnglishFocusAreas[stage];
    const titles = stage === 2 ? [...core, 'Reading fluency'] : [...core];
    assert.deepEqual(rows.map(([name]) => name).sort(), titles.sort());
    for (const [name, url, practice] of rows) {
      const link = new URL(url);
      assert.equal(link.origin, 'https://curriculum.nsw.edu.au');
      assert.match(link.pathname, new RegExp('^/learning-areas/english/english-k-10-2022/content/stage-' + stage + '/fa[0-9a-f]{8}$'));
      assert.ok(!seen.has(url), name);
      seen.add(url);
      assert.ok(practice.trim().length > 40, name);
    }
  }
  assert.equal(seen.size, 15);
});
