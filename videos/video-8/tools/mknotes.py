# the footnotes of video 8 -> routes/v8/notes.json  [from, to, lines, chapter, left?, pad?]
import json,re
R='/tmp/claude-0/s/522685247607/scratchpad/film/v1/src/routes/v8/'; Q=json.load(open(R+'talk.json'))['turns']; tok=lambda s:re.findall(r"[a-z0-9]+(?:'[a-z]+)?",s.lower().replace('’',"'").replace('é','e').replace('á','a'))
def w(sec,p,end=False):
    A=[(t,x[1],x[2]) for q in Q if q['scene']==sec for x in q['words'] for t in (tok(x[0]) or [''])]; p=tok(p); H=[i for i in range(len(A)-len(p)+1) if [x[0] for x in A[i:i+len(p)]]==p]; assert len(H)==1,(sec,p,len(H)); return A[H[0]+len(p)-1][2] if end else A[H[0]][1]
N=[
 [w('why','and that\'s the way that')+.4, w('why','is called an axiom',True)+.9, ['From the Greek for “what is thought fit”.'],'Chapter 0.8'],
 [w('ground','euclid wrote a book')+.6, w('ground','from any point to')-.9, ['His *Elements*. Nobody knows what he looked like.'],None],
 [w('ground','you can say it more')+.2, w('ground','that never meets the',True)+.6 if False else w('ground','turn it only a little')-.2, ['In the words of John Playfair, 1795.'],None],
 [w('ground','omar khayyam worked')+.5, w('ground','in hungary')-.5, ['His portrait is imagined. The figure is from his book of 1077.'],None],
 [w('ground','but janos bolyai')+.3 if False else w('ground','and the son did')+.3, w('ground','he went on',True)+.5, ['No true portrait of him is known. This one is imagined.'],None],
 [w('ground','nikolai lobachevsky found')+.5, w('ground','and neither of them',False)+2.6, ['He published first, in 1829. Bolyai followed in 1832.'],None],
 [w('worlds',"but they don't notice")-.2, w('worlds','looks like an arc',True)+.5, ['All these llamas are equally tall, and equally far apart.'],None],
 [w('worlds',"and there's a third")+.8, w('worlds','and here\'s a point beside it and now every')+.2, ['Here a line comes back to its start: the second sentence', 'has to be read in a new way as well.'],None],
 [w('worlds','albert einstein needed')+.6, w('worlds',"and it wasn't euclid's",True)+1.6, ['Light that passes the sun is bent. In truth far less than here.'],None],
 [w('rules',"let's try it with")-.1, w('rules','three rules between')+1.6, ['More about distances:'],'Chapter 0.5'],
 [w('rules','the second letter')+.2, w('rules','is that a joke',True)+.3, ['Richard Hamming counted like this in 1950.'],None],
 [w('rules','a group is anything')+.1, w('rules','a space is anything')+2.0, ['Each of the two gets a chapter of its own.'],'Chapters 1.3 and 2.1'],
 [w('rules','even wrote down')+.2, w('rules','so if a book')-.5, ['Their rules in this course:'],'Chapter 3.6'],
 [w('tree','two lines in a plane')+.4, w('tree','take one of its words')-.4, ['Axioms, definitions, lemmas and theorems:'],'Chapter 0.8'],
 [w('tree','the snake lemma')-.1, w('tree','a film from')+1.5, ['The film is called *It’s My Turn*.'],'Chapter 3.6'],
 [w('promise','a psychologist tried')+.4, w('promise','so it helps that')-.5, ['Peter Wason, 1966. Behind every vowel there should be','an even number: turn over the A and the 7.'],None],
 [w('promise','then they have the same')+.2, w('promise','on a sphere every')-.5, ['H is short for homology.'],'Chapter 3.5'],
 [w('promise','and take one that has')+.2, w('promise','but this one has two')+.6, ['August Ferdinand Möbius and Johann Benedict Listing, 1858.'],'Chapter 2.2'],
 [w('every','giuseppe peano')+.8, w('every',"so let's read")-.5, ['The ∀ is by Gerhard Gentzen, who put it beside Peano’s ∃.'],None],
 [w('every','you draw the')+.1, w('every','it would be nonsense')+.6, ['A loop that crosses itself may need a cap in several pieces.'],None],
 [w('every','homology is a way')+.2, w('every','all of them at once',True)+1.1, ['How that works:'],'Chapters 3.1 to 3.3'],
 [w('down','that\'s another lemma')-.1, w('down','and why is it nothing')-.3, ['The boundary of a boundary is zero.'],'Chapter 3.2'],
 [w('end',"that's what a proof")+.3, w('end','and one more thing')-.5, ['How a proof works:'],'Chapter 0.9'],
]
N.sort(key=lambda x:x[0]); N=[[round(a,2),round(b,2),[re.sub(r'\*([^*]+)\*',r'<em>\1</em>',l) for l in L],*r] for a,b,L,*r in N]; json.dump(N,open(R+'notes.json','w'),ensure_ascii=False,indent=0)
for a,b in zip(N,N[1:]): assert a[1]<=b[0]+.01,(a,b)
for n in N: print(n[0],n[1],round(n[1]-n[0],1),n[2],n[3])
