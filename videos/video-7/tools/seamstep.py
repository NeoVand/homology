# how much changes from picture to picture around each change of scene (60 a second, from the full drafts)
import subprocess,numpy as np
from concurrent.futures import ThreadPoolExecutor
P=['names first','first shape','shape number','number door','door boundary','boundary short','short kernel','kernel image','image modulo','aloud wordsback','promise cross']
def fr(n,last):
    b=subprocess.run(['ffmpeg','-v','error',*(['-sseof','-0.4'] if last else ['-t','0.4']),'-i',f'v7/dr/{n}.mp4','-vf','scale=480:270','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout; return np.frombuffer(b,np.uint8).reshape(-1,270,480).astype('f4')
def one(p):
    a,b=p.split(); x,y=fr(a,1)[-14:],fr(b,0)[:14]; z=np.concatenate([x,y]); return p,len(x),np.abs(np.diff(z,axis=0)).mean((1,2)).round(1)
with ThreadPoolExecutor(3) as e:
    for r in e.map(one,P): print(*r[:2],list(map(float,r[2])))
