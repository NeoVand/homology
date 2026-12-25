// Solid little arrows for the 3D figures of this chapter: a shaft and a cone each,
// drawn as two instanced meshes. They are lit softly, so add `softLight(ctx)` once.
import { color } from '$lib/three/materials';
import type { SceneContext } from '$lib/components/three/Scene3D.svelte';
import type * as THREE_NS from 'three';

type V = readonly [number, number, number];

export function softLight({ THREE, scene }: SceneContext) {
	const sky = new THREE.HemisphereLight(0xffffff, 0x4a5478, 2.1);
	const sun = new THREE.DirectionalLight(0xffffff, 1.3);
	sun.position.set(2, 5, 4);
	scene.add(sky, sun);
}

export interface Arrows {
	group: THREE_NS.Group;
	/** arrow i from `from` to `to`; an arrow shorter than a hair is hidden */
	set(i: number, from: V, to: V, color: THREE_NS.Color): void;
	/** call once after a round of set() */
	commit(): void;
}

/** `radius` is that of the shaft; the head is `head` times as wide, and never longer than half the arrow. */
export function makeArrows({ THREE, scene }: SceneContext, count: number, { radius = 0.014, head = 3.1, headLength = 0.13 } = {}): Arrows {
	const mat = () => new THREE.MeshLambertMaterial() /* white: every arrow brings its own colour */;
	const shaftGeo = new THREE.CylinderGeometry(1, 1, 1, 10).translate(0, 0.5, 0);
	const headGeo = new THREE.ConeGeometry(1, 1, 16).translate(0, 0.5, 0);
	const shafts = new THREE.InstancedMesh(shaftGeo, mat(), count);
	const heads = new THREE.InstancedMesh(headGeo, mat(), count);
	shafts.frustumCulled = heads.frustumCulled = false;
	const group = new THREE.Group();
	group.add(shafts, heads);
	scene.add(group);

	const up = new THREE.Vector3(0, 1, 0);
	const a = new THREE.Vector3();
	const d = new THREE.Vector3();
	const s = new THREE.Vector3();
	const q = new THREE.Quaternion();
	const m = new THREE.Matrix4();
	const none = new THREE.Matrix4().makeScale(0, 0, 0);
	return {
		group,
		set(i, from, to, color) {
			a.set(...(from as [number, number, number]));
			d.set(...(to as [number, number, number])).sub(a);
			const L = d.length();
			if (L < 0.012) {
				shafts.setMatrixAt(i, none);
				heads.setMatrixAt(i, none);
				return;
			}
			d.divideScalar(L);
			q.setFromUnitVectors(up, d);
			const hl = Math.min(headLength, L * 0.55);
			const w = Math.min(1, hl / headLength); // a short arrow is a small arrow, not a stubby one
			shafts.setMatrixAt(i, m.compose(a, q, s.set(radius * w, L - 0.9 * hl, radius * w)));
			heads.setMatrixAt(i, m.compose(a.addScaledVector(d, L - hl), q, s.set(radius * head * w, hl, radius * head * w)));
			shafts.setColorAt(i, color);
			heads.setColorAt(i, color);
		},
		commit() {
			for (const im of [shafts, heads]) {
				im.instanceMatrix.needsUpdate = true;
				if (im.instanceColor) im.instanceColor.needsUpdate = true;
			}
		}
	};
}
