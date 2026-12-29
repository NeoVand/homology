import subprocess,numpy as np,cv2
def fr(f,k,n,w=3840,h=2160): 
    r=subprocess.run(['ffmpeg','-v','error','-ss',f'{(k-.5)/60:.5f}','-i',f,'-frames:v',str(n),'-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout; return np.frombuffer(r,np.uint8).reshape(-1,h,w,3)
F="video1-1-4k.mp4"
x=fr(F,17307,4); D=[np.abs(x[i+1].astype(int)-x[i]).max(2) for i in range(3)]; print([ (int(d.max()),round(float(d.mean()),3)) for d in D]); i=int(np.argmax([d.mean() for d in D])); ys,xs=np.where(D[i]>24); print(i,len(ys),(ys.min(),ys.max(),xs.min(),xs.max()) if len(ys) else 0)
c=lambda a:a[1300:1540,1420:1660]; A=np.hstack([c(x[i]),c(x[i+1]),np.clip(np.abs(c(x[i+1]).astype(int)-c(x[i]))*4,0,255).astype(np.uint8)])
y=fr(F,11519,4); D=[np.abs(y[j+1].astype(int)-y[j]).max(2) for j in range(3)]; print([ (int(d.max()),round(float(d.mean()),3)) for d in D]); j=int(np.argmax([d.mean() for d in D])); e=np.clip(np.abs(y[j+1].astype(int)-y[j])*12,0,255).astype(np.uint8); B=cv2.resize(np.hstack([y[j],y[j+1],e]),(2160,405),interpolation=cv2.INTER_AREA)
A=cv2.resize(A,(2160,720)); cv2.imwrite('ep11/look/w/sm.jpg',np.vstack([A,B]))
