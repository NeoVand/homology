# full.py name time time time time : four pictures of the finished clips in a 2×2 sheet, 1280 wide each → look/w/name.jpg
import json,subprocess,sys
SC=json.load(open('ep04/scenes.json')); P=[]; R=[]
for i,a in enumerate(sys.argv[2:]):
    t=float(a); n,s=[(n,s) for n,s,e in SC if s<=t<e][-1]; f=f'look/w/{sys.argv[1]}-{i}.png'; R.append(subprocess.Popen(['ffmpeg','-v','error','-y','-ss',str(t-s),'-i',f'v4/dr/{n}.mp4','-frames:v','1','-vf','scale=1280:720:flags=lanczos',f])); P.append(f)
[r.wait() for r in R]; k=len(P); subprocess.run(['ffmpeg','-v','error','-y',*sum([['-i',p] for p in P],[]),'-filter_complex',''.join(f'[{i}]' for i in range(k))+f"xstack=inputs={k}:layout={'|'.join(f'{(i%2)*1284}_{(i//2)*724}' for i in range(k))}:fill=white",'-q:v','2',f'look/w/{sys.argv[1]}.jpg'],check=True)
