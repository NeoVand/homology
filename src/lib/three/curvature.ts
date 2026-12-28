// The glass of the first film that shows its own curvature: gold where the surface bends like a ball, teal where it bends
// like a saddle, and its own violet-blue where it is nearly flat. By day it is porcelain with the same colours washed in.
//
// The geometry brings an attribute `aK` (curvature, squeezed into −1 … 1) and, for a torus, `aTurn`: the cosine and sine of
// its two angles, along which the thin grid lines run. On a sphere the lines follow the direction from the centre.
import * as THREE from 'three';
import { dayDefine } from './materials';

export interface CurvatureGlass extends THREE.ShaderMaterial {
	uniforms: {
		uTime: { value: number };
		/** how much of the curvature's colour shows, 0 … 1 */
		uShow: { value: number };
	};
}

/** `grid`: how many lines go round each of the two directions of a torus; without it, the lines of a globe. */
export function curvatureGlass(grid?: [number, number]): CurvatureGlass {
	const lines = grid
		? /* glsl */ `
			float g = max(ring(T.xy, ${grid[0].toFixed(1)}), ring(T.zw, ${grid[1].toFixed(1)}));`
		: /* glsl */ `
			float h = clamp(D.y, -1.0, 1.0);
			float g = max(
				ring(D.xz, 24.0) * smoothstep(0.02, 0.2, 1.0 - abs(h)),
				line(acos(h) / 3.14159 * 12.0, 12.0 * fwidth(D.y) / 3.14159 / max(sqrt(1.0 - h * h), 0.05))
			);`;
	return new THREE.ShaderMaterial({
		defines: dayDefine(),
		uniforms: { uTime: { value: 0 }, uShow: { value: 1 } },
		side: THREE.DoubleSide,
		vertexShader: /* glsl */ `
			attribute float aK;
			${grid ? 'attribute vec4 aTurn;' : ''}
			varying vec3 N, P, D;
			varying vec4 T;
			varying float K;
			void main() {
				K = aK;
				D = normalize(position);
				T = ${grid ? 'aTurn' : 'vec4(0.0)'};
				vec4 w = modelMatrix * vec4(position, 1.0);
				P = w.xyz;
				N = normalize(mat3(modelMatrix) * normal);
				gl_Position = projectionMatrix * viewMatrix * w;
			}`,
		fragmentShader: /* glsl */ `
			uniform float uTime, uShow;
			varying vec3 N, P, D;
			varying vec4 T;
			varying float K;
			vec3 film(float t) {
				return 0.52 + 0.48 * cos(6.28318 * (t + vec3(0.02, 0.36, 0.62)));
			}
			float line(float x, float w) {
				float d = abs(fract(x - 0.5) - 0.5) / max(w, 1e-4);
				return (1.0 - smoothstep(0.0, 1.2, d)) * (1.0 - smoothstep(0.25, 0.5, w));
			}
			// n lines around a circle, without a seam where the angle jumps
			float ring(vec2 q, float n) {
				float a = atan(q.y, q.x) / 6.28318;
				return line(a * n, n * min(fwidth(a), fwidth(fract(a + 0.5))));
			}
			void main() {
				vec3 n = normalize(N), V = normalize(cameraPosition - P);
				if (!gl_FrontFacing) n = -n;
				float v = clamp(dot(n, V), 0.0, 1.0), fr = pow(1.0 - v, 2.2);
				vec3 sheen = film(0.02 + 1.035 * (1.0 - v) + 0.06 * sin(P.y * 1.7 + P.x * 0.9 + uTime * 0.25));
				vec3 A = normalize(vec3(0.45, 0.85, 0.55)), B = normalize(vec3(-0.75, 0.15, -0.45));
				float df = 0.5 + 0.5 * dot(n, A);
				float sp = pow(max(dot(n, normalize(A + V)), 0.0), 70.0), sq = pow(max(dot(n, normalize(B + V)), 0.0), 24.0);
				float k = clamp(K, -1.0, 1.0), e = pow(1.0 - v, 1.6), u = smoothstep(0.12, 0.98, df);
				float a = uShow * smoothstep(0.0, 0.5, abs(k));
				${lines}
				#ifdef DAY
				// porcelain, with the curvature washed into it
				vec3 c = mix(vec3(0.86, 0.865, 0.93), vec3(0.965, 0.965, 0.985), u);
				vec3 q = k > 0.0
					? mix(mix(vec3(0.86, 0.6, 0.25), vec3(0.985, 0.83, 0.46), u), vec3(0.93, 0.5, 0.53), 0.75 * e)
					: mix(mix(vec3(0.16, 0.56, 0.6), vec3(0.5, 0.86, 0.83), u), vec3(0.42, 0.52, 0.92), 0.75 * e);
				c = mix(c, q, 0.92 * a);
				c = mix(c, sheen * vec3(0.62, 0.6, 0.74), 0.34 * fr);
				c = mix(c, vec3(0.2, 0.24, 0.44), 0.15 * g * (0.4 + 0.6 * v));
				c += (1.0 - c) * (0.75 * sp + 0.12 * sq);
				#else
				vec3 c = mix(vec3(0.05, 0.08, 0.2), vec3(0.16, 0.22, 0.52), df) * (0.55 + 0.45 * df);
				c += sheen * (0.28 + 0.72 * fr) * 0.85 + vec3(1.0, 0.96, 0.88) * sp * 0.85 + sheen * sq * 0.35;
				vec3 q = k > 0.0
					? mix(mix(vec3(0.30, 0.13, 0.16), vec3(0.98, 0.70, 0.30), u), vec3(0.96, 0.40, 0.50), e * 0.8)
					: mix(mix(vec3(0.02, 0.16, 0.30), vec3(0.18, 0.80, 0.78), u), vec3(0.30, 0.45, 1.0), e * 0.8);
				c = mix(c, q + sheen * 0.42 * fr + vec3(1.0, 0.96, 0.88) * sp * 0.6, 0.74 * a);
				c += vec3(0.75, 0.9, 1.0) * g * 0.16 * (0.4 + 0.6 * v);
				#endif
				gl_FragColor = vec4(c, 1.0);
			}`
	}) as CurvatureGlass;
}
