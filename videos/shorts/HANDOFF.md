# Shorts: the handoff

You make YouTube Shorts for the channel **Ergo** out of the finished films of the course *Homology & Cohomology from scratch*. Another thread makes
the films and the book (“the film thread”). You start where it stops: **every film that the user has signed off gives three or four shorts.**
The user uploads them; you hand over finished files with title, description and the film they belong to.

Read first, in this order: this file, `../READ-ME-FIRST.md` (the aim of the course and every lesson from the user's feedback; all of it holds for
shorts too), `../cloud/rules.py` (the same as firm rules). Then look at one film from beginning to end in small pictures before you cut anything.

## Which films

Signed off and on YouTube, so you can begin with all of them:

| film | title in the series | master in 4K: shelf / file | where the pieces are |
|---|---|---|---|
| 1 | the big picture | `shorts-shelf` / `video1-full.mp4` | `stems/video-1` |
| 1.1 | how to use this course | `v11-f3423f8615-full` / `video1-1-4k.mp4` | `stems/video-1-1` |
| 2 | numbers and letters | `v2-5e89fdc268-full` / `video2-4k.mp4` | `stems/video-2` |
| 3 | powers, primes and counting | `v3-739a90090e-full` / `video3-4k.mp4` | `stems/video-3` |
| 4 | an address for every point | `v4-a5e163f825-full` / `video4-4k.mp4` | `stems/video-4` |
| 5 | how far is it for a bird? | `v5-318239a50d-full` / `video5-4k.mp4` | `stems/video-5` |
| 6 | how often did you go around? | `v6-dc2e9726e5-full` / `video6-4k.mp4` | `stems-6.tar`: `stems/video-6` |
| 7 | how to read mathematics, part 1: why one page takes an hour | `v7-bcc03de7e9-full` / `video7-4k.mp4` | `stems-7.tar`: `stems/video-7` |
| 8 | how to read mathematics, part 2: what does it all stand on? | `v8-d5dcf70118-full` / `video8-4k.mp4` | `stems-8.tar`: `stems/video-8` |

**Film 6** was signed off on 30 December 2026. Its stems and a new studio with all scenes of films 1 to 6 are on `shorts-shelf`: `stems-6.tar` and `studio-6.tgz`
(unpack it into a folder of its own, so that your changes to older scenes stay). Two things about it:

- The music **in the finished film** has five seconds of room noise from 19:53 to 19:58. In `stems-6.tar` it has been taken out. So take the sound from the stems, not from the master.
- The hands of the three people look pieced together. No short may show them large. The film thread repairs the model before it is used again.

**Film 7** (part 1 of a series of three) was signed off and posted on 31 December 2026. `stems-7.tar` and `studio-7.tgz` (all scenes of films 1 to 7) are on `shorts-shelf`. About it:

- It is part 1. A short may say so; it must not promise what parts 2 and 3 will show.
- What the user did not like in its first version, so not in a short either: the hen of Hobbes, cyan letters on wood, highlights that don't fit the letters, the watch on a chain.
- The page of Viète, the page of Descartes, Laplace's page and the pages of Principia Mathematica are set anew, not scans. Never call them the original pages. Recorde, Widmann, Wallis, Goldbach's letter and Fermat's margin are real.
- The portraits of Recorde, Goldbach and al-Khwarizmi are imagined.

**Film 8** (part 2 of three, 31:57) was signed off on 1 January 2027 (“Great job! This is remarkable.”). `stems-8.tar` and `studio-8.tgz` (all scenes of films 1 to 8) are on `shorts-shelf`. About it:

- Read `../PLAYBOOK.md` first. It is new, and it holds everything the user loves and can't stand, in order.
- The strongest single pieces: the flight through flat, curved and closed space (9:45 to 11:05), the son who didn't listen (4:26 to 6:36), hat and saddle from one sheet (6:45 to 7:15), the cuts on the sphere and on the torus (24:48 to 25:15), the four cards (22:12 to 23:17), the coats of London (23:18 to 23:55), the train in Scotland (31:04 to the end).
- **The flight is very slow to film** (about 40 minutes of machine for one second in 4K, scenes `four`, `five`, `closed`, `windows`). Cut it from the master; don't film it again in another shape.
- What the user did not like in its first two versions, so not in a short either: picture sequences that bend the surroundings, a question mark that hops all the time, anything that leaves before it can be read.
- The model of the animal needs its credit line wherever it is seen: “Golden Alpaca LLama 3d model free” (https://skfb.ly/pMQYt) by iRahulRajput, CC BY 4.0. It is in the YouTube text of the film.
- No source is known for the coats of London. Tell it as an old classroom story. The portraits of Euclid, Khayyam, Recorde and János Bolyai are imagined.

Film 9 and every later film: don't touch them until the film thread or the user tells you that they are signed off.

Exact titles, chapter times and descriptions: `../youtube/videoN-youtube.txt`. Subtitles with times: `../youtube/videoN-captions.srt`. Thumbnails: the same folder.

## What you have

1. **The masters** (table above), 3840 × 2160, 60 pictures a second, footnotes included. They lie on the film shelf in the cloud. Don't download them
   to cut: a machine there reads them directly, and a cut takes seconds.
2. **`stems.tar`** on `shorts-shelf`: for every film `voice.m4a`, `music.m4a`, `fx.m4a` (the three layers of the sound, each as long as the film, exactly in step
   with it; add them up and you have the mix), `words.json` (every spoken word with its start and end in film time, in `turns`), `scenes.json`
   (name, start and end of every scene), `footnotes.json` (when a footnote stands at the bottom, so that you can cut it away or keep it).
3. **`studio.tgz`** on `shorts-shelf`: the studio in which every scene of films 1 to 5 is drawn. A scene is a pure function of time. Page `/v5?s=town`, then
   `window.at({t: 12.5})` in the page. 1920 × 1080 stage, a real 3D camera (`s.orbit(az, el, dist, target, offset)`), formulas from LaTeX. This is how you
   film a scene again in another shape, larger, or without its footnote. The code of each film is in `src/routes/vN`, `s_*.ts`.
4. **`shelf.py`** in this folder: list, fetch, put, and run commands on machines in the cloud. Its first lines explain it. The address of the service is given to
   you in your first message; it goes into the environment variable `FILM_HOST` and never into this public repository. The keys for the film service, for
   ElevenLabs (the two voices, music) and for OpenAI (pictures) are added by the network settings; you never see them.

### Setting up (about two minutes)

```bash
npm ci                                                   # in the repository: the studio uses its packages
export FILM_HOST=…                                       # from your first message
python3 videos/shorts/shelf.py list shorts-shelf
W=<your scratchpad>/shorts; mkdir -p $W && cd $W
python3 <repo>/videos/shorts/shelf.py fetch shorts-shelf studio.tgz studio.tgz && tar -xzf studio.tgz
python3 <repo>/videos/shorts/shelf.py fetch shorts-shelf stems.tar stems.tar && tar -xf stems.tar
ln -s <repo>/node_modules film/v1/node_modules
cd film/v1 && (nohup npm exec vite dev -- --port 5300 --strictPort > ../../v.log 2>&1 &)
```

`ffmpeg` may have to be installed (`apt-get install -y ffmpeg`), and `numpy`, `scipy`, `opencv-python-headless` for checks. Chromium and Playwright are there already
(`series/cam4k.mjs` opens the page in 1080p or true 4K, `series/ep06/zoom.mjs` and `big.mjs` make contact sheets; their addresses and paths need a glance).
`window.list` on any page of a film gives all its scenes. Some tools carry a fixed old path; correct it in your copy.

A cut in the cloud, tested: a file `jobs.json` with
`[{"name":"try","cmd":"ffmpeg -v error -y -ss 494 -t 4 -i $VOL/v5-318239a50d-full/video5-4k.mp4 -filter_complex \"…\" try.mp4","out":["try.mp4"]}]`
and then `shelf.py run shorts-try jobs.json`, `shelf.py fetch shorts-try try.mp4 try.mp4`.

## How to make one

Three ways, from cheap to good. Mix them, scene by scene.

- **Crop with care.** When there is one thing in the picture, a window of the 4K master (at least 1080 wide) follows it, slowly.
- **Stack.** The films often have the picture on the left and the formula on the right. Take both as windows and set them one above the other on the same
  night blue. Edges of a window must fade into the night; nobody may see a box. In one piece the picture is large, and the formula is readable on a phone.
- **Film it again.** Where neither works, open the scene in the studio, give it a tall page (1080 × 1920), another camera and other places for the signs. That takes
  longer and looks best. For the hook of a short it is nearly always worth it.

**Never squeeze a wide picture into the middle with empty bands or a blurred copy behind it.**

Rules for the shape and the story:

- 1080 × 1920, 60 pictures a second, H.264, AAC 320k, about −14 LUFS, peaks below −1 dB. 25 to 55 seconds.
- **One question, one idea, one answer.** It must work for somebody who has seen nothing else. Whatever needs an earlier film is left out.
- **The question or the surprise comes in the first two seconds**, with a picture that already moves. No logo, no greeting, no “in this video”.
- The answer comes with its reason. A short that only claims something is not one of ours. If the reason needs 70 seconds, it gets 70.
- The end flows back into the beginning, or opens the door to the full film. The small Ergo knot may stand in the last second, bottom right of the free area.
- Keep signs and important things out of the top 220, the bottom 420 and the right 140 pixels: YouTube lays its own things there.
- Every sign at least 60 pixels high, formulas larger. At most one formula at a time.
- The spoken text comes from the film, cut **only between sentences, never inside a word**, with the breath left in (`words.json`). Pauses can be shortened, not removed.
  Lay the voice on one unbroken piece of music from the same film (`music.m4a`), and keep the effects that belong to the pictures you show.
- If a film has no good opening sentence for a short, one or two new sentences may be spoken by the same two voices: Neo (`M`) and Ellie (`A`). How it is done is in
  `series/v5/talk.py`, `align.py`, `join.py` in the studio. Whole paragraphs, no emotion tags, no whispering. Write like the films: plain, warm, dry humour.
- Words on the screen: the user doesn't want subtitles in the films. Many people watch shorts without sound, so make the **first** short in both versions, with and without
  words, show both, and keep to the answer.

What the user is strict about, and rightly: nothing overlaps, nothing is cut off, points lie exactly on their lines, arcs don't overshoot, arrowheads have the right
size, no flicker, no jumps, no empty picture while somebody speaks, footnotes and labels never touch a shape, sounds are low and rare. Always the dark look. No “holes”,
straws, doughnuts, coffee cups. No “wow”, no “subscribe”, no dashes in spoken or written text. **Look at every short enlarged, in steps of half a second, before you
hand it over**, and hear the joins.

## Where to begin

Strong candidates (times in the film; the exact words are in `words.json`). You know best after looking; replace them if you find better ones.

- **1**: a crystal and a curved surface with the same number (0:00) · can a sphere become a torus? (1:17) · a point that can't move (6:23) · the Penrose triangle (7:53)
- **1.1**: at most one, as an invitation to the course (0:00 or 4:13)
- **2**: why minus times minus is plus (4:53) · think of a number (5:27) · Al-Khwarizmi's riddle and its square (9:11)
- **3**: what day is it in 2^100 days? (0:00, 9:06) · Euclid and a pair of scissors (3:23) · from one to a hundred (8:09) · twenty-one handshakes (7:11)
- **4**: a photo is one point (2:58) · how a circle becomes a square (7:14) · two pendulums make a torus (12:28) · always 720 degrees (15:15) · a theorem in the Seine (16:23)
- **5**: the staircase that stays seven (5:15) · in Manhattan, circles have corners (8:11) · what a shadow leaves out (13:22) · a torus in the brain of a rat (18:20)
- **6**: the rope around the Earth and the cat (4:17) · the coin that turns twice, and an exam where every answer was wrong (17:19) · the most famous button is a typo (10:40) · a pizza becomes a rectangle (5:52) · how a computer fills a letter (16:59) · a number that you can't push (14:56) · sixteen digits, and the hair of a horse (3:44)
- **7**: tea or coffee? “Yes” (0:00) · how “and” became a plus sign (2:30) · two very long parallel lines (2:50) · one plus one, in volume two (6:39) · the cake that goes 1, 2, 4, 8, 16, 31 (12:15) · Goldbach's comet (16:38) · the six that has fallen over (18:41) · the margin that was too narrow (22:42) · the wet street and the neighbor's car (24:22)

**First make one single short, as good as you can, and show it to the user.** Then the others of that film, then film after film. Three good ones are better than four.

## Handing over

- Send the file into the chat (`SendUserFile`), name `short-<film>-<number>-<two or three words>.mp4`. Below 100 MB is easy at this length.
- With it, ready to copy: a title (below 60 characters, says what one gets to see, no clickbait), two lines of description with the title of the full film, three hashtags at most,
  and **which film to choose as “Related video”** in YouTube Studio, because links in shorts can't be clicked.
- Keep a list in `videos/shorts/LIST.md`: film, short, times used, title, state (draft, shown, signed off, uploaded).

## So that we don't get in each other's way

| yours | not yours: read, but never change |
|---|---|
| the branch `claude/shorts` | `main` and every other branch |
| the folder `videos/shorts/` | everything else in the repository, the book and the other video folders included |
| shelves whose name starts with `shorts-` | all other shelves, and the files on `shorts-shelf` |
| your own machine and your own copy of the studio | |

- In the cloud use only `shelf.py`. It gives every job a folder of its own. The `cloud.py` in the studio unpacks to a fixed place and would overwrite the files of a film that is
  being shot at that moment. Never use its `pack`, `film`, `redo`, `clean`, and never delete anything on a shelf that isn't yours.
- At most 15 cloud machines at a time. ElevenLabs makes only two pieces of music at once for the whole account: use the music that exists, and ask for one thing at a time.
- Improvements to a scene stay in your copy. If you find a mistake in a finished film, or the user tells you something that holds for the films too, write it down in
  `videos/shorts/FOR-THE-FILMS.md` and send the film thread a short message.
- When a film is signed off, the film thread lays its stems and the new studio on `shorts-shelf`, adds the film to the table above and sends you a message.
- Commit on the user's behalf (author as in the last commits of `main`), often, to your branch. No pull request unless asked. The repository is public: no addresses, no
  keys, nothing private. No name of an AI model anywhere in it.

How the user likes to work: short messages, results instead of questions, no waiting for permission for ordinary steps, quality before speed, and the pictures to prove it.
