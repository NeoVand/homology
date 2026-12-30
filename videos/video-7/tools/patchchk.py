# patchchk.py : every re-filmed picture against the pictures before and after it in the film: same colours, same place?
import subprocess,glob,re,numpy as np
VF='scale=in_color_matrix=bt601:out_color_matrix=bt709:in_range=tv:out_range=tv,format=yuv420p,scale=960:540:flags=area'
def fr(f):
    k=next(k for k in range(1,41) if 70470*(k-1)//40<=f<70470*k//40); o=70470*(k-1)//40
    r=subprocess.run(['ffmpeg','-v','error','-ss',f'{max(0,(f-o-.5)/60):.5f}','-i',f'v7/cl/mid-{k}.mp4','-frames:v','1','-vf','scale=960:540:flags=area,format=yuv420p','-f','rawvideo','-'],capture_output=True).stdout; return np.frombuffer(r,np.uint8).astype(int)
for q in sorted(glob.glob('v7/patch/*.jpg')):
    f=int(re.search(r'-(\d+)\.jpg',q)[1]); x=np.frombuffer(subprocess.run(f'ffmpeg -v error -f image2pipe -c:v mjpeg -i {q} -c:v libx264 -preset superfast -crf 9 -pix_fmt yuv420p -f matroska - | ffmpeg -v error -i - -vf {VF} -f rawvideo -',shell=True,capture_output=True).stdout,np.uint8).astype(int)
    a,m,c=fr(f-1),fr(f),fr(f+1); n=960*540; d=lambda p,q,s:(round(float(abs(p[s]-q[s]).mean()),2),int(abs(p[s]-q[s]).max())); Y,C=slice(0,n),slice(n,None); print(q[9:],'to before Y',d(x,a,Y),'C',d(x,a,C),'| after Y',d(x,c,Y),'| the wrong one Y',d(m,a,Y),'| before to after',d(a,c,Y))
