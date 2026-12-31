# the watch: without chain and lid, whole rim, with numerals (EB Garamond)
import numpy as np,cv2,sys
from PIL import Image,ImageDraw,ImageFont
D='/tmp/claude-0/s/522685247607/scratchpad/'; im=np.array(Image.open(D+'series/ep07/watch_old.webp').convert('RGBA')).astype(float); H,W=im.shape[:2]; k=W/1024; CX,CY=.4973*W,.4780*H
o=im.copy(); yy,xx=np.mgrid[0:H,0:W]; x=xx-CX; y=yy-CY; r=np.hypot(x,y)/k
fl=cv2.warpAffine(im,np.float32([[-1,0,2*CX],[0,1,0]]),(W,H),flags=cv2.INTER_CUBIC); m=((x<0)&(r>291)&(y<0))[...,None]; o=np.where(m,fl,o)          # the bow: right half mirrored
rot=cv2.warpAffine(im,cv2.getRotationMatrix2D((CX,CY),90,1),(W,H),flags=cv2.INTER_CUBIC)   # the left rim turned to the bottom
a=np.degrees(np.arctan2(x,y)); f=np.clip((44-np.abs(a))/6,0,1)*np.clip((r-222)/8,0,1)*(y>0); f=f[...,None]; o=o*(1-f)+rot*f
o[...,3]=np.where((y>-40*k)&(r>289.5),np.clip((291-r)*1.0,0,1)*o[...,3],o[...,3]); o[...,3]=np.where((y>0)&(r>291),0,o[...,3])
I=Image.fromarray(np.clip(o,0,255).astype('uint8')); S=3; L=Image.new('RGBA',(W*S,H*S),(0,0,0,0)); d=ImageDraw.Draw(L); ft=ImageFont.truetype(sys.argv[1],int(50*k*S))
try: ft.set_variation_by_axes([500])
except Exception: pass
for n in range(1,13): t=np.radians(30*n); d.text(((CX+158*k*np.sin(t))*S,(CY-158*k*np.cos(t))*S),str(n),font=ft,fill=(245,205,120,255),anchor='mm')
I.alpha_composite(L.resize((W,H),Image.LANCZOS)); I.save(D+'film/v1/static/v7/watch.webp',quality=94); b=Image.new('RGBA',(W,H),(12,18,38,255)); b.alpha_composite(I); b.convert('RGB').save(D+'series/ep07/look/w/watch.jpg')
