# the Earth for video 5: signed distance to the coast (red), lights of the cities (green). Coast lines: Natural Earth (public domain) through the npm package world-atlas 2.0.2.
import json, numpy as np
from PIL import Image, ImageDraw
D='/tmp/claude-0/s/522685247607/scratchpad/series/fa/npm/wa/package/land-50m.json'; d=json.load(open(D)); sx,sy=d['transform']['scale']; tx,ty=d['transform']['translate']
A=[]
for a in d['arcs']:
    x=y=0; r=[]
    for p in a: x+=p[0]; y+=p[1]; r.append((x*sx+tx,y*sy+ty))
    A.append(r)
def ring(ix):
    r=[]
    for i in ix:
        a=A[i] if i>=0 else A[~i][::-1]; r+=a if not r else a[1:]
    return r
W,H=8192,4096; im=Image.new('L',(W,H),0); dr=ImageDraw.Draw(im); xy=lambda r:[((lo+180)/360*W,(90-la)/180*H) for lo,la in r]; n=0
for g in d['objects']['land']['geometries']:
    for poly in (g['arcs'] if g['type']=='MultiPolygon' else [g['arcs']]):
        for k,rg in enumerate(poly):
            r=ring(rg); n+=1
            if len(r)<4: continue
            u=[r[0]]
            for lo,la in r[1:]:   # rings that cross 180 degrees run on without a jump
                while lo-u[-1][0]>180: lo-=360
                while lo-u[-1][0]<-180: lo+=360
                u.append((lo,la))
            if abs(u[-1][0]-u[0][0])>300: u=u+[(u[-1][0],-90),(u[0][0],-90)]   # Antarctica goes all the way around the pole
            for sh in (-360,0,360): dr.polygon(xy([(lo+sh,la) for lo,la in u]),fill=0 if k else 255)
m=np.array(im)>127; print(n,'rings, land share',(m*np.cos(np.radians(90-(np.arange(H)+.5)/H*180))[:,None]).sum()/np.cos(np.radians(90-(np.arange(H)+.5)/H*180)).sum()/W)
R=34; cos=np.maximum(np.cos(np.radians(90-(np.arange(H)+.5)/H*180)),.02).astype(np.float32)
def dist(m):  # distance (in rows) to the nearest place where m is true, up to R
    h=np.full(m.shape,1e3,np.float32); run=np.full((H,),1e3,np.float32); mm=np.concatenate([m[:,-600:],m,m[:,:600]],1); L=np.full(mm.shape,1e3,np.float32); idx=np.arange(mm.shape[1])
    last=np.where(mm,idx,-10**6); last=np.maximum.accumulate(last,1); nxt=np.where(mm,idx,10**7)[:,::-1]; nxt=np.minimum.accumulate(nxt,1)[:,::-1]; L=np.minimum(idx-last,nxt-idx)[:,600:-600].astype(np.float32)*cos[:,None]; L=np.minimum(L,1e3)**2
    o=np.full(m.shape,1e6,np.float32)
    for dy in range(-R,R+1):
        a,b=max(0,dy),min(H,H+dy); o[a:b]=np.minimum(o[a:b],L[a-dy:b-dy]+dy*dy)
    return np.sqrt(o)
sd=np.clip((dist(~m)-dist(m))/R,-1,1); sd=sd.reshape(H//2,2,W//2,2).mean((1,3)); red=np.round(127.5+127.5*sd).astype(np.uint8)
C="""35.7 139.7 37;28.6 77.2 30;31.2 121.5 27;23.7 90.4 21;-23.5 -46.6 22;19.4 -99.1 22;30.0 31.2 20;39.9 116.4 20;19.1 72.9 20;34.7 135.5 19;40.7 -74.0 20;24.9 67.0 16;29.6 106.5 15;41.0 29.0 15;22.6 88.4 15;14.6 121.0 14;6.5 3.4 14;-22.9 -43.2 13;-34.6 -58.4 15;23.1 113.3 14;22.5 114.1 13;34.1 -118.2 14;55.8 37.6 13;-4.3 15.3 12;39.1 117.2 12;31.5 74.3 12;13.0 77.6 12;48.9 2.4 12;4.7 -74.1 11;-6.2 106.8 13;13.1 80.3 11;-12.0 -77.0 10;13.8 100.5 11;37.6 127.0 13;51.5 -0.1 12;35.7 51.4 10;41.9 -87.6 11;10.8 106.6 9;30.6 114.3 9;17.4 78.5 9;40.4 -3.7 8;3.1 101.7 9;33.3 44.4 8;25.0 121.5 8;29.8 -95.4 9;32.8 -96.8 9;25.8 -80.2 9;33.7 -84.4 8;38.9 -77.0 9;42.4 -71.1 7;43.7 -79.4 8;45.5 -73.6 6;47.6 -122.3 6;49.3 -123.1 5;37.8 -122.4 8;33.4 -112.1 7;39.7 -105.0 6;44.9 -93.3 6;42.3 -83.0 7;40.0 -75.2 7;29.4 -98.5 5;36.2 -115.1 5;32.7 -117.2 6;28.5 -81.4 6;27.9 -82.5 6;35.2 -80.8 5;36.2 -86.8 4;39.1 -94.6 4;38.6 -90.2 5;30.0 -90.1 4;45.5 -122.7 4;40.8 -111.9 4;51.0 -114.1 4;53.5 -113.5 4;49.9 -97.1 3;25.7 -100.3 7;20.7 -103.3 7;21.2 -86.8 2;23.1 -82.4 4;18.5 -69.9 5;18.5 -72.3 4;14.6 -90.5 4;9.0 -79.5 3;10.5 -66.9 6;6.2 -75.6 6;3.4 -76.5 4;-0.2 -78.5 4;-2.2 -79.9 5;-3.7 -38.5 5;-8.1 -34.9 5;-13.0 -38.5 5;-15.8 -47.9 6;-19.9 -43.9 7;-25.4 -49.3 5;-30.0 -51.2 5;-33.4 -70.7 8;-34.9 -56.2 4;-31.4 -64.2 4;-16.5 -68.1 4;-17.8 -63.2 4;-3.1 -60.0 4;-1.5 -48.5 4;-25.3 -57.6 4;52.5 13.4 7;53.6 10.0 5;48.1 11.6 5;50.1 8.7 6;51.5 7.0 9;52.4 4.9 7;50.8 4.4 6;45.5 9.2 7;41.9 12.5 6;40.9 14.3 6;41.4 2.2 7;38.7 -9.1 5;41.1 -8.6 4;37.4 -6.0 3;39.5 -0.4 4;43.3 5.4 4;45.8 4.8 4;43.6 1.4 3;53.5 -2.3 7;52.5 -1.9 6;55.9 -4.3 4;53.3 -6.3 4;59.3 18.1 4;59.9 10.8 3;55.7 12.6 4;60.2 25.0 3;59.9 30.3 7;52.2 21.0 5;50.1 14.4 4;48.2 16.4 5;47.5 19.0 5;44.4 26.1 5;42.7 23.3 4;44.8 20.5 4;38.0 23.7 6;50.5 30.5 6;50.0 36.2 4;48.5 35.0 4;46.5 30.7 3;53.9 27.6 4;56.9 24.1 2;56.3 44.0 4;55.8 49.1 4;53.2 50.2 4;56.8 60.6 4;55.0 82.9 4;55.0 73.4 3;47.2 39.7 4;43.1 131.9 2;39.9 32.9 6;38.4 27.1 5;37.0 35.3 3;36.2 37.2 3;33.9 35.5 4;32.1 34.8 6;32.0 35.9 5;33.5 36.3 4;31.2 29.9 7;24.7 46.7 7;21.5 39.2 6;25.2 55.3 7;25.3 51.5 4;29.4 48.0 5;36.3 59.6 4;32.7 51.7 4;29.6 52.5 3;38.1 46.3 3;40.4 49.9 4;41.7 44.8 3;41.3 69.2 4;43.2 76.9 4;34.5 69.2 4;33.7 73.1 6;31.4 73.1 5;23.0 72.6 7;18.5 73.9 6;21.2 72.8 6;26.9 75.8 5;26.8 80.9 5;25.3 83.0 4;25.6 85.1 4;21.1 79.1 4;22.7 75.9 4;11.0 77.0 4;9.9 76.3 5;6.9 79.9 4;27.7 85.3 3;16.8 96.2 5;21.0 105.8 6;11.6 104.9 3;1.35 103.8 7;3.6 98.7 4;-7.3 112.7 6;-6.9 107.6 5;-7.0 110.4 4;-8.7 115.2 3;-5.1 119.4 3;10.3 123.9 3;22.3 114.2 7;25.1 102.7 5;30.7 104.1 8;34.3 108.9 7;34.8 113.6 7;36.7 117.0 6;36.1 120.4 6;38.0 114.5 5;41.8 123.4 6;45.8 126.5 5;43.9 125.3 4;38.9 121.6 5;32.1 118.8 7;31.3 120.6 7;30.3 120.2 7;28.2 113.0 6;26.1 119.3 5;24.5 118.1 5;28.7 115.9 4;26.6 106.7 4;22.8 108.3 4;43.8 87.6 3;36.1 103.8 4;40.8 111.7 3;35.2 129.1 6;35.9 128.6 4;39.0 125.8 2;43.1 141.4 4;38.3 140.9 4;35.2 136.9 8;33.6 130.4 6;34.4 132.5 4;-33.9 151.2 6;-37.8 145.0 6;-27.5 153.0 5;-32.0 115.9 4;-34.9 138.6 3;-36.8 174.8 3;-41.3 174.8 2;-26.2 28.0 9;-25.7 28.2 5;-33.9 18.4 5;-29.9 31.0 5;-8.8 13.2 6;-11.7 27.5 3;-15.4 28.3 4;-17.8 31.0 3;-1.3 36.8 6;-6.8 39.3 5;0.3 32.6 4;9.0 38.7 5;15.6 32.5 5;5.6 -0.2 5;6.7 -1.6 3;5.3 -4.0 5;12.0 8.5 5;9.1 7.4 4;7.4 3.9 5;4.8 7.0 4;4.0 9.7 4;3.9 11.5 3;14.7 -17.4 4;12.6 -8.0 3;12.4 -1.5 3;33.6 -7.6 6;34.0 -6.8 4;36.8 3.1 5;36.8 10.2 4;32.9 13.2 4;-18.9 47.5 3;-25.9 32.6 3;21.3 -157.9 3;64.1 -21.9 2;28.1 -15.4 3"""
# the piece of the world the camera dives into, eight times as sharp: 8…56 degrees east, 24 degrees south … 24 north, from the finest coast lines
NI=4096; LO0,LA0,DG=8.,-24.,48.; F2=NI/DG
def inset():
    from scipy.ndimage import distance_transform_edt as edt
    q=json.load(open(D.replace('50m','10m'))); ax,ay=q['transform']['scale']; bx,by=q['transform']['translate']; B=[]
    for a in q['arcs']:
        a=np.cumsum(np.array(a,float),0); B.append(a*[ax,ay]+[bx,by])
    im=Image.new('L',(NI*2,NI*2),0); dr=ImageDraw.Draw(im)
    for g in q['objects']['land']['geometries']:
        for poly in (g['arcs'] if g['type']=='MultiPolygon' else [g['arcs']]):
            for k,rg in enumerate(poly):
                r=np.concatenate([(B[i] if i>=0 else B[~i][::-1])[(1 if j else 0):] for j,i in enumerate(rg)])
                r[:,0]=np.degrees(np.unwrap(np.radians(r[:,0])))   # what lies on the 180 degree line does not run around the world
                if len(r)<4 or r[:,1].max()<LA0-1 or r[:,1].min()>LA0+DG+1: continue
                for sh in (-360,0,360):
                    x=r[:,0]+sh
                    if x.max()>LO0-1 and x.min()<LO0+DG+1: dr.polygon([tuple(v) for v in np.c_[(x-LO0)*F2*2,(LA0+DG-r[:,1])*F2*2]],fill=0 if k else 255)
    m=np.array(im)>127; d=(edt(m)-edt(~m)).reshape(NI,2,NI,2).mean((1,3))/2; return m.reshape(NI,2,NI,2).mean((1,3)),d
land2,d2=inset(); L2=np.zeros((NI,NI),np.float32)
def spot2(la,lo,a,s):
    s=s*360/4096*F2*.85; x=(lo-LO0)*F2; y=(LA0+DG-la)*F2; r=int(4*s)+2; c=np.cos(np.radians(la)); x0,x1=max(0,int(x-r/c)),min(NI,int(x+r/c)+1); y0,y1=max(0,int(y)-r),min(NI,int(y)+r+1)
    if x1<=x0 or y1<=y0: return
    gy=np.arange(y0,y1)[:,None]+.5-y; gx=(np.arange(x0,x1)[None]+.5-x)*c; L2[y0:y1,x0:x1]+=a*np.exp(-(gx*gx+gy*gy)/(2*s*s))*np.clip(d2[y0:y1,x0:x1]/6+.5,0,1)
rng=np.random.default_rng(5); L=np.zeros((H//2,W//2),np.float32); hh,ww=L.shape; land=m.reshape(H//2,2,W//2,2).mean((1,3))
def spot(la,lo,a,s):
    spot2(la,lo,a,s)
    c=max(.2,np.cos(np.radians(la))); y=(90-la)/180*hh; x=(lo+180)/360*ww; r=int(4*s/c)+2; ry=int(4*s)+2; y0,y1=max(0,int(y)-ry),min(hh,int(y)+ry+1); xs=np.arange(int(x)-r,int(x)+r+1); gy=np.arange(y0,y1)[:,None]+.5-y; gx=(xs+.5-x)[None]*c; L[y0:y1,xs%ww]+=a*np.exp(-(gx*gx+gy*gy)/(2*s*s))*(land[y0:y1,xs%ww]>.3)
for c in C.split(';'):
    la,lo,p=map(float,c.split()); s=.55+.26*np.sqrt(p); spot(la,lo,min(1.0,.42+.05*p),s)
    for _ in range(int(7*p)):   # the towns around it
        r=rng.exponential(1.0+.10*p)+.15; a=rng.uniform(0,2*np.pi); la2=la+r*np.sin(a); lo2=lo+r*np.cos(a)/max(.3,np.cos(np.radians(la))); spot(la2,lo2,rng.uniform(.16,.60),rng.uniform(.45,.80))
L=np.clip(L,0,1); green=np.round(255*L).astype(np.uint8); out=np.dstack([red,green,np.zeros_like(red)]); Image.fromarray(out).save('/tmp/claude-0/s/522685247607/scratchpad/film/v1/static/v5/earth.webp',lossless=True,quality=80,method=4)
Image.fromarray(np.dstack([(sd>0)*90,green,(sd>0)*60]).astype(np.uint8)).resize((1600,800)).save('/tmp/claude-0/s/522685247607/scratchpad/series/fa/o/earth.png')

Image.fromarray(np.dstack([np.round(127.5+127.5*np.clip(d2/64,-1,1)).astype(np.uint8),np.round(255*np.clip(L2,0,1)).astype(np.uint8),np.zeros((NI,NI),np.uint8)])).save('/tmp/claude-0/s/522685247607/scratchpad/film/v1/static/v5/earth2.webp',lossless=True,quality=80,method=4)
