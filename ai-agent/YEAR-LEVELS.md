# Little Thinkers: Years 3–6

## Delivery order

1. **Year 3 first:** add Maths and English skill games with coached practice, then independent questions. Preserve existing Year 3 difficulty, the full Word Detective game, the column working order and Bunny’s existing wardrobe and progress.
2. Add **Year 4**, then **Year 5**, then **Year 6**. Each release should both extend existing games where the skill genuinely progresses and add games that cover a different skill. Do not unlock levels before their content and checks are ready.
3. Publish from `dot` and `/(root)`, keep `main` unchanged, and check the hosted entry point on a phone-width viewport.

## Curriculum basis

- Use the Australian Curriculum v9 per-year achievement standards to distinguish year levels. Map to NSW NESA outcomes for Sydney: Years 3–4 are Stage 2, and Years 5–6 are Stage 3. A stage outcome does not by itself assign a new question to its first or second year.
- [ACARA primary curriculum, Years 5–6](https://www.australiancurriculum.edu.au/media/7163/primary_scope_and_sequence_years_5-6.pdf), [NESA Mathematics syllabus](https://curriculum.nsw.edu.au/learning-areas/mathematics/mathematics-k-10-2022/overview), [NESA English outcomes](https://curriculum.nsw.edu.au/learning-areas/english/english-k-10-2022/outcomes). Verify specific outcome identifiers before shipping a level. These games cover selected skills, not whole curricula.

## Progression design

- Give the player a visible year choice once a second year is playable. Default existing and new players to Year 3; remember a chosen year locally. Keep game deep links usable, existing progress keys intact and no account required.
- Use year-specific banks and generators, not simply larger numbers or longer passages. Reuse interaction patterns where appropriate; add a new game when the learning goal needs a new representation or decision. Preserve Australian English and mobile touch controls. Design for roughly 5–10 minutes per round, no timers or progress loss for wrong answers.
- Candidate Maths ladder to validate: Year 4 fractions and equivalents / larger place-value and multiplicative reasoning; Year 5 decimals and links to familiar percentages; Year 6 compare and convert equivalent representations, use fractions or percentages of quantities and check the reasonableness of results. Consider measurement, real contexts and data games as distinct additions.
- Candidate English ladder to validate: Year 4 affixes, base words and evidenced inference; Year 5 more complex word families, reference words and connecting ideas across paragraphs; Year 6 evaluating strength of evidence, comparing perspectives and revising a sentence or paragraph. Keep Word Detective available at full strength instead of forcing age-based versions.
- Verify representative practice, wrong-answer feedback, independent scoring, retry behaviour, Bunny rewards, navigation, reload, mobile widths and GitHub Pages assets per release.

## Status

- [x] Year 3: Fraction Trail, Clock Quest, Word Workshop and Story Sleuth shipped, with 32 unit tests and desktop/mobile browser checks.
- [x] Year 4: Treasure Map and Clause Quest, plus four distinct Year 4 levels and the year selector, integrated and verified locally. 39 unit tests and 15 completed integrated browser rounds.
- [x] Year 5: add Data Safari and Paragraph Patch and five new levels mapped to ACARA v9 and NSW Stage 3. Add Bunny’s Garden and a surprise game picker at all supported levels.
- [x] Verified the public Year 5 entry and new modules.
- [x] Year 6: Garden Market, Comma Press, and five progression levels built against selected ACARA v9 Year 6 and NSW Stage 3 outcomes. Earlier practice is labelled, not silently re-levelled.
- [x] Verified the public Year 6 entry and new modules against the tested build.
- Physical-phone and learner play testing is still unverified.
