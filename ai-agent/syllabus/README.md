# Years 3–6 syllabus coverage

Each year has a game-practice checklist and a complete national inventory of English and Mathematics content-description codes. Unmapped codes are explicit. The status columns describe practice, not learner progress.

- [Year 3](year-3.md)
- [Year 4](year-4.md)
- [Year 5](year-5.md)
- [Year 6](year-6.md)

The [ACARA official curriculum workbook](https://www.australiancurriculum.edu.au/content/dam/en/curriculum/ac-version-9/downloads/curriculum-workbook.xlsx) is the baseline for national code completeness.

NSW outcomes have separate inventories: [Stage 2 (Years 3–4)](nsw-stage-2.md) and [Stage 3 (Years 5–6)](nsw-stage-3.md).

The app shows the practice evidence under **Skills by Year**. Run `node scripts/sync-syllabus.mjs` after editing a coverage data module; run it with `--check` as a release gate. Definitions:

- **Game ready:** A playable game practises this distinct concept at the selected year level.
- **Partly covered:** Only a subset or an earlier-year review is currently available.
- **Game still to build:** No meaningful playable mini-game yet; the row records the next idea.
- **Practise together:** Best practised with a person; we do not pretend software has assessed this skill.

Start with the Australian per-year scope and check its equivalent NSW stage content. Do not assume a single NSW stage outcome has been fully covered by one mini-game.
