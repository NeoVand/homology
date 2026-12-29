# the footnotes of video 1.1 -> routes/v11/notes.json  [from, to, lines, chapter]
import json,re
R='/tmp/claude-0/s/522685247607/scratchpad/film/v1/src/routes/v11/'; Q=json.load(open(R+'talk.json'))['turns']; tok=lambda s:re.findall(r"[a-z0-9]+(?:'[a-z]+)?",s.lower())
def w(sec,p,end=False):
    A=[x for q in Q if q['scene']==sec for x in q['words']]; p=tok(p); H=[i for i in range(len(A)-len(p)+1) if [tok(x[0])[0] if tok(x[0]) else '' for x in A[i:i+len(p)]]==p]; assert len(H)==1,(sec,p,H); return A[H[0]+len(p)-1][2] if end else A[H[0]][1]
N=[
 [w('pack','comes back later')+.6, w('pack','to recognize it',True)+.3, ['Where they come back: in chains, classes, loops, and clouds of points.'],'Chapters 3.2, 1.2, 3.3 and 3.8'],
 [w('found','after that come arrows')+.2, w('found','calling different')+.1, ['This is called a function: exactly one arrow for each thing.'],'Chapter 1.1'],
 [w('found',"what's left of arithmetic")-.3, w('found','about numbers',True)+.4, ['$r$ is a third of a turn, and $r^{-1}$ is the same turn backwards.'],'Chapter 1.3'],
 [w('shapes','you can write it down')+.3, w('shapes','calculate with',True)+.6, ['Corners minus edges plus faces: the Euler characteristic.'],'Chapter 2.6'],
 [w('summit','the answer is a group')-.2, w('summit',"that's homology",True)+.4, ['Two loops on a torus, and everything you can add up from them.'],'Chapter 3.3'],
 [w('summit','then you ask if')+.6, w('summit','the same time',True)+.7, ['Uphill all the way, and back at the start: no heights can do that.'],'Chapter 4.1'],
 [w('summit','curvature')-.1, w('summit','working on today',True)+.5, ['What curvature adds up to.'],'Chapter 4.8'],
 [w('how',"there's a small line")+.4, w('how','explained properly',True)-.1, ['This is a Möbius band.'],'Chapter 2.2'],
 [w('how','and you can open')+1.0, w('how','whenever you like',True)+1.7, ['And this is a Klein bottle.'],'Chapter 2.2'],
 [w('book',"it's free")-.1, w('book','let you try it',True)+.2, ['neovand.github.io/homology'],None]]
N.sort(key=lambda x:x[0]); N=[[round(a,2),round(b,2),*r] for a,b,*r in N]; json.dump(N,open(R+'notes.json','w'),ensure_ascii=False,indent=0)
for a,b in zip(N,N[1:]): assert a[1]<=b[0],(a,b)
for n in N: print(n[0],n[1],round(n[1]-n[0],1),n[2],n[3])
