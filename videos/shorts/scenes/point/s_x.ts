// a portrait is one point
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_photo';
import { shots as C } from './_cloud';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('take the smallest') - 0.4, t1 = w('with three tiles') - 0.4, t2 = w('twenty eight tiles') - 0.4, t3 = w('and between two') - 0.4, f = words('picture'), g = words('cloud');
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
/* the mark keeps the time of the short, whatever the film's clock does */ const mark = (y = 1290, x = 850) => (s: any, _F: any, now: any) => cornerMark({ layer: s.layer, on: (f: any) => s.on(() => f(now())) } as any, P.end - 2.7, 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(S.tiles, { a: 0, b: t0, plan: pl([0, f('the whole portrait is') - 0.5], [t0, f('the whole portrait is') + 2.9]), z: 0.86, y: 740, fin: 0, text: () => false }),
	two: film(S.two, { a: t0, b: t1, plan: P, z: 0.9, y: 760, ts: 1 }),
	three: film(S.three, { a: t1, b: t2, plan: P, z: 0.9, y: 760, ts: 1 }),
	tiles: film(S.tiles, { a: t2, b: t3, plan: P, z: 0.86, y: 740, ts: 1, text: (src, q) => { if (src.startsWith('(')) { q.x = 480; q.y = 1190; if (src.includes('under')) q.s = 38; } } }),
	compare: film(C.compare, { a: t3, b: P.end, plan: pl([t3, g('how far apart') - 0.4], [w('so a computer'), g('tile by tile') - 0.9], [w('so a computer') + 3.4, g('the more the tiles') - 0.3], [P.end + 9, g('the more the tiles') - 0.29]), z: 0.9, y: 760, ts: 1, fout: 0.5, extra: mark() })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
