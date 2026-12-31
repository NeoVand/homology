// the plus sign is a tired word
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_desk';
import { shots as L } from '../v7/s_06';
import { say } from '../v1/tall';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('in latin') - 0.4, t1 = w('in 1489') - 0.5, t2 = w('the next one') - 0.4, t3 = w("that's the first") - 0.4, f = words('words'), t5 = w('until only a cross') + 0.6, t6 = w('he draws two parallel') + 0.5;
/* the sentence that gets shorter: ten and twenty-nine is equal to thirty-nine */ const row = (s: any, now: any, pen: any, y = 1190) => { const c = '#f6e7c6', g = 'var(--gold)'; const X = (t: number) => { const a = seg(t, t5, t5 + 0.8), b = seg(t, t6, t6 + 0.8), W3 = [74, lerp(112, 60, a), 78, lerp(330, 66, b), 78], G = 34, tot = W3.reduce((p, q) => p + q, 0) + 4 * G; let x = 480 - tot / 2; return W3.map((v) => { const m = x + v / 2; x += v + G; return m; }); }; const put = (src: string, i: number, wd: boolean, a: number, b?: number, col = c) => say(s, now, pen, src, { x: 0, y, s: wd ? 78 : 84, c: col, w: wd ? 1 : 0, at: (it: any, t: number) => { it.q.x = X(t)[i]; } }, a, b); put('10', 0, false, -9); put('and', 1, true, -9, t5); put('+', 1, false, t5 + 0.35, undefined, g); put('29', 2, false, -9); put('is equal to', 3, true, -9, t6); put('=', 3, false, t6 + 0.35, undefined, 'var(--teal)'); put('39', 4, false, -9); };/** where a sign stood in the film, from where it stands now */ const fx = (q: any, X: number, z: number) => (q.x - X) / z + 960, fy = (q: any, Y: number, z: number) => (q.y - Y) / z + 540; void fx; void fy; void say;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
/* the mark keeps the time of the short, whatever the film's clock does */ const mark = (y = 1290, x = 850) => (s: any, _F: any, now: any) => cornerMark({ layer: s.layer, on: (f: any) => s.on(() => f(now())) } as any, P.end - 2.7, 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(S.et, { a: 0, b: t0, plan: pl([0, f("in latin that's") + 1.2], [t0, f('in 1489') - 0.9]), z: 0.8, x: 540, y: 700, fin: 0, extra: (s, _F, now, pen) => row(s, now, pen) }),
	et: film(S.et, { a: t0, b: t1, plan: P, z: 0.8, x: 540, y: 700, extra: (s, _F, now, pen) => row(s, now, pen) }),
	merchants: film(S.merchants, { a: t1, b: t2, plan: P, fit: true, z: 0.57, x: 520, y: 680, extra: (s, _F, now, pen) => row(s, now, pen) }),
	parallels: film(S.parallels, { a: t2, b: t3, plan: P, fit: true, z: (t) => lerp(0.55, 0.78, seg(t, f('so in 1557') - 0.2, f('so in 1557') + 1.3)), x: 530, y: 680, extra: (s, _F, now, pen) => row(s, now, pen) }),
	words: { a: t3, b: P.end, make(s) { s.on(() => s.orbit(0, 0, 14)); const now = () => NOW; let NOW = 0; const at = s.at.bind(s); s.at = (t: number) => { NOW = t; at(t); }; const pen = { tex: s.tex.bind(s), word: s.word.bind(s) } as any; row(s, now, pen, 640); say(s, now, pen, 'ten and twenty-nine', { x: 480, y: 860, s: 74, it: true, w: 1, c: '#c9d6f2' }, w("it's a sentence") - 0.1); say(s, now, pen, 'is equal to thirty-nine', { x: 480, y: 960, s: 74, it: true, w: 1, c: '#c9d6f2' }, w("it's a sentence") + 0.3); mark()(s, null, now); rise(s, 0.3, 0.5); } }
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
