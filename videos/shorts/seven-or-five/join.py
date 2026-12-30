# joins the filmed pieces, lays the sound under them, and makes the second version with the words
import json,subprocess,sys
sh=lambda c:subprocess.run(c,shell=True,check=True); Q=json.load(open('s1/caps.json')); END=json.load(open('s1/plan.json'))['end']
open('s1/l.txt','w').write(''.join(f"file 'seg/p{k:02d}.mkv'\n" for k in range(30)))
sh('ffmpeg -v error -y -f concat -safe 0 -i s1/l.txt -c copy s1/all.mkv')
X='-c:v libx264 -preset medium -crf 15 -pix_fmt yuv420p -x264-params aq-mode=3 -g 60 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -c:a aac -b:a 320k -movflags +faststart'
A=f'ffmpeg -v error -y -i s1/all.mkv -i s1/mix.wav {X} -map 0:v -map 1:a -t {END} s1/short-5-1-seven-or-five.mp4'
# all words as one clear picture track
n=len(Q['t']); I=''.join(f' -loop 1 -framerate 60 -t {b-a+.02:.3f} -i s1/cap/{i:02d}.png' for i,(a,b) in enumerate(Q['t'])); f='';last='0:v'
for i,(a,b) in enumerate(Q['t']):
    d=b-a; f+=f"[{i+2}:v]format=rgba,fade=in:st=0:d=0.12:alpha=1,fade=out:st={d-.1:.3f}:d=0.1:alpha=1,setpts=PTS+{a:.3f}/TB[c{i}];[{last}][c{i}]overlay=x=0:y=1370:eof_action=pass:format=yuv420[v{i}];"; last=f'v{i}'
open('s1/f.txt','w').write(f.rstrip(';'))
B=f'ffmpeg -v error -y -i s1/all.mkv -i s1/mix.wav{I} -filter_complex_script s1/f.txt {X} -map "[{last}]" -map 1:a -t {END} s1/short-5-1-seven-or-five-words.mp4'
P=[subprocess.Popen(c,shell=True) for c in (A,B)]; assert not any(p.wait() for p in P)
for v in ('','-words'): sh(f'ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,r_frame_rate:format=duration,size -of csv=p=0 s1/short-5-1-seven-or-five{v}.mp4')
