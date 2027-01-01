// what do you know for certain?
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_rail';
import { say } from '../v1/tall';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('an astronomer a') - 0.35, t1 = w('how interesting') - 0.25, t2 = w('and the mathematician') - 0.25, t3 = w('in scotland there exists') - 0.25, f = words('end'), band = (s: any, y = 1230) => { const d = document.createElement('div'); d.style.cssText = `visibility:visible;position:absolute;left:0;top:${y}px;width:1080px;height:${1920 - y}px;background:linear-gradient(rgba(6,9,20,0),rgba(6,9,20,.9) 24%,rgba(6,9,20,.96))`; s.layer.prepend(d); };/** where a sign stood in the film, from where it stands now */ const fx = (q: any, X: number, z: number) => (q.x - X) / z + 960, fy = (q: any, Y: number, z: number) => (q.y - Y) / z + 540; void fx; void fy; void say;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
/* the mark keeps the time of the short, whatever the film's clock does */ const mark = (y = 1290, x = 850) => (s: any, _F: any, now: any) => cornerMark({ layer: s.layer, on: (f: any) => s.on(() => f(now())) } as any, P.end - 2.7, 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(S.middle, { a: 0, b: t0, plan: pl([0, f('at least one llama') + 0.5], [t0, f('of it is black') + 0.1]), z: 1.25, x: 520, y: 760, fin: 0, text: () => false }),
	cabin: film(S.cabin, { a: t0, b: t1, plan: P, z: 1.35, x: (t) => { const c = lerp(lerp(590, 1390, seg(t, f('an astronomer a') + 0.4, f('and a mathematician') + 0.2)), 960, seg(t, f('and a mathematician') + 0.5, f('they see a black') + 0.4)); return 540 + (960 - c) * 1.35; }, y: 750, extra: (s) => band(s, 1310) }),
	claims: film(S.claims, { a: t1, b: t2, plan: P, z: 0.72, x: 520, y: 800, text: () => false, extra: (s, _F, now, pen) => { const a = w('in scotland llamas'), b = w('no no says'), c = w('some llamas'); say(s, now, pen, 'all', { x: 480, y: 330, s: 150, w: 1, c: '#f3c46c' }, a, b); say(s, now, pen, 'some', { x: 480, y: 330, s: 150, w: 1, c: '#5fd6cf' }, c); } }),
	ceiling: film(S.ceiling, { a: t2, b: t3, plan: P, z: 1.25, x: 560, y: 760, extra: (s) => band(s, 1310) }),
	middle: film(S.middle, { a: t3, b: P.end, plan: P, z: 1.05, x: 520, y: 800, fout: 0.5, text: () => false, extra: (s, F, now, pen) => { ['field', 'llama', 'side'].forEach((x, i) => say(s, now, pen, 'at least one <span style="color:#b0a2ff">' + x + '</span>', { x: 480, y: 280 + 92 * i, s: 82, w: 1 }, w('at least one ' + x), w('they were right') - 0.9)); mark()(s, F, now); } })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
