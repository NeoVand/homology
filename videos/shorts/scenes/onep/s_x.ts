// 360 pages to one plus one
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_books';
import { say } from '../v1/tall';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('alfred whitehead') - 0.4, f = words('gaps'), band = (s: any) => { const d = document.createElement('div'); d.style.cssText = 'visibility:visible;position:absolute;left:0;top:1230px;width:1080px;height:690px;background:linear-gradient(rgba(6,9,20,0),rgba(6,9,20,.9) 24%,rgba(6,9,20,.96))'; s.layer.prepend(d); };/** where a sign stood in the film, from where it stands now */ const fx = (q: any, X: number, z: number) => (q.x - X) / z + 960, fy = (q: any, Y: number, z: number) => (q.y - Y) / z + 540; void fx; void fy; void say;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
/* the mark keeps the time of the short, whatever the film's clock does */ const mark = (y = 1290, x = 850) => (s: any, _F: any, now: any) => cornerMark({ layer: s.layer, on: (f: any) => s.on(() => f(now())) } as any, P.end - 2.7, 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(S.principia, { a: 0, b: t0, plan: pl([0, f('and it looks like this')], [t0, f('and it looks like this') + 5]), z: 0.8, y: 740, fin: 0, extra: band }),
	books: film(S.principia, { a: t0, b: P.end, plan: P, fit: true, hold: 8, z: 0.8, y: 740, ts: 1, fout: 0.5, extra: (s, F, now) => { band(s); mark()(s, F, now); } })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
