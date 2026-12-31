// no room for the proof
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_margin';
import { shots as M } from './_mansion';
import { say } from '../v1/tall';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('the one who') - 0.4, t1 = w('when he was through') - 0.4;/** where a sign stood in the film, from where it stands now */ const fx = (q: any, X: number, z: number) => (q.x - X) / z + 960, fy = (q: any, Y: number, z: number) => (q.y - Y) / z + 540; void fx; void fy; void say;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
/* the mark keeps the time of the short, whatever the film's clock does */ const mark = (y = 1290, x = 850) => (s: any, _F: any, now: any) => cornerMark({ layer: s.layer, on: (f: any) => s.on(() => f(now())) } as any, P.end - 2.7, 190, x, y, 2);
export const shots: Record<string, Shot> = {
	margin: film(S.margin, { a: 0, b: t0, plan: P, from: 1363.3, fit: true, z: 0.62, x: 540, y: 740, ts: 0.68, fin: 0, text: (src, q) => { if (src.includes('qquad')) { q.s! *= 0.8; q.x -= 40; } } }),
	mansion: film(M.mansion, { a: t0, b: t1, plan: P, z: 1.2, x: 540, y: 760, ts: 1 }),
	pages: film(S.pages, { a: t1, b: P.end, plan: P, hold: 6, z: 0.7, y: 740, fout: 0.5, extra: mark() })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
