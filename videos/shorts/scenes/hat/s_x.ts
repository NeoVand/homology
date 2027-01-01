// a hat and a saddle
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_paper';
import { say } from '../v1/tall';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('take a round sheet') - 0.35, t1 = w("here's a line and") - 0.35, t2 = w('on a flat sheet') - 0.35, f = words('worlds');/** where a sign stood in the film, from where it stands now */ const fx = (q: any, X: number, z: number) => (q.x - X) / z + 960, fy = (q: any, Y: number, z: number) => (q.y - Y) / z + 540; void fx; void fy; void say;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
/* the mark keeps the time of the short, whatever the film's clock does */ const mark = (y = 1290, x = 850) => (s: any, _F: any, now: any) => cornerMark({ layer: s.layer, on: (f: any) => s.on(() => f(now())) } as any, P.end - 2.7, 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(S.paper, { a: 0, b: t0, plan: pl([0, f("in bolyai's world it's") + 1.3], [t0, f('and now his sentence') - 0.8]), z: 0.96, x: 550, y: 740, fin: 0 }),
	paper: film(S.paper, { a: t0, b: t1, plan: P, z: (t) => lerp(lerp(1.08, 0.82, seg(t, f('and cut a slice') + 0.4, f("now there's a gap") + 0.9)), 0.66, seg(t, f('and now the other way') - 0.3, f('and now the other way') + 1.3)), x: (t) => lerp(540, 640, seg(t, f('and cut a slice') + 0.4, f("now there's a gap") + 0.9) * (1 - seg(t, f('and now the other way') - 0.3, f('and now the other way') + 1.3))), y: 740 }),
	apart: film(S.apart, { a: t1, b: t2, plan: P, z: 1.02, x: 540, y: 740 }),
	three: film(S.three3, { a: t2, b: P.end, plan: pl([t2, f('so one line or many') - 0.2], [w('so by counting'), f('a flat sheet a saddle') - 0.3], [P.end - 1.6, f('a flat sheet a saddle') + 2.9], [P.end, f('a flat sheet a saddle') + 3.3]), z: 0.56, x: 540, y: 740, fout: 0.5, text: (src, q) => { q.y = /one|many|none/.test(src) ? 1010 : 1085; q.x = /one$|^flat/.test(src) && src !== 'none' ? 178 : /many|saddle/.test(src) ? 540 : 902; q.s = /one|many|none/.test(src) ? 84 : 52; }, extra: mark() })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
