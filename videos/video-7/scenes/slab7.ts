// a flat piece of the film's glass with rounded edges: any polygon; its rim can glow
import { THREE, V, chain, glassMesh, setGlassFade } from './kit';
import { solid } from '../v5/wheel';
export function slab(P: [number, number][], h = 0.16, tint: any = 'teal', order = 4) {
	const g = new THREE.Group(), s = new THREE.Shape(); P.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath();
	const geo = new THREE.ExtrudeGeometry(s, { depth: h - 0.06, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 5, bevelOffset: -0.03 }); geo.translate(0, 0, -(h - 0.06) / 2); const m = solid(geo, tint, { base: 0.34, rim: 0.65, shine: 0.75, order }); g.add(m);
	const e = chain(P.map(([x, y]) => V(x, y, h / 2 + 0.004)), true, { width: 3.2, halo: 18, tint: 'gold' as any, order: order + 1, depth: false }); g.add(e.mesh);
	return { g, m, fade(k: number) { m.fade(k); g.visible = k > 0.003; }, rim(k: number, t = 0) { e.mesh.visible = k > 0.003; e.at(t, 1.2 * k); } };
}

/** a triangle like a polished pebble of glass: its faces bulge a little, so that it catches the light of the film; its rim can glow */
export function pillow(T: THREE.Vector3[], h = 0.2, order = 4, o: any = {}) {
	const n = 44, pos: number[] = [], idx: number[] = [], uv: number[] = [], C = T[0].clone().add(T[1]).add(T[2]).divideScalar(3), row = (i: number) => (i * (i + 1)) / 2; const face = (sg: number) => { const b0 = pos.length / 3; for (let i = 0; i <= n; i++) for (let j = 0; j <= i; j++) { const a = 1 - i / n, b = (i - j) / n, c = j / n, m = Math.min(a, b, c) * 3, e = Math.min(1, m / 0.55), z = (h / 2) * Math.sqrt(1 - (1 - e) ** 2) * (0.72 + 0.28 * (27 * a * b * c)); const p = V().addScaledVector(T[0], a).addScaledVector(T[1], b).addScaledVector(T[2], c), r = 1 - 0.0 * m; void r; pos.push(p.x, p.y, sg * z); uv.push(b + c / 2, c); } for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { const A = b0 + row(i) + j, B = b0 + row(i + 1) + j, D = B + 1; sg > 0 ? idx.push(A, B, D) : idx.push(A, D, B); if (j < i) { const E = A + 1; sg > 0 ? idx.push(A, D, E) : idx.push(A, E, D); } } }; face(1); face(-1); void C;
	const g0 = new THREE.BufferGeometry(); g0.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g0.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g0.setIndex(idx); g0.computeVertexNormals();
	const m = glassMesh(g0, { film: 1.15, gridStrength: 0, grid: [1, 1], hue: 0.08, wobble: false, ...o } as any), g = new THREE.Group(); g.add(m); m.traverse((q: any) => { if (q.isMesh) q.renderOrder += order; }); const e = chain(T.map((p) => p.clone()), true, { width: 3.2, halo: 18, tint: 'gold' as any, order: order + 3, depth: false }); g.add(e.mesh);
	return { g, m, fade(k: number) { setGlassFade(m as any, k); g.visible = k > 0.003; }, rim(k: number, t = 0) { e.mesh.visible = k > 0.003; e.at(t, 1.2 * k); } };
}
