import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { mountMath } from '../dist/math.mjs';
import { mountSpelling } from '../dist/spelling.mjs';
import { mountMatch } from '../dist/match.mjs';
import { mountPattern } from '../dist/pattern.mjs';
import { mountColumns } from '../dist/columns.mjs';

import { mountFractions, mountClock, mountMap, mountSafari, mountMarket } from '../dist/year3-maths.mjs';
import { mountWorkshop, mountSleuth, mountClause, mountStitch, mountPress } from '../dist/english.mjs';

import { mountChance } from '../dist/chance.mjs';
import { mountStudio } from '../dist/english-studio.mjs';
import { mountSkills } from '../dist/skills-map.mjs';
import { mountBerries } from '../dist/berries.mjs';
import { mountPost } from '../dist/english-post.mjs';

test('all playable and syllabus menu links have matching mount functions and local module assets', async () => {
  const root = new URL('../dist/', import.meta.url);
  const html = await readFile(new URL('index.html', root), 'utf8');
  assert.match(html, /lang="en-AU"/);
  assert.match(html, /width=device-width/);
  const js = await readFile(new URL('app.mjs', root), 'utf8');
  const games = { maths:mountMath, spelling:mountSpelling, match:mountMatch, pattern:mountPattern, columns:mountColumns, fractions:mountFractions, clock:mountClock, workshop:mountWorkshop, sleuth:mountSleuth, map:mountMap, clause:mountClause, safari:mountSafari, stitch:mountStitch, market:mountMarket, press:mountPress, chance:mountChance, studio:mountStudio, skills:mountSkills, berries:mountBerries, post:mountPost };
  for (const [route, mount] of Object.entries(games)) {
    assert.equal(typeof mount, 'function');
    assert.ok(html.includes('href="#' + route + '"'));
    assert.ok(js.includes(route + ':'));
  }
  const assets = [...html.matchAll(/(?:src|href)="\.\/([^"]+)"/g), ...js.matchAll(/from '\.\/([^']+)'/g)];
  for (const [_, name] of assets) assert.ok((await readFile(new URL(name, root))).length);
});
