// the son turns the fifth stone round, sets his trap and draws his conclusions; the trap never snaps, because he has walked into a new world
import { THREE, type Shot, words, seg, win, key, lerp, clamp, V, line, straight, bead } from './kit';
import { stand } from '../v7/hs';
import { who } from '../v1/who';
import { pic } from './pic';
import { slab } from './slab';
import { handwriting } from './geo';
import { corner3, inDisk } from './corner';
import { disk3 } from './disk3';
import { straightAt, move, type C2 } from './disk';
const w = words('son');
const S = { a: w('but janos bolyai'), kept: w('he kept the first four'), cross: w('and then he crossed out'), wr: w('and wrote down the opposite'), thr: w('through this point'), why: w('why would anybody'), trap: w("because it's a trap"), iff: w('if the fifth sentence really'), run: w("you'll have to run into"), tf: w('true and false at'), won: w("and then you've won"), shown: w("you've shown that"), set: w('so he set the trap'), ang: w('the angles of a triangle'), rect: w("there isn't a single"), big: w("and you can't make a triangle"), shape: w('without changing its shape'), crazy: w('every one of these'), page: w('page after page'), never: w('and the trap never'), und: w('and then he understood'), walked: w('he had walked into'), y23: w('in 1823'), i: w('i have created'), rus: w('and far away in russia'), lob: w('nikolai lobachevsky'), same: w('the very same world'), nei: w('and neither of them') };
export const shots: Record<string, Shot> = {
	another: {
		a: S.a - 0.35, b: S.why - 0.3,
		async make(s) {
			const D = stand(s), g = D.g, A = await Promise.all(['ax1', 'ax2', 'ax3', 'ax4'].map((f, i) => slab(s, f, 4 + i))), B = await slab(s, 'ax5s', 12), N = await slab(s, 'ax5n', 12), ls = (c: any, o = {}) => line(g, () => {}, c, { width: 2.8, halo: 16, waves: 1.0, order: 8, depth: false, ...o }, 90), L0 = ls('gold'), M = [-3, -2, -1, 0, 1, 2, 3].map(() => ls('teal', { width: 2.3 })), X = [ls('rose', { width: 5.2, halo: 22, order: 15 }), ls('rose', { width: 5.2, halo: 22, order: 15 })], P = bead(V(), 'gold', 0.085, 16); g.add(P); const XS = [170, 420, 670, 920];
			s.on((t) => {
				s.orbit(0, 0, 14); D.at(); const up = seg(t, s.a, s.a + 0.9), end = 1 - seg(t, s.b - 0.6, s.b - 0.05), f = seg(t, S.cross - 0.9, S.cross + 0.1), keep = t > S.kept - 0.1 ? Math.exp(-0.8 * (t - S.kept)) : 0;
				A.forEach((o, i) => { const sw = (t - S.kept - 0.16 * i) / 1.0; o.at(t, { x: XS[i] - 60 * f, y: 900, h: 380, floor: 900, mir: 0.25, k: up * end * (1 - f), l: 1.1, gold: 1 + 0.3 * keep, sweep: sw > 0 && sw < 1 ? sw : -1 }); });
				/* the fifth comes forward, is struck out, turns round, and on its back there is room */ const tn = Math.PI * seg(t, S.wr - 0.15, S.wr + 0.95), pose = { x: lerp(1500, 520, f), y: lerp(900, 1015, f), h: lerp(380, 950, f), floor: lerp(900, 1100, f), mir: 0.25 * (1 - f), k: up * end, l: 1.12 }; B.at(t, { ...pose, k: tn < Math.PI / 2 ? pose.k : 0, turn: tn }); N.at(t, { ...pose, k: tn >= Math.PI / 2 ? pose.k : 0, turn: tn, on: [0, 1, 2, 3, 4, 5].map((i) => clamp((t - S.wr - 0.9 - (i ? S.thr - S.wr - 0.5 + 0.62 * (i - 1) : 0)) / 0.7)) });
				const kx = (1 - seg(t, S.wr - 0.35, S.wr - 0.05)) * end; [[320, 330, 720, 800], [725, 345, 315, 785]].forEach(([x0, y0, x1, y1], i) => { const a = D.P(x0, y0), b = D.P(x1, y1); X[i].lay((x: number, o: THREE.Vector3) => { o.lerpVectors(a, b, x); o.x += 0.06 * Math.sin(5 * x + i); o.y += 0.05 * Math.sin(7 * x + 2 * i); return o; }); X[i].at(t, seg(t, S.cross + 0.55 + 0.42 * i, S.cross + 0.92 + 0.42 * i), 1.25 * kx); });
				/* beside it, what it says: a line, a point, and more than one line that never comes down to it */ const kd = seg(t, S.cross - 0.2, S.cross + 0.8) * end, q = D.P(1390, 400), ly = D.P(1390, 800).y; L0.lay(straight(V(D.P(960, 0).x, ly), V(D.P(1820, 0).x, ly))); L0.at(t, seg(t, S.cross, S.cross + 1.0), 1.15 * kd); P.position.copy(q); P.scale.setScalar(Math.max(1e-3, kd));
				M.forEach((l, i) => { const j = i - 3, a = 0.115 * j, W = 2.37, on = j === 0 ? seg(t, S.cross + 0.5, S.cross + 1.5) : seg(t, S.thr + 1.0 + 0.24 * Math.abs(j), S.thr + 1.9 + 0.24 * Math.abs(j)); l.lay((x: number, o: THREE.Vector3) => { const y = (2 * x - 1) * W, d = y * Math.tan(a), c = 0.58; return o.set(q.x + y, q.y + c * Math.tanh(d / c), 0); }); l.at(t, on, (j ? 0.95 : 1.15) * kd * (on > 0 ? 1 : 0)); });
			});
		}
	},
	trap: {
		a: S.why - 0.35, b: S.set + 1.30,
		async make(s) {
			const B = await pic(s, 'trap', 2, { rim: 0.85 }), N = await slab(s, 'ax5n', 3), wt = s.word('true', { x: 0, y: 0, s: 120, it: true, c: '#5fd6cf', in: [S.tf - 0.05, 0.5] }), wf = s.word('false', { x: 0, y: 0, s: 120, it: true, c: '#f28db6', in: [S.tf + 0.35, 0.5] });
			s.on((t) => { const up = seg(t, s.a, s.a + 0.9), end = 1 - seg(t, s.b - 0.6, s.b - 0.05), z = key(t, [[s.a - 1, 1.03], [S.iff, 1.10], [S.run + 1, 1.62], [S.won + 1, 1.66], [s.b + 1, 1.16]]), fx = key(t, [[s.a - 1, 960], [S.iff, 940], [S.run + 1, 800], [S.won + 1, 800], [s.b + 1, 930]]), fy = key(t, [[s.a - 1, 540], [S.iff, 540], [S.run + 1, 500], [S.won + 1, 500], [s.b + 1, 540]]), q = (x: number, y: number): [number, number] => [960 + (x - fx) * z, 540 + (y - fy) * z], fl = 0.97 + 0.03 * Math.sin(7.3 * t) * Math.sin(4.1 * t), bait = seg(t, S.trap - 0.3, S.trap + 0.7); const c = q(960, 540); B.at({ x: c[0], y: c[1], w: 1920 * z, k: up * end, l: fl, spot: [q(830, 540)[0], q(830, 540)[1], 760 * z, 0.45 * seg(t, S.iff, S.run)] });
				const ps = q(800, 640), tf = seg(t, S.run - 0.2, S.tf); N.at(t, { x: ps[0], y: ps[1] - 30 * (1 - bait) * z, h: 262 * z, k: up * end * bait * (1 - tf + seg(t, S.won + 2.5, S.won + 3.3)), l: 0.95 * fl, gold: 1.1 }); [wt, wf].forEach((o, i) => { const tg = seg(t, S.tf + 0.9, S.tf + 1.9), p = q(800 + (i ? 1 : -1) * lerp(95, 74, tg), 520); o.q.x = p[0] + 2.2 * Math.sin(23 * t + i) * tg * (1 - seg(t, S.won, S.won + 0.8)); o.q.y = p[1]; o.k = (z / 1.64) * (1 + 0.05 * tg); o.o = end * (1 - seg(t, S.won + 1.6, S.won + 2.4)); }); });
			void [S.shown, win];
		}
	},
	/* three conclusions, each crazier than the other. They are drawn exactly as that world has them */
	drawn: {
		a: S.set + 0.7, b: S.crazy + 0.6,
		async make(s) {
			const D = stand(s), g = D.g, H = (c: any, o = {}) => line(g, () => {}, c, { width: 2.8, halo: 16, waves: 0.9, order: 8, depth: false, ...o }, 120), col = ['gold', 'rose', 'teal', 'violet'] as const;
			/* a figure from its corners (in the curved world), drawn with R px for the whole map */ const fig = (n: number, c: string) => { const E = Array.from({ length: n }, () => H(c)), W = Array.from({ length: n }, (_, i) => corner3(g, col[i], 5)); return { at(t: number, Q: C2[], C: [number, number], R: number, k: number, u: number, uw: number, skipW = -1) { const P = (z: C2) => D.P(C[0] + R * z[0], C[1] - R * z[1]), len = (a: C2, b: C2) => { const m = move(b, [-a[0], -a[1]]); return 2 * Math.atanh(Math.min(0.999999, Math.hypot(...m))); }, ang = (a: C2, b: C2) => { const m = move(b, [-a[0], -a[1]]); return Math.atan2(m[1], m[0]); }, sum: number[] = []; Q.forEach((a, i) => { const b = Q[(i + 1) % n], z = Q[(i + n - 1) % n], L = len(a, b), th = ang(a, b); E[i].lay((x: number, o: THREE.Vector3) => o.copy(P(straightAt(a, th, L * x)))); E[i].at(t, seg(u, i / n, (i + 1) / n), 1.12 * k * (u > 0 ? 1 : 0)); let d = ang(a, z) - th; while (d < 0) d += 2 * Math.PI; while (d > 2 * Math.PI) d -= 2 * Math.PI; let a0 = th; if (d > Math.PI) { a0 = ang(a, z); d = 2 * Math.PI - d; } sum.push((d * 180) / Math.PI); if (i !== skipW) W[i].at(inDisk(a, a0, d, (0.34 * 2 * D.U) / R / (1 - a[0] * a[0] - a[1] * a[1]) * 0.5, P), k * seg(uw, 0.18 * i, 0.5 + 0.18 * i)); }); return sum; } }; };
			const T1 = fig(3, 'gold'), Q1 = fig(4, 'gold'), T2 = fig(3, 'gold'), X = [400, 960, 1520], Y = 470; let a1 = 0, a2 = 0, a3 = 0;
			const reg = (r: number): C2[] => [0, 1, 2].map((i) => { const a = Math.PI / 2 + (2 * Math.PI * i) / 3; return [r * Math.cos(a), r * Math.sin(a)] as C2; });
			/* three right angles, and the fourth is too small */ const lam = (b: number): C2[] => { const x = Math.tanh(b / 2), hx = (x0: number) => x0, o: C2 = [0, 0]; const A: C2 = [hx(x), 0], B: C2 = [0, x], s2 = Math.sinh(b), /* the corner lies on the diagonal: tanh(d)=… from the right angles */ c2 = Math.acosh(Math.cosh(b) * 1), d = (() => { let lo = 0, hi = 6; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2, z: C2 = [Math.tanh(m / 2) * Math.SQRT1_2, Math.tanh(m / 2) * Math.SQRT1_2], q = move(z, [-A[0], 0]); if (Math.atan2(q[1], q[0]) < Math.PI / 2) hi = m; else lo = m; } return lo; })(); void [s2, c2]; return [o, A, [Math.tanh(d / 2) * Math.SQRT1_2, Math.tanh(d / 2) * Math.SQRT1_2], B]; }, LM = lam(0.78);
			const n1 = s.live(() => `${a1.toFixed(0)}^\\circ`, { x: X[0], y: 830, s: 76, c: '#f6efdd', in: [S.ang + 0.8, 0.6] }), lb = s.word('less than 180°', { x: X[0], y: 912, s: 52, c: '#aab4d6', in: [S.ang + 1.2, 0.6] }), n2 = s.live(() => `90^\\circ,\\;90^\\circ,\\;90^\\circ,\\;${a2.toFixed(0)}^\\circ`, { x: X[1], y: 830, s: 64, c: '#f6efdd', in: [S.rect + 1.0, 0.6] }), lb2 = s.word('never four', { x: X[1], y: 912, s: 52, c: '#aab4d6', in: [S.rect + 1.3, 0.6] }), n3 = s.live(() => `${a3.toFixed(0)}^\\circ,\\;${a3.toFixed(0)}^\\circ,\\;${a3.toFixed(0)}^\\circ`, { x: X[2], y: 830, s: 64, c: '#f6efdd', in: [S.big + 0.6, 0.6] }), lb3 = s.word('bigger, and thinner', { x: X[2], y: 912, s: 52, c: '#aab4d6', in: [S.shape, 0.6] });
			s.on((t) => { s.orbit(0, 0, 14); D.at(); const end = 1 - seg(t, s.b - 0.6, s.b - 0.05), sw = 0.04 * Math.sin(0.7 * t); const tq: C2[] = [[-0.62 + sw, -0.42], [0.66, -0.36 + sw], [0.04, 0.70 - sw]]; a1 = T1.at(t, tq, [X[0], Y], 330, end, seg(t, S.set + 1.1, S.ang - 0.2), seg(t, S.ang - 0.1, S.ang + 0.9)).reduce((a, b) => a + b, 0); a2 = Q1.at(t, LM, [X[1] - 205, Y + 205], 640, end, seg(t, S.rect - 0.1, S.rect + 1.0), seg(t, S.rect + 0.6, S.rect + 1.4))[2]; const r = key(t, [[S.big, 0.20], [S.big + 0.6, 0.22], [S.shape + 0.9, 0.86], [s.b + 1, 0.90]]); a3 = T2.at(t, reg(r), [X[2], Y + 30], 330, end, seg(t, S.big - 0.1, S.big + 0.6), seg(t, S.big + 0.3, S.big + 0.9))[0]; [n1, lb, n2, lb2, n3, lb3].forEach((o) => (o.o = end)); });
		}
	},
	/* page after page; and the stick still stands */
	still: {
		a: S.crazy + 0.2, b: S.und - 0.3,
		async make(s) { const B = await pic(s, 'trap', 2, { rim: 0.85 }), HP = await pic(s, 'heap', 4), N = await slab(s, 'ax5n', 3); s.on((t) => { const up = seg(t, s.a, s.a + 0.8), end = 1 - seg(t, s.b - 0.6, s.b - 0.05), z = key(t, [[s.a - 1, 1.30], [s.b + 1, 1.10]]), q = (x: number, y: number): [number, number] => [960 + (x - 1010) * z, 540 + (y - 540) * z], fl = 0.80 + 0.04 * Math.sin(7.3 * t) * Math.sin(4.1 * t), c = q(960, 540), ps = q(800, 640), gr = seg(t, S.page - 0.5, S.page + 1.5), hp = q(1480, 880), tr = 1.3 * Math.sin(17 * t) * win(t, S.never - 0.2, S.never + 0.7, 0.2, 0.5); B.at({ x: c[0] + tr, y: c[1], w: 1920 * z, k: up * end, l: fl }); N.at(t, { x: ps[0] + tr, y: ps[1], h: 262 * z, k: up * end, l: 0.9 * fl, gold: 1.05 }); HP.at({ x: hp[0], y: hp[1] + 260 * (1 - gr), w: 900 * z * lerp(0.7, 1, gr), k: gr * up * end, l: 0.9 }); }); }
	},
	world: {
		a: S.und - 0.35, b: words('worlds')('so what kind of world') - 0.35,
		async make(s) {
			const D = stand(s), g = D.g, J = await who(s, 'janos-bolyai', { x: 400, y: 380, w: 560, in: [s.a + 0.1, 1.0], size: 60 }), L = await who(s, 'lobachevsky', { x: 1520, y: 380, w: 560, in: [S.lob - 0.2, 1.0], size: 60 }), K = disk3(g, 2), C: [number, number][] = [[570, 838], [1890, 838], [1890, 1074], [570, 1074]], H = await handwriting(s, [{ text: 'I have created a new', y: 92, size: 78, x: 40, t: [S.i, S.i + 1.3] }, { text: 'and different world out of nothing.', y: 196, size: 78, x: 40, t: [S.i + 1.3, S.i + 3.3] }], 6, { w: 1320, h: 236, ink: '#ffdf9a' });
			s.on((t) => { s.orbit(0, 0, 14); D.at(); const end = 1 - seg(t, s.b - 0.7, s.b - 0.05), sh = seg(t, S.rus - 0.3, S.lob + 0.4); [...J, ...L].forEach((i) => (i.o = end)); J[0].dy = 4 * Math.sin(0.6 * t); L[0].dy = 4 * Math.sin(0.6 * t + 2); const gr = seg(t, S.walked - 0.3, S.walked + 2.2); K.at(t, D.P(lerp(1290, 960, sh), lerp(430, 420, sh)), lerp(1.35, lerp(2.05, 1.62, sh), gr), lerp(0.55 * seg(t, S.und + 0.8, S.und + 2.2), 1, gr) * end, { /* first only a hunch, in coarse patches; then it comes into focus */ px: gr > 0.97 ? 0 : Math.exp(Math.round(lerp(Math.log(1 / 7), Math.log(1 / 110), gr) * 4) / 4), c: [0.16 * Math.sin(0.33 * t), 0.14 * Math.sin(0.27 * t + 1)], a: 0.05 * t }); H.at(t, C, end * (1 - seg(t, S.rus - 0.7, S.rus))); });
			void [S.same, S.nei, S.y23];
		}
	}
};
