import json
S={n:a for n,a,b in json.load(open('ep07/scenes.json'))}; T=dict(S,house=84.0,count=641.5)
C=[('two','Tea or coffee?'),('hour','Two minutes, or an hour'),('line','The hardest line of the whole course'),('house','A house at night'),('kitab','Baghdad, 820: a page without a single formula'),('et','How “and” became a plus sign'),('parallels','Two parallel lines'),('letters','x, y and z'),('wordsagain','A formula is a sentence that somebody has shortened'),('drawing','He didn’t have to guess: he drew it'),('hobbes','The philosopher and the hen'),('unfold','Why it takes an hour'),('ship','“Thus it plainly appears”'),('oneplusone','One plus one equals two, in volume two'),('eyes','Where mathematicians really look'),('boxes','Three kinds of sentences'),('name','A definition: do I know an example?'),('zero','Is zero even?'),('promise','A theorem has two halves'),('reason','What a proof is for'),('sheet','One whole page, together'),('cake','A cake with n candles'),('count','Count them'),('knife','The knife explains the proof'),('thirty','And without the “if”?'),('four','Four questions for every page'),('sums','When the reason is missing'),('comet','Goldbach’s comet'),('names','The lights go on'),('boundary','The six that has fallen over'),('short','Kernel, image and modulo'),('aloud','The whole line, aloud'),('left','A sphere and a torus'),('weak','Everybody gets stuck'),('margin','Fermat’s margin'),('mansion','A dark mansion'),('recap','That’s reading'),('mice','The dangerous words are short')]
m=lambda t:f'{int(t+.25)//60}:{int(t+.25)%60:02d}'
txt='''TITLE
7. How to Read a Page of Mathematics (and Why It Takes an Hour)

DESCRIPTION
A page of a novel takes you two minutes. A page of mathematics can take you an hour, and nobody ever tells you whether that's normal, or what you're supposed to do in that hour. This video does.

We start with a line that looks hopeless, the definition of homology, and less than twenty minutes later you read it aloud, from the first sign to the last.

On the way there we go back twelve hundred years to Baghdad, to a book about algebra that doesn't contain a single formula, and we watch one sentence shrink: “and” turns into a cross, “is equal to” turns into two parallel lines, and what we don't know yet is called x. We meet a philosopher who thought that all these signs looked as if a hen had been scraping there, a sea captain who needed hours for the words “thus it plainly appears”, and a book in which one plus one equals two is proved in the second volume.

Then we read one whole page together: one theorem, one proof, and a cake with candles. It shows why you should always make n small, why “always, so far” isn't the same as “always”, and what goes wrong if you skip the little word “if”.

What stays with you are four questions that work for every page: Who's on the stage? What happens when n is small? What's the reason? And what goes wrong without the if?

This is the seventh video of a series on homology and cohomology from scratch. The whole course is also a free interactive book:
https://neovand.github.io/homology/

This video goes with chapter 0.7:
https://neovand.github.io/homology/prelude/reading-math/

CHAPTERS
'''+'\n'.join(f'{m(T[k])} {t}' for k,t in C)+'''

SOURCES
The pages of Robert Recorde (The Whetstone of Witte, 1557), Johannes Widmann (1489, in the edition of 1526), al-Khwarizmi (F. Rosen's edition, London 1831, and a manuscript of the Bodleian Library), John Wallis (Arithmetica Infinitorum, 1656), Christian Goldbach (letter to Euler, 7 June 1742) and Diophantus with Fermat's note (1670) are real. Descartes' lines of 1637 and Laplace's page are set anew. No portraits of Recorde, Goldbach and al-Khwarizmi are known; theirs are imagined.
Florian Cajori, A History of Mathematical Notations; MacTutor History of Mathematics; Thomas Hobbes, Six Lessons, 1656; Matthew Inglis and Lara Alcock, Expert and Novice Approaches to Reading Mathematical Proofs, 2012; Betty Lichtenberg, Zero Is an Even Number, 1972.

Voices and music were made with ElevenLabs. Portraits, places and some objects were made with an image model.
'''
open('/home/user/homology/videos/youtube/video7-youtube.txt','w').write(txt); L=[T[k] for k,_ in C]; assert L==sorted(L) and all(b-a>=10 for a,b in zip(L,L[1:])),[(C[i],b-a) for i,(a,b) in enumerate(zip(L,L[1:])) if b-a<10]; print(len(txt),txt[txt.index('CHAPTERS'):txt.index('SOURCES')][:1700])
