// what is in the bag, and what is still missing; what a distance is good for; and the way we take
import { THREE, type Shot, words, seg, win, lerp, key, clamp, V, line, straight, by, block, pebble, Beads, Wire, rnd, who, addr, GO, TE, VI, TAU } from './kit5';
import { Bag, ruler, brush } from './bag';
import { needle } from './rod';
import RING from './ring.json';
const w = words('open');
/** the four pieces that were packed so far, with what is written on them */
export const packed = (B: Bag, s: any, o: { ins: number[]; out?: number; size?: number }) => { const P = Bag.P, D = [['num', 'gold', '-2', 'var(--ink)'], ['let', 'teal', 'x', 'var(--ink)'], ['pri', 'rose', '7', 'var(--ink)'], ['adr', 'violet', '(3,\\,2)', 'var(--ink)']] as const; return D.map(([k, c, x, col], i) => { const g = block(0.60, 0.60, 0.18, { tint: c, mix: 0.62, r: 0.06, edge: 0.11, order: 3, glow: 1.15 }); B.g.add(g); return { g, c, home: (P as any)[k] as THREE.Vector3, t: o.ins[i], lab: s.tex(x, { x: 0, y: 0, s: (i === 3 ? 44 : 60) * (o.size ?? 1), c: col, in: [o.ins[i] + 0.15, 0.6], ...(o.out ? { out: [o.out, 0.5] } : {}) }) }; }); };
export const shots: Record<string, Shot> = {
	bag: {
		a: w("because we're still packing") - 0.4, b: w('but an address only tells') - 0.35,
		make(s) {
			const nu = w('packed numbers'), le = w('and letters'), pr = w('and primes'), ad = w('every point got an address'), re = w("it's a review"), bu = w('when we build the real thing'), tb = w('for a toothbrush'), B = new Bag(s), I = packed(B, s, { ins: [nu, le, pr, ad].map((x) => x + 0.1) }), T = brush(); B.inn.add(T); const v = V();
			s.on((t) => {
				const o = seg(t, s.a + 0.5, s.a + 2.3); s.orbit(lerp(-15, 9, seg(t, s.a - 2, s.b + 3)), lerp(38, 35, seg(t, s.a, s.b)), lerp(12.6, 11.9, seg(t, s.a + 0.5, ad + 1)), [0, 0.95, -0.5], [0, 14]); const miss = 0.35 + 0.65 * seg(t, re, re + 1.2); B.at(t, seg(t, s.a, s.a + 0.9), o, miss * o * (0.8 + 0.2 * Math.sin(2 * t)), miss * o * (0.8 + 0.2 * Math.sin(2 * t + 1.5))); B.g.updateMatrixWorld(true);
				I.forEach((q, i) => { const k = seg(t, q.t - 0.25, q.t + 1.1), up = (1 - k) * 1.15; q.g.position.copy(q.home); q.g.position.y += up + 0.018 * Math.sin(1.3 * t + 1.7 * i); q.g.rotation.set(-0.34, 0.5 * (1 - k), 0); q.g.scale.setScalar(Math.max(1e-3, seg(t, q.t - 0.25, q.t + 0.45))); q.g.fade(seg(t, q.t - 0.25, q.t + 0.4)); q.g.u.uTime.value = t; B.light(i, q.g.position, q.c, 0.55 * k); by(s, q.lab, q.g.localToWorld(v.set(0, 0, 0.1))); });
				/* the toothbrush comes from the right and slips into the lid */ const z = seg(t, tb - 0.75, tb + 0.95); T.position.set(lerp(-3.0, 0, z), 0.13 + 0.9 * (1 - z) * (1 - z), 0.12); T.rotation.set(0, lerp(0.7, 0.12, z), 0); T.scale.setScalar(1.12); T.fade(seg(t, tb - 0.75, tb - 0.35));
			});
		}
	},
	// two points with addresses; the shape they lie on may stretch; what is left of it is a cloud; and who is next to whom gives it back
	neigh: {
		a: w('but an address only tells') - 0.4, b: w("so that's the way") - 0.35,
		make(s) {
			const far = w('how far it is to the next'), top = w('in topology you can'), str = w('stretch a shape as much'), why = w('why would you pack'), sh = w('because a shape often'), cl = w('a cloud of points'), see = w('before you can see'), nb = w('which points are neighbors'), P = RING.P, n = P.length, u = 0.78, G = s.add(new THREE.Group()), R0 = 1.72, a1 = Math.atan2(-4, -3), a2 = Math.atan2(4, 3), v = V();
			/** the closed line through both points, and how it stretches */ const curve = (g: number, t: number, o: THREE.Vector3) => { const m = seg(t, top + 0.3, str + 1.2), z = t - str, r = R0 * (1 + m * (0.20 * Math.sin(2 * g + 0.75 * z) + 0.13 * Math.sin(3 * g - 0.6 * z) - 0.05)); return o.set(r * Math.cos(g) * (1 + 0.45 * m * (1 + 0.35 * Math.sin(0.7 * z))), r * Math.sin(g) * (1 - 0.10 * m), 0); };
			const C = line(G, () => {}, 'gold', { width: 2.6, halo: 17, waves: 1.5, order: 2 }, 260), A = pebble(V(), 'gold', 0.085, 8), B = pebble(V(), 'teal', 0.085, 8), D = line(G, () => {}, 'violet', { width: 2, halo: 13, order: 3 }, 40); G.add(A, B); const L1 = s.tex(addr(1, 2), { x: 0, y: 0, s: 58, in: s.a + 0.7, out: [top - 0.1, 0.7] }), L2 = s.tex(addr(4, 6), { x: 0, y: 0, s: 58, in: s.a + 1.2, out: [top - 0.1, 0.7] }), Q = s.tex('?', { x: 0, y: 0, s: 92, c: VI, in: [far + 0.5, 0.7], out: [top + 0.2, 0.7] });
			const bd = new Beads(n, 0.056, 'gold', 'gold').add(G), E: [number, number, number][] = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const d = Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]) / 2; if (d < RING.h1[0][0] + 0.06) E.push([i, j, d]); } const W = new Wire(P.map(() => V()), E.map(([i, j]) => [i, j] as [number, number]), { width: 1.7, halo: 11, tint: 'ivory', order: 1.5 }); G.add(W.mesh);
			s.on((t) => {
				s.orbit(lerp(-9, 8, seg(t, s.a - 3, s.b + 3)), lerp(9, 3, seg(t, s.a - 2, s.b)), 13.2, [0, 0, 0]); const k = seg(t, s.a, s.a + 0.8), dis = seg(t, sh + 0.7, cl + 0.9);
				curve(a1, t, A.position); curve(a2, t, B.position); const ka = k * (1 - dis); A.fade(ka); B.fade(seg(t, s.a + 0.6, s.a + 1.4) * (1 - dis)); C.lay((x, o) => curve(a1 + TAU * x, t, o)); C.at(t, seg(t, top - 0.2, str - 0.1), 1.05 * (1 - dis)); C.mesh.visible = t > top - 0.2 && dis < 0.997; D.lay(straight(A.position, B.position)); D.at(t, seg(t, far - 0.2, far + 1.1), 1.1 * (1 - seg(t, top - 0.1, top + 0.9))); D.mesh.visible = t > far - 0.2 && t < top + 0.95;
				/* the line falls apart into points, and every point goes to its own place */ for (let i = 0; i < n; i++) { const g = Math.atan2(P[i][1], P[i][0] / 1.1), z = seg(t, sh + 0.9 + 0.5 * rnd(i, 3), cl + 0.9 + 0.9 * rnd(i, 4)); curve(g, t, v); W.P[i].set(lerp(v.x, P[i][0] * u, z), lerp(v.y, P[i][1] * u, z), 0); bd.set(i, W.P[i], seg(t, sh + 0.5 + 0.4 * rnd(i, 5), sh + 1.1 + 0.4 * rnd(i, 5)), 0, 1 + 0.13 * Math.sin(2 * t + 2 * i)); }
				const r = lerp(0, RING.h1[0][0] + 0.06, clamp((t - see - 0.6) / (nb + 0.7 - see - 0.6))); E.forEach(([, , d], i) => (W.k[i] = clamp((r - d) / 0.05))); W.set(); W.at(t, 0.9);
				by(s, L1, A.position, -30, 66); by(s, L2, B.position, 30, -66); by(s, Q, v.copy(A.position).lerp(B.position, 0.5), -58, -44); void why; void see;
			});
		}
	},
	// four small pictures on one thread: the way we take
	way: {
		a: w("so that's the way") - 0.4, b: words('squares')('the way across and') - 0.35,
		async make(s) {
			const ci = w('two corners in a city'), bo = w('then two corners of a box'), pi = w('then two pictures'), en = w('and at the end distance'), ri = w('will show us a ring'), DD = 13.6, h = (2 * Math.tan((12 * Math.PI) / 180) * DD) / 1080, at = (x: number, y: number) => V((x - 960) * h, (540 - y) * h, 0), X = [270, 690, 1142, 1655], YB = 850, T0 = [ci, bo, pi, en].map((x) => x - 0.2), v = V();
			const way = line(s, straight(at(90, YB), at(1830, YB)), null, { width: 1.5, halo: 12, waves: 1.6 }, 80), st = X.map((x, i) => { const p = pebble(at(x, YB), (['gold', 'teal', 'violet', 'gold'] as const)[i], 0.06, 8); s.add(p); return p; });
			/* the city */ const u0 = 0.44, C0 = at(X[0], 500), c = (x: number, y: number) => V(C0.x + (x - 2) * u0, C0.y + (y - 1.5) * u0, 0), grid = new Wire([...Array.from({ length: 5 }, (_, i) => [c(i, -0.0), c(i, 3)]).flat(), ...Array.from({ length: 4 }, (_, i) => [c(0, i), c(4, i)]).flat()], Array.from({ length: 9 }, (_, i) => [2 * i, 2 * i + 1] as [number, number]), { width: 0.8, halo: 4, tint: 'blue', order: 1 }), tx = new Wire([c(0, 0), c(4, 0), c(4, 3)].map((p) => p.setZ(0.012)), [[0, 1], [1, 2]], { width: 2.3, halo: 14, tint: 'gold', order: 3 }), bi = line(s, straight(c(0, 0), c(4, 3)), 'teal', { width: 2.3, halo: 14, order: 3.1 }, 40), e0 = pebble(c(0, 0), 'gold', 0.055, 7), e1 = pebble(c(4, 3), 'teal', 0.055, 7); s.add(grid.mesh, tx.mesh, e0, e1);
			/* the box */ const u = 0.43, K = s.add(new THREE.Group()), q = (a: number, b: number, d: number) => V((a - 1.5) * u, (d - 3) * u, (1 - b) * u), W = new Wire([q(0, 0, 0), q(3, 0, 0), q(3, 2, 0), q(0, 2, 0), q(0, 0, 6), q(3, 0, 6), q(3, 2, 6), q(0, 2, 6)], [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]], { width: 1.8, halo: 11, tint: 'blue', order: 3 }), N = needle(7 * u, 0.026, 0.24); K.add(W.mesh, N.g); K.position.copy(at(X[1], 500)); N.g.quaternion.setFromUnitVectors(V(0, 1, 0), q(3, 0, 6).sub(q(0, 2, 0)).normalize());
			await who(s, 'descartes', { x: X[2] - 128, y: 470, w: 208, size: 27, in: pi - 0.1 }); await who(s, 'leibniz', { x: X[2] + 128, y: 470, w: 208, size: 27, in: pi + 0.25 });
			/* the cloud */ const P = RING.P, n = P.length, G = s.add(new THREE.Group()), ur = 0.395, bd = new Beads(n, 0.036, 'gold', 'gold').add(G), E: [number, number, number][] = []; G.position.copy(at(X[3], 500)); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const d = Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]) / 2; if (d < RING.h1[0][0] + 0.06) E.push([i, j, d]); } const NT = new Wire(P.map((p) => V(p[0] * ur, p[1] * ur)), E.map(([i, j]) => [i, j] as [number, number]), { width: 1.4, halo: 9, tint: 'ivory', order: 1.5 }); G.add(NT.mesh);
			s.on((t) => {
				s.orbit(0, 0, DD); const k = seg(t, s.a, s.a + 0.8); way.at(t, seg(t, s.a + 0.5, ci + 0.5), 0.9 * k); st.forEach((p, i) => { const z = seg(t, T0[i] - 0.1, T0[i] + 0.6); p.fade(z); p.scale.setScalar(Math.max(1e-3, z)); });
				const a = seg(t, T0[0], T0[0] + 0.9); grid.at(t, 0.5 * a); tx.p1[0] = seg(t, T0[0] + 0.3, T0[0] + 1.0); tx.p1[1] = seg(t, T0[0] + 0.9, T0[0] + 1.5); tx.set(); tx.at(t, a); bi.at(t, seg(t, T0[0] + 1.2, T0[0] + 2.1), t > T0[0] + 1.2 ? 1.1 : 0); e0.fade(a); e1.fade(a);
				const b = seg(t, T0[1], T0[1] + 0.9); K.rotation.set(0.24, 0.45 + 0.07 * (t - s.a), 0); W.at(t, 0.95 * b); N.fade(seg(t, T0[1] + 0.5, T0[1] + 1.3)); N.lamp(t, 0.12);
				for (let i = 0; i < n; i++) bd.set(i, v.set(P[i][0] * ur, P[i][1] * ur, 0.02), seg(t, T0[3] + 0.4 * rnd(i, 2), T0[3] + 0.6 + 0.4 * rnd(i, 2)), 0, 1 + 0.13 * Math.sin(2 * t + 2 * i)); const r = lerp(0, RING.h1[0][0] + 0.06, clamp((t - ri + 0.6) / 1.9)); E.forEach(([, , d], i) => (NT.k[i] = clamp((r - d) / 0.05))); NT.set(); NT.at(t, 0.85);
			});
		}
	}
};
void THREE; void win; void key; void clamp; void line; void straight; void pebble; void Beads; void Wire; void rnd; void who; void addr; void GO; void TE; void VI; void TAU; void RING; void needle; void ruler;
