# the footnotes of video 8 -> routes/v8/notes.json  [from, to, lines, chapter, left?, pad?]
import json,re
R='/tmp/claude-0/s/522685247607/scratchpad/film/v1/src/routes/v8/'; Q=json.load(open(R+'talk.json'))['turns']; tok=lambda s:re.findall(r"[a-z0-9]+(?:'[a-z]+)?",s.lower().replace('’',"'").replace('é','e').replace('á','a'))
def w(sec,p,end=False):
    A=[(t,x[1],x[2]) for q in Q if q['scene']==sec for x in q['words'] for t in (tok(x[0]) or [''])]; p=tok(p); H=[i for i in range(len(A)-len(p)+1) if [x[0] for x in A[i:i+len(p)]]==p]; assert len(H)==1,(sec,p,len(H)); return A[H[0]+len(p)-1][2] if end else A[H[0]][1]
N=[
 [w('why','a sentence like that')+.5, w('why','this is the second of three')-.5, ['From the Greek for “what is thought fit”.'],'Chapter 0.8'],
 [w('ground','euclid wrote a book')+.6, w('ground','one from any point to')-.7, ['His *Elements*, about 300 BC. Nobody knows what he looked like.'],None],
 [w('ground','you can say it more')+.6, w('ground','turn it only a little')-.2, ['In the words of John Playfair, 1795.'],None],
 [w('ground','omar khayyam worked')+.3, w('ground','farkas bolyai gave it')-.3, ['The portrait is imagined, and the poem is ascribed to him:','“Neither you nor I know the secrets of eternity.”'],None],
 [w('ground','i have traversed this')+.2, w('ground','and the son did')-.4, ['Farkas Bolyai to his son, on 4 April 1820.'],None],
 [w('ground','and the son did')+.4, w('son','but janos bolyai')-.5, ['No true portrait of him is known. This one is imagined.'],None],
 [w('son','in 1823 he wrote home')+.4, w('son','and far away in russia')-.3, ['On 3 November 1823.'],None],
 [w('son','nikolai lobachevsky was finding')+.4, w('son','about the other',True)+.8, ['He published first, in 1829. Bolyai followed in 1832.'],None],
 [w('worlds','that henri poincare')-.1, w('worlds','now a map of something')+.6, ['Eugenio Beltrami drew it first, in 1868.'],None],
 [w('worlds','nothing shrinks')+.0, w('worlds','so here\'s a line')-.4, ['All these llamas are equally tall, and equally far apart.'],None],
 [w('worlds','there is none')+.2, w('worlds','and that\'s exactly what')-.1, ['That is, if Euclid’s own geometry never contradicts itself.'],None,1160],
 [w('worlds','but now there\'s too little')+.2, w('worlds','so one line or many')-.4, ['Here a line comes back to its start: the second sentence','has to be read in a new way as well.'],None],
 [w('worlds','in 1854 bernhard')+.6, w('worlds','back then that was')+.9, ['On 10 June 1854, in Göttingen.'],None],
 [w('worlds','and even light has')-.6, w('choose','so axioms aren\'t laws')-.9, ['In truth the light is bent far less than here.'],None],
 [w('choose','said it in their principia')+.3, w('choose','and because nothing ever')+.5, ['*Principia Mathematica*, from the introduction, in our own words.'],None],
 [w('choose','mathematics stands on sets')+.4, w('choose','but people have laid')-.3, ['Sets:'],'Chapter 1.1'],
 [w('choose','in there two things')+.2, w('choose','so if you\'d like to know')-.5, ['What topologists do with paths:'],'Chapter 2.3'],
 [w('rules','all at once and for')-.1, w('rules','that\'s why nearly every')-.5, ['More about distances:'],'Chapter 0.5'],
 [w('rules','it\'s never zero between')+.2, w('rules','and now comes the reward')-.6, ['Richard Hamming counted like this in 1950.'],None],
 [w('rules','you\'ll meet every one')-.2, w('rules','and in 1945')-.6, ['Groups and spaces:'],'Chapters 1.3 and 2.1'],
 [w('rules','and norman steenrod')-.2, w('rules','so if a book says')-.4, ['Their rules in this course:'],'Chapter 3.6'],
 [w('house','a film from 1980')-.3, w('house','but what really counts')-.6, ['The film is called *It’s My Turn*.'],'Chapter 3.6'],
 [w('if','a psychologist tried')+.4, w('if','so if you didn\'t either')+.6, ['Peter Wason, 1966. The right cards are the E and the 7.'],None],
 [w('promise','then they have the same')+.2, w('promise','on a sphere every')-.5, ['H is short for homology.'],'Chapter 3.5'],
 [w('promise','and take one that has')+.2, w('promise','there\'s one way around')-.3, ['August Ferdinand Möbius and Johann Benedict Listing, 1858.'],'Chapter 2.2'],
 [w('every','giuseppe peano')+.8, w('every','so let\'s read')-.5, ['The ∀ is by Gerhard Gentzen, who put it beside Peano’s ∃.'],None],
 [w('every','you draw the')+.1, w('every','one cap and it would')+.6, ['A loop that crosses itself may need a cap in several pieces.'],None],
 [w('every','homology is a way')+.2, w('every','all of them at once',True)+1.1, ['How that works:'],'Chapters 3.1 to 3.3'],
]
N.sort(key=lambda x:x[0]); N=[[round(a,2),round(b,2),[re.sub(r'\*([^*]+)\*',r'<em>\1</em>',l) for l in L],*r] for a,b,L,*r in N]; json.dump(N,open(R+'notes.json','w'),ensure_ascii=False,indent=0)
for a,b in zip(N,N[1:]): assert a[1]<=b[0]+.01,(a,b)
for n in N: print(n[0],n[1],round(n[1]-n[0],1),n[2],n[3])
