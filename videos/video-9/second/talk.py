# python talk.py [scene ...] : the conversation, every scene performed in one go, then checked word for word
import json,subprocess,sys,re,base64,concurrent.futures as cf; sys.path.insert(0,'ep9b'); from talk_text import T,SECTION_PAUSE
V={'M':'HPBT2yfTTBtJvT4T2JU2','A':json.load(open('cast.json'))['A']}; H='https://api.elevenlabs.io'; SEED=int(json.load(open('cast.json')).get('seed',21)); ST=json.load(open('cast.json')).get('stability',.6)
W=lambda s:re.findall(r"[a-z0-9']+",s.lower().replace('’',"'").replace('é','e'))
def go(q):
    n,L=q; b=dict(model_id='eleven_v4',seed=SEED,settings=dict(stability=ST),inputs=[dict(voice_id=V[t[0]],text=t[1]) for t in L]); o=f'v9b/talk/{n.lstrip("+")}'
    for _ in range(3):
        r=subprocess.run(['curl','-s','-m','280','-w','%{http_code}','-o',o+'.out','-X','POST',H+'/v1/text-to-dialogue/with-timestamps?output_format=mp3_44100_192','-H','content-type: application/json','-d',json.dumps(b)],capture_output=True,text=True).stdout
        if r=='200': break
    else: return n,'FAILED',r,open(o+'.out','rb').read(300)
    d=json.load(open(o+'.out')); open(o+'.mp3','wb').write(base64.b64decode(d.pop('audio_base64'))); json.dump(d,open(o+'.json','w'))
    t=json.loads(subprocess.run(['curl','-s','-m','200','-X','POST',H+'/v1/speech-to-text','-F','model_id=scribe_v2','-F','diarize=true','-F','tag_audio_events=true','-F',f'file=@{o}.mp3'],capture_output=True,text=True).stdout); json.dump(t,open(o+'.stt.json','w'))
    import difflib; a,c=W(' '.join(x[1] for x in L)),W(re.sub(r'\[[^\]]*\]|\([^)]*\)',' ',t['text'])); D=[(' '.join(a[i:j]),' '.join(c[k:l])) for g,i,j,k,l in difflib.SequenceMatcher(None,a,c,autojunk=False).get_opcodes() if g!='equal']
    s=d['voice_segments']; return n,round(s[-1]['end_time_seconds'],1),'s',len(a),'words',f"{len(a)/s[-1]['end_time_seconds']*60:.0f} wpm",'diff',D,'sounds',re.findall(r'\[[^\]]*\]|\([^)]*\)',t['text']),'segments',len(s),'of',len(L)
if __name__=='__main__':
    P=[q for q in T if not sys.argv[1:] or q[0] in sys.argv[1:]]
    with cf.ThreadPoolExecutor(4) as p:
        for r in p.map(go,P): print(*r,flush=True)
