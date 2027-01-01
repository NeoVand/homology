// a chessboard made of 64 single squares, so that any of them can be sawn off, counted or carried away; and ivory dominoes that lie on it. All of them are instances of one body: one drawing, no flicker
import { THREE } from './kit';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export type Host = { add: (o: any) => any };
/** the middle of square (file i, rank j), from 0; a1 in front on the left. One square = one unit */
export const at = (i: number, j: number, y = 0) => new THREE.Vector3(-3.5 + i, y, 3.5 - j);
export const isDark = (i: number, j: number) => (i + j) % 2 === 0;
const LIGHT = `vec3 KEY=normalize(vec3(-.42,.80,.46)); vec3 FIL=normalize(vec3(.75,.30,.45));`;
const VERT = (extra = '', body = '') => `attribute vec4 st; varying vec3 N,E,L,Nl; varying vec4 S; ${extra} void main(){ S=st; L=position; Nl=normal; mat4 M=modelMatrix*instanceMatrix; ${body} N=normalize(mat3(M)*normal); vec4 w=M*vec4(position,1.); E=cameraPosition-w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const q0 = new THREE.Quaternion(), m0 = new THREE.Matrix4(), s1 = new THREE.Vector3(1, 1, 1), up = new THREE.Vector3(0, 1, 0);
export const H = 0.34;
/** state of one thing: st = (kind, glow, hue of the glow: 0 rose, 1 gold, 2 teal, there: 0…1) */
function bodies(g: Host, geo: THREE.BufferGeometry, n: number, vs: string, fs: string, order: number) {
	const st = new THREE.InstancedBufferAttribute(new Float32Array(4 * n), 4), u = { k: { value: 0 }, lum: { value: 1 } }; st.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('st', st);
	const mk = (pre: boolean) => { const m = new THREE.InstancedMesh(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: true, colorWrite: !pre, depthFunc: pre ? THREE.LessDepth : THREE.LessEqualDepth, uniforms: u, vertexShader: vs, fragmentShader: pre ? 'varying vec4 S; void main(){ if(S.w<.004) discard; gl_FragColor=vec4(0.); }' : fs }), n); m.frustumCulled = false; m.renderOrder = order - (pre ? 0.1 : 0); g.add(m); return m; };
	const pre = mk(true), m = mk(false); pre.instanceMatrix = m.instanceMatrix;
	return { m, u, st, set(i: number, p: THREE.Vector3, q: THREE.Quaternion = q0, s: THREE.Vector3 = s1, there = 1, glow = 0, hue = 1, kind?: number) { m.setMatrixAt(i, m0.compose(p, q, s)); if (kind !== undefined) st.array[4 * i] = kind; st.array[4 * i + 1] = glow; st.array[4 * i + 2] = hue; st.array[4 * i + 3] = there; }, draw(k: number, lum = 1) { u.k.value = k; u.lum.value = lum; m.visible = pre.visible = k > 0.003; m.instanceMatrix.needsUpdate = true; st.needsUpdate = true; } };
}
const HUE = `vec3 hue(float h){ return h<.5?vec3(.98,.42,.62):h<1.5?vec3(1.,.74,.34):vec3(.30,.90,.84); }`;
/** n squares of the board; kind 1 = light, 0 = dark */
export function squares(g: Host, n = 64, order = 8) {
	const fs = `uniform float k,lum; varying vec3 N,E,L,Nl; varying vec4 S; ${LIGHT} ${HUE} float h1(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float no(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
	 void main(){ if(S.w<.004) discard; vec3 n=normalize(N),e=normalize(E); float top=step(.9,Nl.y); vec2 p=L.xz; float v=no(p*3.1+S.x*9.+floor(gl_InstanceV)*3.7)*.6+no(p*7.+gl_InstanceV*5.)*.4; vec3 dark=vec3(.050,.082,.205)*(.8+.5*v), pale=vec3(.50,.53,.70)*(.80+.30*v), b=mix(dark,pale,S.x); float d=max(0.,dot(n,KEY)),d2=max(0.,dot(n,FIL)),r=pow(1.-max(0.,dot(n,e)),3.); vec3 c=b*(.30+.95*d+.25*d2); c+=vec3(.50,.66,1.)*r*.24; c+=vec3(1.,.97,.9)*pow(max(0.,dot(n,normalize(KEY+e))),60.)*mix(.30,.16,S.x);
	  /* a thin golden seam along the upper edge */ float m=max(abs(p.x),abs(p.y)), w=fwidth(m)+1e-5; float seam=smoothstep(.462-w,.462+w,m)*(1.-smoothstep(.484-w*.5,.484+w,m))*top; c=mix(c,vec3(.95,.72,.36)*(.35+.75*d),seam*.85);
	  vec3 hu=hue(S.z); float in_=top*(1.-smoothstep(.0,.52,m-.0)*.55); c=mix(c,hu*(.34+.66*in_)*(.62+.38*mix(.7,1.,S.x)),clamp(S.y,0.,1.)*mix(.35,.86,top)); gl_FragColor=vec4(c*lum,k*S.w); }`.replaceAll('gl_InstanceV', 'I');
	const B = bodies(g, new RoundedBoxGeometry(0.985, H, 0.985, 3, 0.03), n, VERT('flat varying float I;', 'I=float(gl_InstanceID);'), fs.replace('uniform float k,lum;', 'uniform float k,lum; flat varying float I;'), order);
	return B;
}
/** the board in its usual place: for every square (i, j) an index */
export const ix = (i: number, j: number) => 8 * j + i;
export const TH = 0.20;
/** n dominoes, lying; their length goes along x. They lie with their underside at the height of the place */
export function tiles(g: Host, n = 32, order = 12) {
	const pip = new THREE.InstancedBufferAttribute(new Float32Array(2 * n), 2); for (let i = 0; i < n; i++) { pip.array[2 * i] = 1 + ((i * 5 + 2) % 6); pip.array[2 * i + 1] = 1 + ((i * 11 + 4) % 6); }
	const fs = `uniform float k,lum; varying vec3 N,E,L,Nl; varying vec4 S; flat varying vec2 P; ${LIGHT} ${HUE} float dot_(vec2 p,vec2 c){ float d=length(p-c),f=fwidth(d)*.9+1e-5; return 1.-smoothstep(.070-f,.070+f,d); } float eye(vec2 p,float n){ float a=0.,q=.235; if(n==1.||n==3.||n==5.) a=max(a,dot_(p,vec2(0.))); if(n>=2.) a=max(a,max(dot_(p,vec2(-q,q)),dot_(p,vec2(q,-q)))); if(n>=4.) a=max(a,max(dot_(p,vec2(q,q)),dot_(p,vec2(-q,-q)))); if(n==6.) a=max(a,max(dot_(p,vec2(0.,q)),dot_(p,vec2(0.,-q)))); return a; }
	 void main(){ if(S.w<.004) discard; vec3 n=normalize(N),e=normalize(E); float d=max(0.,dot(n,KEY)),d2=max(0.,dot(n,FIL)),r=pow(1.-max(0.,dot(n,e)),3.); float top=step(.9,Nl.y); vec3 iv=mix(vec3(.80,.74,.64),vec3(.97,.93,.85),.5+.5*sin(L.x*3.1+L.z*2.)); vec2 p=L.xz; float in_=top*(p.x<0.?eye(p+vec2(.475,0.),P.x):eye(p-vec2(.475,0.),P.y)); float w=fwidth(p.x)*.9+1e-5,b=top*(1.-smoothstep(.011-w,.011+w,abs(p.x)))*(1.-step(.34,abs(p.y))); vec3 c=iv*(.20+.80*d+.20*d2)*mix(vec3(.72,.80,1.),vec3(1.),.35+.65*d); c=mix(c,vec3(.055,.085,.20)*(.5+.9*d),in_); c=mix(c,vec3(.80,.58,.28)*(.35+.8*d),b); c+=vec3(.55,.68,1.)*r*.18+vec3(1.)*pow(max(0.,dot(n,normalize(KEY+e))),52.)*.20; c=mix(c,hue(S.z)*(.35+.65*d),clamp(S.y,0.,1.)*(1.-in_*.6)); gl_FragColor=vec4(c*lum,k*S.w); }`;
	const geo = new RoundedBoxGeometry(1.90, TH, 0.92, 4, 0.05); geo.translate(0, TH / 2, 0); geo.setAttribute('pip', pip); const B = bodies(g, geo, n, VERT('attribute vec2 pip; flat varying vec2 P;', 'P=pip;'), fs, order);
	/* the soft shadow that each one throws on what lies below: wider and weaker the higher it hangs */
	const sg = new THREE.PlaneGeometry(1, 1); sg.rotateX(-Math.PI / 2); const sh = new THREE.InstancedBufferAttribute(new Float32Array(2 * n), 2); sh.setUsage(THREE.DynamicDrawUsage); sg.setAttribute('sh', sh); const su = { k: { value: 0 } }, SM = new THREE.InstancedMesh(sg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: su, vertexShader: 'attribute vec2 sh; varying vec2 P,S; void main(){ S=sh; vec2 e=vec2(.95,.46)+.55+.5*sh.x; P=position.xz*2.*e; gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position.x*2.*e.x,0.,position.z*2.*e.y,1.); }', fragmentShader: 'uniform float k; varying vec2 P,S; void main(){ float b=.07+.42*S.x; vec2 q=abs(P)-vec2(.90,.42); float d=length(max(q,0.))+min(max(q.x,q.y),0.); float a=(1.-smoothstep(-b,b*1.25,d))*.62/(1.+1.9*S.x); gl_FragColor=vec4(.004,.006,.022,a*S.y*k); }' }), n); SM.frustumCulled = false; SM.renderOrder = order - 1; g.add(SM);
	const yaw = new THREE.Quaternion(), tl = new THREE.Quaternion(), P0 = new THREE.Vector3(), zz = new THREE.Vector3(0, 0, 1);
	return { B, /** lie at p (its underside), turned by a; h: height above what it lies over (for the shadow); tip: leaning */ set(i: number, p: THREE.Vector3, a = 0, there = 1, o: { floor?: number; glow?: number; hue?: number; tip?: number; s?: number; sh?: number } = {}) { yaw.setFromAxisAngle(up, a); if (o.tip) yaw.multiply(tl.setFromAxisAngle(zz, o.tip)); const s = o.s ?? 1; B.set(i, p, yaw, P0.set(s, s, s).clone(), there, o.glow ?? 0, o.hue ?? 1, 0); const f = o.floor ?? 0; yaw.setFromAxisAngle(up, a); SM.setMatrixAt(i, m0.compose(P0.set(p.x, f + 0.006, p.z), yaw, s1)); sh.array[2 * i] = Math.max(0, p.y - f); sh.array[2 * i + 1] = there * (o.sh ?? 1); }, draw(k: number, lum = 1) { B.draw(k, lum); su.k.value = k; SM.visible = k > 0.003; SM.instanceMatrix.needsUpdate = true; sh.needsUpdate = true; } };
}
/** a domino over two neighbouring squares: middle and turn */
export const over = (a: [number, number], b: [number, number], y = 0): [THREE.Vector3, number] => [at(a[0], a[1], y).add(at(b[0], b[1], y)).multiplyScalar(0.5), a[1] === b[1] ? 0 : Math.PI / 2];
/* ── ways to lay them ─────────────────────────────────────────────── */
export type Sq = [number, number]; export type Dom = [Sq, Sq];
export function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** as many dominoes as fit on these squares (a matching, found by growing paths) */
export function match(free: Sq[], seed = 1): Dom[] {
	const R = rng(seed), K = new Map(free.map((q) => [q.join(), q])), L = free.filter(([i, j]) => !isDark(i, j)), nb = (q: Sq) => ([[1, 0], [0, 1], [-1, 0], [0, -1]] as Sq[]).map(([a, b]) => K.get([q[0] + a, q[1] + b].join())).filter((x): x is Sq => !!x).sort(() => R() - 0.5), M = new Map<string, Sq>();
	const grow = (q: Sq, seen: Set<string>): boolean => { for (const d of nb(q)) { const k = d.join(); if (seen.has(k)) continue; seen.add(k); const o = M.get(k); if (!o || grow(o, seen)) { M.set(k, q); return true; } } return false; }; for (const q of [...L].sort(() => R() - 0.5)) grow(q, new Set()); return [...M].map(([k, q]) => [q, K.get(k)!]);
}
/** a closed walk through all 64 squares */
export const WALK: Sq[] = [...Array.from({ length: 8 }, (_, i) => (i % 2 === 0 ? [1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1]).map((j): Sq => [i, j])).flat(), ...Array.from({ length: 8 }, (_, i): Sq => [7 - i, 0])];
