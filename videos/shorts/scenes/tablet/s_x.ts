// homework, 3600 years old
import { type Shot, words } from '../v1/eng';
import { film, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_clay';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), f = words('clay'), t1 = w('take the simplest square') - 0.55, z = 0.85, x = 74, y = 1124;
/** the tablet, close, before anything is explained */
const first: Plan = { end: 0, parts: [{ film: [f('it shows a square') - 1.3, f('into the clay') + 0.3], at: [0, t1] }] };
export const shots: Record<string, Shot> = {
	hook: film(S.clay, { a: 0, b: t1, plan: first, z: 1.0, x: 3, y: 1545, text: () => false, fin: 0 }),
	clay: film(S.clay, { a: t1, b: P.end, plan: P, z, x, y, ts: 0.85, fout: 0.5, extra: (s, F) => cornerMark(s, F(P.end - 2.75), 190, 730, 1270, 2) })
}; void cornerMark;
