// a corner is a place where something is missing
import { type Shot, words, seg, win, lerp } from '../v1/eng';
import { film, rise, clock, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { V, pebble, Panels, Wire } from '../v4/kit4';
import { polyhedron } from '../v4/poly';
import { shots as S } from './_gap';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t1 = w('four squares around') - 0.55, t2 = w('so a corner is a place') - 0.5, t3 = w("it's sharp", true) + 0.85, wf = words('gap');
/** the cube: its corner glows. The same picture opens and closes the short */
const cube = (a: number, b: number, end: boolean): Shot => ({ a, b, make(s) {
	const p = polyhedron('cube', 2.15), g = new Panels(p.F, { op: 0.95, front: true }).put(p.P), E = new Wire(p.P.map((x) => x.clone().multiplyScalar(1.001)), p.E, { width: 1.8, halo: 12, tint: 'blue', bias: 0.01, order: 4 }); s.add(g.m, E.mesh); const i0 = p.P.findIndex((q) => q.x > 0 && q.y > 0 && q.z > 0), O = pebble(p.P[i0].clone().multiplyScalar(1.015), 'gold', 0.12, 9); s.add(O); if (end) cornerMark(s, a + 0.1, 190, 730, 1270, 2); rise(s, end ? 0.5 : 0, end ? 0 : 0.45);
	s.on((t) => { const x = end ? t - b : t; s.cam.fov = 24; s.orbit(38 + 5 * x, 27, 25, [0, 0, 0], [-60, -190]); g.fade(1); E.at(t, 1.05); O.fade(1); O.scale.setScalar(1 + 0.16 * Math.sin(2.4 * x)); });
	void seg; void V;
} });
export const shots: Record<string, Shot> = {
	hook: cube(0, t1, false),
	fold: film(S.fold, { a: t1, b: t2, plan: P, z: (t) => lerp(0.84, 1.12, seg(t, wf('and keep an eye'), wf('it stands up') + 0.6)), y: (t) => lerp(730, 715, seg(t, wf('close the gap'), wf('it stands up'))), ts: 1.35, text: (src, q) => { if (src.includes('p{a}')) { q.x = 480; q.y = 1325; q.s = 104; } } }),
	sharp: film(S.sharp, { a: t2, b: t3, plan: P, z: 1.0, y: 685, ts: 1.4 }),
	end: cube(t3, P.end, true)
}; void win; void clock;
