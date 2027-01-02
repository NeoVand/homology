# The course: what we are doing, and what must not be forgotten

A film series (channel: Ergo) and an interactive book that grow together. This file is the memory of the project.
Read it before any work on a film or on the book. Change it whenever a decision changes.

**First `PLAYBOOK.md`**: all preferences of the user and all lessons, in the order in which a film is made, with a checklist for every stage. This file here is the long memory behind it.

- **No dip into the dark where the camera runs on.** Between two scenes at the same place (house, pond, table) the pair goes into `glide` in `film-vN.json`: the second scene begins with exactly the last picture of the first. Lights, signs and years are carried over by `seams.json` (`seamstate.mjs` measures them, `seampair.mjs` and `seamdiff.py` compare both sides).
- **Nothing may stay cut by the edge of the picture while the camera rests**: no year, no portrait, no symbol. Look for it in the half-second sheets.

## The aim

The best course on homology and cohomology there is, built up from scratch. A video is there to bring one thing home,
to make it click, and never to confuse. The first four videos reassure: we start from the very basics. From the fifth on
the ideas get richer, so the explanations get fuller. Short clever lines are not enough any more.

## What went wrong with the first version of video 5 (rejected)

It strung 25 facts together, with two or three small sentences for each. The parts were good, the thread was missing.
What follows from that, for every video and every chapter:

1. **One question, one line of thought.** Every idea needs the one before it and is needed by the one after it. If a piece can
   be taken out and nobody misses it, it is taken out, or moved to the video where it belongs.
2. **Say where we are on the journey.** At the start: what is in the bag, what is missing, why the trip needs it. The packing is a
   review. The viewer should feel that soon the foundations come, and then the real building.
3. **A reason, not only a fact.** “The staircase stays seven” is a claim. “Every step is the same triangle again, only smaller” is a reason.
4. **Whole sentences that explain.** The hosts talk things through. No ping-pong of three-word lines.
5. **Every sign is defined before it is used.** (There was a t, and nobody had said what t was.)
6. **Nothing is shown for a second and taken away.** A picture arrives, is looked at, changes slowly, and stays until it is understood.
7. **What is said is literally true in the picture.** A stick that fits must fit, tip to tip. Squares are flat, not cubes. Plus signs stand
   level with their neighbours. What lies behind a ball is hidden or dotted. The camera stands where the thing we talk about can be seen.
8. **Say exactly what is meant.** A distance between two portraits is the difference between two pictures, not between two people.
9. **The user sees and hears a draft before the 4K film is made.**

The rest of the style (night, glass, thin threads of light, formulas set whole, quiet sound, no slogans, a little humour) is in
`rules.py` of the workshop and in the notes to each video.

## Decisions

- **The packing is split into chains.** Films: 2 numbers and letters, 3 powers, primes and counting, 4 addresses, **5 distance**,
  **6 the circle**. Then how to read mathematics, then sets.
  - Video 5, “How far is it for a bird?”: Pythagoras and why it is true, the taxi that turns more and more, two addresses, a needle in a
    box, two pictures, how closely one should look, and a ring that nobody has drawn.
  - Video 6, “How often did you go around?”: the wheel, the angle as a way walked, cosine and sine as an address, the walk pulled apart
    in time, and the count of turns, which no wobble can change.
  - Taken out of the old video 5: Archimedes and the skin of a ball (needs a real, slow argument with a zoom, and goes where the
    curvature of a sphere is added up), the ant on the ball, the rope around the Earth, the rope with twelve knots, the 370 proofs, the cat
    made of circles, the history of the word sine (these may come back in video 6 or later, where they serve something).
- **Video 1.1, “How to use this course”**: short, calm and beautiful, right after the big picture. What comes first, what comes next,
  and why in that order. It ends where the packing begins.
- **The book follows the same chains.** The old chapter 0.2 (about 11 900 words, 29 figures) is five chapters now, each with one question:
  - 0.2 Numbers and Letters (what does it take to make subtraction always possible, and what can one letter do?) · 0.3 What Comes Back (what day
    is it in 2^100 days?) · 0.4 An Address for Every Point (how do you say exactly where a point is?) · 0.5 How Far? (how far apart are two points if
    all you know is their addresses?) · 0.6 Once Around (where are you now, and how often have you been round?) · 0.7 How to Read Mathematics.
  - Every chapter begins where the last one stopped, and ends with the question that it cannot answer. 2.1 takes up the taxi, 2.3 the turns.
  - Old links go on working, in both languages: `src/lib/content/moved.ts` knows where every section of the old chapter is now.
  - The skin of a ball has its reason in 4.8, figure 4.8.8, “The peel of an orange”.
  - Not reached: the five together are longer than the old one, about 17 900 words and 36 figures (2 300 to 4 300 words each). Openings,
    exercises and summaries of their own, and the new parts of 0.5 and 0.6, make up most of it. 0.3 is the longest and the first to cut.
- Every finished video feeds the book, and a video is embedded in its chapter once it is on YouTube.
- Titles start with the number of the video. Thumbnails show one thing from the topic, never a knot unless it is about knots.
- **Thumbnails are classy and clever, not shiny** (the user on 30 December 2026, about a glass door with a golden key: “I want something more classy. The thumbnails have started getting very glisten-y and less clever.”). First comes one thought that one understands at a glance and smiles about, then the picture. Matte, quiet materials (paper, linen, wood, chalk, plaster) and warm lamp light, with a little of the series' own colors (violet, ink blue, teal, muted gold). No iridescent glass, no gold frames, no glow outlines, nothing that looks computer-made. **Only the picture is quiet; the layout never changes:** the same gold number with the same colored line, the same letters, the same night, at the same heights as on all others (“this is going to be on a list. It should look exactly like our previous thumbnails”). The title is short and all bold. **Clever means visually clever: the image itself does the trick, without any words in it.** An equals sign on paper whose bars were made of the words “because no two things / can be more equal” was rejected at once: “beyond disappointing … By clever, I mean visually clever, and not like this.” So: several different picture ideas side by side first, the user chooses, then one or two are finished (two, if the user wants to test them against each other on YouTube). Signs in the picture are real, correct and dark enough to be read in a small picture. Example: the two of video 7, an integral sign that is a reading lamp, and a page of formulas that is lifted like a curtain; tools in `videos/video-7/tools/` (`lampthumb.sh`, `curtthumb.sh`, `rows.py` measures the heights of the lines).
- Every thumbnail is built like those of videos 1–5: picture LEFT, words RIGHT, plain night behind, number, title and subtitle at the same heights. One single object like a small sculpture, no ground, no scenery. (`videos/cloud/thumb.mjs` sets it.) 1.1 and 6 once had it the other way round; the user noticed at once.

## Shorts

A thread of its own makes three or four YouTube Shorts from every film that the user has signed off: `videos/shorts/HANDOFF.md`, branch `claude/shorts`.
It works only in `videos/shorts/` and on cloud shelves that begin with `shorts-`. When a film is signed off, the film thread does three things:
puts the three sound layers, `words.json`, `scenes.json`, `footnotes.json` and the new studio on the shelf `shorts-shelf`, adds the film to the table in the
handoff, and sends the shorts thread a message.

## Where things stand

- **2 January 2027, evening: video 9, THIRD version, 26:35, 1080p preview for feedback.** The second one was reviewed in detail (`video-9/FEEDBACK-3.md`), the answer is `video-9/PLAN-3.md`. 56 scenes, all in the house look and built from the library; opening: the Riemann hypothesis and the seventeen million lines; proof = the way from the axioms to the theorem; then four ways (direct, contradiction, induction, construction), what a step is (modus ponens, the Tortoise), proofs as programs (Lean), limits (Gödel), convinced without knowing why (zero knowledge), and why V − E + F = 2 (water and a tree), the torus, the last walk in Kaliningrad.
  Code: `video-9/third/` (`studio/` = route `v9c`, tools). New order of work: `film.py pack | film | join` films at 1080p, 30 pictures a second, footnotes in the picture, each piece encoded once: **about 5.5 machine hours and ten minutes for the whole film instead of 36** (12 with all repairs of this round). Checks on the filmed pieces: `fsheet.py` (sheets), `blank.py` (empty seconds), `flash.py` (flashing), `ends.mjs` (nothing cut off), `seq.py` (pictures in a row, enlarged).
  Nothing in 4K before the sign-off.
- **2 January 2027: video 9, second version, “What Is a Proof?”, 34:07, reviewed, replaced by the third.** The narrative of `video-9/PLAN-2.md` was approved (“Okay, this is good. … It needs to be absolutely perfect and really cared for.”, the whole message in `video-9/FEEDBACK-1.md`). 53 scenes in the new look (real light, lens, bodies from Blender), 44 footnotes.
  Code: `video-9/second/` (`studio/` = route `v9b`, `bl/` = bodies), tools: `workshop/check/` (one line per film in `films.json`). Filming: `cloud.py trio N` puts N browsers side by side in every cloud machine: 1.5 to 2.2 times the speed for the same money; heavy scenes (town, planets) in pieces of 60 pictures, all others 150.
  Chapter 0.9 has three proofs to play with (bridges, Euclid's machine, flooded planet), live since today.
  Check before publication: has anything changed about the file of Princeton (the community's audit was still open on 2 January)?
- **1 January 2027, evening: video 9, first version, rejected** (`video-9/FEEDBACK-1.md`, word for word). Not the details, the narrative: it never said what a proof is, nine proofs and none of them lands, too much homology, the llama once more, the filled box against our empty square. The jumping ball had a cause: hops of 0.52 s started every 0.34 s.
  New narrative: `video-9/PLAN-2.md` (“What Is a Proof?”: who has to be convinced? Königsberg three times, Euclid's machine, the flooded planet). **Waiting for the user's yes; nothing recorded or built yet.**
  New memory: `CANON.md`, `LIBRARY.md` with `library/`, `studio/` with `workshop/studio.py`, `workshop/motion.py`. To do before building: all checks of films 4 to 9 into `workshop/`, one copy each, one command that runs them all.
- **1 January 2027: video 9, part 3 of 3 (proofs), 25:19, delivered for feedback.** 66 scenes, 923 pieces in 4K (`film-v9.json`). Looked at twice in half-second steps: in the studio and in the finished film. `blink` found one wrong picture (a cloud machine's paint fault) and a bounce of the lid;
  the sheets of the finished film found a list that crossed with the city, and one formula that went to black and came back. Nothing is ever said over an empty picture. Open, and told to the user: Gomory and Halmos stand with name and year only (no free portrait), Perelman is seen from behind, the drowned man is a legend and is called one.
  The building's columns had black lids (fixed in `building.ts`; in film 8, which is out, they're still there, very small). After the sign-off: pieces into chapter 0.9 (`FOR-THE-BOOK.md`), the film into the chapter, links in the descriptions of parts 1 and 2, hand-over to the Shorts thread.
- **1 January 2027: video 8, part 2 of 3, THIRD VERSION (31:57).** **Signed off on 1 January 2027: “Great job! This is remarkable.”** (tag `video8-part2-d`). Every second and every half second of the finished film had been looked at. Now: Shorts hand-over, its new pieces into the book (`FOR-THE-BOOK.md`), then video 9 (proofs). Before that, the way there: The second version was rejected once more, word for word in `video-8/FEEDBACK-2.md` (“this is far from perfect”). Everything was rebuilt; the table at the end of that file says where each point is answered. The user's words that count from now on, for every film:
  - **“Quick jumps: I absolutely hate them. … We should let the user read what's on the screen.”** Up to 30 minutes is fine. `readchk.mjs` measures every text.
  - **No picture sequences.** Whoever moves is a 3D model with bones; a person who turns is two pictures, and only the head dissolves.
  - **“Come up with a better way of drawing lines on surfaces, for God's sake.”** Lines are laid into the surface (`lay.ts`): they end at its edge, and behind it they are dotted.
  - **The word and its picture come together.** “This rule, and this rule”: each lights up. But nothing gimmicky, and nothing in a corner that draws the eye.
  - **Faces of animals are modelled after photographs, in numbers.** (“Yours look like zebra head.”)
  - Say “satisfies”, “there exists”, “follows directly”. Never “keeps the rules”, “present”, “turned it around”.
  Lessons of this round: two scenes with the same name hide one another (`mkscenes.mjs` prints gaps: read them). A scene that looks right in a single picture can be empty a second later, because something remembered the picture before: run `pure.mjs`, and look at sheets of the whole film, never only at chosen moments. Two balls with the same radius flicker while one dissolves into the other. The last look at the finished film goes second by second AND at the half seconds between: that is where the overlaps live (two words crossing on a wall, a label over two cards, a stone falling through a surface, the building shining through the bridge, a ball gone before its loop, a number on a beam). Nothing cross-fades with something else in the same place: first the old thing goes, then the night, then the new one. A scene begins with its one thing in the middle and makes room when the next comes. What fades away fades in its place, level by level, and never bites pieces out of what stands behind it (`building.ts`, `gone`). An offset against flicker is a length in the world (a thousandth of the way to the eye), not a number in the depth: the number let all hidden lines shine through.
- **1 January 2027: video 8, part 2 of 3, SECOND VERSION (26:27).** The first version (19:33) was rejected in detail: 28 points, word for word in `video-8/FEEDBACK-1.md` (“I see a lot of laziness in this video”, “ugly cards”, “miserably terse and shallow”). The film is finished and delivered for feedback (tag `video8-part2-c`); all 28 points are ticked with the place in the film where each repair can be seen. The chapter 0.8 of the book was corrected at the same time. Lessons of the last check: look at every half second of the FINISHED 4K film again, it found a sentence running out of the picture, a route through a city's name, a gull over a stone, a plate over a line, and a llama that flashed while chewing; a slab that lands moves slowly (12 per second at most), or it looks like flicker; the captions in `videos/youtube/` have to be written again after every change of the voices.
  Everything was made again: script, voices, 88 scenes, sounds, music. What is new and stays for the series:
  - **Axioms have a picture of their own**: an upright slab of dark stone with its real text engraved in gold (`slab.ts`, texts set by `tools/face/faces.mjs`). Never again a box with a number in it. Never an empty box: if something is shown, its real content is shown.
  - **The staircase of reasons** (`steps.ts`): every step carries its real formula, from “a sphere is not a torus” down to the rules of adding and to sets. The pearl jumps, the camera does not.
  - **The house** (`house.ts`): stones = axioms, brass plate = definition, arch = lemma, hall = theorem, garland and lantern = corollary. One stone pulled out, and the lights go out one after the other. Cut out of its night by a mask (`house_mask.webp`) where it stands beside something.
  - **Arrows** (`arrow.ts`), **question mark** (`qm.ts`, blue glass with a golden pearl that hops), **key, locks with keyholes, playing cards, railway compartment**: pictures from the image model, every one cleaned at 4K (`art/assets.py`; look for leftover key colour between hairs, behind glasses, under arms).
  - **Curved things are explained with the hands first**: paper, scissors, a slice out (a hat), a slice in (a leaf of kale). Only then the map.
  - **Lines on a ball or on a torus end exactly at its outline** (`limb.ts`: the visible arc is calculated). Before, they stood off the edge by a few dots: that is what the user calls bleeding. The same for angle marks between curved sides (`corner.ts`).
  - **A band with a twist is one exact body** (`band.ts`), its loop and its edge are drawn by its own surface. No glued seam, no trace.
  - **A thing that is slow to grasp gets a place** (the meadow with the llamas inside the animals), then the sentences side by side, then a game (the cards), then the trap (coats in London). One example is not enough.
  - **Glass that fades in over something must let its depth be drawn later** (`onStairs`), or a black disc appears for some pictures.
  - Two pictures that cross-fade must not show a third one below them.
  - **No empty picture while a sentence is spoken**: the next thing comes in with the first word, unlit, and lights up when it is named.
- **31 December 2026, the user: “just moving clip art is really tasteless.” Rule for every film from now on: an animal (or a person) that moves gets real drawn movement, never a sliding cut-out.** How it is done (`video-8/anim/`, engine `routes/v8/anim.ts`):
  1. The image model draws a *sheet* of 8 poses (4 × 2 cells of 960 × 1080, 3840 × 2160 in one picture) from our own picture of the animal, transparent (`sheet.py`), so coat, face and size stay the same. The real GIF output works too (at most 16 frames, all of them together at most one 4K picture), but it cannot start from our picture and has 256 colours.
  2. A walk drawn freely paws with one leg. So the walk is *computed* (`guide.py`: four legs with bones, true order of the footfalls, every standing hoof fixed on the ground) and the model paints real legs over that guide (`two.py`). That it follows to the pixel.
  3. The body always comes from one single picture, only legs or head change (`walkmake.py`, `headmake.py`), so the wool never flickers. Between two drawings the computer makes further pictures (`tween.py`); where legs cross, the model draws them.
  4. The speed on the screen comes from the hooves (`CYC` = way of the body in one cycle), and a walk ends with a drawn last step (`arrive`). Check: some pictures in a row with fixed lines over them.
  5. Enlarged checks found, in films that had passed every other check: a “≠” that touched a shape, a slash that threw a shadow on its own equals sign (`.rlap` has no shadow now), stubs at the tips of arrows (`tip()` in `geo.ts`), wheels without discs, hooves on top of the grass (`grass` in `anim.ts`). And a footnote that lay on a letter of the picture: the scenes are looked at without footnotes, so look at every footnote in the finished film (two pictures each, lower left corner), and run `overlap.mjs` (all lettering against all lettering, footnotes and the edge of the picture). So every scene is looked at once at 640 px and at one critical place in true 4K before the 4K film is made, not after it.
  Ready for use: the white llama (walks, stops, chews, turns its head to us, blinks), a black one, a black one that grazes, the gull that beats its wings.
- **31 December 2026: video 8, part 2 of 3 (“what the words mean”), 19:33: voices, sounds, music and mix and the 4K film are done; delivered to the user for feedback (`video8-part2-b`).** The user added ElevenLabs credits. The scenes run on the
  clock of the real voices (`routes/v8/talk.json`), all 66 were looked at in half-second sheets and the resting places repaired. Music: ten takes, `TAKES="A1 B2 C2 D2 E1 F2 G1 H1 I4 J1"` (`ep08/sound.sh`), clean in `noisechk.py`.
  A take may begin with up to ten seconds of silence, which then is missing at its end: always run the noise check on the finished music, too. Captions, chapter times and both thumbnails are ready. Chapter 0.8 of the book has its new pieces already.
- **31 December 2026: video 7, part 1 of 3 (24:54) is signed off and posted by the user (“Okay, this is accepted, and I posted it.”)** (`video7-part1`, 4K in eight pieces and 1080p). All 37 points of `video-7/FEEDBACK-1.md` are ticked off. Both thumbnails say “Part 1”; parts 2 and 3 use the same layout. Next: its new pieces into the book (`FOR-THE-BOOK.md`), then part 2 (`NEXT.md`). ElevenLabs quota is nearly used up.

| Video | State |
| --- | --- |
| 1–4 | finished and accepted |
| 5 distance, “How far is it for a bird?” | third version, 20:16, **uploaded by the user**; its new ideas are in chapter 0.5, both languages; the link for the book is still missing |
| 1.1 “How to use this course” | 4:56, the user is uploading it; new thumbnail in the common layout |
| 6 the circle, “How often did you go around?” | first version (11:28) watched: “tons of issues”. **Second version (21:18)**, plan approved with “Go with this plan”, the joke with tea and coffee stays (“It's okay. Let's keep it.”). Filmed in 4K, checked in half-second steps, delivered (`video6-21min`) and **signed off on 30 December 2026** (“honestly impressed … 99% great”), posted as it is. Its new pieces are in the book (0.6, 2.3). Files in `video-6/` |
| 7 “How to read mathematics, part 1” | 24:54, signed off and posted on 31 December 2026 (“Okay, this is accepted, and I posted it”) |
| 8 “How to read mathematics, part 2” | third version, 31:57, signed off on 1 January 2027 (“remarkable”), on YouTube, in chapter 0.8 of the book |
| 9 “How to read mathematics, part 3” (proofs) | 25:19; first version rejected, second planned (`video-9/PLAN-2.md`); first one delivered on 1 January 2027 (tag `video9-part3`, state file `cloud-v9-4k.json`) |

After the three parts about reading come sets (1.1). The user once spoke of five packing videos; with the circle there are six.
If that is one too many, the circle can wait until chapter 2.3, where the turns are needed for the first time.

The plan of all videos (125 now) is a page for the user, made by `cloud/plan.py`, `cloud/looks.py` and `cloud/rules.py`. The same rules
as here stand there, with every piece of feedback. A change here goes there too.

## Lessons from making 5, 1.1 and 6

- A proof can often be the movement itself: a pentagon that shrinks to a point leaves its five turns side by side, one full circle. Look for that
  before flying labels around.
- Pieces that fly must not cross a neighbour, and a lid must not swing through what floats above it. Look at every move in steps of 0.1 s.
- A label on a line that swings is pushed off along the line's normal, as far as the sign is wide.
- A scene does not begin with one thing at the left edge and two empty thirds: it begins in the middle, and makes room when the next thing comes.
- In the cloud, never start silent jobs again after a second or so (`QUIET=1` started hundreds of copies). 600 to 1500 seconds.
- A line that lies on a surface (the rim of the bag) needs `ahead` (depth only, towards the camera): without it the surface eats its nearer half and it frays at the corners.
- Every size in dots must be multiplied by `devicePixelRatio`: the lights on the mountain were half as big in 4K as in the draft. Compare the 4K film with the draft, scene by scene (`final.py`).
- Look at the 4K film in pieces of 500 dots at full size, corners first. That is where the two faults above were found.
- Words inside a picture: at least 39 dots high at 1080p (44 is better). A footnote never lies on gravel, water or a pattern, only on quiet night.
- Whoever reaches the end of a path shrinks into the marker there and sets out again a little later. Jumping back to the start is a fault.
- A full dial sinks away before the next round begins, and digits that come one after the other fade in softly, inside one formula with parts.
- Glass that has faded out still writes depth and swallows the lines inside it: `depth:false` on the line, or take the glass out.
- A mark without length is a speck. Keep it out of the picture until it has some.
- Words on paper are marked with a marker pen (it multiplies the paper), not with a line of light.
- A thin glass tube needs a darkened rim, or its edge looks torn. Pearls on glass are drawn over it (`over`), so that they are always whole.
- When two sentences change places in the script, write the recording back into text by machine and read it: the cut has to be right to the word.
- What only the 4K enlargements of video 6 showed (so: look at every scene in pieces of 860 × 600 dots before delivery, `uhd.py`):
  - two points on nearly the same spot put a splinter on a line (`Way` drops them now);
  - a clear glass needs its far wall drawn first and its near wall after it, or half of the rim is painted over by the light behind it;
  - a round glow that stands among things is cut in a straight line where it meets them: it belongs behind them, without a depth test;
  - a lantern doesn't shine through the coat of the one who carries it;
  - the tail of a moving light goes out, it doesn't turn black over the lines below it (blending with the maximum);
  - a line on the ground ends at the heels and runs under what lies on it.
- A count reaches its number, and stands there for a second, before the scene goes out. (The last lamp of video 6 stopped at 0.98.)
- The light that draws a line sits exactly at its tip: both use the same clock.

## Lessons from the second version of 5

- A thing that is only there to carry a number (the taxi meter) is worth nothing if it is not beautiful and exact. Leave it out, or model it as carefully as the taxi.
- “It stays seven” is a fact. The reason is what people need: the taxi only ever goes across or up, and four across and three up have to be driven, however often it switches. Say it in whole sentences and show it at a real crossing.
- What was already beautiful has to be used again. The user remembers the city, the taxi and the shadow of the cloud, and asks where they went.
- When a topic is named in the title (distance), do it justice: what else could be called a distance, who gave it its name, which rules it keeps, and where it comes back.
- Letters in a formula are explained by the picture before (first d(a, b) as one line between two points, then the rules).
- A line of light that follows a car goes in **under** it: the car is drawn after the line (`ov` in `video-5/road.ts`). At 4K one sees a line end on a tail light at once.
- Many cars at once: the one in front first, and nobody rolls through a crossing where another one stands.
- Large soft lights get a fine grain, or 4K shows rings.
- After a new mix: encode `film.m4a` before joining. `cloud.py mux` now refuses an old one. Always compare the film's sound with the mix (`finalsnd.py`).
- `video-5/key.sh` reads the key pictures of a film directly: 80 seconds of film on one sheet in 1.5 s. `video-5/same.py` compares the unchanged scenes with the film delivered before.

## The user's feedback on the first version of 6

- People need faces. Heads that are smooth balls look weird, however good the movement is.
- The history of the sine (bowstring, robe, “typo”) had been left out, and it is in no other video. Such small stories are always fun: use what is already made.
- Winding numbers only 0 and 1: a curve with a higher number was never shown.
- The swirls on the crystal did not sit in the hexagons. Such a picture has to be precise and correct, not scattered.
- Radians were used without the word, and without a way to convert.
- What a circle is, how long it is and how much is inside (the pizza): this video is the place for it.
- Up to 20 minutes of really good content. Think ahead: better links to what is coming in the book, more interesting history.
- Say the words homology and cohomology: that is where we are going, and it keeps people with us.
- The toothbrush joke is over.
- Show the plan first.

## The user's feedback on the people of 6 (30 December 2026), and what came of it

- The first new heads were rejected: the hat hovered above the hair, the face of the woman with the lantern looked like a stiff doll,
  the braid was a separate part in another colour. "If they look scary or weird, I can't put that in the video." "Be pedantic … compare."
- **How a face is made from now on** (`videos/video-6/people/`): first a drawing the user likes; then a turnaround sheet by the image model
  (front, 45°, profile of the same person in one picture, `turn.py`); then every direction at full size, the views from behind drawn after
  the profile (`views.py`); then `head5.py` reads the shape from the outlines and pulls every drawing onto the shape. Eyes, nose and mouth come
  from one single drawing. The film's light falls on a soft form, or noses throw hard shadows.
- **Before anything with a person is shown:** put the model next to the drawing, from the same angle, and look at every place where two things
  meet: hat on hair, scarf at the neck, sleeve and hand, hand and what it holds, braid and hair, sole and ground.
- Hats sit on the hair with the hairline under the brim. A hand closes around the handle. Hair that belongs together has one colour.

## Lessons from the second version of 6 (30 December 2026)

The user: “No ridiculous overlaps. If a point should be on top of a line, it should be. The arrowheads should be the correct sizes. The lines should be clean and beautifully drawn. No weird corners. Be super pedantic about things.” So before anything is filmed:

- **Look at every scene enlarged, 1260 dots for each picture, in steps of about three seconds** (`steps.mjs`, `big.mjs` and `pass.sh` in `video-6/`). Small overviews hide exactly what the user sees at once. This pass found more than thirty faults in scenes that had already passed.
- **Then film the moving draft and let the jump check run over every clip.** It finds what no still shows: the football that was suddenly there, one frame after the empty ring.
- When one thing turns into another, the second comes up over the first at the same size and place, and the first goes only then. Never an empty frame in between.
- Lines on the ground lie at a height of 0.006, not 0.045: seen from the side, a line that floats is beside its place.
- No line of length zero (it leaves a dot), and dents are made by moving points, never by scaling (scaling makes cusps).
- Whatever stands on the ground gets a dark spot under it and a foot; otherwise it floats.
- Arrowheads sit in the middle of a side, all of one size, never at a corner. A travelling light is smaller than an arrowhead and runs under it.
- Labels inside a shape sit well inside it, and numbers next to a line keep the width of a letter away from it.
- Shadows and highlights on a table have no hard end. A highlight that ends in a point looks like a mistake.
- After a change of a shader, make sure that the picture is new (`touch` the file and the page, load once), before drawing conclusions. And give a new uniform a name that is not used inside `main()`.
- **Before the 4K film, one picture every half second of the whole draft** (`dense.sh`). Steps of three seconds still missed: a reed that slid across both faces at 0:09, the haze that stayed behind when the Earth shrank, a circle that flew across a card, a label that came in while the bench was still passing under it, and a boat that cut the tip of the path in the very scene that says what such a crossing means.
- Whatever moves past a path, a card or a face on its way needs its way checked, not only its beginning and its end. Where a crossing means something (winding numbers), check it by calculation.
- What is close to the camera on a flight comes across the picture very large. Take it out for that scene.

## Sign-off of 6: two things that must not happen again (30 December 2026)

The user: “I'm honestly impressed by the sixth video, and it is, I would say, 99% great.” Posted as it is. From video 7 on:

1. **Noise in the music.** During the steps of the crystal (19:53 to 19:58) there was “this weird noise in the sound”. Cause: the music take K1 from ElevenLabs ends after 65 seconds, and then comes a
   block of plain room noise, five seconds long. The old check looked only at averages of a whole take. Now `cloud/noisechk.py` looks at every eighth of a second for hiss and for dead stretches.
   **Every music take goes through it before it is used, and the finished music track once more before the film is joined. A take that fails is made again, never repaired by hand.** The music of
   videos 1 to 5 was tested with it afterwards and is clean.
2. **The hands of the people** “looked badly pieced together”. They are made of single rounded pieces. Before any person (the lady with the lantern, the old lady, the one in the boat, or anybody new) is seen
   again, the hands are built as one connected surface: palm, four fingers and thumb that grow out of it, wrist into sleeve without a gap; from generated pictures of the same hand from several
   sides, as was done for the faces. They are looked at enlarged, holding what they hold: lantern, cup, lamp, oar. Until then no person is used.

And from the user's feedback on the shorts, which holds for the films too, the **“so what” test**: a fact is not enough. It has to go on until the viewer sees what it is good for or why it is surprising.

## Lessons from making 8 (31 December 2026)

- **The silent draft shows what stills hide.** The first cloud draft had a picture every half second for the whole film. It showed seventeen stretches in which nothing, or one and the same thing, was to be seen for
  four seconds and more. Every one of them got a picture of its own (Alexandria, the Earth as the third world, a film leader, any rules one likes).
- **The first picture of a scene is there before the voice**: whatever a section begins with starts at `s.a + 0.1`, not at the first word that names it.
- **A group with an order of its own** (`Group.renderOrder`) is drawn after everything else in three.js, whatever its meshes say. Only meshes get a number.
- **Check the axis of a model before drawing lines on it**: `ring` lies around y, not around z.
- **A phrase that belongs to two speakers does not exist** for `words`. `tools/phr.py` finds that in a second.
- **Painted cards, places and animals carry the jokes; formulas stay ours.** One llama is enough for a whole film, if it comes back at the right moments.

## Lessons from making 7 (30 December 2026): the new quality bar

The user: “I want the quality to be increased from this video onward.” What made the difference, and stays:

- **Places are painted, things in them are ours.** A large picture from the image model (den, ship's cabin, theater, festive table, hall, lake, library) stands behind or below, and our own exact
  geometry moves in front of it. Small things that only have to look rich (tea glass, chest, lamp, quill, hen, padlock) are painted alone with a transparent background and get a shadow
  and a mirror image of their own. Everything that is mathematics stays computed.
- **Real old pages** (public domain) are cleaned and laid on a table as paper. A footnote says which edition it is, and which page is set anew. Check the edition: Widmann's page of 1489 is from the print of 1526.
- **One long table instead of many slides.** The camera travels past everything that lies there. Neighbours are drawn in both scenes (`REST` in `long.ts`), the pair is listed under `same` in the film file,
  and `tools/joint.sh` compares both sides of every joint pixel by pixel. A joint counts as good below 5 of 1000 points.
- **A painted texture is never tiled with mirror images**: the mirror axis draws faces and letters into the wood. Two shifted copies melt into each other instead (`tile` in `long.ts`).
- **Light on a page lies on the paper, never on the letters** (`overprint` in `sheet.ts`): the print is drawn once more above everything that shines.
- **Threads go around letters, never through them.** An arc from H to the torus runs above the n and the X.
- **The first half minute decides.** The very first picture has to be beautiful, and something has to happen in it at every sentence: the yes at home empties the table.
- **Single wrong pictures** (30 December 2026): a table as one huge rectangle that reaches behind the camera got a wrong light, or went black, for a single picture at certain camera positions. Half-second stills never show it.
  So every large flat face is divided into many small tiles, and **every finished film goes through `tools/blink.py`** (pictures that differ from both neighbours although these two are alike). What it finds is looked at with
  `look3.sh`, filmed again one by one with `refilm.mjs` (after the cause is repaired), checked with `patchchk.py`; `full2.py` puts the pictures from `v7/patch` in when the parts are joined.
- **A page never touches the edge of the picture**: either 40 px of air on all sides, or clearly cut because the camera is close.
- **Where something is shown, nothing lies behind it**, not even as a faint ghost (`hush` in `s_40.ts`: the other signs of the line go out completely).
- **A painted room moves with the camera** (`oy` of `backdrop`): otherwise the edge of the table slides over the fire.
- **Highlights are measured, never guessed** (review of 7): `tools/ink.py` gives the real place of every line and letter on a page. The light ends 10 px beyond the ink, no sooner and no later. Never a marker over thin signs (an equals sign): draw a line around them.
- **Read the script as somebody who has seen no other video** and who came only for this title. Every borrowed thing (the pond, a prime, n choose 2, “the edge of something”) gets two or more sentences and a picture. Say into what something is put, of what there are more ways, about what somebody is certain.
- **No wood where it adds nothing**: the simple night first. Cyan only on the night, never on wood or paper.
- **What stands in a 3D place is built in 3D.** A painted object in a real space looks like a collage as soon as the camera or the water moves.
- **Whatever is finer than a pixel is replaced by its mean** (paving, grass): otherwise it flickers when the camera moves.
- **Say “symbols”, not “signs”**, for mathematical notation. If a video is part of a series, it says so at the start and at the end.
- **A point always lies on top of its lines** (`bead` in `kit.ts` of video 7 sets its place in the drawing order; the plain `pebble` doesn't). `tools/crop.py` shows such places enlarged.
- **One thing leaves before the next one comes to the same place**: a portrait never fades through cubes.
- **What stands in front is drawn in front**: transparent light (flames, halos) of near things needs a place in the drawing order after the things behind it.
- **Every side of a drawn shape is a line of its own**; one line around a triangle rounds or thickens the corners.
- **Show at the start what the end will bring**: the sphere and the torus hang below the line in the first minute and come back in the same places in the last act.
- **Two texts never lie on top of each other while they change**: the old one goes completely, then the new one comes.
- Letters without paper must not write into the depth buffer, or they cut invisible holes into what lies below them.
- `tools/dn.sh` (sheet of a filmed draft with the time of the film), `tools/dips.py` (seconds in which almost nothing can be seen) and `noisechk.py` on every music take. This time it found five seconds of
  plain hiss in one of twelve takes, the fault the user had heard in video 6.
- Clear the disk before filming: a full disk cuts files that are just being written.
