# Year 6 maths: choices, routes and budgets

**Source handoff, 13 December 2026.** Based on `dot` at `a4ef355`. Numeric `year: 6` selects the new Clock Quest and Treasure Map levels. Garden Market is exposed as `#market` via `mountMarket` in `year3-maths.mjs`. Earlier generators, the reward rules and saved progress keys are unchanged. The shared selector, menu, wardrobe and deployment belong to the integration build.

## Curriculum and progression

The [Australian Curriculum v9 Year 6 view](https://www.australiancurriculum.edu.au/f-10-curriculum/learning-areas/mathematics/year-6/) and [QCAA alignment of ACARA’s Year 6 content and achievement standard](https://www.qcaa.qld.edu.au/downloads/aciqv9/mathematics/curriculum/ac9_maths_yr6_as_cd_alignment.pdf) set the year-specific aims. [NSW Stage 3 covers Years 5 and 6](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/overview); the [NESA outcomes](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/outcomes) are a local cross-check, not a Year 6-only sequence.

| Game | What changes for the learner | Selected alignment |
| --- | --- | --- |
| Garden Market | Apply percentages to a price rather than matching a symbol. Pay a sale price at a till, estimate after rounding, compare discounted stalls and quantify the saving, optimise a two-pack basket, then choose a quantity and change after one delivery fee. | AC9M6N07, AC9M6N08 and aspects of AC9M6N09; MA3-RN-03. See [NSW primary shopping activity](https://education.nsw.gov.au/teaching-and-learning/curriculum/mathematics/everyday-maths/primary/resources/Is-it-really-a-bargain). |
| Clock Quest | Go beyond converting times. Read service rows, choose the latest feasible trip, compare durations, add a walk, allow transfer time and mark every service within two time limits. | AC9M6M03; MA3-NSM-02 |
| Treasure Map | Replace lettered grid squares with points at intersections. Plot and read signed pairs, land on an axis, describe a displacement and undo a route across the origin. All four quadrants appear in every round. | AC9M6N01 (coordinates), AC9M6SP02; [MA3-GM-01](https://sport.education.nsw.gov.au/File/7375) |

Each journey starts with a coached example, then five scored challenges. A retry or hint changes only first-try scoring. Partial answers get targeted feedback. The scenarios are fictional; the till uses integer cents and makes no transactions. The games practise selected skills, not the whole syllabus or free-form mathematical justification. No timer, personal input, tracking or additional dependency.

## Verification and handoff

- [x] `node --test tests/*.test.mjs`: 52/52 in the maths checkout. Three new tests generate 1,002 rounds each, including random endpoints. They check all affordable pairs, quantities and change, ticket times and transfers, unique and complete answer sets, signs, valid axes and reversible paths.
- [x] Copied the staged selector and reward shell at `af432c7` into a local QA build with these files. Omitted the then-unavailable Year 6 English import and route in the QA copy only. Ran `python tests/year6-maths.mobile.py` with Playwright and Chromium (`CHROMIUM` can specify an executable). Tested both root and dist entry points across 320×640 and 390×844 touch emulation and 1280×900 desktop. Nine completed Year 6 rounds included 44×44 minimum controls, undo, reset, partial selections, retries, hints, visible feedback, saved Bunny rewards and four garden decorations.
- [x] Re-ran the Year 4 and Year 5 maths mobile suites plus a separate Year 3 Fraction Trail / Clock Quest play-through on that build: 24 earlier-year rounds passed. The year picker and rewards persisted after reload.
- [ ] Repeat on the final combined shell with English, then check hosted routes. No playtest on a physical handset or with a child yet.
