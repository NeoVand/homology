// two lines of numbers, crossed: every point gets an address
import { THREE, type Shot, words, seg, win, lerp, key, clamp, TAU } from '../v1/eng';
import { who } from '../v1/who';
import { Board, Path, V, addr, liveAddr, by, line, straight, pebble, Beads, Thread, toned, GO, TE } from './kit4';
const w = words('plane'), wm = words('more');
const BO = { X: [-4, 4] as [number, number], Y: [-2, 3] as [number, number], u: 0.94, size: 40 }, cam = (s: any, t: number) => s.orbit(-3 + 0.12 * (t - w('so we choose a point')), 60, 14.2, [0, 0, -0.42], [0, 0]);
export const shots: Record<string, Shot> = {
	// the origin, the line of numbers, a second one, and three walks
	cross: {
		a: w('so we choose a point') - 0.4, b: w('every point has one address') + 0.35 /* the sheet stays: this scene blends into the next one */,
		make(s) {
			const or = w('and call it the origin'), th = w('through it runs'), se = w('now take a second one'), tu = w('and turn it'), fr = w('from here our gold point'), r3 = w('is three to the right'), u2 = w('and two up'), ad = w("so that's its address"), q = w('and where do you end up'), so = w('somewhere else'), fi = w('the first number always'), mi = w('with a minus'), le = w('you go left'), B = new Board(s, BO), P = B.P.bind(B);
			const O = pebble(P(0, 0, 0.1), 'gold', 0.1, 8); B.g.add(O); const wd = 0.62, y = 0.13, mk = (L: [number, number][], T: number[], C: any[]) => new Path(B.g, L.map(([a, b]) => P(a, b, y)), T, C, 0.55, 0.3, 0.1, 1.9);
			const A = mk([[0, 0], [1, 0], [2, 0], [3, 0], [3, 1], [3, 2]], [r3 - 0.1, r3 + 0.35, r3 + 0.8, u2 - 0.05, u2 + 0.45], ['gold', 'gold', 'gold', 'teal', 'teal']), D = mk([[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [2, 3]], [so - 0.1, so + 0.3, so + 0.8, so + 1.2, so + 1.6], ['gold', 'gold', 'teal', 'teal', 'teal']), M = mk([[0, 0], [-1, 0], [-2, 0], [-3, 0], [-3, -1]], [mi, mi + 0.4, mi + 0.8, mi + 1.3], ['gold', 'gold', 'gold', 'teal']); void wd;
			const la = s.tex(addr(3, 2), { x: 0, y: 0, s: 66, in: ad - 0.1 }), lb = s.tex(addr(2, 3), { x: 0, y: 0, s: 66, in: [q + 0.9, 0.7] }), lc = s.tex(addr('-3', '-1'), { x: 0, y: 0, s: 66, in: mi + 1.6 });
			s.on((t) => { cam(s, t); const go = 1; const one = seg(t, th - 0.1, th + 1.2), two = seg(t, se - 0.1, se + 0.8), tn = seg(t, tu - 0.1, tu + 2.2), gr = seg(t, tu + 1.8, tu + 3.4);
				B.place(t, { one, two, turn: tn, shift: 1.15 * (1 - seg(t, tu - 0.3, tu + 1.6)), lift: 0.34 * seg(t, se - 0.2, tu) * (1 - seg(t, tu + 1.7, tu + 2.6)), grid: gr, named: seg(t, th + 0.7, th + 1.6), named2: seg(t, tu + 2.2, tu + 3), shown: (n, i) => (i ? 1 : n === 0 ? 1 : 1), lit: (n, i) => (i ? 0 : n === 0 ? win(t, or - 0.2, fr, 0.8, 0.8) : 0) });
				/* the walk down from −3 passes where that number stands, so the number steps back first */ B.nm[0].get(-3)!.o *= 1 - seg(t, mi + 0.75, mi + 1.25); O.fade(seg(t, s.a + 0.2, s.a + 1) * (1 - seg(t, th + 0.4, th + 1.2))); const oa = seg(t, r3 - 0.5, r3); A.at(t, oa); const o2 = seg(t, so - 0.4, so); D.at(t, o2); M.at(t, seg(t, mi - 0.4, mi)); void go; void fi; void le;
				by(s, la, P(3, 2, y), 92, -44); { const z = seg(t, so + 1.3, so + 2.2); by(s, lb, P(lerp(-2.5, 2, z), lerp(1.5, 3, z), y), 92 * z, -44 * z); lb.k = lerp(1.35, 1, z); } by(s, lc, P(-3, -1, y), -128, 48); });
		}
	},
	// every point has one address
	every: {
		a: w('every point has one address') - 0.4, b: w('rene descartes showed') - 0.4,
		make(s) {
			const co = w('the two numbers are called'), B = new Board(s, { ...BO, names: false }), P = B.P.bind(B), L: { x: number; y: number; it: any }[] = [], Q = new Beads(54, 0.06, 'gold', 'teal').add(B.g); for (let y = -2; y <= 3; y++) for (let x = -4; x <= 4; x++) L.push({ x, y, it: s.tex(addr(x, y), { x: 0, y: 0, s: 34 }) });
			s.on((t) => { cam(s, t); const out = 1 - seg(t, s.b - 0.9, s.b - 0.1); B.place(t, { k: 1 - seg(t, s.b - 0.9, s.b - 0.1), shown: () => 1 - 0.75 * seg(t, s.a + 0.2, s.a + 1.4) }); L.forEach(({ x, y, it }, i) => { const d = Math.hypot(x, y), k = seg(t, s.a + 0.3 + 0.28 * d, s.a + 1.1 + 0.28 * d), g = clamp(1.2 - Math.abs((t - co) * 2.2 - d - 1.2)); Q.set(i, P(x, y, 0.1), k * out, clamp(0.15 + g), 1 + 0.35 * g); by(s, it, P(x, y, 0.05), 54, 25); it.o = k * out; }); });
		}
	},
	// Descartes, a curve with its equation, and a clock that shows eleven
	descartes: {
		a: w('rene descartes showed') - 0.4, b: wm('now let the point fly') - 0.4,
		async make(s) {
			const ge = w('he turned geometry'), bed = w('and he did most of'), el = w('he never got up'), eleven = w('before eleven', true), so = w('so next time somebody'); await who(s, 'descartes', { x: 560, y: 455, w: 620, in: [s.a + 0.35, 1.4], size: 60 });
			// a curve he asked others about in his letters: x³ + y³ = 3xy
			const G = new THREE.Group(); s.add(G); const u = 1.02, C = V(2.45, 0.8, 0), F = (x: number, o: THREE.Vector3) => { const a = lerp(-0.36, Math.PI / 2 + 0.36, x), c = Math.cos(a), z = Math.sin(a), r = (3 * c * z) / (c * c * c + z * z * z); return o.set(C.x - 0.55 + u * r * c, C.y - 0.75 + u * r * z, 0); }, o0 = V(C.x - 0.55, C.y - 0.75, 0);
			const X = line(G, straight(V(o0.x - 1.75, o0.y, 0), V(o0.x + 2.35, o0.y, 0)), null, { width: 1.1, halo: 9 }), Y = line(G, straight(V(o0.x, o0.y - 1.35, 0), V(o0.x, o0.y + 2.15, 0)), null, { width: 1.1, halo: 9 }), K = line(G, F, 'gold', { width: 2.4, halo: 16, waves: 0.8 }, 420), lx = line(G, () => {}, 'gold', { width: 1.4, halo: 9 }, 20), ly = line(G, () => {}, 'teal', { width: 1.4, halo: 9 }, 20), p = pebble(V(), 'gold', 0.085, 7); G.add(p);
			s.tex('x^3+y^3=3xy', { x: 1378, y: 905, s: 82, in: ge + 0.2, out: [bed - 0.5, 0.6] });
			// the clock
			const H = new THREE.Group(); H.position.set(2.35, 0.1, 0); s.add(H); const D = new Beads(12, 0.075, 'gold', 'blue').add(H), ring = new Thread(200, { width: 1.2, halo: 9, waves: 2 }); H.add(ring.mesh); ring.lay((x, o) => o.set(1.72 * Math.sin(x * TAU), 1.72 * Math.cos(x * TAU), 0)); const h1 = line(H, () => {}, 'gold', { width: 2.9, halo: 17, waves: 0.4 }, 24), h2 = line(H, () => {}, 'teal', { width: 2.1, halo: 13, waves: 0.4 }, 24), ax = pebble(V(0, 0, 0.02), 'gold', 0.075, 6); H.add(ax);
			s.on((t) => { s.orbit(2 * Math.sin(0.2 * (t - s.a)), 0, 14); const k = seg(t, s.a + 0.6, s.a + 1.8) * (1 - seg(t, bed - 0.5, bed + 0.2)), g = seg(t, s.a + 1.1, ge + 1.4); X.at(t, 1, 0.8 * k); Y.at(t, 1, 0.8 * k); K.at(t, g, 1.2 * k); const q = V(); F(clamp(t < ge + 1.4 ? g : 1 - seg(t, ge + 1.6, bed + 2.5)), q); p.position.copy(q); p.fade(k * seg(t, s.a + 1.1, s.a + 1.5)); lx.lay(straight(V(q.x, o0.y, 0), q)); ly.lay(straight(V(o0.x, q.y, 0), q)); const e = 0.9 * k * seg(t, ge - 0.4, ge + 0.4); lx.at(t, 1, e * clamp(Math.abs(q.y - o0.y) * 3)); ly.at(t, 1, e * clamp(Math.abs(q.x - o0.x) * 3));
				const c = seg(t, bed + 0.2, bed + 1.2) * (1 - seg(t, s.b - 0.9, s.b - 0.1)), hr = key(t, [[bed + 0.8, 6.0], [eleven, 11], [s.b, 11.06]]), a1 = (hr / 12) * TAU, a2 = hr * TAU, dn = 1 - seg(t, s.b - 0.9, s.b - 0.1); ring.at(t, 1, 0.8 * c); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, l = clamp(1.3 - 1.6 * Math.abs(((hr - i + 18) % 12) - 6)); D.set(i, V(1.72 * Math.sin(a), 1.72 * Math.cos(a), 0), c, l, i % 3 ? 1 : 1.35); } h1.lay((x, o) => o.set(x * 0.98 * Math.sin(a1), x * 0.98 * Math.cos(a1), 0)); h2.lay((x, o) => o.set(x * 1.46 * Math.sin(a2), x * 1.46 * Math.cos(a2), 0)); h1.at(t, 1, 1.25 * c); h2.at(t, 1, 1.15 * c); ax.fade(c); void el; void so; void dn; });
		}
	}
};
void clamp; void Path; void liveAddr; void toned; void GO; void TE;
