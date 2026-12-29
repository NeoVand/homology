// a cloud of points and its shadow: every portrait is a point, all we see of it is flat, and flat pictures leave squares out
import { THREE, type Shot, words, seg, win, lerp, clamp, V, line, pebble, by, ground, straight, rnd, TAU, GO, TE, VI } from './kit5';
import { Beads } from '../v4/kit4';
import { Faces } from './pic';
import { E5 } from './road';
import SH from './shadow.json';
const w = words('shadow'), C = SH.c as number[][];
/** the light on the floor, and the dark spots that the points leave in it */
class Floor {
	private u = { k: { value: 0 } }; private d = { k: { value: 0 } }; D: THREE.InstancedMesh; private M = new THREE.Matrix4(); private q = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -Math.PI / 2); private z = V(); F: THREE.Mesh;
	constructor(s: { add: (...o: any[]) => any }, public y: number, n: number, w = 16, h = 10) {
		const F = (this.F = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.u, vertexShader: `varying vec2 q; void main(){ q=(uv-.5)*vec2(${w}.,${h}.); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: 'uniform float k; varying vec2 q; void main(){ float r=length(q/vec2(1.,.9)); vec3 c=vec3(.36,.42,.86)*.62*exp(-r*r/4.2); /* a fine grain, or the soft light would show steps */ float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)+fract(sin(dot(gl_FragCoord.xy,vec2(39.3468,11.135)))*24634.6345)-1.; gl_FragColor=vec4(c+n*.011,k*exp(-r*r/7.)); }' }))); F.rotation.x = -Math.PI / 2; F.position.y = y; F.renderOrder = 1; s.add(F);
		const D = (this.D = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 28), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: this.d, vertexShader: 'varying vec2 q; void main(){ q=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: 'uniform float k; varying vec2 q; void main(){ float r=length(q); gl_FragColor=vec4(.02,.03,.085,k*.62*(1.-smoothstep(.15,1.,r))); }' }), n)); D.frustumCulled = false; D.renderOrder = 1.2; s.add(D);
	}
	set(i: number, x: number, z: number, r: number) { this.M.compose(V(x, this.y + 0.002, z), this.q, this.z.set(r, r, r)); this.D.setMatrixAt(i, this.M); }
	at(f: number, d = f) { this.u.k.value = f; this.d.k.value = d; this.D.instanceMatrix.needsUpdate = true; }
}
export const shots: Record<string, Shot> = {
	// seventy-two portraits, and every one of them is a point
	points: {
		a: w('so every portrait is a single') - 0.4, b: w('all we ever get') - 0.35,
		async make(s) {
			const pt = w('a single point'), di = w('in a space with'), cg = w("can't we just go"), W = await Faces.make(4), n = 72, iD = W.keys.indexOf('descartes'), G = new THREE.Group(); s.add(G); const B = new Beads(n, 0.05, 'gold', 'teal').add(G); s.add(W.m); const v = V(), P = C.map((c) => V(1.05 * c[1], 0.76 * c[2] - 0.42, 1.05 * c[3])), c0 = P[iD].clone();
			s.on((t) => {
				/* first he alone; when he has become a point, the others are there too, and then one flies in between them */ const go = seg(t, cg - 0.5, s.b + 1.6), k = seg(t, s.a, s.a + 0.7), end = 1 - seg(t, s.b - 0.75, s.b - 0.05); s.orbit(lerp(0, 24, go), lerp(0, 7, go), lerp(14, 9.6, go), [lerp(0, 0.2, go), lerp(0, -0.2, go), 0]);
				W.keys.forEach((_, i) => { const me = i === iD, d = rnd(i, 4), t0 = me ? pt - 0.55 : di - 0.5 + 1.5 * d, m = seg(t, t0, t0 + (me ? 1.1 : 0.9)), on = me ? k : seg(t, pt + 0.1 + 1.1 * d, pt + 0.6 + 1.1 * d), p = P[i], e = me ? E5(t, pt - 0.4, 1.5) : 1; v.set(lerp(0, p.x, e), lerp(0, p.y, e), me ? lerp(0, p.z, e) : p.z); const size = (me ? 3.4 : 0.62) * (1 - m); W.set(i, v.x, v.y, v.z, Math.max(1e-3, size), on * (1 - seg(m, 0.86, 1)) * end, me ? 0.4 : 0); const g = seg(m, 0.72, 1); B.set(i, v, g * end, me ? 0 : rnd(i, 6), me ? 1.7 : 0.8 + 0.5 * rnd(i, 7)); }); W.done(t); void c0;
			});
		}
	},
	// the cloud in the light, and what it throws on the floor
	floor: {
		a: w('all we ever get') - 0.4, b: w('so what does a shadow get wrong') - 0.35,
		make(s) {
			const ho = w('hold a cloud of points'), fl = w('and it throws'), tu = w('now turn it'), su = w('and suddenly'), n = 620, P = Array.from({ length: n }, (_, i) => { const a = TAU * rnd(i, 1), b = TAU * rnd(i, 2), r = 0.42 * Math.sqrt(rnd(i, 3)); return V((1.2 + r * Math.cos(b)) * Math.cos(a), r * Math.sin(b), (1.2 + r * Math.cos(b)) * Math.sin(a)); }), G = new THREE.Group(); s.add(G); const B = new Beads(n, 0.03, 'gold', 'teal').add(G), y0 = -1.75, F = new Floor(s, y0, n), v = V();
			const ring = [0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * TAU + 0.3; return line(s, straight(V(1.9 * Math.cos(a), 3.4, 1.9 * Math.sin(a)), V(2.1 * Math.cos(a), y0, 2.1 * Math.sin(a))), 'blue', { width: 0.7, halo: 6, soft: 0.3 }, 12); });
			s.on((t) => {
				const end = 1 - seg(t, s.b - 0.75, s.b - 0.05), f = seg(t, fl - 0.4, fl + 0.7), li = seg(t, ho + 0.3, ho + 1.5), u = E5(t, tu - 0.1, su + 1.1 - tu); s.orbit(-3 + 0.3 * (t - s.a), lerp(20, 31, seg(t, tu, su + 1.5)), lerp(14.6, 13.6, seg(t, s.a, s.b)), [0, lerp(0.62, -0.12, seg(t, fl - 1.6, fl + 1.0)), 0]);
				/* edge-on it is a blob, for us and for the light; turned flat, its shadow is a ring */ G.rotation.set(0.05 * Math.sin(0.7 * t), 0.12 * Math.sin(0.4 * (t - s.a)), Math.PI / 2 - 1.72 * u + 0.05 * Math.sin(0.9 * t)); G.position.y = 0.85 + 0.04 * Math.sin(1.1 * t); G.updateMatrixWorld(); ring.forEach((l) => l.at(t, 1, 0.24 * li * end));
				P.forEach((p, i) => { const q = seg(t, s.a + 0.15 + 0.9 * rnd(i, 5), s.a + 0.75 + 0.9 * rnd(i, 5)); B.set(i, p, q * end, rnd(i, 6), 0.7 + 0.6 * rnd(i, 7)); v.copy(p); G.localToWorld(v); F.set(i, v.x, v.z, 0.068); }); F.at(f * end);
			});
		}
	},
	// two points on one spot of the floor; and a rod that tips over: its shadow is never longer than the rod
	height: {
		a: w('so what does a shadow get wrong') - 0.4, b: w("and that's why we calculate") - 0.35,
		make(s) {
			const lo = w('look at these two'), fl = w('on the floor they lie'), up = w('but up here'), li = w('the light came straight'), he = w('and the height was'), wh = w("that's what a shadow does"), le = w('it leaves some'), so = w('so in a shadow'), cl = w('two points can look'), ne = w('but never further'), y0 = -1.7, h0 = 0.34, H = 3;
			const F = new Floor(s, y0, 2), a = pebble(V(0, y0 + h0), 'gold', 0.12, 9), b = pebble(V(0, y0 + h0 + H), 'teal', 0.12, 9); s.add(a, b); const R = line(s, () => {}, 'violet', { width: 3, halo: 17, order: 6 }, 40), S = line(s, () => {}, 'blue' as any, { width: 3.4, halo: 12, order: 2, depth: false }, 40), rays = [0, 1, 2, 3, 4, 5, 6].map((i) => { const g = (i / 7) * TAU, r = 1.25 + 0.5 * rnd(i, 2); return line(s, straight(V(r * Math.cos(g), 3.6, r * Math.sin(g)), V(r * Math.cos(g), y0, r * Math.sin(g))), 'blue', { width: 0.7, halo: 6, soft: 0.3 }, 12); }), ra = line(s, () => {}, 'blue', { width: 1.1, halo: 8, order: 3 }, 20);
			const f1 = s.tex(`\\p{r}{\\sqrt{\\textcolor{${GO}}{0}^2+\\textcolor{${TE}}{0}^2+\\textcolor{${VI}}{3}^2}}\\p{e}{{}=3}`, { x: 1370, y: 470, s: 104, in: [he + 0.5, 0.8], parts: { e: [he + 1.9, 0.6] }, out: [so - 0.4, 0.5] }), f2 = s.tex(`\\p{r}{\\sqrt{\\textcolor{${GO}}{0}^2+\\textcolor{${TE}}{0}^2}}\\p{e}{{}=0}`, { x: 1370, y: 720, s: 104, in: [le + 0.2, 0.8], parts: { e: [le + 1.2, 0.6] }, out: [so - 0.4, 0.5] });
			const nH = s.tex('3', { x: 0, y: 0, s: 92, c: VI, in: [up + 1.3, 0.6] }), rod = (t: number) => (t < so ? 0 : (Math.PI / 2) * E5(t, cl - 0.3, ne + 0.7 - cl) - 0.75 * E5(t, ne + 1.0, 2.4)), nS = s.live((t) => (H * Math.sin(rod(t))).toFixed(1), { x: 0, y: 0, s: 84, c: '#8fb0ff', in: [so + 0.3, 0.6] }), A = V(), Bp = V(), v = V();
			s.on((t) => {
				/* from straight above the two are one; then one comes down and sees the height between them */ const end = 1 - seg(t, s.b - 0.75, s.b - 0.05), k = seg(t, s.a + 0.1, s.a + 1.0), dn = E5(t, up - 0.5, 2.0), sh = E5(t, he - 0.4, 1.6) * (1 - E5(t, so - 0.5, 1.6)), lift = E5(t, s.a + 0.2, 2.2); s.orbit(lerp(-6, 9, seg(t, s.a, s.b)), lerp(lerp(30, 89.9, E5(t, lo - 1.0, 2.6)), 15, dn), lerp(13.6, 12.6, dn), [0, lerp(-0.3, 0.12, dn), 0], [lerp(0, -300, sh), 0]);
				/* the rod tips over, lies flat, and comes up again */ const th = rod(t), y = Math.cos(th), x = Math.sin(th); A.set(lerp(0, -1.5, seg(t, so - 0.3, cl + 0.6)), y0 + h0, 0); Bp.set(A.x + H * x, A.y + H * y, 0); a.position.copy(A); b.position.copy(Bp).add(v.set(0, 0, 0)); const kb = seg(t, s.a + 0.5, s.a + 1.2); a.fade(k * end); b.fade(kb * end); a.scale.setScalar(Math.max(1e-3, k)); b.scale.setScalar(Math.max(1e-3, kb)); void lift;
				const r = seg(t, up + 0.7, up + 1.7); R.lay(straight(A, Bp)); R.at(t, r, 1.05 * end); R.mesh.visible = r > 0.003; F.set(0, A.x, 0, 0.24); F.set(1, Bp.x, 0, 0.24); F.at(k * end); const sk = seg(t, so, so + 0.5) * end; S.lay(straight(V(A.x, y0 + 0.004, 0), V(Math.max(A.x + 0.002, Bp.x), y0 + 0.004, 0))); S.at(t, 1, 0.9 * sk * seg(H * x, 0.05, 0.4)); S.mesh.visible = sk > 0.003 && x > 0.01; const lk = win(t, li - 0.3, so - 0.4, 0.8, 0.8); rays.forEach((l) => l.at(t, 1, (0.10 + 0.30 * lk) * k * end)); ra.lay(straight(V(Bp.x, 3.6, 0), V(Bp.x, y0, 0))); ra.at(t, seg(t, li, li + 1.0), (0.55 * lk + 0.35 * seg(t, so, so + 0.6)) * end);
				by(s, nH, v.copy(A).lerp(Bp, 0.5), -60 * Math.cos(th), -62 * Math.sin(th)); by(s, nS, V(Math.max(A.x, (A.x + Bp.x) / 2), y0, 0), 0, 78); for (const i of [f1, f2, nH, nS]) i.o = end; ground; wh; win;
			});
		}
	},
	// the seventy-two in 784 dimensions: a shadow that turns. Descartes and Leibniz drift apart and cover each other, their distance stays the same
	turning: {
		a: w("and that's why we calculate") - 0.4, b: words('scale')("now i'd like to try") - 0.35,
		async make(s) {
			const he = w('here are our'), tu = w('turn the cloud'), tc = w('seem to touch'), bu = w('but the distance from'), st = w('stays five'), wh = w('whichever way'), W = await Faces.make(3), W2 = await Faces.make(6), iD = W.keys.indexOf('descartes'), iL = W.keys.indexOf('leibniz'), sc = 0.74, X0 = -1.3, Y0 = 0.14; s.add(W.m, W2.m); const K = line(s, () => {}, 'gold', { width: 2.8, halo: 15, order: 5, depth: false }, 40);
			const n5 = s.tex('5.004', { x: 1610, y: 470, s: 112, c: GO, in: [bu + 0.3, 0.6] }), l5 = s.word('the distance', { x: 1610, y: 565, s: 46, in: [bu + 0.4, 0.6] }), rad = Math.PI / 180, alp = (t: number) => rad * (t < tc ? lerp(58, 0, E5(t, tu - 0.3, tc + 0.35 - tu + 0.3)) : lerp(0, -90, E5(t, tc + 0.9, s.b - 0.9 - tc - 0.9))), nS = s.live((t) => (SH.d * Math.abs(Math.sin(alp(t)))).toFixed(3), { x: 1610, y: 720, s: 84, c: '#8fb0ff', in: [bu + 1.1, 0.6] }), lS = s.word('in this shadow', { x: 1610, y: 800, s: 46, c: '#8fb0ff', in: [bu + 1.2, 0.6] }), P = [V(), V()];
			s.on((t) => {
				const end = 1 - seg(t, s.b - 0.75, s.b - 0.05); s.orbit(0, 0, 14, [0, 0, 0]); const al = alp(t), be = rad * lerp(20, 75, seg(t, s.a - 1, s.b + 1)), at = (c: number[]) => [X0 + sc * (Math.cos(al) * c[1] + Math.sin(al) * c[0]), Y0 + sc * (Math.cos(be) * c[2] + Math.sin(be) * c[3])];
				/* how near to us a portrait is in the turning: only for the order in which they cover each other */ W.keys.forEach((_, i) => { const c = C[i], [x, y] = at(c), me = i === iD ? 1 : i === iL ? 0.9 : 0, d = -Math.sin(al) * c[1] + Math.cos(al) * c[0], t0 = s.a + 0.1 + 2.2 * rnd(i, 3), k = seg(t, me ? s.a + 0.1 : t0, me ? s.a + 0.7 : t0 + 0.6), hi = seg(t, bu - 0.2, bu + 0.6); const z = me ? 0.62 : 0.46; W.set(i, x, y, 0, z * lerp(0.7, 1, k), me ? 0 : k * end * (1 - 0.25 * hi), 0, 0.42 * hi); W2.set(i, x, y, 0, z * lerp(0.7, 1, k), me ? k * end : 0, 0.5 + 0.8 * hi, 0); if (me === 1) P[0].set(x, y, 0.02); else if (me) P[1].set(x, y, 0.02); void d; }); W.done(t); W2.done(t);
				const g = seg(t, bu, bu + 0.9), L = P[0].distanceTo(P[1]); K.lay(straight(P[0], P[1])); K.at(t, g, 1.1 * end); K.mesh.visible = g > 0.003 && L > 0.05; for (const i of [n5, l5, nS, lS]) i.o = end; he; st; wh; void win; void pebble; void by;
			});
		}
	}
};
