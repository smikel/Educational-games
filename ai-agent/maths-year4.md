# Year 4 maths: one new game and two new levels

**Milestone, 13 December 2026.** The Year 4 content is implemented and tested locally. The shared site owner handles the year picker, menu, final combined validation and publishing. No new analytics, accounts, remote content or saved answers.

## Why these tasks are Year 4

The [Australian Curriculum v9 Year 4 maths view](https://www.australiancurriculum.edu.au/f-10-curriculum/learning-areas/mathematics/year-4/) is the year-level reference. The [QCAA alignment of ACARA’s current Year 4 content and achievement standard](https://www.qcaa.qld.edu.au/downloads/aciqv9/mathematics/curriculum/ac9_maths_yr4_as_cd_alignment.pdf) supplies the content codes below. [NSW NESA Mathematics K–10 (2022) outcomes](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/outcomes) provide the local cross-check. [NSW Stage 2 covers Years 3 and 4](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/overview). It does not mean the years have identical goals.

| Game | From Year 3 | Year 4 skill checked | Selected alignment |
| --- | --- | --- | --- |
| Fraction Trail | Hop to a point between zero and one. | Align differently divided trails, choose an equivalent representation, link fifths to decimal tenths and interpret or build a mixed number between one and two. | AC9M4N03, AC9M4N04; MA2-PF-01, MA2-RN-02 |
| Clock Quest | Read and set a clock to the minute. | Use elapsed minutes across an hour, convert hours and minutes, set a finish time through noon and reason backwards to a bus departure. | AC9M4M03; MA2-NSM-02 |
| Treasure Map | New skill game, not a harder arithmetic worksheet. | Locate and name grid squares, follow cardinal instructions, find a missing direction and draw a six-move path from camp to treasure without entering ponds. | AC9M4SP02; MA2-GM-01 |

These games target selected skills. Reading a supplied grid does not assess creating a full reference system. A short game is not an assessment of the whole year.

## Checklist

- [x] Use the existing Journey and Bunny callbacks. One coached example earns a carrot but is not scored for mastery. Five independent checks count unassisted first attempts. Corrections still earn carrots and completed rounds still earn a star.
- [x] Keep Year 3 generators and difficulty as the default. Reuse the Fraction Trail and Clock Quest routes with numeric `year: 4`. Treasure Map is exposed from Year 4 via `mountMap` and `#map`.
- [x] Verify with `node --test tests/*.test.mjs`: 35 checks passed in the isolated maths branch, including 1,002 generated rounds per new level, question uniqueness, grid directions and shortest-path validation on all four pond layouts.
- [x] Play all three games through the year selector, including hint, retry, reset, undo, wardrobe, touch controls, no clipped feedback and reload; return to Year 3. Local Chromium at 320×640, 390×844 touch emulations and desktop 1280×900 passed. The QA copy used the parent integration menu, with the separate new English import omitted.
- [ ] Repeat `python tests/year4-maths.mobile.py` from the combined checkout (Python Playwright, optional `CHROMIUM` executable path). Verify Pages and private site after deployment. No physical-phone or child playtest yet.
