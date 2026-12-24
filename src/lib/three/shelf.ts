// Several things side by side in one scene. The camera goes round when the reader drags, but each
// thing keeps its place on the plate and turns about its own centre, as if each had a scene to itself
// (for the price of one). Use a long lens (fov about 9), so that things at the side are not distorted.
import type * as THREE_NS from 'three';
import type { LabelHandle, SceneContext } from '$lib/components/three/Scene3D.svelte';

export interface Place {
	/** where the centre stands on the plate: 0 to 1 from the left and from the top */
	x: number;
	y: number;
	/** pixels for one unit of length */
	size: number;
}

export function shelf(ctx: SceneContext, n: number, layout: (width: number, height: number) => Place[]) {
	const { THREE, scene, camera, container } = ctx;
	const slots = Array.from({ length: n }, () => new THREE.Group());
	scene.add(...slots);
	const labels: { h: LabelHandle; slot: number; at: THREE_NS.Vector3; out?: THREE_NS.Vector3 }[] = [];
	const right = new THREE.Vector3();
	const up = new THREE.Vector3();
	const ahead = new THREE.Vector3();
	const there = new THREE.Vector3();
	const target = new THREE.Vector3();

	/** put everything in its place: call it from the scene's `update` (userData.turn turns a slot about the vertical, labels and all) */
	function update() {
		const w = container.clientWidth || 1;
		const h = container.clientHeight || 1;
		if (ctx.controls) target.copy(ctx.controls.target);
		const unit = (2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.distanceTo(target)) / h; // world length of a pixel
		right.setFromMatrixColumn(camera.matrixWorld, 0);
		up.setFromMatrixColumn(camera.matrixWorld, 1);
		camera.getWorldDirection(ahead);
		layout(w, h).forEach((p, i) => {
			const g = slots[i];
			g.position
				.copy(target)
				.addScaledVector(right, (p.x - 0.5) * w * unit)
				.addScaledVector(up, (0.5 - p.y) * h * unit);
			g.scale.setScalar(p.size * unit);
			// seen as if it stood in the middle, not from the side
			g.quaternion.setFromUnitVectors(ahead, there.copy(g.position).sub(camera.position).normalize());
			if (g.userData.turn) g.rotateY(g.userData.turn);
			g.updateMatrixWorld(true);
		});
		for (const l of labels) {
			slots[l.slot].localToWorld(l.h.position.copy(l.at));
			if (l.out && l.h.normal) l.h.normal.copy(l.out).applyQuaternion(slots[l.slot].quaternion);
		}
		return false;
	}

	/** a label that stays with a point of the thing in a slot (with `out`, it fades when it is turned away) */
	function label(slot: number, at: [number, number, number], html: string, o: { className?: string; out?: [number, number, number] } = {}) {
		const h = ctx.label([0, 0, 0], html, { className: o.className, normal: o.out });
		labels.push({ h, slot, at: new THREE.Vector3(...at), out: o.out && new THREE.Vector3(...o.out).normalize() });
		return h;
	}
	return { slots, label, update };
}
