// the first shot of the film: a surface that bends, and its curvature
import { type Shot, key, seg, lerp } from './eng';
import { kglass } from './kglass';
export const shots: Record<string, Shot> = {
	bend: {
		a: 0, b: 5.01,
		make(s) {
			const { mesh, mat, shape } = kglass(s);
			s.on((t) => { shape(key(t, [[-0.6, 0.12], [2.4, 0.46], [5.2, 0.6]]), 0.55 * t + 3.4); mat.uniforms.uTime.value = t; mat.uniforms.s.value = seg(t, 0.7, 2.6); mesh.rotation.set(0.14, 0.26 * t + 0.5, 0); mesh.position.set(0, 0.12, 0); mesh.scale.setScalar(lerp(1.0, 1.06, t / 5)); s.orbit(0, 14, 10.2, [0, 0, 0]); });
		}
	}
};
