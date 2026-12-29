import json,re
T=json.load(open('v11/talk.json'))['turns']; R=[(r'(?<=pi times )R\b','r'),(r'\bA(?= squared| and B)','a'),(r'\bB(?= squared| are)','b'),(r'\bC(?= squared)','c'),(r'\bR(?= (long|high|squared))','r'),(r'\bT(?= goes)','t')]
for q in T:
    for a,b in R: q['text']=re.sub(a,b,q['text'])
    q['text']=re.sub(r'(^|[.?!] )([a-z])(?=[a-z])',lambda m:m[1]+m[2].upper(),q['text'])
import unicodedata; N=lambda s:re.sub(r"[^a-z0-9']",'',''.join(c for c in unicodedata.normalize('NFD',s.lower()) if not unicodedata.combining(c)).replace('’',"'")); cues=[]
for q in T:
    tok=q['text'].split(); ws=q['words']; W=[]; C=[]; M=lambda x:N(x).replace("'",'')
    for x,p,r in ws:
        y=M(x)
        for k,c in enumerate(y): C.append((c,p+(r-p)*k/len(y),p+(r-p)*(k+1)/len(y)))
    i=0
    for x in tok:
        y=M(x)
        if not y: W[-1][0]+=' '+x; continue
        assert ''.join(c[0] for c in C[i:i+len(y)])==y,(x,''.join(c[0] for c in C[i:i+12]),q['a']); W.append([x,C[i][1],C[i+len(y)-1][2]]); i+=len(y)
    assert i==len(C); cur=[]
    for i,w in enumerate(W):
        cur.append(w); L=len(' '.join(x[0] for x in cur)); nx=W[i+1] if i+1<len(W) else None; n=0
        for x in W[i+1:]:
            n+=len(x[0])+1
            if re.search(r'[.?!,;:]["”]?$',x[0]): break
        end=re.search(r'[.?!]["”]?$',w[0]); com=re.search(r'[,;:]$',w[0])
        if nx is None or (end and (L>=22 or L+n>78 or nx[1]-w[2]>.6)) or (com and L>=34 and L+n>78) or (L+n>78 and L>=62) or L+len(nx[0])+1>80 or nx[1]-w[2]>1.2: cues.append([cur[0][1],cur[-1][2],' '.join(x[0] for x in cur)]); cur=[]
for a,b in zip(cues,cues[1:]): a[1]=min(max(a[1]+.4,a[0]+1.2,a[0]+len(a[2])/19),b[0]-.04)
cues[-1][1]+=.8
def two(s):
    if len(s)<=42: return s
    sp=[i for i,c in enumerate(s) if c==' ' and max(i,len(s)-i-1)<=44]; i=min(sp,key=lambda i:abs(i-len(s)/2)+(-8 if s[i-1] in ',.;:?!' else 0)+(6 if s[:i].split()[-1].lower() in('a','the','of','to','and','in','is') else 0)); return s[:i]+'\n'+s[i+1:]
f=lambda t:'%02d:%02d:%02d,%03d'%(t//3600,t//60%60,t%60,int(t%1*1000))
open('video1-1-captions.srt','w').write('\n'.join(f"{i+1}\n{f(a)} --> {f(b)}\n{two(s)}\n" for i,(a,b,s) in enumerate(cues)))
print(len(cues),'captions; longest line',max(len(l) for c in cues for l in two(c[2]).split('\n')),'fastest',sorted([(round(len(c[2])/(c[1]-c[0]),1),c[2]) for c in cues])[-3:]); assert all(a[1]<=b[0] and a[1]>a[0] for a,b in zip(cues,cues[1:]))
