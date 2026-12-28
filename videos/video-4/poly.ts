// the solids: corners, edges, and faces that turn outwards
import { THREE } from '../v1/eng';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), g = (1 + Math.sqrt(5)) / 2;
/** the faces of a convex solid: every plane through three corners that has all the others on one side */
function hull(P: THREE.Vector3[]) { const F: number[][] = [], seen = new Set<string>(); for (let a = 0; a < P.length; a++) for (let b = a + 1; b < P.length; b++) for (let c = b + 1; c < P.length; c++) { const n = P[b].clone().sub(P[a]).cross(P[c].clone().sub(P[a])); if (n.length() < 1e-6) continue; n.normalize(); const d = n.dot(P[a]); if (d < 0) n.negate(); const D = Math.abs(d); if (P.some((p) => p.dot(n) > D + 1e-6)) continue; const L = P.map((_, i) => i).filter((i) => Math.abs(P[i].dot(n) - D) < 1e-6), k = L.join(); if (seen.has(k)) continue; seen.add(k); const m = L.reduce((q, i) => q.add(P[i]), V()).multiplyScalar(1 / L.length), x = P[L[0]].clone().sub(m).normalize(), y = n.clone().cross(x); F.push(L.sort((i, j) => { const f = (i: number) => { const q = P[i].clone().sub(m); return Math.atan2(q.dot(y), q.dot(x)); }; return f(i) - f(j); })); } return F; }
export type Solid = { P: THREE.Vector3[]; E: [number, number][]; F: number[][] };
export const edges = (F: number[][]) => { const E = new Map<string, [number, number]>(); for (const f of F) f.forEach((a, i) => { const b = f[(i + 1) % f.length], q: [number, number] = a < b ? [a, b] : [b, a]; E.set(q.join(), q); }); return [...E.values()]; };
const S = [-1, 1];
const raw: Record<string, () => THREE.Vector3[]> = {
	tetra: () => [V(1, 1, 1), V(1, -1, -1), V(-1, 1, -1), V(-1, -1, 1)],
	cube: () => S.flatMap((x) => S.flatMap((y) => S.map((z) => V(x, y, z)))),
	octa: () => S.flatMap((x) => [V(x), V(0, x), V(0, 0, x)]),
	icosa: () => S.flatMap((a) => S.flatMap((b) => [V(0, a, b * g), V(a, b * g, 0), V(b * g, 0, a)])),
	dodeca: () => [...S.flatMap((x) => S.flatMap((y) => S.map((z) => V(x, y, z)))), ...S.flatMap((a) => S.flatMap((b) => [V(0, a / g, b * g), V(a / g, b * g, 0), V(b * g, 0, a / g)]))]
};
/** corners at the distance R from the middle */
export function polyhedron(k: keyof typeof raw | string, R = 1): Solid { const P = raw[k](), l = P[0].length(); P.forEach((p) => p.multiplyScalar(R / l)); const F = hull(P); return { P, F, E: edges(F) }; }
