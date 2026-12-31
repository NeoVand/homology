// the street is wet
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_street';
import { shots as M } from './_mice';
import { say } from '../v1/tall';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('watch out') - 0.4, f = words('end');/** where a sign stood in the film, from where it stands now */ const fx = (q: any, X: number, z: number) => (q.x - X) / z + 960, fy = (q: any, Y: number, z: number) => (q.y - Y) / z + 540; void fx; void fy; void say;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
/* the mark keeps the time of the short, whatever the film's clock does */ const mark = (y = 1290, x = 850) => (s: any, _F: any, now: any) => cornerMark({ layer: s.layer, on: (f: any) => s.on(() => f(now())) } as any, P.end - 2.7, 190, x, y, 2);
export const shots: Record<string, Shot> = {
	street: film(S.street, { a: 0, b: t0, plan: P, from: S.street.a + 0.85, hold: 6, z: (t) => lerp(1.2, 0.8, seg(t, f('so did it rain') + 0.4, f('our neighbor') + 0.8)), x: (t) => lerp(480, 285, seg(t, f('so did it rain') + 0.4, f('our neighbor') + 0.8)), y: 800, fin: 0, bg: { w: 2880, px: 0.2, py: 0.5, x: 540, y: 960 }, text: () => false }),
	mice: film(M.mice, { a: t0, b: P.end, plan: P, hold: 6, to: f("we've had one") - 0.05, z: 0.57, x: 540, y: 620, fout: 0.5, extra: (s, F, now, pen) => { mark()(s, F, now); say(s, now, pen, '\\text{rain}\\;\\Rightarrow\\;\\text{wet street}', { x: 480, y: 1110, s: 84, c: 'var(--gold)' }, t0 + 0.3); say(s, now, pen, '\\text{wet street}\\;\\nRightarrow\\;\\text{rain}', { x: 480, y: 1230, s: 84, c: '#f28db6' }, t0 + 1.2); } })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
