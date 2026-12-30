# 5-1, seven or five

How this short was made, so that the next one is quicker. Work in `$W`, the folder that holds the studio, the stems and `s1/` (see `../HANDOFF.md`).

1. `voice.py` cuts the voice in the silences of the film, puts the new opening (`new-voice.py`) before it, and writes the clock of the short to `routes/v5s/talk.json`.
2. `../kit/tall-studio.patch` teaches the studio the tall page `/v5s` (1080 × 1920, lines 1.55 times as wide). `s_stairs.ts` has the four scenes; it belongs in `routes/v5s/`.
3. `shots.mjs` makes sheets of single moments, `film.mjs` films at twice the size and makes it smaller, in pieces on machines in the cloud (`pack.sh` first).
4. `mix.py` lays voice, music and effects together, `caps.py` and `caps.mjs` set the words, `join.py` makes both versions, `check.py` looks for jumps.

Lessons: a line laid over a zoom may appear only when the zoom has settled. A counter that turns into a formula keeps its size and its place. 4100 pictures at twice the size take about 14 minutes on 15 machines.
