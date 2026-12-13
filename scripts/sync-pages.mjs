import { readFile, writeFile } from 'node:fs/promises';
const input = new URL('../dist/index.html', import.meta.url);
const output = new URL('../index.html', import.meta.url);
const home = (await readFile(input, 'utf8'))
  .replace('<!doctype html>', '<!doctype html>\\n<!-- Generated from dist/index.html by scripts/sync-pages.mjs. -->')
  .replace(/\\b(href|src)="\\.\\/(app\\.mjs|styles\\.css|icon\\.svg)"/g, '$1="./dist/$2"');
if (process.argv.includes('--check')) {
  if (home !== await readFile(output, 'utf8')) {
    console.error('Run node scripts/sync-pages.mjs to refresh the Pages entry.');
    process.exitCode = 1;
  }
} else await writeFile(output, home);
