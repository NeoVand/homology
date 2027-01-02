# the YouTube text of video 9, its chapters taken from the spoken words
import json,re,unicodedata
J=json.load(open('v9b/talk.json')); tok=lambda s:re.findall(r"[a-z0-9]+(?:'[a-z]+)?",''.join(c for c in unicodedata.normalize('NFD',s.lower().replace('’',"'").replace('-',' ')) if not unicodedata.combining(c)))
def w(sc,p):
    A=[(t,x[1]) for q in J['turns'] if q['scene']==sc for x in q['words'] for t in tok(x[0])]; p=tok(p); H=[i for i in range(len(A)-len(p)+1) if [x[0] for x in A[i:i+len(p)]]==p]; assert len(H)==1,(sc,p,len(H)); return A[H[0]][1]
C=[(0,'Four and a half million lines'),(w('tries',"let's start with somebody"),'Trying isn’t enough'),(w('tries','gottfried wilhelm'),'And not otherwise'),
(w('bridges','this is konigsberg') if 0 else w('bridges','in the year 1735')-1.5,'The seven bridges'),(w('bridges',"it's the same again"),'Every walk there is'),(w('euler','leonhard euler found'),'Euler’s reason'),(w('euler','did you notice how'),'Proof by contradiction'),
(w('steps',"now we'll make it harder"),'If this, then that'),(w('steps','it seems too simple'),'What the Tortoise said to Achilles'),(w('steps',"so that's what holds"),'Axioms, and steps so small that a machine could take them'),
(w('machine',"then let's see a proof"),'A proof that is a machine: the primes never end'),(w('machine','but be careful'),'Any list you like'),
(w('program','in london there are'),'Two people with the same number of hairs'),(w('program','our machine would have made'),'Proofs are programs'),
(w('limits','in 1930 the most famous'),'Königsberg, 1930: we must know'),(w('limits','take any rules'),'Gödel’s sentence'),
(w('zoo',"there's an old story"),'Venice, 1535: convinced, and none the wiser'),(w('zoo',"and there's a little game"),'The game with two balls'),
(w('colors','but those were only'),'Lanterns under covers'),(w('colors','and in 1992 came'),'A drop of ink'),(w('colors',"so there's a whole zoo"),'Two promises'),
(w('why','and still something is missing'),'But why?'),(w('why','we choose one field'),'Flooding the planet: why it’s always two'),
(w('torus','what if the planet'),'What if it’s a torus?'),(w('today',"and now there's one last"),'The last walk'),(w('today','and you can try out'),'Try it yourself, and what comes next')]
for a,b in zip(C,C[1:]): assert b[0]-a[0]>=10,(a,b)
H=lambda t:f'{int(t)//60}:{int(t)%60:02d}'; ch='\n'.join(f'{H(t)} {x}' for t,x in C)
T=open('ep9b/yt.txt').read().replace('@@CHAPTERS@@',ch); assert '—' not in T and '<' not in T; open('video9-youtube.txt','w').write(T); d=T.split('DESCRIPTION\n')[1]; print(ch); print(len(C),'chapters',len(d),'characters'); assert len(d)<5000
