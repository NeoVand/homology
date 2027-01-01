# the footnotes of video 8 -> routes/v8/notes.json  [from, to, lines, chapter, left?, pad?]
import json,re
R='/tmp/claude-0/s/522685247607/scratchpad/film/v1/src/routes/v8/'; Q=json.load(open(R+'talk.json'))['turns']; tok=lambda s:re.findall(r"[a-z0-9]+(?:'[a-z]+)?",s.lower().replace('’',"'").replace('é','e').replace('á','a'))
def w(sec,p,end=False):
    A=[(t,x[1],x[2]) for q in Q if q['scene']==sec for x in q['words'] for t in (tok(x[0]) or [''])]; p=tok(p); H=[i for i in range(len(A)-len(p)+1) if [x[0] for x in A[i:i+len(p)]]==p]; assert len(H)==1,(sec,p,len(H)); return A[H[0]+len(p)-1][2] if end else A[H[0]][1]
N=[
 [w('why','a sentence like that')+.1, w('why','this is the second of three')-.5, ['From the Greek for “what is thought fit”.'],'Chapter 0.8'],
 [w('ground','euclid wrote a book')+.6, w('ground','one from any point to')-1.2, ['His *Elements*, about 300 BC. Nobody knows what he looked like.'],None],
 [w('ground','here it is in simpler')+1.5, w('ground','so here\'s the line')-.5, ['In the words of','John Playfair, 1795.'],None],
 [w('ground','and the calendar that')+.3, w('ground','and in one of his poems')-.1, ['The Jalali calendar, 1079.'],None],
 [w('ground','and in one of his poems')+.3, w('ground','and much later in hungary')-.3, ['The portrait is imagined, and the poem is ascribed to him.'],None],
 [w('ground','i have traversed this')+.2, w('ground','and the son did')-.4, ['Farkas Bolyai to his son,','on 4 April 1820.'],None],
 [w('ground','and the son did')+.4, w('son','but janos bolyai')-.5, ['No true portrait of him is known. This one is imagined.'],None],
 [w('son','in 1823 he wrote home')+.4, w('son','and far away in russia')-.3, ['On 3 November 1823.'],None],
 [w('son','nikolai lobachevsky was walking')+.4, w('son','about the other',True)+.8, ['He published first, in 1829. Bolyai followed in 1832.'],None],
 [w('worlds','but on the globe')+.8, w('worlds','and this is a map of')-.2, ['Gerardus Mercator’s map of 1569 keeps every direction, but no size.'],None],
 [w('worlds','henri poincare liked')-.1, w('worlds','every single one they')+.2, ['Eugenio Beltrami drew it first, in 1868.'],None],
 [w('worlds','no such proof can exist')+.2, w('worlds','that\'s what the fifth one')-.3, ['That is, if Euclid’s own geometry never contradicts itself.'],None,1160],
 [w('worlds','but now there\'s too little')+.2, w('worlds','so one line or many')-.4, ['Here a line comes back to its start: the second sentence','has to be read in a new way as well.'],None],
 [w('inside','three geometries and not')+.4, w('inside','on a sheet of paper')-.6, ['The space of eight cubes is the surface of a cube in four dimensions.'],None],
 [w('inside','in 1854 bernhard')+.6, w('inside','back then that was')+.9, ['On 10 June 1854, in Göttingen.'],None],
 [w('inside','so light that passes')+.2, w('choose','so axioms aren\'t laws')-.9, ['In truth the light is bent far less than here,','and half of that comes from bent time.'],None],
 [w('choose','said it in their principia')+.3, w('choose','and because nothing ever')+.9, ['*Principia Mathematica*, from the introduction, in our own words.'],None],
 [w('choose','most of mathematics stands')+.4, w('choose','but people have laid')-.3, ['Sets:'],'Chapter 1.1'],
 [w('choose','in there two things')+.2, w('choose','and type theory is')+.6, ['What topologists do with paths:'],'Chapter 2.3'],
 [w('choose','and now ai systems')+.5, w('choose','they write their proofs')-.6, ['Among them open questions of Paul Erdős, in 2026.'],None],
 [w('rules','that\'s called the edit')+.6, w('rules','go by way of comma')-.6, ['Vladimir Levenshtein, 1965. Letters may also be added or dropped.'],None],
 [w('rules','you\'ll meet every one')-.2, w('rules','and in 1945')-.6, ['Groups and spaces:'],'Chapters 1.3 and 2.1'],
 [w('rules','and in 1945')+.9, w('rules','even wrote down the rules')+.9, ['Their rules in this course:'],'Chapter 3.6'],
 [w('rules','and these don\'t there\'s')+.1, w('house','so now we have some')-.9, ['These circles are called open sets:'],'Chapter 2.1',800],
 [w('house','so this one is called')+1.6, w('house','cut a shape with')-1.3, ['Proposition 32 in the first book of Euclid’s *Elements*.'],None],
 [w('if','peter wason a')-.1, w('if','but that\'s the converse')-.3, ['His cards showed letters','and numbers.'],None],
 [w('if','both arrows come from')+.4, w('if','and sometimes a promise')-.7, ['An old classroom story. Nobody seems to know the true numbers.'],None,600],
 [w('promise','then they have the same homology that\'s')+.2, w('promise','so let\'s try it')-.9, ['H is short for homology.'],'Chapter 3.5'],
 [w('promise','and take one that has')+.2, w('promise','there\'s one way around')+1.2, ['August Ferdinand Möbius and Johann Benedict Listing, 1858.'],'Chapter 2.2'],
 [w('every','in 1897')-.1, w('every','so let\'s read one')-.4, ['The ∀ is by Gerhard Gentzen, who put it beside Peano’s ∃.'],None],
 [w('every','you draw the')+.1, w('every','on the torus that')-.7, ['A loop that crosses itself may need a cap in several pieces.'],None],
 [w('every','homology is a way')+.2, w('every','all of them at once',True)+1.1, ['How that works:'],'Chapters 3.1 to 3.3'],
 [w('down','all of today\'s mathematics')+.1, w('down','and under the sets there')-.3, ['The rules of Zermelo','and Fraenkel.'],None],
]
N.sort(key=lambda x:x[0]); N=[[round(a,2),round(b,2),[re.sub(r'\*([^*]+)\*',r'<em>\1</em>',l) for l in L],*r] for a,b,L,*r in N]; json.dump(N,open(R+'notes.json','w'),ensure_ascii=False,indent=0)
for a,b in zip(N,N[1:]): assert a[1]<=b[0]+.01,(a,b)
for n in N: print(n[0],n[1],round(n[1]-n[0],1),n[2],n[3])
