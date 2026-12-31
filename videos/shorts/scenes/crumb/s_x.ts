// a cake without a piece
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as N } from '../v7s_cake/_knife';
import { shots as S } from '../v7s_cake/_cake';
import { say } from '../v1/tall';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('so what happens') - 0.4, h1 = w('there are six candles') - 0.4, h2 = w('that makes thirty') - 0.5, f = words('page');/** where a sign stood in the film, from where it stands now */ const fx = (q: any, X: number, z: number) => (q.x - X) / z + 960, fy = (q: any, Y: number, z: number) => (q.y - Y) / z + 540; void fx; void fy; void say;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
/* the mark keeps the time of the short, whatever the film's clock does */ const mark = (y = 1290, x = 850) => (s: any, _F: any, now: any) => cornerMark({ layer: s.layer, on: (f: any) => s.on(() => f(now())) } as any, P.end - 2.7, 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(N.thirty, { a: 0, b: h1, plan: pl([0, f('that was a piece of cake') - 0.45], [h1, f('that was a piece of cake') + 1.6]), hold: 5, z: 0.82, x: 480, y: 545, fin: 0, fout: 0.18, text: () => false }),
	six: film(S.cake, { a: h1, b: h2, plan: pl([h1, f('the points are candles') - 0.2], [h2 + 0.4, f('how many pieces there') + 0.6]), z: 0.82, x: 730, y: 560, fin: 0.18, fout: 0.18, text: () => false }),
	count: film(S.cake, { a: h2, b: t0, plan: pl([h2, f('and you haven\'t missed') - 0.6], [t0 + 1, f('and you haven\'t missed') + 2.6]), z: 0.82, x: 730, y: 560, fin: 0.18, fout: 0.18, ts: 1, text: (src, q) => (fx(q, 730, 0.82) > 1200 ? false : undefined), extra: (s, _F, now, pen) => { say(s, now, pen, '31', { x: 480, y: 1100, s: 150, c: 'var(--gold)' }, w('thirty one'), w('but the theorem') - 0.1); say(s, now, pen, '<i>if</i> no three lines', { x: 480, y: 1150, s: 78, w: 1 }, w('only if no three')); say(s, now, pen, 'meet in one point', { x: 480, y: 1250, s: 78, w: 1 }, w('only if no three') + 0.5); } }),
	thirty: film(N.thirty, { a: t0, b: P.end, plan: P, hold: 6, z: 0.82, x: 480, y: 545, fin: 0.18, ts: 1, fout: 0.5, text: (src, q) => { if (src === '31' || src === '30') { q.x = 250; q.y = 1105; q.s = 170; } if (src === 'pieces') { q.x = 250; q.y = 1220; } }, extra: mark() })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
