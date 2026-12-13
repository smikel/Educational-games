# Maths coverage audit and Chance Lab

**13 December 2026 · source baseline `91d9a78`.** The [data index](../dist/maths-coverage.mjs) feeds Skills by Year and the generated [Year 3](syllabus/year-3.md), [Year 4](syllabus/year-4.md), [Year 5](syllabus/year-5.md) and [Year 6](syllabus/year-6.md) checklists. Edit the source rows, not generated Markdown. A game is practice, not a test of the whole outcome or a record of what a child has mastered.

## How the audit works

- The national content descriptions supply the year-by-year progression. The **94** year-specific codes are indexed by **93** concept rows. Year 3 metric-unit choice and instrument reading are one row. This is a design index, not 94 lessons or exhaustive coverage of each description.
- NSW uses [Stages 2 and 3](https://www.nsw.gov.au/education-and-training/home-schooling/educational-programs/using-nesa-syllabuses) across pairs of years. Cross-check against [NESA Mathematics K–10 (2022) outcomes](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/outcomes) and [NSW planning guidance](https://education.nsw.gov.au/teaching-and-learning/curriculum/mathematics/leading-mathematics-k-12/leading-mathematics-k-6/mathematics-3-6-syllabus-information). A stage-level outcome does not mean both years should use the same task.
- **Playable:** meaningful practice at that year. **Partial:** a subset or clearly labelled earlier revision. **Gap:** no available game teaching that skill. **Together:** an adult-led investigation, not counted as a game. The next mechanic or real activity is in the practice field. Route checks follow the actual selector, not dormant generators or menu titles.

| Year | Ready | Partial | Game needed | Together | Year-specific references |
| --- | ---: | ---: | ---: | ---: | --- |
| 3 | 7 | 2 | 12 | 1 | [ACARA v9](https://www.australiancurriculum.edu.au/f-10-curriculum/learning-areas/mathematics/year-3/) · [QCAA alignment](https://www.qcaa.qld.edu.au/downloads/aciqv9/mathematics/curriculum/ac9_maths_yr3_as_cd_alignment.pdf) |
| 4 | 6 | 5 | 11 | 1 | [ACARA v9](https://www.australiancurriculum.edu.au/f-10-curriculum/learning-areas/mathematics/year-4/) · [QCAA alignment](https://www.qcaa.qld.edu.au/downloads/aciqv9/mathematics/curriculum/ac9_maths_yr4_as_cd_alignment.pdf) |
| 5 | 7 | 3 | 13 | 1 | [ACARA v9](https://www.australiancurriculum.edu.au/f-10-curriculum/learning-areas/mathematics/year-5/) · [QCAA alignment](https://www.qcaa.qld.edu.au/downloads/aciqv9/mathematics/curriculum/ac9_maths_yr5_as_cd_alignment.pdf) |
| 6 | 7 | 5 | 11 | 1 | [ACARA v9](https://www.australiancurriculum.edu.au/f-10-curriculum/learning-areas/mathematics/year-6/) · [QCAA alignment](https://www.qcaa.qld.edu.au/downloads/aciqv9/mathematics/curriculum/ac9_maths_yr6_as_cd_alignment.pdf) |

The Year 5 algorithm code is **AC9M5N10**. The year-specific QCAA sheet prints an extra zero; the [QCAA sequence](https://www.qcaa.qld.edu.au/downloads/aciqv9/mathematics/curriculum/ac9_maths_prep-yr10_as_cd_sequence_aspects.pdf) and [Australian Government Mathematics Hub](https://www.mathematicshub.edu.au/planning-tool/5/number/follow-and-create-algorithms/) agree on N10.

## Chance Lab: one route, four different rounds

Each level starts with an example and five independent checks. The existing Journey shell manages hints, retries, carrots, stars and the perfect-round accessory. The game makes no network calls, stores no answers, has no timer and does not spend any rewards. A result is marked for what the child **infers or records**, never for the luck of a draw.

- **Year 3 · AC9M3P01–02 · MA2-CHAN-01:** classify impossible, unlikely, likely and certain events. Justify a prediction using how much of the wheel is covered. Count a real six-spin record, then compare two batches.
- **Year 4 · AC9M4P01–02 · MA2-CHAN-01:** order three events by slice count, keep or replace a token and decide whether the chance changes. Compare batches and distinguish independent spins from dependent draws.
- **Year 5 · AC9M5P01–02 · MA3-CHAN-01:** list possible symbols, redesign a spinner to balance chances, compare observed counts, estimate the chance from a sample and distinguish wheel balance from a short run’s results.
- **Year 6 · AC9M6P01–02 · MA3-CHAN-01:** match fractions, decimals and percentages, build a target probability, find an expected frequency and compare it with a trial. Grow one sample through 10, 100 and 1,000 spins. Compare proportions, not raw counts; every tied closest run counts. Larger runs need not be closer every time.

## Verification and handoff

- [x] `node --test tests/*.test.mjs`: **64/64** in the isolated maths checkout. New tests check every indexed code, 1,002 generated rounds per year, both RNG endpoints, all small-batch counts, tie cases, and 500 independently checked simulations comparing cumulative proportions.
- [x] `python tests/chance.mobile.py` with Playwright and Chromium (optional `CHROMIUM` executable path). Locally served root and dist copies of the staged selector and Skills by Year; only the then-unavailable Picture Studio route/import and stylesheet were omitted. **12 rounds** passed across 320×640 and 390×844 touch emulation and 1280×900 desktop. Verified 44-pixel targets even after activating a spin button, map links, undo, hint/retry, incomplete answers, ties, retained correct fields, wardrobe, 24 carrots and four stars per profile after reload. Constant RNG makes the boundary case reproducible; the game itself samples normally.
- [ ] Integration owner: combine both subjects, regenerate the yearly checklists, run both subjects’ tests and verify deployed assets. No physical-handset or learner playtest in this source pass.

## Priorities after this milestone

1. **Arrays and sharing:** Year 3 needs threes and division as well as the existing tables; Year 4 needs related division up to 10 × 10; Year 5 needs factors, missing divisors and remainders in context; Year 6 can investigate prime, square and composite numbers with the same array board.
2. **Measurement:** read marked and unmarked instruments, choose units and convert metric quantities. Then fence and tile gardens, progressing from grid counting to irregular shapes and rectangle formulae.
3. **Statistics:** extend Data Safari beyond supplied Year 5 graphs. Build tallies and displays, set scales, compare distributions and challenge misleading graphs. Keep authentic data collection as a companion activity.
4. **Place value, geometry and rules:** raise precision to thousandths, align decimal calculations, model angle turns and missing angles, fold nets and compose transformations. Do not count earlier-year revision as a new level.
