// a corner is a place where something is missing, and together it is always 720
import { THREE, type Shot, words, lerp, seg } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { V, Panels, Wire } from '../v4/kit4';
import { polyhedron } from '../v4/poly';
import { shots as S } from './_count';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t1 = w('four squares around') - 0.4, t2 = w('a cube has eight') - 0.5, e4 = w('four times a hundred'), t12 = w('now twelve pentagons'), wf = words('gap'), wc = words('count');
export const shots: Record<string, Shot> = {
	hook: { a: 0, b: t1, make(s) {
		const L = [['cube', 1.12, -1.28, 1.35], ['tetra', 1.32, 1.28, 1.3], ['octa', 1.22, -1.28, -1.35], ['dodeca', 1.18, 1.28, -1.35]].map(([k, r, x, y], i) => { const p = polyhedron(k as string, r as number), g = new THREE.Group(); g.position.set(x as number, y as number, 0); s.add(g); g.add(new Panels(p.F, { op: 0.95, front: true }).put(p.P).m, new Wire(p.P.map((q) => q.clone().multiplyScalar(1.001)), p.E, { width: 1.5, halo: 10, tint: 'blue', bias: 0.01, order: 4 }).mesh); void i; return g; }); rise(s, 0, 0.3);
		s.on((t) => { s.orbit(0, 6, 24.9, [0, 0, 0], [-60, -190]); L.forEach((g, i) => g.rotation.set(0.35 + 0.1 * i, 0.5 + 0.9 * i + 0.42 * t, 0.05 * i)); }); void V; void lerp; void seg;
	} },
	fold: film(S.fold, { a: t1, b: t2, plan: P, z: (t) => lerp(0.84, 1.12, seg(t, wf('and keep an eye'), wf('it stands up') + 0.6)), y: (t) => lerp(730, 715, seg(t, wf('close the gap'), wf('it stands up'))), ts: 1.35, text: (src, q) => { if (src.includes('p{a}')) { q.x = 480; q.y = 1325; q.s = 104; } } }),
	count: film(S.count, { a: t2, b: P.end, plan: P, keys: [[t2, S.count.a + 0.15], [t12 - 0.85, wc('four times a hundred and eighty', true) + 3.4], [t12 - 0.35, wc('now twelve pentagons') - 0.35]], z: 1, y: 770, ts: 1, fout: 0.5, text: (src, q) => { if (src.startsWith('360')) return false; if (/^\d+\^/.test(src)) q.s = (q.s ?? 50) * 1.25; }, extra: (s, F) => cornerMark(s, F(P.end - 2.6), 150, 780, 1395, 2) })
}; void e4;
