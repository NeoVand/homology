import sys,subprocess
# film out w h scale t:x:y … (4K coordinates of the middle)
F,o,w,h,k,*A=sys.argv[1:]; w,h,k=int(w),int(h),float(k); R=[]
for i,a in enumerate(A):
    t,x,y=a.split(':'); x=min(max(int(x)-w//2,0),3840-w); y=min(max(int(y)-h//2,0),2160-h); p=f'ep11/look/crop{i}.png'; subprocess.run(['ffmpeg','-v','error','-y','-ss',t,'-i',F,'-frames:v','1','-vf',f'crop={w}:{h}:{x}:{y},scale=iw*{k}:-1:flags=neighbor',p]); R.append(p)
subprocess.run(['montage',*R,'-tile','3x','-geometry','+3+3','ep11/look/w/'+o+'.jpg'])
