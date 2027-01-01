# python3 kit/head.py : the flight, cut from the master: the pieces h2, h3 (upright windows of the 4K film) played on the clock of the short → k/head/seg/
import json,subprocess,numpy as np,bisect,os
D='k/head/'; W,H=1080,1920; n=W*H*3//2; P=json.load(open('film/v1/src/routes/v8s_head/plan.json')); E=P['end']; N=round(E*60)
SRC=[('h2.mp4',584.5,42),('h3.mp4',626.5,40),('h4.mp4',609.5,5.5)]
q=[p for p in P['parts'] if 'film' in p]; a,b,c=q
# short time -> film time for each scene: hook (the head), flat space, five cubes, three cubes
S=[(0,a['at'][0]-.4,[(0,650.9),(a['at'][0]-.4,656.9)]),
   (a['at'][0]-.4,b['at'][0]-.4,[(a['at'][0]-.4,a['film'][0]-.4),(a['at'][0],a['film'][0]),(a['at'][1],a['film'][1]),(b['at'][0]-.4,a['film'][1]+.45)]),
   (b['at'][0]-.4,c['at'][0]-.4,[(b['at'][0]-.4,b['film'][0]-.4),(b['at'][0],b['film'][0]),(b['at'][1],b['film'][1]),(c['at'][0]-.4,b['film'][1]+.45)]),
   (c['at'][0]-.4,E,[(c['at'][0]-.4,c['film'][0]-.4),(c['at'][0],c['film'][0]),(c['at'][1],c['film'][1]),(E,c['film'][1]+(E-c['at'][1])*.5)])]
print([[tuple(round(v,2) for v in k) for k in s[2]] for s in S])
def at(t):
    for s in S:
        if s[0]<=t<s[1] or s is S[-1]: x,y=zip(*s[2]); return float(np.interp(t,x,y)),min(1,(t-s[0])/.25 if s[0] else 1,(s[1]-t)/(.25 if s is not S[-1] else .5))
want=[at(i/60) for i in range(N)]; night=np.zeros(n,np.uint8); 
bg=subprocess.run(['ffmpeg','-v','error','-f','lavfi','-i',f'color=0x0a1024:s={W}x{H}','-frames:v','1','-pix_fmt','yuv420p','-f','rawvideo','-'],capture_output=True).stdout; night=np.frombuffer(bg,np.uint8).astype(np.float32)
import glob; [os.remove(f) for f in glob.glob(D+'seg/*')]; os.makedirs(D+'seg',exist_ok=True)
out=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','yuv420p','-s',f'{W}x{H}','-r','60','-i','-','-c:v','libx264','-preset','veryfast','-crf','8','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-color_range','tv',D+f'seg/00000-{N:05d}.mkv'],stdin=subprocess.PIPE)
cur=None; ix=-1; fr=None
for f,k in want:
    j=2 if 609.55<f<614.9 else 0 if f<626.45 else 1; name,t0,_=SRC[j]; g=max(0,round((f-t0)*60))
    if cur is None or cur[0]!=j or g<ix or g>ix+90:
        if cur: cur[1].kill()
        cur=(j,subprocess.Popen(['ffmpeg','-v','error','-ss',f'{max(0,g/60-.004):.4f}','-i',D+name,'-f','rawvideo','-pix_fmt','yuv420p','-'],stdout=subprocess.PIPE)); ix=g-1
    while ix<g:
        r=cur[1].stdout.read(n)
        if len(r)<n: break
        fr=r; ix+=1
    k=max(0,k); k=k*k*(3-2*k)
    out.stdin.write(fr if k>.999 else (np.frombuffer(fr,np.uint8)*k+night*(1-k)).round().astype(np.uint8).tobytes())
cur[1].kill(); out.stdin.close(); out.wait(); print(N)
