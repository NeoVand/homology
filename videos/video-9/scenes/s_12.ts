// how to read a proof, in six lines; they look at the reason; the bag is packed; and the black box at the end
import { THREE, type Shot, words, seg, win, key, lerp, clamp, V, line } from './kit';
import { lamps } from './lamps';
import { cornerMark } from '../v1/ergo';
import { doorman } from './room';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { at as sqAt, isDark, over, squares, tiles, WALK, H, type Sq } from './boardkit';
import { Bag, ruler, packed as packedIn, floor as floor6, by } from '../v6/kit';
const w = words('end');
const Z = { so: w('so when you read'), idea: w('look for the idea'), step: w('then look at the first'), who: w('ask who gets to'), iff: w('find the place where'), clear: w('stop at every clearly'), trust: w("and if you don't trust"), small: w('put in the smallest'), cert: w("and that's how a few"), dont: w("they don't look at the cases"), look: w('they look at the reason'), page: w('so that was the page'), bag: w('the bag is packed'), build: w('now we can begin'), loops: w('all loops all'), llamas: w('all llamas all'), points: w('all points'), said: w("we've said all"), what: w('so what is that'), set: w("that's called a set"), smallest: w("and we'll begin with"), noth: w("there's nothing in it"), last: w('one last thing'), box: w("there's often a little"), means: w('it means'), done: w("we're done"), halmos: w('paul halmos brought'), mag: w("he'd seen it in"), dom: w('it looks like a domino'), fits: w('it fits') };
const GOLD = '#f3c46c', TEAL = '#5fd6cf', IV = '#f6efdd';
export const shots: Record<string, Shot> = {
	six: {
		a: Z.so - 0.35, b: Z.cert - 0.3,
		make(s) {
			const T: [string, number][] = [['Look for the idea first.', Z.idea], ['The first step usually puts in a definition.', Z.step], ['Who gets to choose?', Z.who], ['Where is every “if” needed?', Z.iff], ['Stop at every “clearly”.', Z.clear], ['If in doubt: put in the smallest case.', Z.trust + 0.1]], L = T.map(([x, a], i) => [s.word(String(i + 1), { x: 430, y: 276 + 130 * i, s: 84, c: GOLD, in: [a - 0.15, 0.5] }), s.word(x, { x: 530, y: 276 + 130 * i, s: 74, c: IV, a: 'l', in: [a - 0.1, 0.6] })]), hd = s.word('Reading a proof', { x: 960, y: 520, s: 120, c: GOLD, it: true, in: [s.a + 0.15, 0.7] }); s.on((t) => { const end = 1 - seg(t, s.b - 0.7, s.b - 0.05), e = seg(t, Z.idea - 1.0, Z.idea - 0.05); /* the heading stands in the middle, then it makes room */ hd.q.y = lerp(520, 120, e); hd.k = lerp(1, 0.72, e); hd.o = end; L.flat().forEach((o) => (o.o = end)); }); void Z.small;
		}
	},
	/* the lamps once more: nobody looks at them one by one */
	reason12: {
		a: Z.cert - 0.3, b: Z.page - 0.2,
		make(s) { const L = lamps(s), h = s.word('They look at the reason.', { x: 960, y: 190, s: 96, c: GOLD, it: true, in: [Z.look - 0.7, 0.6] }); s.on((t) => { const up = seg(t, s.a, s.a + 0.9), end = 1 - seg(t, s.b - 0.7, s.b - 0.05), x = t - Z.look + 0.1; s.orbit(0, 9.5, 13, [0, 0, 0], [0, 190]); L.at(t, up * end, 0, x > 0 ? 16 * x + 44 * x * x : -1); h.o = end; }); void Z.dont; }
	},
	/* the page, the words, the proofs: into the bag with them; and it closes */
	packed12: {
		a: Z.page - 0.3, b: Z.loops - 0.2,
		make(s) {
			const B = new Bag(s), I = packedIn(B, s, { ins: [0, 1, 2, 3].map(() => s.a - 1.2), size: 0.86 }), R = ruler(), F = floor6(s, 11, 6, -0.01), v = V(), cr = line(B.g, (x: number, o: THREE.Vector3) => o.set(Bag.P.rin.x + 0.27 * Math.cos(2 * Math.PI * x), Bag.P.rin.y - 0.05, Bag.P.rin.z + 0.27 * Math.sin(2 * Math.PI * x)), 'teal', { width: 2.8, halo: 18, waves: 2, order: 6, hot: 0.6 } as any, 200); B.g.add(R); const T = [Z.page + 0.9, Z.page + 2.0, Z.page + 3.1], W = ['the page', 'the words', 'the proofs'].map((x, i) => s.word(x, { x: 290, y: 400 + 124 * i, s: 84, c: i === 2 ? GOLD : IV, it: true, in: [T[i] - 0.55, 0.35] }));
			s.on((t) => { const k = seg(t, s.a, s.a + 0.7), end = 1 - seg(t, s.b - 0.6, s.b - 0.05), CL = Z.bag + 1.45, cl = seg(t, Z.bag + 0.15, CL) ** 1.6, cv = seg(t, Z.bag, Z.bag + 1.5), af = t - CL, land = af > 0 ? Math.exp(-9 * af) * Math.sin(34 * af) : 0; s.orbit(lerp(-8, -14, cv), lerp(33, 19, cv), 11.8, [0, lerp(0.95, 0.72, cv), lerp(-0.5, 0, cv)], [0, lerp(90, 20, cv)]); B.at(t, k * end, Math.max(0, lerp(1, 0, cl) + 0.012 * Math.max(0, land)), 0, 0); F.at(1.4 * cv * end, 0, 1); B.g.updateMatrixWorld(true); I.forEach((q: any, i: number) => { q.g.position.copy(q.home); q.g.rotation.set(-0.34, 0, 0); q.g.fade(k * end); q.lab.o = k * k * end * (1 - seg(cl, 0.3, 0.5)); q.g.u.uTime.value = t; B.light(i, q.g.position, q.c, 0.5 * k); by(s, q.lab, q.g.localToWorld(v.set(0, 0, 0.1))); }); R.position.copy(Bag.P.rul); R.position.y += 0.03; R.rotation.set(-0.30, 0, 0); B.light(4, R.position, 'gold', 0.45 * k); (R as any).fade(t, k * end); cr.at(t, 1, 1.05 * k * end * (1 - seg(cl, 0.55, 0.8)));
				W.forEach((o, i) => { /* all three stand beside the bag; then they fly in, one after the other */ const f0 = T[2] + 0.55 + 0.16 * i, e = seg(t, f0, f0 + 0.65), p = s.px(V(0.2 * (i - 1), 0.7, 0.2)); o.q.x = lerp(290, p[0], e); o.q.y = lerp(400 + 124 * i, p[1], e) - 190 * Math.sin(Math.PI * e); o.k = lerp(1, 0.16, e); o.o = (1 - seg(e, 0.72, 1)) * end; }); });
		}
	},
	/* all, all, all: into the braces, that's a set. And the smallest one is empty */
	sets12: {
		a: Z.loops - 0.25, b: Z.last - 0.2,
		make(s) {
			const A = [['loops', Z.loops], ['llamas', Z.llamas], ['points', Z.points]].map(([x, a], i) => s.word('all ' + x, { x: 480 + 480 * i, y: 500, s: 96, c: IV, in: [Number(a) - 0.1, 0.5] })), L = s.tex('\\{', { x: 300, y: 500, s: 260, c: GOLD, in: [Z.set - 0.1, 0.6] }), R = s.tex('\\}', { x: 1620, y: 500, s: 260, c: GOLD, in: [Z.set - 0.1, 0.6] }), B = s.word('a set', { x: 960, y: 760, s: 100, c: GOLD, it: true, in: [Z.set + 0.7, 0.5], out: [Z.noth - 0.4, 0.4] }), e2 = s.word('the empty set', { x: 960, y: 760, s: 100, c: GOLD, it: true, in: [Z.noth + 0.1, 0.4] });
			s.on((t) => { const end = 1 - seg(t, s.b - 0.7, s.b - 0.05), g = seg(t, Z.smallest - 0.1, Z.smallest + 0.8), c = seg(t, Z.smallest + 0.5, Z.smallest + 1.9); A.forEach((o) => (o.o = end * (1 - g))); L.q.x = lerp(210, 850, c); R.q.x = lerp(1710, 1070, c); [L, R, B, e2].forEach((o) => (o.o = end)); }); void [Z.said, Z.what];
		}
	},
	/* the black box at the end of a proof; and it is a domino, and it fits */
	box: {
		a: Z.last - 0.25, b: w('it fits', true) + 5.2,
		make(s) {
			cornerMark(s, w('it fits', true) + 0.05); const B = squares(s, 64, 8), T = tiles(s, 31, 12), fin = tiles(s, 1, 14), RM: [Sq, Sq] = [[3, 3], [4, 3]], ALL: Sq[] = Array.from({ length: 64 }, (_, n) => [n % 8, Math.floor(n / 8)] as Sq); void RM;
			/* a page with the last line of a proof, and the box at its end */ const l1 = s.tex('\\text{\\dots so there are only 30 dark squares, and the dominoes don\'t fit.}', { x: 236, y: 420, s: 50, c: IV, a: 'l', in: [Z.last + 0.5, 0.7] }), bx = s.draw('rect', { x: 0, y: 0, width: 30, height: 60, fill: '#f6efdd' }), nm = s.word('Paul Halmos', { x: 960, y: 700, s: 72, c: IV, in: [Z.halmos, 0.6] }), yr = s.word('1916 – 2006', { x: 960, y: 776, s: 46, c: '#c9a869', in: [Z.halmos + 0.3, 0.6] });
			/* 32 dominoes on the whole board, laid along the walk; the last one is the box */ const D: [Sq, Sq][] = Array.from({ length: 32 }, (_, i) => [WALK[2 * i], WALK[2 * i + 1]]), last = D.findIndex(([a, b]) => a[0] === 3 && b[0] === 3 && Math.min(a[1], b[1]) === 3) >= 0 ? D.findIndex(([a, b]) => a[0] === 3 && b[0] === 3 && Math.min(a[1], b[1]) === 3) : 12, rest = D.filter((_, i) => i !== last), [LP, LA] = over(...D[last]);
			s.on((t) => {
				const end = 1 - seg(t, s.b - 1.0, s.b - 0.05), go = seg(t, Z.dom - 0.2, Z.dom + 1.3), drop = seg(t, Z.fits - 1.3, Z.fits - 0.15), tx = 1 - seg(t, Z.dom - 0.4, Z.dom + 0.3); [l1, nm, yr].forEach((o) => (o.o = tx * end));
				/* the box on the page */ const X = 1672, Y = 420, pop = seg(t, Z.box + 0.7, Z.box + 1.1), big = 1 + 0.7 * win(t, Z.means - 0.2, Z.halmos + 0.3, 0.6, 0.7); bx.setAttribute('x', String(X - 15 * big)); bx.setAttribute('y', String(Y - 30 * big)); bx.setAttribute('width', String(30 * big)); bx.setAttribute('height', String(60 * big)); bx.setAttribute('opacity', String(go > 0.001 ? 0 : pop));
				/* it gets pips and depth, and flies to the last free place */ const st = seg(t, Z.dom - 0.1, Z.dom + 0.9); s.orbit(lerp(0, -24, go), lerp(89.9, 50, go), 24.5, [0, 0, 0.1]); B.draw(go * end); ALL.forEach((q, n) => B.set(n, sqAt(q[0], q[1], -H / 2), undefined, undefined, 1, 0.5 * win(t, Z.fits + 0.1, Z.fits + 2.2, 0.4, 1.4) * 0, 1, isDark(q[0], q[1]) ? 0 : 1)); rest.forEach((d, i) => { const [p, a] = over(...d), e = seg(t, Z.dom + 0.3 + 0.028 * i, Z.dom + 1.1 + 0.028 * i); T.set(i, p.setY(5 * (1 - e) ** 2), a, e > 0.01 ? seg(e, 0, 0.3) : 0); }); T.draw(go * end);
				const U = 540 / (24.5 * Math.tan((12 * Math.PI) / 180)), from = V((X - 960) / U, 0, (Y - 540) / U), p = from.clone().lerp(LP, st); p.y = lerp(0, 2.3, st) * (1 - drop) + 0.0; fin.set(0, p, lerp(Math.PI / 2, LA, st), go > 0.001 ? 1 : 0, { s: lerp(60 / U / 1.9, 1, st), sh: st, glow: 0.35 * win(t, Z.fits, Z.fits + 1.6, 0.15, 1.2), hue: 1 }); fin.draw(end); });
			void [THREE, RoundedBoxGeometry, doorman, key, clamp, TEAL, Z.mag, Z.done];
		}
	}
};
