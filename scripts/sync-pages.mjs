import { readFile, writeFile } from 'node:fs/promises';
const input = new URL('../dist/index.html', import.meta.url);
const output = new URL('../index.html', import.meta.url);
let home = (await readFile(input, 'utf8'))
  .replace('<!doctype html>', '<!doctype html>\n<!-- Generated from dist/index.html by scripts/sync-pages.mjs. -->');
for (const file of ['app.mjs', 'styles.css', 'spelling-lengths.css', 'icon.svg', 'clock-train.svg', 'firefly-lantern.svg', 'parcel.svg', 'sleuth.svg', 'pocket-robot.svg', 'courtyard-turtle.svg']) {
  for (const attr of ['href', 'src']) {
    home = home.replaceAll(attr + '="./' + file + '"', attr + '="./dist/' + file + '"');
  }
}
if (process.argv.includes('--check')) {
  if (home !== await readFile(output, 'utf8')) {
    console.error('Run node scripts/sync-pages.mjs to refresh the Pages entry.');
    process.exitCode = 1;
  }
} else await writeFile(output, home);
