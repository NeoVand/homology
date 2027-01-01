# the YouTube text of video 9, its chapters taken from the spoken words
import json,re,sys
J=json.load(open('v9/talk.json')); tok=lambda s:re.findall(r"[a-z0-9]+(?:'[a-z]+)?",s.lower().replace('’',"'").replace('é','e').replace('á','a').replace('-',' '))
def w(sc,p):
    A=[(t,x[1]) for q in J['turns'] if q['scene']==sc for x in q['words'] for t in tok(x[0])]; p=tok(p); H=[i for i in range(len(A)-len(p)+1) if [x[0] for x in A[i:i+len(p)]]==p]; assert len(H)==1,(sc,p,len(H)); return A[H[0]][1]
C=[(0,'Thirty-one dominoes'),(w('board','so look at the colors'),'Look at the colors'),(w('board','and that was a proof'),'True for endlessly many boards'),(w('board','this is the third of three'),'The third of three parts'),
(w('what','what is a proof'),'So what is a proof?'),(w('what','leonhard euler was'),'Euler, and two hundred years of good evidence'),(w('what','then in 1966'),'A paper of two sentences'),
(w('straight','the simplest shape goes'),'Straight ahead: put in the definition'),(w('straight','a taxi drives through'),'Two taxis, two cycles'),
(w('ifs','most theorems have an if'),'Where is the “if” needed?'),(w('ifs','draw a walk through'),'One loop through the whole board'),
(w('suppose','the second shape takes'),'The detour: suppose it isn’t true'),(w('suppose','is there any pair'),'Why the square root of two isn’t a fraction'),
(w('row','one more shape and'),'Dominoes without end: induction'),(w('row',"and now it's my turn"),'All llamas have the same color'),(w('row',"when i don't trust"),'Where’s the mistake?'),
(w('clearly','proofs also have a'),'The language of proofs'),(w('clearly','slowly let gamma'),'Let, it suffices, without loss of generality'),(w('clearly',"that's the word to watch"),'Clearly'),(w('clearly','you can watch it grow'),'A line that fills a square'),(w('clearly','before you do anything'),'Closing the gap'),
(w('euclid',"here's the very first"),'The gap in Euclid’s very first proof'),
(w('idea','so is a proof just'),'Read it twice: first the idea'),(w('idea','henri poincare told'),'Poincaré and the omnibus'),
(w('lemma',"and now let's read one"),'The edge of an edge is nothing: a whole proof'),(w('lemma','and what was the minus'),'What the minus is good for'),
(w('error','the man on the omnibus'),'1900: a proof that was left out'),(w('error','you can build it from'),'One room with twelve doors'),(w('error',"let's go in"),'The flight'),(w('error','so why does homology'),'Why homology misses it'),(w('error','and then he asked the better'),'The better question, and ninety-nine years'),
(w('end','so when you read a proof'),'How to read a proof, in six lines'),(w('end',"and with that the bag"),'What comes next'),(w('end','one last thing at'),'The little black box')]
for a,b in zip(C,C[1:]): assert b[0]-a[0]>=10,(a,b)
H=lambda t:f'{int(t)//60}:{int(t)%60:02d}'; ch='\n'.join(f'{H(t)} {x}' for t,x in C)
T=open('ep09/yt.txt').read().replace('@@CHAPTERS@@',ch); assert '—' not in T and '<' not in T; open('/home/user/homology/videos/youtube/video9-youtube.txt','w').write(T); d=T.split('DESCRIPTION\n')[1]; print(len(C),'chapters',len(d),'characters'); assert len(d)<5000
