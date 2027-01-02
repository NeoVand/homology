// Stone, wood and brass in real light, for the two models of the ninth film (the planet with its walls, Euclid's machine): a lamp at the upper
// left that throws soft shadows, a cooler light from behind, and a room that metal and water reflect. By night the room is dark with a few soft
// lamps in it, by day it is a bright studio. Surfaces get their pattern from three sides, so that no body needs a map of its own.
import * as THREE from 'three';
import { asset } from '$app/paths';
import { theme } from '$lib/theme';
import type { SceneContext } from '$lib/components/three/Scene3D.svelte';

/** what the room looks like in a mirror; the lamp, as a direction */
export const LAMP = new THREE.Vector3(-0.58, 0.62, 0.53).normalize();

/** The room as light that comes from everywhere (give it to `scene.environment`, and dispose it at the end). */
export function room(renderer: THREE.WebGLRenderer): THREE.Texture {
	const scene = new THREE.Scene();
	const day = theme.day;
	scene.add(
		new THREE.Mesh(
			new THREE.SphereGeometry(40, 48, 32),
			new THREE.ShaderMaterial({
				side: THREE.BackSide,
				vertexShader: 'varying vec3 p; void main() { p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
				fragmentShader: day
					? `varying vec3 p; void main() {
						vec3 c = mix(vec3(0.34, 0.30, 0.25), vec3(0.92, 0.95, 1.0), smoothstep(-0.5, 0.75, p.y));
						c += vec3(1.5, 1.3, 1.0) * exp(-3.0 * distance(p, normalize(vec3(-0.58, 0.62, 0.53))));
						gl_FragColor = vec4(c, 1.0); }`
					: `varying vec3 p; void main() {
						vec3 c = mix(vec3(0.035, 0.034, 0.045), vec3(0.045, 0.07, 0.15), smoothstep(-0.3, 0.9, p.y));
						c += vec3(0.55, 0.36, 0.19) * exp(-2.6 * distance(p, normalize(vec3(-0.62, 0.50, 0.60)))) + vec3(0.10, 0.12, 0.18) * exp(-2.0 * distance(p, vec3(0.3, 0.1, 0.95)));
						gl_FragColor = vec4(c, 1.0); }`
			})
		)
	);
	const box = (w: number, h: number, c: [number, number, number], p: [number, number, number]) => {
		const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), side: THREE.DoubleSide }));
		m.position.set(...p);
		m.lookAt(0, 0, 0);
		scene.add(m);
	};
	if (day) {
		box(11, 9, [7, 6.2, 5.2], [-10, 11, 10]);
		box(4, 14, [2.6, 2.9, 3.4], [14, 6, -5]);
		box(16, 7, [0.16, 0.13, 0.1], [0, -12, 4]);
		box(3, 9, [0.1, 0.09, 0.08], [10, 1, 10]);
		box(3, 9, [0.12, 0.1, 0.08], [-13, -1, 2]);
	} else {
		box(10, 8, [13, 9.6, 6.2], [-10, 11, 10]);
		box(3, 12, [1.6, 2.5, 4.6], [14, 5, -7]);
		box(10, 2.2, [0.8, 1.05, 1.6], [6, 13, -8]);
		box(14, 6, [0.1, 0.1, 0.13], [0, -12, 6]);
		box(1.2, 5, [2.4, 1.9, 1.35], [9, 3, 11]);
	}
	const p = new THREE.PMREMGenerator(renderer);
	const t = p.fromScene(scene, 0.02, 0.1, 100).texture;
	p.dispose();
	scene.traverse((o) => {
		const m = o as THREE.Mesh<THREE.BufferGeometry, THREE.Material>;
		m.geometry?.dispose();
		m.material?.dispose();
	});
	return t;
}

/** The lamps, and the way a picture is made of their light. `reach`: how large the lit thing is, for the shadows. */
export function lamps(ctx: SceneContext, reach: number, o: { shadow?: number } = {}) {
	const { scene, renderer } = ctx;
	const day = theme.day;
	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	renderer.toneMappingExposure = day ? 0.9 : 1.06;
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = THREE.PCFShadowMap;
	const env = room(renderer);
	scene.environment = env;
	scene.environmentIntensity = day ? 0.62 : 0.95;
	const key = new THREE.DirectionalLight(day ? new THREE.Color(1, 0.93, 0.82) : new THREE.Color(1, 0.78, 0.52), day ? 2.7 : 4.4);
	key.position.copy(LAMP).multiplyScalar(4 * reach);
	key.castShadow = true;
	const n = o.shadow ?? 2048;
	key.shadow.mapSize.set(n, n);
	key.shadow.bias = -0.0005;
	key.shadow.normalBias = 0.006 * reach;
	key.shadow.radius = 4;
	const c = key.shadow.camera;
	[c.left, c.right, c.bottom, c.top, c.near, c.far] = [-reach, reach, -reach, reach, reach, 7 * reach];
	const rim = new THREE.DirectionalLight(day ? new THREE.Color(0.75, 0.86, 1) : new THREE.Color(0.3, 0.55, 1), day ? 0.9 : 3.6);
	rim.position.set(0.8, 0.25, -0.58).multiplyScalar(4 * reach);
	const fill = new THREE.HemisphereLight(day ? '#dfeaff' : new THREE.Color(0.36, 0.46, 0.78), day ? '#cbb995' : new THREE.Color(0.1, 0.08, 0.07), day ? 0.55 : 0.4);
	scene.add(key, key.target, rim, rim.target, fill);
	const full = [key.intensity, rim.intensity, fill.intensity, scene.environmentIntensity];
	return {
		key,
		/** all the lamps together, 1 as they are */
		dim(k: number) {
			[key.intensity, rim.intensity, fill.intensity, scene.environmentIntensity] = full.map((x) => x * k);
		},
		dispose: () => env.dispose()
	};
}

/** A pattern from static/pictures/proofs that can be repeated without a seam. */
export function pattern(name: 'limestone' | 'moss' | 'walnut' | 'slate'): Promise<THREE.Texture> {
	return new THREE.TextureLoader().loadAsync(asset(`/pictures/proofs/${name}.webp`)).then((t) => {
		t.wrapS = t.wrapT = THREE.RepeatWrapping;
		t.colorSpace = THREE.SRGBColorSpace;
		t.anisotropy = 8;
		return t;
	});
}

const TRI = /* glsl */ `
	vec3 triW(vec3 n) { vec3 w = pow(abs(n), vec3(5.0)); return w / (w.x + w.y + w.z); }
	vec3 tri(sampler2D t, vec3 p, vec3 w) { return texture2D(t, p.zy).rgb * w.x + texture2D(t, p.xz).rgb * w.y + texture2D(t, p.xy).rgb * w.z; }
	// a relief: h is a height in units of the scene
	vec3 raised(vec3 n, float h) {
		vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition);
		vec3 r1 = cross(sy, n), r2 = cross(n, sx);
		float det = dot(sx, r1);
		return normalize(abs(det) * n - sign(det) * (dFdx(h) * r1 + dFdy(h) * r2));
	}
`;

export interface StuffOptions {
	color?: string;
	map?: THREE.Texture;
	/** how often the pattern repeats in one unit */
	scale?: number;
	/** how high the pattern stands out, in units */
	relief?: number;
	rough?: number;
	metal?: number;
	env?: number;
	side?: THREE.Side;
	uniforms?: Record<string, THREE.IUniform>;
	/** GLSL: declarations, … */
	vertexDecl?: string;
	decl?: string;
	/** … a change of `objectNormal`, and of `transformed` */
	normal?: string;
	vertex?: string;
	/** … of `diffuseColor`; `tx` is the pattern, `P` the place on the body, `W` the three sides, `height` the relief, `shade` how much light from around gets there */
	body?: string;
	/** … of `roughnessFactor`, and of `totalEmissiveRadiance` */
	rough_?: string;
	glow?: string;
	/** … of `reflectedLight`, when the lamps are summed up */
	late?: string;
}

/** A material of three.js with a pattern laid on from three sides, a relief and a shade. */
export function stuff(o: StuffOptions): THREE.MeshStandardMaterial {
	const m = new THREE.MeshStandardMaterial({ color: o.color ?? '#ffffff', roughness: o.rough ?? 0.6, metalness: o.metal ?? 0, envMapIntensity: o.env ?? 1, side: o.side ?? THREE.FrontSide });
	m.onBeforeCompile = (h) => {
		Object.assign(h.uniforms, o.uniforms, o.map ? { uMap: { value: o.map } } : {});
		h.vertexShader = h.vertexShader
			.replace('#include <common>', `#include <common>\nvarying vec3 P, ON;\n${o.vertexDecl ?? ''}`)
			.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${o.normal ?? ''}\nON = objectNormal;`)
			.replace('#include <begin_vertex>', `#include <begin_vertex>\nP = position;\n${o.vertex ?? ''}`);
		h.fragmentShader = h.fragmentShader
			.replace('#include <common>', `#include <common>\nvarying vec3 P, ON;\n${o.decl ?? ''}`)
			.replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>\n${TRI}\n${o.map ? 'uniform sampler2D uMap;' : ''}`)
			.replace(
				'#include <map_fragment>',
				`vec3 W = triW(normalize(ON)); float height = 0.0, shade = 1.0;
				${o.map ? `vec3 tx = tri(uMap, P * ${(o.scale ?? 1).toFixed(3)}, W); diffuseColor.rgb *= tx; height += ${(o.relief ?? 0).toFixed(5)} * dot(tx, vec3(0.33));` : ''}
				${o.body ?? ''}`
			)
			.replace('#include <roughnessmap_fragment>', `float roughnessFactor = roughness; ${o.rough_ ?? ''}`)
			.replace('#include <normal_fragment_maps>', 'normal = raised(normal, height);')
			.replace('#include <emissivemap_fragment>', o.glow ?? '')
			.replace('#include <aomap_fragment>', `reflectedLight.indirectDiffuse *= shade; reflectedLight.indirectSpecular *= mix(0.3, 1.0, shade); reflectedLight.directDiffuse *= mix(0.55, 1.0, shade); ${o.late ?? ''}`);
	};
	const key = JSON.stringify([o.vertexDecl, o.decl, o.normal, o.vertex, o.body, o.rough_, o.glow, o.late, o.scale, o.relief, !!o.map]);
	m.customProgramCacheKey = () => key;
	return m;
}
