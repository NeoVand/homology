# seq.py OUT scene t n x y w h scale : n filmed pictures in a row around t, cut out, enlarged
import sys,json,subprocess,numpy as np; from PIL import Image; O,n,t,N,x,y,w,h,z=sys.argv[1],sys.argv[2],float(sys.argv[3]),int(sys.argv[4]),*map(int,sys.argv[5:9]),float(sys.argv[9])
SC=json.load(open('ep9c/sc.json')); pc=json.load(open('film-v9c.json'))['pv'].get(n,150); a=next(p for m,p,_ in SC if m==n); f=round((t-a)*30)-N//2; F=[]
for i in range(f,f+N):
    r=subprocess.run(['ffmpeg','-v','error','-i',f'v9c/pv/pv-{n}-{i//pc:02d}.mkv','-vf',f"select='eq(n\\,{i%pc})',crop={w}:{h}:{x}:{y}",'-vsync','0','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout; F.append(Image.fromarray(np.frombuffer(r,'u1')[:w*h*3].reshape(h,w,3)).resize((int(w*z),int(h*z))))
c=min(N,4) if w*z>380 else N; W,H=F[0].size; S=Image.new('RGB',(c*(W+4),-(-N//c)*(H+4)))
for i,g in enumerate(F): S.paste(g,((i%c)*(W+4),i//c*(H+4)))
S.save(f'ep9c/look/{O}.jpg',quality=90); print(S.size)
