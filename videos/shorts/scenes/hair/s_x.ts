// nobody told it what hair is
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from '../v4s_point/_photo';
import { shots as C } from './_cloud';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('for every tile') - 0.4, t1 = w('seventy two people') - 0.4, t2 = w('but nobody can') - 0.4, t3 = w('so we turn') - 0.4, t4 = w('and in all') - 0.4, g = words('cloud');
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
/* the mark keeps the time of the short, whatever the film's clock does */ const mark = (y = 1290, x = 850) => (s: any, _F: any, now: any) => cornerMark({ layer: s.layer, on: (f: any) => s.on(() => f(now())) } as any, P.end - 2.7, 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(C.map, { a: 0, b: t0, plan: pl([0, g('there now look') - 0.2], [t0, g('there now look') + 6.4]), z: 0.58, x: 510, y: 760, fin: 0, text: () => false }),
	tiles: film(S.tiles, { a: t0, b: t1, plan: P, z: 0.86, y: 740, ts: 1, text: (src, q) => { if (src.startsWith('(')) { q.x = 480; q.y = 1190; if (src.includes('under')) q.s = 38; } } }),
	compare: film(C.compare, { a: t1, b: t2, plan: P, keys: [[t1, g('now do that with') + 1.2]], z: 0.9, y: 760, ts: 1 }),
	shadow: film(C.shadow, { a: t2, b: t3, plan: P, z: 0.8, y: 760, ts: 1 }),
	map: film(C.map, { a: t3, b: t4, plan: P, z: 0.58, x: 510, y: 760, ts: 1 }),
	near: film(C.near, { a: t4, b: P.end, plan: P, to: C.near.b + 8, z: 0.9, y: 740, ts: 1, fout: 0.5, extra: mark() })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
