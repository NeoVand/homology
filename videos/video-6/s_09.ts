// the answer; the full bag; the first stone; a page of mathematics; tea or coffee
import { THREE, type Shot, words, seg, win, lerp, key, clamp, V, TAU, line, straight, pebble, by, cornerMark, Bag, ruler, packed, floor, pond, on, W, MOON, Wire, block, GO, TE, VI } from './kit';
import { rig, veil, span, wander } from '../v4/river';
import { bench } from './folk';
import { Dial } from './s_06';
import { page, on as onPage } from '../v5/paper';
import { cups } from './cups';
const w = words('end'), PI = Math.PI, END = w('yes', true) + 6.1;
export const shots: Record<string, Shot> = {
	answer: {
		a: w('so how often did you') - 0.4, b: w('and that was the last piece') - 0.35,
		make(s) {
			const pl = w("the place can't tell"), wh = w('but whoever keeps looking') - 0.2, co = w('looking at you from') + 0.2, P = pond({}), D = new Dial(s, 1.32), th = line(s, () => {}, 'gold', { width: 2.0, halo: 12, waves: 2, order: 45, ahead: 0.10 }, 700), T9 = s.b - 1.75 /* back at the bench while one can still read it: a whole turn */, a0 = TAU - 1.0 * (T9 - s.a) / W, A = (t: number) => { const x = clamp((t - s.a) / (T9 - s.a)), z = x < 0.94 ? x / 0.97 : 1 - (1 - x) ** 2 / (0.12 * 0.97); return lerp(a0, TAU, z); }, n = s.live((t) => { const x = clamp(A(t) / TAU); return x > 0.9985 ? '1' : x.toFixed(2); }, { x: 1690, y: 420, s: 132, c: VI, in: [co - 0.1, 0.6] }), T1 = T9 - 0.55, cap = s.word('turns of the lamp', { x: 1690, y: 522, s: 40, in: [co, 0.6], out: [T1, 0.3] }), cap1 = s.word('turn of the lamp', { x: 1690, y: 522, s: 40, in: [T1 + 0.3, 0.3] }); s.add(P.g);
			void pl;
			s.on((t) => { const end = 1 - seg(t, s.b - 0.75, s.b - 0.05), k = seg(t, s.a, s.a + 1.0) * end, a = A(t), p = on(a), u = seg(t, wh - 1.9, co + 0.7), v = (A(t + 0.04) - A(t - 0.04)) * W / 0.08; s.orbit(lerp(-26, 0, seg(t, s.a - 1, s.b)), lerp(15, 40, u), lerp(10.8, 16.0, u), [0, lerp(0.35, 0, u), 0], [lerp(0, -260, u), lerp(20, 10, u)]); P.at(t, { k, who: { p: [p.x, -p.z], dir: a + PI / 2, ph: (a * W) / 0.80, go: clamp(v / 0.7) }, sit: 0.2 * Math.sin(0.5 * t), boat: { a, lamp: 1, len: W - 0.35 }, dim: 0.2 * u, moon: MOON }); D.at(t, 0, 0, 0, a, seg(t, wh, wh + 0.9) * end); th.lay((x: number, o: THREE.Vector3) => o.copy(on(a * x, W, 0.006))); th.at(t, 1, 0.9 * k); n.o = cap.o = cap1.o = end; });
		}
	},
	full: {
		a: w('and that was the last piece') - 0.4, b: w('so the review is over') - 0.35,
		make(s) {
			const T = [w('numbers and letters') - 0.05, w('and letters primes') + 0.15, w('primes an address') - 0.05, w('an address for') - 0.05], rl = w('a ruler and') - 0.05, ro = w('and a way around') - 0.05, fu = w('the bag is full') - 0.2, ev = w('and it even closes') - 0.15, B = new Bag(s), I = packed(B, s, { ins: [0, 1, 2, 3].map(() => s.a - 1.2), size: 0.86 }), R = ruler(), v = V(), rin = Bag.P.rin, r0 = 0.27, ring = line(B.g, () => {}, 'teal', { width: 2.8, halo: 18, waves: 2, order: 6, hot: 0.6 }, 200), rad = line(B.g, () => {}, 'ivory' as any, { width: 1.8, halo: 11, order: 6 }, 8), dot = pebble(V(), 'gold', 0.055, 4), F = floor(s, 11, 6, -0.01); B.g.add(R, dot);
			s.on((t) => {
				const k = seg(t, s.a, s.a + 0.9), end = 1 - seg(t, s.b - 0.75, s.b - 0.05), CL = ev + 0.95, cl = seg(t, ev - 0.35, CL) ** 1.6, z = seg(t, ro + 0.1, ro + 1.3), cv = seg(t, fu + 0.2, ev + 0.6);
				/* the lid comes down, and this time it closes: a small click, and the light runs once around the edge */ const af = t - CL, land = af > 0 ? Math.exp(-9 * af) * Math.sin(34 * af) : 0, open = Math.max(0, lerp(1, 0, cl) + 0.012 * Math.max(0, land));
				s.orbit(lerp(lerp(-12, 6, seg(t, s.a - 1, fu + 1)), -14, cv), lerp(35, 19, cv), lerp(11.9, 11.6, cv), [0, lerp(0.95, 0.72, cv), lerp(-0.5, 0, cv)], [0, lerp(30, 0, cv)]); B.at(t, k * end, open, 0, (1 - z) * (0.7 + 0.3 * Math.sin(2.6 * t))); F.at(1.4 * cv * end, 0, 1); B.g.updateMatrixWorld(true);
				I.forEach((q, i) => { const h = win(t, T[i], T[i] + 1.0, 0.3); q.g.position.copy(q.home); q.g.position.y += 0.018 * Math.sin(1.3 * t + 1.7 * i) * (1 - cl) + 0.26 * h; q.g.position.z += 0.06 * h; q.g.rotation.set(-0.34, 0, 0); q.g.fade(k * end); q.lab.o = k * k * end * (1 - seg(cl, 0.30, 0.5)); q.g.u.uTime.value = t; B.light(i, q.g.position, q.c, (0.5 + 0.8 * h) * k); by(s, q.lab, q.g.localToWorld(v.set(0, 0, 0.1))); }); const hr = win(t, rl, rl + 1.0, 0.3); R.position.copy(Bag.P.rul); R.position.y += 0.03 + 0.10 * hr; R.position.z += 0.17 * hr; R.rotation.set(-0.30 + 0.10 * hr, 0, 0); B.light(4, R.position, 'gold', (0.45 + 0.7 * hr) * k); R.fade(t, k * end);
				/* the last piece hovers beside the bag, with somebody walking on it; then it goes into its place */ const z2 = 1 - (1 - z) ** 2, /* first down, then in over the edge from the right and from the front, so that it never passes before a card */ c = V(rin.x + 1.34 * (1 - z * z * (3 - 2 * z)), rin.y - 0.05 + 0.80 * (1 - z2) ** 2 + 0.33 * Math.sin(PI * z), rin.z + 0.25 * (1 - z2) + 0.33 * Math.sin(PI * z)), tl = lerp(0.95, 0, z), P = (a: number, o: THREE.Vector3, r = r0 * lerp(1.75, 1, seg(z, 0, 0.62))) => o.set(c.x + r * Math.cos(a), c.y + r * Math.sin(a) * Math.sin(tl), c.z - r * Math.sin(a) * Math.cos(tl)); ring.lay((x: number, o: THREE.Vector3) => P(TAU * x, o)); const kr = k * end; ring.mesh.visible = rad.mesh.visible = kr > 0.003; ring.at(t, 1, 1.05 * kr * (1 - seg(cl, 0.55, 0.85))); const a = 1.5 * (t - s.a) + 0.6; P(a, dot.position); dot.fade(kr * (1 - seg(cl, 0.55, 0.85))); dot.scale.setScalar(lerp(1.3, 1, z)); rad.lay((x: number, o: THREE.Vector3) => o.copy(c).lerp(dot.position, x)); rad.at(t, 1, 0.8 * kr * (1 - seg(cl, 0.55, 0.85)));
			});
		}
	},
	stone: {
		a: w('so the review is over') - 0.4, b: w("a page of mathematics isn't") - 0.35,
		make(s) {
			const bu = w('we build everything') - 0.3, bo = w('is in the book') - 0.1, ju = w("there's just one thing") - 0.2, fi = w('before the first stone') - 0.1, F = floor(s, 12, 6, -0.01), G = new THREE.Group(), D = 0.86, w0 = 0.74, h0 = 0.56, r1 = 1.32, r2 = r1 + w0, NP = 4, NV = 9, ys = NP * h0; s.add(G);
			/* an arch, stone by stone: two pillars of four, and nine stones that lean on each other */ const box8 = (q: [number, number][]) => [...q.map(([x, y]) => V(x, y, D / 2)), ...q.map(([x, y]) => V(x, y, -D / 2))], E8: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]], ST: { q: [number, number][]; o: number }[] = []; for (const e of [-1, 1]) for (let i = 0; i < NP; i++) { const x0 = e < 0 ? -r2 : r1, g = 0.02; ST.push({ q: [[x0 + g, i * h0 + g], [x0 + w0 - g, i * h0 + g], [x0 + w0 - g, (i + 1) * h0 - g], [x0 + g, (i + 1) * h0 - g]], o: i + (e > 0 ? 0.3 : 0) }); }
			for (let j = 0; j < NV; j++) { const a = (PI * j) / NV + 0.011, b = (PI * (j + 1)) / NV - 0.011, p = (z: number, r: number): [number, number] => [-r * Math.cos(z), ys + r * Math.sin(z)]; ST.push({ q: [p(a, r2 - 0.02), p(b, r2 - 0.02), p(b, r1 + 0.02), p(a, r1 + 0.02)], o: NP + Math.min(j, NV - 1 - j) + 0.15 }); }
			const L = ST.map(({ q, o }) => { const P = box8(q), l = new Wire(P, E8, { width: 1.25, halo: 8, tint: 'blue', order: 3 }); G.add(l.mesh); return { l, o }; }), B = block(w0 - 0.04, h0 - 0.04, D, { tint: 'gold', mix: 0.62, r: 0.035, edge: 0.10, order: 5, glow: 1.3 }), home = V(-r2 + w0 / 2, h0 / 2, 0), gl = new Wire([[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([x, z]) => V(home.x + (x * w0) / 2, 0.02, (z * D) / 2)), [[0, 1], [1, 2], [2, 3], [3, 0]], { width: 1.8, halo: 15, tint: 'gold', order: 2 }); s.add(B, gl.mesh);
			s.on((t) => {
				const end = 1 - seg(t, s.b - 0.75, s.b - 0.05), k = seg(t, s.a, s.a + 0.9) * end; s.orbit(lerp(-24, -8, seg(t, s.a - 1, s.b + 1)), lerp(9, 7, seg(t, s.a, s.b)), lerp(13.2, 12.2, seg(t, s.a, s.b)), [lerp(-0.2, -0.5, seg(t, ju, fi)), 2.0, 0], [0, 20]); F.at(1.4 * k, 0, 1); L.forEach(({ l, o }) => { const g = seg(t, s.a + 0.1 + 0.36 * o, s.a + 1.1 + 0.36 * o); l.p1.fill(g); l.set(); l.mesh.visible = g > 0.003 && end > 0.003; l.at(t, 0.62 * end * clamp(g * 7)); });
				/* the first stone comes down, and stops a hand above its place */ const d = seg(t, bu - 0.2, ju + 0.1), y = lerp(4.6, 0.62, d) + 0.03 * Math.sin(1.6 * t) * d; B.position.copy(home).add(V(-1.12 - 0.5 * (1 - d), y - 0.30, 0.25)); B.rotation.y = 0.35 + 0.5 * (1 - d) + 0.03 * Math.sin(1.1 * t); const kb = seg(t, bu - 0.2, bu + 0.7) * end; B.fade(kb); B.u.uTime.value = t; const gp = seg(t, bo, ju + 0.4) * end * (0.75 + 0.25 * Math.sin(2.6 * t)); gl.mesh.visible = gp > 0.003; gl.at(t, gp);
			});
		}
	},
	page: {
		a: w("a page of mathematics isn't") - 0.4, b: w('which ones') - 0.35,
		async make(s) {
			const nv = w('a page of a novel') - 0.4, th = w('and there are words') - 0.1, WD = [[262, 284, 583, w('that look quite') - 0.1], [781, 837, 691, w('harmless but') - 0.1], [156, 180, 734, w('but they mean') - 0.1]] as const, M = await page('turns'), N = await page('novel', 2.2), /* a marker pen: it darkens the paper, the letters stay black */ ul = WD.map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.DstColorFactor, blendDst: THREE.ZeroFactor })); m.renderOrder = 30; M.add(m); return m; }), white = new THREE.Color(1, 1, 1), pen = new THREE.Color(1, 0.72, 0.20), A0 = V(), B0 = V(); s.add(M, N);
			s.on((t) => { const end = 1 - seg(t, s.b - 0.6, s.b - 0.05), k = seg(t, s.a, s.a + 0.8) * end, n = seg(t, nv, nv + 1.0), c = seg(t, th - 0.1, th + 1.4); s.orbit(lerp(-7, 3, seg(t, s.a - 1, s.b + 1)), 3, lerp(10.6, 6.9, c), [lerp(lerp(0, 0.0, n), 1.55, c), lerp(0, -0.02, c), 0], [0, 0]); M.position.set(1.55 * n, 0, 0); N.position.set(lerp(-3.6, -1.55, n), 0, 0); M.rotation.y = -0.05 * n; N.rotation.y = 0.05; M.fade(k); N.fade(n * end * (1 - 0.6 * c)); M.u.all.value = 0.75; N.u.all.value = 0.75; ul.forEach((l, i) => { const [x0, x1, y, T] = WD[i], g = seg(t, T, T + 0.6); A0.copy(onPage(x0 - 3, y - 23, 0.012)); B0.copy(onPage(lerp(x0 - 3, x1 + 3, g), y + 3, 0.012)); l.position.copy(A0).add(B0).multiplyScalar(0.5); l.scale.set(Math.max(1e-4, Math.abs(B0.x - A0.x)), Math.abs(B0.y - A0.y), 1); l.visible = g > 0.003 && end > 0.003; (l.material as THREE.MeshBasicMaterial).color.copy(white).lerp(pen, end); }); });
		}
	},
	/* and what is in that cup? */
	cup: {
		a: w('which ones') - 0.4, b: w('is it tea') - 0.35,
		make(s) { const P = pond({ boat: false }); s.add(P.g); s.on((t) => { const k = seg(t, s.a, s.a + 0.7) * (1 - seg(t, s.b - 0.6, s.b - 0.05)), z = seg(t, s.a - 0.5, s.b + 1); s.orbit(lerp(-62, -50, z), lerp(9, 13, z), lerp(1.55, 1.25, z), [4.0, lerp(0.42, 0.385, z), -0.03], [0, 0]); s.cam.near = 0.05; s.cam.updateProjectionMatrix(); P.at(t, { k, who: null, sit: 0.45 - 0.25 * z, moon: MOON }); }); }
	},
	tea: {
		a: w('is it tea') - 0.4, b: END,
		make(s) {
			const te = w('tea or') - 0.05, or = w('or coffee') - 0.05, co = w('or coffee', true) - 0.55, ye = w('yes') - 0.05, C = cups(); s.add(C.g); cornerMark(s, ye + 0.75); const o = s.word('or', { x: 960, y: 300, s: 128, it: true, c: 'var(--gold)', in: [or, 0.5] });
			s.on((t) => { const end = 1 - seg(t, s.b - 1.25, s.b - 0.12), k = seg(t, s.a, s.a + 0.9) * end, y = seg(t, ye, ye + 0.5); s.orbit(lerp(-9, 7, seg(t, s.a - 1, s.b + 1)), lerp(17, 14, seg(t, s.a, s.b)), lerp(9.4, 8.6, seg(t, s.a, s.b)), [0, 0.86, 0], [0, 40]); C.at(t, k, Math.max(0.75 * win(t, te, or + 0.3, 0.35), y), Math.max(0.75 * win(t, co, ye, 0.35), y)); o.o = end; o.k = 1 + 0.10 * win(t, ye, ye + 1.0, 0.35); });
		}
	}
};
void key; void straight; void GO; void TE; void Wire;
