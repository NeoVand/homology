# the footnotes of video 7 -> routes/v7/notes.json  [from, to, lines, chapter, left?, pad?]
import json,re
R='/tmp/claude-0/s/522685247607/scratchpad/film/v1/src/routes/v7/'; Q=json.load(open(R+'talk.json'))['turns']; tok=lambda s:re.findall(r"[a-z0-9]+(?:'[a-z]+)?",s.lower().replace('’',"'"))
def w(sec,p,end=False):
    A=[(t,x[1],x[2]) for q in Q if q['scene']==sec for x in q['words'] for t in (tok(x[0]) or [''])]; p=tok(p); H=[i for i in range(len(A)-len(p)+1) if [x[0] for x in A[i:i+len(p)]]==p]; assert len(H)==1,(sec,p,len(H)); return A[H[0]+len(p)-1][2] if end else A[H[0]][1]
N=[
 [w('open','there or means at least')+.3, w('open',"that's fine as well",True)+.6, ['The mathematical “or”: one of the two, or both.'],'Chapter 0.8'],
 [w('open','how to read a page')-.1, w('open','how a proof works',True)+.3, ['One chapter for each part.'],'Chapters 0.7, 0.8 and 0.9'],
 [w('open','the definition of homology')-.2, w('open','try to say it aloud',True)+.9, ['It gets a chapter of its own.'],'Chapter 3.3'],
 [w('words','al khwarizmi is writing')+.6, w('words','and this is a page')+.7, ['Nobody knows what he looked like: the portrait is imagined.'],None],
 [w('words','and this is a page')+1.0, w('words',"there's a sentence instead")+.3, ['His Arabic text, as it was printed in London in 1831.'],None],
 [w('words','in a book for merchants')-.3, w('words','the next one who')+.2, ['Johannes Widmann, Leipzig 1489. This copy was printed in 1526.'],None],
 [w('words','robert recorde')+.5, w('words','so in 1557')-.3, ['His portrait is imagined, too. The page is the real one.'],None],
 [w('words','then at the end of')+1.7, w('words','and in 1637')+.1, ['His lines, set anew. Vowels are wanted, consonants are given.'],None],
 [w('words','descartes puts them')+.5, w('words','that you want to find')-.2, ['His lines, set anew. For “equal”, he had a symbol of his own.'],'Chapter 0.2'],
 [w('words','he drew it')+.2, w('words',"what's missing in")+.2, ['This is called completing the square.'],None],
 [w('words','covered with the scab')-.4, w('words','the rest looked to him')-.2, ['Thomas Hobbes, *Six Lessons*, 1656.','The page is from Wallis\'s *Arithmetica*.'],None],
 [w('gaps','he was a sea captain')+.2, w('gaps','explains how the planets')+1.6, ['*Mécanique céleste*, the mechanics of the sky.'],None],
 [w('gaps','alfred whitehead')+.6, w('gaps','they begin with a few')-.75, ['*Principia Mathematica*, 1910 to 1913. Some of its pages, set anew.'],None],
 [w('gaps','and addition only comes')+.3, w('gaps','is occasionally useful',True)+.4, ['Volume II, 1912, ✱110·643.'],None],
 [w('gaps','two researchers in england')+.2, w('gaps','but their eyes keep')-.1, ['Inglis and Alcock, 2012.'],None],
 [w('jobs',"it's called the winding")+.2, w('jobs',"there's just one thing")-.1, ['It has a video of its own, the sixth one.'],'Chapter 0.6'],
 [w('jobs','then its winding number')-.2, w('jobs',"that's a theorem and")+1.5, ['Pushing and pulling without letting go: a homotopy.'],'Chapter 2.3'],
 [w('jobs','and the third part is')-.1, w('jobs','for now the big')+1.6, ['How a proof works.'],'Chapter 0.9'],
 [w('jobs',"there's often a small square")-.1, w('jobs','that you can breathe again',True)-.1, ['Paul Halmos brought it into mathematics. It came from magazines.'],None],
 [w('page','usually a letter like')+.4, w('page',"it's meant to be true")+1.4, ['1, 2, 3, … are called natural numbers. More about them later.'],'Chapter 1.1'],
 [w('page',"there's a formula for that")+.1, w('page','all you need is what')+1.5, ['Counting without listing.'],'Chapters 0.3 and 0.7'],
 [w('page',"with a hundred candles it's")+.3, w('page','a thousand tries tell')-.1, ['$1+\\binom{100}2+\\binom{100}4=3\\,926\\,176$'],None],
 [w('sofar','a prime is a number')+.2, w('sofar','six dots make two')+.3, ['Bigger than one. The third video is about them.'],'Chapter 0.3'],
 [w('sofar','christian goldbach wrote')+.2, w('sofar',"that he couldn't prove it",True)+.3, ['The letter is the real one. Goldbach\'s portrait is imagined.'],None],
 [w('sofar','up to four billion billion')-.3, w('sofar','would you call that')-.1, ['Up to $4\\cdot10^{18}$: Tomás Oliveira e Silva, 2013.'],None],
 [w('read','it was henri')-.1, w('read','x is a shape')-.25, ['The word is older than that.'],None],
 [w('read','it was made in paris')-.2, w('read','and topology has borrowed')+.1, ['By the Marquis de Condorcet, for a derivative.'],None],
 [w('read','and topology has borrowed')+.4, w('read','here you read it')+1.0, ['The reason is a theorem, named after George Stokes.'],'Chapter 4.3'],
 [w('read','ker stands for kernel')+.2, w('read','put in a walk')+.6, ['A word that Lev Pontryagin used in 1931.'],'Chapter 1.5'],
 [w('read','and im stands for image')+.2, w('read','put in a patch')+1.2, ['Both short words are waiting for us with the matrices.'],'Chapter 1.5'],
 [w('read',"that's gauss in 1801")+.3, w('read',"here it's the edges")+.4, ['The third video was all about it.'],'Chapters 0.3 and 1.2'],
 [w('read','from the same start')+.4, w('read','and then we say')-.2, ['Much more about walks and patches.'],'Chapter 3.1'],
 [w('read',"there's nothing left")+.2, w('read',"on a torus it's")+.2, ['$H_1(S^2)=0$'],'Chapter 3.4'],
 [w('read','so those two are left')-.1, w('read','and for a long time')-.2, ['$H_1(T^2)=\\mathbb Z^2$'],'Chapter 3.4'],
 [w('read','it was emmy noether')+.2, w('read','because you can calculate')+.6, ['In 1925. In Vienna, Leopold Vietoris and Walther Mayer saw it, too.'],'Chapter 3.3'],
 [w('stuck','pierre de fermat once')+.4, w('stuck','two cubes never add')-.2, ['Printed by his son in 1670.'],None,1290],
 [w('stuck','andrew wiles')+.2, w('stuck','you stumble around in')+.4, ['He said it in a film of the BBC, in 1996.'],None],
 [w('stuck','his proof was more')+.2, w('stuck','fermat was right',True)+.2, ['*Annals of Mathematics* 141, 1995: 109 pages.'],None],
 [w('end',"what's a lemma and")+.2, w('end',"that's what axioms are")+1.6, ['The next part.'],'Chapter 0.8'],
 [w('end','and in the third one')+.2, w('end','the numbers at once',True)+.5, ['The one after that.'],'Chapter 0.9'],
 [w('end','our neighbor is washing')+.2, w('end','is washing the car',True)+2.6, ['The other way round, it\'s another sentence: the converse.'],'Chapter 0.8']]
# where the lower left corner is not quiet: left edge (px), and 1 for a dark ground of its own
AT={'1, 2, 3':(330,),'Counting':(330,),'$H_1(S^2)':(330,),'$H_1(T^2)':(330,),'It gets a chapter':(330,),'$1+':(330,),'Up to':(92,1),'The word is older':(1030,1),'By the Marquis':(1050,1),'The reason is':(1050,1),'A word that':(1050,1),'Both short':(92,1),'The third video was':(960,1),'In 1925':(330,)}
for k,v in AT.items(): L=[n for n in N if n[2][0].startswith(k)]; assert len(L)==1,(k,len(L)); L[0]+=list(v)
N.sort(key=lambda x:x[0]); N=[[round(a,2),round(b,2),[re.sub(r'\*([^*]+)\*',r'<em>\1</em>',l) for l in L],*r] for a,b,L,*r in N]; json.dump(N,open(R+'notes.json','w'),ensure_ascii=False,indent=0)
for a,b in zip(N,N[1:]): assert a[1]<=b[0]+.01,(a,b)
for n in N: print(n[0],n[1],round(n[1]-n[0],1),n[2],n[3])
