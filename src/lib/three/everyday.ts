// Everyday things in the book's glass: a mug, trousers and a T-shirt, as surfaces
// joined smoothly from simple parts (see implicit.ts).
import * as THREE from 'three';
import { meshField, smax, smin, type Cut, type Field, type ImplicitMesh } from './implicit';

const { clamp, lerp, smoothstep } = THREE.MathUtils;
const turn = (y: number, x: number) => Math.atan2(y, x) / (2 * Math.PI) + 0.5;

// ── the mug ────────────────────────────────────────────────────────────────
// the same mug that melts into a doughnut in §2.1 (cupShader.ts, uT = 0)

/** centre, radii and stretch of the handle's ring */
export const mugHandle = { x: 1.25, y: 0.04, R: 0.47, r: 0.115, tall: 1.3 };

function roundCylinder(x: number, y: number, z: number, r: number, h: number, rr: number) {
	const dx = Math.hypot(x, z) - r + rr;
	const dy = Math.abs(y) - h + rr;
	return Math.min(Math.max(dx, dy), 0) + Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) - rr;
}

export const mugField: Field = (x, y, z) => {
	const H = mugHandle;
	const body = smax(roundCylinder(x, y, z, 0.95, 1.05, 0.07), -roundCylinder(x, y - 0.19, z, 0.85, 1.05, 0.08), 0.04);
	const ring = (Math.hypot(Math.hypot(x - H.x, (y - H.y) / H.tall) - H.R, z) - H.r) * 0.8;
	// only the part of the ring outside the wall
	return smin(body, Math.max(ring, 0.91 - x), 0.06);
};

/** charts of the mug */
export const MUG = { wall: 0, flat: 1, handle: 2, inside: 3, floor: 4 };

export function mug(cell = 0.036): ImplicitMesh {
	const H = mugHandle;
	return meshField(mugField, {
		min: [-1.04, -1.14, -1.04],
		max: [1.94, 1.14, 1.04],
		cell,
		chart(p, n) {
			const rho = Math.hypot(p.x, p.z);
			if (rho > 0.975) return MUG.handle;
			const within = rho < 0.9 && p.y > -0.95;
			if (within && p.y < 1.02) return n.y > 0.7 ? MUG.floor : MUG.inside;
			return Math.abs(n.y) > 0.7 ? MUG.flat : MUG.wall;
		},
		// upright lines and level rings on the wall, spokes and rings on what is flat, rings and lengthwise lines on the handle
		uv(p, c) {
			if (c === MUG.handle) {
				const q = (p.y - H.y) / H.tall;
				return [turn(q, p.x - H.x), turn(p.z, Math.hypot(p.x - H.x, q) - H.R) * 0.5];
			}
			const rho = Math.hypot(p.x, p.z);
			return [turn(p.z, p.x), c === MUG.flat || c === MUG.floor ? rho / 2.4 : (p.y + 1.05) / 2.4];
		},
		turns: (c) => [true, c === MUG.handle]
	});
}

/**
 * A loop drawn on the ceramic round the hole of the handle: from the middle of the
 * hole, look outward in every direction until the mug is almost reached.
 */
export function mugHoleLoop(gap = 0.05, n = 96): THREE.Vector3[] {
	const out: THREE.Vector3[] = [];
	const cx = mugHandle.x + 0.02;
	for (let i = 0; i < n; i++) {
		const a = (i / n) * 2 * Math.PI;
		let s = 0.02;
		for (let k = 0; k < 60; k++) s += Math.max(0, mugField(cx + s * Math.cos(a), mugHandle.y + s * Math.sin(a), 0) - gap) * 0.8;
		out.push(new THREE.Vector3(cx + s * Math.cos(a), mugHandle.y + s * Math.sin(a), 0));
	}
	return out;
}

// ── trousers ───────────────────────────────────────────────────────────────

const trousersField: Field = (x, y, z) => {
	// two legs, apart at the cuffs, that merge above the crotch into one oval
	const up = clamp((y + 1.6) / 3.2, 0, 1); // 0 at the cuffs, 1 at the waist
	const c = lerp(0.62, 0.3, smoothstep(up, 0.05, 0.85));
	const r = lerp(0.3, 0.47, smoothstep(up, 0.1, 0.8));
	const k = lerp(0.1, 0.5, smoothstep(up, 0.42, 0.95));
	const leg = (s: number) => (Math.hypot(x - s * c, z * 1.08) - r) * 0.92;
	return smin(leg(-1), leg(1), k) + 0.1 * smoothstep(up, 0.5, 1);
};

export function trousers(cell = 0.05): ImplicitMesh {
	return meshField(trousersField, {
		min: [-1.2, -1.75, -0.8],
		max: [1.2, 1.75, 0.8],
		cell,
		cuts: [
			{ n: new THREE.Vector3(0, 1, 0), d: 1.55 },
			{ n: new THREE.Vector3(0, -1, 0), d: 1.55 }
		],
		chart: (p) => (p.y > -0.15 ? 0 : p.x < 0 ? 1 : 2),
		uv(p, c) {
			const up = clamp((p.y + 1.6) / 3.2, 0, 1);
			const x0 = c === 0 ? 0 : (c === 1 ? -1 : 1) * lerp(0.62, 0.3, smoothstep(up, 0.05, 0.85));
			return [turn(p.z, p.x - x0) * (c === 0 ? 1 : 0.5), (p.y + 1.55) / 3.1];
		},
		turns: (c) => [c === 0, false]
	});
}

// ── a T-shirt ──────────────────────────────────────────────────────────────

/** direction in which the right sleeve runs, and where it starts */
const SLEEVE = { x: 0.62, y: 0.62, dx: 0.8, dy: -0.6 };

const shirtField: Field = (x, y, z) => {
	const ax = Math.abs(x);
	// the body: an oval tube, closed above by sloping shoulders
	const wide = Math.hypot(x / 0.84, z / 0.46);
	const body = (wide - 1) * 0.5;
	const shoulders = (y - 1.16 + 0.32 * ax) * 0.92;
	let f = smax(body, shoulders, 0.22);
	// a sleeve: a slightly flattened tube
	const px = ax - SLEEVE.x;
	const py = y - SLEEVE.y;
	const along = px * SLEEVE.dx + py * SLEEVE.dy;
	const across = -px * SLEEVE.dy + py * SLEEVE.dx;
	const sleeve = smax((Math.hypot(across / 0.34, z / 0.33) - 1) * 0.33, -along - 0.05, 0.15);
	f = smin(f, sleeve, 0.16);
	// the neck: a short upright tube
	const neck = Math.max(Math.hypot(x / 0.36, z / 0.3) * 0.32 - 0.32, 0.6 - y);
	return smin(f, neck, 0.1);
};

export function shirt(cell = 0.05): ImplicitMesh {
	const out = (s: number): Cut => ({
		n: new THREE.Vector3(s * SLEEVE.dx, SLEEVE.dy, 0),
		d: SLEEVE.x * SLEEVE.dx + SLEEVE.y * SLEEVE.dy + 0.82,
		where: (p) => s * p.x > 0.95
	});
	return meshField(shirtField, {
		min: [-2.0, -1.7, -0.75],
		max: [2.0, 1.55, 0.75],
		cell,
		cuts: [{ n: new THREE.Vector3(0, 1, 0), d: 1.24 }, out(-1), out(1), { n: new THREE.Vector3(0, -1, 0), d: 1.5 }],
		chart: (p) => (Math.abs(p.x) > 0.92 - 0.12 * p.y ? 1 : 0),
		uv(p, c) {
			if (c === 0) return [turn(p.z / 0.46, p.x / 0.84), (p.y + 1.5) / 3];
			const px = Math.abs(p.x) - SLEEVE.x;
			const py = p.y - SLEEVE.y;
			return [turn(p.z, -px * SLEEVE.dy + py * SLEEVE.dx) * 0.5, (px * SLEEVE.dx + py * SLEEVE.dy) / 3];
		},
		turns: (c) => [c === 0, false]
	});
}
