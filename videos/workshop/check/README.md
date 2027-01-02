# One workshop for every film
All of this runs in the studio folder `series/` (bring it back with `workshop/studio.py restore DIR`), while the studio answers on port 5300. A film is one line in `check/films.json` (route, folder, scenes, footnotes, draft clips). Choose it with `FILM=v9b` (the newest is the default).

| command | what it tells you |
|---|---|
| `node check/list.mjs` | all scenes in order, gaps and overlaps in time. Writes `scenes.json`, which the others need |
| `check/run.sh v9b` | all lettering: does it touch other lettering, a footnote or the edge? does it stay long enough to be read? |
| `node check/sheet.mjs OUT from to step [width] [columns]` | a contact sheet over any stretch of time |
| `node check/shot.mjs OUT WIDTH scene@t …` | chosen moments (`C=3` for three columns) |
| `node check/crop.mjs OUT scene t x y w h [scale]` | a detail. At most scale 2, real 4K: more runs out of memory |
| `node check/notes.mjs part parts` | every footnote once, in its scene |
| `node check/cpu.mjs 2 scene@t …` | processor seconds per picture in 4K, true even on a busy machine |
| `node check/prof.mjs scene@t …` | where the time of a picture goes |
| `python3 workshop/motion.py film.mp4 …` | every single picture: what jumps, what stands still, what flickers |
| `check/movie.sh v9b` | the finished clips or the film: length, black pictures, jumps |

Never more than two browsers at a time.
