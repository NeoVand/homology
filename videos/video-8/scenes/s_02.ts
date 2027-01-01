// the three parts of this little series behind three arches; the five words: a house and its plan; the small words; stones that fall; and the whole staircase from afar
import { THREE, type Shot, words, seg, win, key, lerp, clamp, V, ball, ring, setGlassFade, line } from './kit';
import { stand } from '../v7/hs';
import { pic } from './pic';
import { who } from '../v1/who';
import { AT, building } from './building';
import { dominoes } from './dominoes';
import { onStairs, steps, RUN, RISE } from './steps';
import { ground } from './stairs';
const w = words('why');
const T = { sec: w('this is the second'), dont: w("you don't need the first"), good: w("it's full of good stories"), ppl: w('and about the people'), this1: w('this one is about the words'), ax: w('axiom definition') , de: w('definition lemma theorem'), le: w('lemma theorem corollary'), th: w('theorem corollary'), co: w('corollary'), small: w('and then about the small'), iff: w('if for every'), ev: w('for every there exists'), ex: w('there exists'), third: w('the third part will be'), pr: w('about proofs'), end: w('and at the end of this one'), ask: w("we'll ask like that"), why: w("why isn't a sphere"), to: w('a torus and then'), walk: w("we'll walk down"), gr: w('to the ground') };
/** the three arches, in units of the 1920 picture */
const ARCH = [[207, 620], [749, 1167], [1297, 1710]], AY = [134, 940];
export const shots: Record<string, Shot> = {
	three: {
		a: T.sec - 0.35, b: T.this1 - 0.1,
		async make(s) {
			const F = await pic(s, 'trip', 20, { rim: 0.75 }), P1 = await pic(s, 'p_recorde', 3), W1 = await who(s, 'recorde', { x: 0, y: 0, w: 380, in: [T.ppl - 0.2, 0.8], out: T.ppl + 1.75, size: 50 }), W2 = await who(s, 'viete', { x: 0, y: 0, w: 380, in: [T.ppl + 1.9, 0.7], size: 50 }), g3 = new THREE.Group(); s.add(g3); const H = building(s, 3), DM = dominoes(g3, 15, 5, 0.11), lb = ['Part 1', 'Part 2', 'Part 3'].map((x, i) => s.word(x, { x: 0, y: 0, s: 84, c: i === 1 ? '#f3c46c' : '#e6d3ad', it: true })), FV = 540 / Math.tan((s.cam.fov * Math.PI) / 360);
			s.on((t) => {
				const z = key(t, [[s.a - 1, 1.02], [T.sec + 1.8, 1.04], [T.dont + 1.6, 1.62], [T.ppl + 1, 1.72], [s.b + 1, 1.50]]), fx = key(t, [[s.a - 1, 960], [T.sec + 1.8, 940], [T.dont + 1.6, 604], [T.ppl + 1, 600], [s.b + 1, 880]]), fy = key(t, [[s.a - 1, 540], [T.sec + 1.8, 550], [T.dont + 1.6, 560], [s.b + 1, 540]]), up = seg(t, s.a, s.a + 1.0), end = 1 - seg(t, s.b - 0.55, s.b - 0.05), k = up * end, q = (x: number, y: number): [number, number] => [960 + (x - fx) * z, 540 + (y - fy) * z];
				F.at({ x: q(960, 540)[0], y: q(960, 540)[1], w: 1920 * z, k }); const box = ARCH.map(([a, b]) => { const A = q(a - 4, AY[0] - 4), B = q(b + 4, AY[1] + 4); return [A[0], A[1], B[0], B[1]] as [number, number, number, number]; }), mid = box.map((b) => [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]);
				/* one: the page on which the first equals signs were printed, down to the equations; then two of the people */ const pw = (box[0][2] - box[0][0]) * 1.06, sw = seg(t, T.ppl - 0.35, T.ppl + 0.55), go = seg(t, T.sec + 1.0, T.good + 1.2); P1.at({ x: mid[0][0], y: lerp(box[0][1] + (0.5 * pw * 1.28) / P1.asp - 2 * z, box[0][3] - (0.5 * pw * 1.28) / P1.asp + 2 * z, go), w: pw * 1.28, k: k * (1 - sw), l: 0.80, clip: box[0] }); [W1, W2].forEach((W) => W.forEach((o, i) => { const c = q((ARCH[0][0] + ARCH[0][1]) / 2, [480, 712, 748][i]); o.q.x = c[0]; o.q.y = c[1] + (i ? 0 : 6 * Math.sin(0.5 * t)); o.k = z / 1.66; o.o = end; }));
				/* two and three: real models, seen through their arches */ s.orbit(0, 7, 40, [0, 0, 0]); const put = (px: number, py: number) => { const e = s.cam.matrixWorld.elements, ux = new THREE.Vector3(e[0], e[1], e[2]), uy = new THREE.Vector3(e[4], e[5], e[6]), m = 40 / FV; return new THREE.Vector3().addScaledVector(ux, (px - 960) * m).addScaledVector(uy, (540 - py) * m); }, unit = (z * 40) / FV;
				H.at(t, put(mid[1][0], box[1][3] - 96 * z), -0.30 + 0.05 * Math.sin(0.2 * t), 58 * unit, { k: k * (mid[1][0] > 2100 ? 0 : 1), lit: [0.9, 0.9, 0.9], on: [0.8, 0.8, 0.8, 0.8, 0.8], mir: 0 }); H.light(s.cam);
				g3.position.copy(put(mid[2][0], mid[2][1] + 190 * z)); g3.rotation.set(0.42, -0.62 + 0.03 * Math.sin(0.3 * t), 0); g3.scale.setScalar(39 * unit); DM.at(-1, k * (mid[2][0] > 2150 ? 0 : 1));
				lb.forEach((o, i) => { const c = q((ARCH[i][0] + ARCH[i][1]) / 2, 966); o.q.x = c[0]; o.q.y = c[1]; o.k = (44 * z) / 84; o.o = k * (1 - seg(c[1], 1046, 1066)); });
			});
			void win;
		}
	},
	/* each word is a part of the house, and lights it */
	words5: {
		a: T.this1 - 0.35, b: T.small - 0.1,
		async make(s) {
			const H = building(s, 4), L = building(s, 3), D = stand(s), N: [string, number, [number, number], 'l' | 'r', [number, number, number] | null][] = [['axiom', T.ax, [1530, 925], 'l', [3.55, 0.45, 1.66]], ['definition', T.de, [420, 990], 'l', null], ['lemma', T.le, [1530, 640], 'l', [2.2, 2.7, 1.0]], ['theorem', T.th, [1530, 395], 'l', [1.35, 6.65, 0.6]], ['corollary', T.co, [1530, 165], 'l', [0.5, 8.75, 0.1]]], it = N.map(([n, a, p, d], i) => s.word(n, { x: p[0], y: p[1], s: 84, a: i === 1 ? 'c' : d, c: i === 1 ? '#bfe9f5' : '#f6efdd', in: [a - 0.12, 0.45] })), ln = N.map(() => line(D.g, () => {}, 'gold', { width: 1.7, halo: 9, waves: 0.8, order: 9, depth: false }, 40));
			s.on((t) => { const az = key(t, [[s.a - 1, 20], [s.b + 1, 12]]); s.orbit(0, 6, 36, [0, 4.5, 0], [0, 20]); D.at(); const up = seg(t, s.a, s.a + 0.9), end = 1 - seg(t, s.b - 0.55, s.b - 0.05), on = (a: number, d = 0.7) => seg(t, a - 0.15, a - 0.15 + d), X = 1.85, ya = (-az * Math.PI) / 180;
				H.at(t, V(X, 0, 0), ya, 0.96, { k: up * end, st: [0, 1, 2, 3, 4].map((i) => seg(t, s.a + 0.2 + 0.1 * i, s.a + 0.9 + 0.1 * i)), on: [0, 1, 2, 3, 4].map(() => 0.25 + 0.75 * on(T.ax)), built: [on(T.le - 0.5, 1.5), on(T.th - 0.5, 1.5), on(T.co - 0.5, 1.4)], lit: [on(T.le + 0.3, 1.2), on(T.th + 0.3, 1.2), on(T.co + 0.3, 1.0)] }); H.light(s.cam); L.at(t, V(-7.55, 0, 0), ya + 0.25, 0.86, { k: up * end, st: [0, 0, 0, 0, 0], built: [0, 0, 0], plan: [on(T.de - 0.25, 1.2), on(T.de, 1.3), on(T.de + 0.3, 1.2), on(T.de - 0.4, 1.0)], mir: 0 });
				N.forEach(([, a, q, , p], i) => { it[i].o = end; if (!p) { it[i].q.x = s.px(V(-7.55, 0, 0))[0]; ln[i].at(t, 0, 0); return; } const e = s.px(H.place(p)), x0 = q[0] - 22, y0 = q[1] + 6; ln[i].lay((x: number, o: THREE.Vector3) => { const r = x * x * (3 - 2 * x); return o.copy(D.P(lerp(x0, e[0], x), lerp(y0, e[1], r))); }); ln[i].at(t, seg(t, a, a + 0.55), 0.95 * end * seg(t, a, a + 0.2)); }); });
			void AT;
		}
	},
	small: {
		a: T.small - 0.3, b: T.third - 0.1,
		async make(s) {
			const D = stand(s), s0 = s.a, X = [430, 960, 1490], B = [0, 1, 2].map((i) => s0 + 0.15 + 0.32 * i), A = [T.iff, T.ev, T.ex], it = [s.word('if', { x: X[0], y: 560, s: 300, it: true, c: '#f6efdd', in: [B[0], 0.5] }), s.tex('\\forall', { x: X[1], y: 560, s: 290, c: '#f3c46c', in: [B[1], 0.5] }), s.tex('\\exists', { x: X[2], y: 560, s: 290, c: '#5fd6cf', in: [B[2], 0.5] })], nm = ['if', 'for every', 'there exists'].map((x, i) => s.word(x, { x: X[i], y: 800, s: 62, c: '#aab4d6', in: [A[i] + 0.15, 0.5] })), th = X.map((_, i) => line(D.g, () => {}, (['rose', 'gold', 'teal'] as const)[i], { width: 2.2, halo: 12, waves: 1.0, order: 2, depth: false }, 50)); nm[0].el.style.visibility = 'hidden';
			/* they hang on three threads and swing a little */ s.on((t) => { s.orbit(0, 0, 14); D.at(); const end = 1 - seg(t, s.b - 0.55, s.b - 0.05); it.forEach((o, i) => { const a = 0.035 * Math.sin(1.1 * t + 1.7 * i) + 0.10 * Math.exp(-1.2 * Math.max(0, t - B[i])) * Math.sin(5 * (t - B[i])) + (t > A[i] ? 0.05 * Math.exp(-1.6 * (t - A[i])) * Math.sin(5 * (t - A[i])) : 0), y1 = i ? 420 : 440, x1 = X[i] + Math.tan(a) * y1; o.q.x = X[i] + Math.tan(a) * 560; o.q.y = 560 - 60 * (1 - seg(t, B[i] - 0.1, B[i] + 0.6)); o.o = end * lerp(0.42, 1, seg(t, A[i] - 0.15, A[i] + 0.25)); o.k = 1 + 0.08 * win(t, A[i] - 0.1, A[i] + 0.5, 0.2, 0.4); th[i].lay((x: number, v: THREE.Vector3) => v.copy(D.P(lerp(X[i], x1, x), lerp(-20, y1, x)))); th[i].at(t, 1, (0.45 + 0.4 * seg(t, A[i] - 0.15, A[i] + 0.25)) * seg(t, B[i] - 0.1, B[i] + 0.5) * end); nm[i].o = i ? end : 0; }); });
			void V;
		}
	},
	falling: {
		a: T.third - 0.35, b: T.ask - 0.1,
		async make(s) { const g = new THREE.Group(); s.add(g); const M = dominoes(g, 24, 5, 0.075), G = ground(s, -0.002, 22); s.on((t) => { const up = seg(t, s.a, s.a + 0.7), end = 1 - seg(t, s.b - 0.55, s.b - 0.05), x = t - T.pr + 0.95; s.orbit(key(t, [[s.a - 1, -30], [s.b + 1, -4]]), key(t, [[s.a - 1, 19], [s.b + 1, 24]]), key(t, [[s.a - 1, 19], [s.b + 1, 22]]), [0, 0.9, 0]); G.at(0.8 * up * end, 30, 0, 0.35); M.at(x, up * end, 0.125); }); }
	},
	/* and at the end we will come down all of these steps */
	whole: {
		a: T.ask - 0.35, b: words('ground')('the most famous ground') - 0.3,
		async make(s) {
			const nm = Array.from({ length: 11 }, (_, i) => `s${i + 1}`), ST = await steps(s, nm, { land: 4.2, floor: true }), S = ball(1.0) as any, TT = ring(0.80, 0.34) as any, SG = new THREE.Group(), TG = new THREE.Group(), G = ground(s, ST.F.y0 - 0.002, 44); SG.add(onStairs(S)); TG.add(onStairs(TT)); ST.F.root.add(SG, TG); const L = [s.a - 1, ...Array.from({ length: 11 }, (_, i) => T.walk - 0.1 + 0.36 * i)];
			s.on((t) => { const up = seg(t, s.a, s.a + 1.1), end = 1 - seg(t, s.b - 0.7, s.b - 0.05), f = ST.smooth(t, L, 0, 1.2); SG.position.set(-1.35, 1.02, 0.95); SG.rotation.set(0.25, 0.25 * t, 0); TG.position.set(-1.35, 1.06, -2.2); TG.rotation.set(0.8, 0.95, 0, 'YXZ'); setGlassFade(S, seg(t, T.why - 0.2, T.why + 0.8) * end * up); setGlassFade(TT, seg(t, T.to - 0.3, T.to + 0.7) * end * up);
				s.orbit(key(t, [[s.a - 1, 46], [T.walk, 50], [s.b + 1, 60]]), key(t, [[s.a - 1, 20], [T.walk, 22], [s.b + 1, 20]]), key(t, [[s.a - 1, 18], [T.to, 22], [T.walk + 0.8, 52], [s.b + 1, 56]]), [key(t, [[s.a - 1, 0.5], [T.to, 1.6], [T.walk + 0.8, 8.6], [s.b + 1, 9.4]]), key(t, [[s.a - 1, -0.1], [T.to, -0.5], [T.walk + 0.8, -6.5], [s.b + 1, -7.0]]), 0]); ST.at(t, up * end, { L, f0: 0, D: 0.30, H: 0.9, lit: (i) => 0.30 + 0.70 * Math.exp(-((i - f) ** 2) * 1.2) }); const on = L[L.length - 1]; G.at(up * end * seg(t, T.why, T.walk), 30 * seg(t, on, on + 3), seg(t, on, on + 0.15) * (1 - seg(t, on + 0.6, on + 2.4)), seg(t, on, on + 0.6), 11.5 * RUN, ST.Z); });
			void [RISE, T.gr, clamp];
		}
	}
};
