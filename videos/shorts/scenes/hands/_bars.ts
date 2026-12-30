// Gauss, a hundred columns, and a sign for a long sum
import { THREE, type Shot, words, seg, win, lerp, key, clamp, TAU } from '../v1/eng';
import { who } from '../v1/who';
import { V, line, pin } from '../v3/kit3';
import { color, type PaletteName } from '$lib/three/materials';
const w = words('gauss');
/** a row of standing bars in the film's glass, all in one go: bar i reaches from y0 to y1 */
export class Bars {
	m: THREE.InstancedMesh; private A: THREE.InstancedBufferAttribute; private M = new THREE.Matrix4(); private q = new THREE.Quaternion(); u: any;
	constructor(public n: number, public p: number, public d: number, c: PaletteName | null, hue = 0) {
		const g = new THREE.BoxGeometry(1, 1, 1); this.A = new THREE.InstancedBufferAttribute(new Float32Array(3 * n), 3); g.setAttribute('kq', this.A); this.u = { T: { value: color(c ?? 'violet').convertLinearToSRGB() }, mx: { value: c ? 1 : 0 }, hue: { value: hue } };
		this.m = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ transparent: true, uniforms: this.u, vertexShader: 'attribute vec3 kq; varying vec3 K,N,P,O; void main(){ K=kq; O=position; mat4 I=modelMatrix*instanceMatrix; N=normalize(mat3(modelMatrix)*normal); vec4 w=I*vec4(position,1.); P=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }', fragmentShader: `uniform vec3 T; uniform float mx,hue; varying vec3 K,N,P,O; vec3 film(float t){ return .52+.48*cos(6.28318*(t+vec3(.02,.36,.62))); }
		void main(){ if(K.x<.004) discard; vec3 n=normalize(N),v=normalize(cameraPosition-P),L=normalize(vec3(.45,.85,.55)); float dv=clamp(dot(n,v),0.,1.),fr=pow(1.-dv,2.2),df=.5+.5*dot(n,L); float ex=1.-abs(O.x)*2.; float rim=exp(-ex/.35)*step(.5,abs(n.z)); vec3 sh=film(hue+.1+.7*(1.-dv)+.1*P.y+.06*P.x); vec3 a=mix(vec3(.05,.08,.2),vec3(.16,.22,.52),df)+sh*(.14+.3*rim+.5*fr); vec3 t2=T*T; vec3 b=mix(vec3(.10,.08,.13),T,.62)*(.42+.55*df)+T*rim*.22+mix(T,sh,.4)*fr*.4+sh*vec3(.16,.09,.12)*(.5+rim); vec3 c=mix(a,b,mx)+mix(sh,vec3(1.,.86,.6),.6)*K.y*(.35+.5*rim); gl_FragColor=vec4(c*mix(.5,1.,K.x),K.x); }` }), n); this.m.frustumCulled = false; this.m.renderOrder = 2;
	}
	set(i: number, x: number, y0: number, y1: number, k = 1, hot = 0, z = 0) { this.M.compose(V(x, (y0 + y1) / 2, z), this.q, V(this.p * 0.86, Math.max(1e-4, y1 - y0), this.d)); this.m.setMatrixAt(i, this.M); this.A.setXYZ(i, y1 - y0 < 1e-3 ? 0 : k, hot, 0); this.m.instanceMatrix.needsUpdate = this.A.needsUpdate = true; }
}
export const shots: Record<string, Shot> = {
	// 25 · Gauss
	gauss: {
		a: w("there's a story") - 0.45, b: w('one plus a hundred is') - 0.45,
		async make(s) {
			const fr = w('the friend who wrote'), an = w('and he put the answer'), ev = w('it was every number'); await who(s, 'gauss', { x: 560, y: 455, w: 620, in: [s.a + 0.3, 1.4], size: 60 });
			const n = 40, B = new Bars(n, 0.108, 0.14, null, 0.02); s.add(B.m); s.tex('1+2+3+\\cdots+100', { x: 1390, y: 850, s: 78, in: ev - 0.1 }); void fr; void an;
			s.on((t) => { s.orbit(-7 + 0.25 * (t - s.a), 7, 14); for (let i = 0; i < n; i++) { const g = seg(t, s.a + 1.6 + 0.09 * i, s.a + 2.3 + 0.09 * i), h = 0.07 * (i + 1), dv = ((Math.max(0, t - s.a - 5.3) * 7) % 62) - 11 - i, /* the light comes in from outside and leaves again on the other side */ wv = Math.exp((-dv * dv) / 10); B.set(i, 0.32 + 0.108 * i, -1.15, -1.15 + h * g, g, 0.5 * wv); } });
		}
	},
	// 26 · a hundred columns, a hundred and one high
	pairs: {
		a: w('one plus a hundred is') - 0.4, b: w("and there's a sign") - 0.4,
		make(s) {
			const t2 = w('two plus ninety nine'), so = w('and so it goes on'), two = w('two staircases again'), hun = w('a hundred columns'), high = w('is a hundred and one high'), mul = w("that's ten thousand"), hf = w('and half of it'), n = 100, u = 0.0425, A = new Bars(n, u, 0.12, null, 0.02), B = new Bars(n, u, 0.12, 'gold'); s.add(A.m); s.add(B.m); const X = 0, Y = -0.1 - 50.5 * u;
			const T = (i: number) => (i === 0 ? s.a + 0.7 : i === 1 ? t2 + 0.3 : so + 0.2 + 0.024 * (i - 2)), q = 960; [['1+100=101', s.a + 0.6], ['2+99=101', t2 + 0.2], ['3+98=101', so + 0.2], ['\\vdots', so + 0.9], ['100+1=101', so + 1.6]].forEach(([f, x], i) => s.tex(f as string, { x: q, y: 1036 + 70 * i + (i === 4 ? 24 : 0), s: 66, in: x as number, out: [mul - 0.7, 0.6] }));
			s.tex('100\\cdot101=10\\,100', { x: q, y: 1075, s: 92, in: mul - 0.1 }); s.tex('\\frac{10\\,100}{2}\\p{a}{{}=\\p{g}{5050}}', { x: q, y: 1262, s: 92, in: hf - 0.1, parts: { a: hf + 0.6 }, tint: { g: ['var(--gold)', 0] } }); void two; void hun;
			s.on((t) => { const m = seg(t, mul - 1, mul + 0.6); s.orbit(-10 + 0.3 * (t - s.a), 6, 14, [0, 0, 0]); void m; for (let i = 0; i < n; i++) { const x = X + (i - 49.5) * u, a = seg(t, s.a - 3.7 + 0.012 * i, s.a - 2.9 + 0.012 * i), g = seg(t, T(i), T(i) + 0.7), h = (i + 1) * u, fall = 0.9 * (1 - g), hot = clamp(1 - Math.abs(t - T(i) - 0.5) / 0.7) + 0.35 * win(t, high + 0.012 * i, high + 0.4 + 0.012 * i, 0.3, 0.4), dimA = 0; void dimA; A.set(i, x, Y, Y + h, a, 0.6 * hot); B.set(i, x, Y + h + fall, Y + 101 * u + fall, g, 0.6 * hot); } });
		}
	},
	// 27 · the sign for a long sum
	sigma: {
		a: w("and there's a sign") - 0.4, b: words('hundred')('so back to tuesday') - 0.45,
		make(s) {
			const gr = w("it's a greek s"), lo = w('below it'), hi = w('above it'), nx = w('and next to it'), n = 100, u = 0.084, A = new Bars(n, u, 0.12, null, 0.02); s.add(A.m);
			s.tex('\\mathop{\\p{s}{\\displaystyle\\sum}}\\limits_{\\p{b}{k=1}}^{\\p{c}{100}}\\p{d}{k}\\p{e}{{}=5050}', { x: 960, y: 400, s: 160, in: gr - 0.4, parts: { s: { in: gr - 0.4 }, b: { in: lo + 0.2, c: 'var(--gold)' }, c: { in: hi + 0.2, c: 'var(--gold)' }, d: { in: nx + 0.2 }, e: { in: w("what we're adding", true) + 0.3 } } });
			s.on((t) => { s.orbit(0, 8, 14.4); const run = key(t, [[lo + 0.6, 0], [hi + 0.3, 24], [hi + 1.4, 100]]); for (let i = 0; i < n; i++) { const a = seg(t, s.a + 0.006 * i, s.a + 0.7 + 0.006 * i), on = clamp(run - i), tip = clamp(1 - Math.abs(run - i - 0.5) / 2.5) * clamp(run / 3) * clamp((100 - run) / 6); A.set(i, (i - 49.5) * u, -2.3, -2.3 + 0.0165 * (i + 1) * a, a * (0.35 + 0.65 * Math.max(on, 1 - seg(t, lo - 0.3, lo + 0.4))), 0.25 * on + 0.75 * tip); } });
		}
	}
};
void line; void pin; void TAU;
