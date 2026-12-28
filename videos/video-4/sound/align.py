# align.py [scene ...] : the exact time of every written word, numbers too (forced alignment), checked against the independent transcription
import json,subprocess,sys,re,concurrent.futures as cf,difflib,statistics as st; sys.path.insert(0,'../ep04'); from talk_text import T
tok=lambda s:re.findall(r"[a-z0-9]+(?:'[a-z]+)?",s.lower().replace('’',"'").replace('é','e'))
def go(q):
    n,L=q; X=' '.join(x[1] for x in L)
    for _ in range(3):
        r=json.loads(subprocess.run(['curl','-s','-m','200','-X','POST','https://api.elevenlabs.io/v1/forced-alignment','-F',f'file=@talk/{n}.mp3','--form-string','text='+X],capture_output=True,text=True).stdout)
        if 'words' in r: break
    else: return n,'FAILED',str(r)[:200]
    json.dump(r,open(f'talk/{n}.fa.json','w')); a=[(t,w['start'],w['end']) for w in r['words'] for t in tok(w['text'])]; assert [x[0] for x in a]==tok(X),(n,'words differ')
    b=[(t,w['start'],w['end']) for w in json.load(open(f'talk/{n}.stt.json'))['words'] if w['type']=='word' for t in tok(w['text'])]; D=[(a[i+m][0],round(a[i+m][1]-b[k+m][1],2)) for i,k,c in difflib.SequenceMatcher(None,[x[0] for x in a],[x[0] for x in b],autojunk=False).get_matching_blocks() for m in range(c)]
    back=[a[i][0] for i in range(1,len(a)) if a[i][1]<a[i-1][1]-.001]; long=[(x[0],round(x[2]-x[1],2)) for x in a if x[2]-x[1]>1.1]
    return n,len(a),'words, loss',round(r.get('loss',0),3),'median off',round(st.median(abs(d) for _,d in D),3),'far off',[d for d in D if abs(d[1])>.18][:6],'backwards',back,'long',long
if __name__=='__main__':
    P=[q for q in T if not sys.argv[1:] or q[0] in sys.argv[1:]]
    with cf.ThreadPoolExecutor(5) as p:
        for r in p.map(go,P): print(*r,flush=True)
