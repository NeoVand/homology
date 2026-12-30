// only for looking: the three heads in the light of the lantern
import { THREE, type Shot, lerp, pond, on, W, V } from './kit';
import { rig } from '../v4/river';
import { face } from './head';
export const shots: Record<string, Shot> = {
	faces: { a: 0, b: 10, make(s) {
		const R = rig(), g = new THREE.Group(); s.add(g); R.uL.value[0].set(0.9, 0.35, 0.35, 1.1); R.uC.value[0].set(3.6, 3.0, 2.3); R.uL.value[1].set(-1.2, 1.0, -0.6, 2); R.uC.value[1].set(0.25, 0.38, 0.95);
		const H = (['walker', 'elder', 'rower'] as const).map((k, i) => { const q = new THREE.Group(); q.position.set(0, 0, (i - 1) * -0.215); face(R, k, q, 10); g.add(q); return q; });
		s.on((t) => { H.forEach((q) => (q.rotation.y = lerp(1.6, -1.6, t / 10))); s.orbit(90, 3, 0.86, [0, 0.080, 0]); s.cam.near = 0.05; s.cam.updateProjectionMatrix(); });
	} },
	near: { a: 0, b: 60, make(s) {
		const P = pond({}); s.add(P.g);
		s.on((t) => { const c = Math.floor(t / 10), u = t % 10, p = on(0.02 * (u - 5) + (c === 3 ? 1.4 : -0.10), W);
			if (c === 0) s.orbit(lerp(-80, -20, u / 10), 9, 2.3, [4.0, 0.40, 0.0]); /* the bench */
			if (c === 1) s.orbit(lerp(-130, -50, u / 10), 6, 2.0, [p.x, 0.52, p.z]);
			if (c === 2) s.orbit(lerp(30, 100, u / 10), 9, 2.6, [0, 0.36, 0]);
			if (c === 3) s.orbit(lerp(-70, 10, u / 10), 6, 1.0, [4.0, 0.52, -0.05]);
			if (c === 4) s.orbit(lerp(110, 250, u / 10), 1, 1.0, [p.x, 0.70, p.z]);
			if (c === 5) s.orbit(lerp(-20, 100, u / 10), 6, 1.2, [0, 0.42, 0]);
			s.cam.near = 0.05; s.cam.updateProjectionMatrix();
			P.at(t, { k: 1, who: { p: [p.x, -p.z], dir: c === 0 ? 0 : Math.PI / 2, ph: t / 0.8, go: c === 1 || c === 4 ? 1 : 0, up: 0 }, sit: 0.2, boat: { a: 0.4, lamp: 1, len: 2.6 } }); });
	} },
	/* the same angles as in the drawings art/bench1.png and boat1.png */ pair: { a: 0, b: 20, make(s) {
		const P = pond({}); s.add(P.g);
		s.on((t) => { const c = Math.floor(t / 10), p = V(3.36, 0, 0.10);
			if (c === 0) s.orbit(-27, 7.5, 2.45, [3.98, 0.415, 0.02]); else s.orbit(97, 6, 2.15, [0.22, 0.36, 0]);
			s.cam.near = 0.05; s.cam.updateProjectionMatrix();
			P.at(t, { k: 1, who: { p: [p.x, -p.z], dir: 0.25, ph: 0, go: 0, up: 0, turn: c === 0 ? -0.75 : 0 }, sit: 0.30, boat: { a: 0, lamp: 1, len: 2.6 } }); });
	} }
};
