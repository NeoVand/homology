// the idea and the steps: arrived without knowing where; three ideas in one sentence each; and the omnibus of Coutances
import { THREE, type Shot, words, seg, win, key, lerp, clamp, V } from './kit';
import { pic } from '../v8/pic';
import { who } from '../v1/who';
import { squares, tiles, over, at as sqAt, isDark, WALK, H } from './boardkit';
import { tube } from './tube';
import { disk } from '../v8/disk';
import { night } from './night';
import { stones, type Hop } from './stones';
const w = words('idea');
const D = { so: w('so is a proof just'), check: w('you can check every'), noth: w('and find nothing wrong'), still: w('and still not know'), sat: w("it's like driving with"), arr: w("you've arrived and"), idea: w('and you have no idea'), twice: w('so read a proof twice'), first: w('the first time only'), one: w('it usually fits into'), i1: w('every domino covers'), i2: w('the loop tells you'), i3: w('find a point that'), then: w('and then you go through'), order: w("and the idea doesn't"), hp: w('henri poincare told'), weeks: w('he had been working'), trip: w('then he went on'), drive: w('they wanted to go'), bus: w('a bus with horses'), at: w('at the moment when'), foot: w('i put my foot'), came: w('the idea came to me'), wo: w('without anything in my'), what: w("what he'd been working"), bol: w('and the strange geometry'), same: w('it was the same thing'), pic: w('and this is the picture'), sat2: w('he sat down and'), didnt: w("and didn't tell"), cert: w('but i felt'), ret: w('and on my return'), sati: w('to satisfy my'), step: w('the idea took one'), home: w('what he did at home') };
const GOLD = '#f3c46c', IV = '#f6efdd', ROSE = '#ff9dbc';
/** where the wheel stands in the painting (3840 × 2160 → 1920 × 1080), and how large it is */
const WX = 1373, WY = 721.8, WR = 205.6;
export const shots: Record<string, Shot> = {
	arrived: {
		a: D.so - 0.3, b: D.twice - 0.3,
		async make(s) {
			const P = await pic(s, 'fogcar', 2, { dir: 'v9', rim: 0.5 }), T = ['A domino covers two squares that lie side by side.', 'On a chessboard, neighbors have different colors.', 'So every domino covers one light and one dark square.', 'So 31 dominoes cover 31 dark squares.', 'There are 32 dark squares, and two of them are gone.', 'So 31 dominoes don’t fit.'], X = 520, Y = (i: number) => 250 + 116 * i, L = T.map((x, i) => s.word(x, { x: X, y: Y(i), s: 60, c: IV, a: 'l', in: [s.a + 0.1 + 0.16 * i, 0.5] })), C = T.map((_, i) => s.draw('path', { d: `M ${X - 104} ${Y(i) + 2} l 15 17 l 31 -37`, fill: 'none', stroke: GOLD, 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': '72 72' }));
			s.on((t) => { const off = 1 - seg(t, D.sat - 0.7, D.sat + 0.1), end = 1 - seg(t, s.b - 0.7, s.b - 0.05); L.forEach((o) => (o.o = off)); C.forEach((c, i) => { const q = seg(t, D.check + 0.3 + 0.42 * i, D.check + 0.7 + 0.42 * i); c.setAttribute('stroke-dashoffset', String(72 * (1 - q))); c.setAttribute('opacity', String((q > 0.01 ? 1 : 0) * off)); }); const z = key(t, [[D.sat - 1, 1.03], [s.b + 1, 1.20]]); P.at({ x: 960, y: 540 + 40 * (z - 1), w: 1920 * z, k: seg(t, D.sat - 0.3, D.sat + 0.7) * end }); });
			void [D.noth, D.still, D.arr, D.idea];
		}
	},
	/* read it twice: first only for the idea. Three ideas, each in one sentence, each with its picture */
	ideas: {
		a: D.twice - 0.3, b: D.order - 0.2,
		make(s) {
			const g = [0, 1, 2].map(() => { const q = new THREE.Group(); s.add(q); return q; }), B = squares(g[0], 2, 8), T = tiles(g[0], 1, 12), B2 = squares(g[1], 64, 8), L2 = tube(g[1], 420, GOLD, { order: 15, closed: true }), h = s.word('First, look only for the idea.', { x: 960, y: 128, s: 84, c: GOLD, it: true, in: [D.first, 0.7] }), X = [400, 960, 1520], tx = [['Every domino', 'covers both colors.'], ['The loop tells you', 'where they go.'], ['Find a point', 'that it misses.']].flatMap((l, i) => l.map((x, j) => s.word(x, { x: X[i], y: 806 + 72 * j, s: 58, c: IV, in: [[D.i1, D.i2, D.i3][i] - 0.1 + 0.15 * j, 0.6] })));
			const PL = ['A domino covers two squares that lie side by side.', 'On a chessboard, neighbors have different colors.', 'So every domino covers one light and one dark square.', 'So 31 dominoes cover 31 dark squares.', 'There are 32 dark squares, and two of them are gone.', 'So 31 dominoes don’t fit.'].map((x, i) => [s.word(x, { x: 520, y: 300 + 114 * i, s: 60, c: IV, a: 'l' }), s.word(x, { x: 520, y: 300 + 114 * i, s: 60, c: GOLD, a: 'l' })]), sph = s.draw('g', {}); s.draw('circle', { cx: 1520, cy: 500, r: 170, fill: '#1b2f74', 'fill-opacity': 0.55, stroke: '#6fc7e8', 'stroke-width': 3 }, sph); const lp = Array.from({ length: 200 }, (_, i) => { const a = (2 * Math.PI * i) / 199; return [1520 + 118 * Math.cos(a) + 26 * Math.cos(3 * a + 1) + 15 * Math.sin(5 * a), 530 + 74 * Math.sin(a) + 24 * Math.sin(2 * a + 0.5) + 15 * Math.cos(7 * a)]; }); s.draw('path', { d: 'M ' + lp.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join(' L ') + ' Z', fill: 'none', stroke: GOLD, 'stroke-width': 6, 'stroke-linejoin': 'round' }, sph); const pt = s.draw('circle', { cx: 1555, cy: 400, r: 13, fill: '#ff7fa8' }, sph); const P = WALK.map(([i, j]) => sqAt(i, j)), path = (x: number, o: THREE.Vector3) => { o.set(0, 0.085, 0); for (let n = -4; n <= 4; n++) { const z = (((x * 64 + n * 0.085) % 64) + 64) % 64, i = Math.floor(z), f = z - i; o.addScaledVector(P[i], (1 - f) / 9).addScaledVector(P[(i + 1) % 64], f / 9); } return o; };
			s.on((t) => { const end = 1 - seg(t, s.b - 0.7, s.b - 0.05); s.orbit(0, 46, 26, [0, 0, 0], [0, -20]); const k = (i: number) => seg(t, [D.i1, D.i2, D.i3][i] - 0.4, [D.i1, D.i2, D.i3][i] + 0.4) * end; /* px → world on the plane through the middle */ const U = 540 / (26 * Math.tan((12 * Math.PI) / 180)); /* the first one stands in the middle, and makes room when the next one comes */ const m2 = seg(t, D.i2 - 1.0, D.i2 + 0.1), m3 = seg(t, D.i3 - 1.0, D.i3 + 0.1), x0 = lerp(lerp(960, 640, m2), X[0], m3), x1 = lerp(1280, X[1], m3); tx.forEach((o, i) => (o.q.x = i < 2 ? x0 : i < 4 ? x1 : X[2])); g[0].position.set((x0 - 960) / U, 0, 0); g[0].scale.setScalar(1.75); g[0].rotation.y = 0.35; g[1].position.set((x1 - 960) / U, 0, 0); g[1].scale.setScalar(0.50); g[1].rotation.y = 0.25 + 0.04 * (t - s.a); [0, 1].forEach((i) => B.set(i, V(i - 0.5, -H / 2, 0), undefined, undefined, 1, 0.75 * win(t, D.i1 + 0.7, s.b, 0.5, 0.5), i ? 2 : 1, i ? 0 : 1)); B.draw(k(0)); const e = seg(t, D.i1 + 0.1, D.i1 + 1.0); T.set(0, V(0, lerp(1.05, 0.52, e) + 0.05 * Math.sin(1.6 * t), 0), 0.12 * (1 - e), 1, { tip: 0.10 }); T.draw(k(0));
				for (let i = 0; i < 64; i++) { const q = [i % 8, Math.floor(i / 8)]; B2.set(i, sqAt(q[0], q[1], -H / 2), undefined, undefined, 1, 0, 1, isDark(q[0], q[1]) ? 0 : 1); } B2.draw(k(1)); L2.at(path, { r: 0.12, k: k(1), run: [(0.12 * t) % 1, 0.6] }); sph.setAttribute('opacity', String(k(2))); pt.setAttribute('r', String(13 * (1 + 0.5 * win(t, D.i3 + 0.6, D.i3 + 1.4, 0.3, 0.5)))); [h, ...tx].forEach((o) => (o.o = end)); const pa = seg(t, s.a + 0.1, s.a + 0.9) * (1 - seg(t, D.i1 - 1.0, D.i1 - 0.35)), dm = seg(t, D.first + 0.5, D.first + 1.4), go = seg(t, D.one - 0.2, D.one + 0.6); PL.forEach(([a, b], i) => { a.o = pa * lerp(1, 0.28, dm) * (i === 2 ? 1 - go : 1); b.o = i === 2 ? pa * go : 0; }); });
			void [ D.then, clamp];
		}
	},
	/* not in the order in which it's written down */
	order: {
		a: D.order - 0.2, b: D.trip - 0.35,
		async make(s) {
			const W = await who(s, 'poincare', { x: 960, y: 420, w: 600, in: [D.hp - 0.2, 1.0], size: 62 }), O = [3, 5, 0, 2, 4, 1], N = [1, 2, 3, 4, 5, 6].map((n, i) => s.word(String(n), { x: 460 + 200 * i, y: 540, s: 170, c: n === 4 ? GOLD : IV, in: [D.order + 0.1 + 0.26 * O.indexOf(i), 0.35], out: [D.hp - 0.6, 0.5] }));
			s.on((t) => { const end = 1 - seg(t, s.b - 0.7, s.b - 0.05); [...W, ...N].forEach((o) => (o.o = end)); }); void D.weeks;
		}
	},
	/* the omnibus: one foot on the step; and the wheel becomes the map of Bolyai's world */
	omnibus: {
		a: D.trip - 0.35, b: D.step - 0.2,
		async make(s) {
			const P = await pic(s, 'omnibus', 2, { dir: 'v9', rim: 0.35 }), N = night(s, 6), K = disk(s, 8), Q = ['“At the moment when I put my foot on the step, the idea came to me,', 'without anything in my former thoughts seeming to have prepared for it.”'].map((x, i) => s.word(x, { x: 960, y: 938 + 72 * i, s: 52, c: IV, it: true, in: [[D.at - 0.1, 0.7], [D.wo - 0.5, 0.6]][i] as [number, number], out: [D.what - 0.3, 0.6] })), R = ['“But I felt a perfect certainty.”', '“On my return to Caen,', 'I verified the result at my leisure', 'to satisfy my conscience.”'].map((x, i) => s.word(x, { x: 1450, y: [380, 540, 616, 692][i], s: i ? 54 : 62, c: i ? IV : GOLD, it: true, in: [[D.cert - 0.1, 0.7], [D.ret - 0.1, 0.7], [D.ret + 0.9, 0.7], [D.sati - 0.3, 0.7]][i] as [number, number] }));
			s.on((t) => { const k = seg(t, s.a, s.a + 1.0), end = 1 - seg(t, s.b - 0.7, s.b - 0.05); /* first the whole street; then the man on the step; then the wheel */ const z = key(t, [[s.a - 1, 1.0], [D.bus + 1, 1.06], [D.foot + 0.5, 1.55], [D.what - 0.2, 1.62], [D.same + 0.6, 2.05]]), fx = key(t, [[D.drive, 960], [D.foot + 0.5, 1560], [D.what - 0.2, 1560], [D.same + 0.6, WX]]), fy = key(t, [[D.drive, 540], [D.foot + 0.5, 560], [D.what - 0.2, 560], [D.same + 0.6, WY]]), tx = key(t, [[D.drive, 960], [D.foot + 0.5, 1120], [D.what - 0.2, 1120], [D.same + 0.6, 960], [D.didnt, 960], [D.cert + 0.3, 560]]), ty = key(t, [[D.drive, 540], [D.foot + 0.5, 470], [D.what - 0.2, 470], [D.same + 0.6, 540]]);
				const X = clamp(tx - (fx - 960) * z, 1920 - 960 * z, 960 * z), Y = clamp(ty - (fy - 540) * z, 1080 - 540 * z, 540 * z), off = seg(t, D.pic + 0.2, D.pic + 1.8); P.at({ x: X, y: Y, w: 1920 * z, k: k * (1 - off) }); N.at(0, 200, 0.93 * win(t, D.at - 0.6, D.what - 0.1, 0.8, 0.8), 690);
				/* the disk stands exactly in the wheel */ s.orbit(0, 0, 10, [0, 0, 0]); const U = 540 / (10 * Math.tan((12 * Math.PI) / 180)), free = seg(t, D.pic + 0.8, D.pic + 2.6), cx = lerp(X + (WX - 960) * z, tx, off), cy = lerp(Y + (WY - 540) * z, 540, off), r = lerp(WR * z, 440, free), dk = seg(t, D.same - 0.2, D.same + 1.4); const a = 0.16 * (t - D.pic), m = 0.62 * seg(t, D.pic + 1.5, D.pic + 6); K.at(t, V((cx - 960) / U, (540 - cy) / U, 0), r / U, dk * end, { c: [m * Math.cos(a), m * Math.sin(a)], a: -0.5 * a }); [...Q, ...R].forEach((o) => (o.o = end)); });
			void [D.came, D.bol, D.sat2];
		}
	},
	/* the idea takes one step; the proof goes stone by stone */
	leap: {
		a: D.step - 0.2, b: w("that's the proof", true) + 1.5,
		make(s) {
			const P = Array.from({ length: 8 }, (_, i): [number, number] => [-4.9 + 1.4 * i, 0.16 * Math.sin(1.9 * i)]), G = stones(s, P), a = s.word('the idea', { x: 960, y: 250, s: 84, c: GOLD, it: true, in: [D.step, 0.5], out: [D.home - 0.3, 0.4] }), b = s.word('the proof', { x: 960, y: 250, s: 84, c: IV, it: true, in: [D.home + 0.4, 0.5] }), T0 = D.home + 0.5, H: Hop[] = [{ i: 0, t: D.step - 0.3 }, { i: 7, t: D.step + 1.75 }, { i: 0, t: D.home + 0.3 }, ...Array.from({ length: 7 }, (_, i) => ({ i: i + 1, t: T0 + 0.33 * (i + 1) }))];
			s.on((t) => { const k = seg(t, s.a, s.a + 0.6), end = 1 - seg(t, s.b - 0.8, s.b - 0.05); s.orbit(lerp(-7, 5, seg(t, s.a, s.b)), 17, 15.5, [0, 0.2, 0], [0, 60]); const back = t > D.step + 2.1 && t < D.home + 0.35; G.at(t, k * end, t < D.home ? H.slice(0, 2) : H.slice(2), { d: t < D.home ? 1.35 : 0.30, arch: t < D.home ? 2.6 : 0.5, ball: back ? 1 - seg(t, D.step + 2.1, D.step + 2.5) : 1 } as any); [a, b].forEach((o) => (o.o = end)); });
		}
	}
};
