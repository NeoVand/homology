# the shared parts of film 7 learn the window of a short (once)
import re,glob
R='film/v1/src/routes/'
def rd(f): return open(R+f).read()
def wr(f,s): open(R+f,'w').write(s)
def ed(f,*q):
    s=rd(f)
    for a,b in q: assert s.count(a)>=1,(f,a[:90]); s=s.replace(a,b)
    wr(f,s)
ed('v1/tall.ts',("WIN = { on: false, X: 480, Y: 770, z: 1 }","WIN = { on: false, X: 480, Y: 770, z: 1, /** fit: portraits shrink with the picture; f is their scale */ f: 1, end: 0 }"),
 ("bg?: Back |","/** portraits shrink with the picture */ fit?: boolean; /** the scene does not end by itself: so many seconds more */ hold?: number; bg?: Back |"),
 ("WIN.z = num(o.z, t, 1);","WIN.z = num(o.z, t, 1); WIN.f = o.fit ? WIN.z : 1;"),
 ("s.a = shot.a; s.b = shot.b; let T = a;","s.a = shot.a; s.b = shot.b + (o.hold ?? 0); let T = a;"),
 ("B = o.to ?? shot.b,","B = o.to ?? shot.b + (o.hold ?? 0),"))
ed('v1/who.ts',("const it = s.word(`<img src=\"${u}\" style=\"display:block;width:${q.w}px;height:${q.w}px\">`","const f = WIN.f, it = s.word(`<img src=\"${u}\" style=\"display:block;width:${q.w * f}px;height:${q.w * f}px\">`"),("s: z, in: [t0 + 0.2","s: z * Math.min(1, f * 1.1), in: [t0 + 0.2"),("s: 0.68 * z,","s: 0.68 * z * Math.min(1, f * 1.1),"))
s=rd('v1/who.ts'); i=s.index('\n')+1; wr('v1/who.ts',"import { WIN } from './tall';\n"+s)
imp="import { WIN } from '../v1/tall';\n"
for f in glob.glob(R+'v7/s_*.ts')+[R+'v7/long.ts']:
    f=f[len(R):]; s=rd(f)
    if '[0, 253, 308][j]' in s or f=='v7/long.ts':
        s=s.replace('[0, 253, 308][j]','[0, 253, 308][j] * WIN.f').replace('i.q.y = p[1] + dy[j];','i.q.y = p[1] + dy[j] * WIN.f;')
        if f=='v7/long.ts':
            a="P.fade(k); P.room(0.86); void h;"; assert a in s; s=s.replace(a,"P.fade(WIN.on ? 0 : k); if (WIN.on) for (const it of [...A, ...B]) it.o = 0; P.room(0.86); void h;")
        wr(f,imp+s)
ed('v7/hs.ts',("float r=length((q-c.xy)/c.zw);","vec2 g=bW.z>.0?(vec2(q.x*.5625,q.y*1.7777778)-bW.xy)/bW.z+vec2(960.,540.):q; float r=length((g-c.xy)/c.zw);"),("uniform vec4 c; uniform float k; varying vec2 q; void main(){","uniform vec4 c; uniform vec3 bW; uniform float k; varying vec2 q; void main(){"),("k: { value: 0 } }, m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)","k: { value: 0 }, bW: { value: new THREE.Vector3() } }, m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)"),("u.c.value.set(x, y, a, b); u.k.value = k;","u.c.value.set(x, y, a, b); u.k.value = k; u.bW.value.set(WIN.X, WIN.Y, WIN.on ? WIN.z : 0);"))
wr('v7/hs.ts',imp+rd('v7/hs.ts'))
ed('v7/lights.ts',("new THREE.Vector2(1920, 1080)","new THREE.Vector2(...(WIN.on ? [1080, 1920] : [1920, 1080]) as [number, number])")); wr('v7/lights.ts',imp+rd('v7/lights.ts'))
