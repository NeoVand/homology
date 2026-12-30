# finds a passage of a film by its first and last words: F('three words ...', '... last words', pause, near=second)
import json,re
def cutter(film):
    d=json.load(open(f'stems/video-{film}/words.json')); W=[(w.lower(),a,b) for t in d['turns'] for w,a,b in t['words']]
    def find(s,after=0,last=False):
        k=s.lower().split()
        for i in range(len(W)-len(k)+1):
            if W[i][1]>=after-.01 and [w[0] for w in W[i:i+len(k)]]==k: return W[i+len(k)-1][2] if last else W[i][1]
        raise SystemExit(f'not in film {film} after {after}: {s}')
    def F(a,b,pause,near=0): x=find(a,near); return (x,find(b,x,True),pause)
    return F
