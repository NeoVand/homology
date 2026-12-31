// three ways for a why: down for ever, round in a circle, or somebody says: here
import { THREE, type Shot, words, seg, win, key, lerp, V, bead, ball, ring, setGlassFade } from './kit';
import { stand } from '../v7/hs';
import { card } from './geo';
import { pic } from './pic';
import { Flight, ground } from './stairs';
import { Endless } from '../v1/endless';
import { parts } from '../v7/parts';
const w = words('why');
const T = { three: w('there are only three'), down: w('either it goes down'), bot: w("and then there's nothing at"), round: w('or it goes around'), back: w("you're back at the"), foot: w('or somebody puts'), here: w('says here') + 0.32, start: w('this is where we'), chosen: w('has chosen') , bec: w('mathematicians say because'), out: w('out loud and in'), ax: w('is called an axiom') + 0.5, sec: w('this is the second') };
export const shots: Record<string, Shot> = {
	forever: {
		a: T.three - 0.4, b: T.round - 0.35,
		async make(s) {
			const F = new Flight({ n: 60, rise: 0.62 }); s.add(F.root); const P = V();
			s.on((t) => { const up = seg(t, s.a, s.a + 1.0), end = 1 - seg(t, s.b - 0.7, s.b - 0.05), x = key(t, [[s.a - 1, 2], [T.down, 3.2], [T.bot, 13], [s.b + 1, 27]]); F.pearlAt(x, P);
				/* the camera sinks along with the pearl; below it the steps go on and on, and lose themselves in the dark */ s.orbit(lerp(-38, -66, seg(t, T.down - 0.4, T.bot + 0.6)), lerp(20, 38, seg(t, T.down - 0.4, T.bot + 0.8)), lerp(9.0, 9.6, seg(t, T.down, T.bot + 1)), [lerp(P.x + 1.6, P.x + 2.6, seg(t, T.down, T.bot)), lerp(P.y - 1.0, P.y - 2.2, seg(t, T.down, T.bot)), 0], [0, 0]); F.u.uF.value.set(x - 5, x - 2.4, x + 4, x + 17); F.at(t, x, up * end); });
		}
	},
	round: {
		a: T.round - 0.35, b: T.foot - 0.35,
		async make(s) {
			const X = new Endless(); s.add(X.root); X.camera(s.cam, 3.55, 0, -0.10); s.on((t) => { const up = seg(t, s.a, s.a + 0.9), end = 1 - seg(t, s.b - 0.7, s.b - 0.05); X.at(t, 3 + (t - s.a) * 2.9, up * end, 1); });
			void T.back;
		}
	},
	ground: {
		a: T.foot - 0.35, b: T.sec - 0.35,
		async make(s) {
			const N = 7, F = new Flight({ n: N, floor: true }), G = ground(s, F.y0 - 0.002), P = V(); s.add(F.root); const ww = s.word('because', { x: 1360, y: 470, s: 104, it: true, c: '#f6efdd', in: [T.bec + 1.0, 0.7], out: [T.ax - 0.9, 0.6] }), wa = s.word('axiom', { x: 1360, y: 470, s: 150, c: '#f3c46c', in: [T.ax - 0.1, 0.8] });
			s.on((t) => { const up = seg(t, s.a, s.a + 0.9), end = 1 - seg(t, s.b - 0.7, s.b - 0.05), hop = Math.min(N, key(t, [[s.a - 0.5, 1.2], [T.here, N]]) ), /* the light runs out over the ground once more with every sentence */ WV = [T.here, T.start + 1.6, T.chosen + 0.3, T.bec + 1.0, T.out, T.ax], wi = WV.reduce((n, x, i) => (t >= x - 0.05 ? i : n), 0), wt = WV[wi], r = 13 * seg(t, wt - 0.05, wt + 3.4), wv = seg(t, wt - 0.05, wt + 0.12) * (1 - seg(t, wt + 0.7, wt + 3.0)) * (wi === 0 || wi === 5 ? 1 : 0.5), g = (wi === 0 ? 1 : 0) * seg(t, T.here, T.here + 0.9) * (1 - seg(t, WV[1] - 1.2, WV[1] - 0.2)); F.pearlAt(hop, P);
				s.orbit(key(t, [[s.a - 1, -36], [T.here, -30], [s.b + 1, -20]]), key(t, [[s.a - 1, 24], [T.here, 17], [s.b + 1, 13]]), key(t, [[s.a - 1, 11], [T.here, 11.5], [T.start + 1.6, 13.4], [s.b + 1, 14]]), [key(t, [[s.a - 1, 3.2], [T.here, 5.0], [T.start + 1.6, 7.6], [s.b + 1, 7.9]]), key(t, [[s.a - 1, -1.0], [T.here, F.y0 + 1.0], [s.b + 1, F.y0 + 1.15]]), 0], [0, 0]);
				F.at(t, hop, up * end, 1 - seg(t, T.here - 0.1, T.here + 0.5)); G.at(up * end, r, wv, g, (N + 0.5) * F.run, 0); G.u.nq.value = seg(t, s.b - 13.6, s.b - 12.4); wa.k = 1 + 0.02 * Math.sin(0.9 * t); ww.o = 1; });
			void [T.chosen, T.out, win, THREE];
		}
	},
	parts2: {
		a: T.sec - 0.35, b: w('and then about the') - 0.35,
		async make(s) {
			const P = await parts(s), sm = w('and then about the'), small = w('if and every'), ne = w("you don't need to"), en = w('and at the end') , wi = [w('axiom definition'), w('axiom definition') + 0.25, w('lemma theorem corollary'), w('lemma theorem corollary') + 0.55];
			s.on((t) => { s.orbit(0, 0, 14); const up = seg(t, s.a, s.a + 1.0), end = 1 - seg(t, s.b - 0.7, s.b - 0.05), k = up * end; P.at(t, [k, k, k], wi.map((a) => seg(t, a - 0.1, a + 0.6)), [0, 1, 0], -1); void [sm, small, ne, en]; });
			void bead;
		}
	},
	/* the small words, and what waits at the end */
	small: {
		a: w('and then about the') - 0.35, b: w('and at the end') - 0.35,
		async make(s) {
			const D = stand(s), i0 = w('and every'), i1 = w('and there is'), a0 = w('if and every'), X = [430, 960, 1490], c = X.map((_, i) => card(D.g, 2, 70 + i)), q = [s.word('if', { x: X[0], y: 520, s: 210, it: true, c: '#f6efdd', in: [a0 - 0.1, 0.6] }), s.tex('\\forall', { x: X[1], y: 525, s: 230, c: '#f3c46c', in: [i0 - 0.05, 0.6] }), s.tex('\\exists', { x: X[2], y: 525, s: 230, c: '#5fd6cf', in: [i1 - 0.05, 0.6] })];
			s.on((t) => { s.orbit(0, 0, 14); D.at(); const end = 1 - seg(t, s.b - 0.6, s.b - 0.05); c.forEach((k, i) => { const a = [a0, i0, i1][i], y = 540 + 8 * Math.sin(0.9 * t + i); k.at(t, D.P(X[i], y), 400 / D.U, 460 / D.U, seg(t, s.a + 0.1 + 0.15 * i, s.a + 0.8 + 0.15 * i) * end, 0.2 + 0.7 * win(t, a - 0.1, a + 1.0, 0.25, 0.7), 0); q[i].q.y = y - 10; q[i].o = end; }); });
		}
	},
	again: {
		a: w('and at the end') - 0.35, b: words('ground')('the most famous ground') - 0.4,
		async make(s) {
			const R = await pic(s, 'child', 20, { rim: 0.92 }), N = await pic(s, 'meadow', 1), D = stand(s), S = ball(1.0) as any, T0 = ring(0.86, 0.36) as any, SG = new THREE.Group(), TG = new THREE.Group(), q = w("why isn't a sphere"), to = w('sphere a torus') + 0.55, dn = w('and we\'ll go all'); SG.add(S); TG.add(T0); D.g.add(SG, TG);
			s.on((t) => { s.orbit(0, 0, 14); D.at(); const up = seg(t, s.a, s.a + 1.1), end = 1 - seg(t, s.b - 0.7, s.b - 0.05), z = key(t, [[s.a - 1, 1.42], [dn, 1.62], [s.b + 1, 1.72]]), sc = z * 1.309, cx = 960 + (768 - 779) * sc, cy = 540 + (512 - 372) * sc, Q = (x: number, y: number): [number, number] => [cx + (x - 768) * sc, cy + (y - 512) * sc], a = Q(444, 67), b = Q(1113, 624), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; R.at({ x: cx, y: cy, w: 1536 * sc, k: up * end, l: 0.9 }); N.at({ x: mx - 300 * sc, y: my + 210 * sc, w: 1900 * sc, k: up * end, l: 0.75, clip: [a[0], a[1], b[0], b[1]] });
				const u = sc / 1.95, fl = 10 * Math.sin(0.9 * t); [SG, TG].forEach((o, i) => { o.position.copy(D.P(mx + (i ? 165 : -165) * sc + 14, my - 40 + (i ? -fl : fl))); o.scale.setScalar(1.05 * u); }); SG.rotation.set(0.3, 0.3 * t, 0); TG.rotation.set(0.85, 0.2 * t, 0.05); setGlassFade(S, seg(t, q - 0.2, q + 0.7) * end); setGlassFade(T0, seg(t, to - 0.2, to + 0.7) * end); });
			void win;
		}
	}
};
