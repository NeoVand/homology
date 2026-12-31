import subprocess,numpy as np,sys
f=int(sys.argv[1]); o=89646*33//40; r=subprocess.run(['ffmpeg','-v','error','-ss',f'{(f-o-3.5)/60:.5f}','-i',sys.argv[2],'-frames:v','7','-fps_mode','passthrough','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout; x=np.frombuffer(r,np.uint8).reshape(-1,1080,1920).astype(float)
for i in range(6): d=x[i+1]-x[i]; b=np.abs(d.reshape(27,40,48,40).mean((1,3))); print(f-3+i,'->',f-2+i,'mean abs',round(np.abs(d).mean(),3),'signed',round(d.mean(),3),'largest block shift',round(b.max(),2))
