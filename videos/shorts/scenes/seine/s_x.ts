// a theorem at the bottom of the Seine
import { type Shot, words, lerp, seg } from '../v1/eng';
import { film, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_count';
import { shots as N } from '../v4/s_14';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), f = words('seine'), t1 = w('take any solid') - 0.4, t2 = w('descartes knew that') - 0.75, t3 = w('when he died') - 0.45, t4 = w('then somebody fished') - 0.4, t5 = w('years later a young') - 0.45, c = words('count'), A = S.count.a;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
/** the one who is named is seen, above the scene */
const face = (x: number, y: number, late = 0) => { let n = 0; return (_s: string, q: any) => { q.x = x; q.y = y + [0, 205, 258][n % 3]; q.s = [q.s, 58, 46][n % 3]; n++; if (Array.isArray(q.in)) q.in = [q.in[0] + late, 0.7]; }; };
const full = { z: 1.78, y: 960, x: 540, ts: 0.8 };
export const shots: Record<string, Shot> = {
	hook: film(N.seine, { a: 0, b: t1, plan: pl([0, f('the boat sank in the seine') + 1.2], [t1, f('the boat sank in the seine') + 5.2]), ...full, x: 440, fin: 0 }),
	count: film(S.count, { a: t1, b: t2, from: A - 8.6, plan: pl([t1, A - 8.3], [w('at every corner') - 0.2, A - 6.4], [w('is missing add up'), A - 2.2], [w('add up all those'), c('eight times ninety') - 0.2], [w("it's always exactly"), c('is seven hundred and twenty') + 0.6], [t2, c('keep that number') + 0.3]), z: 1, y: 770, ts: 1, text: (src) => (src.includes('\\cdot') ? false : undefined) }),
	notebook: film(N.notebook, { a: t2, b: t3, plan: pl([t2, N.notebook.a + 0.9], [t3, N.notebook.b - 0.2]), z: 1.5, x: 560, y: 1140, text: face(770, 285, 0.4) }),
	boat: film(N.seine, { a: t3, b: t4, plan: P, ...full }),
	drying: film(N.drying, { a: t4, b: t5, plan: P, ...full }),
	copy: film(N.copy, { a: t5, b: P.end, plan: P, z: 1.35, x: 545, y: 1135, to: N.copy.b + 3.2, text: ((g) => (s: string, q: any) => { g(s, q); q.out = undefined; })(face(660, 312)), extra: (s, F) => cornerMark(s, F(P.end - 2.7), 140, 800, 1545, 2) })
}; void lerp; void seg;
