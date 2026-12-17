# Little Thinkers replay coverage

The target is 100 complete learning rounds without a repeated scored prompt for each supported game and year. A ten-question game needs 1,000 distinct challenges. Story Sleuth uses five cases with two checks each, so it needs 500 distinct cases. Word Detective needs 100 distinct answers per chosen length. Repeatable warm-ups, hints, and the standalone just-for-fun puzzles are separate.

## What is guaranteed and what isn't

- Pattern Pop: 100 full rounds per year (Years 3–6) verified against displayed instructions and sequences, not shuffled answer positions. Year 4 also completed all 100 rounds in a 390px Chromium window with nine full reloads.
- Year 4 Clock Quest (Elapsed Time), Data Lab, Fraction Trail and Missing Number: each completed 100 ten-question rounds on a 390px Chromium viewport, with no repeated displayed challenge and nine reloads.
- Story Sleuth: 100 ten-check rounds verified for Years 3–6 in the generator tests; Year 4 also completed 100 rounds in Chromium. Word Detective: 100 distinct answers for each of the four word lengths in persistence tests. Spelling Bee: 100 five-word rounds (500 unique clues and target words) verified at a 360px Chromium viewport, including a reload.
- Year 4 Mixed Practice: 100 ten-question rounds per test seed across reconstructed sessions, with the six-topic mix preserved. This is not a rendered-browser proof for every Mixed route or year.
- The browser remembers a bounded local history for the updated learning routes at the same site address, in the same browser profile. Private browsing, clearing site data, and playing on a different device/site address do not carry that history across. Existing progress and rewards are stored separately.
- Mixed Practice tries unseen questions within each of its six domains, including alternate source games when a small bank runs dry. A small bank can still recycle when all available material for a domain has been used. Do not describe the entire catalogue as meeting the target until the domain and game audits pass.

## Reproduce

Run JavaScript tests with `node --test tests/*.test.mjs`. Run `node scripts/audit-replay.mjs 4` to inspect the Year 4 mathematics and Mixed Practice source counts, or pass `0` to check Years 3–6. The audit compares normalized question signatures, not final rendering, and reports the first repeated round instead of treating fallback repeats as new content. Standalone specialty games such as Plan Lab, Area Lab, Solid Lab and Map Maker still fall short; a shuffled choice list does not count as a new challenge.

With Playwright and Chromium available, use `python tests/replay-100.browser.py` to exercise Year 4 Pattern Pop through the actual app, or set `CHROMIUM` to an existing Chromium executable.
