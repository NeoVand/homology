import json,subprocess,re,difflib,numpy as np
SR=48000; J=json.load(open('talk.json')); y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','talk.wav','-f','f32le','-'],capture_output=True).stdout,'f4'); env=np.convolve(np.abs(y),np.ones(480)/480,'same')
# the edges of every turn: is anything loud right where it was cut?
T=J['turns']
for q in T:
    i=int(q['words'][0][1]*SR); j=int(q['words'][-1][2]*SR); pk=np.quantile(env[i:j],.95)
    for nm,k,s in(('start',i,-1),('end',j,1)):
        # first hard edge: a jump from signal to digital zero
        w=y[max(0,k-int(.35*SR)):k+int(.35*SR)]; z=np.flatnonzero(np.abs(w)<1e-7); 
        e=env[max(0,k-int(.3*SR)):k+int(.6*SR)]; d=20*np.log10(e/pk+1e-6); jump=np.max(np.abs(d[960:]-d[:-960])[np.maximum(d[960:],d[:-960])>-26]) if len(d)>960 else 0
        if jump>45: print('edge',q['scene'],nm,q['text'][:30],round(jump))
subprocess.run(['ffmpeg','-v','error','-y','-i','talk.wav','-ac','1','-b:a','128k','p/talk.mp3']); r=json.loads(subprocess.run(['curl','-s','-m','250','-X','POST','-F','model_id=scribe_v2','-F','language_code=en','-F','diarize=true','-F','num_speakers=2','-F','tag_audio_events=true','-F','file=@p/talk.mp3','https://api.elevenlabs.io/v1/speech-to-text'],capture_output=True).stdout); json.dump(r,open('p/talk.stt.json','w'))
tok=lambda s:re.findall(r"[a-z0-9]+(?:'[a-z]+)?",s.lower().replace('’',"'")); a=[(t,q['who'],x[1]) for q in T for x in q['words'] for t in [x[0]]]; b=[(t,w['speaker_id'],w['start']) for w in r['words'] if w['type']=='word' for t in tok(w['text'])]
print('sounds',[w['text'] for w in r['words'] if w['type']=='audio_event']); C={}; 
for g,i,j,k,l in difflib.SequenceMatcher(None,[x[0] for x in a],[x[0] for x in b],autojunk=False).get_opcodes():
    if g!='equal': print(' '.join(x[0] for x in a[i:j]),'->',' '.join(x[0] for x in b[k:l]),end=' | '); continue
    for m in range(j-i): C[(a[i+m][1],b[k+m][1])]=C.get((a[i+m][1],b[k+m][1]),0)+1; 
    late=[(a[i+m][0],round(b[k+m][2]-a[i+m][2],2)) for m in range(j-i) if abs(b[k+m][2]-a[i+m][2])>.25]
    if late: print('\ntime off',late[:5])
print('\nspeakers',C)
