// a circle becomes a square
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_morph';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w("here's a circle") - 0.4, t1 = w("one dimension up") - 0.4, f = words("morph");
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
/* the mark keeps the time of the short, whatever the film's clock does */ const mark = (y = 1290, x = 850) => (s: any, _F: any, now: any) => cornerMark({ layer: s.layer, on: (f: any) => s.on(() => f(now())) } as any, P.end - 2.7, 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(S.flat, { a: 0, b: t0, plan: pl([0, f('each point walks') + 1], [t0, f('and on the way') + 0.6]), z: 0.92, y: 740, fin: 0, text: () => false }),
	flat: film(S.flat, { a: t0, b: t1, plan: P, z: 0.92, y: 740, ts: 1, text: (src, q) => { if (src.includes('(1-t)')) { q.x = 480; q.y = 1080; } } }),
	solid: film(S.solid, { a: t1, b: P.end, plan: P, z: 0.92, y: 740, ts: 1, fout: 0.5, text: (src, q) => { if (src.includes('(1-t)')) { q.x = 480; q.y = 1085; } }, extra: mark() })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
