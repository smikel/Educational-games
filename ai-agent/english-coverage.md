# English coverage and Picture Studio · Years 3–6

**Reviewed 13 December 2026.** The [English data](../dist/english-coverage.mjs) drive the Skill Map and the English sections of the four year files below. Each national English content description has one stable ID, its strand, a short skill label, a related NSW outcome, a status and a concrete activity. The activities and questions are original, not quotations or an official assessment.

| Year and itemised matrix | AC v9 descriptions and achievement standard (QCAA) | Playable | Partial | Gap | Together |
| --- | --- | ---: | ---: | ---: | ---: |
| [3](syllabus/year-3.md) | [Year 3 · 28](https://www.qcaa.qld.edu.au/downloads/aciqv9/english/curriculum/ac9_english_yr3_as_cd_alignment.pdf) | 3 | 2 | 14 | 9 |
| [4](syllabus/year-4.md) | [Year 4 · 28](https://www.qcaa.qld.edu.au/downloads/aciqv9/english/curriculum/ac9_english_yr4_as_cd_alignment.pdf) | 5 | 5 | 9 | 9 |
| [5](syllabus/year-5.md) | [Year 5 · 24](https://www.qcaa.qld.edu.au/downloads/aciqv9/english/curriculum/ac9_english_yr5_as_cd_alignment.pdf) | 6 | 1 | 9 | 8 |
| [6](syllabus/year-6.md) | [Year 6 · 23](https://www.qcaa.qld.edu.au/downloads/aciqv9/english/curriculum/ac9_english_yr6_as_cd_alignment.pdf) | 6 | 4 | 8 | 5 |
| **Total** | **103** | **20** | **12** | **40** | **31** |

**Interpretation.** Playable means meaningful practice of the named skill at that year, not mastery of every requirement. Partial means a narrower skill; the activity names the limit. Gap means the proposed game is not built. Together gives an off-screen activity for a partner or adult. All playable links use that year's actual material. For example, the Year 5 Clause Quest revision in the Year 6 menu does not count as Year 6 provision. Word Detective remains available without being treated as explicit, year-specific spelling instruction. The existing banks and rationale are in the [Year 3](english-year3.md), [4](english-year4.md), [5](english-year5.md) and [6](english-year6.md) notes.

**NSW crosswalk.** [NESA English K–10 (2022) outcomes](https://curriculum.nsw.edu.au/learning-areas/english/english-k-10-2022/outcomes) and the [NSW 3–6 syllabus guide](https://education.nsw.gov.au/teaching-and-learning/curriculum/english/leading-english-k-12/leading-english-k-6/english-3-6-syllabus-information) inform the stage links. Stage 2 spans Years 3–4, Stage 3 spans Years 5–6. The links are teaching connections, not one-to-one equivalences or a separate, exhaustive NSW content audit.

## First gap family: Picture Studio

One route, `#studio`, uses a numeric `year` in `mountStudio`. The learner builds or inspects a visual rather than answering a generic vocabulary quiz. NSW connections: EN2-RECOM-01 and EN3-RECOM-01. See NSW teaching examples for [Stage 2](https://education.nsw.gov.au/teaching-and-learning/curriculum/literacy-and-numeracy/teaching-and-learning-resources/literacy/teaching-strategies/stage-2/reading/stage-2-connecting-ideas-in-text), [Stage 3](https://education.nsw.gov.au/teaching-and-learning/curriculum/literacy-and-numeracy/teaching-and-learning-resources/literacy/teaching-strategies/stage-3/reading/stage-3-connecting-ideas) and [text features](https://education.nsw.gov.au/teaching-and-learning/curriculum/literacy-and-numeracy/teaching-and-learning-resources/literacy/teaching-strategies/stage-3/reading/stage-3-text-features).

| Year | Target | What the learner does |
| --- | --- | --- |
| 3 | AC9E3LA09 | Find a picture clue that adds information missing from a short caption (11 tasks). |
| 4 | AC9E4LA10 | Centre a subject and switch lenses to make the detail or surroundings prominent (11 still-image briefs). |
| 5 | AC9E5LA07 | Build a three-panel story and explain the reversed sequence by matching its new caption (6 stories, 12 directions). |
| 6 | AC9E6LA07 | Pin evidence in a map, process diagram or chart and select the supported detail absent from the accompanying words (11 tasks). |

One coached example precedes three checks. Hints and wrong attempts mark a check as assisted; correcting work still earns a carrot. The gallery shows all four results. Completing the round earns a star; all three checks unaided earn the Camera pin. Only the existing Bunny reward system persists progress. No camera, microphone, personal uploads or tracking. Original local SVGs, text alternatives and tap controls replace drag-only actions.

## Verification and next step

- `node --test tests/*.test.mjs` passed 69/69 in the combined working copy. The English tests check the 103 IDs, allowed links, all 45 briefs and every answer combination for a single complete solution.
- `python tests/english-studio.mobile.py` passed in touch Chromium at 320 and 390 px through the root HTML, Skill Map and home menu. It exercises all four levels, corrections, hints, undo, both lenses, result galleries, reward persistence and 44 px minimum controls. Use Python Playwright and Chromium; set `CHROMIUM_PATH` when needed.
- Not verified: physical devices, classroom effectiveness, screen-reader use or the live deployment. Follow with a text-purpose family (e.g. rebuild a short message for different audiences), then revisit partial skills. Oral discussion, extended composition and culturally situated reading still need authentic texts and a human response; do not auto-grade them.
