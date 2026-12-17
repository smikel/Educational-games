# Geography in Little Thinkers

Go to **Play at**, select a year, and tap **Geography**. The app supports Years 3–6. The [NSW HSIE K–6 Syllabus (2024)](https://curriculum.nsw.edu.au/learning-areas/hsie/hsie-k-6-2024/outcomes) specifies outcomes by stage, not by individual year. The year labels below are this game's suggested progression within those stages. These games practise selected skills, not the whole syllabus.

| Game | NSW stage and outcome | What players do |
| --- | --- | --- |
| Year 3: Landform Lookout | Stage 2 · HS2-GEO-01 | Read a legend to match symbols to land and water features; use relative position to locate them. |
| Year 4: Climate Detective | Stage 2 · HS2-GEO-01 | Read rainfall charts with a shared scale and compare seasonal patterns in model Australian environments. |
| Year 5: Habitat Rescue | Stage 3 · HS3-GEO-01 | Examine a local place, then select two affordable actions to address environmental problems such as erosion or trampling. |
| Year 6: Conservation Council | Stage 3 · HS3-GEO-01 | Choose a management action for a protected or shared place and select the strongest evidence for it. |

The [NSW Department of Education syllabus information](https://education.nsw.gov.au/teaching-and-learning/curriculum/hsie/leading-hsie-k-12/leading-hsie-k-6/hsie-k-6-syllabus-information) sets out implementation from 2027. See its [geography microlearning](https://education.nsw.gov.au/teaching-and-learning/curriculum/hsie/professional-learning-hsie-k-12/hsie-k-6-professional-learning-catalogue/hsie-k-6-microlearning) for descriptions of the outcomes. During the 2015 syllabus transition, the activities also practise selected map and environment skills in the [Geography K–10 Syllabus (2015)](https://www.nsw.gov.au/education-and-training/nesa/curriculum/hsie/geography-k-10-2015). This is not a question-by-question crosswalk.

Maps, rainfall data and field reports are fictional and labelled in the games. Geography uses the shared local Bunny’s Garden rewards and replay rules, and does not change ordinary Mix it up or Surprise me. Its optional harder companion uses a second linked check in the same year, not a different Geography title. The games have no timer, audio, accounts, location requests or external assets. Every map square is a keyboard button with a grid reference and symbol name; rainfall bars have numeric values in a table.

## Run and test

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
node --test tests/*.test.mjs
node scripts/sync-pages.mjs --check
python tests/geography.browser.py
```

Use a separate terminal for the server. The browser test uses Python Playwright with Chromium; set `CHROMIUM_PATH` if needed. The Pages entry is tested at a simulated repository subpath, as well as the standalone `dist/` entry. For example, the Year 3 game is `http://127.0.0.1:8000/?year=3#geography`.
