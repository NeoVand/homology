// think of a number
import { type Shot, words } from '../v1/eng';
import { film, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_box';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t1 = w('but it works for everyone') - 0.05, t2 = w('put your number in a box') - 0.45, t3 = w("that's all a letter") - 0.18;
export const shots: Record<string, Shot> = {
	think: film(S.think, { a: 0, b: t1, plan: P, z: 1, y: 800, ts: 1, fin: 0, fout: 0.25, text: (src, q) => { if (src === '1') { q.s = 400; } } }),
	everyone: film(S.everyone, { a: t1, b: t2, plan: P, z: 0.78, y: 780, x: 500, ts: 1.05, fin: 0.2, keys: [[t1, words('letter')('but it works for everyone') + 0.35], [w('for minus a half'), words('letter')('for minus a half')]] }),
	boxes: film(S.boxes, { a: t2, b: t3, plan: P, z: 0.82, x: 505, y: 790, ts: 1.2, fout: 0.25 }),
	name: film(S.name, { a: t3, b: P.end, plan: P, z: 0.95, y: 780, ts: 1.2, fin: 0.3, keys: [[t3, S.name.a + 0.35]], text: (src, q) => { if (src.includes('array')) return false; if (src === 'n') { q.in = [words('letter')("that's all a letter is") + 0.55, 0.7]; q.s = 230; } }, extra: (s, F) => cornerMark(s, F(P.end - 2.7), 190, 730, 1270, 2) })
};
