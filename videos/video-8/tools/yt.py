import json
S={n:a for n,a,b in json.load(open('ep08/scenes.json'))}; J=json.load(open('v8/talk.json'))['turns']; at=lambda sec,first,after=0:next(x[1] for q in J if q['scene']==sec for x in q['words'] if x[0].lower().startswith(first) and x[1]>after)
T=dict(S,house=at('open','house')-1.2,count=at('page','count',735)-1.5,start=at('words','what',290) if False else S['viete'])
C=[('two','Tea or coffee?'),('hour','Two minutes, or an hour'),('threeparts','Three parts: the page, the words, the proofs'),('line','The hardest line of the whole course'),('kitab','Baghdad, 820: a page without a single formula'),('et','How “and” became a plus sign'),('parallels','Two very long parallel lines'),('thething','“The thing”, and the first letters'),('letters','Why x is what we look for'),('wordsagain','A formula is a sentence that somebody has shortened'),('drawing','He didn’t have to guess: he drew it'),('hobbes','The philosopher who hated symbols'),('unfold','Why it takes an hour'),('ship','“Thus it plainly appears”'),('principia','What a book without gaps looks like'),('eyes','Where mathematicians really look'),('boxes','Three kinds of sentences'),('once','A definition: do I know an example?'),('promise','A theorem has two halves'),('reason','What a proof is for'),('sheet','One whole page, together'),('cake','A cake with n candles'),('count','Count them'),('choose','n choose 2 and n choose 4, slowly'),('knife','The knife explains the proof'),('thirty','And without the “if”?'),('four','Four questions for every page'),('primes','When the reason is missing'),('sentence','Goldbach writes to Euler'),('comet','Goldbach’s comet'),('names','The lights go on'),('boundary','The six that has fallen over'),('short','Kernel and image'),('modulo','What doesn’t matter'),('difference','Two walks and a patch'),('aloud','The whole line, aloud'),('onsphere','A sphere and a torus'),('weak','Everybody gets stuck'),('margin','Fermat’s margin'),('mansion','A dark mansion'),('recap','That’s reading'),('nextparts','What comes in parts 2 and 3'),('mice','The dangerous words are short')]
m=lambda t:f'{int(t+.25)//60}:{int(t+.25)%60:02d}'
txt='''TITLE
7. How to Read Mathematics, Part 1: Why One Page Takes an Hour

DESCRIPTION
A page of a novel takes you two minutes. A page of mathematics can take you an hour, and nobody ever tells you whether that's normal, or what you're supposed to do in that hour. This is the first of three parts about reading mathematics, and it needs nothing but curiosity.

We start with a line that looks hopeless, the definition of homology, and at the end of this part you read it aloud, from the first symbol to the last.

On the way there we go back twelve hundred years to Baghdad, to a book about algebra that doesn't contain a single formula, and we watch one sentence shrink: “and” turns into a cross, “is equal to” turns into two parallel lines, and what we don't know yet is called x. We meet a philosopher who couldn't stand all these symbols, a sea captain who needed hours for the words “thus it plainly appears”, and a book that leaves nothing out, so that one plus one equals two is only proved in the second volume.

Then we read one whole page together: one theorem, one proof, and a cake with candles. It shows what n choose 2 really asks, why you should always make n small, why “always, so far” isn't the same as “always”, and what goes wrong if you skip the little word “if”.

What stays with you are four questions that work for every page: Who's on the stage? What happens when n is small? What's the reason? And what goes wrong without the if?

THE THREE PARTS
Part 1 (this one): how to read a page.
Part 2: what the words mean. Axiom, definition, lemma, theorem, corollary, and the logic between them.
Part 3: how a proof works.

This is the seventh video of a series on homology and cohomology from scratch. The whole course is also a free interactive book:
https://neovand.github.io/homology/

This part goes with chapter 0.7:
https://neovand.github.io/homology/prelude/reading-math/

CHAPTERS
'''+'\n'.join(f'{m(T[k])} {t}' for k,t in C)+'''

SOURCES
The pages of Robert Recorde (The Whetstone of Witte, 1557), Johannes Widmann (1489, in the edition of 1526), al-Khwarizmi (F. Rosen's edition, London 1831, and a manuscript of the Bodleian Library), John Wallis (Arithmetica Infinitorum, 1656), Christian Goldbach (letter to Euler, 7 June 1742) and Diophantus with Fermat's note (1670) are real. The lines of François Viète and of Descartes (1637), Laplace's page and the pages of Principia Mathematica are set anew. No portraits of Recorde, Goldbach and al-Khwarizmi are known; theirs are imagined.
Florian Cajori, A History of Mathematical Notations; MacTutor History of Mathematics; Thomas Hobbes, Six Lessons, 1656; A. N. Whitehead and B. Russell, Principia Mathematica, 1910 to 1913; Matthew Inglis and Lara Alcock, Expert and Novice Approaches to Reading Mathematical Proofs, 2012.

Voices and music were made with ElevenLabs. Portraits, places and some objects were made with an image model.
'''
open('/home/user/homology/videos/youtube/video7-youtube.txt','w').write(txt); L=[T[k] for k,_ in C]; assert L==sorted(L) and all(b-a>=10 for a,b in zip(L,L[1:])),[(C[i],round(b-a,1)) for i,(a,b) in enumerate(zip(L,L[1:])) if b-a<10]; print(len(txt),txt[txt.index('CHAPTERS'):txt.index('SOURCES')][:2200])
