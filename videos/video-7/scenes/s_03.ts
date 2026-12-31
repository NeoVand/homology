// what is coming: this is the first of three parts
import { type Shot, words, seg, win } from './kit';
import { parts } from './parts';
const w = words('open');
export const shots: Record<string, Shot> = {
	threeparts: {
		a: w("so we'll take three") - 0.4, b: w("and we'll start with") - 0.35,
		async make(s) {
			const P = await parts(s), t0 = w("so we'll take three") + 0.35, one = w('how to read a page') - 0.15, two = w('what all those words') - 0.35, thr = w('how a proof works') - 0.25, W = [w('axiom') - 0.1, w('axiom') + 0.15, w('lemma theorem') - 0.1, w('theorem') - 0.1];
			s.on((t) => {
				const end = 1 - seg(t, s.b - 0.6, s.b - 0.05); s.orbit(0, 0, 14, [0, 0, 0]); const k = [0, 1, 2].map((i) => seg(t, t0 + 0.35 * i, t0 + 0.35 * i + 0.9) * end);
				P.at(t, k, W.map((a) => Math.max(0.0, seg(t, a, a + 0.6))), [win(t, one, two - 0.1, 0.4, 0.5), win(t, two, thr - 0.3, 0.4, 0.5), win(t, thr, s.b + 9, 0.4)], t - thr - 0.05);
			});
		}
	}
};
