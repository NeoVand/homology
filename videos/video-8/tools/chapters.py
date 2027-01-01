import json
S={n:a for n,a,b in json.load(open('ep08/scenes.json'))}
C=[('child','A child asks why'),('endless','Three ways it can go'),('three','Three parts: the page, the words, the proofs'),('five','Euclid’s five sentences'),('simpler','The fifth one, said more simply'),('khayyam','Two thousand years of trying'),('letter','“I have traversed this bottomless night”'),('another','The son crosses it out'),('trap','A trap for a sentence'),('world','A new world out of nothing'),('paper','Make a piece of it yourself: a hat and a leaf of kale'),('map','A map of the curved world'),('answer','The answer after two thousand years'),('globe','The third world is the one we live on'),('riemann','Riemann, Einstein, and light that takes the curved way'),('bishop','Axioms are like the rules of a game'),('wild','Can I make up any rules I like?'),('sets','What’s under the floor: the foundations of mathematics'),('made','What’s a distance?'),('lemma','From a lemma to a llama'),('six','Proved for everybody at once'),('bigwords','A group and a space, in stone'),('build','Let’s build a house'),('helper','A lemma, not a llama'),('theorem','A theorem: the angles of a triangle'),('corollary','A corollary: money for a garland'),('snake','The lemma that was in the movies'),('lights','Pull out one stone'),('iff0','If this, then that'),('meadow','Converse and contrapositive, slowly'),('cards','Four cards that nearly everybody gets wrong'),('london','Coats and accidents in London'),('both','If and only if, and the two f’s'),('promise','What homology promises'),('bands','The band with a twist'),('town','A key for every lock'),('symbols','The A on its head'),('caps','For every loop there is a cap'),('why','Why this whole course exists'),('down','Why isn’t a sphere a torus? All the way down'),('dig','Under the ground, and up again'),('whois','Who’s talking'),('rail','Three people on a train')]
L=[]
for n,x in C: t=0 if n=='child' else S[n]+.4; L.append((t,x))
for (a,_),(b,_) in zip(L,L[1:]): assert b-a>=10,(a,b,_)
out='\n'.join(f'{int(t//60)}:{int(t%60):02d} {x}' for t,x in L); print(out)
txt='''TITLE
8. How to Read Mathematics, Part 2: What Does It All Stand On?

DESCRIPTION
A child asks why, and then why again, until one of the grown-ups says: I don't know. Mathematicians play the same game, only that they don't get away with that. So how far down does it go, and what's at the bottom? This is the second of three parts about reading mathematics. You don't need the first one for it, but it's full of good stories.

It's about the words that hold a page together: axiom, definition, lemma, theorem, corollary. We start with the most famous ground of all, Euclid's five sentences, and with the fifth one, which nobody liked. For two thousand years people tried to prove it from the other four. Then a son didn't listen to his father. He set a trap for that sentence, the trap never snapped shut, and he had walked into a new world: one that isn't flat. You can make a piece of it yourself, with paper and scissors.

Where do axioms come from, and why do we trust them? After that we build a house: a definition, a helper (a lemma, not a llama), a goal and a present. And then we pull out one single stone and watch which lights go out.

Then we take our time with the smallest words of all. If: llamas and animals, four cards that nearly everybody gets wrong, and an old story about coats and accidents in London. Every and there is: a street where every lock has a key, and a street with one key for all of them. That little difference is the reason why homology exists.

At the end we ask like the child: why isn't a sphere a torus? And we go all the way down, step by step.

THE THREE PARTS
Part 1: how to read a page.
Part 2 (this one): what the words mean.
Part 3: how a proof works.

This is the eighth video of a series on homology and cohomology from scratch. The whole course is also a free interactive book:
https://neovand.github.io/homology/

This part goes with chapter 0.8, where you can turn over the cards yourself, measure how far it is from a lemma to a llama, and ask why until you stand on the ground:
https://neovand.github.io/homology/prelude/logic/

CHAPTERS
'''+out+'''

SOURCES
The letters of Farkas and János Bolyai: Evelyn Lamb, Hyperbolic Quotes about Hyperbolic Geometry, Scientific American, 2014; MacTutor History of Mathematics Archive, University of St Andrews.
Omar Khayyam's book on Euclid's postulates: 1077. Bernhard Riemann's lecture: 10 June 1854.
Why one believes an axiom: A. N. Whitehead and B. Russell, Principia Mathematica, introduction.
Homotopy Type Theory: Univalent Foundations of Mathematics, 2013.
Richard Hamming, Error detecting and error correcting codes, 1950.
Samuel Eilenberg and Norman Steenrod, Axiomatic approach to homology theory, 1945.
The four cards: Peter Wason, 1966.
The symbols for “there is” and “for every”: Giuseppe Peano, 1897, and Gerhard Gentzen, 1935 (Jeff Miller, Earliest Uses of Symbols of Set Theory and Logic).
The film with the snake lemma: It's My Turn, 1980.
The three people on the train: after a joke told by Ian Stewart in Concepts of Modern Mathematics.
The coats in London are an old classroom story; we found no source for it.

Voices and music were made with ElevenLabs. Portraits, places, animals and some objects were made with an image model.
'''
open('/home/user/homology/videos/youtube/video8-youtube.txt','w').write(txt); print(len(txt))
