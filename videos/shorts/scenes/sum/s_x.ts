// it is always 720
import { THREE, type Shot, words, lerp, seg } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { V, Panels, Wire } from '../v4/kit4';
import { polyhedron } from '../v4/poly';
import { shots as S } from './_count';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t1 = w('look at a corner') - 0.45, A = S.count.a;
export const shots: Record<string, Shot> = {
	hook: { a: 0, b: t1, make(s) {
		const L = [['cube', 1.12, -1.28, 1.35], ['tetra', 1.32, 1.28, 1.3], ['octa', 1.22, -1.28, -1.35], ['dodeca', 1.18, 1.28, -1.35]].map(([k, r, x, y], i) => { const p = polyhedron(k as string, r as number), g = new THREE.Group(); g.position.set(x as number, y as number, 0); s.add(g); g.add(new Panels(p.F, { op: 0.95, front: true }).put(p.P).m, new Wire(p.P.map((q) => q.clone().multiplyScalar(1.001)), p.E, { width: 1.5, halo: 10, tint: 'blue', bias: 0.01, order: 4 }).mesh); void i; return g; }); rise(s, 0, 0.3);
		s.on((t) => { s.orbit(0, 6, 24.9, [0, 0, 0], [-60, -190]); L.forEach((g, i) => g.rotation.set(0.35 + 0.1 * i, 0.5 + 0.9 * i + 0.42 * t, 0.05 * i)); }); void V; void lerp; void seg;
	} },
	count: film(S.count, { a: t1, b: P.end, plan: P, keys: [[t1, A - 7.6], [w('three right angles') - 0.1, A - 6.3], [w('so ninety') - 0.1, A - 2.2]], fin: 0.3, from: A - 8.6, z: 1, y: 770, ts: 1, fout: 0.5, text: (src, q) => { if (src.startsWith('360')) return false; if (/^\d+\^/.test(src)) q.s = (q.s ?? 50) * 1.25; }, extra: (s, F) => cornerMark(s, F(P.end - 2.6), 150, 780, 1395, 2) })
};
