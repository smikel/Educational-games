# Year 3 maths: curriculum check and game plan

**Status, 13 December 2026:** Two activities implemented for the existing phone-first shell. Both have a worked example and five untimed, independently scored challenges. They extend, rather than replace, Missing Number, Maths Match, Column Maths and Pattern Pop. The earlier games emphasise arithmetic, inverse operations and skip counting. These two add number-line reasoning and time.

## What the child practises

| Game | Learning sequence | Evidence of understanding |
| --- | --- | --- |
| Fraction Trail, `#fractions` | Hop halfway with guidance, move to a named fraction, read a position in quarters, compare single hops on equal-length trails, complete a whole in fifths and read tenths. | The child must count equal spaces, not marks, and use the same whole for both sides of a comparison. Guessing from a numerator alone is not enough. |
| Clock Quest, `#clock` | Read half past with guidance, read quarter to, set the hands in five-minute steps, read five-minute then single-minute times, and set the clock to an exact minute. | The child builds an hour and minute separately and moves an analogue clock to a digital target. The short hand moves continuously. Feedback identifies which part was right, and a reset lets the child try again. |

The example earns a carrot but does not determine mastery. The five challenges check first answers without hints; corrections still earn a carrot. Completing a round earns one star. Five unassisted first answers qualify for the Trail badge or Pocket watch through the existing Bunny shell. No timed penalty, new tracking, external assets or storage keys.

## Scope and sources

- [Australian Curriculum v9.0 Year 3 mathematics, content alignment via QCAA](https://www.qcaa.qld.edu.au/downloads/aciqv9/mathematics/curriculum/ac9_maths_yr3_as_cd_alignment.pdf): AC9M3N02, fractions and combining parts into a whole; AC9M3M04, analogue and digital hours and minutes, including reading to the minute.
- [NESA Mathematics K–10 (2022) outcomes](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/outcomes): MA2-PF-01, equal lengths on a number line; MA2-NSM-02, interpreting time. The NSW [overview](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/overview) explains that Stage 2 spans Years 3 and 4. The games address selected parts of these outcomes, not all of Stage 2. They do not require seconds or formal operations on unlike denominators.
- **Progression ideas, not included in this Year 3 milestone:** [Year 4](https://www.qcaa.qld.edu.au/downloads/aciqv9/mathematics/curriculum/ac9_maths_yr4_as_cd_alignment.pdf) equivalent positions on related number lines and elapsed time across am/pm; [Year 5](https://www.qcaa.qld.edu.au/downloads/aciqv9/mathematics/curriculum/ac9_maths_yr5_as_cd_alignment.pdf) add and subtract related fractions, convert 12- and 24-hour times; [Year 6](https://www.qcaa.qld.edu.au/downloads/aciqv9/mathematics/curriculum/ac9_maths_yr6_as_cd_alignment.pdf) solve a journey from a timetable. Keep year-specific round generators separate so the entry-level tasks do not become harder.

## Verification

- `node --test tests/*.test.mjs` in the maths checkout: 28/28 passed, including 1,002 generated rounds per game, unique valid responses, clock hand angles and short paths for hand-setting.
- Chromium, using an isolated local copy of the integration menu with the unrelated English imports omitted: played both games via the Pages root at 320 × 640 (touch), via the dist entry at 390 × 844 (touch) with error, reset and hint paths, and at 1280 × 900 (desktop). Checked progress, rewards, no duplicate stars on replay, persistence after reload, touch button size, no horizontal overflow and feedback in the viewport.
- Not a physical phone or child playtest. The integrated deployment is verified separately.
