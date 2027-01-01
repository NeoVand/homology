# uhd4.py OUT cols t:x:y … : pieces of the true 4K parts on the shelf at full size (x,y in 1920x1080), streamed, not stored
import sys,subprocess,os
O,C,*A=sys.argv[1:]; sys.argv=['x']; os.environ.update(FILMQ='film-v8.json',CLOUDST='cloud-v8-5.json'); src=open('cloud.py').read().split('\n'); k=next(i for i,l in enumerate(src) if l.startswith("if __name__")); exec('\n'.join(src[:k]))
D={}
for i,a in enumerate(A): t,x,y=map(float,a.split(':')); f=int(t*60); p=next(p for p in range(1,41) if 115012*(p-1)//40<=f<115012*p//40); D.setdefault(p,[]).append((i,t,x,y,(f-115012*(p-1)//40-.5)/60))
def one(p):
    F=f'v8/tmp-{p}.mp4'; get(f'full-{p}.mp4',F)
    for i,t,x,y,u in D[p]: X=min(max(int(2*x)-430,0),3840-860); Y=min(max(int(2*y)-300,0),2160-600); subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{max(0,u):.4f}','-i',F,'-frames:v','1','-vf',f"crop=860:600:{X}:{Y},drawtext=text='{t}':x=8:y=8:fontsize=26:fontcolor=yellow",f'ep08/look/w/u{i}.png'])
    os.remove(F)
with cf.ThreadPoolExecutor(2) as ex: list(ex.map(one,D))
subprocess.run(['montage',*[f'ep08/look/w/u{i}.png' for i in range(len(A))],'-tile',C+'x','-geometry','+3+3','-quality','90',f'ep08/look/w/{O}.jpg'])
