import json,subprocess,base64,sys,concurrent.futures as cf
H='https://api.elevenlabs.io'
S={'minus':["Take the whole line of numbers, and multiply all of them by minus one.","So why does doing that twice bring everything back?"],
'corner':["The corner of a cube is made of something that isn't there."],
'tablet':["This is somebody's homework, pressed into clay. And the answer is off by less than a millionth."],
'720':["All of these solids have one number in common. Look at a corner of the cube. Three right angles meet there, and a full turn would be four. So ninety degrees are missing."],
'seine':["This theorem spent three days at the bottom of a river. Take any solid without dents. At every corner, a piece of the full turn is missing. Add up all those pieces, and it's always exactly two full turns. René Descartes knew that, and he wrote it in a notebook, around 1630."],
'manhattan':["This is a circle. And so is this. And this one is a circle too. It only depends on how you measure. A bird flies straight. A taxi has to stay on the streets. And the king on a chessboard may step to any square that touches his own, even at a corner."],
'curvature':["Squeeze this ball as much as you like. There's one number that will never change. To see it, start with corners. Here are twelve of them, and at every one, sixty degrees are missing from a full turn. Twelve times sixty is seven hundred and twenty. That's two full turns."],
'pythagoras':["Why is a squared plus b squared always c squared? You don't have to count anything. Just watch the empty space."]}
def go(q):
    n,sd,L=q; b=dict(model_id='eleven_v4',seed=sd,settings=dict(stability=.6),inputs=[dict(voice_id='HPBT2yfTTBtJvT4T2JU2',text=x) for x in L]); o=f'new/{n}-{sd}'
    r=subprocess.run(['curl','-s','-m','100','-w','%{http_code}','-o',o+'.out','-X','POST',H+'/v1/text-to-dialogue/with-timestamps?output_format=mp3_44100_192','-H','content-type: application/json','-d',json.dumps(b)],capture_output=True,text=True).stdout
    if r!='200': return n,sd,r,open(o+'.out','rb').read(200)
    d=json.load(open(o+'.out')); open(o+'.mp3','wb').write(base64.b64decode(d.pop('audio_base64')))
    t=json.loads(subprocess.run(['curl','-s','-m','100','-X','POST',H+'/v1/speech-to-text','-F','model_id=scribe_v2','-F','timestamps_granularity=word','-F',f'file=@{o}.mp3'],capture_output=True,text=True).stdout); json.dump(t,open(o+'.stt.json','w'))
    a=json.loads(subprocess.run(['curl','-s','-m','100','-X','POST',H+'/v1/forced-alignment','-F',f'file=@{o}.mp3','--form-string','text='+' '.join(L)],capture_output=True,text=True).stdout); json.dump(a,open(o+'.fa.json','w'))
    W=t['words']; return n,sd,round(W[-1]['end'],1),t['text'],'loss',round(a.get('loss',9),3)
J=[(n,sd,L) for n,L in S.items() if n in sys.argv[2:] or len(sys.argv)<3 for sd in [int(x) for x in sys.argv[1].split(',')]]
with cf.ThreadPoolExecutor(3) as p:
    for r in p.map(go,J): print(*r,flush=True)
