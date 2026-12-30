// two to the power of zero is one
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_ladder';
import { shots as L } from './_lights';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('here are three') - 0.4, t1 = w('now take the lights') - 0.4, f = words('ladder'), g = words('switch');
const go = (a: number, b: number) => (t: number) => lerp(a, b, seg(t, f('one half one') - 1.6, f('one half one') + 0.2));
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
/* the mark keeps the time of the short, whatever the film's clock does */ const mark = (y = 1290, x = 850) => (s: any, _F: any, now: any) => cornerMark({ layer: s.layer, on: (f: any) => s.on(() => f(now())) } as any, P.end - 2.7, 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(S.ladder, { a: 0, b: t0, plan: pl([0, f('and nobody says')], [t0, f('and nobody says') + 1.2]), z: go(0.95, 0.66), x: go(765, 480), y: 740, fin: 0, ts: 0.95 }),
	lights: film(L.switches, { a: t0, b: t1, plan: pl([t0, g('and with three') - 0.1], [t0 + 2.4, g('there are eight') + 1.0], [w('so there are two'), g('there are eight') + 1.3], [w('to set them'), g('there are eight') + 2.4], [t1 + 9, g('there are eight') + 2.6]), z: 0.62, y: 720, ts: 1, text: (src, q) => { if (!src.includes('p{d}')) return false; q.x = 480; q.y = 1130; q.in = g('there are eight') + 1.4; } }),
	ladder: film(S.ladder, { a: t1, b: P.end, plan: P, z: go(0.95, 0.66), x: go(765, 480), y: 740, ts: 0.95, fout: 0.5, extra: mark() })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
