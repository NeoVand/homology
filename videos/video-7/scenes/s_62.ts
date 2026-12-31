// that was only the first part: the three parts once more, and what the next two are about
import { type Shot, words, seg, win } from './kit';
import { parts } from './parts';
const w = words('end');
export const shots: Record<string, Shot> = {
	nextparts: {
		a: w('and that was only the first') - 0.35, b: w('and until then watch') - 0.35,
		async make(s) {
			const P = await parts(s), top = w('are the words at the top') - 0.1, le = w("what's a lemma") - 0.1, tm = w("why isn't it called a theorem") + 0.7, ev = w('every proof stands on') - 0.1, bg = w('so where does it all begin') - 0.05, ax = w("that's what axioms are") - 0.1, nx = w("and that's the next part") - 0.1, th = w('and in the third one') - 0.1, al = w('it catches all the numbers') - 0.2;
			/* this time from the top down: a lemma, a theorem, and what they stand on */ const W = [bg, ax - 0.5, le + 0.15, tm];
			s.on((t) => { const end = 1 - seg(t, s.b - 0.6, s.b - 0.05); s.orbit(0, 0, 14, [0, 0, 0]); const k = [0, 1, 2].map((i) => seg(t, s.a + 0.2 * i, s.a + 0.9 + 0.2 * i) * end); P.at(t, k, W.map((a) => seg(t, a, a + 0.7)), [win(t, s.a + 0.4, top, 0.4, 0.6), win(t, top, th, 0.4, 0.5), win(t, th, s.b + 9, 0.4)], t - al); void ev; void nx; });
		}
	}
};
