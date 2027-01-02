# planet.py world out.png W samples az el [wet fraction] : the little planet in Blender, drawn with real light
import bpy,sys,math,time,numpy as np; sys.path.insert(0,'.'); from geo import *
from mathutils import Vector
f,out,Wd,SP,AZ,EL=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),float(sys.argv[5]),float(sys.argv[6]); WET=float(sys.argv[7]) if len(sys.argv)>7 else .5
t0=time.time(); w=World(f); O,walls=bodies(w); bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; r=np.random.default_rng(1)
def mesh(n,V,F,attr=None,smooth=False):
    m=bpy.data.meshes.new(n); m.from_pydata([tuple(x) for x in V],[],F); 
    if attr is not None: a=m.attributes.new('val','FLOAT','POINT'); a.data.foreach_set('value',np.asarray(attr,dtype='f4'))
    if smooth: m.polygons.foreach_set('use_smooth',[True]*len(m.polygons))
    o=bpy.data.objects.new(n,m); sc.collection.objects.link(o); return o
def join(L):
    V=[];F=[];A=[];n=0
    for b in L: V.append(b[0]); F+=[tuple(i+n for i in q) for q in b[1]]; A+=[b[2]]*len(b[0]); n+=len(b[0])
    return np.concatenate(V),F,A
def mat(n,base,rough,metal=0.,**k):
    m=bpy.data.materials.new(n); m.use_nodes=True; N=m.node_tree; b=N.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*base,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    for q,v in k.items(): b.inputs[q.replace('_',' ')].default_value=v
    return m,N,b
def noise(N,scale,detail=6,rough=.6,co=None):
    t=N.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=scale; t.inputs['Detail'].default_value=detail; t.inputs['Roughness'].default_value=rough; c=N.nodes.new('ShaderNodeTexCoord'); N.links.new(c.outputs['Object'],t.inputs['Vector']); return t
def ramp(N,src,*stops):
    q=N.nodes.new('ShaderNodeValToRGB'); e=q.color_ramp.elements
    while len(e)<len(stops): e.new(.5)
    for x,(p,c) in zip(e,stops): x.position=p; x.color=(*c,1)
    N.links.new(src,q.inputs[0]); return q
def bump(N,b,src,dist,strength=1.):
    q=N.nodes.new('ShaderNodeBump'); q.inputs['Distance'].default_value=dist; q.inputs['Strength'].default_value=strength; N.links.new(src,q.inputs['Height']); N.links.new(q.outputs[0],b.inputs['Normal']); return q
# stone: warm ivory limestone, every block a little different, fine pores
m,N,b=mat('stone',(.62,.50,.35),.62); a=N.nodes.new('ShaderNodeAttribute'); a.attribute_name='val'; n1=noise(N,38,8,.65); n2=noise(N,260,4,.6); c=ramp(N,a.outputs['Fac'],(0,(.50,.385,.245)),(.5,(.60,.475,.32)),(1,(.70,.58,.42))); mx=N.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=.55; N.links.new(c.outputs[0],mx.inputs[6]); cr=ramp(N,n1.outputs[0],(.30,(.55,.48,.40)),(.62,(1,1,1))); N.links.new(cr.outputs[0],mx.inputs[7]); N.links.new(mx.outputs[2],b.inputs['Base Color']); ad=N.nodes.new('ShaderNodeMath'); ad.operation='ADD'; N.links.new(n1.outputs[0],ad.inputs[0]); N.links.new(n2.outputs[0],ad.inputs[1]); bump(N,b,ad.outputs[0],.0016,.7); STONE=m
m,N,b=mat('brass',(.78,.50,.20),.24,1.); n=noise(N,90,5); rr=ramp(N,n.outputs[0],(.3,(.16,)*3),(.75,(.36,)*3)); N.links.new(rr.outputs[0],b.inputs['Roughness']); BRASS=m
m,N,b=mat('moss',(.05,.08,.02),.95); n=noise(N,9,8,.7); c=ramp(N,n.outputs[0],(.32,(.018,.028,.007)),(.5,(.045,.066,.012)),(.72,(.11,.125,.025))); N.links.new(c.outputs[0],b.inputs['Base Color']); MOSS=m
m,N,b=mat('earth',(.020,.016,.011),.95); n=noise(N,30,8,.7); bump(N,b,n.outputs[0],.012); EARTH=m
m,N,b=mat('water',(.20,.62,.68),.03,0.,Transmission_Weight=1.,IOR=1.33); n=noise(N,13,3,.45); bump(N,b,n.outputs[0],.006,.55); WATER=m
def add(o,m,bev=0,seg=2):
    o.data.materials.append(m)
    if bev: q=o.modifiers.new('b','BEVEL'); q.width=bev; q.segments=seg; q.limit_method='ANGLE'; q.harden_normals=True; o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons))
    return o
add(mesh('stone',*join(O['stone'])),STONE,.0036,3); add(mesh('frame',*join(O['frame'])),BRASS,.0016,2)
wetn=int(WET*len(w.F)); G=w.d['gates'][:max(0,wetn-1)]; wet={w.d['start']}|{g[2] for g in G}; op={g[0] for g in G}
pl=[]
for V,F,a,i in O['plate']:
    if i in op: u=w.up(V.mean(0)); V=V+u*.072
    pl.append((V,F,a))
add(mesh('plate',*join(pl)),BRASS,.0014,2)
def lathe(prof,L,n=28):
    V=[];F=[];k=0; th=np.linspace(0,2*np.pi,n,endpoint=False)
    for p,u,_ in L:
        x=np.cross(u,[.3,.9,.2]); x/=np.linalg.norm(x); y=np.cross(u,x)
        for (rr,z) in prof: V+=[p+u*z+rr*(np.cos(t)*x+np.sin(t)*y) for t in th]
        m=len(prof)
        for j in range(m-1): F+=[(k+j*n+i,k+j*n+(i+1)%n,k+(j+1)*n+(i+1)%n,k+(j+1)*n+i) for i in range(n)]
        F.append(tuple(k+(m-1)*n+i for i in range(n))); k+=m*n
    return V,F
add(mesh('posts',*lathe([(POST,-.02),(POST,H+.001),(POST*1.10,H+.003),(POST*1.14,H+.008),(POST*1.10,H+.013),(POST*.9,H+.0145)],O['post']),[.5]*(6*28*len(O['post'])),True),STONE)
a=np.linspace(-.92,1.5707,16); add(mesh('balls',*lathe([(.0125,-.006),(.0135,-.003),(.0105,0.)]+[(max(1e-4,BALL*np.cos(t)),.0165+BALL*np.sin(t)) for t in a],[(p-u*(.016+BALL*.8-.0145),u,k) for p,u,k in O['ball']]),None,True),BRASS)
# ground
def sheet(nu,nv,f,cu,cv):
    V=[f(a/nu,b/nv) for b in range(nv+(0 if cv else 1)) for a in range(nu)]; M=nv+(0 if cv else 1); F=[(b*nu+a,b*nu+(a+1)%nu,((b+1)%M)*nu+(a+1)%nu,((b+1)%M)*nu+a) for b in range(nv) for a in range(nu)]; return V,F
bumpy=lambda p:.004*math.sin(9*p[0]+3*p[1])*math.sin(7*p[1]-4*p[2])+.003*math.sin(17*p[2]+5*p[0])
def gr(u,v):
    if w.ring: a,b=2*math.pi*u,2*math.pi*v; p=np.array([(w.R0+w.R1*math.cos(b))*math.cos(a),w.R1*math.sin(b),(w.R0+w.R1*math.cos(b))*math.sin(a)])
    else: a,b=2*math.pi*u,math.pi*min(max(v,1e-4),1-1e-4); p=np.array([math.sin(b)*math.cos(a),math.cos(b),math.sin(b)*math.sin(a)])
    return p+w.up(p)*(bumpy(p)-.004)
g=add(mesh('ground',*sheet(420,210,gr,True,w.ring),None,True),EARTH)
# moss: short tufts, only on dry fields, thicker in cushions
from scipy.spatial import cKDTree
NT=150000; 
if w.ring: u,v=r.random((2,NT))*2*np.pi; keep=r.random(NT)<(w.R0+w.R1*np.cos(v))/(w.R0+w.R1); u,v=u[keep],v[keep]; P=np.c_[(w.R0+w.R1*np.cos(v))*np.cos(u),w.R1*np.sin(v),(w.R0+w.R1*np.cos(v))*np.sin(u)]; UP=np.c_[np.cos(v)*np.cos(u),np.sin(v),np.cos(v)*np.sin(u)]
else: P=r.normal(size=(NT,3)); P/=np.linalg.norm(P,axis=1)[:,None]; UP=P.copy()
fld=cKDTree(w.C).query(P)[1]; k=np.isin(fld,list(wet),invert=True); P,UP=P[k],UP[k]
S=(np.sin(P@np.array([17,5,-9.]))+np.sin(P@np.array([-8,19,6.]))+np.sin(P@np.array([5,-11,21.])))/3; h=.011+.010*np.clip(S+.3,0,1)+r.random(len(P))*.006
t1=np.cross(UP,r.normal(size=P.shape)); t1/=np.linalg.norm(t1,axis=1)[:,None]; t2=np.cross(UP,t1); V=np.concatenate([P-t1*.0026,P+t1*.0026,P+UP*(h*.6)[:,None]+t2*.003-t1*.0015,P+UP*(h*.6)[:,None]+t2*.003+t1*.0015,P+UP*h[:,None]+t2*.008]); n=len(P); i=np.arange(n); F=np.concatenate([np.c_[i,i+n,i+3*n,i+2*n]]).tolist()+np.c_[i+2*n,i+3*n,i+4*n].tolist(); add(mesh('moss',V,F,None,True),MOSS)
# water: every wet field a lid at its level, a little under the walls
V=[];F=[];n=0
for q in wet:
    ring=[]; idx=w.F[q]
    for a,b in zip(idx,idx[1:]+idx[:1]):
        P,L=w.arc(min(a,b),max(a,b),13); P=P if a<b else P[::-1]; ring+=list(P[:-1])
    ring=np.array(ring); c=w.on(ring.mean(0)); K=9
    for j in range(1,K+1):
        for p in ring: z=w.on(c+(p-c)*j/K); V.append(z+w.up(z)*.056)
    V.append(c+w.up(c)*.056); m=len(ring)
    for j in range(K-1): F+=[(n+j*m+i,n+j*m+(i+1)%m,n+(j+1)*m+(i+1)%m,n+(j+1)*m+i) for i in range(m)]
    F+=[(n+K*m,n+(i+1)%m,n+i) for i in range(m)]; n+=K*m+1
add(mesh('water',V,F,None,True),WATER)
# light: one warm lamp from the upper left, a faint cool rim, the night
def area(loc,e,size,col):
    l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=size; l.color=col; o=bpy.data.objects.new('l',l); o.location=loc; o.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)
az,el=math.radians(AZ),math.radians(EL); D=8.2 if not w.ring else 10.2; cam=np.array([math.sin(az)*math.cos(el),math.sin(el),math.cos(az)*math.cos(el)]); rt=np.array([math.cos(az),0,-math.sin(az)]); upv=np.cross(cam,rt)
area(tuple(-3.2*rt+3.6*upv+4.6*cam),1500,1.3,(1,.82,.60)); area(tuple(4.4*rt+1.6*upv-3.4*cam),700,2.4,(.40,.58,1)); area(tuple(3.8*rt-1.4*upv+4.5*cam),170,3,(.50,.64,1))
wo=bpy.data.worlds.new('w'); sc.world=wo; wo.use_nodes=True; wo.node_tree.nodes['Background'].inputs[0].default_value=(.006,.010,.028,1); wo.node_tree.nodes['Background'].inputs[1].default_value=1.
c=bpy.data.cameras.new('c'); c.lens_unit='FOV'; c.angle=math.radians(24*16/9*.985); c.dof.use_dof=True; c.dof.focus_distance=D-.95; c.dof.aperture_fstop=1.6; o=bpy.data.objects.new('c',c); o.location=tuple(cam*D); o.rotation_euler=Vector(-cam).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o); sc.camera=o
R=sc.render; R.engine='CYCLES'; C=sc.cycles; C.samples=SP; C.use_adaptive_sampling=True; C.adaptive_threshold=.03; C.use_denoising=True; C.max_bounces=7; C.transmission_bounces=5; C.caustics_reflective=C.caustics_refractive=False; R.resolution_x=Wd; R.resolution_y=Wd*9//16; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; R.filepath=out; t1=time.time(); bpy.ops.render.render(write_still=True); print('build',round(t1-t0,1),'draw',round(time.time()-t1,1),'s')
