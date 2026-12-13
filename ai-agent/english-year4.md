# Year 4 English: use meaning to choose, read and write

**Implementation status, 13 December 2026:** Year 4 English modules and local integration checks complete. The shared release handles the year picker, route gating and deployment. Word Detective and the Year 3 banks are unchanged.

## New work

- **Word Workshop:** 29 original sentence prompts. Two coached examples introduce homophones and suffix changes, then four mixed checks use unseen sentences. The player uses context to distinguish words such as their, there and they’re, and chooses a spelling after joining a base and an ending. This tests selecting and editing, not writing from dictation.
- **Story Sleuth:** 14 original four-sentence texts including reports, invitations, notices and narratives. After a worked case, the player chooses a main idea, identifies a writer’s purpose and infers something a character did not say. Each choice is followed by finding the strongest line of evidence. An inference is not necessarily proof.
- **Clause Quest** (`#clause`, Year 4 onwards): Two coached sentences lead to four independent checks. Tap two clauses and one joining word in reading order. The prompt distinguishes a reason from a sequence. The game accepts either clause first, including all four equivalent ways to describe the same timeline with before and after. It adds capitalisation and punctuation to model, not test, those conventions. No dragging or typing is needed. Undo or Clear changes a draft without losing a reward.

A wrong checked answer gives a targeted clue, and corrections still earn a carrot. Practice is unscored. A hint or an incorrect check counts as support on that item. Completing a round earns one star. All independent decisions right first time without hints unlock the route’s Bunny accessory. No answers or identifying details are saved.

## Evidence for the progression

NSW Stage 2 spans Years 3 and 4. The [Australian Curriculum v9 Year 4 alignment](https://www.qcaa.qld.edu.au/downloads/aciqv9/english/curriculum/ac9_english_yr4_as_cd_alignment.pdf) identifies the year-specific focus. The [NESA English K–10 syllabus](https://curriculum.nsw.edu.au/learning-areas/english/english-k-10-2022/outcomes) identifies the broader outcomes. These activities practise selected skills only.

| Activity | National focus | NSW Stage 2 connection |
| --- | --- | --- |
| Word Workshop | AC9E4LY10 and AC9E4LY11: spellings in word families and homophones in context | EN2-SPELL-01 and EN2-VOCAB-01. [NSW spelling sequence](https://education.nsw.gov.au/content/dam/main-education/en/home/teaching-and-learning/curriculum/english/documents/english-s2-spelling-instructional-sequence.pdf) |
| Story Sleuth | AC9E4LY03 and AC9E4LY05: recognise purpose and infer meaning across text types | EN2-RECOM-01. [NSW main idea](https://education.nsw.gov.au/teaching-and-learning/curriculum/literacy-and-numeracy/teaching-and-learning-resources/literacy/teaching-strategies/stage-2/reading/stage-2-main-idea) and [connecting ideas](https://education.nsw.gov.au/teaching-and-learning/curriculum/literacy-and-numeracy/teaching-and-learning-resources/literacy/teaching-strategies/stage-2/reading/stage-2-connecting-ideas-in-text) |
| Clause Quest | AC9E4LA06: join main and dependent clauses to express time and cause | Sentence grammar supporting EN2-CWT-01 and EN2-CWT-02. Building a sentence does not assess a whole written text. |

## Checks and release boundaries

Run `node --test tests/*.test.mjs`. The two Year 4 English tests cover all word and reading items, the Year 3 default, 18 distinct clause pairs, 13,500 arrangements of clauses and conjunctions, punctuation and invalid inputs. With Python Playwright and Chromium available, run `python tests/english-year4.mobile.py` and `python tests/english.mobile.py`; set `CHROMIUM_PATH` if needed. Both ran at 320 and 390 pixels in an isolated browser with the shared picker, awards and menu. The Year 4 test switches from Year 3, reloads the selection, completes three rounds, checks support and first-try scoring, exercises Undo/Clear, and returns to the original Year 3 stories. This is not a physical phone, independent child assessment or live-site check.

**Next:** Verify the integrated deployment and hear how the child finds the hints before extending this design. No later year content is enabled by this module.
