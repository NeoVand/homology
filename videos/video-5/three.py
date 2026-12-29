# three.py name scene:time … : three neighbouring frames around a moment of a finished clip and what changed between them → look/w/name.jpg
import subprocess,sys
P=[]
for i,a in enumerate(sys.argv[2:]):
    n,t=a.split(':'); t=float(t)
    for j in (-1,0,1):
        f=f'look/w/th{i}_{j+1}.png'; subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{max(0,t+j/60):.4f}','-i',f'v5/dr/{n}.mp4','-frames:v','1','-vf','scale=960:-1',f],check=True); P.append(f)
    d=f'look/w/th{i}_3.png'; subprocess.run(['ffmpeg','-v','error','-y','-i',P[-3],'-i',P[-1],'-filter_complex','blend=all_mode=difference,eq=brightness=0.05:contrast=3',d],check=True); P.append(d)
k=len(P); subprocess.run(['ffmpeg','-v','error','-y',*sum([['-i',p] for p in P],[]),'-filter_complex',''.join(f'[{i}]' for i in range(k))+f"xstack=inputs={k}:layout={'|'.join(f'{(i%4)*960}_{(i//4)*540}' for i in range(k))}",'-q:v','3',f'look/w/{sys.argv[1]}.jpg'],check=True)
