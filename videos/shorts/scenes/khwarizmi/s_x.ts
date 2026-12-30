// he solved equations with tiles
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_book';
import { block, V } from '../v2/parts';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('in the early ninth') - 0.4, t1 = w("we're looking for") - 0.4, t2 = w('he solved it with') - 0.4, t3 = w("that's where he") - 0.4;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
const mark = (y = 1290, x = 850) => (s: any, F: any) => cornerMark(s, F(P.end - 2.7), 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(S.khwarizmi, { a: 0, b: t0, plan: pl([0, 560.5], [t0, 565.2]), z: 1, y: 760, fin: 0, ts: 1, text: (src) => (src.includes('<i>') || src === 'algebra' ? false : undefined) }),
	man: film(S.khwarizmi, { a: t0, b: t1, plan: P, z: 1, y: 760, ts: 1 }),
	/* the riddle, as things: a square, ten strips of its side, and thirty-nine tiles */
	riddle: { a: t1, b: t2, make(s) {
		const sq = w('its square and'), tn = w('and ten times'), mk = w('make thirty nine'), U = 0.42, x = 3 * U, Q = block(x, x, 0.2, { tint: 'violet' }), S10 = Array.from({ length: 10 }, () => block(U * 0.86, x, 0.2, { tint: 'teal' })); s.add(Q); S10.forEach((b) => s.add(b)); Q.position.set(0, 2.0, 0); S10.forEach((b, i) => b.position.set((i - 4.5) * U, 0.05, 0)); rise(s, 0.3, 0.3); void V;
		s.tex('\\p{a}{\\chn{x\\cdot x}}\\p{b}{{}+\\bdy{10\\cdot x}}\\p{c}{{}=\\cyc{39}}', { x: 480, y: 1130, s: 98, in: sq - 0.1, parts: { a: sq, b: tn, c: mk } }); const q = s.tex('x', { x: 480, y: 610, s: 110, in: t1 + 0.4, out: sq - 0.3 }); void q;
		s.on((t) => { s.orbit(-8 + 0.9 * (t - t1), 6, 25, [0, 0.4, 0], [-60, -170]); Q.fade(seg(t, sq - 0.1, sq + 0.7), true); S10.forEach((b, i) => b.fade(seg(t, tn + 0.08 * i, tn + 0.5 + 0.08 * i), true)); }); } },
	strips: film(S.strips, { a: t2, b: t3, plan: P, z: 0.9, y: 720, ts: 0.9, text: (src, q) => { if (/=/.test(src)) { q.x = 480; q.y = 1235; if (src.includes('25')) q.s = 66; } } }),
	second: film(S.second, { a: t3, b: P.end, plan: P, z: 0.54, x: 505, y: 640, ts: 0.95, fout: 0.5, text: (src, q) => { if (src.includes('(-13)^2')) return false; if (src.includes('64')) { q.x = 480; q.y = 330; q.s = 74; } }, extra: (s, F) => { s.tex('x=3', { x: 960 - 225 / 0.54, y: 540 + 480 / 0.54, s: 100, in: F(t3) } as any); s.tex('x=-13', { x: 960 + 165 / 0.54, y: 540 + 480 / 0.54, s: 100, c: 'var(--violet)', in: F(w('x is minus thirteen')) } as any); mark()(s, F); } })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
