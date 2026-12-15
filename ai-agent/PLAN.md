# Plan

1. Build an age-eight catalogue with two playable games: missing-number equations and a Wordle-style spelling puzzle.
2. Keep the mobile experience tap-first, short, untimed and readable. Give a clue or useful feedback instead of penalising a wrong answer.
3. Add untimed maths play with equation-pair memory and increasingly tricky number patterns.
4. Test wrong and right answers, replay, touch keyboard, duplicate letters and switching games. Keep all player data on the device.
5. Keep visual rewards on the page during play. Reward correct answers, completion and a perfect round separately.
6. Teach column addition and subtraction with explicit place-value notes and a tap keypad.
7. Future versions: add age-band content modules and then an age picker. Consider more puzzle types only once the first five are easy to use.

## Maths progression

Keep early Stage 2 number work as the default. Teach the written method in a short sequence before mixing skills. Good follow-ups, if requested: illustrated equal groups, place value and short one-step word problems. Do not treat all Stage 2 outcomes as entry-level Year 3.

Keep the Column Maths entry order consistent with paper: answer then carry for addition; exchange both top numbers then answer for subtraction. Teach the no-exchange case first.


## Current handoff: Years 3–6

- [x] Year 3 maths and English releases verified on GitHub Pages.
- [x] Year 4 maths and English integrations verified by Node and desktop/touch browser tests. `dot` is the release branch; do not merge into `main`.
- [x] Year 5: build against ACARA v9 and NSW Stage 3 and run combined phone-width and desktop checks. Add variety via Data Safari, Paragraph Patch and a surprise picker; add tangible long-term rewards in Bunny’s Garden.
- [x] Year 5 Pages entry and new modules matched the published build byte-for-byte.
- [x] Year 6: combine Garden Market, Comma Press and five Year 6 progressions along with earlier-level revision labels; cover ACARA v9 and NSW Stage 3 outcomes.
- [x] Year 6 Pages index, selector and Year 6 game modules matched the tested source byte-for-byte.
- [x] Fix a phone-use continuity issue: Sudoku saves 4 × 4 and 6 × 6 separately in this browser when switching, returning to the catalogue or reloading, without re-awarding completed boards.
- [x] Make the catalogue easier to scan with Maths, English and Puzzles filters and title/skill search; keep Mixed Practice prominent and preserve year eligibility and review labels.
- [x] Keep Sudoku and 2048 only in Puzzles for fun. Retain their boards, but leave them out of the year-level picker, randomized learning activities and new garden rewards.
- [x] Give Mixed Practice more year-specific English variety by rotating in quick Spelling Studio challenges, with an extra transfer step in Years 4–6.
- [x] Give Mixed Practice 12 independent Reading Evidence cases (Years 3–6), checking a conclusion and its strongest support.
- [x] Replace one-step mixed vocabulary prompts with 12 Context Clues cases (Years 3–6), from nearby synonyms or examples to figurative usage. The standalone Word Garden is unchanged.
- [x] Standard learning and Mixed Practice rounds give ten challenges, with retries and any warm-up outside the count. Single-board puzzles and authored mini-projects retain their endings.
- [ ] Optional learner playtest on a physical phone; use feedback to identify genuinely useful adjustments, no further year bands requested.
- See [status](STATUS.md) for evidence and [curriculum roadmap](YEAR-LEVELS.md) for progression and definition of done.


## Column Maths follow-up

- [x] Follow paper order with one checked box at a time. Checked work stays in place after a mistake. Remove required zero carries in the harder round.
- [x] Add optional counters for hundreds, tens and ones. Group ten to move left, split to move right, or take counters away. Switching view does not reset the current problem, and it remembers the choice on this device.
- [x] Add optional three-digit practice including exchanging through zero without making the default round harder.
- [x] Verified the hosted Column Maths script, counters module and CSS matched the tested build. Physical learner test remains optional.

## Syllabus coverage pass

- [x] Verify each Year 3–6 key Maths and English concept against Australian Curriculum v9 and the linked NSW Stage 2/3 outcomes. Record exact level, testable practice, and remaining gaps. Do not treat a revision level as full coverage.
- [x] Add **Skills by Year** to the app, plus one generated <year>.md checklist per year under `ai-agent/syllabus/`. Check the files against the same source data as the app.
- [x] First release: add Chance Lab and Picture Studio at Years 3–6. Run full unit and touch tests; keep the existing apps, progress, Bunny and counters intact.
- [x] Berry Baskets: equal groups, arrays, multiplication, sharing/remainders and factor reasoning at the appropriate year.
- [x] Measure Lab: metric instruments, scale reading, units and conversions by year.
- [x] Data Lab: collect, tally, build and interpret displays and check claims. Keep independent investigations as adult-led.
- [x] Bunny Post: match purpose and audience to text structure, select and order material, and revise it for the reader.
- [x] Sentence Workshop: edit intact sentences for tense, structure, specificity and clarity.
- [x] Word Garden: meaning in context, vocabulary choice and effects in verse.
- [ ] Recheck remaining playable/partial/gap statuses after each family and regenerate the year checklists.
- [ ] Keep adult-led performance, conversation and longer writing visibly separate from game coverage. Make substantial milestones available at the established GitHub Pages site, with evidence and outstanding gaps recorded.

- [x] Independently audit all 197 national description codes and 62 distinct NSW outcomes for the two subjects. Generated year and stage files separate curriculum scope from games, identify specific untested subskills, and preserve links to full official content.
- [x] Area Lab: square tiles, area and perimeter; cubic volume remains separate. Text Trails: paired evidence and comparisons in short texts.
- [x] Solid Lab: shape features, block construction, nets and cross-sections, plus clearly labelled NSW cubic-volume practice. Spelling Studio: repair a word and apply a year-specific pattern to a second example.
- [x] Place Value Lab and Info Quest add digit/decimal practice and finding/evaluating information.
- [x] Angle Lab and Story Sounds add angle measurement and reasoning, rhythm and literary effects.
- [x] Plan Lab adds guided modelling and estimation; Dialogue Studio adds Year 3–5 speech and punctuation with labelled earlier-year revision in Year 6.
- [x] Number Machines trials and predicts two-step maths rules; Paragraph Garden and Word Builders address the final four previously unserved Year 3 English rows.
- [x] Map Maker adds maps, coordinates and transformations. Bunny Post adds whole-text structure in Years 3 and 5; authentic spoken comparison remains partial.
- [x] Clock Quest now offers untimed Year 3 duration practice; Picture Studio adds illustrated storytelling for Years 3–4. All national concept rows now have at least playable, partial or person-led practice.
- [x] Year 4 balances, efficient arithmetic and paragraph cohesion have verified playable activities.
- [x] Add Year 6 fraction ordering and operations, and a guided Year 5 case-building activity. Claim evaluation with real sources remains partial.
- [x] Add a Year 6 draft-and-revise activity for extended writing; keep independent writing and human assessment separate.
- [x] Add Mars newsroom for Years 4 and 6 using dated, attributed reporting about the same event. Reading the original documents independently remains partial.
- [ ] Validate writing and source judgement with real audiences or sources; do not convert practical limits into additional multiple-choice games.
- [ ] Maths next: learner playtest on a physical phone or adult-led investigations; no unserved maths game row remains.
