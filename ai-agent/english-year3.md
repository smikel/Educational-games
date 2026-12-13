# Year 3 English: build and check

**Status (13 December 2026):** English feature modules implemented and exercised through a local phone-width copy of the game menu. Public and private deployment are handled by the integration pass. The existing five-letter, six-guess Word Detective remains available as a separate puzzle.

## What these games add

The existing word puzzle rewards deduction. It does not explicitly teach how a word changes when a part is added or how to support a reading inference. The new games target those two gaps, not the whole curriculum.

* **Word Workshop** (`#workshop`): Try two coached examples, then solve four shuffled word puzzles without coaching. Choose a beginning from re-, un-, pre- and mis- to fit a sentence, or choose how to spell a base word with -ing. The two checked suffix cases contrast dropping a silent e with doubling a consonant in selected short words. One base and one meaning at a time; 38 sentence prompts. The examples deliberately avoid treating the two patterns as universal rules. These choices practise recognition and editing, not unaided dictation.
* **Story Sleuth** (`#sleuth`): Work through one coached three-sentence story, then three new ones: a feeling, a cause, and a word in context. On each case choose the best reading, then tap the strongest line of evidence. The explanation connects the two. Each round samples four of 17 original stories. No timer or typing.

Every correct decision earns a carrot. Practice, including retries, does not affect the independent score. Asking for a hint or trying a wrong option during a check marks that decision as supported. Solve every check to finish and earn a star; first-try independent checks unlock the pencil pin or detective cap. No answers are stored. Replays sample the pools again, so a prompt can recur across rounds.

## Curriculum review

Year 3 is the first year of NSW Stage 2. The national year-level descriptions set the target; NSW stage outcomes span Years 3 and 4. These are original practice activities, not official assessments.

| Evidence | Design decision |
| --- | --- |
| [Australian Curriculum v9, Year 3 English alignment](https://www.qcaa.qld.edu.au/downloads/aciqv9/english/curriculum/ac9_english_yr3_as_cd_alignment.pdf), AC9E3LY10 | Relate familiar word parts and spelling generalisations to meaning in sentences. |
| Same document, AC9E3LY04 and AC9E3LY05 | Reread short passages and infer meaning; ask which detail supports the conclusion. |
| [NESA English K–10 outcomes](https://curriculum.nsw.edu.au/learning-areas/english/english-k-10-2022/outcomes), EN2-VOCAB-01, EN2-SPELL-01 and EN2-RECOM-01 | Use word knowledge, spelling patterns and comprehension together. |
| NSW Department of Education: [Stage 2 spelling sequence](https://education.nsw.gov.au/content/dam/main-education/en/home/teaching-and-learning/curriculum/english/documents/english-s2-spelling-instructional-sequence.pdf), [vocabulary in context](https://education.nsw.gov.au/teaching-and-learning/curriculum/literacy-and-numeracy/teaching-and-learning-resources/literacy/teaching-strategies/stage-2/reading/stage-2-vocabulary) and [inference](https://education.nsw.gov.au/teaching-and-learning/curriculum/literacy-and-numeracy/teaching-and-learning-resources/literacy/teaching-strategies/stage-2/reading/stage-2-inference) | Start with common affixes and short worked examples; separate an inference from identifying its evidence. The sequence is guidance, not a mandatory term order. |

## Verification

Run `node --test tests/*.test.mjs`. The English tests cover every word and case, two extreme random inputs and 500 seeded rounds, including choice uniqueness, correct spelling, eligibility for first-try checks and duplicate-tap protection. The optional local Chromium check is `python tests/english.mobile.py` with Python Playwright installed; set `CHROMIUM_PATH` to a Chromium executable if needed. It serves files from `dist/` in an isolated browser context and uses the visible game menu. The 320px and 390px touch runs covered both games, error recovery, 44px targets, no horizontal overflow, outfits, progress on reload and Word Detective's board. No physical phone, child playtest or independent teacher assessment.

## Later packs, not part of the Year 3 release

Keep Year 3 pools unchanged and use a numeric year option. Possible extensions from the national alignments: [Year 4](https://www.qcaa.qld.edu.au/downloads/aciqv9/english/curriculum/ac9_english_yr4_as_cd_alignment.pdf) contextual homophones and word families; [Year 5](https://www.qcaa.qld.edu.au/downloads/aciqv9/english/curriculum/ac9_english_yr5_as_cd_alignment.pdf) less common plurals and suffixes that change word class; [Year 6](https://www.qcaa.qld.edu.au/downloads/aciqv9/english/curriculum/ac9_english_yr6_as_cd_alignment.pdf) Greek/Latin roots and comparing evidence from two short texts.
