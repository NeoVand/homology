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

| `node check/moments.mjs OUT WIDTH cols scene@t …` | many moments in one browser, in the given order, with the time under them |
| `node check/enter.mjs scene …` | what pops up or vanishes in the open picture |
| `node check/clip.mjs OUT scene t pictures` | films a short stretch here, for `motion.py` and `around.py` |
| `python check/around.py clip:picture:x:y …` | three pictures around a jump, cut out around the place |
| `node check/fast.mjs scene@t …`, `stages.mjs`, `parts.mjs` | seconds per picture in 4K; by stage; without one body after the other |

| `node check/full.mjs DIR scene@t …` | whole pictures in 4K, as files |
| `python check/spots.py DIR OUT [k]` | the most detailed places of them, dot for dot, sixteen to a sheet; remembers what has been on a sheet |
| `node check/near.mjs OUT scene@t:x,y …` | chosen places dot for dot (430 x 240 of the 1920 picture) |
| `python check/strip.py PIECE first count x y [w h]` | a place in pictures that follow each other, from a filmed piece |

Don't change the studio while a browser photographs: the page loads again and waits for ever.
Never more than two browsers at a time.
