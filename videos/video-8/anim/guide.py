# guide.py : a true walk, computed: 32 moments of one whole cycle (hind left, front left, hind right, front right), every standing hoof fixed on the ground. Near legs red, far legs blue, drawn under the body of our own llama → guide0…3.png, guide.json
import cv2,numpy as np,json
S=cv2.imread('llama_idle-c.png',-1); B=S[:1080,:960].copy().astype('f4')
yy,xx=np.mgrid[0:1080,0:960]; hem=np.interp(np.arange(960),[0,120,170,250,340,400,520,600,680,760,960],[660,700,716,712,672,694,700,722,700,640,600]).astype('f4'); B[...,3]*=np.clip((hem[None,:]-yy)/6+.5,0,1)
D=.62; ST=250.; L=ST/D  # share of the time on the ground; way of the standing hoof under the body; way of the body in one cycle
sm=lambda x:x*x*(3-2*x)
def hoof(p,lift):  # p in 0…1: first on the ground, moving back evenly, then through the air to the front
    if p<D: return ST/2-ST*p/D,0.,0.
    u=(p-D)/(1-D); x=-ST/2+ST*(u-np.sin(2*np.pi*u)/(2*np.pi)*.55); return x,lift*np.sin(np.pi*u**.85)**1.15,np.sin(np.pi*u)
def leg(front,p):
    x,h,w=hoof(p,86 if front else 66); G=978.
    if front: P=np.array([608+.50*x,690.]); H=np.array([608+x,G-h]); a,b=108.,146.; s=1   # the knee bends forward
    else: P=np.array([236+.52*x,712.]); H=np.array([200+x,G-h]); a,b=84.,154.; s=-1  # the hock points backward
    # the ankle, a little above and behind the hoof; it folds back in the air
    A=H+np.array([-14-26*w,-46+4*w]); d=A-P; l=min(np.hypot(*d),a+b-1.); u=d/np.hypot(*d); A=P+u*l if np.hypot(*d)>l else A; c=(a*a+l*l-b*b)/(2*a*l); al=np.arccos(np.clip(c,-1,1)); n=np.array([u[1],-u[0]]); K=P+a*(np.cos(al)*u+s*np.sin(al)*n); return P,K,A,H
OFF={'hf':.0,'ff':.25,'hn':.5,'fn':.75}  # far hind, far front, near hind, near front
def pose(k,n=32):
    im=np.zeros((1080,960,4),'f4')
    for nm in('ff','hf','fn','hn'):
        P,K,A,H=leg(nm[0]=='f',(k/n+OFF[nm])%1); col=(40,60,230,255) if nm[1]=='n' else (235,120,30,255); q=lambda v:tuple(int(round(z*8)) for z in v)
        for (a,b,w) in((P,K,64),(K,A,44)): cv2.line(im,q(a),q(b),col,w,cv2.LINE_AA,3)
        cv2.circle(im,q(K),q((25,0))[0],(255,255,255,255) if nm[1]=='n' else (200,220,255,255),-1,cv2.LINE_AA,3); t=np.array([[A[0]-20,A[1]+8],[A[0]+24,A[1]+4],[H[0]+40,H[1]],[H[0]-26,H[1]]]); cv2.fillPoly(im,[np.round(t*8).astype(int)],(20,20,20,255) if nm[1]=='n' else (110,60,10,255),cv2.LINE_AA,3)
    a=B[...,3:]/255; o=im.copy(); o[...,:3]=B[...,:3]*a+im[...,:3]*(1-a); o[...,3]=np.maximum(im[...,3],B[...,3]); return o
if __name__=='__main__':
    for g in range(4):
        T=np.zeros((2160,3840,4),'f4')
        for k in range(8): T[1080*(k//4):1080*(k//4)+1080,960*(k%4):960*(k%4)+960]=pose(8*g+k)
        cv2.imwrite(f'guide{g}.png',T.astype('u1'))
    json.dump({'L':L/960},open('guide.json','w')); print('way in one cycle',round(L),'px of a cell')
