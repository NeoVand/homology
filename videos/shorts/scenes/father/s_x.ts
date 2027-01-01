// he begged him to stop
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as G } from './_ground';
import { shots as S } from './_son';
import { say } from '../v1/tall';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('for two thousand') - 0.35, t1 = w('farkas bolyai') - 0.35, t2 = w('he wrote him a') - 0.35, t3 = w('he took the opposite') - 0.35, t4 = w('so he walked') - 0.3, t5 = w('every one of these') - 0.3, t6 = w('in 1823') - 0.35, g = words('ground'), f = words('son');/** where a sign stood in the film, from where it stands now */ const fx = (q: any, X: number, z: number) => (q.x - X) / z + 960, fy = (q: any, Y: number, z: number) => (q.y - Y) / z + 540; void fx; void fy; void say;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
/* the mark keeps the time of the short, whatever the film's clock does */ const mark = (y = 1290, x = 850) => (s: any, _F: any, now: any) => cornerMark({ layer: s.layer, on: (f: any) => s.on(() => f(now())) } as any, P.end - 2.7, 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(G.letter, { a: 0, b: t0, plan: pl([0, g('leave the science') - 0.6], [t0, g('leave the science') + 2.1]), z: 0.9, x: 540, y: 740, fin: 0 }),
	stone: film(G.simpler, { a: t0, b: t1, plan: pl([t0, g('through a point beside') - 2.4], [w("through a point beside a line there's exactly"), g('through a point beside')], [t1, g('through a point beside') + t1 - w("through a point beside a line there's exactly")]), hold: 3, z: 1, x: 190, y: 770 }),
	farkas: film(G.khayyam, { a: t1, b: t2, plan: P, z: 1, x: 480, y: 770 }),
	letter: film(G.letter, { a: t2, b: t3, plan: P, hold: 1, z: (t) => lerp(0.9, 1, seg(t, g('and the son did') - 0.5, g('and the son did') + 0.3)), x: (t) => lerp(540, 480, seg(t, g('and the son did') - 0.5, g('and the son did') + 0.3)), y: 740 }),
	another: film(S.another, { a: t3, b: t4, plan: pl([t3, f('and then he crossed out') + 0.3], [w("through a point beside a line there's more"), f('through a point beside')], [t4, f('through a point beside') + t4 - w("through a point beside a line there's more")]), z: 1, x: 480, y: 770 }),
	drawn: film(S.drawn, { a: t4, b: t5, plan: pl([t4, f('and he drew one') - 0.1], [w('conclusion after the'), f('conclusion after the')], [w('the angles of a triangle always'), f('the angles of a triangle always')], [t5, f('the angles of a triangle always') + t5 - w('the angles of a triangle always')]), z: 1.15, x: 480, y: 700 }),
	road: film(S.journey, { a: t5, b: t6, plan: P, z: 1.3, x: 540, y: 800, text: () => false }),
	world: film(S.journey, { a: t6, b: P.end, plan: P, z: 1, x: 500, y: 770, hold: 6, to: f('and far away in russia') - 0.8, fout: 0.5, extra: mark() })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
