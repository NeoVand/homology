# the footnotes of video 9 -> routes/v9/notes.json  [from, to, lines, chapter, left?, pad?]
import json,re
R='/tmp/claude-0/s/522685247607/scratchpad/film/v1/src/routes/v9/'; Q=json.load(open(R+'talk.json'))['turns']; tok=lambda s:re.findall(r"[a-z0-9]+(?:'[a-z]+)?",s.lower().replace('’',"'").replace('é','e').replace('á','a'))
def w(sec,p,end=False):
    A=[(t,x[1],x[2]) for q in Q if q['scene']==sec for x in q['words'] for t in (tok(x[0]) or [''])]; p=tok(p); H=[i for i in range(len(A)-len(p)+1) if [x[0] for x in A[i:i+len(p)]]==p]; assert len(H)==1,(sec,p,len(H)); return A[H[0]+len(p)-1][2] if end else A[H[0]][1]
N=[
 [w('board','there are almost')+.3, w('board',"and now i'll saw")-.5, ['Counted in 1961 by Kasteleyn, and by Fisher and Temperley.'],None],
 [w('board','and that was a proof')+.4, w('board',"and it's just as true")-.5, ['The puzzle is by Max Black, *Critical Thinking*, 1946.'],None],
 [w('what','two americans let')-.5, w('what','and it found')+.2, ['Leon J. Lander and Thomas R. Parkin'],None,92,1],
 [w('what','their whole paper')+.9, w('what','one line and two')-.4, ['*Bulletin of the American Mathematical Society*, 1966, word for word.'],None],
 [w('straight','a tour like that')+.2, w('straight','now count all of')-.4, ['Cycles:'],'Chapter 3.1',92,1],
 [w('straight','for homology that')-.1, w('straight',"and what's left is")+1.0, ['Streets with a direction that can cancel out:'],'Chapter 3.2',92,1],
 [w('ifs','that proof is by')+.3, w('ifs',"that's often how")+.6, ['In *Mathematical Gems* by Ross Honsberger.'],None],
 [w('suppose','so these two small')+.3, w('suppose','in the middle they')-.3, ['Drawn with 12 and 17, which almost fit.'],None],
 [w('suppose',"but that's a pair")+.3, w('suppose',"only that it's smaller")-.1, ['Stanley Tennenbaum found this proof in the 1950s.'],None],
 [w('suppose','in other words')+.7, w('suppose',"there's even a legend")-1.3, ['Another proof:'],'Chapter 0.9'],
 [w('suppose',"there's even a legend")+.4, w('suppose','mathematics was a bit')+1.2, ['Iamblichus tells it, around 300 AD.'],None,92,1],
 [w('row',"that's called induction")+.3, w('row',"i'll prove to you")+.1, ['Induction:'],'Chapter 0.9',92,1],
 [w('row',"i'll prove to you")+.3, w('row',"so that's the first domino")+.5, ['After George Pólya, 1954. His proof was about the color of eyes.'],None],
 [w('clearly','theorem every loop')+.6, w('clearly','take it out spread')-.3, ['Loops that can be pulled together:'],'Chapter 2.3'],
 [w('clearly','he also invented')+.3, w('clearly','the e that looks')+1.3, ['In 1897.'],None],
 [w('clearly','you can watch it grow')+.5, w('clearly','and what you get in')-.2, ['In the way that David Hilbert drew it, 1891.'],None],
 [w('clearly','and then pull every')+.3, w('clearly','and then the loop is')-.3, ['Straight on a sphere means: along a great circle.'],None],
 [w('euclid','he wants to build')+.2, w('euclid','but who says')-.4, ['Proposition 1 in the first book of the *Elements*.'],None],
 [w('euclid','until somebody wrote')+.2, w('euclid','the sentence that was missing',True)+.9, ['After Richard Dedekind, in our own words.'],None],
 [w('idea','they wanted to go')+.1, w('idea','at the moment when')-.7, ['In Coutances in Normandy.'],None,92,1],
 [w('idea','he sat down and')-.1, w('idea','and on my return')+.6, ['The map of Bolyai’s world:'],'Chapter 0.8'],
 [w('idea','to satisfy my')-1.2, w('idea','the idea took one')-.6, ['*Science and Method*, 1908.'],None],
 [w('lemma',"and now let's read")+1.2, w('lemma','first the idea')-.1, ['∂ is read “the edge of”:'],'Chapter 3.2'],
 [w('lemma','the edge of a side')+.5, w('lemma',"it's like an account")+1.0, ['[0, 1] is the side that goes from corner 0 to corner 1.'],None],
 [w('lemma',"here's a solid with")+.3, w('lemma','every side belongs')-.2, ['For every dimension:'],'Chapter 3.2'],
 [w('error','in order to avoid')+.3, w('error','in other words')-.2, ['Second supplement to *Analysis situs*, translated by John Stillwell.'],None],
 [w('error','you come back from')+.3, w('error','homology finds nothing every')-.5, ['Your own head from behind, upside down: see part 2.'],None,92,1],
 [w('error','homology finds nothing every')+.5, w('error','so if homology finds')+.9, ['More exactly: nothing but what it finds in the sphere, too.'],None],
 [w('error','you can build it')+.2, w('error','one is turned a little')-.3, ['Built like this by Constantin Weber and Herbert Seifert, 1933.'],None],
 [w('error','a hundred and twenty')+.1, w('error','and all of them are')+2.6, ['Together they fill the big sister of the sphere.'],None,92,1],
 [w('error','in 2003 some')+.4, w('error',"but it's a nice")+.7, ['Jean-Pierre Luminet and others, in *Nature*.'],None,92,1],
 [w('error','can you pull it')+.3, w('error','so why does homology')-.4, ['Loops that get caught:'],'Chapter 2.3'],
 [w('error','but of a surface')+.3, w('error',"so homology didn't")-.4, ['When a loop is an edge:'],'Chapter 3.1'],
 [w('error','if every loop can')+.2, w('error','however this question')+2.2, ['Fifth supplement to *Analysis situs*, translated by John Stillwell.'],None],
 [w('error','and for years people')-.3, w('error','and it holds')+.6, ['With Richard Hamilton’s flow, which makes a space rounder, a little like heat.'],None],
 [w('error','they wanted to give')+.4, w('error',"he didn't take it",True)+.7, ['In 2010. The Fields Medal he had declined in 2006.'],None,92,1],
 [w('end',"that's called a set")+.5, w('end',"there's nothing in it",True)+.6, ['Sets:'],'Chapter 1.1'],
 [w('end','paul halmos brought')+.5, w('end','it looks like a domino')-.5, ['He tells it in *I Want to Be a Mathematician*, 1985.'],None],
]
N.sort(key=lambda x:x[0]); N=[[round(a,2),round(b,2),[re.sub(r'\*([^*]+)\*',r'<em>\1</em>',l) for l in L],*r] for a,b,L,*r in N]; json.dump(N,open(R+'notes.json','w'),ensure_ascii=False,indent=0)
for a,b in zip(N,N[1:]): assert a[1]<=b[0]+.01,(a,b)
for n in N:
    d=n[1]-n[0]; c=len(re.sub('<[^>]+>','',' '.join(n[2])+(n[3] or '')))
    print(n[0],n[1],round(d,1),'SHORT' if d<1.3+c*.045 else '',re.sub('<[^>]+>','',' '.join(n[2])),n[3] or '')
