# the outline of the sculpted head against the outline of ref_sheet.png, in px (hair in the picture makes it a few px larger)
import cv2,numpy as np
from head import *
R=cv2.imread('ref_sheet.png'); g=cv2.cvtColor(R,cv2.COLOR_BGR2HSV); bg=(g[...,1]<22)&(g[...,2]<150); bg=cv2.morphologyEx(bg.astype(np.uint8),cv2.MORPH_OPEN,np.ones((9,9)))>0
ys=np.arange(300,860,2.); xs=np.arange(0,260,2.)
def solid(Z): # is there head at (any X, Y) for this Z
    X,Y=np.meshgrid(np.arange(0,210,3.),ys); return (head(np.stack([X,Y,np.full(X.shape,float(Z))],-1),ears=False)<0).any(1)
print('side: Z, top (ours, picture), bottom (ours, picture)')
for Z in (50,60,70,85,100,120,150,200,250,290,350,400,440,480,530):
    s=ys[solid(Z)]; col=~bg[:900,Z]; yy=np.where(col)[0]; print(Z,int(s.min()) if len(s) else None,yy.min(),'|',int(s.max()) if len(s) else None,yy.max() if Z<370 else '')
print('front edge at height Y: ours, picture'); 
for Y in (545,570,600,625,640,660,680,700,715,730,750,765):
    Z,X=np.meshgrid(np.arange(20,300,2.),np.arange(0,120,3.)); i=(head(np.stack([X,np.full(X.shape,float(Y)),Z],-1),ears=False)<0).any(0); xx=np.where(~bg[Y,:700])[0]; print(Y,int(Z[0][i].min()),xx.min(),end='; ')
print('\nfront: half width at Y: ours, picture')
for Y in (420,450,480,510,540,580,620,660,700,740,780,800):
    X,Z=np.meshgrid(xs,np.arange(30,720,6.)); i=(head(np.stack([X,np.full(X.shape,float(Y)),Z],-1),ears=False)<0).any(0); r=np.where(~bg[Y,847:1347])[0]; print(Y,int(xs[i].max()),(r.max()-r.min())//2,end='; ')
print('\nmuzzle in front (Z<215): half width at Y')
for Y in (500,520,540,560,580,600,620,640,660,680,700,720,740,760):
    X,Z=np.meshgrid(xs,np.arange(30,190,5.)); i=(head(np.stack([X,np.full(X.shape,float(Y)),Z],-1),ears=False)<0).any(0); print(Y,int(xs[i].max()) if i.any() else 0,end='; ')
