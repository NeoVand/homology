# guidestop.py : from the walk to standing: the body rolls out over 115 px, far hind and far front finish their step, the near front sets itself beside it → guides0/1.png (16 moments)
src=open('guide.py').read().split("if __name__")[0]; exec(src)
PH=.612; ADV=115.
def bones(front,x,h,w):  # the same leg as in the walk, for a hoof at x (from the middle of the step), h above the ground
    G=978.
    if front: P=np.array([608+.50*x,690.]); H=np.array([608+x,G-h]); a,b=108.,146.; s=1
    else: P=np.array([236+.52*x,712.]); H=np.array([200+x,G-h]); a,b=84.,154.; s=-1
    A=H+np.array([-14-26*w,-46+4*w]); d=A-P; l=min(np.hypot(*d),a+b-1.); u=d/np.hypot(*d); A=P+u*l if np.hypot(*d)>l else A; c=(a*a+l*l-b*b)/(2*a*l); al=np.arccos(np.clip(c,-1,1)); n=np.array([u[1],-u[0]]); K=P+a*(np.cos(al)*u+s*np.sin(al)*n); return P,K,A,H
def state(nm,u):
    adv=ADV*(1-(1-u)**2); fr=nm[0]=='f'; x0,h0,w0=hoof((PH+OFF[nm])%1,86 if fr else 66); end={'fn':587-608,'ff':643-608,'hn':165-200,'hf':262-200}[nm]
    if nm=='hn': return x0-adv,0.,0.      # stays where it is
    if nm=='ff': q=np.clip(u/.34,0,1); e=sm(q); return x0*(1-e)+(end+ADV-adv)*e,h0*(1-sm(q)),w0*(1-sm(q))
    if nm=='hf': q=np.clip((u-.02)/.52,0,1); e=sm(q); return (x0-adv)*(1-e)+(end+ADV-adv)*e,46*np.sin(np.pi*q),.8*np.sin(np.pi*q)
    q=np.clip((u-.46)/.46,0,1); e=sm(q); return (x0-adv)*(1-e)+end*e,40*np.sin(np.pi*q),.7*np.sin(np.pi*q)
def spose(u):
    im=np.zeros((1080,960,4),'f4')
    for nm in('ff','hf','fn','hn'):
        P,K,A,H=bones(nm[0]=='f',*state(nm,u)); col=(40,60,230,255) if nm[1]=='n' else (235,120,30,255); q=lambda v:tuple(int(round(z*8)) for z in v)
        for (a,b,w) in((P,K,64),(K,A,44)): cv2.line(im,q(a),q(b),col,w,cv2.LINE_AA,3)
        cv2.circle(im,q(K),200,(255,255,255,255) if nm[1]=='n' else (200,220,255,255),-1,cv2.LINE_AA,3); t=np.array([[A[0]-20,A[1]+8],[A[0]+24,A[1]+4],[H[0]+40,H[1]],[H[0]-26,H[1]]]); cv2.fillPoly(im,[np.round(t*8).astype(int)],(20,20,20,255) if nm[1]=='n' else (110,60,10,255),cv2.LINE_AA,3)
    a=B[...,3:]/255; o=im.copy(); o[...,:3]=B[...,:3]*a+im[...,:3]*(1-a); o[...,3]=np.maximum(im[...,3],B[...,3]); return o
for g in range(2):
    T=np.zeros((2160,3840,4),'f4')
    for k in range(8): T[1080*(k//4):1080*(k//4)+1080,960*(k%4):960*(k%4)+960]=spose((8*g+k)/15)
    cv2.imwrite(f'guides{g}.png',T.astype('u1'))
