// what a proof is: every line stands on something. And what it isn't: a lot of good evidence
import { THREE, type Shot, words, seg, win, key, lerp, clamp } from './kit';
import { slide } from './slide';
import { night } from './night';
import { who } from '../v1/who';
import { pic } from '../v8/pic';
import { lamps } from './lamps';
const w = words('what');
const Q = { so: w('so what is a proof'), ans: w("it's an answer to"), noth: w('and it leaves nothing'), every: w('every line is something'), ax: w('like an axiom'), or1: w('or something that was proved'), or2: w('or it follows from'), not: w("and that's not the same"), eul: w('leonhard euler was'), take: w('take a number and'), five: w("until it's there five"), fifth: w("that's a fifth power"), add: w('and if you want to get'), least: w('then you need at least'), two: w('for almost two hundred'), y66: w('then in 1966'), comp: w('two americans let'), four: w('and it found'), pap: w('their whole paper'), one: w('one line and two'), worth: w('are worth nothing'), ce: w("that's called a"), cec: w('a counterexample'), some: w("to show that something isn't"), single: w('a single case is'), alw: w('but to show that it'), nonum: w('no number of cases'), reason: w('you need a reason') };
const GOLD = '#f3c46c', TEAL = '#5fd6cf', ROSE = '#ff9dbc', IV = '#f6efdd';
export const shots: Record<string, Shot> = {
	/* the proof from the beginning once more, line by line, and what each line stands on */
	web: {
		a: Q.so - 0.4, b: Q.not - 0.2,
		make(s) {
			const X = 470, Y = [236, 350, 490, 604, 718, 858], T = ['A domino covers two squares that lie side by side.', 'On a chessboard, neighbors have different colors.', 'So every domino covers one light and one dark square.', 'So 31 dominoes cover 31 dark squares.', 'There are 32 dark squares, and two of them are gone.', 'So 31 dominoes don’t fit.'], K = ['definition', 'definition', 'follows', 'follows', 'known before', 'follows'], C = [GOLD, GOLD, IV, IV, TEAL, IV], t0 = [0, 0.4, 0.8, 1.2, 1.6, 2.0].map((d) => Q.noth - 0.4 + d), tk = [Q.ax + 0.6, Q.ax + 1.4, Q.or2, Q.or2 + 0.5, Q.or1 + 0.2, Q.or2 + 1.0];
			const why = s.word('Why?', { x: 960, y: 540, s: 190, c: GOLD, it: true, in: [Q.so + 0.1, 0.7] });
			const L = T.map((x, i) => s.word(x, { x: X, y: Y[i], s: 58, c: IV, a: 'l', in: [t0[i] + 0.5, 0.7] })), G = K.map((x, i) => s.word(x, { x: X - 130, y: Y[i], s: 44, c: C[i] === IV ? '#aab6dd' : C[i], it: true, a: 'r', in: [tk[i], 0.5] }));
			/* threads from the lines that are used to the line that uses them */ const from: [number, number][] = [[0, 2], [1, 2], [2, 3], [3, 5], [4, 5]], D = from.map(([a, b]) => { const y0 = Y[a], y1 = Y[b], x = X - 34, d = 34 + 20 * (b - a), p = s.draw('path', { d: `M ${x} ${y0 + 4} C ${x - d} ${y0 + 14}, ${x - d} ${y1 - 14}, ${x} ${y1 - 4}`, fill: 'none', stroke: C[a] === IV ? '#dfe6ff' : C[a], 'stroke-width': 3.2, 'stroke-linecap': 'round' }), l = (p as SVGPathElement).getTotalLength(); p.setAttribute('stroke-dasharray', `${l} ${l}`); const e = s.draw('circle', { cx: x, cy: y1 - 4, r: 6, fill: C[a] === IV ? '#dfe6ff' : C[a] }); return { p, l, e, t: Q.or2 + 0.15 + 0.42 * (b === 2 ? (a === 0 ? 0 : 0.5) : b === 3 ? 1.3 : a === 3 ? 2.1 : 2.6) }; });
			s.on((t) => { const end = 1 - seg(t, s.b - 0.7, s.b - 0.05), sh = seg(t, Q.noth - 0.8, Q.noth - 0.1); why.q.y = 540; why.o = end * (1 - sh); L.forEach((o) => (o.o = end)); G.forEach((o) => (o.o = end)); D.forEach((d) => { const q = seg(t, d.t, d.t + 0.7); d.p.setAttribute('stroke-dashoffset', String(d.l * (1 - q))); d.p.setAttribute('opacity', String((q > 0.002 ? 1 : 0) * end)); d.e.setAttribute('opacity', String(seg(t, d.t + 0.55, d.t + 0.75) * end)); }); });
			void [Q.every];
		}
	},
	/* Euler was convinced: at least five of them */
	euler: {
		a: Q.not - 0.2, b: Q.y66 - 0.25,
		async make(s) {
			const W = await who(s, 'euler', { x: 370, y: 430, w: 500, in: [Q.eul - 0.3, 1.0], size: 56 }), X = 1290, a = s.tex('\\p{a}{3}\\p{b}{\\cdot 3}\\p{c}{\\cdot 3}\\p{d}{\\cdot 3}\\p{e}{\\cdot 3}\\p{f}{\\;=\\;3^{5}}\\p{g}{\\;=\\;243}', { x: X, y: 330, s: 88, c: IV, parts: Object.fromEntries('abcdefg'.split('').map((c, i) => [c, [Q.take + 0.3, Q.take + 1.0, Q.take + 1.4, Q.take + 1.8, Q.take + 2.2, Q.fifth + 0.2, Q.fifth + 0.9][i]])) as any }), n = s.word('a fifth power', { x: X, y: 440, s: 54, c: GOLD, it: true, in: [Q.fifth + 0.4, 0.6] });
			const b = s.tex('\\p{a}{19^5}\\p{b}{+43^5}\\p{c}{+46^5}\\p{d}{+47^5}\\p{e}{+67^5}\\p{z}{\\;=\\;72^5}', { x: X, y: 640, s: 66, c: IV, parts: { z: Q.add + 1.0, a: Q.add + 2.4, b: Q.add + 2.7, c: Q.add + 3.0, d: Q.add + 3.3, e: Q.add + 3.6 } as any }), at = s.word('at least five', { x: X, y: 748, s: 54, c: GOLD, it: true, in: [Q.least + 0.5, 0.6] }), yr = s.word('1769', { x: X, y: 170, s: 64, c: '#c9a869', in: [Q.take - 0.4, 0.6] }), nn = s.word('197 years, and nobody finds anything against it', { x: X, y: 905, s: 52, c: '#aab6dd', it: true, in: [Q.two + 0.2, 0.7] });
			const ev = [s.word('a lot of good evidence', { x: 620, y: 520, s: 88, c: IV, in: [Q.not - 0.1, 0.5], out: [Q.eul - 0.65, 0.5] }), s.tex('\\neq', { x: 1140, y: 524, s: 130, c: ROSE, in: [Q.not - 0.05, 0.5], out: [Q.eul - 0.7, 0.5] }), s.word('a proof', { x: 1420, y: 520, s: 88, c: GOLD, in: [Q.not - 0.05, 0.5], out: [Q.eul - 0.7, 0.5] })]; void ev;
			slide(s, W, Q.take - 1.6); s.on((t) => { const end = 1 - seg(t, s.b - 0.7, s.b - 0.05); [...W, a, n, b, at, yr, nn].forEach((o) => (o.o = end)); });
		}
	},
	/* 1966: a computer looks */
	cdc: {
		a: Q.y66 - 0.3, b: Q.pap - 0.1,
		async make(s) {
			const P = await pic(s, 'cdc', 2, { dir: 'v9', rim: 0.6 }), NI = night(s, 40), yr = s.word('1966', { x: 1700, y: 112, s: 96, c: GOLD, in: [Q.y66 + 0.5, 0.6] }), e = s.tex('27^5+84^5+110^5+133^5\\;=\\;144^5', { x: 960, y: 540, s: 128, c: IV, in: [Q.four + 0.75, 0.6] });
			s.on((t) => { const z = key(t, [[s.a - 1, 1.02], [Q.comp + 1, 1.14], [Q.four + 1.2, 1.9]]), off = seg(t, Q.four - 0.1, Q.four + 0.9), end = 1 - seg(t, s.b - 0.6, s.b - 0.05); P.at({ x: 960, y: 540 + 62 * (z - 1.02) * 2, w: 1920 * z, k: seg(t, s.a, s.a + 0.9) * (1 - off) }); yr.o = 1 - off; NI.at(0, 260, 0, 820, [1700, 108, 340, 150, 0.9 * seg(t, Q.y66 + 0.1, Q.y66 + 0.9) * (1 - off)]); e.o = end; });
		}
	},
	/* the whole paper, word for word; and what one single line can do */
	paper: {
		a: Q.pap - 0.1, b: Q.alw - 0.3,
		make(s) {
			const X = 300, t0 = Q.pap - 0.15, tt = [s.word('Counterexample to Euler’s conjecture', { x: 960, y: 200, s: 64, c: GOLD, in: [t0, 0.6] }), s.word('on sums of like powers', { x: 960, y: 272, s: 64, c: GOLD, in: [t0 + 0.1, 0.6] }), s.word('L. J. Lander and T. R. Parkin, 1966', { x: 960, y: 356, s: 42, c: '#c9a869', in: [t0 + 0.3, 0.6] })], B = ['A direct search on the CDC 6600 yielded'].map((x) => s.word(x, { x: 960, y: 456, s: 52, c: IV, in: [t0 + 0.6, 0.5] })), eq = s.tex('27^5+84^5+110^5+133^5=144^5', { x: 960, y: 560, s: 84, c: IV, in: [t0 + 0.75, 0.5] }), C = ['as the smallest instance in which four fifth powers sum to a fifth power.', 'This is a counterexample to a conjecture by Euler that at least', 'n nth powers are required to sum to an nth power, n > 2.'].map((x, i) => s.word(x, { x: 960, y: [656, 744, 814][i], s: 52, c: IV, in: [t0 + [0.9, 1.0, 1.1][i], 0.5] })); void X;
			const ce = s.word('a counterexample', { x: 960, y: 700, s: 110, c: ROSE, it: true, in: [Q.cec - 0.1, 0.5] }), sc = s.word('One single case is enough.', { x: 960, y: 830, s: 60, c: IV, in: [Q.some + 1.4, 0.6] });
			s.on((t) => { const end = 1 - seg(t, s.b - 0.7, s.b - 0.05), g = seg(t, Q.one + 0.6, Q.one + 1.4), z = seg(t, Q.one + 0.8, Q.one + 1.9); [...tt, ...B, ...C].forEach((o) => (o.o = end * (1 - g))); eq.q.y = lerp(560, 440, z); eq.k = lerp(1, 1.5, z); eq.o = end; [ce, sc].forEach((o) => (o.o = end)); });
			void [Q.worth, Q.some, Q.ce];
		}
	},
	/* lamps without end: one after the other is never enough; a reason lights all of them */
	always: {
		a: Q.alw - 0.3, b: w('you need a reason', true) + 2.1,
		make(s) {
			const L = lamps(s); s.on((t) => { const up = seg(t, s.a, s.a + 1.0), end = 1 - seg(t, s.b - 0.8, s.b - 0.05); s.orbit(0, lerp(13, 9, seg(t, s.a, s.b)), 13, [0, 0, 0], [0, 150]); const n = t < Q.nonum ? 3 * Math.max(0, t - s.a - 0.6) : 3 * (Q.nonum - s.a - 0.6) + 9 * (t - Q.nonum) ** 1.5, x = t - Q.reason - 0.55; L.at(t, up * end, n, x > 0 ? 14 * x + 40 * x * x : -1); });
			void [win, clamp, THREE];
		}
	}
};
