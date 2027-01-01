# bake.py world name : the bodies of a little planet with rounded edges and baked shade (ambient occlusion at every corner) → static/v9b/<name>.bin + .json
import bpy,sys,json,struct,numpy as np; sys.path.insert(0,'.'); from geo import *
f,name=sys.argv[1:3]; OUT='/tmp/claude-0/s/522685247607/scratchpad/film/v1/static/v9b/'; import os; os.makedirs(OUT,exist_ok=True)
w=World(f); O,walls=bodies(w); bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=64; sc.cycles.use_denoising=False
def mesh(n,V,F,bev=0,seg=2,smooth=True,A=None,I=None):
    m=bpy.data.meshes.new(n); m.from_pydata([tuple(x) for x in V],[],F); m.polygons.foreach_set('use_smooth',[smooth]*len(m.polygons))
    for k,x in (('val',A),('wid',I)):
        a=m.attributes.new(k,'FLOAT','POINT'); a.data.foreach_set('value',np.asarray(x if x is not None else np.zeros(len(V)),dtype='f4'))
    o=bpy.data.objects.new(n,m); sc.collection.objects.link(o)
    if bev: q=o.modifiers.new('b','BEVEL'); q.width=bev; q.segments=seg; q.limit_method='ANGLE'; q.harden_normals=True
    bpy.context.view_layer.objects.active=o; o.select_set(True)
    if bev: bpy.ops.object.modifier_apply(modifier='b')
    bpy.ops.object.modifier_add(type='TRIANGULATE'); bpy.ops.object.modifier_apply(modifier=o.modifiers[0].name); o.select_set(False); return o
def join(L):
    V=[];F=[];A=[];I=[];n=0
    for b in L: V.append(b[0]); F+=[tuple(i+n for i in q) for q in b[1]]; A+=[b[2]]*len(b[0]); I+=[b[3]]*len(b[0]); n+=len(b[0])
    return np.concatenate(V),F,A,I
def lathe(prof,L,n=28):
    V=[];F=[];I=[];k=0; th=np.linspace(0,2*np.pi,n,endpoint=False)
    for p,u,q in L:
        x=np.cross(u,[.3,.9,.2]); x/=np.linalg.norm(x); y=np.cross(u,x); m=len(prof)
        for (rr,z) in prof: V+=[p+u*z+rr*(np.cos(t)*x+np.sin(t)*y) for t in th]
        for j in range(m-1): F+=[(k+j*n+i,k+j*n+(i+1)%n,k+(j+1)*n+(i+1)%n,k+(j+1)*n+i) for i in range(n)]
        F.append(tuple(k+(m-1)*n+i for i in range(n))); I+=[q]*(m*n); k+=m*n
    return V,F,I
def fix(V,F):                                              # all faces outwards: seen from the middle of each box
    return F
ob={}
V,F,A,I=join(O['stone']); ob['stone']=mesh('stone',V,F,.0036,3,True,A,I)
V,F,A,I=join(O['frame']); ob['frame']=mesh('frame',V,F,.0016,2,True,A,I)
V,F,A,I=join(O['plate']); ob['plate']=mesh('plate',V,F,.0014,2,True,A,I)
V,F,I=lathe([(POST,-.02),(POST,H*.45),(POST,H-COP-.0006),(POST*1.0,H-COP),(POST*1.15,H-COP+.0006),(POST*1.18,H-COP+.0030),(POST*1.18,H-.0005),(POST*1.155,H+.0025),(POST*1.09,H+.0042),(POST*.6,H+.0050)],O['post'],32); ob['post']=mesh('post',V,F,0,0,True,None,I)
a=np.linspace(-.92,1.5707,18); V,F,I=lathe([(.0165,-.0105),(.0185,-.0092),(.0185,-.0070),(.0150,-.0050),(.0098,-.0020),(.0098,.0010)]+[(max(1e-4,BALL*np.cos(t)),.0165+BALL*np.sin(t)) for t in a],[(p-u*(.016+BALL*.8-.0145),u,k) for p,u,k in O['ball']],32); ob['ball']=mesh('ball',V,F,0,0,True,None,I)
for o in ob.values():                                      # outwards
    o.select_set(True); bpy.context.view_layer.objects.active=o; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); o.select_set(False)
# the ground takes part in the shade
import math
NU,NV=(300,150); 
def gr(u,v):
    if w.ring: a,b=2*math.pi*u,2*math.pi*v; return np.array([(w.R0+w.R1*math.cos(b))*math.cos(a),w.R1*math.sin(b),(w.R0+w.R1*math.cos(b))*math.sin(a)])
    a,b=2*math.pi*u,math.pi*min(max(v,1e-4),1-1e-4); return np.array([math.sin(b)*math.cos(a),math.cos(b),math.sin(b)*math.sin(a)])
M=NV if w.ring else NV+1; GV=[gr(a/NU,b/NV)*(1 if w.ring else .998) for b in range(M) for a in range(NU)]; GF=[(b*NU+a,b*NU+(a+1)%NU,((b+1)%M)*NU+(a+1)%NU,((b+1)%M)*NU+a) for b in range(NV) for a in range(NU)]; g=mesh('ground',GV,GF); ob['ground']=g
g.select_set(True); bpy.context.view_layer.objects.active=g; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); g.select_set(False)
wo=bpy.data.worlds.new('w'); sc.world=wo; wo.light_settings.distance=.35; sc.render.bake.target='VERTEX_COLORS'
MA=bpy.data.materials.new('x'); MA.use_nodes=True
meta={}; blob=b''
for n,o in ob.items():
    o.data.materials.append(MA); c=o.data.color_attributes.new('ao','FLOAT_COLOR','POINT'); o.data.color_attributes.active_color=c; o.select_set(True); bpy.context.view_layer.objects.active=o; bpy.ops.object.bake(type='AO'); o.select_set(False)
    m=o.data; N=len(m.vertices); P=np.empty(3*N,'f4'); m.vertices.foreach_get('co',P); ao=np.empty(4*N,'f4'); m.color_attributes['ao'].data.foreach_get('color',ao); ao=ao.reshape(-1,4)[:,0]
    T_=len(m.polygons); idx=np.empty(3*T_,'i4'); m.polygons.foreach_get('vertices',idx) if all(len(p.vertices)==3 for p in m.polygons[:50]) else None; cn=np.empty(3*len(m.loops),'f4'); m.corner_normals.foreach_get('vector',cn); cn=cn.reshape(-1,3); li=np.empty(len(m.loops),'i4'); m.loops.foreach_get('vertex_index',li)
    # corners with different normals become corners of their own
    key=np.c_[li,np.round(cn*400).astype('i4')]; u,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); vv=li[first]; E={k:np.empty(N,'f4') for k in ('val','wid')}; [m.attributes[k].data.foreach_get('value',E[k]) for k in E]
    a=dict(position=P.reshape(-1,3)[vv].astype('f4'),normal=np.round(cn[first]*32767).astype('i2'),ao=np.round(np.clip(ao[vv],0,1)*255).astype('u1'),val=E['val'][vv].astype('f4'),wid=E['wid'][vv].astype('f4'),index=inv.astype('u4')); meta[n]={}
    for k,x in a.items():
        blob+=b'\0'*(-len(blob)%4); meta[n][k]=[len(blob),int(x.size),x.dtype.str]; blob+=x.tobytes()
    print(n,len(first),'corners',len(inv)//3,'triangles','shade',round(float(ao.min()),2),round(float(ao.mean()),2))
d=w.d; json.dump(dict(parts=meta,map={k:d[k] for k in d},walls=[dict(L=round(float(q['L']),5),g=round(float(q['g']),5),P=np.round(q['P'],5).ravel().tolist(),u=np.round(w.up(w.frame(q['P'],q['L'],q['L']/2)[0]),5).tolist()) for q in walls],H=H,T=T),open(OUT+name+'.json','w')); open(OUT+name+'.bin','wb').write(blob); print(name,len(blob)>>10,'KiB')
