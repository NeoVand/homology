// calculating with addresses: walks that add up, a straight line as a mixture, and a ball that walks into a cube
import { THREE, type Shot, words, seg, win, lerp, key, clamp, TAU } from '../v1/eng';
import { Board, Path, V, addr, by, line, straight, pebble, Beads, GO, TE, rnd } from './kit4';
import { geoOf, weld } from '../v1/kit';
import { lamp } from '../v3/kit3';
import { dart } from '../v2/parts';
import { glassMesh } from '$lib/three/materials';
const w = words('walk'), wa = words('ask');
export const shots: Record<string, Shot> = {
	add: {
		a: w('how do you calculate with addresses') - 0.4, b: w('and how do you walk in a straight line') - 0.35,
		make(s) {
			const g3 = w('go three across'), u1 = w('and one up'), b1 = w('then one back'), u2 = w('and two up add'), a1 = w('add the first numbers'), a2 = w('and add the second ones'), en = w('two three'), kn = w('and you know where') + 0.3, B = new Board(s, { X: [-3, 5], Y: [0, 3], u: 0.98, size: 40 }), P = (x: number, y: number) => B.P(x, y, 0.13), W = new Path(B.g, [P(0, 0), P(1, 0), P(2, 0), P(3, 0), P(3, 1), P(2, 1), P(2, 2), P(2, 3)], [g3 - 0.1, g3 + 0.35, g3 + 0.8, u1, b1 + 0.1, u2 - 0.1, u2 + 0.4], ['gold', 'gold', 'gold', 'teal', 'gold', 'teal', 'teal'], 0.5, 0.28, 0.1, 1.9);
			const h = 0.16, arrow = (a: THREE.Vector3, b: THREE.Vector3, c: any) => { const d = b.clone().sub(a), l = d.length(), e = a.clone().addScaledVector(d, 1 - 0.2 / l), L = line(B.g, straight(a, e), c, { width: 3, halo: 17, waves: 0.4 }, 40), t = dart(e, d, V(0, 1, 0), c, 0.3); B.g.add(t); return (time: number, k: number, o = 1) => { L.at(time, k, 1.25 * o); (t.material as any).opacity = seg(k, 0.75, 1) * o; t.visible = k * o > 0.01; t.position.copy(a).lerp(e, Math.min(1, k)); }; }, q = (x: number, y: number) => B.P(x, y, h);
			const A1 = arrow(q(0, 0), q(3, 1), 'blue'), A2 = arrow(q(3, 1), q(2, 3), 'violet'), A3 = arrow(q(0, 0), q(2, 3), 'gold'), F = s.tex(`\\p{a}{${addr(3, 1)}}\\p{b}{\\;+\\;${addr('-1', 2)}}\\p{c}{\\;=\\;(}\\p{d}{\\textcolor{${GO}}{2}}\\p{e}{,\\,}\\p{f}{\\textcolor{${TE}}{3}}\\p{g}{)}`, { x: 960, y: 945, s: 88, parts: { a: u1 + 0.4, b: u2 + 0.7, c: kn, d: kn, e: kn, f: kn, g: kn } }); /* first the first numbers are read, then the second ones: the others step back meanwhile */ const num = [...F.el.querySelectorAll<HTMLElement>('.p-a [style*="color"], .p-b [style*="color"]')], rgb = (c: string) => { const e = document.createElement('i'); e.style.color = c; return e.style.color; }, first = num.filter((e) => e.style.color === rgb(GO)), second = num.filter((e) => e.style.color === rgb(TE));
			s.on((t) => { const d1 = win(t, a2 - 0.15, kn - 0.1, 0.4, 0.4), d2 = win(t, a1 - 0.1, a2 - 0.15, 0.4, 0.4); first.forEach((e) => (e.style.opacity = `${1 - 0.72 * d1}`)); second.forEach((e) => (e.style.opacity = `${1 - 0.72 * d2}`)); s.orbit(-3 + 0.2 * (t - s.a), 56, 14.2, [0.98, 0, -1.1], [0, -52]); B.place(t, { k: seg(t, s.a, s.a + 0.9) }); W.at(t, seg(t, g3 - 0.7, g3 - 0.2) * (1 - 0.72 * seg(t, a1 - 0.2, a1 + 0.8)), 1); A1(t, seg(t, u1 + 0.6, u1 + 1.5), 1 - 0.35 * seg(t, en - 0.2, en + 0.6)); A2(t, seg(t, u2 + 0.9, u2 + 1.8), 1 - 0.35 * seg(t, en - 0.2, en + 0.6)); A3(t, seg(t, a1 + 0.1, a2 + 0.4)); });
		}
	},
	mix: {
		a: w('and how do you walk in a straight line') - 0.4, b: w('now do it with every point') - 0.35,
		make(s) {
			const st = w("at the start it's all a"), hf = w('halfway'), en = w("and at the end it's all b"), f1 = w('one minus t times a'), f2 = w('plus t times b'), ck = w('t is a clock'), A = V(-2.9, -0.35, 0), Z = V(2.9, 1.65, 0), a = lamp(0.24, 'gold'), b = lamp(0.24, 'teal'), T = line(s, straight(A.clone().lerp(Z, 0.055), A.clone().lerp(Z, 0.945)), null, { width: 1.5, halo: 11, waves: 1.2 }, 60), n = 24, R = new Beads(n, 0.1).add(s.scene), M = new Beads(1, 0.15).add(s.scene); s.add(a); s.add(b); a.position.copy(A); b.position.copy(Z);
			const la = s.tex('a', { x: 0, y: 0, s: 92, c: 'var(--gold)', in: s.a + 0.6 }), lb = s.tex('b', { x: 0, y: 0, s: 92, c: 'var(--teal)', in: s.a + 0.9 }); s.tex(`\\p{a}{(1-t)\\,\\textcolor{${GO}}{a}}\\p{b}{\\;+\\;t\\,\\textcolor{${TE}}{b}}`, { x: 960, y: 940, s: 104, parts: { a: f1 - 0.1, b: f2 - 0.1 } });
			const val = (t: number) => key(t, [[st + 0.2, 0], [hf + 0.3, 0.5], [en - 0.1, 0.5], [en + 1.3, 1], [f1 - 0.4, 1], [f1 + 1.2, 0], [ck, 0], [ck + 3.2, 1]]), tv = s.live((t) => `t=${val(t).toFixed(2)}`, { x: 1610, y: 940, s: 62, in: f1 + 1.2 }); void tv;
			s.on((t) => { s.orbit(4 * Math.sin(0.22 * (t - s.a)), 3, 14, [0, 0, 0]); const x = val(t), k = seg(t, s.a + 0.1, s.a + 0.9); a.set(k, 1); b.set(seg(t, s.a + 0.4, s.a + 1.2), 1); T.at(t, seg(t, s.a + 0.6, s.a + 1.8), 0.95); by(s, la, A, 0, 78); by(s, lb, Z, 0, 94); M.set(0, V().copy(A).lerp(Z, x), seg(t, s.a + 1.3, s.a + 1.9) * clamp(Math.min(x, 1 - x) * 16 + 0.0) , 1 - x); for (let i = 0; i < n; i++) R.set(i, V((i - (n - 1) / 2) * 0.24, -1.38, 0), seg(t, st - 0.9 + 0.02 * i, st - 0.3 + 0.02 * i), clamp((1 - x) * n - i)); });
		}
	},
	// every point of the ball has its own point on the cube
	morph: {
		a: w('now do it with every point') - 0.4, b: wa('now the other way around') - 0.4,
		make(s) {
			const ea = w('each point of a ball'), go = w('and they all start walking'), ha = w('half ball half cube'), wh = w('when one shape turns'), one = w('and one day'), ho = w("it's called a homotopy"), r = 1.34, c = 1.2, K = 14, cu = (p: THREE.Vector3) => { const m = (Math.abs(p.x) ** K + Math.abs(p.y) ** K + Math.abs(p.z) ** K) ** (1 / K); return p.clone().multiplyScalar(c / m); };
			const g = geoOf(((U: number, W: number, o: THREE.Vector3) => { const a = TAU * U, b = Math.PI * W; return o.set(r * Math.sin(b) * Math.cos(a), r * Math.cos(b), r * Math.sin(b) * Math.sin(a)); }) as any, 220, 130), pos = g.attributes.position as THREE.BufferAttribute, S = Float32Array.from(pos.array), E = new Float32Array(S.length); for (let i = 0; i < pos.count; i++) { const q = cu(V(S[3 * i], S[3 * i + 1], S[3 * i + 2])); E.set([q.x, q.y, q.z], 3 * i); } const m = glassMesh(g, { film: 1.15, grid: [24, 12], gridStrength: 0.12, hue: 0.02 }), G = new THREE.Group(); G.add(m); s.add(G);
			// points spread evenly over the ball, each with its way to the cube
			const n = 150, A = Array.from({ length: n }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / n, q = Math.sqrt(1 - y * y), a = i * 2.39996; return V(q * Math.cos(a), y, q * Math.sin(a)).multiplyScalar(r); }), Z = A.map(cu), D = new Beads(n, 0.034, 'gold', 'teal').add(G), T = A.map((p, i) => line(G, straight(p.clone().multiplyScalar(1.012), Z[i].clone().multiplyScalar(1.012)), 'gold', { width: 1.2, halo: 8, waves: 0.4 }, 8)), v = V(), nrm = V(), eye = V();
			const val = (t: number) => key(t, [[go - 0.2, 0], [ha + 0.2, 0.5], [wh - 0.2, 0.5], [wh + 2.2, 1], [one - 0.4, 1], [one + 2.2, 0], [ho + 0.4, 0], [ho + 3, 1]]); let last = -1; s.live((t) => `t=${val(t).toFixed(2)}`, { x: 960, y: 985, s: 62, in: go }); s.tex(`(1-t)\\,\\textcolor{${GO}}{a}\\;+\\;t\\,\\textcolor{${TE}}{b}`, { x: 960, y: 105, s: 78, in: go - 0.4 });
			s.on((t) => { const x = val(t); if (Math.abs(x - last) > 1e-5) { last = x; const P = pos.array as Float32Array; for (let i = 0; i < P.length; i++) P[i] = lerp(S[i], E[i], x); pos.needsUpdate = true; g.computeVertexNormals(); weld(g); g.attributes.normal.needsUpdate = true; } s.orbit(0, 16, 12.6, [0, 0, 0], [0, 6]); G.rotation.y = 0.5 + 0.16 * (t - s.a); G.updateMatrixWorld(); eye.copy(s.cam.position); G.worldToLocal(eye); const k = seg(t, s.a + 0.1, s.a + 1); (m as any).userData.fade?.(k); fade(m, k); A.forEach((p, i) => { v.copy(p).lerp(Z[i], x); nrm.copy(v).normalize(); const f = seg(nrm.dot(eye.clone().sub(v).normalize()), 0.02, 0.3); D.set(i, v.multiplyScalar(1.004), f * seg(t, ea - 0.4 + 0.5 * rnd(i), ea + 0.3 + 0.5 * rnd(i)), 1); T[i].at(t, 1, 0.8 * f * seg(t, ea + 1.3 + 0.5 * rnd(i), ea + 2 + 0.5 * rnd(i))); }); });
		}
	}
};
import { setGlassFade } from '$lib/three/materials';
const fade = (m: THREE.Object3D, k: number) => setGlassFade(m, k);
void win; void addr; void pebble;
