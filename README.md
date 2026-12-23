# Little Thinkers

Phone-friendly games for Years 3–6, with Year 3 as the default. Word Detective keeps six guesses, with a choice of four to seven letters. There is no timer, player account, tracker or server-side progress record.

- **Missing Number:** make a friendly ten, find a missing addend or minuend, and count back. Optional warm-up and 2, 4, 5 and 10 times tables.
- **Column Maths:** start with two-digit addition, then one carry. Try subtraction without regrouping before an exchange. Finish with three-digit addition without regrouping. Work right to left and check one highlighted box at a time: write the answer before carrying, and finish exchanging before subtracting. **Show counters** opens the Tiny Parcel Depot. Pack ten parcels or split a bundle without changing its value. On the paper, write each replacement above the crossed-out digit. Type a number and press Enter in the active box, or use the keypad and **Check box**. After a round, **Try 3-digit exchanges** includes borrowing through zero.
- **Maths Match:** addition and subtraction first; mix in simple times tables after a round.
- **Pattern Pop:** ten different patterns per round. Year 3 counts forwards and backwards in 2s, 5s and 10s. Year 4 introduces doubling, growing and alternating jumps. Year 5 practises multiples, common multiples and halving. Year 6 works in decimals. Mix it up uses the same year-specific questions.
- **Fraction Trail:** find, compare and combine parts of a whole on number lines.
- **Clock Quest:** read and set analogue clocks, or estimate and compare durations in the Year 3 How long? mode.
- **Word Workshop:** choose prefixes and spell words when adding a suffix.
- **Story Sleuth:** solve one guided case, then five new cases with the raccoon detective. Each has two scored checks: choose an answer and pin the line that supports it. Reopen the solved files to see why each clue fits.
- **Geography:** Choose Year 3 for Landform Lookout, Year 4 for Climate Detective, Year 5 for Habitat Rescue, or Year 6 for Conservation Council. Five missions per expedition, no timer. See [the NSW syllabus links and scope](docs/GEOGRAPHY.md).
- **Spelling Bee:** spell five words at your own pace. Optional audio, written clues and first-letter hints make it playable with or without sound. Nothing is saved or counted toward learning rewards.
- **Sudoku:** solve a 4 × 4 or 6 × 6 board with no timer. Both boards remember their place on this device if you leave or refresh the page.
- **Word Detective:** choose four, five, six or seven letters (five by default); each round has six guesses and optional Hard mode.
- **Year 4 and up:** Treasure Map (grid references, directions and route planning) and Clause Quest (join ideas by time or reason). Year 4 extends Fraction Trail, Clock Quest, Word Workshop and Story Sleuth.
- **Year 5 and up:** Data Safari (tap graph points and sort wildlife sightings) and Paragraph Patch (organise sentences into a paragraph). Year 5 adds new levels to Fraction Trail, Clock Quest, Word Workshop, Story Sleuth and Clause Quest.
- **Year 6:** Garden Market (test discounts, compare offers and build a basket) and Comma Press (edit Bunny’s newspaper). Clock Quest, Treasure Map, Word Workshop, Story Sleuth and Paragraph Patch gain Year 6 levels. Where a game has no new level, the play screen labels the earlier practice level.

The [NSW K–10 Mathematics syllabus](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/outcomes) groups Years 3 and 4 as Stage 2. These games practise selected early skills, particularly MA2-AR-01, MA2-AR-02 and early MA2-MR-01. See [NSW teaching guidance](https://education.nsw.gov.au/teaching-and-learning/curriculum/mathematics/leading-mathematics-k-12/leading-mathematics-k-6/mathematics-3-6-syllabus-information). They practise selected Stage 2 skills, not the whole curriculum.

**Find a game:** Tap Maths, English, Geography or Puzzles, or search by title or skill (try “borrowing”, “clock” or “wordle”). The catalogue only shows games available for your selected year, with a review badge if a game uses an earlier year's practice. **Mix it up** stays at the top. In a mixed round, Spelling Studio can ask players to repair a spelling in context and, in later years, apply the rule to another word. Context Clues asks players to choose a word’s meaning and the sentence that supports it, from direct clues in Year 3 to figurative uses in Year 6. Reading Evidence asks players to pick an answer and its strongest supporting sentence, from finding a fact in Year 3 to judging what a comparison can show in Year 6. Spelling Bee, Sudoku and 2048 are optional Puzzles for fun, separate from the selected year, Mixed Practice, Surprise me and learning rewards. Sudoku and 2048 keep their own boards on this device.

## Round length

Mix it up and regular learning practice have ten scored challenges. Warm-ups are extra. A hint, wrong answer, or part of a multi-step challenge does not advance the challenge counter in the scored round. Mix it up covers all six learning topics and rotates the four extra slots. If a challenge needed retries or a hint, the result offers one related activity to practise next at that same year level. Small authored question banks can repeat after using available variants.

Shorter, authored activities keep their own endings: the Clause Quest trail, Picture Studio story album, Bunny Post whole-text map, Text Trails case/newsroom modes, Comma Press newspaper, and Paragraph Patch writing desk keep their complete project shape. Paragraph Garden and Word Builders keep the steps in their short books. Word Detective is one word with six guesses, and Maths Match is one six-pair memory board. Spelling Bee, Sudoku and 2048 remain free-play puzzles, outside learning rounds.

## Run locally

Serve the static `dist/` directory over HTTP, for example:

```sh
python3 -m http.server 8000 --directory dist
```

On Windows, extract the playtest ZIP first, open the extracted folder in VS Code, and run this in its PowerShell terminal:

```powershell
py -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000. Stop the server with Ctrl+C. There is nothing to install if Python is already available. Browser module imports require HTTP rather than double-clicking the HTML file.

## Add another age level

Use the **Play at** selector on the home screen. Your selection stays in this browser. See [the Years 3–6 plan](ai-agent/YEAR-LEVELS.md) for the progression and verification checklist.

**Difficulty within a year:** Open Pattern Pop (Years 3–6), Story Sleuth (Year 4), or Clock Quest (Year 4). Choose **Challenge** in the game's **Difficulty** selector, then tap **Start round**. Pattern Pop hides a number at the start or inside the sequence; Story Sleuth asks you to select two lines that support your answer, then check them together. Clock Quest compares two trips across noon and shows the arrival calculations after checking; its Clock hands activity stays unchanged. Standard stays available, and selecting a different difficulty only ends the current round when you start the new one. Rewards are shared and the two question histories are separate. Other games keep their existing difficulty or game-specific modes.

Choose **Surprise me** to try an eligible Maths or English game other than the one you just played.

Bunny’s expression changes as you play. The carrots and stars you’ve earned decorate **Bunny’s Garden**. Finish rounds in three different games to bring butterflies, and choose which rewards to display. Nothing is spent or lost. Correct solutions give a carrot and completed rounds give a star. Perfect independent checks, first-try rounds, a solved word, and a matching round with no misses can unlock outfits. The browser stores completed-round counts, carrots, stars and outfits locally. Bunny’s progress does not include names, guesses or answers.

Run engine tests with `node --test tests/*.test.mjs`.

## Deploy from GitHub Pages

In the repository's **Settings → Pages**, select **Deploy from a branch**, then **dot** and **/(root)**, and save. GitHub Pages reads the root `index.html`, which loads the game files under `dist/`. `main` does not need to change.

After changing `dist/index.html`, run `node scripts/sync-pages.mjs` and commit the refreshed root `index.html` with the change. Run `node scripts/sync-pages.mjs --check` to check they agree. This deployment publishes a public website; only the browser on each device stores game progress.

## Skills by Year

**Chance Lab** uses spinners and draws to teach probability and compare predicted with observed results. **Picture Studio** covers visual language through picture clues, framing, comic order and diagrams. **Berry Baskets** turns arrays and sharing into a hands-on puzzle, then moves through remainders to factor pairs, primes and squares. **Bunny Post** lets players edit letters and notices for different readers, improving order, purpose and clarity. **Measure Lab** teaches choosing a tool, reading scales and converting metric units. **Sentence Workshop** lets you edit a sentence and read the result against a brief. **Data Lab** lets kids tally observations, build graphs and check whether they support a claim. **Word Garden** practises choosing meanings in context and noticing effects in original verse. **Area Lab** lets kids cover a plot, trace its boundary and reason about area and perimeter. **Text Trails** asks players to link evidence in two short original texts. **Solid Lab** lets kids build shapes in layers, fold cube nets and compare slices. **Spelling Studio** lets them repair a word and build a different word using the pattern. **Place Value Lab** lets kids build and trade place values, scale decimals and place signed numbers. **Info Quest** lets them browse fictional guides, find the right page, and check the source or edition. **Angle Lab** lets kids compare turns, read a virtual protractor and reason about missing angles. **Story Sounds** plays with rhythm, puns, imagery and writing styles. **Plan Lab** connects estimates, calculation and real decisions in four levels. **Dialogue Studio** practises apostrophes, direct and reported speech, and comma use in Years 3–5. Year 6 keeps the facts the same while adapting a message for two audiences, with the original Year 5 bank still available as a labelled review. **Number Machines** lets children run a rule, trace its steps and predict an unseen result. **Paragraph Garden** and **Word Builders** add Year 3 paragraph, verb and word-pattern practice and remain labelled Year 3 revision for older learners. **Map Maker** has its own playground maps, folds and tiling challenges. **Bunny Post** also offers “Map a whole text” in Years 3 and 5.


The syllabus map separates concepts with a tested game at the selected year from partial practice, planned games and skills best practised with an adult. The [curriculum audit](ai-agent/syllabus/README.md) adds a complete inventory of ACARA v9 English and Maths content-description codes by year, separate NSW stage outcomes and focus areas, and named gaps inside broad descriptions. The in-app Skills list still tracks selected game practice. It aligns selected practice to Australian Curriculum v9 and NSW Stage 2/3; it is not a substitute for formal assessment.

After changing the per-subject concept data, run `node scripts/sync-syllabus.mjs` to refresh the checklists. Check consistency with `node scripts/sync-syllabus.mjs --check`.
