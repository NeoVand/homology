# geo.py : all bodies of a little planet as plain arrays, for Blender and for the studio. Measures in radii of the planet, taken from the reference pictures (art/planet1.png): wall height 0.085, thickness 0.052, blocks 0.07 long in two courses, brass ball 0.019
import numpy as np, json
H=.115; T=.050; COP=.017; POST=.0305; BALL=.0200; GATE=.070
class World:
    def __init__(s,f):
        d=json.load(open(f)); s.d=d; s.V=np.array(d['V']); s.F=d['F']; s.C=np.array(d['C']); s.W=d['W']; s.S=d['S']; s.ring='UV' in d
        if s.ring: s.UV=np.array(d['UV']); s.R0,s.R1=d['R']
    def up(s,p):
        if not s.ring: return p/np.linalg.norm(p)
        u=np.arctan2(p[2],p[0]); c=np.array([s.R0*np.cos(u),0,s.R0*np.sin(u)]); q=p-c; return q/np.linalg.norm(q)
    def on(s,p):                                            # onto the surface
        if not s.ring: return p/np.linalg.norm(p)
        u=np.arctan2(p[2],p[0]); c=np.array([s.R0*np.cos(u),0,s.R0*np.sin(u)]); q=p-c; return c+s.R1*q/np.linalg.norm(q)
    def arc(s,a,b,n=33):                                    # the wall from corner a to corner b: points on the surface, evenly spaced
        A,B=s.V[a],s.V[b]
        if s.ring:
            x,y=s.UV[a],s.UV[b]; e=(y-x+np.pi)%(2*np.pi)-np.pi; t=np.linspace(0,1,257)[:,None]; w=x+t*e; u,v=w.T; P=np.c_[(s.R0+s.R1*np.cos(v))*np.cos(u),s.R1*np.sin(v),(s.R0+s.R1*np.cos(v))*np.sin(u)]
        else:
            t=np.linspace(0,1,257)[:,None]; P=A+t*(B-A); P/=np.linalg.norm(P,axis=1)[:,None]
        L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; q=np.linspace(0,L[-1],n); return np.c_[[np.interp(q,L,P[:,k]) for k in range(3)]].T,L[-1]
    def frame(s,P,L,x):                                     # at length x: place, along, side, up
        q=np.linspace(0,L,len(P)); p=np.array([np.interp(x,q,P[:,k]) for k in range(3)]); h=L/60; a=np.array([np.interp(x+h,q,P[:,k]) for k in range(3)])-np.array([np.interp(x-h,q,P[:,k]) for k in range(3)]); u=s.up(p); a-=u*np.dot(a,u); a/=np.linalg.norm(a); return s.on(p),a,np.cross(u,a),u
def box(f0,f1,z0,z1,y0,y1):                                # a block between two frames (along), heights z, sides y → 8 corners, 6 faces
    V=[]
    for (p,a,b,u) in (f0,f1):
        for y in (y0,y1):
            for z in (z0,z1): V.append(p+b*y+u*z)
    return np.array(V),[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
def bodies(w,seed=3):
    r=np.random.default_rng(seed); O=dict(stone=[],frame=[],plate=[],post=[],ball=[]); walls=[]
    for i,(a,b) in enumerate(w.W):
        P,L=w.arc(a,b); m=L/2; g=min(GATE,.46*(L-2*POST)); lo,hi=m-g/2,m+g/2; walls.append(dict(P=P,L=L,g=g))
        for c in range(2):                                   # two courses, the joints shifted
            z0,z1=(-.02,(H-COP)*.5) if c==0 else ((H-COP)*.5+.0012,H-COP-.0010)
            for s0,s1 in ((POST*.72,lo-.008),(hi+.008,L-POST*.72)):
                n=max(1,round((s1-s0)/.062)); e=np.linspace(s0,s1,n+1); 
                if c and n>1: e[1:-1]+=(s1-s0)/n*.32*(1 if s0<m else -1)
                for x0,x1 in zip(e,e[1:]):
                    t=T*(1+r.normal(0,.018)); dz=r.normal(0,.0009); O['stone'].append((*box(w.frame(P,L,x0+.0011),w.frame(P,L,x1-.0011),z0,z1+(dz if c else 0),-t/2,t/2),r.random(),i))
        for s0,s1 in ((POST*.60,lo-.0075),(hi+.0075,L-POST*.60)):   # the coping: longer stones that stand out a little on both sides
            n=max(1,round((s1-s0)/.092)); e=np.linspace(s0,s1,n+1)
            for x0,x1 in zip(e,e[1:]): t=T+.0105+r.normal(0,.0006); O['stone'].append((*box(w.frame(P,L,x0+.0012),w.frame(P,L,x1-.0012),H-COP,H+r.normal(0,.0005),-t/2,t/2),.25+.75*r.random(),i))
        for x in (lo-.004,hi+.004): O['frame'].append((*box(w.frame(P,L,x-.0040),w.frame(P,L,x+.0040),-.02,H+.005,-.0078,.0078),0,i))
        O['plate'].append((*box(w.frame(P,L,lo+.0006),w.frame(P,L,hi-.0006),-.02,H+.002,-.0055,.0055),0,i)); O['plate'].append((*box(w.frame(P,L,lo-.006),w.frame(P,L,hi+.006),H+.002,H+.0088,-.0078,.0078),1,i)); [O['plate'].append((*box(w.frame(P,L,lo+.004),w.frame(P,L,hi-.004),z,z+.0045,-.0072,.0072),1,i)) for z in (H*.34,H*.52,H*.70)]; O['plate'].append((*box(w.frame(P,L,m-.004),w.frame(P,L,m+.004),H+.0088,H+.0205,-.004,.004),1,i)); O['plate'].append((*box(w.frame(P,L,m-.011),w.frame(P,L,m+.011),H+.0205,H+.0255,-.0045,.0045),1,i))
    for k,v in enumerate(w.V): O['post'].append((v,w.up(v),k)); O['ball'].append((v+w.up(v)*(H+.016+BALL*.8),w.up(v),k))
    return O,walls
