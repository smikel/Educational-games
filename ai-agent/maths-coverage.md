# Maths coverage audit · Years 3–6

**13 December 2026 · Clock Quest durations source baseline `fc8a458`.** The [data index](../dist/maths-coverage.mjs) feeds Skills by Year and the generated [Year 3](syllabus/year-3.md), [Year 4](syllabus/year-4.md), [Year 5](syllabus/year-5.md) and [Year 6](syllabus/year-6.md) checklists. Edit the source rows, not generated Markdown. A game is practice, not a test of the whole outcome or a record of what a child has mastered.

## How the audit works

- The national content descriptions supply the year-by-year progression. The **94** year-specific codes are indexed by **93** concept rows. Year 3 metric-unit choice and instrument reading are one row. This is a design index, not 94 lessons or exhaustive coverage of each description.
- NSW uses [Stages 2 and 3](https://www.nsw.gov.au/education-and-training/home-schooling/educational-programs/using-nesa-syllabuses) across pairs of years. Cross-check against [NESA Mathematics K–10 (2022) outcomes](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/outcomes) and [NSW planning guidance](https://education.nsw.gov.au/teaching-and-learning/curriculum/mathematics/leading-mathematics-k-12/leading-mathematics-k-6/mathematics-3-6-syllabus-information). A stage-level outcome does not mean both years should use the same task.
- **Playable:** meaningful practice at that year. **Partial:** a subset or clearly labelled earlier revision. **Gap:** no available game teaching that skill. **Together:** an adult-led investigation, not counted as a game. The next mechanic or real activity is in the practice field. Route checks follow the actual selector, not dormant generators or menu titles.

| Year | Ready | Partial | Game needed | Together | Year-specific references |
| --- | ---: | ---: | ---: | ---: | --- |
| 3 | 21 | 0 | 0 | 1 | [ACARA v9](https://www.australiancurriculum.edu.au/f-10-curriculum/learning-areas/mathematics/year-3/) · [QCAA alignment](https://www.qcaa.qld.edu.au/downloads/aciqv9/mathematics/curriculum/ac9_maths_yr3_as_cd_alignment.pdf) |
| 4 | 20 | 2 | 0 | 1 | [ACARA v9](https://www.australiancurriculum.edu.au/f-10-curriculum/learning-areas/mathematics/year-4/) · [QCAA alignment](https://www.qcaa.qld.edu.au/downloads/aciqv9/mathematics/curriculum/ac9_maths_yr4_as_cd_alignment.pdf) |
| 5 | 23 | 0 | 0 | 1 | [ACARA v9](https://www.australiancurriculum.edu.au/f-10-curriculum/learning-areas/mathematics/year-5/) · [QCAA alignment](https://www.qcaa.qld.edu.au/downloads/aciqv9/mathematics/curriculum/ac9_maths_yr5_as_cd_alignment.pdf) |
| 6 | 21 | 2 | 0 | 1 | [ACARA v9](https://www.australiancurriculum.edu.au/f-10-curriculum/learning-areas/mathematics/year-6/) · [QCAA alignment](https://www.qcaa.qld.edu.au/downloads/aciqv9/mathematics/curriculum/ac9_maths_yr6_as_cd_alignment.pdf) |

The Year 5 algorithm code is **AC9M5N10**. The year-specific QCAA sheet prints an extra zero; the [QCAA sequence](https://www.qcaa.qld.edu.au/downloads/aciqv9/mathematics/curriculum/ac9_maths_prep-yr10_as_cd_sequence_aspects.pdf) and [Australian Government Mathematics Hub](https://www.mathematicshub.edu.au/planning-tool/5/number/follow-and-create-algorithms/) agree on N10.

## Chance Lab: one route, four different rounds

Each level starts with an example and five independent checks. The existing Journey shell manages hints, retries, carrots, stars and the perfect-round accessory. The game makes no network calls, stores no answers, has no timer and does not spend any rewards. A result is marked for what the child **infers or records**, never for the luck of a draw.

- **Year 3 · AC9M3P01–02 · MA2-CHAN-01:** classify impossible, unlikely, likely and certain events. Justify a prediction using how much of the wheel is covered. Count a real six-spin record, then compare two batches.
- **Year 4 · AC9M4P01–02 · MA2-CHAN-01:** order three events by slice count, keep or replace a token and decide whether the chance changes. Compare batches and distinguish independent spins from dependent draws.
- **Year 5 · AC9M5P01–02 · MA3-CHAN-01:** list possible symbols, redesign a spinner to balance chances, compare observed counts, estimate the chance from a sample and distinguish wheel balance from a short run’s results.
- **Year 6 · AC9M6P01–02 · MA3-CHAN-01:** match fractions, decimals and percentages, build a target probability, find an expected frequency and compare it with a trial. Grow one sample through 10, 100 and 1,000 spins. Compare proportions, not raw counts; every tied closest run counts. Larger runs need not be closer every time.

### Chance Lab verification (first release)

- [x] `node --test tests/*.test.mjs`: **64/64** in the isolated maths checkout. New tests check every indexed code, 1,002 generated rounds per year, both RNG endpoints, all small-batch counts, tie cases, and 500 independently checked simulations comparing cumulative proportions.
- [x] `python tests/chance.mobile.py` with Playwright and Chromium (optional `CHROMIUM` executable path). Locally served root and dist copies of the staged selector and Skills by Year; only the then-unavailable Picture Studio route/import and stylesheet were omitted. **12 rounds** passed across 320×640 and 390×844 touch emulation and 1280×900 desktop. Verified 44-pixel targets even after activating a spin button, map links, undo, hint/retry, incomplete answers, ties, retained correct fields, wardrobe, 24 carrots and four stars per profile after reload. Constant RNG makes the boundary case reproducible; the game itself samples normally.
- [x] Integrated with Picture Studio and first yearly checklists at `482428e`.

## Berry Baskets · #berries · Years 3–6

One guided example and five independent challenges per year. Whole rows, baskets, trays, jugs and factor pairs are the controls, not tiny berries. Bunny gives feedback on an actual check, not on arranging the board. A hint or retry affects only that challenge’s first-try count. The game adds no timer, personal data, stored answers, network requests or new reward system.

[NSW array teaching examples](https://education.nsw.gov.au/teaching-and-learning/curriculum/mathematics/mathematics-curriculum-resources-k-12/thinking-mathematically-resources/mathematics-s2-s3-go-fish-partially-covered-arrays) and [factor practice](https://education.nsw.gov.au/teaching-and-learning/curriculum/mathematics/mathematics-curriculum-resources-k-12/thinking-mathematically-resources/mathematics-s2-s3-factors-fun) link these representations to MA2-MR-01 and MA3-MR-01. The year-specific national references in the table above determine progression. These are original tasks, not a reproduction of those activities.

- **Year 3 · AC9M3N04, AC9M3A03:** plant equal rows, share one berry at a time or one per basket, pack complete trays, and turn an array to solve related facts. Threes complement the earlier table game. A correct number does not excuse an uneven physical share.
- **Year 4 · AC9M4A02; AC9M4N06 partial:** split at five rows, add the two products, work up to 10 × 10, find both unknowns and divide exactly. This is not a new addition or subtraction level. Four-operation strategy coverage stays partial.
- **Year 5 · AC9M5N02, AC9M5N06–07, AC9M5A01–02:** keep all exact rectangles without double-counting rotations, identify a missing factor and divisor, and split a two-digit product at ten rows. Contrast the full trays that can be sold with the extra tray needed to carry leftovers. Unlike whole berries, the last cups of juice can be divided into quarters or halves. This is practice with selected products, not an exhaustive calculation test or a divisibility-rule algorithm.
- **Year 6 · AC9M6N02:** investigate factor pairs, distinguish prime, composite and square properties, and grow the largest square that a fixed stock can supply. Some numbers take two labels: 16 is composite and square; 1 is square but neither prime nor composite.

### Verification and handoff

- [x] `node --test tests/*.test.mjs`: **75/75** in the isolated source checkout. The six Berry Baskets tests cover 1,002 rounds per year, both RNG boundaries, answer choices, all positive divisors through ten, factor pairs and labels for 1 to 100, inventory and undo, simplified juice fractions, and the scope of the ten updated coverage rows.
- [x] `python tests/berries.mobile.py` using Python Playwright with optional `CHROMIUM` executable path, locally served root and dist entries. **16 rounds** on a copy of integration shell `9aa5d18` with only the then-unavailable English Post import, mount and stylesheet omitted. Tested 320×640 touch at both RNG boundaries, 390×844 touch with retries and hints, and 1280×900 desktop. Checked 44px targets, stable controls as arrays grow, no horizontal overflow, correct and incorrect arrangements, undo, retained answers, Skills by Year links, earned outfit, and 24 carrots/four stars after reload in each profile.
- [x] Combined Berry Baskets and Bunny Post source at `d1e9111`; remote dot milestone `faf9362`.

## Measure Lab · #measures · Years 3–6

The four metric rows now have same-year practice, one worked example and five independent challenges. These are **simulated instruments**: a centimetre on screen is not a physical centimetre. The existing Journey shell handles feedback, retries, hints and Bunny rewards. No timer runs, including during the timer-reading challenge.

The national alignment sheets linked above set the year expectations. Cross-check [NESA outcomes](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/outcomes) and [NSW classroom examples, page 11](https://health-promotion.nnswlhd.health.nsw.gov.au/wp-content/uploads/2025/07/Vegetable-Gardening-in-the-Classroom.pdf#page=11): MA2/MA3-GM-02 (length), MA2/MA3-3DS-02 (capacity component), MA2/MA3-NSM-01 (mass). Real-world measurement and physical instrument handling still need a learner activity.

- **Year 3 · AC9M3M01–02:** choose a tool and unit, estimate by comparing a ribbon with a known strip, set a length and pour to a mark. Use fully labelled scales to read and compare lengths and masses.
- **Year 4 · AC9M4M01:** work out the value of an unlabelled interval, mark a target capacity and compare a mass, temperature and duration against digital readouts. The thermometer starts above zero.
- **Year 5 · AC9M5M01:** choose a unit that preserves a precise whole-number reading on a zoomed scale, then combine units such as kilograms and grams to match a target. The smaller row cannot reach a full larger unit.
- **Year 6 · AC9M6M01:** move the decimal point in either direction. Convert lengths, masses and capacities before solving bottle, trail and parcel problems. Conversion and the follow-up answer must both be right. String-based point movement preserves zeros such as 1005 g → 1.005 kg.

No new area, duration, decimal-arithmetic or number-line outcomes are counted from this practice.

### Verification and handoff

- [x] `node --test tests/*.test.mjs`: **81/81** in the isolated source checkout, including six new tests. Checked 1,002 generated rounds per year, unique estimates, instrument starts and steps, both conversion directions, mixed-unit limits, and 22,500 reversible place shifts.
- [x] `python tests/measures.mobile.py` with Python Playwright and optional `CHROMIUM` path. **16/16 rounds** via locally served root and dist entries on a copy of shell `a85b62e`, omitting only the then-unavailable Sentence Workshop import, registration and stylesheet. Checked 320×640 touch at both RNG extremes, 390×844 touch with errors and hints, and 1280×900 desktop. Verified 44px targets, overflow, labelled graphics, reversal, partial answers, decimal displays, Skills links, ruler pin and 24 carrots/four stars after reload per profile.
- [x] Combined Measure Lab and Sentence Workshop source at `fce2744`; remote dot milestone `90f0e60`.

## Data Lab · #data-lab · Years 3–6

One worked example and five independent challenges per year. The game records fictional observations locally for the duration of a round, with no names, real survey collection, timers or external calls. The existing Year 5 Data Safari line-graph game is unchanged. All four open-ended investigations (AC9M3ST03 through AC9M6ST03) remain **Together**: structured fictional data is not a substitute for learners designing a survey and reporting their own findings.

Year-level sequence: official national references in the table above. Check [NESA Mathematics outcomes](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/outcomes), [NSW Data toss](https://education.nsw.gov.au/teaching-and-learning/curriculum/mathematics/mathematics-curriculum-resources-k-12/thinking-mathematically-resources/mathematics-s2-s3-data-toss) and [Using public data in Stage 3 and 4](https://education.nsw.gov.au/teaching-and-learning/curriculum/stem/stem-on-demand/stem-2023-on-demand/stem-2023-workshop-2) for Stage 2 MA2-DATA-01/02 and Stage 3 MA3-DATA-01/02. The games use original datasets and tasks.

- **Year 3 · AC9M3ST01–02:** tally animal visits and numbers of shells per walk, including zero. Carry the records into one-to-one picture and column graphs. Compare both views to find a missing count. Swapping two entries is still a recording error even when the totals match.
- **Year 4 · AC9M4ST01–02:** tally an animal poll, choose a two-vote picture key, set scaled columns and check when whole stars cannot represent odd counts. Compare a middle peak with an even distribution in classes of the same size.
- **Year 5 · AC9M5ST01:** clean fictional ticket records before charting ordered ratings, distinguish blanks from real zeros, tally discrete data, and identify the mode and shape of a distribution. This is targeted practice, not a full spreadsheet course.
- **Year 6 · AC9M6ST01–02:** compare scores, measured jumps and ordinal ratings. The range depends on observed values, not column heights. Check nominal vote claims by restoring a zero baseline and distinguish a club poll from a school-wide sample. Some headlines remain accurate even if the display exaggerates a difference.

### Verification and handoff

- [x] `node --test tests/*.test.mjs` **96/96** in the source checkout. Seven new tests include 1,002 rounds per year, duplicate and missing records, zero and tied modes, exact keys, attainable chart heights, matching sample sizes, range, misleading axes and honest checklist scope.
- [x] `python tests/data-lab.mobile.py` using Python Playwright and optional `CHROMIUM` path. **16/16 rounds** via a locally served copy of root and dist entries of staged shell `1dcbead`, omitting only the then-unavailable Word Garden import, mount and stylesheet. Verified 320×640 touch at both RNG extremes, assisted 390×844 touch, and 1280×900 desktop. Checked 44px targets, chart labels, re-scaling, undo, targeted correction, early checks, both display views, graph badge, 24 carrots and four stars after reload per profile.
- [x] Data Lab included in the combined audit baseline `e10451f`, remote dot `f337a5f`.

## Area Lab · #area-lab · Years 3–6

**What changed:** three previously missing measurement levels now have playable practice. Year 3 also gets an array-based introduction, not a new national area code. The [independent inventory](../dist/maths-curriculum-inventory.mjs) retains the untested subskills. One worked example and five independent challenges use the standard untimed Bunny progress and rewards. Only Check submits work. Tapping a tile again, undoing a fence step and adjusting rows do not cost a retry.

- **Year 3 · AC9M3N04:** cover mats with equal tiles, build rows by grouping, compare two flower beds and make a connected patch. This is an array application plus NSW Stage 2 tiling, not instruction in the perimeter or rectangle formula.
- **Year 4 · AC9M4M02:** follow the outside edge one stick at a time. Compare length units and square units, pair two half-tiles, estimate the sloping edges of a clipped plot, and compare equal areas with different fencing. Use square counts, not a memorised formula.
- **Year 5 · AC9M5M02:** measure both a regular square and irregular plots with corners and recesses. A 2 m square side means 2 m per exposed edge but 4 m² per tile. Design a garden meeting both a surface and fence constraint. Shared sides never count as fence.
- **Year 6 · AC9M6M02:** build equal rows to establish length × width, recover a missing side, calculate a turf bill, remove a rectangular shed from the yard, and satisfy area and perimeter constraints in either orientation.

The year-specific ACARA and QCAA links are above. NSW links: [Stage 2 A](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/content/stage-2/fae82874e2) and [B](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/content/stage-2/fa880c6188), [Stage 3 A](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/content/stage-3/fad7c142c4) and [B](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/content/stage-3/fa0dfe5fec). The activities support parts of MA2-2DS-03, MA3-GM-02 and MA3-2DS-02. A diagram cannot establish real-world measuring, choosing an instrument, or independently explaining a rule. Not counted: triangle and parallelogram area, composite construction from arbitrary pieces, formal transformation skills, cubic volume or water displacement.

### Verification and handoff

- [x] Staged shell `ac03d11` from `e10451f`, with only the then-unavailable Text Trails import, mount and stylesheet omitted in a separate QA copy. `node --test tests/*.test.mjs`: **118/118**. Five new tests check all 4,096 garden layouts against an independent pair-counting method, multiple solutions per target, holes, turns, exact single-loop completion in either direction, clipped estimates, rotated rectangles and grade-specific activity sets.
- [x] `python tests/area-lab.mobile.py` with Python Playwright and optional `CHROMIUM` executable path: **16/16 rounds** on the locally served root and dist pages. Two 320×640 touch passes at opposite random boundaries, 390×844 touch with hints and retries, and 1280×900 desktop. Verified 44 px targets, no horizontal overflow, grid labels, both fence directions, rejected shortcuts, undo, recoverable errors, Skills by Year, Tile badge, replay and 24 carrots/four stars after reload in each profile. The system Chromium launcher had no installed binary; the local project test Chromium ran the same script.
- [x] Area Lab integrated with Text Trails in local wave 5 source `85888c5`.

## Solid Lab · #solid-lab · Years 3–6

Four Space rows gained year-specific practice. Each round has one guided example followed by five checks. Tap to build or inspect rather than dragging a tiny 3D object. Editing a model, changing the viewing angle and trying a paper fold are exploration, not scored attempts.

- **Year 3 · AC9M3SP01:** stack cubes in layers, compare a flat stage with a tower and choose solids for rolling and stacking based on their surfaces. Count cubes in cm³ by addition, not a formula. Independent sorting with a self-chosen rule remains open.
- **Year 4 · AC9M4SP01:** combine blocks for steps, a chair and a bench. Check the top and front against the model, including hidden cubes, and choose which solid makes a roof. Other 2D outline constructions and freehand sketching remain separate.
- **Year 5 · AC9M5SP01:** finish an open cube net, test the actual folds, turn over the cube to inspect the faces and identify opposites. Complete panels for a triangular prism and a square pyramid. This does not verify independent drawing or folding physical packaging.
- **Year 6 · AC9M6SP01:** compare cuts parallel to the base of square and triangular right prisms, a pyramid and a cylinder. Constant circular sections alone do not make a prism. Separately, use cubes per layer and number of layers to find volume and compare different rectangular prisms of equal volume.

The year-specific links above are for Space. Cubic units come from **NSW**, not an invented national volume code. [Stage 2 A](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/content/stage-2/fa8065c643) and [B](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/content/stage-2/faa2ba21e4) inform models, projections and cm³ counts (parts of MA2-3DS-01/02). [Stage 3 A](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/content/stage-3/fa51e61164) and [B](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/content/stage-3/fa89ed4224) inform nets, equal layers, cm³ and m³ (parts of MA3-3DS-01/02). A solid occupies space. A container’s capacity, measuring displacement and estimating a real cubic metre still need separate hands-on work.

### Verification and handoff

- [x] `node --test tests/*.test.mjs`: **128/128** on staged shell `8fa96b6` with only the then-unavailable Spelling Studio import, mount and stylesheet omitted in a separate QA copy. The fold solver finds [the 11 cube nets](https://education.nsw.gov.au/teaching-and-learning/curriculum/mathematics/mathematics-curriculum-resources-k-12/thinking-mathematically-resources/mathematics-s2-s3-net-exploration-cube) among all 35 connected six-square shapes. Tests vary rotation, reflection and starting face, check multiple solutions, and compare layers and projections for all 4,096 two-by-three stacks up to three cubes high.
- [x] `python tests/solid-lab.mobile.py` with Python Playwright and optional `CHROMIUM` path: **16/16 rounds**, 96 screens, on the locally served root and dist entries. Two 320×640 touch profiles at opposite random boundaries, assisted 390×844 touch and 1280×900 desktop. Checked 44 px targets, no horizontal overflow or clipped labels, invalid folds, edits, retries, hints, Skills by Year, Cube charm, and 24 carrots/four stars retained after reload per profile. No physical phone or child trial.
- [x] Solid Lab integrated in local wave 6 `c93e088`, published dot `1c01c8e`.

## Place Value Lab · #place-lab · Years 3–6

Four missing and two partial concepts gained practice. Each round has a worked example and five independent checks. The player moves digits, trades a bundle for ten smaller ones, orders cards or flags a number line. Changing a card or undoing a trial move does not itself count as an attempt. Column Maths remains the separate written method.

- **Year 3 · AC9M3N01:** read a number name and build a five-digit numeral, including zero placeholders. Rename a four-digit amount in hundreds. Plot and order values beyond 10 000, then build a value from out-of-order expanded terms. The [Mathematics Hub Year 3 guide](https://www.mathematicshub.edu.au/planning-tool/3/number/number-sequence/) connects number names and alternative bundles. Writing names independently remains open.
- **Year 4 · AC9M4N01, AC9M4N05:** read hundredths from a square, exchange one tenth, and order decimal cards. Use doubling and a place shift to pack 20 trays, then divide by 100 by reversing two shifts. Fraction Trail retains its equivalent fraction/decimal practice. The game does not test choosing a strategy for arbitrary multiples.
- **Year 5 · AC9M5N01:** make and rename decimal amounts to thousandths, order numbers with different precision, and place flags on lines below and above one. See [Mathematics Hub Year 5](https://www.mathematicshub.edu.au/planning-tool/5/number/place-value/). Choosing a scale for a completely blank line is separate.
- **Year 6 · AC9M6N01, AC9M6N06:** estimate from rounded inputs, double or halve for multiples of 20, then shift digits on a fixed decimal-point rack. Compare against ×100. Place an overdrawn account and a temperature change crossing zero on signed lines. Treasure Map supplies coordinate practice. Other multiples of powers of ten and independent estimation choices remain open.

See ACARA and QCAA links in the year table. NSW Stage 2 [place value A](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/content/stage-2/fa3867d7b8) and [B](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/content/stage-2/fa1dbb9271) inform MA2-RN-01/02. Stage 3 [numbers A](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/content/stage-3/fa87632ef7), [B](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/content/stage-3/fa0a18f458) and [multiplicative relations B](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/content/stage-3/fa1ff4d43b) inform MA3-RN-01/02 and MA3-MR-01. Large quantities to a billion and independent explanations are not assessed here.

### Verification and handoff

- [x] `node --test tests/*.test.mjs`: **139/139** on isolated staged shell `155b47a`, omitting only the then-unavailable Info Quest import, mount and stylesheet. Six new checks cover formatting, all 10,000 four-place count combinations, 110,000 four- and five-slot rack states, shift invariants and boundaries, rounded estimates, number lines, and exact coverage links. `tests/check-maths-sources.py` matched all 94 AC descriptions by code, 43 NSW stage outcomes and 40 focus parts.
- [x] `python tests/place-lab.mobile.py` with Python Playwright and optional `CHROMIUM` path: **16/16 rounds**, 96 screens on locally served root and dist entries. Tested both random boundaries at 320×640 touch, assisted play at 390×844 touch, and 1280×900 desktop. Checked 44 px controls, no horizontal overflow or clipped button labels, correcting one wrong digit without clearing the others, reversible trades and shifts, ordering and undo, hints and retries, Digit badge, and 24 carrots/four stars retained after reload per profile. No physical phone or learner trial.
- [x] Integrated with Info Quest at local wave 7 source `440c95c`.

## Angle Lab · #angle-lab · Years 3–6

The four angle rows link to separate levels. One worked example and five checks use Bunny’s existing reward rules. Every movement has a button; no dragging a small ray, reading a timer or losing a carrot for exploring.

- [**Year 3 · AC9M3M05**](https://www.mathematicshub.edu.au/planning-tool/3/measurement/measures-of-turn-angles/): open a door or gate to match a target and compare its swing with a square corner. Turn a spinner by one, two or three quarters. Children do not need degree notation.
- [**Year 4 · AC9M4M04**](https://www.mathematicshub.edu.au/planning-tool/4/measurement/measures-of-turn-angles/): rotate the diagram and change the arm lengths without changing the turn. Estimate how many complete right angles fit. Every round includes acute, right, obtuse, straight, reflex and full-turn examples.
- [**Year 5 · AC9M5M04**](https://www.mathematicshub.edu.au/planning-tool/5/measurement/angles-and-parallel-lines/): estimate before revealing a semicircular protractor. Start from zero on the correct inner or outer row, decide between the two readings and classify the angle. Construct angles from both ends in 10° moves.
- [**Year 6 · AC9M6M04**](https://www.mathematicshub.edu.au/planning-tool/6/measurement/angles-and-parallel-lines/): choose the rule justified by the given angles and enter the missing measure. The preview shows the proposed sector. Adjacent angles at an intersection use a different rule from vertically opposite pairs. Other rounds ask about three angles on a line and three or four angles around a point.

See the year table for the ACARA and QCAA descriptions. NSW [Stage 2 geometric measure A](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/content/stage-2/fae78c0853) and [B](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/content/stage-2/fa620a8f93) inform MA2-GM-03. [Stage 3 A](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/content/stage-3/fa35c41b81) and [B](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/content/stage-3/fae314fde1) inform MA3-GM-03. Not tested here: finding angles in a room, choosing and physically aligning a protractor on a sloping arm, constructing arbitrary angles on paper or independently explaining a multi-step proof.

### Verification and handoff

- [x] `node --test tests/*.test.mjs`: **150/150** on an isolated copy of staged shell `cb953ee`, omitting only the then-unavailable Story Sounds import, mount and stylesheet. Tests cover 1–360° in both directions at six starting orientations, two-arc full circles, inner and outer readings from 0–180°, quarter turns, opposite and neighbouring angles at crossings, and 252 generated rounds per year. A signed-zero difference on horizontal axes was normalised in the geometry code. The offline source checker still matched 94 AC codes, 43 NSW stage outcomes and 40 focus parts.
- [x] `python tests/angle-lab.mobile.py` with Python Playwright and optional `CHROMIUM` path: **16/16 rounds**, 96 screens on locally served root and dist entries. Tested both random boundaries at 320×640 touch, assisted 390×844 touch and 1280×900 desktop. Checked 44 px controls, SVG label bounds, no sideways overflow, edit and correction paths, Skills by Year, Angle badge and 24 carrots/four stars retained after reload per profile. The protractor mounts only after an estimate. SVG labels use [text content](https://playwright.dev/python/docs/api/class-locator#locator-all-text-contents) instead of the HTML-only inner text API. No physical phone or learner trial.
- [x] Integrated with Story Sounds in local wave 8 source `79d76f6`.

## Plan Lab · #plan-lab · Years 3–6

Seven missing concepts and one partial concept gained practice. In a school fair setting, players build a number sentence, estimate, find the exact quantity and make a decision. Each year includes a guided example and five independent challenges. Trials, undo and changing a sign are free. Only Check submits work.

- **Year 3 · AC9M3N05, AC9M3N06, AC9M3M06:** estimate a scattered star collection, rearrange it in tens and check how many badges can be made. Plan flags and cone supplies. Build two genuinely different [coin mixes](https://www.mathematicshub.edu.au/planning-tool/3/measurement/money/) for the same fee and give change from a dollar. Reordering the same coins does not count.
- **Year 4 · AC9M4N07, AC9M4N08:** [model fair tasks](https://www.mathematicshub.edu.au/planning-tool/4/number/mathematical-modelling/) using all four operations, including finding seats, sharing paper birds and checking change. A bus budget deliberately lies between the rounded estimate and the actual ticket total. Identify which one would exceed the limit.
- **Year 5 · AC9M5N08, AC9M5N09:** [choose two operations](https://www.mathematicshub.edu.au/planning-tool/5/number/mathematical-modelling/) to include a one-off fee, share after reserving badges or subtract a hire charge from earnings. Compare rounded and actual costs and identify why rounding every charge up can help set money aside.
- **Year 6 · AC9M6N04:** align decimal points on movable strips before solving [sums and differences](https://www.mathematicshub.edu.au/plan-teach-and-assess/teaching/lesson-plans/decimals-adding-and-subtracting/) of mixed-precision race times, lengths, distances and volumes of liquid. Estimates use whole units or tenths. Exact calculations and checks use integer thousandths, not floating-point equality. Garden Market remains linked for prices.

The year table links to ACARA and QCAA. NSW [Stage 2 additive relations A](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/content/stage-2/fa361e2379), [B](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/content/stage-2/fa62ff3cf3) and [multiplicative relations B](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/content/stage-2/fad59f2055) inform the early tasks. [Stage 3 additive relations A](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/content/stage-3/faf843e1ab), [B](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/content/stage-3/fa2ebf6217) and [multiplicative relations A](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/content/stage-3/fafab309e2) inform the later ones. Players are given numbers, rounding instructions and expression layouts. They are not assessed on writing their own scenario, choosing an unrestricted calculation strategy, explaining each step aloud, making change with physical coins or preparing an actual budget.

### Verification and handoff

- [x] `node --test tests/*.test.mjs`: **162/162** in the separate staged QA shell `f63519d`, omitting only the then-unavailable Dialogue Studio import, mount and stylesheet. Tests independently enumerate coin mixes up to eight coins, compare possible operations, check every thousandth from 0 to 20, reject incomplete entries, verify interval boundaries and keep group counts exact when rounding. The offline official inventory check matched 94 AC codes, 43 NSW stage outcomes and 40 focus parts.
- [x] `python tests/plan-lab.mobile.py` with Python Playwright and optional `CHROMIUM` path: **16/16 rounds** over 96 screens on locally served root and dist entries. Tested both random boundaries at 320×640 touch, assisted play at 390×844 touch and 1280×900 desktop. Verified 44 px controls, star regrouping, distinct and repeated coin mixes, editing signs, decimal alignment and erasing, budget decisions, first-try accounting, Plan badge, and persistence of 24 carrots and four stars after reload. No physical phone or learner trial.
- [x] Integrated with Dialogue Studio in local wave 9 source `6d6ac52`.

## Number Machines · #number-machines · Years 3–6

Five gaps and two partial rows gained exact-year practice. One additional existing row links to new examples. Each year has a worked example and five independent challenges. Choose two blocks, run four trials, predict a new input and explain the pattern. The machine follows the player's actual branches, even when wrong. Editing a block clears the old trial and prediction. Only Check submits an attempt.

- **Year 3 · AC9M3N07:** [build decision rules](https://www.mathematicshub.edu.au/planning-tool/3/number/follow-and-create-algorithms/) for twos, fives and tens. Swap the exits. Make a sequence change from equal jumps to doubles or the reverse.
- **Year 4 · AC9M4N02 and AC9M4N09:** [test ones digits](https://www.mathematicshub.edu.au/planning-tool/4/number/odd-and-even/) and [branch on parity or a threshold](https://www.mathematicshub.edu.au/planning-tool/4/number/follow-and-create-algorithms/). Use pairs to explain odd jumps, doubling and tripling.
- **Year 5 · AC9M5N10 and AC9M5N02:** [combine two divisibility tests](https://www.mathematicshub.edu.au/planning-tool/5/number/follow-and-create-algorithms/). Check for a common factor, a shared multiple, either condition or an exception. Distinguish a factor of a number from a multiple of it.
- **Year 6 · AC9M6A01, AC9M6A03 and AC9M6A02:** [grow quarter-tile strips and compare equal decimal jumps with doubling](https://www.mathematicshub.edu.au/planning-tool/6/algebra/use-rules-and-algorithms/). For two [bracketed rules](https://www.mathematicshub.edu.au/planning-tool/6/algebra/find-unknown-values/), find the same missing key across inputs. Test operation order and identify the inverse chain.

These tasks also practise selected NSW [Stage 2 multiplicative relations A](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/content/stage-2/fa3feef933) and [Stage 3 multiplicative relations B](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/content/stage-3/fa1ff4d43b) skills. Conditions, blocks and explanations are supplied. The game does not establish that learners can invent their own algorithms, explain a general proof independently, create original growth patterns or solve equations with two unknowns. See the [residual tasks](../dist/maths-curriculum-inventory.mjs).

### Verification and handoff

- [x] `node --test tests/*.test.mjs`: **178/178** on an isolated copy of staged shell `4da2068`, omitting only the then-missing Word Builders and Paragraph Garden imports, mounts and styles. Every available block combination was tested across 252 generated rounds per year for unique solutions, both branches and independent prediction and reasoning. The tests caught a Year 5 input where all possible machines would stop. A replacement input now distinguishes a factor from a multiple. Independent checks cover decimal and fraction boundaries, parity, inversion and filters. The offline official comparison matched all 94 AC descriptions, 43 NSW stage outcome entries and 40 focus parts.
- [x] `python tests/number-machines.mobile.py` using Python Playwright and an optional `CHROMIUM` path: **16/16 rounds** (96 screens) across locally served root and dist entries. Both random boundaries at 320×640 touch, assisted 390×844 touch, and desktop 1280×900. Confirmed 44 px controls, no horizontal overflow, block edits clearing prior results, error and hint paths, Skill Map links, Machine pin on perfect play, and 24 carrots/four stars per profile after reload. No physical phone or learner trial.
- [x] Integrated with the next English games in local wave 10 source `f572e2c`.

## Map Maker · #map-maker · Years 3–6

Four gaps gained a game and one earlier revision gained an exact-year task. Each level has a guided board and five independent challenges. Tap or use the keyboard; no dragging, timers or external map services. **Map in words** lists each row, including the mirror or centre, axis labels or tile offsets when relevant.

- **Year 3 · AC9M3SP02:** [make a playground plan](https://www.mathematicshub.edu.au/planning-tool/3/space/position-and-location/) from above. Place named landmarks relative to one another, then read the plan in reverse.
- **Year 4 · AC9M4SP03:** [complete mirror and rotational designs](https://www.mathematicshub.edu.au/planning-tool/4/space/transformation-symmetry/) on a square board. Test how many tiles match after a fold or turn. A quarter-turn design also matches at a half-turn, so the question asks for the smallest matching turn.
- **Year 5 · AC9M5SP02 and AC9M5SP03:** [label a plane from zero](https://www.mathematicshub.edu.au/planning-tool/5/space/position-and-location/), plot a flag on an intersection and describe its movement. [Slide, flip and turn](https://www.mathematicshub.edu.au/planning-tool/5/space/transformation/) an asymmetric L into an outline, then identify a change, a mirror line or a property that stayed fixed. Treasure Map still supplies earlier cell-reference practice.
- **Year 6 · AC9M6SP03:** [tile a rectangle](https://www.mathematicshub.edu.au/planning-tool/6/space/transformation/) with hooks, corners and T pieces. Turn or flip the next piece and put its marked square on the floor. A reflected L must actually be present in the finished pattern where required. Turning the piece or pressing Flip twice does not count. All valid layouts are accepted.

These tasks practise selected skills from [NSW Stage 2 Geometric measure B](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/content/stage-2/fa620a8f93), [Stage 3 Geometric measure A](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/content/stage-3/fa35c41b81) and [Stage 3 Two-dimensional spatial structure B](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/content/stage-3/fa0dfe5fec). Independent sketching, diagonal symmetry, choosing scales, describing equivalent chains of transformations and proving a new tiling repeats indefinitely are separate [residual tasks](../dist/maths-curriculum-inventory.mjs).

### Verification and handoff

- [x] `node --test tests/*.test.mjs`: **194/194** on an isolated copy of the complete wave 11 shell `a2ff049`. Tests reconstruct playground clues, enumerate minimal symmetry completions, verify every grid square under each transformation, distinguish ordered pairs and check all legal stamp orientations. A search through both versions of each starting floor confirmed solutions, including multiple valid arrangements. The offline comparison matched 94 AC descriptions, 43 NSW stage outcome entries and 40 focus parts.
- [x] `python tests/map-maker.mobile.py` with Python Playwright and optional `CHROMIUM` path: **16/16 rounds**, 96 boards on locally served root and dist. Both 320×640 touch random boundaries, assisted 390×844 touch and 1280×900 desktop. The first narrow-screen check exposed a move button squeezed by a more general row style. An explicit two-column layout fixed it. Verified 44 px targets, no clipping or sideways overflow, placement and undo, labels, overlap and overhang refusal, a non-reflected floor retry, text directions, keyboard activation, print media visibility, hints, Map badge, 24 carrots and four stars per profile after reload. No physical phone, printer, screen-reader or learner trial.
- [x] Integrated with the Bunny Post extension in local wave 11 source `1bfd5a8`.

## Clock Quest · How long? · #clock · Year 3

**85 playable, 4 partial, 0 wholly unserved and 4 adult investigations** across 93 maths rows. This describes available activities, **not** complete instruction or assessment of every outcome.

- **AC9M3M03:** choose **How long?** in Year 3 Clock Quest. Estimate the combined length of two activities, advance a simulated elapsed-time display in jumps, then compare the result with a minute, hour or day. Plan an exact one- or two-minute break and order mixed-unit events. Each round has a worked example and five independent challenges. Nothing counts down. Speed is never assessed.
- **AC9M3M04:** the default **Clock hands** activity still covers reading and setting times to the minute. Switching activities keeps the current board, hints and retries until leaving Clock Quest. The two activities share the Pocket watch unlock. Other years keep their original Clock Quest levels.
- The [national workbook](https://www.australiancurriculum.edu.au/content/dam/en/curriculum/ac-version-9/downloads/curriculum-workbook.xlsx) distinguishes duration from reading a clock. See [Mathematics Hub: Time and duration](https://www.mathematicshub.edu.au/planning-tool/3/measurement/time-and-duration/) and [NSW Stage 2 Non-spatial measure B](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/content/stage-2/fa6271aa71). Independently estimating an unfamiliar activity and timing it with a real device are still [separate tasks](../dist/maths-curriculum-inventory.mjs).

### Verification and handoff

- [x] `node --test tests/*.test.mjs`: **204/204** on an isolated copy of wave 11 integration `1bfd5a8`. Across 1,002 rounds, tests check 60/60/24 rollovers, unique nearest estimates, short jump paths, shorter/same/longer, every exact break pair and all 24 orderings of each deck. The official offline inventory check matched all 94 AC descriptions, 43 NSW stage outcomes and 40 focus parts.
- [x] `python tests/clock-duration.mobile.py`: **8/8 rounds** in the two activities on locally served root and dist entries. Tested both random boundaries at 320×640 touch, assisted 390×844 touch and 1280×900 desktop. The first narrow-phone run exposed a pressed-state target below 44 px. Kept the Year 3 hit areas at 44 px or larger. Confirmed feedback, undo/reset, mode switching without duplicate rewards, first-try counts, Pocket watch, and 12 carrots/two stars per profile after reload.
- [x] Existing `tests/year4-maths.mobile.py`, `tests/year5-maths.mobile.py` and `tests/year6-maths.mobile.py` passed at all three sizes with saved rewards and earlier year restoration. Browser scripts require Python Playwright and accept an optional `CHROMIUM` path. Not tested on a physical device or with learners.
- [ ] Integration owner: regenerate annual and stage docs and verify the combined release.

## Priorities after this milestone

1. **Year 4 partial rows (AC9M4N06 and AC9M4A01):** compare efficient calculation strategies and balance expressions with an unknown.
2. **Year 6 partial rows (AC9M6N03 and AC9M6N05):** order and justify several fractions, then solve multi-step fraction problems using equivalent forms.
3. **Adult investigations:** preserve real observations and discussion separately from game practice.
