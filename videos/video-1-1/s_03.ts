// foundations: a set, arrows and calling things the same, groups, and why each of them is there
import { THREE, type Shot, words, seg, win, lerp, key, clamp, V, chain, line, straight, by, block, pebble, Beads, Panels, Wire, brush, TAU, GO, TE, VI, RO, ease } from './kit';
import { brace, arrow } from './morph';
import { night } from './s_01';
const w = words('found'), sh = words('shapes');
export const shots: Record<string, Shot> = {
	// three things that have nothing to do with each other, and two brackets: that is a set
	set: {
		a: w('then we stop reviewing') - 0.35, b: w('after that come') - 0.35,
		make(s) {
			const bu = w('building'), sm = w('the smallest thing'), se = w('set') - 0.15, co = w('collection of things'), X = [-2.75, 0, 2.75], K = [s.a + 0.15, s.a + 0.75, bu - 0.2];
			const cube = block(1.5, 1.5, 0.42, { tint: 'gold', mix: 0.8, r: 0.1, edge: 0.15, order: 3 }); s.add(cube); const n7 = s.tex('7', { x: 0, y: 0, s: 128 });
			const T0 = [V(1, 1, 1), V(1, -1, -1), V(-1, 1, -1), V(-1, -1, 1)].map((p) => p.multiplyScalar(0.66)), TG = s.add(new THREE.Group()), tp = new Panels([[0, 1, 2], [0, 3, 1], [0, 2, 3], [1, 3, 2]], { op: 0.75, write: false, order: 3, tint: 'violet', mix: 0.35 }).put(T0), te = new Wire(T0, [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]], { width: 1.8, halo: 10, tint: 'violet', order: 4 }); TG.add(tp.m, te.mesh);
			const B = brush(); s.add(B); B.scale.setScalar(1.12);
			const L = brace(-4.35, 3.7, 0.24, -1), R = brace(4.45, 3.7, 0.24, 1), l = chain(L, false, { width: 2.6, halo: 15, tint: 'ivory' as any, order: 5 }), r = chain(R, false, { width: 2.6, halo: 15, tint: 'ivory' as any, order: 5 }); s.add(l.mesh, r.mesh);
			const cm = [0, 1].map(() => s.tex(',', { x: 0, y: 0, s: 130, in: [co, 0.6] })), G = [cube, TG, B] as THREE.Object3D[], v = V();
			s.on((t) => {
				s.orbit(0, 0, 14, [0, 0, 0], [0, 10]); const end = 1 - seg(t, s.b - 0.7, s.b - 0.05), al = seg(t, sm, se + 0.35);
				G.forEach((g, i) => { const k = seg(t, K[i], K[i] + 1.3), wx = [-0.7, 0.35, 0.6][i], wy = [0.85, -0.95, 0.75][i]; g.position.set(X[i] + (1 - al) * (wx + 0.15 * Math.sin(0.8 * t + 2 * i)), (1 - al) * (wy + 0.18 * Math.sin(1.1 * t + i)) - 2.4 * (1 - k) + 0.05 * al * Math.sin(1.2 * t + 1.9 * i), 0); g.scale.setScalar((i === 2 ? 1.12 : 1) * Math.max(0.001, lerp(0.55, 1, k))); });
				const k = (i: number) => seg(t, K[i], K[i] + 0.9) * end; cube.rotation.set(0.10 * Math.sin(0.7 * t), 0.35 * (1 - al) * Math.sin(0.5 * t + 1) + 0.16 * Math.sin(0.8 * t), 0); cube.fade(k(0)); cube.u.uTime.value = t; by(s, n7, cube.localToWorld(v.set(0, 0, 0.23))); n7.o = k(0);
				TG.rotation.set(0.42, 0.5 * t, 0.1); tp.u.uTime.value = t; tp.fade(k(1)); te.at(t, k(1)); B.rotation.set(0.35 + 0.1 * Math.sin(0.9 * t), 0, 0.38 + 0.05 * Math.sin(0.6 * t)); B.fade(k(2));
				l.trace(t, seg(t, se, se + 1.1), end); r.trace(t, seg(t, se + 0.15, se + 1.25), end); cm.forEach((c, i) => { by(s, c, v.set([-1.52, 1.33][i], -0.42, 0)); c.o = end; });
			});
		}
	},
	// arrows from one collection to another; and what lands on the same spot counts as the same
	arrows: {
		a: w('after that come') - 0.4, b: w('and groups') - 0.35,
		make(s) {
			const ar = w('arrows') - 0.1, sa = w('calling different things') - 0.1, C = ['gold', 'teal', 'violet'] as const, to = [0, 1, 0, 2, 1], el = (cx: number, a: number, b: number) => Array.from({ length: 120 }, (_, i) => V(cx + a * Math.cos((TAU * i) / 120 + 2), b * Math.sin((TAU * i) / 120 + 2)));
			const A = [V(-3.7, 1.75), V(-3.05, 0.98), V(-3.85, 0.1), V(-3.1, -0.85), V(-3.72, -1.7)], M = [V(-3.4, 1.35), V(-3.4, 0.0), V(-3.4, -1.4)], D = [V(3.4, 1.35), V(3.4, 0), V(3.4, -1.4)], mid = [0, 1, 0, 2, 1].map((j) => [M[0], M[1], M[2]][j]);
			const o1 = chain(el(-3.4, 1.25, 2.45), true, { width: 1.7, halo: 12, tint: 'blue', order: 2 }), o2 = chain(el(3.4, 1.25, 2.45), true, { width: 1.7, halo: 12, tint: 'blue', order: 2 }); s.add(o1.mesh, o2.mesh); const p = A.map((q, i) => { const b = pebble(q, C[to[i]], 0.13, 7); s.add(b); return b; }), q = D.map((x, i) => { const b = pebble(x, C[i], 0.13, 7); s.add(b); return b; });
			const wr = A.map((_, i) => line(s, () => {}, C[to[i]], { width: 1.8, halo: 12, order: 4 }, 60)), hd = A.map((_, i) => { const c = chain([V(), V(0, 1), V(1, 1)], false, { width: 1.8, halo: 10, tint: C[to[i]], order: 4 }); s.add(c.mesh); return c; }), v = V();
			s.on((t) => {
				const end = 1 - seg(t, s.b - 0.7, s.b - 0.05), k0 = seg(t, s.a + 0.1, s.a + 1.2), g = seg(t, sa, sa + 1.7); s.orbit(lerp(-3, 3, seg(t, s.a, s.b)), 2, 14, [0, 0, 0], [0, -26]); o1.trace(t, seg(t, s.a, s.a + 1.2), end); o2.trace(t, seg(t, s.a + 0.35, s.a + 1.55), end);
				p.forEach((b, i) => { const k = seg(t, s.a + 0.25 + 0.12 * i, s.a + 0.75 + 0.12 * i); b.position.copy(A[i]).lerp(mid[i], g); b.position.y += 0.04 * Math.sin(1.4 * t + 2 * i) * (1 - g); b.fade(k * end); b.scale.setScalar(Math.max(1e-3, k) * (1 + 0.28 * g * (0.5 + 0.5 * Math.sin(2.2 * t)))); }); q.forEach((b, i) => { const k = seg(t, s.a + 0.7 + 0.15 * i, s.a + 1.2 + 0.15 * i); b.fade(k * end); b.scale.setScalar(Math.max(1e-3, k) * (1 + 0.28 * g * (0.5 + 0.5 * Math.sin(2.2 * t)))); });
				wr.forEach((l, i) => { const a = p[i].position, d = D[to[i]], z = v.copy(a).lerp(d, 0.5).add(V(0, 0.35)).clone(); l.lay((x, o) => { x = 0.045 + 0.905 * x; o.set((1 - x) ** 2 * a.x + 2 * x * (1 - x) * z.x + x * x * d.x, (1 - x) ** 2 * a.y + 2 * x * (1 - x) * z.y + x * x * d.y, 0); }); const kk = seg(t, ar + 0.28 * i, ar + 1.2 + 0.28 * i); l.at(t, kk, 0.95 * end); const e = V(d.x * 0.9025 + 2 * 0.95 * 0.05 * z.x + 0.0025 * a.x, d.y * 0.9025 + 2 * 0.95 * 0.05 * z.y + 0.0025 * a.y), n = d.clone().sub(z).normalize(), m = V(-n.y, n.x), h = 0.17; hd[i].set([e.clone().addScaledVector(n, -h).addScaledVector(m, h * 0.6), e, e.clone().addScaledVector(n, -h).addScaledVector(m, -h * 0.6)]); const hk = seg(t, ar + 0.95 + 0.28 * i, ar + 1.2 + 0.28 * i); hd[i].mesh.visible = hk > 0.003 && end > 0.003; hd[i].at(t, 0.95 * hk * end); }); void k0; void key; void win; void ease;
			});
		}
	},
	// three steps forward and three steps back; a third of a turn and back again. The same thing, and only one of them has numbers in it
	group: {
		a: w('and groups') - 0.4, b: w('in many books') - 0.12,
		make(s) {
			const le = w("what's left of arithmetic"), fo = w('when you forget'), nu = w('about numbers'), u = 0.78, x0 = -4.45, y0 = 0.35, P = (x: number) => V(x0 + u * x, y0), F1 = le - 1.0, K1 = le + 0.15;
			const ax = line(s, straight(P(-0.7), P(4.4)), 'blue', { width: 1.7, halo: 12, soft: 0.12, order: 2 }, 80), dots = new Beads(5, 0.075, 'gold' as any, 'teal' as any); dots.add(s as any); const lab = [0, 1, 2, 3, 4].map((i) => s.tex(String(i), { x: 0, y: 0, s: 56 })), go = pebble(P(0), 'gold', 0.13, 8); s.add(go); const hop = [line(s, () => {}, 'gold', { width: 1.9, halo: 12, order: 4 }, 60), line(s, () => {}, 'teal', { width: 1.9, halo: 12, order: 4 }, 60)];
			const cx = 2.72, cy = 0.05, R = 1.62, TG = s.add(new THREE.Group()), T0 = [0, 1, 2].map((i) => V(R * Math.cos(Math.PI / 2 + (TAU * i) / 3), R * Math.sin(Math.PI / 2 + (TAU * i) / 3))), D = 0.17, PP = [...T0.map((p) => V(p.x, p.y, D)), ...T0.map((p) => V(p.x, p.y, -D))], tp = new Panels([[0, 1, 2], [5, 4, 3], [0, 3, 4, 1], [1, 4, 5, 2], [2, 5, 3, 0]], { op: 0.85, tint: 'violet', mix: 0.5, order: 3, front: true }).put(PP), te = new Wire(PP, [[0, 1], [1, 2], [2, 0], [3, 4], [4, 5], [5, 3], [0, 3], [1, 4], [2, 5]], { width: 1.7, halo: 9, tint: 'violet', order: 4 }), cor = (['gold', 'teal', 'rose'] as const).map((c, i) => { const b = pebble(V(T0[i].x * 0.72, T0[i].y * 0.72, D + 0.02), c, 0.11, 7); TG.add(b); return b; }); TG.add(tp.m, te.mesh); TG.position.set(cx, cy, 0);
			const tw = [line(s, () => {}, 'gold', { width: 1.9, halo: 12, order: 4 }, 60), line(s, () => {}, 'teal', { width: 1.9, halo: 12, order: 4 }, 60)], T1 = fo - 0.3, T2 = fo + 0.95;
			const f1 = s.tex(`\\p{a}{\\textcolor{${GO}}{3}}\\p{b}{{}+\\textcolor{${TE}}{(-3)}}\\p{c}{{}=0}`, { x: 365, y: 880, s: 92, parts: { a: [F1 + 0.2, 0.5], b: [K1 + 0.1, 0.5], c: [K1 + 0.75, 0.5] } }), f2 = s.tex(`\\p{a}{\\textcolor{${GO}}{r}}\\p{b}{{}\\cdot\\textcolor{${TE}}{r^{-1}}}\\p{c}{{}=1}`, { x: 1454, y: 880, s: 92, parts: { a: [T1 + 0.2, 0.5], b: [T2 + 0.1, 0.5], c: [T2 + 0.75, 0.5] } }), v = V();
			s.on((t) => {
				const end = 1 - seg(t, s.b - 0.7, s.b - 0.05), k = seg(t, s.a, s.a + 0.9), dimn = 1 - 0.75 * seg(t, fo + 0.2, nu + 0.6); s.orbit(0, 0, 14, [0, 0, 0], [0, 20]); ax.at(t, k, 0.8 * end); lab.forEach((l, i) => { by(s, l, P(i), 0, 62); l.o = seg(t, s.a + 0.2 + 0.08 * i, s.a + 0.7 + 0.08 * i) * end * dimn; dots.set(i, P(i), seg(t, s.a + 0.15 + 0.08 * i, s.a + 0.6 + 0.08 * i) * end, 0.4, 0.8); }); f1.o = f2.o = end;
				const a = seg(t, F1, F1 + 1.0), b = seg(t, K1, K1 + 1.0), z = 3 * (a - b), ph = z * Math.PI; go.position.copy(P(z)); go.position.y += 0.34 * Math.abs(Math.sin(ph)); go.fade(k * end); go.scale.setScalar(Math.max(1e-3, k)); const arc = (up: number, h: number) => (x: number, o: THREE.Vector3) => o.set(x0 + u * 3 * (up > 0 ? x : 1 - x), y0 + up * h * Math.sin(Math.PI * x) + up * 0.2, 0); hop[0].lay(arc(1, 1.15)); hop[0].at(t, a, 0.9 * end); hop[1].lay(arc(1, 1.72)); hop[1].at(t, b, 0.9 * end);
				const kt = seg(t, le + 0.0, le + 1.0), g = seg(t, T1, T1 + 1.0) - seg(t, T2, T2 + 1.0); TG.rotation.set(-0.30, 0.30 + 0.06 * Math.sin(0.8 * t), (-g * TAU) / 3); TG.scale.setScalar(Math.max(1e-3, lerp(0.8, 1, kt))); tp.fade(kt * end); tp.u.uTime.value = t; te.at(t, kt * end); cor.forEach((c) => { c.fade(kt * end); });
				const ar = (rr: number, dir: number) => (x: number, o: THREE.Vector3) => { const q = Math.PI / 2 - 0.12 - (dir > 0 ? x : 1 - x) * (TAU / 3 - 0.24); return o.set(cx + rr * Math.cos(q), cy + rr * Math.sin(q), 0); }; tw[0].lay(ar(2.02, 1)); tw[0].at(t, seg(t, T1, T1 + 1.0), 0.9 * end); tw[1].lay(ar(2.28, -1)); tw[1].at(t, seg(t, T2, T2 + 1.0), 0.9 * end); void v; void VI; void RO; void win; void arrow;
			});
		}
	},
	// five new ideas land in a row, out of nowhere; then come the questions they answer, and those we have met already
	why: {
		a: w('in many books') - 0.17, b: sh('with that we can go') - 0.35,
		make(s) {
			const ju = w('just arrives'), no = w('and nobody tells you'), he = w('here each of these') - 0.1, qu = w('to a question') - 0.35, C = ['gold', 'teal', 'violet', 'rose', 'blue'] as const, S = ['f', '\\sim', 'a^{-1}', 'a+b', '\\begin{pmatrix}2&1\\\\1&3\\end{pmatrix}'], Q = ['x\\mapsto\\,?', '7=12\\,?', '3+\\,?=0', '3a+2b=\\,?', '2x+y=0\\,?'], X = [-4.72, -2.36, 0, 2.36, 4.72], Y = 1.15;
			const B = C.map((c) => { const g = block(1.92, 1.42, 0.36, { tint: c, mix: 0.7, r: 0.09, edge: 0.15, order: 3 }); s.add(g); return g; }), f = S.map((x, i) => s.tex(x, { x: 0, y: 0, s: [112, 112, 84, 78, 54][i] })), q = Q.map((x, i) => s.tex(x, { x: 960 + X[i] * 153, y: 820, s: 60, in: [qu + 0.32 * i, 0.6] })), th = C.map((c) => line(s, () => {}, c, { width: 1.9, halo: 13, order: 2 }, 60)), v = V();
			s.on((t) => {
				const end = 1 - seg(t, s.b - 0.7, s.b - 0.05); s.orbit(0, 0, 16.6, [0, 0, 0], [0, 0]);
				B.forEach((g, i) => { const t0 = [s.a + 0.35, s.a + 0.75, ju - 0.35, ju + 0.0, ju + 0.35][i], x = clamp((t - t0) / 0.75), k = seg(t, t0, t0 + 0.4), y = 1 - (1 - x) ** 3, lit = seg(t, he + 0.16 * i, he + 0.8 + 0.16 * i), cold = seg(t, no - 0.2, no + 0.8) * (1 - lit); g.position.set(X[i], Y + 2.6 * (1 - y) + 0.03 * Math.sin(1.2 * t + i), 0); g.rotation.set(0.06 * Math.sin(0.8 * t + i), 0.16 * Math.sin(0.6 * t + 1.3 * i), 0); g.fade(k * end * (1 - 0.62 * cold)); g.u.uTime.value = t; by(s, f[i], g.localToWorld(v.set(0, 0, 0.2))); f[i].o = k * end * (1 - 0.6 * cold); q[i].o = end; const a = V(X[i], -1.35), b = V(X[i], Y - 0.86); th[i].lay((z, o) => o.copy(a).lerp(b, z).setX(X[i] + 0.10 * Math.sin(Math.PI * z) * Math.sin(0.9 * t + i))); th[i].at(t, seg(t, qu + 0.3 + 0.32 * i, qu + 1.0 + 0.32 * i), 0.95 * end); });
				void night; void pebble; void Wire;
			});
		}
	}
};
