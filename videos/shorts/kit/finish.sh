# bash kit/finish.sh ID NAME : joins the pieces, sound, words → upload/NAME.mp4 ; and checks for jumps
cd $W; python3 - $1 $2 <<'P'
import json,subprocess,sys,glob,re,numpy as np
import os
ID,NAME=sys.argv[1:]; D=f'k/{ID}'; E=json.load(open(D+'/meta.json'))['end']; N=round(E*60); R={}
for f in glob.glob(D+'/seg/*.mkv'): a,b=map(int,re.findall(r'(\d+)-(\d+)',f)[-1]); R[a]=(b,f)
x=0; L=[]
while x<N: assert x in R,('missing from',x); b,f=R[x]; L.append(f); x=b
open(D+'/l.txt','w').write(''.join(f"file '{f[len(D)+1:]}'\n" for f in L)); sh=lambda c:subprocess.run(c,shell=True,check=True); sh(f'ffmpeg -v error -y -f concat -safe 0 -i {D}/l.txt -c copy {D}/all.mkv')
Q=json.load(open(D+'/caps.json')); I=''.join(f' -loop 1 -framerate 60 -t {b-a+.02:.3f} -i {D}/cap/{i:02d}.png' for i,(a,b) in enumerate(Q['t'])); f='';last='0:v'
for i,(a,b) in enumerate(Q['t']): f+=f"[{i+2}:v]format=rgba,fade=in:st=0:d=0.12:alpha=1,fade=out:st={b-a-.1:.3f}:d=0.1:alpha=1,setpts=PTS+{a:.3f}/TB[c{i}];[{last}][c{i}]overlay=x=0:y=1370:eof_action=pass:format=yuv420[v{i}];"; last=f'v{i}'
open(D+'/f.txt','w').write(f.rstrip(';')); X=f'-c:v libx264 -preset medium -crf {os.environ.get("CRF","15")} -pix_fmt yuv420p -x264-params aq-mode=3 -g 60 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -c:a aac -b:a 320k -movflags +faststart'
P=subprocess.Popen(f'ffmpeg -v error -y -i {D}/all.mkv -i {D}/mix.wav{I} -filter_complex_script {D}/f.txt {X} -map "[{last}]" -map 1:a -t {E} upload/{NAME}.mp4',shell=True)
p=subprocess.run(['ffmpeg','-v','error','-i',D+'/all.mkv','-vf','scale=108:192:flags=area,format=gray','-f','rawvideo','-'],capture_output=True).stdout; F=np.frombuffer(p,np.uint8).reshape(-1,192,108).astype(float); d=np.abs(np.diff(F,axis=0)); B=d.reshape(len(d),24,8,12,9).mean((2,4)).max((1,2)); med=np.array([np.median(B[max(0,i-6):i+7]) for i in range(len(B))]); k=np.argsort(-(B-med))[:10]; print(len(F),'pictures of',N,'· jumps (s, change, around)',sorted((float(round((i+1)/60,2)),float(round(B[i],1)),float(round(med[i],1))) for i in k)); print('last against first',np.abs(F[-1]-F[0]).max(),end=' ')
run=0
for i,x in enumerate(list(d.max((1,2))<1.01)+[False]):
    if x: run+=1
    else:
        if run>110: print('still',round((i-run)/60,1),'to',round(i/60,1),end=' ')
        run=0
print(); assert P.wait()==0; sh(f'ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames:format=duration,size -of csv=p=0 upload/{NAME}.mp4')
P
