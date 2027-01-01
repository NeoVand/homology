// take one stone away
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_house';
import { say } from '../v1/tall';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w("and it's really like") - 0.35, t1 = w('so if somebody tells') - 0.35, f = words('house');/** where a sign stood in the film, from where it stands now */ const fx = (q: any, X: number, z: number) => (q.x - X) / z + 960, fy = (q: any, Y: number, z: number) => (q.y - Y) / z + 540; void fx; void fy; void say;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
/* the mark keeps the time of the short, whatever the film's clock does */ const mark = (y = 1290, x = 850) => (s: any, _F: any, now: any) => cornerMark({ layer: s.layer, on: (f: any) => s.on(() => f(now())) } as any, P.end - 2.7, 190, x, y, 2);
export const shots: Record<string, Shot> = {
	house: film(S.house, { a: 0, b: t0, plan: pl([0, f('with all its lights') + 0.6], [w('and now we take'), f('and now we take')], [t0, f("a definition doesn't need") - 0.1]), z: 0.95, x: 650, y: 740, fin: 0, text: (src, q) => { if (src === 'definition') { q.y = 1240; q.s = 72; } }, extra: (s, _F, now, pen) => { say(s, now, pen, '\\textcolor{#f3c46c}{\\alpha}+\\textcolor{#f28db6}{\\beta}+\\textcolor{#5fd6cf}{\\gamma}=180^\\circ', { x: 480, y: 1285, s: 84 }, w('the theorem says'), w('and now we take') + 0.4); } }),
	octant: film(S.octant, { a: t0, b: t1, plan: P, z: 0.98, x: 510, y: 740 }),
	where: film(S.where, { a: t1, b: P.end, plan: P, z: 0.62, x: 480, y: 695, hold: 6, fout: 0.5, text: (src, q) => { if (src === 'Where?') q.y = 1255; }, extra: mark(1290, 860) })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
