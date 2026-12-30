# The kit for the shorts

One short = one folder in `../scenes/ID`. Work in `$W`, the folder with the studio, the stems, `kit/` and `k/`.

1. `rec.py` records new sentences (Neo). `spec.py` in `k/ID` says which pieces of the film are spoken, where the music starts, and the words on the screen.
2. `build.py ID` cuts the voice, writes the clock for the studio, mixes, sets the words. It checks every word against the recording.
3. `tall-studio.patch` and `tall.ts` belong in the studio: `film(shot, …)` plays a scene of a film on the tall page, in the film's own time, with another window. `copy.py` copies a scene file and moves single things. After a new route: `dev.sh`.
4. `sheet.sh PAGE out.jpg t t t …` shows moments. Then `shoot.sh ID` films in the cloud (each run has a port of its own: warm machines may still run an older studio), `finish.sh ID NAME` joins, adds the words and looks for jumps.
5. `thumb.mjs` sets the cover, `texts.py` writes the text for YouTube.
