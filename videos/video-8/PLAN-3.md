# Video 8, third version: the plan (answers FEEDBACK-2.md)

Script: `talk_text_v3.py` (about 30 minutes). Work folder of the scenes: routes/v8 (version 2 kept in git, commit a3c4134).

## New rules from this review
1. **Time to read.** Nothing that is written may leave before it can be read at leisure. Checked by machine: `readchk.mjs` (every text: full for at least 1.2 s + 0.33 s per word, formulas 2.5 s, a stone with rules 4 s).
2. **No dip into the dark inside one thought.** The dark is only for a new subject. Same place = same scene, the camera moves on.
3. **No picture sequences for people or animals.** People: two pictures that dissolve, only the head inside a soft mask, everything around it stays one and the same picture. Animals: 3D models with real bones.
4. **Lines on a surface are drawn by the surface** (distance to the curve in its shader): they end exactly at the border, can never poke out, and what lies behind is dotted.
5. **What is said happens in the picture on that word** ("this rule, and this rule": each lights up).
6. **Writing on dark stone is white**, rules are numbered, each rule on one line, colours only where they help.
7. Words to avoid: "keeps the rules" (say: satisfies), "there is" for the symbol (say: there exists), "turned it around".
8. Something in the corner must not draw the eye (a gull glides, it does not beat).

## What is new
- `llama3.ts` a llama with bones and wool (walks with planted hooves, turns its head; white, black, half and half) · `gull.ts` · `taxi` as before
- `building.ts` the house from single stones, level by level: ground = axioms, a drawing of light = definition (the plan), arch = lemma, hall with dome = theorem, lookout = corollary. Without the fifth stone, arch, hall and lookout turn back into their drawing.
- `qm.ts` one body, round at both ends · `dominoes.ts` fewer, larger, clean, stands still until its turn
- `inside.ts` flying through space from inside: cubes, 4 around an edge (flat), 5 (hyperbolic), 3 (closed). 129, 661, 8 cubes within four steps (`cells.py`).
- `lay.ts`, `surf.ts` lines drawn by the surface · saddle that fills the picture · hat and saddle from real cut paper
- fork in the road instead of the trap (proof by contradiction) · Khayyam: two lines of equal length, English below, calendar · Greenland on the globe first, then on the map
- basement: the staircase goes on below the ground: counting, then the nine axioms of sets
- animals: heads in two clean curves (2D) · London: no rain before the word rain · slippery road · the same lock as on the doors
- Scotland as a real landscape with real (3D) llamas

## Done
All scenes are built on the clock of the voices (31:57.2). The scenes: `s_01` why, `s_02` the three parts, `s_10` Euclid to Farkas Bolyai, `s_11` the son, `s_12` worlds, `s_13` inside to Einstein, `s_15` choosing axioms, `s_20` rules, `s_30` the house, `s_40` if, `s_45` the promise, `s_50` every and exists, `s_60` the stairs and the basement, `s_70` the end.
- New modules that stay for the series: `lay.ts` (lines in a surface), `surf.ts` (any surface, can be cut open, chosen edges golden), `inside.ts`, `building.ts`, `llama3.ts` (also small, for herds), `gull.ts`, `road.ts`, `moor.ts` (ground, 5000 plants, mountains all round, railway bank), `dominoes.ts`, `mercator.ts`.
- Checks: `readchk.mjs` (time to read), `overlap.mjs` (lettering), `pure.mjs` (a picture depends on its moment alone, whichever way it is reached), `loads.mjs`, `sweep.mjs` (sheets with the time below each picture).
- The heavy scenes are filmed in short pieces: key `pc` in `film-v8.json`.
