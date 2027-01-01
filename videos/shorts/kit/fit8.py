# the shared parts of film 8 learn the window of a short (once)
import re,glob
R='film/v1/src/routes/'
def end(s,i):
    d=0
    while d or s[i]!=',':
        d+=(s[i] in '{([')-(s[i] in '})]'); i+=1
    return i
p=R+'v1/tall.ts'; s=open(p).read()
if 'WB =' not in s:
    s=s.replace("export interface Back","/** the same window for the shaders of film 8 */ export const WB = { value: new THREE.Vector3(480, 770, 1) };\n/** a camera that a scene has set by itself looks through the same window */ export const lens = (c: THREE.PerspectiveCamera) => { if (!WIN.on) return; c.fov = 24; c.aspect = 16 / 9; c.setViewOffset(1920, 1080, 960 - WIN.X / WIN.z, 540 - WIN.Y / WIN.z, 1080 / WIN.z, 1920 / WIN.z); };\nexport interface Back",1)
    s=s.replace("WIN.f = o.fit ? WIN.z : 1;","WIN.f = o.fit ? WIN.z : 1; WB.value.set(WIN.X, WIN.Y, WIN.z);",1); open(p,'w').write(s)
Q='q=vec2((position.x+1.)*960.,(1.-position.y)*540.);'; N='q=(vec2((position.x+1.)*540.,(1.-position.y)*960.)-bW.xy)/bW.z+vec2(960.,540.);'
for f in sorted(glob.glob(R+'v8/*.ts')):
    s=open(f).read(); n=s.count(Q); lens=0
    if n:
        for m in list(re.finditer(re.escape(Q),s))[::-1]:
            i=s.rfind('uniforms:',0,m.start()); v=s.rfind('vertexShader:',0,m.start()); e=end(s,i+9)
            assert e and e<v,(f,s[i:i+80]); u=s[i+9:e].strip(); q=s.rfind("varying vec2 q;",0,m.start()); s=s[:m.start()]+N+s[m.end():]; s=s[:q]+'uniform vec3 bW; '+s[q:]; s=s[:i]+f'uniforms: Object.assign({u}, {{ bW: WB }})'+s[e:]
    for a in re.findall(r"c\.zoom = [^;]+; c\.updateProjectionMatrix\(\);",s): s=s.replace(a,a.replace("c.updateProjectionMatrix();","lens(c); c.updateProjectionMatrix();")); lens+=1
    if n or lens: open(f,'w').write("import { WB, lens } from '../v1/tall';\nvoid WB; void lens;\n"+s)
    print(f.split('/')[-1],n,lens,'direct cam' if re.search(r'c\.(position\.(copy|set)|lookAt)',s) else '', len(re.findall(r'\.q\.[xy] = ',s)))
