// if with two fs
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S, PU } from './_iff';
import { say } from '../v1/tall';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('in the plane') - 0.35, t1 = w('so whenever you see') - 0.35, f = words('if');/** where a sign stood in the film, from where it stands now */ const fx = (q: any, X: number, z: number) => (q.x - X) / z + 960, fy = (q: any, Y: number, z: number) => (q.y - Y) / z + 540; void fx; void fy; void say;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
/* the mark keeps the time of the short, whatever the film's clock does */ const mark = (y = 1290, x = 850) => (s: any, _F: any, now: any) => cornerMark({ layer: s.layer, on: (f: any) => s.on(() => f(now())) } as any, P.end - 2.7, 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: { a: 0, b: t0, make(s) { let N = 0; const now = () => N, at = s.at.bind(s); s.at = (t: number) => { N = t; at(t); }; const pen = { tex: s.tex.bind(s), word: s.word.bind(s) } as any; s.on(() => s.orbit(0, 0, 14)); say(s, now, pen, '<span style="font-variant-ligatures:none;font-feature-settings:\'liga\' 0,\'clig\' 0,\'dlig\' 0">if&zwnj;<span style="color:#f3c46c">f</span></span>', { x: 480, y: 700, s: 480, w: 1, at: (i: any, t: number) => { i.k = 1 + 0.04 * Math.sin(1.3 * t); } }, -9); rise(s, 0, 0.3); } },
	both: film(S.both, { a: t0, b: P.end, plan: P, hold: 20, to: f("that isn't a typo") + 60, z: 0.58, x: 480, y: 600, fout: 0.5, text: (src, q) => { if (/^three/.test(src)) q.s = 50; else { q.y = 1000; } }, extra: (s, F, now) => { PU.f = (i) => { const t = now(), a = w('one goes there') - 0.15, b = w('and one comes back') - 0.05; return lerp(1, 0.22, i ? seg(t, a, a + 0.4) * (1 - seg(t, b, b + 0.4)) : seg(t, b, b + 0.4) * (1 - seg(t, b + 1.6, b + 2.2))); }; mark()(s, F, now); } })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
