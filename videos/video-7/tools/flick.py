# flick.py clip t0 t1 : does anything glitter while the camera moves? the second difference in time (motion is smooth, glitter is not), per second, for a grid of 6 x 4 fields
import sys,subprocess,numpy as np
f,a,b=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]); y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-t',str(b-a),'-i',f,'-vf','scale=960:540:flags=area','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout,np.uint8).reshape(-1,540,960).astype('f4')
d=np.abs(y[2:]-2*y[1:-1]+y[:-2]); n=len(d)//30
for i in range(n): g=d[30*i:30*i+30].mean(0).reshape(4,135,6,160).mean((1,3)); print(f'{a+i/2:5.1f}',' | '.join(' '.join(f'{v:4.2f}' for v in r) for r in g))
