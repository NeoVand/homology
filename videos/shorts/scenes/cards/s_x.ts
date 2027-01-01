// four cards and one promise
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_cards';
import { say } from '../v1/tall';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('it begins with') - 0.35, f = words('if');/** where a sign stood in the film, from where it stands now */ const fx = (q: any, X: number, z: number) => (q.x - X) / z + 960, fy = (q: any, Y: number, z: number) => (q.y - Y) / z + 540; void fx; void fy; void say;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
/* the mark keeps the time of the short, whatever the film's clock does */ const mark = (y = 1290, x = 850) => (s: any, _F: any, now: any) => cornerMark({ layer: s.layer, on: (f: any) => s.on(() => f(now())) } as any, P.end - 2.7, 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(S.cards, { a: 0, b: t0, plan: pl([0, f('and the street on the') + 1.2], [1.6, f('which cards do you') + 0.5], [t0, f('which cards do you') + 2.2]), z: 1, x: 480, y: 770, fin: 0, text: () => false }),
	cards: film(S.cards, { a: t0, b: P.end, plan: P, z: 1, x: 480, y: 770, hold: 6, fout: 0.5, extra: mark(1300) })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
