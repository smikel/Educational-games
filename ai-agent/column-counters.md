# Column Maths: counters and paper order

The default round is unchanged in difficulty. The learner now sees one writable box, checks it before moving on, and gets a plain instruction for the active place. In addition, write the lower digit before noting a carry. In subtraction, record the changes to the upper number before writing the bottom answer. Incorrect entries clear only the active box; a checked note is not cleared.

The optional **Show counters** toggle uses a separate model of labelled 100, 10 and 1 counters. Tap to group ten counters and move one left; split a group and move ten right; or remove the specified number in subtraction. A two-hop split handles an empty tens column. The model does not write into the paper boxes or award extra carrots; the learner records their own work. Resetting the counters or hiding them doesn't touch the sum. The browser remembers the toggle preference. Existing rewards keys are unchanged. The harder round is only offered after completing an ordinary round.

## Verification
- Column arithmetic and counter conservation with 1,000 generated rounds across both difficulty modes.
- Exact worked examples for combining tens and for 407 − 168: 4 hundreds / 0 tens / 7 ones → 3 / 10 / 7 → 3 / 9 / 17.
- DOM tests check one active box, correction, scoring, replay and toggle persistence without erasing working.
- See `tests/columns-counters.mobile.py` for the browser test; device and learner testing not performed.

Released on GitHub Pages. 59 Node tests passed. Completed five default and four extension sums at 320 and 390 CSS pixels, including the toggle, carry, two-hop split, retry, replay and reward checks. Hosted game script, counters module and stylesheet matched the tested bytes.
