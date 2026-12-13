# Year 6 English: edit a newspaper and compare points of view

**13 December 2026.** English source and local tests ready for the shared release. The selector passes year 6 to Word Workshop, Story Sleuth and Paragraph Patch. Comma Press starts in Year 6. Clause Quest remains labelled Year 5 practice. No changes to Word Detective, earlier question banks or the saved rewards format.

## What the player does

- **Comma Press** (`#press`, `mountPress` from `./english.mjs`). Tap words to add or remove commas and watch the proof change. Three coached edits model lists, opening clauses and dialogue. Four fresh edits include a combined challenge. The 22 short pieces include missing and misplaced commas. Simple lists accept both conventions before the final *and*. The last screen lays out the player’s four edited stories as **The Burrow Times**. “Print my paper” builds that page on screen, not on a printer or online.
- **Word Workshop** (`#workshop`). Two practice prompts, then four checks from a 28-item bank. Use familiar Greek and Latin word parts to distinguish technical words and near-miss spellings. This is recognition in context, not a dictation test.
- **Story Sleuth** (`#sleuth`). One practice case, then three independent cases from 14 fictional reports. Compare how two voices frame an event, look for omissions or loaded language, then identify one supporting line. The explanation makes the connection explicit.
- **Paragraph Patch** (`#stitch`). The 14 new puzzles teach deliberate repetition and related vocabulary. Rebuild one guided paragraph and three independent ones. Leave out a plausible sentence that shares a word or topic but breaks the chain of ideas. Correct openings stay in place on a retry.

Draft changes and resets do not affect the score. A hint or wrong check marks that decision as assisted. Practice does not cost an independent point. Each correct answer, including a correction, earns a carrot. The common shell awards a star for finishing and an accessory for an unaided set of checks, including the new Press badge. Finished routes also count towards Bunny’s Garden. The English modules do not store drafts, results or personal details.

## What this practises

[Year 6 Australian Curriculum v9 alignment](https://www.qcaa.qld.edu.au/downloads/aciqv9/english/curriculum/ac9_english_yr6_as_cd_alignment.pdf) identifies the year-specific learning. [NESA English K–10 outcomes](https://curriculum.nsw.edu.au/learning-areas/english/english-k-10-2022/outcomes) span both Years 5 and 6 at Stage 3. The NSW Department of Education resources below give examples of how those outcomes apply. This is selected practice, not a whole-syllabus assessment.

| Game | National focus | NSW Stage 3 connection |
| --- | --- | --- |
| Comma Press | AC9E6LA09: commas for lists, clauses and dialogue. Editing component of AC9E6LY06. | EN3-CWT-01: sentence-level punctuation and revision. [NSW developmental rubrics](https://education.nsw.gov.au/content/dam/main-education/documents/teaching-and-learning/curriculum/explicit-teaching/explicit-teaching-technique-guide-lisc-developmental-rubrics.pdf) |
| Word Workshop | AC9E6LY09: roots, word families and technical spelling. | EN3-SPELL-01 and EN3-VOCAB-01. [NSW spelling sequence](https://education.nsw.gov.au/content/dam/main-education/en/home/teaching-and-learning/curriculum/english/documents/english-s3-spelling-instructional-sequence.pdf) and [vocabulary in context](https://education.nsw.gov.au/teaching-and-learning/curriculum/literacy-and-numeracy/teaching-and-learning-resources/literacy/teaching-strategies/stage-3/reading/stage-3-vocabulary) |
| Story Sleuth | AC9E6LA02 and AC9E6LY05: bias, comparison of sources and inference. | EN3-RECOM-01. [Understanding perspective](https://education.nsw.gov.au/teaching-and-learning/curriculum/literacy-and-numeracy/teaching-and-learning-resources/literacy/teaching-strategies/stage-3/reading/stage-3-author-perspective) and [fact and opinion](https://education.nsw.gov.au/teaching-and-learning/curriculum/literacy-and-numeracy/teaching-and-learning-resources/literacy/teaching-strategies/stage-3/reading/stage-3-fact-and-opinion) |
| Paragraph Patch | AC9E6LA04: cohesion through repetition and word associations. | EN3-RECOM-01. [Text structure](https://education.nsw.gov.au/teaching-and-learning/curriculum/literacy-and-numeracy/teaching-and-learning-resources/literacy/teaching-strategies/stage-3/reading/stage-3-types-of-text-structure-and-features). Also supports revision, not independent written composition. |

## Verification and handoff

- `node --test tests/*.test.mjs`: all 55 checks passed on the combined local Year 6 build, including 16 English, Garden and site checks. The new checks cover all word and reading prompts, 1,488 order/omission combinations and 4,384 possible comma edits, including quoted speech and both valid list styles.
- With Python Playwright and Chromium (set `CHROMIUM_PATH` if needed), run `python tests/english-year6.mobile.py`. This serves the local repository root entry and follows the real year picker and game links. At 320 and 390 px: all four games, wrong answers, editing, hints, rewards, newspaper output, replay, garden, touch targets and the return to Year 5. The earlier `english-year5`, `english-year4`, `english` and `garden` mobile suites also passed at both widths. The newspaper and input layouts were inspected at 320 px.
- The shared menu and route tests recognise Year 6 for both `stitch` and `press`. No external dependency is needed for gameplay. Verify the deployed entry point after publishing. Browser emulation is not a physical-phone or learner test.
