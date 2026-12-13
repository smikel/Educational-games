# Little Thinkers

Five gentle, phone-friendly games for age eight. **Missing Number** asks children to make an equation true, with multi-step challenges and a gentler warm-up. **Word Detective** uses letter feedback and optional clues to solve a short secret word. **Maths Match** pairs equations with their answers, and **Pattern Pop** asks players to spot the rule in a number sequence. **Column Maths** teaches right-to-left carrying and borrowing with working boxes and a number pad, including subtraction through zero. Use the in-game touch controls or a keyboard. Word Detective offers the standard five-letter, six-guess format. There is no timer, player account, third-party tracker, or server-side player record.

## Run locally

Serve the static `dist/` directory over HTTP, for example:

```sh
python3 -m http.server 8000 --directory dist
```

Open http://localhost:8000. Browser module imports require HTTP rather than double-clicking the HTML file.

## Add another age level

The first release deliberately exposes only age eight. Add age-specific number builders and word banks as separate content modules before adding an age picker. Keep difficulty choices short and stay within the same phone-friendly game shell.

Bunny’s expression changes as you play. Correct solutions give a carrot and completed rounds give a star. First-try maths, columns and pattern rounds, a solved word, and a matching round with no misses unlock outfits. The browser stores completed-round counts, carrots, stars and outfits locally. It does not save names, guesses or answers.

Run engine tests with `node --test tests/*.test.mjs`.

## Deploy from GitHub Pages

In the repository's **Settings → Pages**, select **Deploy from a branch**, then **dot** and **/(root)**, and save. GitHub Pages reads the root `index.html`, which loads the game files under `dist/`. `main` does not need to change.

After changing `dist/index.html`, run `node scripts/sync-pages.mjs` and commit the refreshed root `index.html` with the change. Run `node scripts/sync-pages.mjs --check` to check they agree. This deployment publishes a public website; only the browser on each device stores game progress.
