# the spoken words as lines under the silent draft -> v8/draft.ass
import json,re
Q=json.load(open('v8/talk.json'))['turns']; ts=lambda t:f'{int(t//3600)}:{int(t//60)%60:02d}:{t%60:05.2f}'; L=[]
bad=0
for q in Q:
    cur=[]
    tk=[t for t in q['text'].split() if re.search(r'[A-Za-z0-9]',t)]
    if len(tk)==len(q['words']): q['words']=[[t,*x[1:]] for t,x in zip(tk,q['words'])]
    else: bad+=1; print('tokens',len(tk),len(q['words']),q['text'][:60])
    def flush():
        if cur: L.append((cur[0][1],cur[-1][2],q.get('who') or q.get('v') or q.get('speaker'),' '.join(x[0] for x in cur))); cur.clear()
    for x in q['words']:
        cur.append(x); s=' '.join(y[0] for y in cur)
        if (re.search(r'[.?!]["”]?$',x[0]) and len(s)>24) or (x[0].endswith(',') and len(s)>58) or len(s)>86: flush()
    flush()
print(L[:4],len(L),'bad',bad)
H='[Script Info]\nPlayResX: 1280\nPlayResY: 800\nWrapStyle: 0\n\n[V4+ Styles]\nFormat: Name,Fontname,Fontsize,PrimaryColour,BackColour,Bold,Italic,Alignment,MarginL,MarginR,MarginV,BorderStyle,Outline,Shadow\nStyle: M,DejaVu Sans,25,&H00DCEFF6,&H00000000,0,0,2,40,40,24,1,0,0\nStyle: A,DejaVu Sans,25,&H00FFC9B0,&H00000000,0,0,2,40,40,24,1,0,0\n\n[Events]\nFormat: Layer,Start,End,Style,Text\n'
for i,(a,b,w,t) in enumerate(L): e=min(b+.6,L[i+1][0] if i+1<len(L) else 1e9); H+=f"Dialogue: 0,{ts(a)},{ts(e)},{'A' if w=='A' else 'M'},{t}\n"
open('v8/draft.ass','w').write(H)
# the list for the join: every clip is cut exactly where the next scene begins (the small clips are a quarter of a second too long)
S=json.load(open('ep08/scenes.json')); fr=lambda t:round(t*30)
with open('v8/dl.txt','w') as f:
    for i,(n,a,b) in enumerate(S): nx=S[i+1][1] if i+1<len(S) else b; f.write(f"file dr/{n}-s.mp4\nduration {(fr(nx)-fr(a))/30:.6f}\noutpoint {(fr(nx)-fr(a))/30:.6f}\n")
