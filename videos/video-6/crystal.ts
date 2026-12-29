// the honeycomb crystal of video 1: electrons circle inside it, and skip along its edge
import { THREE, TAU } from './kit';
import { Lines } from '../v1/kit';
import { color } from '$lib/three/materials';
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rnd = (seed: number) => { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };
/** a sheet of honeycomb crystal in the plane, with electrons circling inside and skipping along the edge */
export function sheet(R = 1.75) {
	const G = new THREE.Group(), a = 0.115, hex = (x: number, y: number, r = R) => { const q = Math.abs(x), p = Math.abs(y); return Math.max(q * 0.8660254 + p * 0.5, p) <= r * 0.8660254; }, B: number[][] = []; for (let i = -30; i <= 30; i++) for (let j = -30; j <= 30; j++) { const x = a * Math.sqrt(3) * (i + j / 2), y = a * 1.5 * j; for (const [dx, dy] of [[0, 1], [0.8660254, -0.5], [-0.8660254, -0.5]]) if (hex(x, y) && hex(x + a * dx, y + a * dy)) B.push([x, y, x + a * dx, y + a * dy]); }
	const L = new Lines(B.length, { color: 'blue', width: 1.8, opacity: 0.38, order: 2 }), p = V3(), q = V3(); B.forEach((b, i) => L.set(i, p.set(b[0], b[1], 0), q.set(b[2], b[3], 0))); G.add(L.obj);
	const r = rnd(5), C: number[][] = []; for (let k = 0; C.length < 62 && k < 9000; k++) { const x = (2 * r() - 1) * R, y = (2 * r() - 1) * R; if (hex(x, y, R - 0.42) && C.every((c) => Math.hypot(c[0] - x, c[1] - y) > 0.3)) C.push([x, y, r()]); }
	const NT = 16, O = new Lines(C.length * NT, { colors: true, width: 3.2, order: 4 }), cv = color('violet'), cg = color('gold'), per = [0, 1, 2, 3, 4, 5, 6].map((k) => [R * 0.985 * Math.cos((k * TAU) / 6), R * 0.985 * Math.sin((k * TAU) / 6)]), HOP = 11, ne = 6 * 5, E = new Lines(ne * 30, { colors: true, width: 5, order: 5 }); G.add(O.obj, E.obj);
	// the skipping road along the edge: half circles, one after another
	const road = (s: number, o: THREE.Vector3, z = 0) => { s = ((s % 6) + 6) % 6; const k = Math.floor(s), f = (s - k) * HOP, i = Math.floor(f), g = f - i, A = per[k], D = per[k + 1], ux = (D[0] - A[0]) / HOP, uy = (D[1] - A[1]) / HOP, l = Math.hypot(ux, uy), an = Math.PI * g, along = i + 0.5 - 0.5 * Math.cos(an), up = 0.62 * l * Math.sin(an); return o.set(A[0] + ux * along - (uy / l) * up, A[1] + uy * along + (ux / l) * up, z); };
	return { G, L, O, E, at(t: number, o: { k: number; orbit: number; edge: number; rad?: number }) {
		L.mat.opacity = 0.42 * o.k; O.mat.opacity = o.k * o.orbit; E.mat.opacity = o.k * o.edge; const rad = 0.105 * (o.rad ?? 1); C.forEach((c, i) => { for (let j = 0; j < NT; j++) { const f = (x: number, v: THREE.Vector3) => { const A = -3.4 * t - c[2] * TAU * 9 + (x / NT) * 3.6; return v.set(c[0] + rad * Math.cos(A), c[1] + rad * Math.sin(A), 0.012); }; O.set(i * NT + j, f(j, p), f(j + 1, q)); O.paint(i * NT + j, cv, Math.pow(1 - j / NT, 1.6) * 1.25); } });
		for (let i = 0; i < ne; i++) for (let j = 0; j < 30; j++) { /* the same sense of turning as inside: clockwise where the field points down, and so the way along the edge is anticlockwise */ const s0 = 0.16 * t + (i * 6) / ne; E.set(i * 30 + j, road(s0 - j * 0.0052, p, 0.014), road(s0 - (j + 1) * 0.0052, q, 0.014)); E.paint(i * 30 + j, cg, Math.pow(1 - j / 30, 1.5) * 1.4); }
	} };
}
