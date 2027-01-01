// two towns
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_key';
import { say } from '../v1/tall';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('for every lock there') - 0.35, t1 = w('and what has changed') - 0.35, t2 = w("that's so important") - 0.35, f = words('every'), PX = (c: number) => 540 + (960 - c) * 0.95, SS = (src: string, q: any) => { q.x = 480; q.y = src.includes('For every') ? 285 : 435; };/** where a sign stood in the film, from where it stands now */ const fx = (q: any, X: number, z: number) => (q.x - X) / z + 960, fy = (q: any, Y: number, z: number) => (q.y - Y) / z + 540; void fx; void fy; void say;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
/* the mark keeps the time of the short, whatever the film's clock does */ const mark = (y = 1290, x = 850) => (s: any, _F: any, now: any) => cornerMark({ layer: s.layer, on: (f: any) => s.on(() => f(now())) } as any, P.end - 2.7, 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(S.town, { a: 0, b: t0, plan: pl([0, S.town.a + 1.25], [t0, f('for every lock there') - 0.15]), z: 0.95, x: (t) => PX(lerp(1280, 600, seg(t, S.town.a + 1.0, f('for every lock there')))), y: 950, fin: 0, text: () => false, extra: (s, _F, now, pen) => { say(s, now, pen, '<div style="text-align:center">For every lock<br>there exists a key that opens it.</div>', { x: 480, y: 285, s: 62, w: 1, c: '#f3c46c' }, 0.4); say(s, now, pen, '<div style="text-align:center">There exists a key<br>that opens every lock.</div>', { x: 480, y: 435, s: 62, w: 1, c: '#b0a2ff' }, 1.1); } }),
	town: film(S.town, { a: t0, b: t1, plan: P, z: 0.95, x: (t) => PX(lerp(600, 1350, seg(t, f('there exists a key that opens every') - 0.6, f('there exists a key that opens every') + 3.4))), y: 950, text: SS }),
	order: film(S.order, { a: t1, b: t2, plan: P, z: 0.6, x: 500, y: 640, text: (_s, q) => { q.y = 940; q.s = 62; } }),
	symbols: film(S.symbols, { a: t2, b: P.end, plan: P, z: 0.8, x: 480, y: 480, hold: 6, fout: 0.5, text: (src, q) => { if (src.includes('1858')) q.y += 12; }, extra: mark() })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
