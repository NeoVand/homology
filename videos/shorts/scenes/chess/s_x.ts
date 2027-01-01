// is it true that a bishop moves diagonally?
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_board';
import { say } from '../v1/tall';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('mathematics has rules') - 0.3, f = words('choose');/** where a sign stood in the film, from where it stands now */ const fx = (q: any, X: number, z: number) => (q.x - X) / z + 960, fy = (q: any, Y: number, z: number) => (q.y - Y) / z + 540; void fx; void fy; void say;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
/* the mark keeps the time of the short, whatever the film's clock does */ const mark = (y = 1290, x = 850) => (s: any, _F: any, now: any) => cornerMark({ layer: s.layer, on: (f: any) => s.on(() => f(now())) } as any, P.end - 2.7, 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(S.board, { a: 0, b: w('nobody asks whether') - 0.3, plan: pl([0, f('that a bishop moves') + 0.1], [w('nobody asks whether'), f('that a bishop moves') + 2.3]), z: 0.64, x: 540, y: 790, fin: 0 }),
	board: film(S.board, { a: w('nobody asks whether') - 0.3, b: P.end, plan: P, z: 0.64, x: 540, y: 790, hold: 6, fin: 0.18, fout: 0.5, extra: (s, F, now, pen) => { mark()(s, F, now); say(s, now, pen, 'axioms', { x: 480, y: 330, s: 130, w: 1, c: '#f3c46c' }, w('called axioms') + 0.2, w('but wait') + 0.2); } })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
