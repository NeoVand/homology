// two ways to measure: the bird's way and the taxi's way, laid out straight; and where the second one has its name from
import { THREE, type Shot, words, seg, win, lerp, key, clamp, V, chain, line, pebble, by, who, ground, rnd, GO, TE, VI } from './kit5';
import { City, Bird, SKY, RS } from './city';
import { cab } from './taxi';
import { E5, corner, skyline, ov } from './road';
const w = words('rulers');
/** a dark road in the plane y = 0, seen by the lights that stand along it */
const street = (s: { add: (o: any) => any }, y: number) => { const u: any = { k: { value: 0 }, x: { value: 0 }, uTime: { value: 0 }, RS: RS() }, m = new THREE.Mesh(new THREE.PlaneGeometry(40, 3.4), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 q; void main(){ q=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `uniform float k,x; varying vec2 q; ${SKY} void main(){ float e=exp(-q.y*q.y/.55), a=smoothstep(20.,6.,abs(q.x)); vec3 c=vec3(.10,.15,.34)*.30*e; float s=abs(fract(q.x+.5)-.5); c+=vec3(1.,.68,.32)*.16*exp(-(s*s*26.+pow(abs(q.y)-.52,2.)*30.)); c+=vec3(.36,.52,.95)*.20*exp(-pow((abs(q.y)-.52)/.012,2.)); gl_FragColor=vec4(c*a*k,1.); }` })); m.rotation.x = -Math.PI / 2; m.position.y = y - 0.004; m.renderOrder = 0.03; m.frustumCulled = false; s.add(m); return { m, u }; };
const ez = (t: number, a: number, b: number, e = 0.16) => { const x = clamp((t - a) / (b - a)); return (x < e ? (x * x) / (2 * e) : x > 1 - e ? 1 - e - ((1 - x) * (1 - x)) / (2 * e) : x - e / 2) / (1 - e); };
export const shots: Record<string, Shot> = {
	both: {
		a: w("so what's the right answer") - 0.4, b: w('because in manhattan') - 0.35,
		async make(s) {
			const sv = w('seven or five'), fv = w('or five'), bo = w('both of them'), tw = w('two different ways'), wb = w('what the bird measures'), eu = w('euclidean distance'), ec = w('after euclid') + 0.1, wt = w('and what the taxi measures'), mh = w('manhattan distance'), n = 4, G = new THREE.Group(); s.add(G);
			/* four across, three up, and the straight way; then every piece turns until all of them point the same way: none of them gets longer or shorter */
			const Q = Array.from({ length: 2 * n + 1 }, () => V()), W = chain(Q, false, { width: 2.6, halo: 14, tint: Array.from({ length: 2 * n }, (_, i) => (i % 2 ? 'teal' : 'gold')) as any, order: 2, bias: 0.02 }); G.add(W.mesh); const D = chain([V(), V(1)], false, { width: 2.6, halo: 14, tint: ['violet'], order: 2 }); G.add(D.mesh);
			const tk = [7, 5].map((m, j) => Array.from({ length: m + 1 }, () => { const b = pebble(V(), j ? 'violet' : 'gold', 0.036, 7); s.add(b); return b; })), y0 = -1.55, y1 = 0.62, X0 = -3.62;
			const T = ov(await cab(s, 0.98)), B = new Bird(s, 1.0), road = street(s, y0), c0 = tw + 0.55, c1 = wb + 1.2, d0 = c0, d1 = c0 + (5 / 7) * (c1 - c0) + 0.2, x7 = (t: number) => 7 * ez(t, c0, c1), x5 = (t: number) => ((t - d0) / (d1 - d0)) * 5;
			await who(s, 'euclid', { x: 1610, y: 330, w: 330, in: [ec - 0.3, 1.1], size: 48 });
			const q7 = s.tex('7', { x: 0, y: 0, s: 128, c: GO, in: [sv - 0.1, 0.5] }), q5 = s.tex('5', { x: 0, y: 0, s: 128, c: VI, in: [fv + 0.25, 0.5] }), nE = s.word('Euclidean distance', { x: 0, y: 0, s: 60, c: VI, a: 'l', in: [eu - 0.1, 0.7] }), nM = s.word('Manhattan distance', { x: 0, y: 0, s: 60, c: GO, a: 'l', in: [mh - 0.1, 0.7] });
			s.on((t) => {
				const k = seg(t, s.a, s.a + 0.7), end = 1 - seg(t, s.b - 0.75, s.b - 0.05), f = E5(t, bo - 0.35, 1.9), th = (Math.PI / 2) * (1 - f), ph = Math.atan2(3, 4) * (1 - f), v = Q[0]; s.orbit(1.5 * Math.sin(0.25 * (t - s.a)), 5, 12.9, [0, -0.25, 0]);
				v.set(lerp(-2, X0, f), lerp(-1.75, y0, f), 0); for (let i = 0; i < 2 * n; i++) { const l = i % 2 ? 3 / n : 4 / n, a = i % 2 ? th : 0; Q[i + 1].set(Q[i].x + l * Math.cos(a), Q[i].y + l * Math.sin(a), 0); } W.p1[2 * n - 1] = lerp(1, 0.4, seg(x7(t), 6.25, 6.7)); /* it goes in under the car */ W.set(Q); W.at(t, 1.05 * k * end); const p = V(lerp(-2, X0, f), lerp(-1.75, y1, f)), e = V(p.x + 5 * Math.cos(ph), p.y + 5 * Math.sin(ph)); D.set([p, e]); D.at(t, 1.05 * k * end);
				tk.forEach((R, j) => R.forEach((b, i) => { const q = seg(t, bo + 1.0 + 0.05 * i, bo + 1.5 + 0.05 * i) * (!j && i === 7 ? 1 - seg(x7(t), 6.2, 6.55) : 1) * end; b.position.set(X0 + i, j ? y1 : y0 + 0.012, 0); b.scale.setScalar(Math.max(1e-3, q)); b.fade(q); })); const rk = seg(t, bo + 0.9, bo + 2.0) * end; road.u.k.value = rk; road.u.x.value = X0 + x7(t); road.u.uTime.value = t; road.m.visible = rk > 0.003;
				const x = x7(t); T.g.position.set(X0 + x, y0, 0); T.u.k.value = 1; const tk1 = seg(t, c0 - 0.6, c0 - 0.1) * end; T.g.scale.setScalar(0.98 * Math.max(1e-3, tk1)); T.g.visible = tk1 > 0.003; T.pose(x / 0.98, 0, 0.1, (x - x7(t - 1 / 60)) / 0.98);
				const bx = x5(t); B.g.position.set(X0 + bx, y1 + 0.95 + 0.03 * Math.sin(3 * t), 0); B.g.rotation.set(0.62 + 0.1 * Math.sin(1.3 * t), 0, 0); B.at(1.6 * (t - d0), 0.6, (bx > -3.6 && bx < 12 ? 1 : 0) * end);
				/* the numbers begin beside the stairs and end beside their lines */ const a7 = s.px(V(2, -0.25)), a5 = s.px(V(-0.1, 0.05)), b7 = s.px(V(X0, y0)), b5 = s.px(V(X0, y1)); /* the seven passes below its line */ q7.q.x = lerp(a7[0] + 84, b7[0] - 150, clamp(f / 0.9)); q7.q.y = lerp(a7[1], b7[1], f) + 165 * seg(f, 0, 0.3) * (1 - seg(f, 0.84, 1)); q5.q.x = lerp(a5[0] - 90, b5[0] - 150, f); q5.q.y = lerp(a5[1] - 84, b5[1], f); by(s, nE, V(X0, y1), -6, 62); by(s, nM, V(X0, y0), -6, 74); for (const i of [q7, q5, nE, nM]) i.o = end; void TE; void win; void key; void line; void rnd;
			});
		}
	},
	// four plus three, in front of the towers
	manhattan: {
		a: w('because in manhattan') - 0.4, b: w('and there are more of them') - 0.35,
		async make(s) {
			const ra = w('the streets cross at right angles'), nb = w('and nobody drives'), sq = w("you don't need any"), si = w("it's simply four"), y = 0.03, P = [V(0, y), V(4, y), V(4, y, -3)], len = [4, 3], c0 = s.a + 0.2, c1 = sq + 0.4, d = (t: number) => 7 * ez(t, c0, c1, 0.1), pos = V();
			/* on the near side of the taxi's street the houses are low, so that nothing hides it */ const C = new City(s, { height: (i, j, q) => (j === 0 ? 0.035 + 0.02 * q : j === 1 ? 0.05 + 0.05 * q : skyline(i, j, q)), cars: 100, span: [s.a - 0.5, s.b + 0.5], avoid: (t) => { corner(P, len, d(t), 0.2, pos); return [pos.x, pos.z]; } }), T = ov(await cab(s, 0.27)), L = chain(P, false, { width: 2.6, halo: 15, tint: ['gold', 'teal'], order: 4, bias: 0.01 }); s.add(L.mesh); T.u.F.value.set(9, 22); T.u.mid.value.set(2, 0, -1.5);
			const e0 = pebble(V(0, y), 'gold', 0.05, 9); s.add(e0); const F = s.tex(`\\textcolor{${GO}}{4}\\p{p}{{}+{}}\\textcolor{${TE}}{3}\\p{e}{{}=7}`, { x: 960, y: 925, s: 128, in: [si + 0.35, 0.6], parts: { p: [si + 0.75, 0.5], e: [si + 1.25, 0.6] } }); ground(F, 150, 60); const n4 = s.tex('4', { x: 0, y: 0, s: 84, c: GO, in: [nb - 0.2, 0.6], out: [si + 0.1, 0.4] }), n3 = s.tex('3', { x: 0, y: 0, s: 84, c: TE, in: [sq - 0.2, 0.6] }); ground(n4); ground(n3); const v = V();
			s.on((t) => {
				const k = seg(t, s.a, s.a + 0.8), end = 1 - seg(t, s.b - 0.75, s.b - 0.05), u = E5(t, ra + 0.6, 4.2), x = d(t), a = corner(P, len, x, 0.2, v); T.g.position.set(v.x, 0, v.z); T.g.rotation.y = a; T.u.k.value = k * end; T.pose(x / 0.27, 0, 0, (x - d(t - 1 / 60)) / 0.27);
				/* first beside the taxi, with the towers behind it; then up, until one sees how the streets cross */ s.orbit(lerp(-27, -9, u) + 1.5 * Math.sin(0.2 * t), lerp(7.5, 47, u), lerp(2.7, 11.2, u), [lerp(v.x + 0.35, 2, u), lerp(0.42, 0, u), lerp(v.z, -1.1, u)]); s.cam.near = 0.05; s.cam.updateProjectionMatrix(); C.at(t, { k: k * end, dim: 0.2 * u });
				const e = x < 6.99 ? x - 0.1 : 7; L.p1[0] = clamp(e / 4); L.p1[1] = clamp((e - 4) / 3); L.set(); L.at(t, 1.05 * k * end); e0.fade(k * end * seg(x, 0.3, 0.7)); by(s, n4, V(2, 0, 0), 0, 74); by(s, n3, V(4, 0, -1.5), 74, 6); for (const i of [F, n4, n3]) i.o = end;
			});
		}
	}
};
