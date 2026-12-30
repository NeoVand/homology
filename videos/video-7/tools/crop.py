# crop.py OUT t:cx:cy:w … : enlarged pieces out of the finished 1080p film
import sys,subprocess
O,*A=sys.argv[1:]; L=[]
for i,a in enumerate(A):
    t,x,y,w=map(float,a.split(':')); h=w*9/16; X=min(max(0,x-w/2),1920-w); Y=min(max(0,y-h/2),1080-h); f=f'ep07/look/w/cr{i}.png'; subprocess.run(['ffmpeg','-v','error','-y','-ss',str(t),'-i','video7-mid.mp4','-frames:v','1','-vf',f"crop={w:.0f}:{h:.0f}:{X:.0f}:{Y:.0f},scale=640:360:flags=lanczos,drawtext=text='{t}':x=6:y=6:fontsize=20:fontcolor=yellow",f]); L.append(f)
subprocess.run(['montage',*L,'-tile','4x','-geometry','+3+3','-quality','90',f'ep07/look/w/{O}.jpg'])
