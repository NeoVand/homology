// the portraits as pictures made of tiles, at ten scales: 1, 2, 4, 7, 14, 28, 56, 112, 224 and 448 tiles on a side. Every shade is the real one (series/ep05/scales.py)
import { THREE, clamp } from './kit5';
import SC from './scales.json';
export { SC };
/** a plan of scales: [time, tiles on a side] …; between two of them the pictures melt into each other in d seconds */
export const plan = (P: [number, number][], d = 0.35) => (t: number): [number, number, number] => { let i = 0; while (i < P.length - 1 && t >= P[i + 1][0]) i++; if (i === 0) return [P[0][1], P[0][1], 0]; const k = Math.min(1, Math.max(0, (t - P[i][0]) / d)); return [P[i - 1][1], P[i][1], k * k * (3 - 2 * k)]; };
export const NS = SC.N, FACE = SC.P as string[];
const Y0 = (n: number) => { let y = 0; for (const m of [...NS].reverse()) { if (m === n) return y; y += m; } return 0; };
let mips: any, wall: any; const load = async (u: string) => { const T = await new THREE.TextureLoader().loadAsync(u); T.colorSpace = THREE.NoColorSpace; T.magFilter = T.minFilter = THREE.LinearFilter; T.generateMipmaps = false; T.flipY = false; return T; };
/** what a shade of gray looks like on the night: warm light on dark blue, the same rule for every picture */
const LOOK = `vec3 look(float g){ g=clamp(g*G,0.,1.); return mix(vec3(.026,.036,.080),vec3(.985,.955,.895),pow(g,.92))+vec3(.02,.03,.07)*(1.-g); }`;
/** one picture: face (0 Descartes, 1 Leibniz, 2 Tait, 3 Seifert, 4 Kepler, 5 Vietoris); na, nb: tiles on a side before and after, m: how far the change has gone */
export class Pic {
	m: THREE.Mesh; u: any;
	private constructor(T: any, face: number, size: number, order: number) {
		this.u = { T: { value: T }, F: { value: face }, A: { value: new THREE.Vector2(28, Y0(28)) }, B: { value: new THREE.Vector2(28, Y0(28)) }, mx: { value: 0 }, G: { value: 1.06 }, k: { value: 1 }, rim: { value: 1 }, lo: { value: new THREE.Vector3(-9, 0, 0) }, L: { value: 0 }, W: { value: new THREE.Vector3(0.5, 0.5, 1) }, uTime: { value: 0 } };
		this.m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.u, vertexShader: 'varying vec2 q; void main(){ q=(uv-.5)*1.06+.5; gl_Position=projectionMatrix*modelViewMatrix*vec4(position*1.06,1.); }', fragmentShader: `uniform sampler2D T; uniform float F,mx,G,k,rim,L,uTime; uniform vec2 A,B; uniform vec3 lo,W; varying vec2 q; ${LOOK}
			/* sharp tiles without flicker: between two tiles the change is exactly one pixel wide */
			float tile(vec2 p,vec2 N){ vec2 s=p*N.x, w=max(fwidth(q)/W.z*N.x,vec2(1e-5)), f=floor(s+.5); s=f+clamp((s-f)/w,-.5,.5); s=clamp(s,.5,N.x-.5); return texture2D(T,(vec2(F*448.,N.y)+s)/vec2(2688.,896.)).r; }
			float shade(vec2 p,vec2 N){ vec2 d=fwidth(q)/W.z/3.; float g=0.; for(int i=-1;i<2;i++) for(int j=-1;j<2;j++) g+=tile(clamp(p+vec2(float(i),float(j))*d,0.,1.),N); return g/9.; }
			/* the fine joints between the tiles show once a tile is large enough */
			float gap(vec2 p,float n){ vec2 w=fwidth(q)/W.z*n, z=abs(fract(p*n+.5)-.5)/max(w,vec2(1e-5)); float e=min(z.x,z.y), big=1./max(w.x,w.y); return (1.-smoothstep(.35,1.35,e))*smoothstep(5.,13.,big)*step(1.5,n); }
			void main(){ vec2 p=vec2(q.x,1.-q.y), a=abs(q-.5)*2.; float w=max(fwidth(q.x),1e-5)*2., R=.030; vec2 d=a-(1.-R); float s=length(max(d,0.))+min(max(d.x,d.y),0.)-R, in_=1.-smoothstep(-w,w,s); p=W.xy+(clamp(p,0.,1.)-.5)/W.z; float g=mix(shade(p,A),shade(p,B),mx), j=mix(gap(p,A.x),gap(p,B.x),mx);
			vec3 c=look(g); c=mix(c,vec3(.030,.042,.095),j*.80); vec2 t=floor(p*A.x), z=abs(t-lo.xy); c+=vec3(1.,.82,.45)*lo.z*step(max(z.x,z.y),.5)*(.30+.30*g)*(1.-j); float e=exp(-pow((s+1.6*w)/(1.3*w),2.)); c=mix(c,vec3(.55,.66,1.)*(.62+.25*sin(3.*q.x+2.*q.y-.8*uTime)),e*rim*.8); c+=vec3(1.,.86,.55)*L*e; float gl=exp(-max(s,0.)/.012)*(1.-in_)*smoothstep(.055,.03,s)*(.16*rim+.5*L);
			float al=max(in_,gl)*k; if(al<.003) discard; gl_FragColor=vec4(mix(vec3(.45,.56,1.),c,in_),al); }` })); this.m.renderOrder = order; this.m.frustumCulled = false;
	}
	static async make(face: number, size = 2.5, order = 2) { mips ??= load('/v5/mips.png'); return new Pic(await mips, face, size, order); }
	/** which scale: from na to nb, m = 0 … 1 */
	scale(na: number, nb = na, m = 0) { this.u.A.value.set(na, Y0(na)); this.u.B.value.set(nb, Y0(nb)); this.u.mx.value = m; return this; }
	/** one tile lights up: column, row, strength */
	tile(c: number, r: number, k: number) { this.u.lo.value.set(c, r, k); return this; }
	/** the panel stays, and in it the picture comes closer: middle (from the top left, 0 … 1) and how many times */
	look(x: number, y: number, z: number) { const h = 0.5 / z, c = (v: number) => Math.min(1 - h, Math.max(h, v)); this.u.W.value.set(c(x), c(y), z); return this; }
	face(i: number) { this.u.F.value = i; return this; }
	at(t: number, k = 1) { this.u.uTime.value = t; this.u.k.value = clamp(k); this.m.visible = k > 0.003; return this; }
}
/** all seventy-two portraits, each a small picture of tiles, in one go. Scales 28, 14, 7, 4, 2, 1 */
const WN = [28, 14, 7, 4, 2, 1], WY = WN.map((_, i) => WN.slice(0, i).reduce((a, b) => a + 6 * b, 0));
export class Faces {
	m: THREE.InstancedMesh; u: any; keys = SC.keys as string[]; n = 72; private a: THREE.InstancedBufferAttribute; private M = new THREE.Matrix4(); private z = new THREE.Vector3(); private q = new THREE.Quaternion();
	private constructor(T: any, order: number) {
		const g = new THREE.PlaneGeometry(1.08, 1.08); this.a = new THREE.InstancedBufferAttribute(new Float32Array(72 * 3), 3); g.setAttribute('bk', this.a); this.u = { T: { value: T }, A: { value: new THREE.Vector2(28, 0) }, B: { value: new THREE.Vector2(28, 0) }, mx: { value: 0 }, G: { value: 1.06 }, uTime: { value: 0 } };
		this.m = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.u, vertexShader: 'attribute vec3 bk; varying vec3 K; varying vec2 q; varying vec2 I; void main(){ K=bk; q=(uv-.5)*1.08+.5; float i=float(gl_InstanceID); I=vec2(mod(i,12.),floor(i/12.)); gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: `uniform sampler2D T; uniform float mx,G,uTime; uniform vec2 A,B; varying vec3 K; varying vec2 q,I; ${LOOK}
			float tile(vec2 p,vec2 N){ vec2 s=p*N.x, w=max(fwidth(q)*N.x,vec2(1e-5)), f=floor(s+.5); s=f+clamp((s-f)/w,-.5,.5); s=clamp(s,.5,N.x-.5); return texture2D(T,(vec2(I.x*N.x,N.y+I.y*N.x)+s)/vec2(336.,336.)).r; }
			float shade(vec2 p,vec2 N){ vec2 d=fwidth(q)/3.; float g=0.; for(int i=-1;i<2;i++) for(int j=-1;j<2;j++) g+=tile(clamp(p+vec2(float(i),float(j))*d,0.,1.),N); return g/9.; }
			void main(){ if(K.x<.003) discard; vec2 p=vec2(q.x,1.-q.y), a=abs(q-.5)*2.; float w=max(fwidth(q.x),1e-5)*2., R=.07; vec2 d=a-(1.-R); float s=length(max(d,0.))+min(max(d.x,d.y),0.)-R, in_=1.-smoothstep(-w,w,s), g=mix(shade(p,A),shade(p,B),mx); vec3 c=look(g); float e=exp(-pow((s+1.3*w)/(1.2*w),2.)); c=mix(c,vec3(.45,.56,.98)*(.55+.2*sin(I.x+2.*I.y-.8*uTime)),e*.75); c+=vec3(1.,.84,.5)*K.y*e; c*=1.-.72*K.z; float al=in_*K.x; if(al<.003) discard; gl_FragColor=vec4(c,al); }` }), 72); this.m.frustumCulled = false; this.m.renderOrder = order;
	}
	static async make(order = 2) { wall ??= load('/v5/wall.png'); return new Faces(await wall, order); }
	scale(na: number, nb = na, m = 0) { const y = (n: number) => WY[WN.indexOf(n)]; this.u.A.value.set(na, y(na)); this.u.B.value.set(nb, y(nb)); this.u.mx.value = m; return this; }
	/** place, size, strength, a golden rim, and how far it steps back into the dark */
	set(i: number, x: number, y: number, z: number, size: number, k = 1, gold = 0, dim = 0) { this.M.compose(new THREE.Vector3(x, y, z), this.q, this.z.setScalar(Math.max(1e-4, size))); this.m.setMatrixAt(i, this.M); this.a.setXYZ(i, k, gold, dim); }
	done(t: number) { this.u.uTime.value = t; this.m.instanceMatrix.needsUpdate = this.a.needsUpdate = true; }
}
/** the differences of 784 tiles as flat squares with exact sides */
export class Rects {
	m: THREE.InstancedMesh; private a: THREE.InstancedBufferAttribute; private M = new THREE.Matrix4();
	constructor(public n: number) { const g = new THREE.PlaneGeometry(1, 1); this.a = new THREE.InstancedBufferAttribute(new Float32Array(4 * n), 4); g.setAttribute('bk', this.a); this.m = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'attribute vec4 bk; varying vec4 B; varying vec2 q; void main(){ B=bk; q=uv; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: 'varying vec4 B; varying vec2 q; void main(){ if(B.y<.004) discard; vec2 d=min(q,1.-q)*B.zw; float e=min(d.x,d.y), rim=exp(-e/.007); vec3 c=mix(mix(vec3(.45,.42,.98),vec3(1.,.46,.62),smoothstep(.0,.45,B.x)),vec3(1.,.80,.42),smoothstep(.45,.95,B.x)); vec3 C=mix(vec3(.045,.05,.13),c,.30+.42*B.x)*(.84+.22*q.y)+c*rim*(.30+.30*B.x); gl_FragColor=vec4(C,B.y); }' }), n); this.m.frustumCulled = false; this.m.renderOrder = 3; }
	set(i: number, x: number, y: number, a: number, b: number, l: number, k: number) { this.M.makeScale(Math.max(1e-4, a), Math.max(1e-4, b), 1); this.M.setPosition(x, y, 0.02); this.m.setMatrixAt(i, this.M); this.a.setXYZW(i, l, k, a, b); }
	done() { this.m.instanceMatrix.needsUpdate = this.a.needsUpdate = true; }
}
/** one tile, very large: a flat patch in exactly one shade */
export class Patch {
	m: THREE.Mesh; u: any;
	constructor(size = 0.8, order = 4) { this.u = { g: { value: 0.5 }, G: { value: 1.06 }, k: { value: 1 }, uTime: { value: 0 } }; this.m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.u, vertexShader: 'varying vec2 q; void main(){ q=(uv-.5)*1.12+.5; gl_Position=projectionMatrix*modelViewMatrix*vec4(position*1.12,1.); }', fragmentShader: `uniform float g,G,k,uTime; varying vec2 q; ${LOOK} void main(){ vec2 a=abs(q-.5)*2.; float w=max(fwidth(q.x),1e-5)*2., R=.05; vec2 d=a-(1.-R); float s=length(max(d,0.))+min(max(d.x,d.y),0.)-R, in_=1.-smoothstep(-w,w,s), e=exp(-pow((s+1.6*w)/(1.4*w),2.)), gl=exp(-max(s,0.)/.03)*(1.-in_)*smoothstep(.115,.06,s)*.3; vec3 c=look(g)*(.96+.06*q.y); c=mix(c,vec3(.58,.68,1.)*(.8+.2*sin(3.*q.x+2.*q.y-.8*uTime)),e*.8); float al=max(in_,gl)*k; if(al<.003) discard; gl_FragColor=vec4(mix(vec3(.45,.56,1.),c,in_),al); }` })); this.m.renderOrder = order; }
	at(t: number, g: number, k: number) { this.u.uTime.value = t; this.u.g.value = g; this.u.k.value = clamp(k); this.m.visible = k > 0.003; return this; }
}
