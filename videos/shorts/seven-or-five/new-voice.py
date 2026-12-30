import json,subprocess,base64,sys,concurrent.futures as cf
H='https://api.elevenlabs.io'
def go(q):
    n,seed,L=q; b=dict(model_id='eleven_v4',seed=seed,settings=dict(stability=.6),inputs=[dict(voice_id='HPBT2yfTTBtJvT4T2JU2',text=x) for x in L]); o=f'voice/{n}'
    r=subprocess.run(['curl','-s','-m','100','-w','%{http_code}','-o',o+'.out','-X','POST',H+'/v1/text-to-dialogue/with-timestamps?output_format=mp3_44100_192','-H','content-type: application/json','-d',json.dumps(b)],capture_output=True,text=True).stdout
    if r!='200': return n,r,open(o+'.out','rb').read(300)
    d=json.load(open(o+'.out')); open(o+'.mp3','wb').write(base64.b64decode(d.pop('audio_base64')))
    t=json.loads(subprocess.run(['curl','-s','-m','100','-X','POST',H+'/v1/speech-to-text','-F','model_id=scribe_v2','-F','timestamps_granularity=word','-F',f'file=@{o}.mp3'],capture_output=True,text=True).stdout); json.dump(t,open(o+'.stt.json','w'))
    return n,t.get('text'),[(w['text'],w['start'],w['end']) for w in t.get('words',[]) if w['type']=='word']
X="These two lines look exactly the same. But this one is five blocks long, and that one is seven. "
Y="A taxi and a bird. "
J=[('h1',21,[X+"How can that be?"]),('h2',22,[X+"How can that be?"]),('h3',23,[X+"So what's going on here?"]),('h4',24,[X+"How can that be?"])]
with cf.ThreadPoolExecutor(2) as p:
    for r in p.map(go,J): print(*r)
