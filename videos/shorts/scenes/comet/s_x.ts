// nobody knows whether it is true
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_sums';
import { say } from '../v1/tall';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('every even number from') - 0.4, t1 = w('four is two') - 0.4, t2 = w('in 1742') - 0.4, t3 = w('we can draw it') - 0.4, t4 = w('computers have') - 0.4, f = words('sofar'), LAKE = (_t: number) => ({ w: 3900, px: 0.5, py: 0.742, x: 540, y: 1262 });/** where a sign stood in the film, from where it stands now */ const fx = (q: any, X: number, z: number) => (q.x - X) / z + 960, fy = (q: any, Y: number, z: number) => (q.y - Y) / z + 540; void fx; void fy; void say;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
/* the mark keeps the time of the short, whatever the film's clock does */ const mark = (y = 1290, x = 850) => (s: any, _F: any, now: any) => cornerMark({ layer: s.layer, on: (f: any) => s.on(() => f(now())) } as any, P.end - 2.7, 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(S.comet, { a: 0, b: t0, plan: pl([0, f('and now we go further') + 3.4], [t0, f('and now we go further') + 8]), z: 0.62, x: 540, y: 1090, fin: 0, bg: LAKE, text: () => false }),
	sentence0: film(S.comet, { a: t0, b: t1, plan: pl([t0, f('and now we go further') + 8], [t1 + 1, f('and now we go further') + 12]), z: 0.62, x: 540, y: 1090, bg: LAKE, text: () => false, extra: (s, _F, now, pen) => { say(s, now, pen, 'Every even number, from 4 on,', { x: 480, y: 320, s: 62, w: 1 }, w('every even number from')); say(s, now, pen, 'is the sum of two primes.', { x: 480, y: 402, s: 62, w: 1 }, w('is the sum of')); } }),
	sums: film(S.sums, { a: t1, b: t2, plan: P, z: 0.72, x: 545, y: 800, ts: 0.95, text: (src) => (/\?|dots|^\d+$/.test(src) ? false : undefined), extra: (s, _F, now, pen) => { const AT = -9; say(s, now, pen, 'Every even number, from 4 on,', { x: 480, y: 320, s: 62, w: 1 }, AT); say(s, now, pen, 'is the sum of two primes.', { x: 480, y: 402, s: 62, w: 1 }, AT); } }),
	letter: film(S.sentence, { a: t2, b: t3, plan: P, fit: true, z: 0.62, x: 500, y: 800, ts: 0.74, text: (src, q) => { if (/dots|^\d+,$/.test(src)) return false; if (/^Every|^is the/.test(src)) { q.s = 62; q.x = 480; } } }),
	comet: film(S.comet, { a: t3, b: t4, plan: P, z: 0.62, x: 540, y: 1090, bg: LAKE, ts: 0.9, text: (src) => (src.includes('ways?') ? false : undefined), extra: (s, _F, now, pen) => { const AT = -9; say(s, now, pen, 'Every even number, from 4 on,', { x: 480, y: 320, s: 62, w: 1 }, AT); say(s, now, pen, 'is the sum of two primes.', { x: 480, y: 402, s: 62, w: 1 }, AT); } }),
	tries: film(S.tries, { a: t4, b: P.end, plan: P, hold: 6, z: (t) => lerp(0.62, 0.95, seg(t, f("it's called a conjecture") - 1.2, f("it's called a conjecture") + 0.2)), x: 480, y: 760, ts: 0.6, fout: 0.5, text: (src, q) => (/^\d+$/.test(src) && fx(q, 480, 0.62) > 1000 ? false : undefined), extra: mark() })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
