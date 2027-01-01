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
- `llama3.ts` a llama with bones and wool (walks with planted hooves, turns its head; white, black, half and half) · `gull3.ts` · `taxi` as before
- `building.ts` the house from single stones, level by level: ground = axioms, a drawing of light = definition (the plan), arch = lemma, hall with dome = theorem, lookout = corollary. Without the fifth stone, arch, hall and lookout turn back into their drawing.
- `qm.ts` one body, round at both ends · `domino.ts` fewer, larger, clean, stands still until its turn
- `inside.ts` flying through space from inside: cubes, 4 around an edge (flat), 5 (hyperbolic), 3 (closed). 129, 661, 8 cubes within four steps (`cells.py`).
- `decal.ts` lines drawn by the surface · saddle that fills the picture · hat and saddle from real cut paper
- fork in the road instead of the trap (proof by contradiction) · Khayyam: two lines of equal length, English below, calendar · Greenland on the globe first, then on the map
- basement: the staircase goes on below the ground: counting, then the nine axioms of sets
- animals: heads in two clean curves (2D) · London: no rain before the word rain · slippery road · the same lock as on the doors
- Scotland as a real landscape with real (3D) llamas

## Progress (kept up to date)
- [x] Voices of all 13 sections recorded (`v8/talk/`), word for word. `inside` has to be recorded again with "upside down" (the back of one's own head is seen upside down: looking a little up, the light comes from a little below). 
- [x] `inside.ts`: exact intersections (a beam is a quadratic equation in all three spaces). 2 s for 960×540 here; film it in small pieces.
- [x] `llama3.ts` + `tools/llama/make.py`: 40 000 points, 24 bones, wool in shells, real eyelids. `at(t, P, yaw, scale, {way, stand, yaw, nod, blink, graze}, {coat: 0 white, 1 black, 2 half})`. CYCLE = way of one whole cycle in metres.
- The user sent "Golden Alpaca LLama 3d model free" (https://skfb.ly/pMQYt) by iRahulRajput, CC BY 4.0 (http://creativecommons.org/licenses/by/4.0/). No bones, and an alpaca: used as a portrait among the animals that are not llamas (scene `meadow`). The credit line, word for word, goes into the YouTube description. Unpacked in the scratchpad under `dl-alpaca/`.
- [x] `qm.ts` is one body now. [x] `building.ts` (levels, drawing of light, lamps, the fifth stone is taken away).
