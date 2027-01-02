# small.py a|k|c|join OUT : the file to send (under 400 MiB): before the town, the town, after it, each encoded for itself, then strung together with the sound
import json,subprocess,os,sys; Q=json.load(open('film-v9c.json'))['pv']; SC=json.load(open('ep9c/sc.json')); i=[n for n,_,_ in SC].index('konig'); P={'a':SC[:i],'k':SC[i:i+1],'c':SC[i+1:]}; D='/tmp/claude-0/s/522685247607/scratchpad/series/v9c/'
if sys.argv[1]=='join':
    open(D+'tmpj/s.txt','w').write(''.join(f'file {D}tmpj/s-{x}.mp4\n' for x in 'akc')); subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',D+'tmpj/s.txt','-i',D+'film.m4a','-map','0:v','-map','1:a','-c','copy','-movflags','+faststart',sys.argv[2]],check=True); print(os.path.getsize(sys.argv[2])>>20,'MiB',subprocess.run(['ffprobe','-v','error','-count_packets','-show_entries','stream=codec_type,nb_read_packets,duration,start_time','-of','csv',sys.argv[2]],capture_output=True,text=True).stdout)
else:
    x=sys.argv[1]; L=[]
    for n,a,b in P[x]:
        N=round(b*30)-round(a*30); pc=Q.get(n,150)
        for k in range(-(-N//pc)): L.append(f"file {D}pv/pv-{n}-{k:02d}.mkv\nduration {min(pc,N-k*pc)/30:.9f}\n")
    open(D+f'tmpj/s-{x}.txt','w').write(''.join(L)); subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',D+f'tmpj/s-{x}.txt','-an','-c:v','libx264','-preset','medium','-crf','22' if x=='k' else '20.5','-x264-params','aq-mode=3','-g','60','-r','30','-pix_fmt','yuv420p','-video_track_timescale','15360','-movflags','+faststart',D+f'tmpj/s-{x}.mp4'],check=True); print(x,'ready',os.path.getsize(D+f'tmpj/s-{x}.mp4')>>20,'MiB',flush=True)
