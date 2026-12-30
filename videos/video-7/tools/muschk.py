import numpy as np,subprocess,sys
for f in sys.argv[1:]:
    y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','22050','-f','f32le','-'],capture_output=True).stdout,'f4'); n=2048; h=512; w=np.hanning(n); X=np.abs(np.lib.stride_tricks.sliding_window_view(y,n)[::h]*w); X=np.abs(np.fft.rfft(X if False else np.lib.stride_tricks.sliding_window_view(y,n)[::h]*w,axis=1)); fr=np.fft.rfftfreq(n,1/22050)
    P=X**2; c=(P*fr).sum(1)/P.sum(1).clip(1e-9); hi=P[:,fr>1500].sum(1)/P.sum(1).clip(1e-9); lo=P[:,fr<70].sum(1)/P.sum(1).clip(1e-9); fl=np.maximum(np.diff(np.log1p(50*X),axis=0),0).sum(1); k=43*20; on=[]
    for i in range(0,len(fl)-k,k): z=fl[i:i+k]; m=np.median(z); pk=((z[1:-1]>z[:-2])&(z[1:-1]>z[2:])&(z[1:-1]>m+2.2*np.median(np.abs(z-m)))).sum(); on.append(pk/20)
    print(f, 'centroid',int(np.median(c)),'above 1.5k %.3f'%hi.mean(),'below 70 %.2f'%lo.mean(),'onsets/s',' '.join('%.1f'%o for o in on))
