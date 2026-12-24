// Something that stands in space, turns with the reader's drag, and can be pressed flat: the faces round a
// corner of a solid (2.6.2), the cube of Cauchy's proof (2.6.3). While it is whole it turns like everything
// else in the scene. The flatter it lies, the more it is turned to face the reader, wherever they have gone;
// flat, it only leans a little as they drag, enough to see that it is flat, never so much that it is seen
// edge on. In between it goes from one to the other without a jump.
import * as THREE from 'three';

/** The rotation from a to b, the fraction s of the way, taking the way round that the signs of a and b say. */
export function slerpAlong(a: THREE.Quaternion, b: THREE.Quaternion, s: number, out: THREE.Quaternion): THREE.Quaternion {
	const d = Math.max(-1, Math.min(1, a.dot(b)));
	const w = Math.acos(d);
	const near = Math.sin(w) < 1e-4;
	const p = near ? 1 - s : Math.sin((1 - s) * w) / Math.sin(w);
	const q = near ? s : Math.sin(s * w) / Math.sin(w);
	return out.set(p * a.x + q * b.x, p * a.y + q * b.y, p * a.z + q * b.z, p * a.w + q * b.w).normalize();
}

/** Facing the camera, but leaning after the drag that has taken it away from `home`: by at most `lean` radians. */
export function facing(camera: THREE.Quaternion, home: THREE.Quaternion, lean: number, out: THREE.Quaternion): THREE.Quaternion {
	// how the camera sees a thing that has stayed where it was: turned by some angle about some axis. Lean about
	// the same axis by the sine of that angle, so that it comes back upright when the reader has gone right round;
	// but only to the side and up or down, since a sheet that also rolls looks as if it had slipped.
	out.copy(camera).invert().multiply(home);
	const k = lean * out.w;
	const [x, y] = [k * out.x, k * out.y];
	return out.set(x, y, 0, Math.sqrt(1 - x * x - y * y)).premultiply(camera);
}

export interface Presser {
	/** how the thing is turned (in the world) when it is pressed by s, from 0, as `whole`, to 1, flat with its +z towards the reader */
	at(s: number, whole: THREE.Quaternion, out: THREE.Quaternion): THREE.Quaternion;
	/** a different thing: forget which way round the last one went */
	reset(): void;
}

/** Call it in `setup`, while the camera is where "reset view" puts it. */
export function presser(camera: THREE.PerspectiveCamera, lean = 0.55): Presser {
	const home = camera.quaternion.clone();
	const a = new THREE.Quaternion();
	const b = new THREE.Quaternion();
	const a0 = new THREE.Quaternion();
	const b0 = new THREE.Quaternion();
	let fresh = true;
	return {
		at(s, whole, out) {
			a.copy(whole);
			facing(camera.quaternion, home, lean, b);
			// a rotation is a quaternion up to its sign: keep the signs from frame to frame, or it would jump to
			// the other way round in the middle of a drag; when nothing would show, take the shorter way again
			if (!fresh && a.dot(a0) < 0) a.set(-a.x, -a.y, -a.z, -a.w);
			if (fresh || s < 0.002 || s > 0.998 ? a.dot(b) < 0 : b.dot(b0) < 0) b.set(-b.x, -b.y, -b.z, -b.w);
			fresh = false;
			a0.copy(a);
			b0.copy(b);
			return slerpAlong(a, b, s, out);
		},
		reset() {
			fresh = true;
		}
	};
}
