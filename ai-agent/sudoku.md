# Sudoku playtest

Open **Sudoku** in the maths catalogue in any year. Start with 4 × 4 (2 × 2 boxes). Switch to 6 × 6 (2 × 3 boxes) for a longer puzzle. Rows, columns and outlined boxes must contain each permitted number exactly once. There is no timer, difficulty tied to school year, or penalty for using a hint.

Tap a square and a number on the pad, or use arrow keys and the number keys. Backspace/Delete erases from the selected square; printed clues cannot be changed. Exclamation marks indicate a conflict, independent of colour. Check validates the filled squares without giving the answers; Hint points to a forced square (or a square needing correction). A completed board earns a carrot and a star. Sudoku is a full game in the catalogue, not a mixed-practice question.

Both sizes generate fresh puzzles locally. We remove clues only if all empty squares can still be deduced, one legal digit at a time. That also proves the solution is unique: every step places a number forced by the earlier clues. A separate capped backtracking solver verifies uniqueness in tests. The current board stays in memory while played; do not navigate away if you want to continue the same board.

Run the engine and browser tests:
- `node --test tests/sudoku.test.mjs`
- `python3 tests/sudoku.mobile.py` with Python Playwright's Chromium installed, or use `CHROMIUM_PATH` to select another Chromium executable.
