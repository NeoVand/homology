// Small three.js helpers for the 3D figures of §3.1: a shader that paints a
// band between two curves on a parametric surface, a disk patch on a surface,
// and a torus cut open along a (p, q) loop.
import * as THREE from 'three';
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js';
import { shaderColor, type PaletteName, dayDefine } from '$lib/three/materials';
import { surfaceNormal, type SurfaceFn } from '$lib/three/surfaces';

/**
 * A translucent glowing material that is visible only where
 *   min(uA, vB(u)) ≤ v ≤ max(uA, vB(u)),   vB(u) = uB + uAmp·sin(2π(uFreq·u + uPhase))
 * in the surface's (u, v) parameters: the band between a straight loop at v = uA
 * and a (possibly wavy) loop around v = uB.
 */
export function bandMaterial(c: PaletteName | number | string = 'teal', opacity = 0.5) {
	return new THREE.ShaderMaterial({
		defines: dayDefine(),
		uniforms: {
			uColor: { value: shaderColor(c) },
			uOpacity: { value: opacity },
			uA: { value: 0.1 },
			uB: { value: 0.5 },
			uAmp: { value: 0 },
			uFreq: { value: 3 },
			uPhase: { value: 0 },
			uOn: { value: 1 }
		},
		vertexShader: /* glsl */ `
			varying vec2 vUv;
			varying vec3 vN;
			varying vec3 vW;
			void main() {
				vUv = uv;
				vec4 w = modelMatrix * vec4(position, 1.0);
				vW = w.xyz;
				vN = normalize(mat3(modelMatrix) * normal);
				gl_Position = projectionMatrix * viewMatrix * w;
			}
		`,
		fragmentShader: /* glsl */ `
			uniform vec3 uColor;
			uniform float uOpacity, uA, uB, uAmp, uFreq, uPhase, uOn;
			varying vec2 vUv;
			varying vec3 vN;
			varying vec3 vW;
			void main() {
				float vb = uB + uAmp * sin(6.2831853 * (uFreq * vUv.x + uPhase));
				float lo = min(uA, vb);
				float hi = max(uA, vb);
				if (uOn < 0.5 || vUv.y < lo || vUv.y > hi) discard;
				vec3 V = normalize(cameraPosition - vW);
				vec3 N = normalize(vN);
				float ndv = abs(dot(N, V));
				float fres = pow(1.0 - ndv, 2.0);
				// soft fade near the two rims so the band reads as a ribbon
				float edge = min(vUv.y - lo, hi - vUv.y);
				float rimGlow = exp(-edge * 90.0);
				vec3 col = uColor * (0.55 + 0.45 * ndv) + uColor * rimGlow * 0.6 + vec3(0.9, 1.0, 1.0) * fres * 0.18;
				#ifdef DAY
				col = uColor * (0.86 + 0.2 * ndv - 0.12 * rimGlow);
				#endif
				gl_FragColor = vec4(col, uOpacity * (0.75 + 0.25 * fres) + rimGlow * 0.25);
			}
		`,
		transparent: true,
		depthWrite: false,
		side: THREE.DoubleSide
	});
}

/** A filled elliptical patch on a surface around (uc, vc) with half-widths (du, dv) in parameter space, lifted off by `offset` (to the outside of a torus). */
export function patchGeometry(f: SurfaceFn, uc: number, vc: number, du: number, dv: number, offset = 0.01, scale = 1): THREE.BufferGeometry {
	const n = new THREE.Vector3();
	const a = new THREE.Vector3();
	const b = new THREE.Vector3();
	const eps = 1e-4;
	const g = new ParametricGeometry(
		(s: number, t: number, target: THREE.Vector3) => {
			const th = 2 * Math.PI * s;
			const u = uc + t * scale * du * Math.cos(th);
			const v = vc + t * scale * dv * Math.sin(th);
			f(u, v, target);
			f(u + eps, v, a);
			f(u, v + eps, b);
			a.sub(target);
			b.sub(target);
			n.crossVectors(a, b).normalize();
			target.addScaledVector(n, offset * (f.normalSign ?? 1));
		},
		48,
		12
	);
	g.computeVertexNormals();
	return g;
}

/**
 * The surface f (its geometry `g`, with the parameters u, v as texture coordinates) without the elliptical patch
 * around (uc, vc): what is left when the patch has been cut out and taken away. The vertices just inside move out to
 * the rim, so that the edge of the opening is as smooth as the loop that was cut along. `g` itself becomes the result.
 */
export function openPatch(g: THREE.BufferGeometry, f: SurfaceFn, uc: number, vc: number, du: number, dv: number): THREE.BufferGeometry {
	const [pos, nor, uv] = [g.attributes.position, g.attributes.normal, g.attributes.uv] as THREE.BufferAttribute[];
	const from = (k: number) => Math.hypot((uv.getX(k) - uc) / du, (uv.getY(k) - vc) / dv);
	const old = g.index!;
	const index: number[] = [];
	const rim = new Set<number>();
	for (let i = 0; i < old.count; i += 3) {
		const tri = [old.getX(i), old.getX(i + 1), old.getX(i + 2)];
		const inside = tri.filter((k) => from(k) < 1);
		if (inside.length === 3) continue;
		index.push(...tri);
		inside.forEach((k) => rim.add(k));
	}
	const p = new THREE.Vector3();
	const n = new THREE.Vector3();
	const was = new THREE.Vector3();
	for (const k of rim) {
		const d = from(k);
		const u = uc + (d > 1e-6 ? (uv.getX(k) - uc) / d : du);
		const v = vc + (d > 1e-6 ? (uv.getY(k) - vc) / d : 0);
		uv.setXY(k, u, v);
		f(u, v, p);
		pos.setXYZ(k, p.x, p.y, p.z);
		if (surfaceNormal(f, u, v, n).dot(was.fromBufferAttribute(nor, k)) < 0) n.negate();
		nor.setXYZ(k, n.x, n.y, n.z);
	}
	g.setIndex(index);
	return g;
}

/**
 * The place beside a horizontal ring (radius r, height y, around the y-axis)
 * that is at its right-hand end as the reader sees it, whichever way the scene
 * has been turned.
 */
export function besideRing(camera: THREE.Camera, r: number, y: number, out: THREE.Vector3): THREE.Vector3 {
	out.setFromMatrixColumn(camera.matrixWorld, 0);
	out.y = 0;
	return out.normalize().multiplyScalar(r).setY(y);
}

/** Ease in-out (cubic). */
export const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

/**
 * Keep the whole object in view on narrow (portrait) canvases: when the canvas
 * aspect ratio drops below `wideAspect`, move the camera back along its line of
 * sight. Call once from a Scene3D setup.
 */
export function fitOnNarrow(
	ctx: { camera: THREE.PerspectiveCamera; controls: { target: THREE.Vector3 } | null; onFrame(cb: (t: number, dt: number) => boolean | void): () => void },
	wideAspect = 1.5
) {
	const origin = new THREE.Vector3();
	const tmp = new THREE.Vector3();
	const target = () => ctx.controls?.target ?? origin;
	const base = tmp.copy(ctx.camera.position).sub(target()).length();
	return ctx.onFrame(() => {
		const k = Math.max(1, Math.pow(wideAspect / Math.max(0.2, ctx.camera.aspect), 0.85));
		const want = base * k;
		const t = target();
		tmp.copy(ctx.camera.position).sub(t);
		const d = tmp.length();
		if (Math.abs(d - want) > 1e-3) {
			tmp.setLength(want);
			ctx.camera.position.copy(t).add(tmp);
			return true;
		}
		return false;
	});
}
