# the footnotes of video 9, third version -> routes/v9c/notes.json  [from, to, lines, chapter, left?, pad?]
import json,re,unicodedata
R='/tmp/claude-0/s/522685247607/scratchpad/film/v1/src/routes/v9c/'; Q=json.load(open(R+'talk.json'))['turns']; fold=str.maketrans('éáòóüö','eaoouo'); tok=lambda s:re.findall(r"[a-z0-9]+(?:'[a-z]+)?",''.join(c for c in unicodedata.normalize('NFD',s.lower().replace('’',"'")) if not unicodedata.combining(c)))
def w(sec,p,end=False):
    A=[(t,x[1],x[2]) for q in Q if q['scene']==sec for x in q['words'] for t in (tok(x[0]) or [''])]; p=tok(p); H=[i for i in range(len(A)-len(p)+1) if [x[0] for x in A[i:i+len(p)]]==p]; assert len(H)==1,(sec,p,len(H)); return A[H[0]+len(p)-1][2] if end else A[H[0]][1]
def n(sec,a,da,b,db,L,ch=None,left=None,pad=0): return [round(w(sec,a)+da,2),round(w(sec,b)+db,2),[L] if isinstance(L,str) else L,ch]+([left or 92]+([1] if pad else []) if left or pad else [])
N=[
 n('file','one would like to have',.3,'he put it aside',1.2,'“Hiervon wäre allerdings ein strenger Beweis zu wünschen.”',pad=1),
 n('file',"it's about a function",.2,'on one single straight line',.4,['$\\zeta$ is the Greek letter zeta. The height of the land says','how far $\\zeta(s)$ is from zero. It’s computed, not painted.'],pad=1),
 n('file','a mathematician called',.3,'and it was seventeen million',2.0,['Together with Claude, the AI of the company Anthropic.','About 17.4 million lines, in 175 187 files.'],pad=1),
 n('file','but it was written in lean',.2,'a computer can check every single',1.4,'The lines on these walls are small proofs of our own, not the file itself.',pad=1),
 n('file','the statement is the right one',0,'and the proof is correct',1.3,'Quoted in *Scientific American*, November 21, 2026.'),
 n('ground','and the symbol in between',.1,'gottlob frege',.2,'Read it like this: from $A_1,\\dots,A_n$, you can prove $T$.'),
 n('ground','computers had checked',.1,"isn't that enough",.6,'David Platt and Timothy Trudgian, 2021.',pad=1),
 n('ground','is that ever a square',.3,"but with this number here it's",.5,'It’s called a Pell equation. Bhaskara II solved such equations around 1150.'),
 n('direct','then m is two a',.3,'many proofs begin',.6,'$a$ and $b$ are whole numbers, and $2a$ means two times $a$.','Chapter 0.2'),
 n('direct','the little square',.1,'you can breathe again',1.0,['Some books write q.e.d. here: *quod erat demonstrandum*,','what was to be shown.']),
 n('bridges','in the year 1735',.0,"there's a river with two",1.8,'Built after old plans of the city. The houses are larger than life.',pad=1),
 n('bridges','is called a graph',.4,'and the lines are its edges',1.2,'Euler worked with letters. The drawing with dots and lines came much later.'),
 n('euler','and euler put that name',.2,'today we call it topology',1.2,'“The solution of a problem relating to the geometry of position”, 1735'),
 n('ladder','p of one is true',.1,'if p of n is true',.9,'$P(n)$ is short for the sentence about the number $n$.','Chapter 0.8'),
 n('step',"it's called modus ponens",.1,'it looks too simple',-.6,'Latin, short for *modus ponendo ponens*.'),
 n('machine',"that isn't on the list",.1,'you know these two symbols',1.6,'$p\\notin L$ means: $p$ isn’t in the list $L$.','Chapter 1.1'),
 n('machine','it has to be like that',.4,"and then we've added one",.9,'$\\equiv$ and mod: both sides leave the same over.','Chapter 0.3'),
 n('lean','haskell curry',.2,'every proof is a program',-.2,'William Howard’s notes of 1969 were printed in 1980.'),
 n('lean','and out comes a proof of b',.1,'takes any x you like',1.0,'$\\mapsto$ means: goes to. And $\\wedge$ means: and.'),
 n('lean','it says the same thing',.1,'a computer can check it',1.2,['This proof has really been checked, with Lean 4.33.','*omega* is a helper that calculates with whole numbers.']),
 n('lean','somebody has to read',.3,"and that's what people did",.9,'Word for word from Mathlib, the library of Lean.'),
 n('limits','he said on the radio',.1,'and we will know',1.0,'“Wir müssen wissen. Wir werden wissen.”'),
 n('limits','so if our axioms never',.1,"but that's exactly",1.2,'This is only the idea. Gödel built his sentence out of numbers alone, in 1931.'),
 n('zoo','so i cover all',.2,"they're different then",-.2,'Oded Goldreich, Silvio Micali, and Avi Wigderson, 1986',pad=1),
 n('zoo','so you could convince me',.1,'about how you did it and in',1.0,'Instead of covers, one uses secret codes.') if 0 else n('zoo','so you could convince me',.1,'a single thing about how',1.2,'Instead of covers, one uses secret codes.'),
 n('why','what counts is that people',.2,'what counts is that people understand',1.0,'William Thurston, “On Proof and Progress in Mathematics”, 1994',end0=1) if 0 else n('why','william thurston',2.2,'what counts is that people',1.6,'“On Proof and Progress in Mathematics”, 1994'),
 n('why','a loop would have faces',.1,'but everything is wet',-.5,'This is called the Jordan curve theorem.','Chapter 3.5'),
 n('torus','wrote a whole book',.4,"let's try that too",-.6,'It came out in 1976, after his death.'),
 n('torus','these two loops are what',.2,"and that's where we're going",1.4,'$H_1$ is the first homology group.','Chapter 3.1'),
 n('today','bridges were destroyed',0,'and now there are five',1.0,'Only the places of Euler’s seven bridges are counted here.',pad=1),
 n('today','only two vertices are odd',.3,'but a walk would have',.9,['If at most two are odd, and the graph is in one piece,','there’s always a walk. Carl Hierholzer, 1873.'],left=1010,pad=1),
 n('end','in just five days',.1,'became seventy six thousand',1.3,'The compact version of November 25, 2026',pad=1),
 n('end','then you get a set',.2,"that's where we begin",.5,'Sets:','Chapter 1.1'),
]
N.sort()
for i,(a,b,L,c,*_) in enumerate(N):   # long enough to be read: where the phrase is too short, it stays a little longer
    k=sum(len(x.split()) for x in L)+(2 if c else 0); need=1.3+.33*k; N[i][1]=round(max(b,a+need),2)
bad=[(a[2],b[2],round(b[0]-a[1],2)) for a,b in zip(N,N[1:]) if b[0]<a[1]+.2]; assert not bad,bad
H=lambda s:re.sub(r'\*([^*]+)\*',r'<em>\1</em>',s)
json.dump([[a,b,[H(x) for x in L],c,*z] for a,b,L,c,*z in N],open(R+'notes.json','w'),ensure_ascii=False,indent=0); print(len(N),'notes')
