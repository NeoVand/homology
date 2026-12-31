// the lights go on, one after the other: H and its inventor of the word, any shape X, a number n
import { THREE, type Shot, seg, win, lerp, clamp, V, TAU, line, bead, who, ring, ball, genusMesh, setGlassFade } from './kit';
import { X } from './house';
import { mixc } from './apart';
import { fronted, pool, stand, GO, IV, N, sign, before } from './hs';
import { T, cam, speed, lights, nearness } from './tour';
type S = Parameters<Shot['make']>[0];
/** the house as it stands at this moment of the tour, with what the scene adds to it */
export async function onTour(s: S) { const F = await fronted(s), P = pool(s), D = stand(s); return { F, P, D, at(t: number, x: { on?: number[]; lit?: number[]; yl?: number[]; hide?: number[]; own?: number[]; k?: number; dim?: number; /** 0…1: something is shown beside the window; the other signs go out completely, so that nothing lies behind it */ hush?: number } = {}) { cam(s, t); const L = lights(t), own = x.own ?? L.own; F.at(t, { mo: speed(t), ...L, ...x, hide: Array.from({ length: N }, (_, i) => Math.max(x.hide?.[i] ?? 0, (x.hush ?? 0) * (1 - (own[i] ?? 0)))), dim: x.dim ?? L.dim, on: L.on.map((v, i) => clamp(v + (x.on?.[i] ?? 0))), lit: L.lit.map((v, i) => clamp(v * (1 - 0.72 * L.dim * (1 - L.own[i])) + (x.lit?.[i] ?? 0))), sign: L.sign.map((v, i) => clamp(v + 0.6 * (x.lit?.[i] ?? 0))) }); D.at(); return L; } }; }
/** a wave that runs from window to window */
export const wave = (t: number, a: number, step: number, d: number, i: number) => win(t, a + step * i, a + step * i + d, 0.35, 0.8);
export const shots: Record<string, Shot> = {
	names: {
		a: T.a - 0.55, b: T.H - 0.4,
		async make(s) { const G = await onTour(s); s.on((t) => { const k = seg(t, s.a, s.a + 1.0), nm = win(t, T.name - 0.1, T.kind - 0.2, 0.5, 0.6), kd = win(t, T.kind, T.year - 0.2, 0.5, 0.7), a = Array.from({ length: N }, (_, i) => i); G.at(t, { k, lit: a.map((i) => Math.max(0.55 * wave(t, T.run, 0.20, 0.5, i), 0.9 * nm)), on: a.map((i) => (i === 3 ? 0 : 0.30 * wave(t, T.run, 0.20, 0.5, i) + 0.42 * kd)), yl: a.map((i) => seg(t, T.year + 0.1 * i, T.year + 0.5 + 0.1 * i)) }); }); }
	},
	first: {
		a: T.H - 0.4, b: T.X - 0.05,
		async make(s) {
			const G = await onTour(s), CX = 1352, wd = s.tex('\\p{h}{H}\\p{r}{\\text{omology}}', { x: CX, y: 800, s: 138, parts: { h: [T.H + 0.2, 0.6], r: [T.H + 1.0, 0.8] } }); (wd.el.querySelector('.p-h') as HTMLElement).style.color = GO; const im = await who(s, 'poincare', { x: CX, y: 312, w: 440, in: [T.poin - 0.1, 1.0], size: 50 });
			s.on((t) => { const o = seg(t, s.a + 0.2, s.a + 1.2) * (1 - seg(t, s.b - 0.75, s.b - 0.1)), y = win(t, T.y95 - 0.1, s.b, 0.4); G.at(t, { yl: [y], hush: o }); G.P.at(CX, 540, 760, 660, 0.86 * o); wd.o = o; im.forEach((i) => (i.o = o)); void IV; });
		}
	},
	shape: {
		a: T.X - 0.05, b: T.n - 0.35,
		async make(s) {
			const G = await onTour(s), g = G.D.g, C = [ball(1.0), ring(0.92, 0.38), genusMesh(2, 0.62)].map(before) as any[]; const H = C.map((m) => { const q = new THREE.Group(); q.add(m); g.add(q); return q; }), sh = [X(2), X(0)].map(() => line(g, () => {}, 'gold', { width: 2, halo: 13, waves: 2, order: 6, depth: false }, 160));
			s.on((t) => {
				const L = G.at(t, { own: [seg(t, T.HX - 0.6, T.HX + 0.6), 0, 1], hush: seg(t, s.a + 0.2, s.a + 1.2) * (1 - seg(t, s.b - 0.6, s.b)) }), o = 1 - seg(t, s.b - 0.6, s.b), three = (i: number) => seg(t, T.any - 0.9 + 0.35 * i, T.any - 0.1 + 0.35 * i), one = seg(t, T.tor - 0.1, T.tor + 1.05), nx = nearness(t); void L; void nx;
				G.P.at(1390, 530, 760, 640, 0.86 * seg(t, s.a + 0.2, s.a + 1.2) * o);
				/* any shape: a ball, a ring, one with two openings; then the ring comes forward */ H.forEach((q, i) => { const me = i === 1, z = three(i) * (me ? 1 : 1 - seg(t, T.tor - 0.7, T.tor + 0.05)) * o, x0 = [950, 1300, 1650][i], p = G.D.P(lerp(x0, 1370, one), lerp(540, 520, one)); q.position.copy(p); q.scale.setScalar(Math.max(1e-3, (me ? lerp(0.70, 1.45, one) : 0.70 * (1 - 0.6 * one)) * lerp(0.6, 1, three(i)))); q.rotation.set(0.62 + 0.10 * Math.sin(0.6 * t + i), 0.35 * (t - s.a) + i, 0.10 * Math.sin(0.45 * t + i)); setGlassFade(C[i], z); q.visible = z > 0.003; });
				/* H of X: from both signs a thread runs to the ring */ const hx = seg(t, T.HX + 0.5, T.HX + 1.5) * o; [0, 2].forEach((w, j) => { /* over the letters, never through them */ const a = s.px(sign(w)), K = (j ? [[a[0] + 118, a[1] + 4], [a[0] + 175, a[1] + 6], [1092, 300], [1106, 366]] : [[a[0] + 14, a[1] - 70], [a[0] + 120, a[1] - 215], [1330, a[1] - 235], [1372, 300]]).map(([x, y]) => G.D.P(x, y)); sh[j].lay((x: number, q: THREE.Vector3) => { const y = 1 - x; return q.set(0, 0, 0).addScaledVector(K[0], y * y * y).addScaledVector(K[1], 3 * y * y * x).addScaledVector(K[2], 3 * y * x * x).addScaledVector(K[3], x * x * x); }); sh[j].at(t, hx, 1.1 * o * hx); });
			});
		}
	},
	number: {
		a: T.n - 0.35, b: T.door - 0.25,
		async make(s) {
			const G = await onTour(s), g = G.D.g, XX = [905, 1262, 1619], C = XX.map(() => before(ring(0.92, 0.38))) as any[], H = C.map((m, i) => { const q = new THREE.Group(); q.add(m); g.add(q); q.position.copy(G.D.P(XX[i], 470)); return q; }), tor = (u: number, v: number, o: THREE.Vector3, e = 1.02) => o.set((0.92 + 0.38 * e * Math.cos(v)) * Math.cos(u), 0.38 * e * Math.sin(v), (0.92 + 0.38 * e * Math.cos(v)) * Math.sin(u));
			const pt = bead(V(), 'gold', 0.10, 9), la = line(H[1], (x, o) => tor(TAU * x + 1.9, 1.0, o), 'gold', { width: 2.8, halo: 16, waves: 2, order: 9 }, 300), lb = line(H[1], (x, o) => tor(1.15, TAU * x + 1.0, o), 'rose', { width: 2.8, halo: 16, waves: 2, order: 9 }, 220); const coil = line(H[2], (x, o) => tor(TAU * x * 0.9999 + 1.2, TAU * 26 * x, o), 'teal', { width: 1.7, halo: 9, waves: 3, order: 9 }, 2600); H[0].add(pt); tor(1.35, 1.05, pt.position);
			const lab = XX.map((x, i) => s.tex(`n=${i}`, { x, y: 720, s: 78, in: [T.dim + 0.45 * i, 0.5] })), oneS = s.tex('1', { x: 0, y: 0, s: 170, c: GO });
			s.on((t) => {
				const o = seg(t, s.a + 0.3, s.a + 1.3) * (1 - seg(t, s.b - 0.7, s.b - 0.05)), pick = seg(t, T.one - 0.1, T.one + 0.7), ch = seg(t, T.one, T.one + 0.6) * 0; G.at(t, { hide: [0, ch], hush: o }); G.P.at(1330, 540, 760, 640, 0.88 * o);
				H.forEach((q, i) => { const z = seg(t, T.num - 0.3 + 0.35 * i, T.num + 0.6 + 0.35 * i) * o * (i === 1 ? 1 : 1 - 0.72 * pick), c = seg(t, T.dim + 0.45 * i, T.dim + 1.0 + 0.45 * i); q.scale.setScalar(lerp(0.70, i === 1 ? 0.80 : 0.66, pick)); q.rotation.set(0.62 + 0.05 * Math.sin(0.6 * t), 0.16 * Math.sin(0.5 * t), 0.06 * Math.sin(0.45 * t)); setGlassFade(C[i], z); q.visible = z > 0.003; if (i === 0) { pt.fade(c * z); pt.scale.setScalar(Math.max(1e-3, c)); } if (i === 1) { la.at(t, c, 1.15 * z * c); lb.at(t, seg(t, T.dim + 0.9, T.dim + 1.9), 1.15 * z * c); } if (i === 2) coil.at(t, seg(t, T.dim + 0.9, T.dim + 2.6), 0.95 * z * c); /* two dimensions: the whole skin */ lab[i].o = o * (i === 1 ? 1 : 1 - 0.62 * pick); lab[i].el.style.color = i === 1 ? mixc(IV, GO, pick) : IV; lab[i].k = i === 1 ? 1 + 0.12 * pick : 1; });
				oneS.o = 0; void ch;
			});
		}
	}
};

