# small.py : a light 1080p copy of the finished film for watching in the app (below 400 MB), made in the cloud part by part → OUT-1080p-small.mp4
import sys; src=open('cloud.py').read(); sys.argv=['cloud.py','none']; exec(src[:src.index("\nif __name__")])
CRF=os.environ.get('CRF','20.5'); K=range(1,N+1)
J=[{'name':f'small-{k}','cmd':f'''mkdir -p series; ffmpeg -v error -y -i $RUN/mid-{k}.mp4 -an -c:v libx264 -preset medium -crf {CRF} -maxrate 6M -bufsize 12M -x264-params aq-mode=3 -g 120 -pix_fmt yuv420p -video_track_timescale 15360 series/small-{k}.mp4''','out':[f'series/small-{k}.mp4']} for k in K]
start('small',J); wait([j['name'] for j in J]); os.makedirs(EP+'/sm',exist_ok=True)
for k in K: get(f'small-{k}.mp4',f'{EP}/sm/{k}.mp4')
print('ALL')
