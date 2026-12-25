// Shapes drawn with stardust: points strewn evenly over a surface, bright where
// it turns away from the eye and almost dark where it faces it, so that the
// shape looks like blown glass, or like an old stipple engraving.
import * as THREE from 'three';

/** a small seeded generator, so that every visit sees the same dust */
export function seeded(a: number) {
	return () => {
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/** `count` points spread evenly over the triangles of a mesh (or more densely where `weight` says so), and the normals there */
export function scatter(geo: THREE.BufferGeometry, count: number, rand: () => number, weight?: (p: THREE.Vector3) => number) {
	const pos = geo.attributes.position;
	const nor = geo.attributes.normal;
	const index = geo.index;
	const at = (k: number) => (index ? index.getX(k) : k);
	const tris = (index ? index.count : pos.count) / 3;
	const [a, b, c, n] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
	const upTo = new Float32Array(tris);
	let area = 0;
	for (let i = 0; i < tris; i++) {
		a.fromBufferAttribute(pos, at(3 * i));
		b.fromBufferAttribute(pos, at(3 * i + 1)).sub(a);
		c.fromBufferAttribute(pos, at(3 * i + 2)).sub(a);
		upTo[i] = area += (b.cross(c).length() / 2) * (weight ? weight(a) : 1);
	}
	const points = new Float32Array(count * 3);
	const normals = new Float32Array(count * 3);
	for (let k = 0; k < count; k++) {
		// one throw per equal slice of the area: no clumps, no bare patches
		const want = ((k + rand()) / count) * area;
		let lo = 0;
		let hi = tris - 1;
		while (lo < hi) {
			const mid = (lo + hi) >> 1;
			if (upTo[mid] < want) lo = mid + 1;
			else hi = mid;
		}
		let u = rand();
		let v = rand();
		if (u + v > 1) [u, v] = [1 - u, 1 - v];
		const w = [1 - u - v, u, v];
		a.set(0, 0, 0);
		n.set(0, 0, 0);
		for (let j = 0; j < 3; j++) {
			const i = at(3 * lo + j);
			a.addScaledVector(b.fromBufferAttribute(pos, i), w[j]);
			n.addScaledVector(b.fromBufferAttribute(nor, i), w[j]);
		}
		a.toArray(points, 3 * k);
		n.normalize().toArray(normals, 3 * k);
	}
	return { points, normals };
}

/** the book's own spectrum as a closed circle of colours: teal, blue, violet, rose, gold, and round again */
export const spectrumGLSL = /* glsl */ `
	vec3 spectrum(float t) {
		float x = fract(t) * 5.0;
		#ifdef DAY
		// ground deeper, to be laid on paper
		vec3 teal = vec3(0.04, 0.53, 0.5);
		vec3 blue = vec3(0.14, 0.41, 0.86);
		vec3 violet = vec3(0.41, 0.3, 0.88);
		vec3 rose = vec3(0.82, 0.2, 0.48);
		vec3 gold = vec3(0.76, 0.51, 0.06);
		#else
		vec3 teal = vec3(0.37, 0.84, 0.81);
		vec3 blue = vec3(0.42, 0.62, 1.0);
		vec3 violet = vec3(0.64, 0.55, 1.0);
		vec3 rose = vec3(0.97, 0.52, 0.72);
		vec3 gold = vec3(0.98, 0.77, 0.44);
		#endif
		vec3 c = mix(teal, blue, smoothstep(0.0, 1.0, x));
		c = mix(c, violet, smoothstep(1.0, 2.0, x));
		c = mix(c, rose, smoothstep(2.0, 3.0, x));
		c = mix(c, gold, smoothstep(3.0, 4.0, x));
		return mix(c, teal, smoothstep(4.0, 5.0, x));
	}
`;

/** a soft round grain; the vertex shader gives vCol, vAlpha and vCore */
export const grainFragment = /* glsl */ `
	varying vec3 vCol;
	varying float vAlpha;
	varying float vCore; // the size of the grain within its sprite
	void main() {
		float d = length(gl_PointCoord - 0.5);
		// a bright grain in a faint halo
		float a = vAlpha * (smoothstep(0.5 * vCore, 0.1 * vCore, d) + 0.1 * smoothstep(0.5, 0.0, d) * step(vCore, 0.999));
		if (a < 0.004) discard;
		gl_FragColor = vec4(vCol, a);
	}
`;
