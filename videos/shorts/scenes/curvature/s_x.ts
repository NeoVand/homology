// squeeze the ball: the total stays
import { Stage, type Shot, type TexOpts, words, seg } from '../v1/eng';
import { film, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_ball';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), b = words('ball'), t1 = w('to see it start') - 0.45, t2 = w('squeeze the ball and') - 0.4, A = S.round.a;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
/** the one number, written once, and there to the end */
const TWO = '\\textcolor{#f3c46c}{720^\\circ}=2\\cdot360^\\circ', raw = (s: Stage, src: string, q: TexOpts) => Stage.prototype.tex.call(s, src, q);
export const shots: Record<string, Shot> = {
	hook: film(S.squeeze, { a: 0, b: t1, plan: pl([0, b('squeeze the ball') + 0.2], [t1, b('but add it all up') + 1.6]), z: 0.82, y: 740, fin: 0, text: () => false }),
	/* the solid with twelve corners turns once around while we count; then it gets finer */
	round: film(S.round, { a: t1, b: t2, plan: { ...P, parts: [...pl([t1, A + 0.45], [t1 + 1.6, A + 1.8], [w('now give the solid'), A + 2.4], [w('each of them is missing'), b('each of them is missing')], [w('until there') - 0.6, b("until there aren't") - 0.6]).parts, ...P.parts.slice(2)] }, z: 1, y: 740, ts: 1.12, fout: 0, text: () => false, extra: (s, _F, now) => {
		const u = w('now give the solid') + 0.6; s.hooks.unshift(() => { const x = Math.max(0, Math.min(1, (now() - t1) / (u - t1))); (globalThis as any).spin = 2 * Math.PI * (x * x * (3 - 2 * x)); });
		const f = (src: string, a: number, e: number, more?: number) => { const I = raw(s, src, { x: 480, y: 1250, s: 100 }); const L = [...I.el.querySelectorAll<HTMLElement>('.p-a')]; s.on(() => { const T = now(); I.o = seg(T, a, a + 0.5) * (1 - seg(T, e, e + 0.4)); if (more) L.forEach((x) => (x.style.opacity = String(seg(T, more, more + 0.5)))); }); };
		f('360^\\circ-5\\cdot60^\\circ\\p{a}{{}=\\textcolor{#f28db6}{60^\\circ}}', w('sixty degrees are') - 0.2, w('twelve times sixty') - 0.6, w('sixty degrees are') + 0.7); f('12\\cdot\\textcolor{#f28db6}{60^\\circ}\\p{a}{{}=\\textcolor{#f3c46c}{720^\\circ}}', w('twelve times sixty') - 0.1, w("that's two full turns") - 0.3, w('is seven hundred and')); f(TWO, w("that's two full turns") + 0.05, 1e9);
	} }),
	squeeze: film(S.squeeze, { a: t2, b: P.end, plan: P, to: S.squeeze.b + 3, z: (t) => 1 - 0.18 * seg(t, b('squeeze the ball') - 0.4, b('squeeze the ball') + 1.6), y: 740, ts: 1.12, fin: 0, fout: 0.5, text: () => false, extra: (s, F) => { raw(s, TWO, { x: 480, y: 1250, s: 100 }); cornerMark(s, F(P.end - 2.7), 150, 780, 1395, 2); } })
};
