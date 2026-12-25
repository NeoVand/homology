// Glass for the flat faces of a polyhedron (Figure 3.2.3): one triangle per
// mesh, lit softly so that neighbouring faces differ, with a glow along its rim.
import * as THREE from 'three';
import { shaderColor, type PaletteName, dayDefine } from '$lib/three/materials';

/** A single triangle with its flat normal and barycentric coordinates. */
export function facetGeometry(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, outward: THREE.Vector3): THREE.BufferGeometry {
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute([a, b, c].flatMap((p) => [p.x, p.y, p.z]), 3));
	g.setAttribute('bary', new THREE.Float32BufferAttribute([1, 0, 0, 0, 1, 0, 0, 0, 1], 3));
	const n = outward.clone().normalize();
	g.setAttribute('normal', new THREE.Float32BufferAttribute([n, n, n].flatMap((p) => [p.x, p.y, p.z]), 3));
	return g;
}

export function facetMaterial(c: PaletteName, opacity = 0.4, rim = 0.6) {
	return new THREE.ShaderMaterial({
		defines: dayDefine(),
		uniforms: { uColor: { value: shaderColor(c) }, uOpacity: { value: opacity }, uRim: { value: rim } },
		vertexShader: /* glsl */ `
			attribute vec3 bary;
			varying vec3 vB;
			varying vec3 vN;
			varying vec3 vW;
			void main() {
				vB = bary;
				vec4 w = modelMatrix * vec4(position, 1.0);
				vW = w.xyz;
				vN = normalize(mat3(modelMatrix) * normal);
				gl_Position = projectionMatrix * viewMatrix * w;
			}
		`,
		fragmentShader: /* glsl */ `
			uniform vec3 uColor;
			uniform float uOpacity, uRim;
			varying vec3 vB;
			varying vec3 vN;
			varying vec3 vW;
			void main() {
				vec3 V = normalize(cameraPosition - vW);
				vec3 N = normalize(vN);
				bool front = dot(N, V) > 0.0;
				if (!front) N = -N;
				float ndv = abs(dot(N, V));
				float light = 0.5 + 0.5 * dot(N, normalize(vec3(-0.35, 0.8, 0.55)));
				float fres = pow(1.0 - ndv, 2.0);
				float edge = min(vB.x, min(vB.y, vB.z));
				float glow = exp(-edge * 26.0) * uRim;
				vec3 col = uColor * (0.34 + 0.62 * light) + vec3(0.75, 0.9, 1.0) * (0.16 * fres + 0.1 * pow(light, 6.0));
				col = mix(col, uColor * 1.15 + 0.12, clamp(glow, 0.0, 1.0));
				#ifdef DAY
				col = mix(vec3(1.0), uColor, 0.78) * (0.74 + 0.34 * light) + 0.12 * pow(light, 6.0);
				col = mix(col, uColor * 0.9, clamp(glow, 0.0, 1.0));
				#endif
				float a = uOpacity * (front ? 1.0 : 0.6) * (0.72 + 0.5 * fres) + glow * 0.5 * min(1.0, uOpacity * 3.0);
				gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
			}
		`,
		transparent: true,
		depthWrite: false,
		side: THREE.DoubleSide
	});
}
