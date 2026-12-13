# Status

Age-eight release is implemented. The maths game defaults to two-digit arithmetic, exact division, and bracketed equations, with an optional warm-up. Word Detective uses a locally validated five-letter word, six guesses, optional Hard mode and a curated answer pool. Maths Match pairs calculations with answers, and Pattern Pop includes doubling, increasing jumps and alternating differences.

**Verification:** The Node test suite covers generation, maths answers, matching, repeated letters, dictionary validation, Hard mode, completion and local module links. Desktop Chrome exercised the four games. The spelling board and card interactions were also checked in 320px and 390px preview frames; this was not a physical phone playtest.

Completed-round counts, Bunny’s carrots, golden stars and wardrobe are saved locally. The bunny responds to checked answers; completing a round gives a star, and each game can unlock an accessory. Desktop browser checks verified retry, exactly one carrot per correct answer, a perfect-round outfit, and persistence after reload. No account or gameplay data is collected by the game code. Additional age bands are still planned, not yet built.

**Column Maths:** Four sums guide a learner through ten checked columns, with 2- and 3-digit addition and subtraction, including borrowing through zero. First-try completion earns a flower clip. The 320px browser preview passed a full four-sum round, including a wrong carry that kept the correct answer cell, then 502 − 177 regrouped through zero. No physical phone test.

## NSW Year 3 default

Rebalanced the four maths games. Missing Number uses single-operation prompts; Match starts with addition and subtraction; Pattern uses fixed skips; Columns progresses from no regrouping to one carry and one borrow. Spelling and Bunny progress keys are unchanged.

## Column Maths paper-order update

The bottom answer comes before the carry. Easier subtraction now comes before borrowing, with one highlighted box at a time and hints based on the current digits. The bottom answer waits until both exchange notes have been written.

## Year 3 curriculum expansion

- Maths agent: added Fraction Trail and Clock Quest with a demonstration and five independent checks per round. See [outcomes, design and test evidence](maths-year3.md).
- English agent: added Word Workshop (prefixes and suffix spelling changes) and Story Sleuth (inference and text evidence). See [outcomes, design and test evidence](english-year3.md).
- Root integration: retained all five earlier games and the existing save keys. Each new game has a perfect-round accessory. The 32 integrated Node tests and mobile-width browser checks passed; no physical phone or child playtest yet.
- Next: Year 4 first, then Years 5–6. Add curriculum-aligned levels to reusable games and new games for gaps, without changing the Year 3 default. See [delivery checklist and candidate scope](YEAR-LEVELS.md).


## Year 4 curriculum expansion

- Added Treasure Map and Clause Quest at Year 4. Fraction Trail, Clock Quest, Word Workshop and Story Sleuth have separate Year 4 progressions; Year 3 question banks are preserved. The new selector defaults to Year 3, remembers a local choice and supports a direct `?year=4` link.
- See [maths agent evidence](maths-year4.md) and [English agent evidence](english-year4.md). The combined build passed 39 Node tests, nine Year 4 Maths browser rounds and six Year 4 English touch rounds with navigation, retries and reward checks. No physical phone or child playtest yet.
- Next: Year 5 maths and English from this release, then Year 6, with an additional game and levels in established games where useful. See [Years 3–6 checklist](YEAR-LEVELS.md).

## Year 5 and Bunny’s Garden

- Added Data Safari (read and tap a line graph, compare sightings and find the mode) and Paragraph Patch (build paragraphs one sentence at a time). Year 5 has new Fraction Trail, Clock Quest, Word Workshop, Story Sleuth and Clause Quest levels. See [Maths](maths-year5.md) and [English](english-year5.md) for curriculum mapping and agent test evidence.
- Each game still gives its normal carrots, stars and outfits. At any year level, those rewards now unlock six garden decorations that can be shown or shelved; three different finished game routes unlock the butterflies. Existing carrots, stars and outfits carry across without assuming which games were finished before the change. No accounts, timers, spending, streaks or data transmission. The optional Surprise me button avoids immediately repeating the last game.
- Integrated verification: 49 Node tests, nine complete Maths mobile/desktop rounds, eight English touch rounds, and two Garden journeys with a real finished round, legacy rewards, reload and direct decoration controls. No physical phone or classroom test.
- Next: Year 6 against ACARA v9 Year 6 and NSW Stage 3; retain prior years, use a distinct mechanic and add deeper levels where appropriate. Keep plan and evidence current on `dot`.

## Year 6: completes the requested year bands

- Garden Market teaches buying within a budget and reasoning about discounts. Clock Quest adds timetable and transfer constraints; Treasure Map adds axes, negative coordinates and four quadrants. [Maths curriculum and evidence](maths-year6.md).
- Comma Press lets learners edit punctuation and print Bunny’s newspaper. Word Workshop works with roots and technical words, Story Sleuth compares viewpoints and evidence, and Paragraph Patch adds off-topic sentences. [English curriculum and evidence](english-year6.md).
- The four year levels coexist and remember the player’s setting. For a game with no new level, the latest appropriate earlier practice is labelled. Bunny’s Garden and full Word Detective are available across Years 3–6. No prior scores or wardrobe items were reset.
- Combined verification: 55 Node checks, nine Year 6 maths mobile/desktop rounds, eight Year 6 English touch rounds, plus earlier-year browser regressions and Garden checks. No physical phone or learner assessment. Released from `dot` root. The public index, year selector, Maths, Comma Press and Paragraph Patch Year 6 modules matched the tested build byte-for-byte.
- No Year 7 was requested. Next useful evidence is a child trying representative games on the target phone, not adding more levels blindly.


## Syllabus coverage pass: first release

- New game families: Chance Lab (all four year levels, visible repeated trials and predictions) and Picture Studio (all four visual-language levels). They complement rather than replace Column Maths, earlier games and Bunny rewards.
- [Year-by-year Markdown index](syllabus/README.md) and the in-app **Skills by Year** show the same map. Scope: 196 Maths and English concept rows spanning Years 3–6; exact-level tested practice for 47, partial coverage for 27, 87 game gaps, and 35 marked for adult-led practice. This is not a claim of full syllabus coverage or attained mastery.
- See [Maths audit](maths-coverage.md) and [English audit](english-coverage.md) for the official evidence and deliberate gaps. The generated Markdown is checked against the live catalogue data.
- Combined checks cover exact-year entry, both subject filters, all eight new tier flows, correction/retry, accessible controls, persisted rewards and existing games. No physical learner test.
- Next: hands-on arrays/sharing in Maths and purpose/audience/text structure in English; update only specific standards each shippable round actually covers.

## Syllabus coverage pass: arrays and editing for readers

- Berry Baskets: plant rows, share in baskets, split an array, interpret remainders and discover factor pairs. Later rounds introduce primes, squares and why 1 is neither prime nor composite. [Maths mapping and evidence](maths-coverage.md).
- Bunny Post: edit letters and notices for real reasons and readers. Learners choose a purpose, put information in useful order, or revise what is distracting or unclear. It keeps writing and collaboration outcomes separate from assessed game practice. [English mapping and evidence](english-coverage.md).
- The combined catalogue now records 63 playable, 23 partial, 75 gap and 35 adult-led concepts. [Checklists by year](syllabus/README.md) remain generated from the same two catalogues as the live Skills list.
- Integrated verification: 78 Node tests and combined Chromium suites for both new games, Skills by Year, Chance Lab and Picture Studio.
- Next: metric tools and units plus sentence editing. A physical phone or learner playtest has not been done.

## Syllabus coverage pass: measurement and editing sentences

- Measure Lab: choose and read an instrument, compare graduated scales, combine metric units, or convert and compare decimal measurements according to the year level. [Maths alignment and limits](maths-coverage.md).
- Sentence Workshop: change an intact sentence then read it against a brief, from subject agreement and time to specificity, embedded clauses and precise actions. [English alignment and limits](english-coverage.md).
- The [curriculum checklists](syllabus/README.md) now distinguish 74 playable concepts, 23 partial, 64 gaps and 35 adult-led. No physical learner test has been performed.
- Integrated check: 89 Node tests and Chromium runs for both new games, Skills by Year, Berry Baskets and Bunny Post.
- Next: collecting and presenting data, and choosing words in context.

## Syllabus coverage pass: data displays and vocabulary

- Data Lab adds tallying, charts, survey cleaning and evidence for headlines by year. Data Safari remains available and independent investigations still require a person. [Maths coverage evidence](maths-coverage.md).
- Word Garden uses two contextual clues to practise word meanings, synonyms and opposites, precise terminology and the effects of verse. [English coverage evidence](english-coverage.md).
- Current practice map: 86 playable concepts, 19 partial, 56 gaps and 35 adult-led. These are game concepts, not the number of official curriculum codes.
- Integrated verification: 100 Node tests and both new games plus Skills by Year in Chromium. No physical learner test.
- Next: independently inventory the full national Maths and English description codes, and separately the NSW Stage 2/3 outcome codes. Flag every official code absent from the practice map.

## Full-code curriculum audit

- Checked all 197 Australian Curriculum v9 Maths and English descriptions for Years 3–6 against the official workbook. The former game rows did cite all those codes, but cited codes did not make all component skills visible.
- [Year and NSW stage checklists](syllabus/README.md) now show every national code separately, 62 distinct NSW outcomes, and specific skills missing or incompletely represented by the games. Three NSW English outcomes not represented in prior Markdown are now explicit: digital creation in Stage 2 and handwriting and digital creation in Stage 3.
- Tables distinguish game practice from the curriculum. NSW stage focus areas and material residuals are listed and linked; every individual NSW content point, national elaboration and achievement standard is not transcribed. No mastery claims.
- No gameplay or saved rewards changed in this audit.

## Syllabus coverage pass: area and paired evidence

- Area Lab: build, estimate, measure and trace from grid arrays into area and perimeter tasks, with a year-appropriate progression. Three previously uncovered maths concepts now have games; volume and physical measuring are not claimed.
- Text Trails: link evidence using pairs of complete short original texts. Four new English concepts have same-year games and examples about historical and media contexts remain partial. The descriptions and scope flags explain the limits.
- The game practice map now has 93 playable concepts, 20 partial, 48 gaps and 35 adult-led. The two inventories still list every national description and NSW stage outcome.
- Integrated verification: 123 Node tests plus Area Lab, Text Trails and Skills by Year in Chromium.
- Next: solid geometry/volume and a dedicated spelling mini-game. No physical learner test.

## Syllabus coverage pass: solids and spelling patterns

- Solid Lab: build models from cubes, examine 3D properties, test nets and compare slices. The extra NSW cubic-unit practice is kept separate from capacity.
- Spelling Studio: locate a missing grapheme chunk and independently build another word that uses the pattern. Written context and explicit examples support the task without claiming to assess oral or independent extended writing.
- Integrated verification: 133 Node tests plus Solid Lab, Spelling Studio and Skills by Year in Chromium.
- The game practice map now has 101 playable concepts, 19 partial, 41 gaps and 35 adult-led. Inventories remain synchronized and show excluded subskills. Next: place value and navigating or checking information. No physical learner test.

## Syllabus coverage pass: place value and information sources

- Place Value Lab: make and rename numbers, move digits by place, compare decimal or signed values, and reason about estimation at the appropriate year. Map and Fraction routes retain relevant practice.
- Info Quest: browse fictional print and web guides freely, locate a detail, then give evidence for how it was found or whether it is current. Games have no external lookup, timed score or claim to assess open-web research.
- Integrated verification: 144 Node tests and both games plus Skills by Year in Chromium.
- The game practice map now has 111 playable, 17 partial, 33 gaps and 35 adult-led. Full official inventories and targeted residuals remain visible. No physical learner test.

## Syllabus coverage pass: angles and literary effects

- Angle Lab: compare turns, classify angles, estimate and construct with a virtual protractor, and reason about a missing sector. Four more measurement concepts have playable practice. Physical protractor alignment and free-form proof remain separate.
- Story Sounds: mark a rhythm, change a line of wordplay, add an image or a sound effect in original writing, and support a choice of writer with a style clue. Four more English concepts have year-specific games; no oral performance or speed requirement.
- Integrated verification: 156 Node tests, both new games and Skills by Year in Chromium.
- The practice map has 119 playable concepts, 17 partial, 25 gaps and 35 adult-led. The complete official inventories remain linked. Next: practical modelling and dialogue/punctuation. No physical learner test.

## Syllabus coverage pass: practical planning and dialogue

- Plan Lab: estimate, choose operations, calculate and make a practical decision using materials, quantities and classroom-fair contexts. Guided choices are not proof of independent modelling.
- Dialogue Studio: repair speech punctuation, report what a character said and show ownership, with native Years 3–5 and labelled Year 5 review in Year 6. Comma Press remains separate.
- Integrated verification: 168 Node tests plus Plan Lab, Dialogue Studio and Skills by Year in Chromium.
- The practice map has 131 playable concepts, 16 partial, 14 gaps and 35 adult-led. The four remaining English game gaps are all in Year 3 and listed separately from the remaining subskills or person-led work.
- Next: number rules, paragraph groups and verb meaning, and building words. No physical learner test.

## Syllabus coverage pass: numerical rules and Year 3 English

- Number Machines: build a rule, watch and check its steps, predict a fresh output and justify it. Progresses from sorting and repeat rules to parity, divisibility, fractional patterns and brackets.
- Paragraph Garden: group details into coherent paragraphs and test verb choices. Word Builders: segment longer words in print, rebuild with a new spelling pattern, then use and recall homophones in context. Both are native Year 3, earlier practice for other year levels.
- Integrated verification: 184 Node tests and combined touch checks for all three routes and Skills by Year.
- The practice map now has 142 playable concepts, 14 partial, 5 game gaps and 35 adult-led. All five wholly unserved game rows are in Maths; English still has partial and adult-led work and is not fully covered.
- Next: map and transformation skills, plus whole-text structure within Bunny Post. No physical learner test.

## Syllabus coverage pass: maps, transformations and whole texts

- Map Maker: map a playground from landmarks, test symmetry, label coordinates and tile a surface. Treasure Map remains available. Programme feedback checks geometry, not merely the act of pressing a button.
- Bunny Post now has “Map a whole text” in Years 3 and 5. It teaches sections, shape and purpose, including charts and labels. Year 5 text structure remains partial without spoken comparison.
- Integrated verification: 198 Node tests; combined Chromium checks cover Map Maker, original Bunny Post, the new text maps and Skills by Year.
- The map has 148 playable concepts, 12 partial, 1 game gap and 35 adult-led. The only wholly unserved game row is Year 3 duration.
- Next: add duration and illustrated literature practice; do not claim oral, extended, or human-led work has been assessed. No physical learner test.

## Syllabus coverage pass: duration and picture stories

- Clock Quest Year 3 adds the untimed How long? mode for estimating, comparing and using seconds, minutes, hours and days. Simulated jumps avoid waiting and the original clock-hands mode remains the default. Physical timing remains separate.
- Picture Studio Years 3–4 adds original illustrated stories. Change the scene and check how visual details affect character clues, mood or tension. Extended interpretation and human-led work remain outside the game.
- Integrated verification: 208 Node tests; Clock Quest duration, original Picture Studio, picture stories and Skills by Year ran in Chromium.
- 151 playable concepts, 10 partial, no wholly unserved game rows, and 35 adult-led activities. Coverage status means practice, not mastery or entire descriptions covered. Official checklists retain their detailed gaps. No physical learner test.
- Next: deeper practice for Year 4 strategies/equations and paragraph cohesion.

## Syllabus coverage pass: balances and paragraph cohesion

- Missing Number now has a native Year 4 balance round: fill either side of an equality and use efficient place-value strategies, including exact division. Original Year 3 rounds stay unchanged.
- Clause Quest adds Year 4 Paragraph trails: trace recurring words, follow time and conditions, then select an ending that makes the paragraph cohere. The original clause mode remains available.
- Combined checks: 218 Node tests, balance at two phone widths and desktop, both Clause Quest paths and the Skills by Year map at 320px and 390px. No physical learner test.
- The map now has 154 playable concepts, 7 partial, 0 game gaps and 35 adult-led. Next: Year 6 fraction ordering and operations, and Year 5 claim evaluation.

## Syllabus coverage pass: Year 6 fractions and Year 5 evidence

- Fraction Trail adds Year 6 comparison and placement on a shared number line, plus adding and subtracting fractions by renaming equivalent parts. Years 3–5 remain available.
- Text Trails adds Year 5 Build a case: restate a concern fairly, match evidence and a reason, and revise a reply. Practice uses fictional evidence; independent research and judgement using real sources remain partial.
- The map now has 156 playable concepts, five partial English rows, no game gaps and 35 adult-led activities. Maths has 89 playable rows and four adult-led investigations. This does not assess every subskill or certify mastery.
- Next: improve Year 6 extended writing practice and gather physical phone playtest feedback when available.

## Syllabus coverage pass: make and revise a page

- Year 6 Paragraph Patch now includes Make a page. Choose a story, report or proposal, plan for its reader, draft two paragraphs, choose an illustration, write a caption and review the revision. The original arrangement puzzles are unchanged.
- The activity does not upload or retain the player's draft. An explicit download saves the revised text and a description of the picture on the device. Self-checking and a completion star do not grade the writing.
- The Year 6 writing row stays partial: guided drafting is practice, not independent writing or an authentic reader's feedback. Counts remain 156 playable, five partial and 35 adult-led.

## Syllabus coverage pass: Mars newsroom

- In Years 4 and 6, Text Trails compares two attributed summaries of NASA reports on Ingenuity: the first flight as news in 2021 and the mission as a whole in 2024. Select evidence about how publication date, purpose and available facts changed the emphasis.
- The original game and Year 5 case mode remain. Opening a linked NASA source is optional. Two years use the same pair of texts; independent reading across sources remains partial.
- The map remains at 156 playable, five partial and 35 adult-led. The remaining priority is to test representative games on the target phone and practise open-ended reading, writing, speaking and investigations with a person. Do not turn these limits into extra quizzes.
