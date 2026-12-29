// Glass that hides softly, from the fourth film. A sheet of glass that is still coming or going (k between 0 and 1)
// hides what stands behind it only as far as it is there itself: the lines behind it go out slowly instead of all at once.
import * as THREE from 'three';

/** Every line and wire in `root` that has been added so far. Call the function it returns once in every frame, after the lines have been set. */
export function veil(root: THREE.Object3D): (k: number) => void {
	const L: { from: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>; behind: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> }[] = [];
	root.traverse((o) => {
		const m = (o as THREE.Mesh).material as THREE.ShaderMaterial | undefined;
		if (!m?.uniforms?.uStrength) return;
		const from = o as (typeof L)[number]['from'];
		const n = m.clone();
		// (the same line in every respect, but drawn only where something stands in front of it)
		n.uniforms = { ...m.uniforms, uStrength: { value: 0 } };
		n.depthFunc = THREE.GreaterDepth;
		const behind = new THREE.Mesh(from.geometry, n);
		behind.frustumCulled = false;
		behind.renderOrder = from.renderOrder;
		behind.onBeforeRender = from.onBeforeRender;
		L.push({ from, behind });
	});
	for (const { from, behind } of L) from.parent!.add(behind);
	return (k) => {
		for (const { from, behind } of L) {
			behind.position.copy(from.position);
			behind.quaternion.copy(from.quaternion);
			behind.scale.copy(from.scale);
			behind.visible = from.visible && k > 0 && k < 0.999;
			behind.material.uniforms.uStrength.value = from.material.uniforms.uStrength.value * (1 - k);
		}
	};
}
