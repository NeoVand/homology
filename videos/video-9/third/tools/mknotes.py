# the footnotes of video 9, second version -> routes/v9c/notes.json  [from, to, lines, chapter, left?, pad?]
import json,re,unicodedata
R='/tmp/claude-0/s/522685247607/scratchpad/film/v1/src/routes/v9c/'; Q=json.load(open(R+'talk.json'))['turns']; fold=str.maketrans('éáòóüö','eaoouo'); tok=lambda s:re.findall(r"[a-z0-9]+(?:'[a-z]+)?",''.join(c for c in unicodedata.normalize('NFD',s.lower().replace('’',"'")) if not unicodedata.combining(c)))
def w(sec,p,end=False):
    A=[(t,x[1],x[2]) for q in Q if q['scene']==sec for x in q['words'] for t in (tok(x[0]) or [''])]; p=tok(p); H=[i for i in range(len(A)-len(p)+1) if [x[0] for x in A[i:i+len(p)]]==p]; assert len(H)==1,(sec,p,len(H)); return A[H[0]+len(p)-1][2] if end else A[H[0]][1]
def n(sec,a,da,b,db,L,ch=None,left=None,pad=0): return [round(w(sec,a)+da,2),round(w(sec,b)+db,2),[L] if isinstance(L,str) else L,ch]+([left or 92]+([1] if pad else []) if left or pad else [])
N=[
 n('file','they know who it was',0,'and the file is',-.2,'Reported by *Quanta Magazine* on December 11, 2026.',pad=1),
 n('file','written in a language',.3,"it's about shapes that",.9,['The language is called Lean. The lines on these walls are our own:','Euclid’s proof, which comes later in this film.'],pad=1),
 n('file','people have been working',1.0,'line after line',.4,['“Resolution of singularities”. For ordinary numbers, Heisuke Hironaka proved it in 1964.','The file is about numbers that go around in a circle, as on a clock.'],pad=1),
 n('tries','there is one the number',.4,'to get there our',1.4,['It’s called a Pell equation.','Bhaskara II knew a way to solve such equations, around 1150.']),
 n('tries','gottfried wilhelm leibniz',.6,'and not otherwise and the last',-.4,'He calls it the principle of sufficient reason.'),
 n('bridges','a river runs through',.2,'seven bridges connect',1.3,'Built after old plans of the city. The houses are larger than life.',pad=1),
 n('bridges','if you write down every',.2,'and not one of them',-.1,'Every beginning, every choice, until there’s no bridge left to take.',pad=1),
 n('euler','leonhard euler found',1.6,"let's suppose that somebody",-.2,'Presented in St. Petersburg in August 1735.',pad=1),
 n('euler',"that's a proof by contradiction",.3,"you don't have to trust",.6,'More about proofs by contradiction:','Chapter 0.9',pad=1),
 n('euler','today we call it topology',.1,'this is one of the places',1.9,'Bending and stretching, said exactly:','Chapter 2.1',pad=1),
 n('steps','nearly every step in a proof',2.6,'if a place has an odd number of bridges then the walk begins there or it ends',2.2,'If … then …, and how to turn it around:','Chapter 0.8'),
 n('steps','it was lewis carroll',.2,'in his story achilles',-.2,'In the journal *Mind*, April 1895.'),
 n('steps','you see where you are',-.1,'and you go',1.2,'Axioms, and what happens when you change one:','Chapter 0.8'),
 n('steps','they could simply say',.1,"and see who's right",1.5,'In Latin: *calculemus*.',pad=1),
 n('machine','a prime is a number bigger',.3,'lay seven stones',-.2,'Prime numbers from the beginning:','Chapter 0.3'),
 n('machine',"and it's euclid's",.1,'two times three times five',.9,'*Elements*, Book IX, Proposition 20.'),
 n('machine',"so it doesn't matter which",.4,"and that's how a few lines",.9,'*p*₁ is read “p one”. That’s the first prime on the list, and *p*ₙ is the last one.',pad=1),
 n('machine','here it is and it really',.1,'and it really runs',5.2,['The language is Python. % gives the remainder','of a division, and != means “isn’t equal to”.'],None,1220),
 n('program','so imagine a house',.2,'and now everybody goes',1.2,['More people than rooms, so one room has two of them.','It’s called the pigeonhole principle.'],pad=1),
 n('program','if you claim that something',.2,'a proof should be a construction',-.1,'And his own most famous theorem had been just of that other kind:','Chapter 3.5'),
 n('program',"so that's how you show something for every",.3,'and even our door',.6,'This dictionary was written down around 1930, by Arend Heyting and Andrey Kolmogorov.',pad=1),
 n('program','and in 1969 william howard',1.3,'people passed on photocopies',-.2,'Printed in a book for Curry’s eightieth birthday.'),
 n('program','and the proof is the program',.2,"then it doesn't have to understand",.6,['Proofs by contradiction can be read like this, too.','That was found by Timothy Griffin in 1990.'],pad=1),
 n('limits','and almost in passing',-.3,"that can't be proved",1.2,'His proof was printed in 1931.'),
 n('limits','take any rules for making',.3,'had built was a sentence',.6,'Exactly: rules that a computer can follow, and that can add and multiply.'),
 n('limits',"and that's the second thing",.1,"they can't prove that about",1.9,'Gödel’s two incompleteness theorems.',None,1330),
 n('zoo','tartaglia has found a way',.3,'and he wants the world',1.2,'Equations like *x*³ + 6*x* = 20.'),
 n('zoo','and tartaglia solves them all',.1,'so now everybody is convinced',1.8,'He told it himself in a book, eleven years later.',None,1200),
 n('zoo','if the two really were',.3,'ten times in a row',-.3,'Powers of one half:','Chapter 0.3'),
 n('zoo','turned that into a theory',-.1,"it's an interactive proof",.9,'László Babai found interactive proofs in the same year.'),
 n('colors','that was proved in 1976',.2,'but with only three',.3,'By Kenneth Appel and Wolfgang Haken.'),
 n('colors','it can be terribly hard',.1,'in every field i put',.1,'So far, nobody knows a fast way that always works.'),
 n('colors','a year later it was shown',.1,'you turn the claim into',.6,['Goldreich, Micali, and Wigderson, 1986.','It needs secret codes that nobody can break.']),
 n('colors','there are digital wallets',.3,"when you were born",1.2,['Google began to build such proofs','into its wallet in 2025.']),
 n('colors','every proof can be written down',.1,'even if it’s as long',1.0,['The PCP theorem, by Sanjeev Arora, Carsten Lund, Rajeev Motwani,','Madhu Sudan, and Mario Szegedy.']),
 n('why',"so let's blow up the cube",.1,'the edges are walls',1.2,'Euler’s formula, and how far it goes:','Chapter 2.6'),
 n('why','we choose one field',.5,'now look for a wall',-.3,'The idea goes back to Karl von Staudt, 1847.',pad=1),
 n('why',"so they're like a tree",.2,'begin at one corner',1.6,['Trees, and why they have','one corner more:'],'Chapter 2.6'),
 n('torus','in it a class of students',.1,"what if the planet isn't",.6,'*Proofs and Refutations* came out as a book in 1976, after his death.'),
 n('torus','two too many',.1,"it's here we said",-.4,'On a torus, corners − walls + fields is always 0.'),
 n('torus','those two rings are what',.2,"and we'll come back",1.5,'What homology counts:','Chapter 3.1'),
 n('today','there are five',-.6,"so let's count once more",1.0,'Only the places of Euler’s seven bridges are counted here.',pad=1),
 n('today','begin on one island and watch',.2,'the city has changed',-.6,['If at most two places are odd, and everything hangs together,','then there’s always a walk. Carl Hierholzer, 1873.'],pad=1),
 n('today',"that's called a set",.2,"and that's where we'll start",2.2,'Sets:','Chapter 1.1'),
]
N.sort()
for i,(a,b,L,c,*_) in enumerate(N):   # long enough to be read: where the phrase is too short, it stays a little longer
    k=sum(len(x.split()) for x in L)+(2 if c else 0); need=1.3+.33*k; N[i][1]=round(max(b,a+need),2)
bad=[(a[2],b[2],round(b[0]-a[1],2)) for a,b in zip(N,N[1:]) if b[0]<a[1]+.2]; assert not bad,bad
H=lambda s:re.sub(r'\*([^*]+)\*',r'<em>\1</em>',s)
json.dump([[a,b,[H(x) for x in L],c,*z] for a,b,L,c,*z in N],open(R+'notes.json','w'),ensure_ascii=False,indent=0); print(len(N),'notes')
