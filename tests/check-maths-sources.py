"""Optional offline re-audit of the public workbook, MRAC JSON-LD and NESA Outcomes HTML.
See ai-agent/maths-inventory-audit.md for URLs. No network calls and no file writes.
"""
from collections import Counter
from pathlib import Path
from xml.etree import ElementTree as ET
from zipfile import ZipFile
import argparse
import json
import re
import subprocess

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('workbook', type=Path)
parser.add_argument('mrac', type=Path)
parser.add_argument('nsw', type=Path)
args = parser.parse_args()
base = Path(__file__).resolve().parents[1]
source = json.loads(subprocess.check_output([
    'node', '--input-type=module', '-e',
    "import * as inv from './dist/maths-curriculum-inventory.mjs'; console.log(JSON.stringify(inv));"
], cwd=base))


def ensure(condition, explanation):
    if not condition:
        raise ValueError(explanation)


def compare(title, official, actual):
    expected, seen = Counter(official), Counter(actual)
    ensure(expected and expected == seen, f'{title}: missing {expected-seen}; extra {seen-expected}')
    print(f'{title}: {len(seen)} match')


# Published Learning areas sheet, not year numbers inferred from the codes.
with ZipFile(args.workbook) as xlsx:
    strings = [''.join(t.itertext()) for t in ET.fromstring(xlsx.read('xl/sharedStrings.xml'))]
    table = ET.fromstring(xlsx.read('xl/worksheets/sheet1.xml'))
    rows = [{c.attrib['r'][0]: strings[int(c.findtext('{*}v'))] for c in row if c.get('t') == 's'}
            for row in table.findall('.//{*}row')]
ensure([rows[0].get(c) for c in 'ACEJK'] ==
       ['Learning Area', 'Level', 'Code', 'Content Description', 'Elaboration'], 'Check workbook schema')


def field(node, suffix):
    for key, group in node.items():
        if key.endswith('/' + suffix):
            return group[0].get('@value', group[0].get('@id', ''))
    return ''


mrac = json.loads(args.mrac.read_text(encoding='utf-8'))
for year, inventory in source['mathsCurriculum'].items():
    scope = [r for r in rows if r.get('A') == 'Mathematics' and r.get('C') == 'Year ' + year]
    descriptions = [r for r in scope if r.get('J', '').strip()]
    codes = [r['E'] for r in descriptions]
    compare('AC Year ' + year, codes, [code for code, _ in inventory])
    print('  excluded elaborations:', sum(bool(r.get('K', '').strip()) for r in scope))
    linked = []
    for item in mrac:
        if field(item, 'statementLabel') != 'Content Description':
            continue
        if not field(item, 'educationLevel').endswith('/' + year):
            continue
        code = field(item, 'statementNotation')
        # A legacy notation, not a second Year 5 outcome. Check its text before mapping.
        if code == 'AC9M5N010':
            current = next(r['J'] for r in descriptions if r['E'] == 'AC9M5N10')
            ensure(current == field(item, 'description'), 'Recheck Year 5 algorithm alias')
            code = 'AC9M5N10'
        linked.append(code)
    compare('MRAC Year ' + year, codes, linked)

# The public page carries the syllabus for both stages, even when the visible
# tabs initially show only a subset. Validate stage membership, not just prefixes.
page = args.nsw.read_text(encoding='utf-8')
markup = re.search(r'<script id="__NEXT_DATA__" type="application/json">(.*?)</script>', page, re.S)
ensure(markup, 'Check the NESA Outcomes page schema')
syllabus = json.loads(markup.group(1))['props']['pageProps']['data']['syllabus']
for stage, inventory in source['nswMathsOutcomes'].items():
    codes, parts = [], []
    for name, item in syllabus['linkedItems'].items():
        row = item['elements']
        levels = [v['name'] for v in row.get('stages__stages', {}).get('value', [])]
        if 'Stage ' + stage not in levels:
            continue
        if item['system']['type'] == 'outcome':
            codes.append(row['code']['value'])
        elif item['system']['type'] == 'focusarea':
            parts.append((row['title']['value'], name))
    compare('NSW Stage ' + stage, codes, [code for code, _ in inventory])
    compare('NSW focus parts ' + stage, parts,
            [(heading, url.rsplit('/', 1)[1]) for heading, url, _ in source['nswMathsFocusAreas'][stage]])
