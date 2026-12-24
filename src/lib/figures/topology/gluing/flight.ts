// The flight on a glued square: the ship's state and what happens to it at an edge. Drawn on the square by
// FlatTorusGame and on the glued surface by FlightSurface.

export type FlightMode = 'torus' | 'klein' | 'rp2';

/** position in the square [0, 1)² (y up), heading, velocity, and whether the ship is its own mirror image */
export interface Ship {
	x: number;
	y: number;
	a: number;
	vx: number;
	vy: number;
	mir: boolean;
}

export interface TrailPoint {
	x: number;
	y: number;
	/** the ship crossed an edge just before this point, so the square's picture of the trail has a gap here */
	brk: boolean;
	/** when it was there, in seconds */
	t: number;
}

/** which gluings flip the ship: bottom with top (x ↦ 1 − x), left with right (y ↦ 1 − y); as in morphs.ts */
export const flipsTB: Record<FlightMode, boolean> = { torus: false, klein: true, rp2: true };
export const flipsLR: Record<FlightMode, boolean> = { torus: false, klein: false, rp2: true };

/** moves the ship along its velocity for dt seconds, through the edges of the square; says whether it crossed one */
export function fly(s: Ship, mode: FlightMode, dt: number): boolean {
	s.x += s.vx * dt;
	s.y += s.vy * dt;
	let crossed = false;
	if (s.x >= 1 || s.x < 0) {
		s.x -= Math.floor(s.x);
		if (flipsLR[mode]) {
			s.y = 1 - s.y;
			s.vy = -s.vy;
			s.a = -s.a;
			s.mir = !s.mir;
		}
		crossed = true;
	}
	if (s.y >= 1 || s.y < 0) {
		s.y -= Math.floor(s.y);
		if (flipsTB[mode]) {
			s.x = 1 - s.x;
			s.vx = -s.vx;
			s.a = Math.PI - s.a;
			s.mir = !s.mir;
		}
		crossed = true;
	}
	return crossed;
}
