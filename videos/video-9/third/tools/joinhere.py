# joinhere.py OUT : all pieces in the order of the film and the sound, strung together without touching them
import json,subprocess,os,sys; Q=json.load(open('film-v9c.json'))['pv']; SC=json.load(open('ep9c/sc.json')); L=[]
for n,a,b in SC:
    N=round(b*30)-round(a*30); pc=Q.get(n,150)
    for k in range(-(-N//pc)): L.append(f"file /tmp/claude-0/s/522685247607/scratchpad/series/v9c/pv/pv-{n}-{k:02d}.mkv\nduration {min(pc,N-k*pc)/30:.9f}\n")
open('v9c/tmpj/l.txt','w').write(''.join(L)); subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i','v9c/tmpj/l.txt','-i','v9c/film.m4a','-map','0:v','-map','1:a','-c','copy','-movflags','+faststart',sys.argv[1]],check=True)
print(sys.argv[1],os.path.getsize(sys.argv[1])>>20,'MiB',subprocess.run(['ffprobe','-v','error','-count_packets','-show_entries','stream=codec_type,nb_read_packets,duration,start_time','-of','csv',sys.argv[1]],capture_output=True,text=True).stdout)
