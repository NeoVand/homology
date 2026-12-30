// why minus times minus is plus
import { type Shot, words } from '../v1/eng';
import { film, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_line';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), f = words('turn'), t1 = w('take the whole line') - 0.5, t2 = w("if you'd rather trust") - 0.5;
const first: Plan = { end: 0, parts: [{ film: [f('if you turn around twice') + 0.9, f('minus one times minus one') - 0.9], at: [0, t1] }] };
export const shots: Record<string, Shot> = {
	hook: film(S.half, { a: 0, b: t1, plan: first, z: 0.7, x: 488, y: 800, fin: 0, ts: 1.3, text: (src) => (src.includes('cdot') ? false : undefined) }),
	half: film(S.half, { a: t1, b: t2, plan: { ...P, parts: P.parts.slice(1) }, keys: [[t1, S.half.a + 0.75], [w('so why does doing') - 0.3, f('the whole line turns') + 2.9], [w('bring everything back', true) + 0.1, f('because if you turn') - 0.75]], z: 0.7, x: 488, y: 790, ts: 1.25, text: (src, q) => { if (src.includes('cdot')) { q.x = 480; q.y = 1290; q.s = 124; } } }),
	pattern: film(S.pattern, { a: t2, b: P.end, plan: P, z: 1, y: 770, ts: 1.4, text: (src, q) => { if (src.includes('aligned')) { q.x = 480; q.y = 520; } }, extra: (s, F) => cornerMark(s, F(P.end - 2.7), 190, 730, 1280, 2) })
};
