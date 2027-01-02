# getmid.py k … : the joined parts in 1080p from the shelf -> v9b/mid ; and a sheet with one picture per second for each
import os,sys,subprocess; K=sys.argv[1:]; os.environ['FILMQ']='film-v9b.json'; os.environ['CLOUDST']='cloud-v9b.json'
src=open('cloud.py').read().split('\n'); i=next(j for j,l in enumerate(src) if '__main__' in l); exec('\n'.join(src[:i]))
for k in K:
    o=f'v9b/mid/mid-{k}.mp4'
    if not os.path.exists(o): get(f'mid-{k}.mp4',o)
    t0=NF*(int(k)-1)//N/60
    subprocess.run(['ffmpeg','-v','error','-y','-i',o,'-vf',f"fps=1,scale=480:-1,drawtext=text='%{{pts\\:flt\\:{t0:.2f}}}':x=6:y=6:fontsize=20:fontcolor=white:box=1:boxcolor=black@0.5,tile=8x7:padding=3:margin=3",'-frames:v','1','-q:v','3',f'v9b/mid/s-{k}.jpg'],check=True)
