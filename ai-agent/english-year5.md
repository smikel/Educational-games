# Year 5 English: explain your choices and build a paragraph

**13 December 2026:** English modules and local integration checks complete. Select Year 5 in the shared menu. The Year 3 and Year 4 banks and full Word Detective are unchanged. Common navigation, Bunny’s garden and publishing belong to the shared release.

## What changed

- **Word Workshop:** 28 original prompts. Two coached tasks introduce changing a word’s job and forming plurals. Four independent checks use new sentences, including less common plurals. Choosing a form in context is not a spelling dictation test.
- **Story Sleuth:** 14 original paired reports. After one coached case, the reader compares accounts in three new cases and picks the line that best supports each conclusion. The puzzles distinguish evidence from overstatement, an earlier report from a later update and a plausible explanation from proof.
- **Clause Quest:** 16 new clause pairs. Build two coached sentences and four independent ones. Use *if* for a condition or *although* for a contrast. Both clause orders work when the relationship is preserved. Capitals and commas are modelled, not assessed.
- **Paragraph Patch** (`#stitch`, `mountStitch` from `./english.mjs`): sew a four-square picnic blanket for Bunny. Rebuild a short practice paragraph, then three new four-sentence paragraphs from fiction, reports and instructions. The bank holds 14 puzzles. Tap strips into order by tracing ideas such as “a tiny hole” → “that hole”. Undo and Clear change a draft without penalty. A wrong check keeps the correct opening and explains how to find the next sentence. Each finished paragraph adds a patterned square. The final blanket is the reward for finishing, even after retries.

Practice is separate from the independent score. A hint or wrong check counts as help for that decision. Corrected answers still earn carrots. A finished round earns a star; an unaided perfect set also unlocks the game’s accessory. The English modules store no answers or personal details.

## Curriculum basis

The [Australian Curriculum v9 Year 5 alignment](https://www.qcaa.qld.edu.au/downloads/aciqv9/english/curriculum/ac9_english_yr5_as_cd_alignment.pdf) sets the year-specific focus. [NESA English K–10 outcomes](https://curriculum.nsw.edu.au/learning-areas/english/english-k-10-2022/outcomes) cover both Years 5 and 6 at Stage 3. These are selected skills, not a whole-stage assessment.

| Game | National focus | NSW Stage 3 connection |
| --- | --- | --- |
| Word Workshop | AC9E5LY09 and AC9E5LY10: meaningful word parts, suffixes and less common plurals | EN3-SPELL-01, [NSW spelling sequence](https://education.nsw.gov.au/content/dam/main-education/en/home/teaching-and-learning/curriculum/english/documents/english-s3-spelling-instructional-sequence.pdf) |
| Story Sleuth | AC9E5LY05: integrate details, infer and evaluate | EN3-RECOM-01, [connecting ideas](https://education.nsw.gov.au/teaching-and-learning/curriculum/literacy-and-numeracy/teaching-and-learning-resources/literacy/teaching-strategies/stage-3/reading/stage-3-connecting-ideas) and [evaluating sources](https://education.nsw.gov.au/teaching-and-learning/curriculum/literacy-and-numeracy/teaching-and-learning-resources/literacy/teaching-strategies/stage-3/reading/stage-3-evaluating-sources-) |
| Clause Quest | AC9E5LA05: relate a dependent clause to a main clause | Sentence construction supporting EN3-CWT-01, [NSW writing rubrics](https://education.nsw.gov.au/content/dam/main-education/documents/teaching-and-learning/curriculum/explicit-teaching/explicit-teaching-technique-guide-lisc-developmental-rubrics.pdf) |
| Paragraph Patch | AC9E5LA04: use sentence openings to carry an idea forward | EN3-RECOM-01, [sequencing](https://education.nsw.gov.au/teaching-and-learning/curriculum/literacy-and-numeracy/teaching-and-learning-resources/literacy/teaching-strategies/stage-3/reading/stage-3-sequencing-events-); editing practice in support of EN3-CWT-01, not independent composition |

## Checks and release boundaries

- `node --test tests/*.test.mjs`: 49 tests passed against the combined local Year 5 build. The Year 5 English tests exercise all word and reading items, conditions and contrasts in both orders, and all 300 permutations of the paragraph bank.
- With Python Playwright and Chromium (set `CHROMIUM_PATH` if required), run `python tests/english-year5.mobile.py`, `python tests/english-year4.mobile.py` and `python tests/english.mobile.py`. All passed in touch emulation at 320 and 390 px, through the shared menu. Checks include corrections, hints and scoring, Bunny rewards, year navigation and earlier English games. The in-progress and completed blanket were also inspected at 320 px.
- No additional dependency or external service is needed for gameplay. These checks do not verify the live deployment, a physical phone or a child’s learning. Next: verify the shared release and ask a player which links between sentences were hardest to spot.
