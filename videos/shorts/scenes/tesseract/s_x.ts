// the shadow of a cube nobody can build
import { type Shot, words, seg, lerp } from '../v1/eng';
import { film, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_lights';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w("here's a light") - 0.4, t1 = w('each list has') - 0.4;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
const mark = (y = 1280, x = 730) => (s: any, F: any) => cornerMark(s, F(P.end - 2.7), 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(S.corners, { a: 0, b: t0, to: S.corners.b + 8, plan: pl([0, 333], [t0, 337]), z: 0.95, fin: 0 }),
	switches: film(S.switches, { a: t0, b: t1, plan: P, z: 0.86, y: 740, text: (_s, q) => { q.y = 1240; } }),
	corners: film(S.corners, { a: t1, b: P.end, to: S.corners.b + 20, plan: P, z: 0.95, y: 690, fout: 0.5, text: (_s, q) => { q.x = 480; q.y = 1275; q.s = 112; }, extra: (s, F) => { s.tex('2\\cdot2\\cdot2\\cdot2=\\p{a}{16}', { x: 960, y: 540, s: 112, in: F(w('it has sixteen') - 0.3), tint: { a: ['var(--gold)', 0] } } as any); mark(1275, 890)(s, F); } })
}; void seg; void lerp; void pl; void mark;
