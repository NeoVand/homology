// suppose that it's true: a detour that ends in the water. Two squares in a third one: why no fraction is the square root of two
import { type Shot, words, seg, win, key, lerp, V } from './kit';
import { stones, type Hop } from './stones';
import { plate } from './sq';
import { pic } from '../v8/pic';
const w = words('suppose');
const U = { sec: w('the second shape takes'), want: w('you want to know'), sup: w("so you suppose that it isn't"), look: w('and look where that'), imp: w('if it leads to'), wrong: w('then you were wrong'), won: w("and you've won"), h5: w("here's a square with five"), h7: w("and here's one with seven"), twice: w('is the big one exactly'), t25: w('two times twenty five'), fifty: w('is fifty'), t49: w('and seven times seven'), tw: w('twelve and seventeen'), n288: w('two hundred and eighty eight'), n289: w('and two hundred and eighty nine'), again: w('missed by one again'), any: w('is there any pair'), life: w('you could look for that'), one: w('so suppose there is one'), small: w('and if there is one'), take: w("let's take that"), these: w('so these two small'), as: w('exactly as large as the big one put'), put: w('put them into it'), c1: w('one into this corner'), c2: w('and one into the opposite'), mid: w('in the middle they'), dbl: w('so that part is'), here: w('and here and here'), noth: w('nothing is covered at all'), tog: w('but together the two'), so: w("so what's covered twice"), up: w("make up for what isn't"), means: w('and that means'), eq: w('exactly as large as these'), pair: w("but that's a pair"), pair2: w("one square that's exactly"), whole: w('and it still has whole'), sm: w("only that it's smaller"), start: w('and we had started'), not: w("that's impossible so"), never: w('so there never was'), nob: w('and nobody has to'), root: w('in other words'), gr: w('the greeks knew'), leg: w("there's even a legend"), drown: w('was drowned by'), dang: w('mathematics was a bit') };
const GOLD = '#f3c46c', TEAL = '#5fd6cf', ROSE = '#ff7fa8', IV = '#f6efdd';
export const shots: Record<string, Shot> = {
	/* two ways: suppose that it isn't true, and the way ends in the water */
	detour: {
		a: U.sec - 0.35, b: U.h5 - 0.2,
		make(s) {
			const P: [number, number][] = [[-4.9, 0], [-3.5, 0], [-2.1, 0.85], [-0.7, 1.45], [0.7, 1.85], [2.1, 2.1], [-2.0, -0.85], [-0.6, -1.3], [0.9, -1.55], [2.4, -1.6], [3.9, -1.45]], G = stones(s, P), T = (i: number) => lerp(U.look - 0.2, U.imp + 1.2, i / 3), H: Hop[] = [{ i: 0, t: U.want - 0.2 }, { i: 1, t: U.sup - 0.1 }, { i: 2, t: U.sup + 1.1 }, { i: 3, t: T(0) + 0.6 }, { i: 4, t: T(1) + 0.3 }, { i: 5, t: T(3) - 0.3 }], B: Hop[] = [...H, { i: 1, t: U.wrong + 1.0 }, ...[0, 1, 2, 3, 4].map((n) => ({ i: 6 + n, t: U.won - 0.45 + 0.31 * n }))];
			const q = s.word('true?', { x: 0, y: 0, s: 64, c: GOLD, it: true, in: [U.want + 0.2, 0.6] }), no = s.word('suppose not', { x: 0, y: 0, s: 60, c: '#ff9dbc', it: true, in: [U.sup + 0.4, 0.6] }), im = s.word('impossible', { x: 0, y: 0, s: 64, c: '#ff9dbc', it: true, in: [U.imp + 0.8, 0.5] }), y = s.word('true', { x: 0, y: 0, s: 84, c: GOLD, it: true, in: [U.won + 0.35, 0.35] });
			s.on((t) => { const k = seg(t, s.a, s.a + 0.9), end = 1 - seg(t, s.b - 0.6, s.b - 0.05); s.orbit(lerp(-10, 6, seg(t, s.a - 1, s.b + 1)), 24, 15.5, [0, 0, 0], [0, 10]); const back = seg(t, U.wrong - 0.2, U.wrong + 1.0); G.at(t, k * end, B, { d: t > U.won - 0.8 ? 0.30 : t > U.wrong && t < U.wrong + 1.1 ? 0.85 : 0.5, hue: (i) => (i >= 2 && i <= 5 ? 1 : 0), glow: (i) => (i >= 2 && i <= 5 ? -0.55 * back : 0) + (i === 5 ? 0.35 * win(t, U.imp + 0.9, U.wrong, 0.3, 0.4) : 0), ball: seg(t, U.want - 0.6, U.want - 0.2) });
				const at = (o: any, x: number, z: number, dx: number, dy: number, f = 1) => { const p = s.px(V(x, 0.1, z)); o.q.x = p[0] + dx; o.q.y = p[1] + dy; o.o = end * f; }; at(q, P[0][0], P[0][1], 0, 86); at(no, P[3][0], P[3][1], 0, 92, 1 - 0.6 * back); at(im, P[5][0], P[5][1], 60, 92, 1 - 0.6 * back); at(y, P[10][0], P[10][1], 0, -110); });
		}
	},
	/* five and seven, twelve and seventeen: missed by one, twice */
	almost: {
		a: U.h5 - 0.2, b: U.any - 0.3,
		make(s) {
			const A = [0, 1, 2].map((i) => plate(s, 6 + i)), B = [0, 1, 2].map((i) => plate(s, 6 + i)), m1 = w('is forty nine missed') + 1.0;
			const T1 = [s.tex('2\\cdot 25\\;=\\;\\textcolor{#f3c46c}{50}', { x: 480, y: 930, s: 92, c: IV, in: [U.t25 + 0.3, 0.6], out: [U.tw - 0.5, 0.4] }), s.tex('\\textcolor{#5fd6cf}{49}', { x: 1420, y: 930, s: 92, c: IV, in: [U.t49 + 0.9, 0.6], out: [U.tw - 0.5, 0.4] })], T2 = [s.tex('2\\cdot 144\\;=\\;\\textcolor{#f3c46c}{288}', { x: 480, y: 930, s: 92, c: IV, in: [U.n288 + 0.3, 0.6] }), s.tex('\\textcolor{#5fd6cf}{289}', { x: 1420, y: 930, s: 92, c: IV, in: [U.n289 + 0.5, 0.6] })], M = [s.word('missed by one', { x: 960, y: 120, s: 84, c: '#ff9dbc', it: true, in: [m1 - 0.1, 0.5], out: [U.tw - 0.5, 0.4] }), s.word('missed by one, on the other side', { x: 960, y: 120, s: 84, c: '#ff9dbc', it: true, in: [U.again - 0.5, 0.5] })];
			s.on((t) => { const end = 1 - seg(t, s.b - 0.7, s.b - 0.05), g1 = 1 - seg(t, U.tw - 0.6, U.tw), g2 = seg(t, U.tw, U.tw + 0.9) * end; s.orbit(-6 + 0.25 * (t - s.a), 56, 19, [0, 0, 0], [0, -20]); const u = 0.46, v = 0.205, z0 = 0.1, grow = (T: number) => seg(t, T, T + 0.8);
				/* the small ones lie side by side on the left, the large one on the right */ const sm = (S: number, i: number): [number, number] => [-3.30 + (i ? 1 : -1) * (S / 2 + 0.13), z0]; const mid0 = 1 - seg(t, U.h7 - 0.5, U.h7 + 0.4); A[0].at({ x: lerp(sm(5 * u, 0)[0], 0, mid0), z: z0, s: 5 * u, n: 5, c: GOLD, k: seg(t, s.a, s.a + 0.8) * g1 }); A[1].at({ x: sm(5 * u, 1)[0], z: z0, s: 5 * u, n: 5, c: GOLD, k: grow(U.twice + 0.2) * g1 }); A[2].at({ x: 3.15, z: z0, s: 7 * u, n: 7, c: '#4fb8b2', k: grow(U.h7 + 0.1) * g1 });
				B[0].at({ x: sm(12 * v, 0)[0], z: z0, s: 12 * v, n: 12, c: GOLD, k: g2 }); B[1].at({ x: sm(12 * v, 1)[0], z: z0, s: 12 * v, n: 12, c: GOLD, k: g2 }); B[2].at({ x: 3.15, z: z0, s: 17 * v, n: 17, c: '#4fb8b2', k: grow(U.tw + 1.0) * end }); [...T2, M[1]].forEach((o) => (o.o = end)); });
			void U.fifty;
		}
	},
	/* suppose there is a pair that fits exactly, and take the smallest: lay the two small squares into the big one */
	fits: {
		a: U.any - 0.3, b: U.root - 0.3,
		make(s) {
			const big = plate(s, 5), S1 = plate(s, 7), S2 = plate(s, 8), MI = plate(s, 10), C1 = plate(s, 11), C2 = plate(s, 12), N = Array.from({ length: 6 }, (_, i) => plate(s, 14 + i)), ask = s.word('Is there any pair that fits exactly?', { x: 960, y: 124, s: 80, c: IV, in: [U.any - 0.1, 0.7], out: [U.one - 0.3, 0.5] }), sup = s.word('Suppose there is one. Take the smallest.', { x: 960, y: 124, s: 80, c: GOLD, it: true, in: [U.one, 0.7], out: [U.put - 0.4, 0.5] }), pr = s.word('a smaller pair', { x: 960, y: 124, s: 84, c: '#ff9dbc', it: true, in: [U.sm - 0.1, 0.6], out: [U.not - 0.3, 0.4] }), im = s.word('impossible', { x: 960, y: 124, s: 96, c: '#ff9dbc', it: true, in: [U.not + 0.1, 0.5] });
			/* 17 and 12 almost fit: with them it's drawn. In the middle 7, in the corners 5 */ const u = 0.285, L = 17 * u, l = 12 * u, m = 7 * u, c = 5 * u;
			s.on((t) => { const up = seg(t, s.a + 0.2, s.a + 1.2), end = 1 - seg(t, s.b - 0.7, s.b - 0.05), k = up * end, inn = seg(t, U.these - 0.6, U.these + 0.5), a1 = seg(t, U.c1 - 0.5, U.c1 + 0.9), a2 = seg(t, U.c2 - 0.3, U.c2 + 1.1), pull = seg(t, U.means - 0.2, U.eq + 0.4), fin = seg(t, U.pair2 - 0.6, U.pair2 + 1.0), gone = seg(t, U.pair - 0.3, U.pair2 - 0.45);
				s.orbit(key(t, [[s.a - 1, -14], [U.put, -4], [s.b + 1, 10]]), key(t, [[s.a - 1, 54], [U.put, 62], [s.b + 1, 58]]), 21, [0, 0, 0], [0, 30]);
				const X = 3.4 * (1 - seg(t, U.c1 - 0.8, U.c2 + 0.6)) - 3.3 * pull, kb = k * (1 - gone); big.at({ x: X, z: 0, s: L, n: 17, c: '#2c5f86', k: kb, glow: 0.12 * win(t, U.as + 0.6, U.put, 0.4, 0.6) });
				/* one into the near left corner, one into the far right one */ const p1 = V(X - (L - l) / 2, 0.13, (L - l) / 2), p2 = V(X + (L - l) / 2, 0.27, -(L - l) / 2), q1 = V(-3.35 - l / 2 - 0.15, 0, 0), q2 = V(-3.35 + l / 2 + 0.15, 0, 0), arc = (a: any, b: any, e: number) => { const o = a.clone().lerp(b, e); o.y += 1.1 * Math.sin(Math.PI * e); return o; }, r1 = arc(q1, p1, a1), r2 = arc(q2, p2, a2), gl = 0.25 * win(t, U.these, U.put, 0.5, 0.6), see = 1 - 0.0 * inn;
				S1.at({ x: r1.x, y: r1.y, z: r1.z, s: l, n: 12, c: GOLD, k: kb * see, a: lerp(1, 0.92, a1), glow: gl }); S2.at({ x: r2.x, y: r2.y, z: r2.z, s: l, n: 12, c: GOLD, k: kb * see, a: lerp(1, 0.86, a2), glow: gl });
				/* in the middle twice; in two corners not at all */ const mk = seg(t, U.mid + 0.1, U.mid + 0.9) * k, h1 = seg(t, U.here + 0.1, U.here + 0.6) * k, h2 = seg(t, U.here + 1.0, U.here + 1.5) * k, yy = 0.41, M0 = V(X, yy, 0), A0 = V(X - (L - c) / 2, 0.125, -(L - c) / 2), B0 = V(X + (L - c) / 2, 0.125, (L - c) / 2), M1 = V(1.95, 0, 0), A1 = V(4.35, 0, 0), B1 = V(6.1, 0, 0), M2 = V(-2.0, 0, 0), A2 = V(1.05, 0, 0), B2 = V(2.95, 0, 0), g3 = seg(t, U.start - 0.9, U.start + 0.3), x3 = -4.5, u3 = 0.36, A3 = V(x3 + (7 * u3) / 2 + (5 * u3) / 2 + 0.16, 0, 0), B3 = V(x3 + (7 * u3) / 2 + 7.5 * u3 + 0.30, 0, 0), go = (a: any, b: any, c_: any) => { const o = a.clone().lerp(b, pull); o.y += 1.3 * Math.sin(Math.PI * pull) * (pull < 1 ? 1 : 0); return o.lerp(c_, fin).lerp(c_ === M2 ? V(x3, 0, 0) : c_ === A2 ? A3 : B3, g3); }, z = 1 - 0.6 * seg(t, U.not + 0.3, U.never + 0.4);
				const sc = lerp(lerp(1, 1.18, fin), u3 / u, g3), PM = go(M0, M1, M2), PA = go(A0, A1, A2), PB = go(B0, B1, B2), pu = (T: number) => 0.55 * win(t, T, T + 0.9, 0.3, 0.6); const kk = z; MI.at({ x: PM.x, y: PM.y, z: PM.z, s: m * sc, n: 7, c: '#ff8f6b', k: mk * kk, glow: pu(U.dbl) + pu(U.so) }); C1.at({ x: PA.x, y: PA.y, z: PA.z, s: c * sc, n: 5, c: ROSE, k: h1 * kk, glow: pu(U.here + 0.1) + pu(U.up) }); C2.at({ x: PB.x, y: PB.y, z: PB.z, s: c * sc, n: 5, c: ROSE, k: h2 * kk, glow: pu(U.here + 1.0) + pu(U.up) });
				/* and with the small pair the same again, and again: 3 and 2, 1 and 1, and then there are no tiles left */ const Q = [[3, 2], [1, 1]], T0 = U.start + 0.3; N.forEach((P, i) => { const j = Math.floor(i / 3), r = i % 3, [a, b] = Q[j], e = seg(t, T0 + 0.75 * j, T0 + 0.75 * j + 0.6) * z, x0 = [1.9, 5.2][j], uu = 0.36; const x = r === 0 ? x0 : r === 1 ? x0 + (a * uu) / 2 + (b * uu) / 2 + 0.16 : x0 + (a * uu) / 2 + (b * uu) * 1.5 + 0.30; P.at({ x, z: 0, s: (r ? b : a) * uu, n: r ? b : a, c: r ? ROSE : '#ff8f6b', k: k * e }); });
				[ask, sup, pr, im].forEach((o) => (o.o = end)); });
			void [U.life, U.small, U.take, U.noth, U.tog, U.whole, U.nob];
		}
	},
	/* the square root of two isn't a fraction; and a legend */
	legend: {
		a: U.root - 0.3, b: w('more dangerous back then', true) + 2.1,
		async make(s) {
			const P = await pic(s, 'sea', 2, { dir: 'v9', rim: 0.6 }), e = s.tex('\\sqrt{2}\\;\\neq\\;\\dfrac{p}{q}', { x: 960, y: 480, s: 210, c: IV, in: [U.root + 0.3, 0.7] }), n = s.word('for all whole numbers p and q', { x: 960, y: 760, s: 62, c: GOLD, it: true, in: [U.root + 1.3, 0.6] });
			s.on((t) => { const o = 1 - seg(t, U.leg - 1.3, U.leg - 0.5), z = key(t, [[U.leg - 1, 1.18], [s.b + 1, 1.02]]); e.o = n.o = o; P.at({ x: 960, y: 540, w: 1920 * z, k: seg(t, U.leg - 0.7, U.leg + 0.3) * (1 - seg(t, s.b - 0.9, s.b - 0.05)) }); }); void [U.gr, U.drown, U.dang];
		}
	}
};
