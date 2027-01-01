# full2.py mid|full part/n : video 2, joins all scenes, exact to the frame, with soft dissolves -> parts/<mode>-k.mp4 ; full.py mid join : parts + film.wav
import subprocess,json,glob,sys,os,numpy as np
mode=sys.argv[1]; Q=json.load(open('film.json')); V=Q['v']; W,H=(1920,1080) if mode=='mid' else (3840,2160); FPS=60; END=Q['end']; NF=Q['nf']; FB=W*H*3//2; os.makedirs(V+'/parts',exist_ok=True)
S=[(n,round(a*FPS),round(b*FPS)) for n,a,b in json.load(open(Q['sc']))]
import re
def pcs(n,x): return sorted((f for f in glob.glob(f'{V}/vseg/{mode}-{n}-*.{x}') if re.fullmatch(r'\d\d+',os.path.basename(f)[len(f'{mode}-{n}-'):-len(x)-1])),key=lambda f:int(f.rsplit('-',1)[1].split('.')[0]))      # a scene may have more than a hundred pieces
MISS=set()
if sys.argv[2]!='join':        # the exact first and last picture of every scene, as it was filmed
    for i,(n,a,b) in enumerate(S):
        P=[json.load(open(f)) for f in pcs(n,'done')]; ok=P and all(x['e']==y['f'] for x,y in zip(P,P[1:])) and abs(P[0]['f']-a)<2 and abs(P[-1]['e']-b)<2
        if ok: S[i]=(n,P[0]['f'],P[-1]['e'])
        else: MISS.add(n)   # not all filmed yet: matters only for the parts in which this scene is
VF='scale=in_color_matrix=bt601:out_color_matrix=bt709:in_range=tv:out_range=tv,format=yuv420p'
def files(n): return pcs(n,'mkv')
if sys.argv[2]=='join':
    n=len(glob.glob(f'{V}/parts/{mode}-[0-9]*.mp4')); open(V+'/parts/l.txt','w').write(''.join(f"file '{mode}-{k+1}.mp4'\n" for k in range(n)))
    out=f"{Q['out']}-{mode}.mp4"; subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-i',V+'/parts/l.txt','-i',V+'/film.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','320k','-movflags','+faststart','-t',str(END),out],check=True); print(subprocess.run(['ffprobe','-v','error','-show_entries','stream=codec_name,nb_frames,duration:format=duration,size','-of','csv=p=0',out],capture_output=True,text=True).stdout); sys.exit()
k,n=map(int,sys.argv[2].split('/')); F0,F1=NF*(k-1)//n,NF*k//n
for a,b in zip(S,S[1:]): assert b[1]>=a[1],(a,b)
bad=[s[0] for s in S if s[1]<F1 and s[2]>F0 and (s[0] in MISS or not files(s[0]))]; assert not bad,bad
bg=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'bg-{mode}.png','-vf',f'scale={W}:{H}:out_color_matrix=bt709:out_range=tv,format=yuv420p','-f','rawvideo','-'],capture_output=True).stdout,np.uint8).astype(np.float32); assert len(bg)==FB
class Src:
    def __init__(s,n,a,f):      # reads scene n (first film frame a) from film frame f on
        L=files(n); off=f-a
        pc=Q.get('pc',{}).get(n,300) if mode=='full' else 300; j=off//pc; L=L[j:]; off-=pc*j
        t=f'{V}/parts/{mode}-{k}-{n}.txt'; open(t,'w').write(''.join(f"file '{os.path.abspath(x)}'\n" for x in L)); s.p=subprocess.Popen(['ffmpeg','-v','error','-f','concat','-safe','0','-i',t,'-vf',(f'trim=start_frame={off},setpts=PTS-STARTPTS,' if off else '')+VF,'-fps_mode','passthrough','-f','rawvideo','-'],stdout=subprocess.PIPE,bufsize=FB); s.n=n; s.f=f
    def get(s):
        d=s.p.stdout.read(FB); assert len(d)==FB,s.n; f=s.f; s.f+=1; q=f'{V}/patch/{s.n}-{f}.jpg'      # a single picture that was filmed again replaces the one in the piece; it goes the same way through the colours
        if mode=='full' and os.path.exists(q):
            r=subprocess.run(f'ffmpeg -v error -f image2pipe -c:v mjpeg -i {q} -c:v libx264 -preset superfast -crf 9 -pix_fmt yuv420p -f matroska - | ffmpeg -v error -i - -vf {VF} -f rawvideo -',shell=True,capture_output=True).stdout; assert len(r)==FB,(q,len(r)); print('patched',s.n,f,flush=True); return r
        return d
    def end(s): s.p.stdout.close(); s.p.kill(); s.p.wait()
x=np.linspace(0,1,4001); 
def ease(u): u=min(1,max(0,u)); return u*u*(3-2*u)
enc=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','yuv420p','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','medium' if mode=='mid' else 'fast','-crf','17' if mode=='mid' else '19','-x264-params','aq-mode=3','-g','120','-threads','2' if mode=='mid' else '4','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-color_range','tv',f'{V}/parts/{mode}-{k}.mp4'],stdin=subprocess.PIPE)
# two scenes never lie on top of each other: the old one sinks into the night, then the new one rises. Only where the same shape stays in its place do they blend.
SAME={tuple(x) for x in Q.get('same',[])}      # film.json: ["scene before","scene after"] ; the two show the same picture where they overlap
GLIDE={tuple(x) for x in Q.get('glide',[])}     # film.json: the second scene begins with exactly the picture with which the first one ends, and the camera runs on: no way through the night between them
def glide(i): return 0<i<len(S) and (S[i-1][0],S[i][0]) in GLIDE
def through(i): return i>0 and S[i-1][2]>S[i][1] and (S[i-1][0],S[i][0]) not in SAME
def lap(i): return max(1,S[i-1][2]-S[i][1])
def alpha(i,f):                 # how much of scene i is over what lies below it at frame f: it comes when the scene before has gone, or out of the empty night
    n,a,b=S[i]
    if i==0: return ease((f+1)/45)
    if glide(i): assert S[i-1][2]==a,(n,S[i-1][2],a); return 1
    if S[i-1][2]>a and (S[i-1][0],n) in SAME: return ease((f-a+1)/min(40,lap(i)))      # the same picture in both: they blend as long as they overlap
    return ease((f-a-lap(i)+1)/20) if through(i) else ease((f-a+1)/40)
def beta(i,f):                  # and how it goes: into the night, the last 0.6 s before the next one (or 0.8 s before a pause)
    n,a,b=S[i]
    if i+1==len(S): return ease((NF-f)/50)
    if glide(i+1): return 1
    if (n,S[i+1][0]) in SAME: assert lap(i+1)>=3; return 1
    return 1-ease((f-(S[i+1][1]-24)+1)/(24+lap(i+1))) if through(i+1) else ease((b-f)/48)
# the footnotes, laid over the finished picture (notes-<mode>/K.png, transparent, from notepng.mjs); 0.7 s to come, 0.6 s to go
import cv2
NT=[]
for i,q in enumerate(json.load(open(f'../film/v1/src/routes/{V}/notes.json'))):
    if q[0]*FPS>F1 or q[1]*FPS<F0: continue
    im=cv2.imread(f'{V}/notes-{mode}/{i}.png',-1).astype(np.float32); assert im.shape[:2]==(H,W); A=im[...,3]/255; ys,xs=np.where(A>0); y0,y1,x0,x1=ys.min()//2*2,(ys.max()+2)//2*2,xs.min()//2*2,(xs.max()+2)//2*2; A=A[y0:y1,x0:x1]; B,G,R=[im[y0:y1,x0:x1,c]/255 for c in range(3)]
    Y=.2126*R+.7152*G+.0722*B; cb,cr=(B-Y)/1.8556,(R-Y)/1.5748; ds=lambda z:z.reshape(z.shape[0]//2,2,z.shape[1]//2,2).mean((1,3)); a2=ds(A); NT.append((q[0],q[1],y0,y1,x0,x1,A,16+219*Y,a2,*[128+224*ds(c*A)/np.maximum(a2,1e-6) for c in (cb,cr)]))
def notes(d,f):
    t=(f+.5)/FPS
    for a,b,y0,y1,x0,x1,A,Y,a2,cb,cr in NT:
        o=ease((t-a)/.7)*(1-ease((t-b+.6)/.6))
        if o<=0: continue
        d=np.frombuffer(d,np.uint8).copy()
        def mix(p,v,m,n): p[...]=np.clip(p+(v-p)*(m*o)+n,0,255).astype(np.uint8)
        mix(d[:W*H].reshape(H,W)[y0:y1,x0:x1],Y,A,.5); c=W*H//4
        for j,v in ((0,cb),(1,cr)): mix(d[W*H+j*c:W*H+(j+1)*c].reshape(H//2,W//2)[y0//2:y1//2,x0//2:x1//2],v,a2,.5)
        d=d.tobytes()
    return d
live={}
for f in range(F0,F1):
    act=[i for i,s in enumerate(S) if s[1]<=f<s[2]]
    for i in list(live):
        if i not in act: live.pop(i).end()
    fr=[]
    for i in act:
        if i not in live: live[i]=Src(S[i][0],S[i][1],f)
        fr.append((live[i].get(),alpha(i,f)*beta(i,f)))
    if fr and fr[-1][1]>=1: enc.stdin.write(notes(fr[-1][0],f)); continue
    y=bg
    for d,o in fr: y=y+(np.frombuffer(d,np.uint8).astype(np.float32)-y)*o
    enc.stdin.write(notes(np.clip(y+.5,0,255).astype(np.uint8).tobytes(),f))
enc.stdin.close(); assert enc.wait()==0; print('part',k,F1-F0,'frames')
