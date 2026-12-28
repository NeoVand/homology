// Penrose's triangle as a real, open solid, from the first film. From one eye it is the impossible triangle exactly, with
// all three corners alike. For that the last beam is not a whole beam: it ends in a slanted cut that runs along the
// line of sight, just where the first beam has to pass in front. The colour of a point depends only on where the eye
// sees it, so the ends that do not meet still match to the pixel.
import * as THREE from 'three';
import { spectrumGLSL } from '$lib/components/home/stardust';
import { dayDefine } from '$lib/three/materials';
import type { Vec3 } from './tribar';

/** how far faces overlap where they meet at the cut, and how far one reaches over the seam while it is closed */
const [LAP, OVER] = [0.012, 0.07];

const add = (a: number[], b: number[], k = 1) => a.map((v, i) => v + k * b[i]) as Vec3;

/** What the drawing of an edge depends on. NO: the surface goes on flat. OPEN: an edge only once the triangle has opened,
 *  SLANT: the slanted side of the last beam. For the corners of a square: YES an inner corner, OPEN one only while it is closed. */
const [NO, YES, OPEN, SLANT] = [0, 1, 2, 3];

export interface Solid {
	/** in the coordinates of the chain, where every beam is made of unit cubes */
	position: number[];
	/** the place in its square, 0 … 1 both ways */
	uv: number[];
	/** the edges and the inner corners of each square */
	edges: number[];
	corners: number[];
	/** the direction that the square looks: 0, 1 or 2 */
	axis: number[];
	/** While the triangle is closed, one face of the last beam reaches a little over the start of the first, so that no
	 *  background shines through the seam. (The two are far apart, but have the same colour there.) 1 at the near side of
	 *  that face, 2 at the side that reaches over, 0 everywhere else. */
	reach: number[];
	index: number[];
}

/** The chain of cubes (0…N, 0, 0), (N, 0…N, 0), (N, N, 0…N−1), the last of them cut. */
export function tribarSolid(N: number): Solid {
	const has = new Set<string>();
	for (let i = 0; i <= N; i++) {
		has.add([i, 0, 0].join());
		has.add([N, i, 0].join());
		if (i < N) has.add([N, N, i].join());
	}
	const at = (p: number[]) => has.has(p.join());
	const out: Solid = { position: [], uv: [], edges: [], corners: [], axis: [], reach: [], index: [] };
	const quad = (Q: number[][], uv: number[][], edges: number[], corners: number[], axis: number, flip = false, reach = false) => {
		const b = out.position.length / 3;
		Q.forEach((q, i) => {
			out.position.push(...q);
			out.uv.push(...uv[i]);
			out.edges.push(...edges);
			out.corners.push(...corners);
			out.axis.push(axis);
			out.reach.push(!reach ? 0 : q[2] > N - 0.5 ? 2 : 1);
		});
		out.index.push(...(flip ? [b, b + 2, b + 1, b, b + 3, b + 2] : [b, b + 1, b + 2, b, b + 2, b + 3]));
	};
	// the slanted cut: the last beam goes no higher than z = y − 1. The three faces that meet there overlap by a
	// hair, so that no background shines through between them.
	const cut = (q: number[], axis: number) => [q[0], q[1], Math.min(q[2], q[1] - 1 + (axis === 1 ? LAP : q[0] === N && q[1] === N ? -LAP * 4 : 0.006))];
	const UV = [[0, 0], [1, 0], [1, 1], [0, 1]];
	const first = [0, 0, 0].join();
	const end = [N, N, N - 1].join();
	for (const c of has) {
		const p = c.split(',').map(Number);
		for (let axis = 0; axis < 3; axis++)
			for (const sign of [1, -1]) {
				const n: Vec3 = [0, 0, 0];
				n[axis] = sign;
				if (at(add(p, n)) || (c === end && (axis === 2 || (axis === 1 && sign < 0)))) continue;
				const u: Vec3 = [0, 0, 0];
				const v: Vec3 = [0, 0, 0];
				u[(axis + 1) % 3] = 1;
				v[(axis + 2) % 3] = 1;
				// a side of a square is an edge of the solid unless the surface goes on flat behind it;
				// a corner is an inner corner if it goes on both ways but not across
				const edge = (d: number[]) => (at(add(p, d)) && !at(add(add(p, d), n)) ? NO : YES);
				const to = (a: number, b: number) => add(add([0, 0, 0], u, a), v, b);
				const bend = (a: number, b: number) => (!edge(to(a, 0)) && !edge(to(0, b)) && edge(to(a, b)) ? YES : NO);
				const edges = [edge(to(-1, 0)), edge(to(1, 0)), edge(to(0, -1)), edge(to(0, 1))];
				const corners = [bend(-1, -1), bend(1, -1), bend(1, 1), bend(-1, 1)];
				const o = add(add(p, [0.5, 0.5, 0.5]), n, 0.5);
				let Q: number[][] = UV.map(([x, y]) => add(add(o, u, x - 0.5), v, y - 0.5));
				// the two edges that seem to join: no line there while they do
				if (axis === 1 && sign > 0 && c === first) {
					edges[0] = OPEN;
					corners[3] = OPEN;
				}
				if (axis === 1 && sign > 0 && c === end) edges[1] = OPEN;
				if (c === end) Q = Q.map((q) => cut(q, axis));
				if (c === end && axis === 0) edges[3] = SLANT;
				quad(Q, c === end && axis === 0 ? Q.map((q) => [q[1] - N, q[2] - N + 1]) : UV, edges, corners, axis, sign < 0, c === end && axis === 1);
			}
	}
	// the cut itself
	quad([[N, N, N - 1 - 4 * LAP], [N + 1, N, N - 1], [N + 1, N + 1, N], [N, N + 1, N]], UV, [YES, YES, YES, YES], [NO, NO, NO, NO], 0);
	return out;
}

/**
 * What the drawing says beyond the last beam, if its third corner is read as a genuine one: the end that was cut off,
 * and the first beam once more, joined to it. Faces and edges in the coordinates of the chain.
 */
export function tribarGhost(N: number): { faces: Vec3[][]; edges: [Vec3, Vec3][] } {
	const p = (x: number, y: number, z: number): Vec3 => [N + x, N + y, N + z];
	const L = N + 1;
	return {
		faces: [
			// the cut-off end: two sides (its slanted side lies on the cut, and its top is inside)
			[p(1, 0, -1), p(1, 1, 0), p(1, 0, 0)],
			[p(0, 0, -1), p(0, 0, 0), p(0, 1, 0)],
			[p(0, 0, -1), p(1, 0, -1), p(1, 0, 0), p(0, 0, 0)],
			// the beam
			[p(0, 0, 0), p(L, 0, 0), p(L, 0, 1), p(0, 0, 1)],
			[p(0, 1, 0), p(0, 1, 1), p(L, 1, 1), p(L, 1, 0)],
			[p(0, 0, 1), p(L, 0, 1), p(L, 1, 1), p(0, 1, 1)],
			[p(1, 0, 0), p(1, 1, 0), p(L, 1, 0), p(L, 0, 0)],
			[p(0, 0, 0), p(0, 0, 1), p(0, 1, 1), p(0, 1, 0)],
			[p(L, 0, 0), p(L, 1, 0), p(L, 1, 1), p(L, 0, 1)]
		],
		edges: [
			[p(0, 0, -1), p(0, 0, 1)],
			[p(1, 0, -1), p(1, 0, 0)],
			[p(1, 0, 0), p(1, 1, 0)],
			[p(1, 0, 0), p(L, 0, 0)],
			[p(1, 1, 0), p(L, 1, 0)],
			[p(0, 1, 0), p(0, 1, 1)],
			[p(0, 0, 1), p(L, 0, 1)],
			[p(0, 1, 1), p(L, 1, 1)],
			[p(0, 0, 1), p(0, 1, 1)],
			[p(L, 0, 0), p(L, 1, 0)],
			[p(L, 1, 0), p(L, 1, 1)],
			[p(L, 1, 1), p(L, 0, 1)],
			[p(L, 0, 1), p(L, 0, 0)]
		]
	};
}

export interface TribarMesh {
	mesh: THREE.Mesh;
	/** how far the triangle has opened, from 0 (seen from the eye) to 1 */
	open: { value: number };
	time: { value: number };
	/** how many pixels of the screen one unit of the line width is */
	pixel: { value: number };
}

/** The solid in the glass of the films: slow bands of colour, thin gold edges. `place` takes the chain to the scene. */
export function tribarMesh(N: number, place: (p: Vec3) => THREE.Vector3, eye: THREE.Vector3): TribarMesh {
	const S = tribarSolid(N);
	const g = new THREE.BufferGeometry();
	const set = (name: string, a: number[], size: number) => g.setAttribute(name, new THREE.Float32BufferAttribute(a, size));
	const P: number[] = [];
	for (let i = 0; i < S.position.length; i += 3) P.push(...place(S.position.slice(i, i + 3) as Vec3).toArray());
	set('position', P, 3);
	set('uv', S.uv, 2);
	set('aE', S.edges, 4);
	set('aK', S.corners, 4);
	set('aO', S.axis, 1);
	set('aReach', S.reach, 1);
	g.setIndex(S.index);
	const over = place([0, 0, OVER]).sub(place([0, 0, 0]));
	const uniforms = { uOver: { value: over }, uEye: { value: eye.clone() }, uTime: { value: 0 }, uOpen: { value: 0 }, uPx: { value: 1 } };
	const mat = new THREE.ShaderMaterial({
		defines: dayDefine(),
		uniforms,
		vertexShader: /* glsl */ `
			attribute vec4 aE, aK;
			attribute float aO, aReach;
			uniform vec3 uOver;
			uniform float uOpen;
			varying vec2 T;
			varying vec3 Q;
			flat varying vec4 E, K;
			flat varying float O, R;
			void main() {
				T = uv; E = aE; K = aK; O = aO;
				R = step(0.5, aReach);
				Q = position + step(1.5, aReach) * (1.0 - uOpen) * uOver;
				gl_Position = projectionMatrix * modelViewMatrix * vec4(Q, 1.0);
			}`,
		fragmentShader: /* glsl */ `
			uniform vec3 uEye;
			uniform float uTime, uOpen, uPx;
			varying vec2 T;
			varying vec3 Q;
			flat varying vec4 E, K;
			flat varying float O, R;
			${spectrumGLSL}
			// the distance d if there is an edge (a corner) of this kind, and else a great one
			float e1(float k, float d) { return k < 0.5 || (k > 1.5 && k < 2.5) ? 1e3 : d; }
			float e2(float k, float d) { return k > 1.5 && k < 2.5 ? d : 1e3; }
			float k1(float k, float d) { return k < 0.5 || k > 1.5 ? 1e3 : d; }
			float k2(float k, float d) { return k > 1.5 ? d : 1e3; }
			float least(vec4 v) { return min(min(v.x, v.y), min(v.z, v.w)); }
			float glow(float h) { return 0.10 * exp(-h / 7.0) + 0.05 * exp(-h / 22.0); }
			float line(float d) { return 0.80 * (1.0 - smoothstep(0.6, 1.9, d)); }
			void main() {
				// where the eye sees this point, whatever its distance
				vec2 p = (Q.xy - uEye.xy) * (uEye.z / (uEye.z - Q.z)) * ${(3.6 / N).toFixed(3)};
				float k = O > 1.5 ? 0.0 : (O < 0.5 ? 1.0 : 2.0);
				float dr = 0.03 * uTime;
				float s = 0.5 + 0.5 * sin(1.5 * p.x - 1.1 * p.y + dr * 6.0 + k * 2.1);
				float s2 = 0.5 + 0.5 * sin(-0.9 * p.x - 1.7 * p.y - dr * 4.0 + 1.3);
				vec3 sheen = spectrum(0.3 + 0.07 * p.x - 0.08 * p.y + 0.22 * s2 + 0.08 * k + dr * 0.3);
				#ifdef DAY
				// the same glass on paper: a light wash of colour, one side in the sun and one in the shade
				float wash = k < 0.5 ? 0.10 + 0.12 * s * s2 : (k < 1.5 ? 0.24 + 0.12 * s : 0.34 + 0.10 * s);
				vec3 c = mix(k < 0.5 ? vec3(0.99, 0.975, 0.94) : (k < 1.5 ? vec3(0.95, 0.93, 0.90) : vec3(0.80, 0.79, 0.82)), sheen, wash);
				#else
				vec3 c = k < 0.5 ? vec3(0.045, 0.06, 0.14) + sheen * (0.30 + 0.36 * s * s2) : vec3(0.024, 0.036, 0.098) + sheen * (k < 1.5 ? 0.30 : 0.08) * (0.35 + s);
				#endif
				// the edges, in pixels of the screen
				vec2 f = uPx * max(fwidth(T), 1e-4), a = T / f, z = (1.0 - T) / f;
				// (where the face reaches over the seam, its edge has ended)
				float past = R * max(0.0, T.x - 1.0 / (1.0 + ${LAP.toFixed(3)} + ${OVER.toFixed(3)} * (1.0 - uOpen))) / f.x;
				float last = length(vec2(past, z.y));
				float slant = abs(T.x - T.y) / (uPx * max(fwidth(T.x - T.y), 1e-4));
				vec4 at = vec4(length(a), length(vec2(z.x, a.y)), length(z), length(vec2(a.x, z.y)));
				float d = least(vec4(e1(E.x, a.x), e1(E.y, z.x), e1(E.z, a.y), E.w > 2.5 ? slant : e1(E.w, last)));
				float h = min(d, least(vec4(k1(K.x, at.x), k1(K.y, at.y), k1(K.z, at.z), k1(K.w, at.w))));
				float dOpen = least(vec4(e2(E.x, a.x), e2(E.y, z.x), e2(E.z, a.y), e2(E.w, z.y)));
				float hShut = least(vec4(k2(K.x, at.x), k2(K.y, at.y), k2(K.z, at.z), k2(K.w, at.w)));
				float g = mix(max(glow(h), glow(hShut)), max(glow(h), glow(dOpen)), uOpen);
				float l = max(line(d), uOpen * line(dOpen));
				#ifdef DAY
				c = mix(c, vec3(0.80, 0.58, 0.18), 1.6 * g);
				c = mix(c, vec3(0.50, 0.33, 0.05), l);
				#else
				vec3 gold = vec3(1.0, 0.80, 0.46);
				c = mix(c + gold * g, gold * 0.92, l);
				#endif
				gl_FragColor = vec4(c, 1.0);
			}`
	});
	const mesh = new THREE.Mesh(g, mat);
	mesh.frustumCulled = false;
	return { mesh, open: uniforms.uOpen, time: uniforms.uTime, pixel: uniforms.uPx };
}
