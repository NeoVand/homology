// three ways for a why: down for ever, round in a circle, or somebody says: here
import { THREE, type Shot, words, seg, win, key, lerp, V, bead } from './kit';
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
			s.on((t) => { const up = seg(t, s.a, s.a + 0.9), end = 1 - seg(t, s.b - 0.7, s.b - 0.05), hop = Math.min(N, key(t, [[s.a - 0.5, 1.2], [T.here, N]]) ), r = 13 * seg(t, T.here - 0.05, T.here + 3.4), wv = seg(t, T.here - 0.05, T.here + 0.12) * (1 - seg(t, T.here + 0.7, T.here + 3.2)), g = seg(t, T.here, T.here + 0.9); F.pearlAt(hop, P);
				s.orbit(key(t, [[s.a - 1, -36], [T.here, -30], [s.b + 1, -20]]), key(t, [[s.a - 1, 24], [T.here, 17], [s.b + 1, 13]]), key(t, [[s.a - 1, 11], [T.here, 11.5], [T.start + 1.6, 13.4], [s.b + 1, 14]]), [key(t, [[s.a - 1, 3.2], [T.here, 5.0], [T.start + 1.6, 7.6], [s.b + 1, 7.9]]), key(t, [[s.a - 1, -1.0], [T.here, F.y0 + 1.0], [s.b + 1, F.y0 + 1.15]]), 0], [0, 0]);
				F.at(t, hop, up * end, 1 - seg(t, T.here - 0.1, T.here + 0.5)); G.at(up * end, r, wv, g, (N + 0.5) * F.run, 0); wa.k = 1 + 0.02 * Math.sin(0.9 * t); ww.o = 1; });
			void [T.chosen, T.out, win, THREE];
		}
	},
	parts2: {
		a: T.sec - 0.35, b: w('all the way down', true) + 1.5,
		async make(s) {
			const P = await parts(s), sm = w('and then about the'), small = w('if and every'), ne = w("you don't need to"), en = w('and at the end') , wi = [w('axiom definition'), w('axiom definition') + 0.25, w('lemma theorem corollary'), w('lemma theorem corollary') + 0.55];
			s.on((t) => { s.orbit(0, 0, 14); const up = seg(t, s.a, s.a + 1.0), end = 1 - seg(t, s.b - 0.7, s.b - 0.05), k = up * end; P.at(t, [k, k, k], wi.map((a) => seg(t, a - 0.1, a + 0.6)), [0, 1, 0], -1); void [sm, small, ne, en]; });
			void bead;
		}
	}
};
