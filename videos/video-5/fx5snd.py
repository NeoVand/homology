# ep04/fx5snd.py : every sound of video 4, from v5/cues.json (made by ep05/fx5.py). One instrument: a felted low string, in the music's key. Nothing above ~1 kHz, nothing sharp, nothing loud.
import numpy as np,json,subprocess
from numpy.fft import rfft,irfft
from scipy.signal import oaconvolve,butter,sosfilt,sosfiltfilt
import sys
OPEN=False
SR=48000; END=round(json.load(open("ep05/scenes.json"))[-1][2],2); N=int(END*SR); rng=np.random.default_rng(7); CU=json.load(open('v5/cues.json'))
P=lambda s:440*2**((s-9)/12); PENTA=[2,4,6,9,11]; pent=lambda k:P(PENTA[k%5]+12*(k//5))      # D E F# A B from D4; negative k goes down
sm=lambda x:(lambda x:x*x*x*(x*(6*x-15)+10))(np.clip(x,0,1))
def pan(m,p): a=(np.clip(p,-1,1)*.55+1)*np.pi/4; return np.stack([m*np.cos(a),m*np.sin(a)],1)
def felt(f,p=0,d=None,soft=1.):      # a string struck with felt: weak overtones that die first, two strings a hair apart, a slow edge
    d=d or min(4.2,2.0+140/f); t=np.arange(int(d*SR))/SR; y=0
    for k in range(1,7):
        fk=f*k*np.sqrt(1+.00025*k*k)
        if fk>1100: break
        a=k**-2.4*np.exp(-(fk/620)**2*soft); q=(1.15+f/260)*(1+.55*(k-1)); y=y+a*(.62*np.sin(2*np.pi*fk*t+k)+.38*np.sin(2*np.pi*fk*1.0009*t+2*k))*(.75*np.exp(-q*t)+.25*np.exp(-.35*q*t))
    return pan(y*sm(t/.028)*sm((d-t)/.5),p)
def swell(fs,d,p=0):                 # a warm breath of sound: rises and falls with the movement
    d=max(1.2,d); L=d+1.0; t=np.arange(int(L*SR))/SR; e=sm(t/(.55*d))*(1-sm((t-.6*d)/(L-.6*d))); y=sum(np.sin(2*np.pi*f*t+i)+.6*np.sin(2*np.pi*f*1.0016*t+2*i)+.12*np.sin(4*np.pi*f*t+i) for i,f in enumerate(fs)); return pan(y*e,p)
def tap(f,p=0):                      # a fingertip on felt
    t=np.arange(int(.32*SR))/SR; return pan(np.sin(2*np.pi*(f*t+f*.012*(1-np.exp(-t*60))))*sm(t/.007)*np.exp(-t*24)*sm((.32-t)/.1),p)
def nb(lo,hi,d):                     # dark air between two frequencies, a little different in each ear
    L=int(d*SR); z=np.stack([sosfiltfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),rng.standard_normal(L+4800))[2400:2400+L] for _ in(0,1)],1); return z/np.abs(z).max()*1.0
def shape(z,a,b): L=len(z); u=np.arange(L)/L; return z*(sm(u/a)*(1-sm((u-(1-b))/b)))[:,None]
def breath(d,T): return (.75+.25*np.sin(2*np.pi*np.arange(int(d*SR))/SR/T))[:,None]
def pw(p): a=(np.clip(p,-1,1)*.55+1)*np.pi/4; return np.array([np.cos(a),np.sin(a)])[None,:]*1.414
lvl=lambda y,w=2400:np.sqrt(np.max(np.convolve((y**2).mean(1),np.ones(w)/w,'same'))+1e-15); to=lambda y,db:y*10**(db/20)/lvl(y)
dry=np.zeros((N+6*SR,2),'f4'); wet=np.zeros((N+6*SR,2),'f4'); LOG=[]
def put(t,z,db,rev=.35,name=''):
    if t>END-.3: return
    z=to(z,db); i=int(t*SR); k=min(len(z),len(dry)-i); dry[i:i+k]+=z[:k]; wet[i:i+k]+=rev*z[:k]; LOG.append((round(t,2),name,db))
two=lambda A,B,d,p=0:(lambda x,y,k:(lambda z:(z.__setitem__(slice(0,len(x)),z[:len(x)]+x),z.__setitem__(slice(k,k+len(y)),z[k:k+len(y)]+y),z)[2])(np.zeros((max(len(x),k+len(y)),2))))(swell(A,d*.62,p),swell(B,d*.62,p),int(d*.42*SR))      # one breath hands over to the next, so that the line stretches or sinks without a sliding tone
seen={}; last={}
for c in CU:
    k,t,v,p,d=c['k'],c['t'],c['v'],c['p'],c['d']; i=seen[k]=seen.get(k,-1)+1 if t-last.get(k,-9)<2.5 else 0; last[k]=t
    if k=='note': put(t,felt(pent(-5+v),p),-37.5,.45,k)
    elif k=='step': put(t,felt(pent(-5+min(v,7)),p,2.4),-38.5-min(2.5,.3*i),.4,k)
    elif k=='far': put(t,felt(pent(-6+v),p,3,1.5),-40-min(2,.4*i),.65,k)
    elif k=='image': put(t,felt(pent(-10+v),p,3.4,1.3),-38,.6,k)          # the image of a number: the same note, an octave lower
    elif k=='week': put(t,felt(pent(-6+v),p,1.8),-40.5,.45,k)
    elif k=='tick': put(t,tap(pent(-8+round(v*.62)),p),-41.5-min(3.5,.3*i),.3,k)
    elif k=='bead': put(t,tap(pent(-6+v),p),-40.5-min(4,.4*i),.4,k); put(t,felt(pent(-6+v),p,1.6),-44-min(3,.3*i),.5,k)
    elif k=='coin': put(t,felt(pent(-5+round(v*.7)),p,1.5),-40-min(2,.25*i),.35,k); put(t,tap(110,p),-46,.2,k)
    elif k=='home': put(t,felt(P(-22),p,4.4),-37.5,.5,k); put(t+.03,felt(P(-10),p,4),-39.5,.55,k)
    elif k=='chord': [put(t+.05*j,felt(P(m),(-1)**j*.3),-39-j*.8,.55,k) for j,m in enumerate((-22,-15,-10,-6))]
    elif k=='end': [put(t+.09*j,felt(P(m),(-1)**j*.3,5),-37-j*.7,.6,k) for j,m in enumerate((-22,-15,-10,-6,-3))]
    elif k=='rail':                         # a train far away: the two soft beats of the rail joints, coming and going
        n=int(d/(.56 if v else .68))
        for j in range(n):
            u=j/max(1,n-1); lv=-46+4*np.sin(np.pi*min(1,.15+u*.85)); pp=p+u*.6
            for o,f0 in((0,87),(.15,78)): put(t+j*d/n+o,tap(f0,pp),lv-(1.5 if o else 0),.3,k)
    elif k=='water':                        # deep water: a slow dark breath without any hiss
        L=int((d+1.5)*SR); z=np.stack([sosfiltfilt(butter(2,[70,260],'band',fs=SR,output='sos'),rng.standard_normal(L)) for _ in (0,1)],1); tt=np.arange(L)/SR; e=sm(tt/(.35*d))*(1-sm((tt-.6*d)/(d+1.5-.6*d)))*(.75+.25*np.sin(2*np.pi*tt/2.7)); put(t,z*e[:,None],-46,.3,k)
    elif k=='gather': put(t,swell([P(-22),P(-15),P(-10)],d+.6),-41,.4,k)
    elif k=='mirror': put(t,swell([P(-22),P(-10)],d,-.35),-42.5,.5,k); put(t+.25,swell([P(-22),P(-10)],d,.35),-42.5,.5,k); put(t+.9,felt(P(-10)),-41,.6,k)
    elif k=='turn': put(max(0,t-.1),swell([P(-20 if v else -22),P(-13 if v else -15)],d+.3,p),-43,.35,k); put(t+.9,tap(98,p),-40,.35,k)
    elif k=='apart': put(t,felt(pent(-5),-.35,3),-39.5,.55,k); put(t+.32,felt(pent(-4),.35,3),-40,.55,k)
    elif k=='cut': put(t,tap(98,p),-37,.35,k); put(t,felt(P(-22),p),-41,.4,k)
    elif k=='lid': put(t,tap(123,p),-38,.35,k); put(t+.05,tap(82,p),-39,.35,k)
    elif k=='stretch': put(t,two([P(-22),P(-15)],[P(-15),P(-10)],d+.8) if v>0 else two([P(-15),P(-10)],[P(-22),P(-15)],d+.8),-41.5,.4,k)
    elif k=='round': put(t,two([P(-22),P(-15)],[P(-20),P(-13)],d+.6),-42,.45,k); put(t+d,felt(P(-22)),-41,.5,k)
    elif k=='fall': put(t,two([P(-15),P(-6)],[P(-22),P(-15)],d+.8,p),-43,.45,k)
    elif k in('open','swell','thread','glide'): put(max(0,t-.15),swell([[P(-22),P(-15)],[P(-20),P(-13)],[P(-15),P(-10)]][int(v)%3],min(4.5,d+.4),p),-42.5,.35,k)
    elif k=='air': put(t,shape(nb(90,420,d+1.5),.35,.45)*breath(d+1.5,3.1),-49,.3,k)
    elif k=='car':                          # a warm low engine that passes from one side to the other (v=1: it waits first, two soft clicks, then it goes)
        L=d+1.0; tt=np.arange(int(L*SR))/SR; go=sm((tt-(.0 if not v else .9))/(L*.6)); f0=44+16*go; ph=2*np.pi*np.cumsum(f0)/SR; m=sum(np.sin(j*ph+j)*a for j,a in((1,.8),(2,1),(3,.45),(4,.2)))*(1+.10*np.sin(2*np.pi*11*tt)); m=m/np.abs(m).max()+.35*nb(110,420,L)[:len(tt),0]; e=sm(tt/(.35*L))*(1-sm((tt-.55*L)/(.45*L))); a=(np.clip(p+(abs(p)*2+.2)*tt/L,-1,1)*.55+1)*np.pi/4; put(t,np.stack([m*np.cos(a),m*np.sin(a)],1)*e[:,None],-44,.3,k)
        if v: put(t+.35,tap(147,p),-42,.3,k); put(t+.62,tap(147,p),-42.5,.3,k)
    elif k=='wings':
        for j in range(3): put(t+j*d/3,shape(nb(110,520,.42),.45,.5)*pw(p+.35*j),-47-.8*j,.5,k)
    elif k=='dive': put(t,two([P(-22),P(-15)],[P(-15),P(-10)],d+.6),-42,.45,k); put(t,shape(nb(90,380,d+.8),.6,.35),-48,.4,k)
    elif k=='slab': put(t,shape(nb(140,560,1.15),.4,.5)*pw(p),-48,.3,k); put(t,swell([P(-22)],1.1,p),-45,.3,k); put(t+1.1,tap(104,p),-41,.35,k)
    elif k=='press': put(t,tap(92,p),-38.5,.3,k); put(t+.01,shape(nb(120,480,.16),.2,.7)*pw(p),-47,.2,k); put(t+.05,felt(pent(-8+v),p,1.8),-43,.5,k)
    elif k=='feet': put(t,tap(pent(-3+v),p)[:int(.2*SR)]*np.linspace(1,0,int(.2*SR))[:,None],-47.5-min(2.5,.25*i),.25,k)
    elif k=='horn':                         # a small old horn, two streets away: two low reeds a third apart, muffled by the houses
        d=.17 if not v else .42; tt=np.arange(int((d+.25)*SR))/SR; en=sm(tt/.025)*(1-sm((tt-d)/.10)); y=0
        for f0 in (P(-19),P(-15)): y=y+sum(np.sin(2*np.pi*f0*h*tt+.3*h)/h**1.7 for h in range(1,6))
        y=sosfilt(butter(2,620,fs=SR,output='sos'),y*en); y/=np.abs(y).max(); put(t,pan(y,p),-39,.6,k)
    elif k=='thud': put(t,tap(78,p),-37.5,.35,k); put(t+.02,felt(P(-22 if not v else -20),p,2.2),-42.5,.45,k)
    elif k=='stone': L=d+1.0; g=np.interp(np.arange(int(L*SR)),np.arange(0,L*SR+4000,4000),rng.random(len(np.arange(0,L*SR+4000,4000)))*.6+.4); put(t,shape(nb(45,170,L),.25,.3)*g[:,None]*pw(p),-42.5,.35,k)
    elif k=='roll': L=d+.8; tt=np.arange(int(L*SR))/SR; put(t,shape(nb(75,280,L),.3,.35)*(.7+.3*np.sin(2*np.pi*tt/1.05))[:,None],-47,.3,k); put(t,swell([P(-22),P(-15)],d,p),-44,.35,k)
    elif k=='rope':
        n=9 if v else 6; [put(t+(d*(1-(1-j/n)**1.7) if v else d*j/n),tap(118+9*((j*5)%7),p),-46.5+(.35*j if v else -.4*j),.25,k) for j in range(n)]; put(t,shape(nb(90,330,d+.3),.4,.3)*pw(p),-49,.3,k)
    elif k=='purr': L=d+.6; tt=np.arange(int(L*SR))/SR; put(t,shape(nb(55,240,L),.25,.3)*((.5-.5*np.cos(2*np.pi*23.5*tt))**1.6*(.72+.28*np.cos(2*np.pi*tt/1.25)))[:,None]*pw(p),-42.5,.18,k)
    elif k=='leaf': put(t,shape(nb(220,850,.24),.35,.6)*pw(p),-49.5-min(2,.2*i),.4,k)
    elif k=='pencil': put(t,shape(nb(280,900,.22+.12*v),.3,.4)*pw(p),-47.5,.25,k)
    else: raise SystemExit('unknown '+k)
n=int(2.6*SR); t=np.arange(n)/SR; IR=rng.standard_normal((n,2))*np.exp(-t*2.9)[:,None]*np.minimum(1,t/.018)[:,None]; f=np.fft.rfftfreq(n,1/SR); IR=irfft(rfft(IR,axis=0)*(1/(1+(f/900)**4)*(f**2/(f**2+110**2)))[:,None],n,axis=0); q=(f>110)&(f<500); IR/=np.sqrt((np.abs(rfft(IR,axis=0)[q])**2).mean(0)); IR*=.8
out=np.stack([oaconvolve(wet[:,c],IR[:,c].astype('f4'))[:N]+dry[:N,c] for c in(0,1)],1).astype('f4'); del dry,wet
sos=butter(3,1000,fs=SR,output='sos'); out=sosfiltfilt(sos,out,axis=0).astype('f4'); out[-SR:]*=np.linspace(1,0,SR,dtype='f4')[:,None]
np.save('v5/fx.npy',out); tot=float((out**2).mean()); print(len(LOG),'sounds; energy above 600 Hz, 1 kHz, 2 kHz: '+' '.join('%.4f%%'%(100*float((sosfilt(butter(8,c,'high',fs=SR,output='sos'),out,axis=0)**2).mean())/tot) for c in(600,1000,2000)),'peak %.1f dBFS'%(20*np.log10(abs(out).max())))
json.dump(LOG,open('v5/fx.json','w'))
