# Year 5 maths: game, levels and checks

**13 December 2026 · source handoff.** Isolated source from `dot` at `3718948`. Numeric `year: 5` selects the two new levels. The existing routes and default Year 3 and Year 4 rounds do not change. The integration owner adds the Data Safari menu entry (`#safari`, `mountSafari` from `year3-maths.mjs`) and publishes the combined build.

### Skills and boundaries

The [Australian Curriculum v9 Year 5 maths view](https://www.australiancurriculum.edu.au/f-10-curriculum/learning-areas/mathematics/year-5/) and [QCAA alignment of ACARA content and achievement standards](https://www.qcaa.qld.edu.au/downloads/aciqv9/mathematics/curriculum/ac9_maths_yr5_as_cd_alignment.pdf) supply the year-specific targets. [NSW NESA Mathematics K–10 (2022) outcomes](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/outcomes) provide the local cross-check. [Stage 3 covers both Years 5 and 6](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/overview), so the national Year 5 descriptions narrow the scope.

| Game | Learning path | Selected alignment |
| --- | --- | --- |
| Data Safari (new) | Follow a guided line from Tuesday up to the dot, then across to the scale. Tap a peak, compare daily counts, spot the biggest increase, read two lines and mark every card showing the mode. | AC9M5ST01 (mode only), AC9M5ST02; [MA3-DATA-02](https://education.nsw.gov.au/teaching-and-learning/curriculum/stem/stem-on-demand/stem-2023-on-demand/stem-2023-workshop-2) |
| Fraction Trail | Move from Year 4 equivalence to representing percentages on a whole trail. Pair a fraction and decimal with a percentage, compare related fractions and hop forwards and backwards using a different unit fraction from the trail’s markings. | AC9M5N03, AC9M5N04, AC9M5N05; MA3-RN-03 |
| Clock Quest | Build equivalent 12/24-hour times, distinguish midnight and noon, choose a ferry departure and set a tram arrival after crossing an hour. | AC9M5M03; MA3-NSM-02 |

These are targeted checks, not a whole-year assessment. Wildlife sightings are generated practice data, not field observations. The game assesses interpretation, not collecting a dataset or constructing a graph.

### Implementation and verification

- [x] Reuse Journey, Bunny callbacks, local SVGs and native buttons. No timers, accounts, data collection or external libraries. Graph lines have contrasting markers and dash styles; screen readers get values by day. Touch actions are reversible until checked.
- [x] One guided example and five independent tasks per round. A hint or retry removes only that task from first-try mastery, never earned rewards. Partial clock, number and frequency answers get specific feedback.
- [x] `node --test tests/*.test.mjs` passed **42/42** on the isolated maths branch. The three new suites independently checked 1,002 rounds each, including both random endpoints, equivalence, calculations, available clock keys, reachable arrival times, scale consistency and unique answers.
- [x] `python tests/year5-maths.mobile.py` with Playwright and `CHROMIUM` set to the local Chromium executable. Combined menu and English routes from the integration checkout, using the new maths files in an isolated copy. Passed nine rounds at 320×640 and 390×844 touch emulation and 1280×900 desktop via the root and dist entry points. Checked 44×44 minimum game controls, visible feedback, no horizontal overflow, mistakes, hints, reset, selecting and unmarking cards, 18 carrots and 3 stars per profile, wardrobe eligibility, reload and Year 4/3 restoration.
- [ ] Integration owner: repeat against the final combined assets and check the deployed routes. A physical phone and child playtest were not available during source verification.
