// brackets, opened with a knife
import { THREE, type Shot, words, seg, win, lerp, key } from '../v1/eng';
import { V, box, bean, block, pin, toned } from './parts';
import { Thread } from '../v1/thread';
import type { PaletteName } from '$lib/three/materials';
const w = words('bracket');
/** a rectangle a + b wide and c + d high, cut once down and once across */
function cut(s: any, a: number, b: number, c: number, d: number, T: PaletteName[], th = 0.34) { const G = new THREE.Group(), B = [block(a, c, th, { tint: T[0] }), block(b, c, th, { tint: T[1] }), block(a, d, th, { tint: T[2] }), block(b, d, th, { tint: T[3] })], W = a + b, H = c + d; B.forEach((x) => G.add(x)); s.add(G); const at = (g: number) => { const x = [-W / 2 + a / 2 - g / 2, W / 2 - b / 2 + g / 2], y = [H / 2 - c / 2 + g / 2, -H / 2 + d / 2 - g / 2]; B[0].position.set(x[0], y[0], 0); B[1].position.set(x[1], y[0], 0); B[2].position.set(x[0], y[1], 0); B[3].position.set(x[1], y[1], 0); }; at(0.06); return { G, B, at, W, H, th }; }
export const shots: Record<string, Shot> = {
	// 20 · two rows, and in every row a box and three pebbles
	rows: {
		a: w('letters follow') - 0.6, b: w('a plus b times c') - 0.5,
		make(s) {
			const two = w('two times'), r = w("that's two rows"), eq = w("so it's two n"), si = w('plus six', false), R = [1.0, -1.0].map((y, j) => { const b = s.add(box(1.25, { order: 2 + 0.1 * j })), n = s.tex('n', { x: 0, y: 0, s: 88, c: 'var(--gold)', in: [j ? r + 0.4 : s.a + 0.4, 0.8] }), p = [0, 1, 2].map(() => s.add(bean(0.185))); return { y, j, b, n, p }; });
			s.tex('\\p{a}{2\\,(\\cyc{n}+3)}\\p{b}{{}=2\\cyc{n}}\\p{c}{{}+6}', { x: 960, y: 945, s: 120, in: two, parts: { a: two, b: eq, c: si } });
			s.on((t) => { s.orbit(0, 9, 13.2, [0, 0, 0], [0, -78]); R.forEach(({ y, j, b, n, p }) => { const o = j ? seg(t, r + 0.35, r + 1.15) : seg(t, s.a, s.a + 0.8), Y = lerp(j ? -1.42 : 0, y, seg(t, r - 0.1, r + 1.1)); b.fade(o); b.position.set(-1.55, Y, 0); b.rotation.y = -0.36 + 0.05 * Math.sin(0.5 * t); pin(s, n, b, b.front.clone()); p.forEach((q, i) => { q.fade(o); q.position.set(-0.05 + 0.82 * i, Y - 0.1, 0.1); }); }); });
		}
	},
	// 21 · (a + b)(c + d): cut once across and once down
	tiles: {
		a: w('a plus b times c') - 0.6, b: w('now make it a square') - 0.1,
		make(s) {
			const dr = w('draw a rectangle'), cu = w('cut it once across'), ts = [w('a c'), w('a d'), w('b c'), w('b d')], a = 2.5, b = 1.35, c = 1.75, d = 1.0, K = cut(s, a, b, c, d, ['violet', 'blue', 'teal', 'gold']);
			s.tex('\\p{l}{(\\cyc{a}+\\cyc{b})(\\bdy{c}+\\bdy{d})}\\p{e}{{}={}}\\p{q}{ac}\\p{r}{{}+ad}\\p{t}{{}+bc}\\p{u}{{}+bd}', { x: 960, y: 960, s: 104, in: w('a plus b times c'), parts: { e: ts[0] - 0.4, q: ts[0], r: ts[1], t: ts[2], u: ts[3] } });
			const N = ['ac', 'bc', 'ad', 'bd'].map((q, i) => s.tex(q, { x: 0, y: 0, s: 84, in: [ts[[0, 2, 1, 3][i]], 0.7] })), ab = w('a plus b times c'), cd = w('times c plus d'), S = [['a', ab], ['b', ab + 0.45]].map(([q, t]) => s.tex(`\\cyc{${q}}`, { x: 0, y: 0, s: 84, in: (t as number) + 0.3 })), Q = ['c', 'd'].map((q, i) => s.tex(`\\bdy{${q}}`, { x: 0, y: 0, s: 84, in: cd + 0.6 + 0.45 * i }));
			// first the two sides, each of two pieces, and then the rectangle between them
			const z = K.th / 2, e = [[-K.W / 2, K.H / 2, -K.W / 2 + a, K.H / 2, ab, 'gold'], [-K.W / 2 + a, K.H / 2, K.W / 2, K.H / 2, ab + 0.45, 'gold'], [-K.W / 2, K.H / 2, -K.W / 2, K.H / 2 - c, cd + 0.3, 'teal'], [-K.W / 2, K.H / 2 - c, -K.W / 2, -K.H / 2, cd + 0.75, 'teal']].map(([x0, y0, x1, y1, t0, tn], i) => { const T = toned(new Thread(80, { width: 2.4, halo: 15, waves: 0.8, phase: 0.2 * i }), tn as PaletteName), A = V(x0 as number, y0 as number, z), Z = V(x1 as number, y1 as number, z), d = Z.clone().sub(A).normalize().multiplyScalar(0.035); A.add(d); Z.sub(d); T.lay((x, o) => o.copy(A).lerp(Z, x)); K.G.add(T.mesh); return { T, t0: t0 as number }; });
			s.on((t) => { s.orbit(0, 0, 13.2, [0, 0, 0], [0, -52]); K.at(lerp(0.0, 0.16, seg(t, cu + 0.2, cu + 2))); K.G.rotation.set(-0.16, -0.2 + 0.05 * Math.sin(0.3 * t), 0); K.B.forEach((x) => x.fade(seg(t, dr - 0.1, dr + 0.9), true)); e.forEach(({ T, t0 }) => T.at(t, seg(t, t0, t0 + 0.9), 1.25 * (1 - seg(t, cu - 0.2, cu + 0.6)))); N.forEach((i, k) => pin(s, i, K.B[k], V(0, 0, K.th / 2))); S.forEach((i, k) => pin(s, i, K.B[k], V(0, c / 2 + 0.36, K.th / 2))); Q.forEach((i, k) => pin(s, i, K.B[2 * k], V(-a / 2 - 0.36, 0, K.th / 2))); });
		}
	},
	// 22 · the square of a sum, with the two tiles that everybody forgets
	square: {
		a: w('now make it a square') - 0.4, b: w("then let's put them") - 0.1,
		make(s) {
			const sq = w('a squared'), bs = w('b squared'), ab = w('and two tiles in between'), tw = w('two a b'), a = 2.3, b = 1.15, K = cut(s, a, b, a, b, ['violet', 'teal', 'teal', 'gold']); s.tex('\\p{l}{(a+b)^2}\\p{e}{{}={}}\\p{q}{\\chn{a^2}}\\p{r}{{}+\\bdy{2ab}}\\p{t}{{}+\\cyc{b^2}}', { x: 960, y: 975, s: 112, in: w('a plus b times itself'), parts: { e: tw - 0.5, q: tw - 0.3, r: tw, t: tw + 0.6 } });
			const N = [['a^2', sq], ['ab', ab + 0.6], ['ab', ab + 0.9], ['b^2', bs]].map(([q, t]) => s.tex(q as string, { x: 0, y: 0, s: 84, in: [t as number, 0.7] })), S = ['a', 'b'].map((q) => s.tex(q, { x: 0, y: 0, s: 80, c: 'var(--dim)', in: s.a + 0.6 })), Q = ['a', 'b'].map((q) => s.tex(q, { x: 0, y: 0, s: 80, c: 'var(--dim)', in: s.a + 0.6 }));
			s.on((t) => { s.orbit(0, 0, 13.2, [0, 0, 0], [0, -34]); K.at(0.16 + 0.12 * win(t, tw - 0.4, s.b - 1, 0.9, 0.8)); K.G.scale.setScalar(0.94); K.G.rotation.set(-0.16, 0.18 + 0.05 * Math.sin(0.3 * t), 0); const up = win(t, tw - 0.4, s.b - 1, 0.9, 0.8); [1, 2].forEach((i) => (K.B[i].position.z = 0.2 * up)); K.B.forEach((x) => x.fade(seg(t, s.a, s.a + 0.9), true)); N.forEach((i, k) => pin(s, i, K.B[k], V(0, 0, K.th / 2))); S.forEach((i, k) => pin(s, i, K.B[k], V(0, a / 2 + 0.34, K.th / 2))); Q.forEach((i, k) => pin(s, i, K.B[2 * k], V(-a / 2 - 0.34, 0, K.th / 2))); });
		}
	},
	// 23 · thirteen times thirteen, on the floor, and the floor without the two in between
	floor: {
		a: w("then let's put them") - 0.4, b: w('the same cut works') - 0.2,
		make(s) {
			const q0 = w("what's thirteen times"), th = w('thirteen is ten plus three'), hu = w('the big tile is a hundred'), ni = w('the small one is nine'), ti = w('and the two in between are thirty'), tot = w('that makes a hundred'), miss = w('and if you forget'), p = 0.335, G = new THREE.Group(), B: { b: any; i: number; j: number; k: number; r: number }[] = []; s.add(G); let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
			for (let i = 0; i < 13; i++) for (let j = 0; j < 13; j++) { const k = i < 10 ? (j < 10 ? 0 : 2) : j < 10 ? 1 : 3, b = block(0.3, 0.3, 0.1, { tint: (['violet', 'teal', 'teal', 'gold'] as PaletteName[])[k], r: 0.02 }); G.add(b); B.push({ b, i, j, k, r: rnd() }); }
			s.tex('13\\cdot13\\p{e}{{}={}}\\p{q}{\\chn{100}}\\p{t}{{}+\\cyc{9}}\\p{r}{{}+\\bdy{30}+\\bdy{30}}\\p{u}{{}=169}', { x: 960, y: 975, s: 104, in: q0 - 0.1, out: miss + 0.4, parts: { e: hu - 0.2, q: hu + 0.4, r: ti + 0.6, t: ni + 0.4, u: tot } }); s.tex('\\chn{100}+\\cyc{9}=109', { x: 960, y: 975, s: 104, in: miss + 2.2 });
			const L = [['100', 4.5, 4.5, hu + 0.3], ['30', 11, 4.5, ti + 0.3], ['30', 4.5, 11, ti + 0.6], ['9', 11, 11, ni + 0.3]].map(([q, i, j, t]) => ({ it: s.tex(q as string, { x: 0, y: 0, s: q === '100' ? 150 : 88, in: [t as number, 0.7], out: q === '30' ? miss + 0.5 : undefined }), i: i as number, j: j as number })), X = (i: number) => (i - 6) * p + (i > 9 ? 0.09 : -0.03);
			s.on((t) => { s.orbit(0, 0, 13.9, [0, 0, 0], [0, -84]); G.scale.setScalar(0.94); G.rotation.set(-0.72, 0, 0.34 + 0.006 * (t - s.a)); const f = seg(t, miss + 0.4, miss + 2.6); B.forEach(({ b, i, j, k, r }) => { const o = seg(t, s.a + 0.05 * (i + j), s.a + 0.05 * (i + j) + 0.7), out = k === 1 || k === 2 ? seg(f, 0.5 * r, 0.5 * r + 0.5) : 0; b.position.set(X(i), -X(j), -2.4 * out); b.fade(o * (1 - out)); }); L.forEach(({ it, i, j }) => pin(s, it, G, V(X(i), -X(j), 0.06))); });
		}
	},
	// 24 · the same cut in space
	cube: {
		a: w('the same cut works') - 0.4, b: w('of each kind in between', true) + 2.4,
		make(s) {
			const fa = w('falls apart'), a = 1.35, b = 0.72, G = new THREE.Group(), C: { m: any; e: number[]; n: number }[] = []; s.add(G); const T: PaletteName[] = ['violet', 'teal', 'rose', 'gold'], one = w('one big one'), sm = w('one small one'), th = w('and three of each');
			for (const x of [0, 1]) for (const y of [0, 1]) for (const z of [0, 1]) { const d = [x, y, z].map((q) => (q ? b : a)), n = x + y + z, m = block(d[0], d[1], d[2], { tint: T[n], r: 0.05, edge: 0.13 }); G.add(m); C.push({ m, e: [x, y, z], n }); }
			s.tex('\\p{a}{\\chn{1}}\\p{b}{\\quad\\bdy{3}}\\p{c}{\\quad{\\color{#f28db6}3}}\\p{d}{\\quad\\cyc{1}}', { x: 960, y: 985, s: 112, in: th - 0.2, parts: { a: th - 0.1, b: th + 0.25, c: th + 0.6, d: th + 0.95 } });
			s.on((t) => { s.orbit(-38 + 1.4 * (t - s.a), 27, lerp(13.2, 16.6, seg(t, fa - 0.2, fa + 2.2)), [0, 0, 0], [0, -62]); const g = lerp(0.02, 0.95, seg(t, fa - 0.2, fa + 2.2)); C.forEach(({ m, e }) => { const q = e.map((k) => (k ? (a + b) / 2 - b / 2 + g / 2 : -(a + b) / 2 + a / 2 - g / 2)); m.position.set(q[0], q[1], -q[2]); /* far enough apart that all eight are seen */ m.fade(seg(t, s.a, s.a + 0.9), true); }); C.forEach(({ m, n }) => { const t0 = n === 0 ? one : n === 3 ? sm : n === 1 ? th : th + 0.5, q = win(t, t0 - 0.1, t0 + 1.5, 0.4, 0.8); m.u.glow.value = 1 + 0.9 * q; m.u.lamp.value = 0.28 * q; }); });
		}
	}
};
void key;
