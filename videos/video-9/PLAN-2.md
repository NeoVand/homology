# Video 9, second version: **What Is a Proof?** (How to Read Mathematics, Part 3)

Nothing of the first version is kept except the dominoes as a possible small example, and the voices of the two hosts. Status: **approved** (the yes, word for word, is in FEEDBACK-1.md); script final and recorded, 34:05 (`second/talk_text.py`, `second/talk.json`).

## Decided since the yes (read this first)
- Folders: script and tools `second/`, in the studio `series/ep9b`, voices `series/v9b`, route `v9b`.
- Implication is a **door** between two rooms, not a bridge (the bridges belong to Königsberg alone); later "the door is a machine".
- The flood proof: every wall that is opened was part of the closed ring around a dry field, so the stone stays in one piece; no ring is left at the end, because water on both sides of it would have met. Gates = fields - 1, closed walls = corners - 1.
  The little planet: 84 corners, 126 walls, 44 fields; 43 gates, 83 closed walls. The ring: 88, 132, 44; 43 gates, 89 closed, two more than corners - 1. `second/bl/worlds.py` builds both maps and checks the claim after every single gate.
- Art direction: every thing in the film is a precious museum model from one cabinet: slate, walnut, brass, glass, ivory limestone, water, midnight blue, one warm lamp from the upper left, a faint cool light from behind. The bar is `second/refs/*.jpg`.
- How it is made: bodies and baked shade from Blender (`second/bl/geo.py`, `bake.py`: every block a body of its own with rounded edges), then filmed in our studio with real light (`v9b/real.ts`), so that the camera stays free and the same models can go into the book.
- The script promises three things in the book: walk the bridges, run Euclid's machine, flood the planet. They must be live **before** the film is published.

## The one sentence
**A proof is a reason that is good enough for somebody who doesn't believe you.** So the whole film asks one question: *who has to be convinced?* Each part has a tougher doubter, and each doubter gives another kind of proof. (Ellie doubts, Neo claims; later they change places.)

Leibniz, Monadology § 32, is the definition the user asked for: nothing is true “unless there be a sufficient reason, why it should be so **and not otherwise**”.

## Three threads that hold it together
1. **The doubter.** One who only tries → one who asks why at every step → a machine that never gets tired → one who may ask questions and toss a coin → one who mustn't learn anything → one who looks in three places only → one who isn't content with “it's true” and wants to know why.
2. **One city, three times: Königsberg.** 1735/36: Euler and the bridges (the first theorem of what became topology). 7 and 8 September 1930: Gödel and Hilbert, one day apart. Today (Kaliningrad): five bridges are left, and now the walk exists.
3. **Leibniz, three times.** The sufficient reason. “Let us calculate” (a proof as something a machine can check). The *geometry of position*, a name he made up for something that didn't exist yet: Euler puts it into his title, and it becomes topology.

Homology is never explained. It is only there: arriving and leaving cancel; on a sphere every closed wall cuts something off; on a ring two walls are left over.

## Running list, one line at a time, as each is earned
A proof … 1 covers every case, also those nobody has thought of · 2 has steps so small that there's nothing left to decide · 3 can be checked by anyone, anywhere, in two thousand years · 4 doesn't care who says it · 5 says what it needs (*if*) · 6 *may* also tell you why.
And the two promises of every kind of proof (completeness, soundness): **if it's true, you can convince me; if it's false, nobody can.**

## The film (about 29 minutes)

**0. December 2026 (1:15).** Two mathematicians at Princeton get a file from somebody who wants to stay anonymous. Four and a half million lines. A computer reads for two days. No errors. It would settle a question that has been open since 1964, and nobody can say why it's true. *Is that a proof?* Picture: we fly through a canyon whose walls are the lines. (Facts checked again in the week of recording; say exactly what is confirmed.)

**1. Try it, or know it (2:00).** 991 · n² + 1 is never a square number. Try one, two, three … With a billion numbers per second since the Big Bang you'd have found nothing. And it's false: the first time is a number with 29 digits (12 055 735 790 331 359 447 442 538 767; you'd need about 28 times the age of the universe). So trying is no reason. Leibniz's sentence.

**2. Euler's reason (4:45). Proof 1, complete.** Königsberg at dusk in 3D, people with lanterns, every walk leaves its light behind. Seven bridges, each exactly once. Nobody manages.
 - A way to know: try them all. There are 372 walks, and every one gets stuck after six bridges at the latest. That's a proof! But you have to believe me that I've counted right, and it doesn't tell you why.
 - Euler: *suppose* somebody comes home and says, I did it (that's the proof by contradiction that was promised). We don't ask for the route. Take one piece of land where the walk neither began nor ended. Every visit uses up two bridges: one to come, one to go. So the number of its bridges is even. Only where it began and where it ended may it be odd. That's two places at most. Now count: 5, 3, 3, 3. Four odd ones. So nobody has done it.
 - Why is there no other case? A walk has one beginning and one end, whatever it looks like, also one that nobody has thought of yet. So all of them are covered, without looking at a single one.
 - Hardy: a chess player offers a pawn, “a mathematician offers the game”. Euler wrote that it's “based on reason alone”, and that he had no idea what this *geometry of position* was supposed to be. He had just founded it. □
 - The list gets its first lines.

**3. The mortar (3:15).** How does one sentence hold up the next? If–then as a bridge: stand on A, have the bridge “if A, then B”, and you get to B; the bridge alone gets you nowhere. Lewis Carroll 1895: the Tortoise accepts A, and accepts “if A then B”, and still doesn't accept B. So Achilles writes down one more sentence. And one more. After months there are a thousand and one. What's going on? A rule isn't one more sentence. It's something you *do*. Picture: a real tortoise, and the sentences as an endless row of flagstones to the horizon.
 So: steps so small that there's nothing left to decide. Then a machine could do it. Leibniz: “Let us calculate.”

**4. A proof is a machine (5:00). Proof 2, complete.** “The primes never end.” How do you prove something about endlessly many? You don't show endlessly many. You build a machine: put in any list of primes, and out comes one that isn't on it.
 - How it works: multiply them all, add one. 2 · 3 · 5 + 1 = 31: lay 31 stones in rows of two, one is left; rows of three, one is left; rows of five, one is left. That's true for every number on the list, because the product comes out even in all of them. So no prime on the list divides it. But some prime does: take the number apart until it can't be taken apart.
 - The trap: the new number needn't be prime itself. 2·3·5·7·11·13 + 1 = 30 031 = 59 · 509. And 59 wasn't on the list. It still works. (Real code runs on the screen, six lines.)
 - Ellie brings whatever list she likes. *For every* means: you choose, I answer. That's how a few lines are certain about endlessly many cases.
 - Two people in London have exactly the same number of hairs (fewer than a million hairs, about nine million people). True, and nobody can say who. L. E. J. Brouwer wasn't content with that: whoever says *there is*, should show it. From this demand comes the most beautiful dictionary there is: a proof of “A and B” is a pair; a proof of “if A then B” is a machine that turns proofs of A into proofs of B; a proof of “for every” is a machine that takes anything. Curry noticed it in 1934, Howard wrote it down in 1969, for years only photocopies went around. **Proofs are programs.** To check a proof is to see whether every plug fits its socket.
 - Back to the file: that's what the computer did for two days. Every plug fits.

**5. Königsberg again (2:15).** Hilbert comes home, 8 September 1930, and speaks on the radio: “We must know. We shall know.” For every true sentence, a proof. The day before, in the same city, at a small round table, a shy man of twenty-four said one sentence, and hardly anyone noticed: Gödel. In every such system there are true sentences that it can't prove. Truth and proof aren't the same thing. (One careful picture, no derivation: “This sentence has no proof.” If it had one, it'd be false.)

**6. The zoo (5:30).** What if the doubter may ask questions?
 - Venice, 1535: Tartaglia can solve an equation that nobody can, and must convince everyone without giving the secret away. Thirty problems each, and his rival has no chance. (Number and dates to be checked in a second source.)
 - Two balls, one red, one green; Neo can't tell them apart. Ellie can. He hides them, swaps them or not, and asks: did I? Ten times right, twenty times: luck would be one in a million. So he's convinced that they're different. And he still doesn't know which one is red. One game, and it's **interactive**, **probabilistic** and **zero-knowledge** at once. Goldwasser, Micali, Rackoff, 1985.
 - The little planet with hundreds of fields: “I can color it with three colors so that no neighbors match.” Every field has a lantern under a cover. You choose one wall, two covers come up: two different colors. Covers down, colors shuffled, again. You become as certain as you like and never see the coloring. And everything that has a short proof can be proved like this, as long as there are locks that nobody can pick (Goldreich, Micali, Wigderson).
 - And 1992: every proof can be written in such a way that it's enough to look in a few places, chosen by chance, however long it is. One mistake, and it shows nearly everywhere.
 - The two promises stand there: true can win, false can't.

**7. Why (5:30). Proof 3, complete, the great picture.** So is the file a proof? For the machine, yes. But Thurston said that what mathematicians do is find “ways for people to understand and think about mathematics”. What's the difference? Let's do one where you can feel it.
 - The little planet, with walls and fields. Count: corners − walls + fields = 2. In our first film somebody asked, why would that be? Here's why.
 - Let the sea into one field. Open a gate between a wet field and a dry one, and one more field is wet. Never a gate between two wet ones. When everything is wet, we've opened one gate for every field except the first. **Fields − 1.**
 - Look at the walls that still stand. Is there a closed ring among them? No: a ring cuts the planet in two, and one side would have stayed dry. Have they fallen into two pieces? No: then you could row around one of them, and the last gate that you opened on this round trip would have been between two wet fields. So they're one tree. Start at a corner; every wall brings one new corner. **Corners − 1.**
 - Opened or still standing, there's no third kind. Walls = (fields − 1) + (corners − 1). That's the 2. And you'll never have to believe anybody again. □
 - Lakatos wrote a whole book about this one sentence, a class of pupils that finds exceptions. So: a planet like a ring. Flood it. Two walls too many are left. Where did the proof break? At “a ring cuts the planet in two”. Here there are rings that cut off nothing. Two of them. A proof that breaks shows you exactly where the treasure lies. (That's all that's said about it.)

**8. Kaliningrad (1:15).** Three hundred years later there are five bridges. Count: 2, 2, 3, 3. Two odd ones. The walk exists now, from one island to the other, and we walk it, with one lantern, until the last bridge. The city has changed. The proof hasn't. □
 Every list, every walk, every map: what is that, *every*? Next: sets.

## What makes it astonishing (built anew)
1. **Königsberg in three ages**, a real 3D city after the old plans: river, seven bridges, cathedral, walkers with lanterns, seen from above it becomes four islands of light and seven arcs.
2. **The flooded planet**, water that runs, gates that open, and its sister, the ring. Nobody has shown this proof like this.
3. **Euclid's machine** of brass and glass, in which the stones really lie in rows.
4. **The canyon of four and a half million lines**, real Lean code (our own proof of proof 2 stands in it, checked).
5. **The tortoise**, modelled after photographs in numbers, like the llama; the row of flagstones.
6. **The planet of lanterns.**
Rich places as in films 5 to 8, not thin things on empty blue (that was the first version's weakness, see `LIBRARY.md`).

## People
Euler, Leibniz, Euclid, Hilbert, Brouwer: portraits in the house style. Gödel, Curry, Howard, Goldwasser, Micali, Rackoff, Lakatos, Thurston: real photographs under a free license if there are any (Oberwolfach collection, Wikimedia), toned like our portraits, with credit; otherwise name and year. No invented faces for people of our time.

## Sources (read: ✓, still to read in the original: ○)
Quanta, 11 December 2026 ✓ · Euler to Ehler, 3 April 1736, in arXiv:1505.02411 ✓ · Seven Bridges, today's bridges ✓ · all 372 walks, 991, 30 031, lists: computed (`facts.py`) ✓ · Carroll, Mind 1895 ✓ · Leibniz, Monadology 31–32 ✓, “Let us calculate”, 1685 (Wiener p. 51) ○ · Hardy, Apology ✓ · Gödel and Hilbert, Königsberg 1930: dates ✓, who noticed ○ · Howard 1969/1980, Curry 1934 ✓ · GMR 1985, GMW ✓ · PCP 1992 (Quanta 2022) ✓ · Tartaglia and Fior 1535 ○ · Thurston, arXiv:math/9404236 ✓ · Lakatos ✓ · interdigitating trees, von Staudt 1847 ✓

## The review of version 1, point by point
| He said | Here |
|---|---|
| nature of a proof, sufficient reason, reproducible, properties | parts 0–2, the running list |
| probabilistic, interactive, zero-knowledge | part 6 |
| contradiction | part 2, named and explained |
| proofs are programs, computations | part 4 |
| implication missing | part 3 |
| no llamas | none |
| history that touches homology in subtle ways | Königsberg, Leibniz, the ring |
| too much homology, Poincaré lost him | gone |
| “the edge of an edge” without its conventions | gone |
| the proofs don't land, terse | three proofs instead of nine, each with “why is there no other case” |
| box and empty square contradict each other | □, always (CANON.md) |
| jumping balls, missing frames | cause found: a hop of 0.52 s was started every 0.34 s. Check on every picture from now on |
| forgetting | CANON.md, LIBRARY.md, workshop/, studio/ |
