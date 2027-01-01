// dangerous coats
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_coats';
import { say } from '../v1/tall';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('of course not') - 0.3, t1 = w('both arrows') - 0.15, f = words('if'), band = (s: any, y = 1230) => { const d = document.createElement('div'); d.style.cssText = `visibility:visible;position:absolute;left:0;top:${y}px;width:1080px;height:${1920 - y}px;background:linear-gradient(rgba(6,9,20,0),rgba(6,9,20,.9) 24%,rgba(6,9,20,.96))`; s.layer.prepend(d); };/** where a sign stood in the film, from where it stands now */ const fx = (q: any, X: number, z: number) => (q.x - X) / z + 960, fy = (q: any, Y: number, z: number) => (q.y - Y) / z + 540; void fx; void fy; void say;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
/* the mark keeps the time of the short, whatever the film's clock does */ const mark = (y = 1290, x = 850) => (s: any, _F: any, now: any) => cornerMark({ layer: s.layer, on: (f: any) => s.on(() => f(now())) } as any, P.end - 2.7, 190, x, y, 2);
export const shots: Record<string, Shot> = {
	coats: film(S.coats, { a: 0, b: t0, plan: pl([0, f("and there's one more trap") + 1.0], [w("there's an old story"), f("there's an old story")], [t0, f('of course not') - 0.3]), z: 1.78, x: (t) => 540 + (960 - lerp(470, 640, seg(t, f("there's an old story") - 1, f('of course not')))) * 1.78, y: 960, fin: 0, text: (src, q) => { q.y = 1278; q.x = src === 'coats' ? 240 : 690; }, extra: (s, _F, now, pen) => { band(s, 1090); say(s, now, pen, '<svg width="130" height="40" style="display:block;visibility:visible"><path d="M4 20H118M98 5L120 20L98 35" fill="none" stroke="#f28db6" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" style="visibility:visible"/></svg>', { x: 437, y: 1288, s: 40, w: 1 }, w('there were far more') + 0.5); } }),
	rain: film(S.rain, { a: t0, b: t1, plan: P, z: 1.78, x: (t) => 540 + (960 - lerp(470, 1010, seg(t, f('the road gets slippery') - 1.6, f('the road gets slippery') - 0.4))) * 1.78, y: 960, extra: (s) => band(s, 1230) }),
	causes: film(S.causes, { a: t1, b: P.end, plan: P, z: 0.62, x: 495, y: 800, hold: 6, fout: 0.5, extra: mark() })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
