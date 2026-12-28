// more numbers: a point that flies, dimensions, and the wall of pictures
import { THREE, type Shot, words, seg, win, lerp, clamp } from '../v1/eng';
import { Board, V, addr, pos1, by, line, straight, pebble, Beads, Thread, toned, Wire, chain, boxWire, GO, TE, VI, RO } from './kit4';
import { gallery } from './tiles';
const w = words('dims'), wp = words('picture');
export const shots: Record<string, Shot> = {
	// the point takes off
	fly: {
		a: w('now let the point fly') - 0.4, b: w('one number on a line') - 0.35,
		make(s) {
			const go = w('now let the point fly') + 0.3, z = w('three two five'), u = 0.6, B = new Board(s, { X: [-4, 4], Y: [-3, 3], u, size: 32 }), P = (x: number, y: number, h = 0) => B.P(x, y, h), p = pebble(V(), 'gold', 0.11, 8), sh = new Beads(1, 0.06, 'gold', 'violet').add(B.g); B.g.add(p);
			// the third line of numbers: the height
			const U = line(B.g, straight(P(0, 0, 0), P(0, 0, 5.6)), null, { width: 1.7, halo: 11, waves: 0.8, soft: 0.055 }), tick = new Beads(5, 0.045, 'violet', 'violet').add(B.g), un = [1, 2, 3, 4, 5].map((n) => s.tex(`${n}`, { x: 0, y: 0, s: 32, c: VI }));
			const way = new Wire([V(), V(), V(), V()], [[0, 1], [1, 2], [2, 3]], { width: 2.1, halo: 13, tint: ['gold', 'teal', 'violet'] }), tr = new Thread(160, { width: 1.4, halo: 9, waves: 1, soft: 0.3 }); toned(tr, 'gold'); B.g.add(way.mesh, tr.mesh);
			const at = (t: number) => { const k = seg(t, go, z + 0.2), a = 2.6 * (t - go), e = Math.sin(Math.PI * clamp((t - go) / (z + 0.2 - go))) ** 0.8 || 0; return [3 + e * (-0.95 + 1.45 * Math.cos(a * 0.72)), 2 + e * (-0.45 + 0.95 * Math.sin(a)), 5 * k + e * 0.8 * Math.sin(0.85 * a) ** 2] as const; };
			let q = at(s.a); const l1 = s.live(() => pos1([...q]), { x: 0, y: 0, s: 60, out: [z - 0.5, 0.3] }), l2 = s.tex(addr(3, 2, 5), { x: 0, y: 0, s: 78, in: [z - 0.25, 0.45] });
			s.on((t) => { q = at(t); s.orbit(-20 + 0.9 * (t - s.a), lerp(34, 19, seg(t, go, go + 3.5)), 13.4, [0.35, 1.25, 0]); B.place(t, { k: seg(t, s.a, s.a + 0.9) }); [-1, -2, -3].forEach((n) => (B.nm[1].get(n)!.o *= 1 - seg(t, go - 0.4, go + 1))); const uk = seg(t, go + 0.4, go + 2.2); U.at(t, uk, seg(t, go + 0.4, go + 1)); un.forEach((it, i) => { const c = s.px(P(0, 0, i + 1)); it.q.x = c[0] - 26; it.q.y = c[1]; it.o = seg(uk, 0.17 * (i + 1), 0.17 * (i + 1) + 0.12); tick.set(i, P(0, 0, i + 1), it.o, 1); });
				const f = P(q[0], q[1], 0.03), v = P(q[0], q[1], Math.max(0.12, q[2])); p.position.copy(v); p.fade(seg(t, s.a + 0.2, s.a + 0.9)); const k = seg(t, s.a + 0.4, s.a + 1.2); way.set([P(0, 0, 0.03), P(q[0], 0, 0.03), f, v]); way.at(t, 1.05 * k); sh.set(0, f, 0.9 * k * clamp(q[2]), 0); tr.lay((x, o) => { const c = at(Math.max(go, t - 1.5 * (1 - x))); o.copy(P(c[0], c[1], c[2])); }); tr.at(t, 1, 0.55 * win(t, go + 0.2, z + 0.4, 0.5, 1)); by(s, l1, v, 196, -58); by(s, l2, v, 172, -58); l1.o = k; });
		}
	},
	// a line, a sheet, a space, and then?
	dims: {
		a: w('one number on a line') - 0.4, b: w("you've been looking at points") - 0.35,
		make(s) {
			const T = [w('one number on a line') - 0.2, w('two on a sheet') - 0.1, w('three in space') - 0.1], di = w("that's the dimension"), fo = w('so what would four'), se = w('or seven hundred and eighty four'), R = 0.85, G = [0, 1, 2].map((i) => { const g = new THREE.Group(); g.position.set([-3.25, 0, 3.25][i], 0.35, 0); s.add(g); g.rotation.set(0.42, -0.42, 0); return g; }), C = V();
			const E = [chain([V(-R), V(R)], false, { width: 1.6 }), chain([V(-R, 0, R), V(R, 0, R), V(R, 0, -R), V(-R, 0, -R)], true, { width: 1.6 }), boxWire(V(-R, -R, -R), V(R, R, R), { width: 1.6 })], fine = [-0.5, 0, 0.5].flatMap((a) => [line(G[1], straight(V(-R, 0, a * R), V(R, 0, a * R)), 'blue', { width: 0.7, halo: 6 }, 12), line(G[1], straight(V(a * R, 0, -R), V(a * R, 0, R)), 'blue', { width: 0.7, halo: 6 }, 12)]); E.forEach((e, i) => G[i].add(e.mesh));
			const p = G.map((g) => { const q = pebble(V(), 'gold', 0.085, 7); g.add(q); return q; }), way = [0, 1, 2].map((i) => { const W = new Wire(Array.from({ length: i + 2 }, () => V()), Array.from({ length: i + 1 }, (_, j) => [j, j + 1] as [number, number]), { width: 2.3, halo: 13, tint: ['gold', 'teal', 'violet'].slice(0, i + 1) as any, order: 5.2 }); G[i].add(W.mesh); return W; }), val = (t: number, i: number) => [0.5 + 0.4 * Math.sin(0.9 * t + i), 0.5 + 0.4 * Math.sin(0.73 * t + 2 * i + 1), 0.5 + 0.4 * Math.sin(0.61 * t + 1.3 * i + 2.2)];
			const lab = [0, 1, 2].map((i) => s.live((t) => pos1(val(t, i).slice(0, i + 1).map((x) => 3 * x)), { x: 0, y: 0, s: 50, in: T[i] + 0.5 })), num = [0, 1, 2].map((i) => s.tex(`${i + 1}`, { x: 0, y: 0, s: 110, c: 'var(--gold)', in: di - 0.3 + 0.18 * i, out: [fo - 0.4, 0.5] }));
			s.tex(`(\\textcolor{${GO}}{3},\\,\\textcolor{${TE}}{2},\\,\\textcolor{${VI}}{5},\\,\\textcolor{${RO}}{1})`, { x: 960, y: 900, s: 92, in: fo + 0.3, out: [se - 0.3, 0.4] }); s.tex(`(\\underbrace{\\textcolor{${GO}}{0.31},\\;\\textcolor{${TE}}{0.07},\\;\\textcolor{${VI}}{0.52},\\;\\textcolor{${RO}}{0.18},\\;\\ldots,\\;0.44}_{784}\\,)`, { x: 960, y: 905, s: 76, in: se + 0.15 });
			s.on((t) => { s.orbit(0, 4, 14, [0, 0, 0]); G.forEach((g, i) => { g.rotation.y = -0.42 + 0.16 * Math.sin(0.4 * (t - s.a) + i); g.position.y = 0.55 + 0.35 * seg(t, fo - 0.5, fo + 0.6); const k = seg(t, T[i], T[i] + 0.9), z = seg(t, T[i], T[i] + 1.3); if (i < 2) E[i].trace(t, z, 1); else E[i].at(t, seg(t, T[i], T[i] + 0.4), z, 0.75); if (i === 1) fine.forEach((l) => l.at(t, k, 0.5 * k)); const q = val(t, i).map((x) => 2 * x - 1), v = [V(q[0]), V(q[0], 0, -q[1]), V(q[0], q[2], -q[1])][i].multiplyScalar(R); p[i].position.copy(v); p[i].fade(seg(t, T[i] + 0.4, T[i] + 1)); const ks = seg(t, T[i] + 0.5, T[i] + 1.2), y0 = i === 2 ? -R : 0, z0 = i ? R : 0;
				way[i].set([V(-R, y0, z0), ...(i === 0 ? [v] : i === 1 ? [V(q[0] * R, y0, z0), v] : [V(q[0] * R, y0, z0), V(q[0] * R, y0, -q[1] * R), v])]); way[i].at(t, 1.1 * ks);
				g.updateMatrixWorld(); const c = s.px(C.copy(g.position)); lab[i].q.x = c[0]; lab[i].q.y = c[1] + 292; num[i].q.x = c[0]; num[i].q.y = c[1] + 292 + 112; }); });
		}
	},
	// every picture is such a point: a slow flight along a wall of them
	wall: {
		a: w("you've been looking at points") - 0.4, b: wp('take the smallest photo') - 0.4,
		async make(s) {
			const Q = await gallery(), W = 12, H = 6; s.add(Q.m); const v = V();
			s.on((t) => { const d = t - s.a; s.orbit(-24 + 2.6 * d, 5, 13.2 - 0.5 * d, [0.2 + 0.18 * d, 0, 0]); for (let i = 0; i < Q.n; i++) { const x = i % W, y = Math.floor(i / W); v.set((x - (W - 1) / 2) * 1.28, ((H - 1) / 2 - y) * 1.32, -0.16 * (x - 5.5) ** 2 * 0.35 + 0.05 * Math.sin(0.9 * t + i)); const on = seg(t, s.a + 0.2 + 0.05 * (x + y), s.a + 1.1 + 0.05 * (x + y)); Q.set(i, v, 1.2, on); } Q.done(); });
		}
	}
};
void win;
