// two lines of numbers, crossed: every point gets an address
import { THREE, type Shot, words, seg, win, lerp, key, clamp, TAU } from '../v1/eng';
import { who } from '../v1/who';
import { Wire, Board, Path, V, addr, liveAddr, signed, by, line, straight, pebble, Beads, rnd, Thread, toned, GO, TE } from './kit4';
const w = words("plane"), wc = words("curve"), wm = words("dims");
const BO = { X: [-4, 4] as [number, number], Y: [-2, 3] as [number, number], u: 0.94, size: 40 }, cam = (s: any, t: number) => s.orbit(-3 + 0.12 * (t - w('so we choose a point')), 60, 14.2, [0, 0, -0.42], [0, 0]);
export const shots: Record<string, Shot> = {
	// the origin, the line of numbers, a second one, and three walks
	cross: {
		a: w('so we choose a point') - 0.4, b: w('every point has one address') + 0.35 /* the sheet stays: this scene blends into the next one */,
		make(s) {
			const or = w('and call it the origin'), th = w('through it runs'), se = w('now take a second one'), tu = w('and turn it'), fr = w('from here our gold point'), r3 = w('is three to the right'), u2 = w('and two up'), ad = w("so that's its address"), q = w('and where do you end up'), so = w('somewhere else'), fi = w('the first number always'), mi = w('with a minus'), le = w('you go left'), B = new Board(s, BO), P = B.P.bind(B), FR = B.front();
			const O = pebble(P(0, 0), 'gold', 0.1, 8); FR.add(O);
			/* we choose a point: first there are many, all alike. One of them turns gold, and the others go */ const ch = w('choose a point'), M0: [number, number][] = [[0, 0]]; for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) { const x = -4.3 + 1.075 * i + 0.62 * (rnd(i * 7 + j, 4) - 0.5) + (j % 2 ? 0.27 : -0.27), z = -2.1 + 1.03 * j + 0.6 * (rnd(i * 7 + j, 9) - 0.5); if (Math.hypot(x, z) > 0.62) M0.push([x, z]); } const many = new Beads(M0.length, 0.05, 'gold', 'ice').add(FR); const wd = 0.62, y = 0, mk = (L: [number, number][], T: number[], C: any[]) => new Path(FR, L.map(([a, b]) => P(a, b, y)), T, C, 0.55, 0.3, 0.1, 1.9);
			const A = mk([[0, 0], [1, 0], [2, 0], [3, 0], [3, 1], [3, 2]], [r3 - 0.1, r3 + 0.35, r3 + 0.8, u2 - 0.05, u2 + 0.45], ['gold', 'gold', 'gold', 'teal', 'teal']), D = mk([[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [2, 3]], [so - 0.1, so + 0.3, so + 0.8, so + 1.2, so + 1.6], ['gold', 'gold', 'teal', 'teal', 'teal']), M = mk([[0, 0], [-1, 0], [-2, 0], [-3, 0], [-3, -1]], [mi, mi + 0.4, mi + 0.8, mi + 1.3], ['gold', 'gold', 'gold', 'teal']); void wd;
			const la = s.tex(addr(3, 2), { x: 0, y: 0, s: 66, in: ad - 0.1 }), lb = s.tex(addr(2, 3), { x: 0, y: 0, s: 66, in: [q + 0.9, 0.7] }), lc = s.tex(addr('-3', '-1'), { x: 0, y: 0, s: 66, in: mi + 1.6 });
			s.on((t) => { cam(s, t); M0.forEach(([x, z], i) => { const r = Math.hypot(x, z), on = 0.45 * rnd(i, 2); many.set(i, P(x, z), seg(t, s.a + 0.1 + on, s.a + 0.7 + on) * (i ? 1 - seg(t, or + 0.1 + 0.22 * (5 - r), or + 0.8 + 0.22 * (5 - r)) : 1 - seg(t, ch + 0.3, ch + 0.7)), 0, 1 + 0.2 * Math.sin(2.1 * t + 5 * rnd(i))); }); const go = 1; const one = seg(t, th - 0.1, th + 1.2), two = seg(t, se - 0.1, se + 0.8), tn = seg(t, tu - 0.1, tu + 2.2), gr = seg(t, tu + 1.8, tu + 3.4);
				B.place(t, { one, two, turn: tn, shift: 1.15 * (1 - seg(t, tu - 0.3, tu + 1.6)), lift: 0.34 * seg(t, se - 0.2, tu) * (1 - seg(t, tu + 1.7, tu + 2.6)), grid: gr, named: seg(t, th + 0.7, th + 1.6), named2: seg(t, tu + 2.2, tu + 3), shown: (n, i) => (i ? 1 : n === 0 ? 1 : 1), lit: (n, i) => (i ? 0 : n === 0 ? win(t, or - 0.2, fr, 0.8, 0.8) : 0) });
				/* the walk down from −3 passes where that number stands, so the number steps back first */ B.nm[0].get(-3)!.o *= 1 - seg(t, mi + 0.75, mi + 1.25); O.fade(seg(t, ch + 0.25, ch + 0.85) * (1 - seg(t, th + 0.4, th + 1.2))); const oa = seg(t, r3 - 0.5, r3); A.at(t, oa); const o2 = seg(t, so - 0.4, so); D.at(t, o2); M.at(t, seg(t, mi - 0.4, mi)); void go; void fi; void le;
				by(s, la, P(3, 2, y), 92, -46); { const z = seg(t, so + 1.3, so + 2.2); by(s, lb, P(lerp(-2.5, 2, z), lerp(1.5, 3, z), y), 92 * z, -44 * z); lb.k = lerp(1.35, 1, z); } by(s, lc, P(-3, -1, y), -128, 48); });
		}
	},
	// every point has one address
	every: {
		a: w('every point has one address') - 0.4, b: wc('rene descartes showed') - 0.4,
		make(s) {
			const co = w('the two numbers are called'), B = new Board(s, { ...BO, names: false }), P = B.P.bind(B), L: { x: number; y: number; it: any }[] = [], Q = new Beads(54, 0.06, 'gold', 'teal').add(B.front()); for (let y = -2; y <= 3; y++) for (let x = -4; x <= 4; x++) L.push({ x, y, it: s.tex(addr(x, y), { x: 0, y: 0, s: 34 }) });
			s.on((t) => { cam(s, t); const out = 1 - seg(t, s.b - 0.9, s.b - 0.1); B.place(t, { k: 1 - seg(t, s.b - 0.9, s.b - 0.1), shown: () => 1 - 0.75 * seg(t, s.a + 0.2, s.a + 1.4) }); L.forEach(({ x, y, it }, i) => { const d = Math.hypot(x, y), k = seg(t, s.a + 0.3 + 0.28 * d, s.a + 1.1 + 0.28 * d), g = clamp(1.2 - Math.abs((t - co) * 2.2 - d - 1.2)); Q.set(i, P(x, y), k * out, clamp(0.15 + g), 1 + 0.35 * g); by(s, it, P(x, y), 54, 25); it.o = k * out; }); });
		}
	},
	// Descartes in bed, and a clock that shows eleven
	descartes: {
		a: wc('rene descartes showed') - 0.4, b: wc('this curve is one of his') - 0.4,
		async make(s) {
			const bed = wc('and he did most of'), eleven = wc('before eleven', true); await who(s, 'descartes', { x: 600, y: 455, w: 640, in: [s.a + 0.35, 1.4], size: 60 });
			const H = new THREE.Group(); H.position.set(2.25, 0.1, 0); s.add(H); const D = new Beads(12, 0.075, 'gold', 'blue').add(H), ring = new Thread(240, { width: 1.5, halo: 11, waves: 2 }); H.add(ring.mesh); ring.lay((x, o) => o.set(1.78 * Math.sin(x * TAU), 1.78 * Math.cos(x * TAU), 0)); const h1 = line(H, () => {}, 'gold', { width: 3, halo: 17, waves: 0.4 }, 24), h2 = line(H, () => {}, 'teal', { width: 2.2, halo: 13, waves: 0.4 }, 24), ax = pebble(V(0, 0, 0.02), 'gold', 0.075, 6); H.add(ax);
			// what he worked at while he lay there: a sheet with a point that wanders over it
			s.on((t) => { s.orbit(2 * Math.sin(0.2 * (t - s.a)), 0, 14); const c = seg(t, s.a + 0.9, s.a + 2.3) * (1 - seg(t, s.b - 0.9, s.b - 0.1)), hr = key(t, [[s.a + 1, 5.6], [bed, 6.4], [eleven + 0.1, 11], [s.b, 11.04]]), a1 = (hr / 12) * TAU, a2 = hr * TAU; ring.at(t, seg(t, s.a + 0.9, s.a + 2.6), 0.95 * c); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, l = clamp(1.3 - 1.6 * Math.abs(((hr - i + 18) % 12) - 6)); D.set(i, V(1.78 * Math.sin(a), 1.78 * Math.cos(a), 0), c * seg(t, s.a + 1 + 0.1 * i, s.a + 1.6 + 0.1 * i), l, i % 3 ? 1 : 1.35); } h1.lay((x, o) => o.set(x * 1.0 * Math.sin(a1), x * 1.0 * Math.cos(a1), 0)); h2.lay((x, o) => o.set(x * 1.5 * Math.sin(a2), x * 1.5 * Math.cos(a2), 0)); h1.at(t, 1, 1.2 * c); h2.at(t, 1, 1.1 * c); ax.fade(c); });
		}
	},
	// the leaf: a point draws it, one line of algebra describes it, and every point is tested
	folium: {
		a: wc('this curve is one of his') - 0.4, b: wm('now let the point fly') - 0.4,
		make(s) {
			const c1 = wc('it comes in from'), o1 = wc('runs through the origin'), r1 = wc('goes once around'), x1 = wc('crosses its own path'), l1 = wc('and leaves at'), le = wc('at the bottom right', true), eq = wc('x cubed plus y cubed'), tr = wc('now try to describe'), tip = wc('take the tip'), at = wc("it's at one and a half"), cu = wc('cube both numbers'), s1 = wc('and you get six'), t1 = wc('and three times one'), s2 = wc('is six and three quarters too'), ev = wc('every point on the curve'), no = wc('and no other point'), so = wc('so a shape has turned');
			const B = new Board(s, { X: [-2, 2], Y: [-2, 2], u: 1.03, size: 38, end: 0.32 }), u = 1.03; B.g.rotation.x = Math.PI / 2; B.g.position.set(-1.98, 0.1, 0);
			const F = (a: number, o: THREE.Vector3, z = 0) => { const c = Math.cos(a), q = Math.sin(a), r = (3 * c * q) / (c * c * c + q * q * q); return o.set(r * c * u, z, -r * q * u); }, a0 = -0.565, a9 = Math.PI / 2 + 0.565, P2 = V(), val = (a: number) => { F(a, P2); return [P2.x / u, -P2.z / u]; };
			// the angle runs so that the point moves at an even pace
			const N = 900, L = [0], q0 = V(), q1 = V(); F(a0, q0); for (let i = 1; i <= N; i++) { F(lerp(a0, a9, i / N), q1); L.push(L[i - 1] + q0.distanceTo(q1)); q0.copy(q1); } const ang = (g: number) => { const d = clamp(g) * L[N]; let lo = 0, hi = N; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L[m] <= d) lo = m; else hi = m; } return lerp(a0, a9, (lo + (d - L[lo]) / Math.max(1e-9, L[hi] - L[lo])) / N); }, G = (a: number) => { const x = ((a - a0) / (a9 - a0)) * N, i = Math.min(N - 1, Math.floor(x)); return lerp(L[i], L[i + 1], x - i) / L[N]; };
			const K = new Thread(620, { width: 2.7, halo: 19, waves: 1, soft: 0.03 }); K.mesh.renderOrder = 4; const FR = B.front(); FR.add(K.mesh); K.lay((x, o) => F(ang(x), o)); toned(K, 'gold'); const p = pebble(V(), 'gold', 0.095, 8); FR.add(p); const way = new Wire([V(), V(), V()], [[0, 1], [1, 2]], { width: 1.9, halo: 12, tint: ['gold', 'teal'] }); FR.add(way.mesh); const bad = pebble(V(), 'rose', 0.095, 8); FR.add(bad);
			const g0 = G(0), g1 = G(Math.PI / 2), gt = G(Math.PI / 4), gg = (t: number) => key(t, [[c1 - 0.2, 0], [o1 + 0.55, g0], [r1 + 0.1, lerp(g0, gt, 0.25)], [x1 + 0.6, g1], [le + 0.5, 1]]), wander = (t: number) => { /* back from the end to the tip, then on through the whole curve */ return key(t, [[le + 0.5, 1], [tr + 0.4, 1], [tip + 0.7, gt], [ev, gt], [ev + 1.6, lerp(gt, g0, 0.75)], [no - 0.1, lerp(g0, 0, 0.35)], [so, lerp(g0, 0, 0.35)], [s.b, gt]]); };
			const X = 1420, tx = s.tex('x^3+y^3=3xy', { x: X, y: 330, s: 104, in: [eq, 2.6], how: 'write' }); void tx;
			const nm = s.tex(`\\left(\\textcolor{${GO}}{1.5},\\,\\textcolor{${TE}}{1.5}\\right)`, { x: 0, y: 0, s: 58, in: at, out: [ev - 0.4, 0.5] }); s.tex(`\\textcolor{${GO}}{1.5}^3+\\textcolor{${TE}}{1.5}^3\\p{a}{{}=6.75}`, { x: X, y: 500, s: 74, in: cu - 0.1, out: [ev - 0.4, 0.5], parts: { a: { in: s1 + 0.2, c: 'var(--gold)' } } }); s.tex(`3\\cdot\\textcolor{${GO}}{1.5}\\cdot\\textcolor{${TE}}{1.5}\\p{a}{{}=6.75}`, { x: X, y: 640, s: 74, in: t1 - 0.1, out: [ev - 0.4, 0.5], parts: { a: { in: s2 - 0.1, c: 'var(--gold)' } } });
			/* the row keeps its width when a minus sign comes */ const num = (x: number) => signed(x, 2, 0.03, true), xy = (t: number) => { if (t > no - 0.1) { const k = seg(t, no - 0.1, no + 0.9); const [x, y] = val(ang(wander(t))); return [lerp(x, -0.8 + 0.12 * Math.sin(1.4 * t), k), lerp(y, -0.7 + 0.1 * Math.sin(1.1 * t + 1), k)]; } return val(ang(wander(t))); };
			const v1 = s.live((t) => { const [x, y] = xy(t); return `x^3+y^3=${num(x ** 3 + y ** 3)}`; }, { x: X, y: 500, s: 74, in: ev + 0.25, out: [so - 0.2, 0.6] }), v2 = s.live((t) => { const [x, y] = xy(t); return `\\hphantom{x^3+y^3}\\mathllap{3xy}=${num(3 * x * y)}`; }, { x: X, y: 640, s: 74, in: ev + 0.25, out: [so - 0.2, 0.6] });
			s.on((t) => { s.orbit(-7 + 0.13 * (t - s.a), 5, 14, [0, 0, 0]); B.place(t, { k: seg(t, s.a, s.a + 1.1), named: 1 }); const g = t < le + 0.5 ? gg(t) : 1; K.at(t, g, (1.25 + 0.35 * win(t, so - 0.2, s.b - 0.6, 0.8, 0.6)) * seg(t, c1 - 0.3, c1)); const a = ang(t < le + 0.5 ? g : wander(t)); F(a, p.position); const off = seg(t, no - 0.1, no + 0.3) * (1 - seg(t, so - 0.2, so + 0.4)); p.fade(seg(t, c1 - 0.5, c1) * (1 - off)); { const [x, y] = xy(t); bad.position.set(x * u, 0, -y * u); bad.fade(off); const col = `color-mix(in oklab, #f28db6 ${(100 * seg(t, no, no + 0.5)).toFixed(0)}%, #f3c46c)`; for (const i of [v1, v2]) i.el.style.color = col; }
				const [x, y] = val(a), k = win(t, at - 0.6, ev - 0.2, 0.7, 0.6); way.set([V(0, 0, 0), V(x * u, 0, 0), V(x * u, 0, -y * u)]); way.trace(t, seg(t, at - 0.6, at + 0.9), 1.1 * k); by(s, nm, B.g.localToWorld(B.P(1.5, 1.5, 0)), 40, -64); });
		}
	}
};
void clamp; void Path; void liveAddr; void toned; void GO; void TE;
