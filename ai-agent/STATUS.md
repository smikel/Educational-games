# Status

Age-eight release is implemented. The maths game defaults to two-digit arithmetic, exact division, and bracketed equations, with an optional warm-up. Word Detective uses a locally validated five-letter word, six guesses, optional Hard mode and a curated answer pool. Maths Match pairs calculations with answers, and Pattern Pop includes doubling, increasing jumps and alternating differences.

**Verification:** The Node test suite covers generation, maths answers, matching, repeated letters, dictionary validation, Hard mode, completion and local module links. Desktop Chrome exercised the four games. The spelling board and card interactions were also checked in 320px and 390px preview frames; this was not a physical phone playtest.

Completed-round counts, Bunny’s carrots, golden stars and wardrobe are saved locally. The bunny responds to checked answers; completing a round gives a star, and each game can unlock an accessory. Desktop browser checks verified retry, exactly one carrot per correct answer, a perfect-round outfit, and persistence after reload. No account or gameplay data is collected by the game code. Additional age bands are still planned, not yet built.
