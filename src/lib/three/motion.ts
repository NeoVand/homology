// How things move in the book's films, for the figures that show the same scenes. A scene is a function of a
// clock; these say how far something has come at a moment of it. All of them start and stop gently.

export const TAU = Math.PI * 2;

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));

/** From 0 to 1, at rest at both ends (a quintic: no jump in the speed or in how it changes). */
export const ease = (x: number) => {
	x = clamp(x);
	return x * x * x * (x * (6 * x - 15) + 10);
};

export const lerp = (a: number, b: number, x: number) => a + (b - a) * x;

/** 0 before a, 1 after b, smooth in between. */
export const seg = (t: number, a: number, b: number) => ease((t - a) / (b - a));

/** The same at a steady speed. */
export const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a));

/** Comes in at a (taking d) and goes out at b (taking e). */
export const win = (t: number, a: number, b: number, d = 0.8, e = 0.8) => seg(t, a, a + d) * (1 - seg(t, b, b + e));

/** A smooth path through [time, value] pairs, at rest at both ends: no corners, and it never overshoots a value. */
export function key(t: number, path: [number, number][]): number {
	const n = path.length;
	if (t <= path[0][0]) return path[0][1];
	if (t >= path[n - 1][0]) return path[n - 1][1];
	// a monotone cubic: the speed at each point is the harmonic mean of the slopes on either side
	const d = path.slice(1).map((k, i) => (k[1] - path[i][1]) / (k[0] - path[i][0]));
	const m = path.map((_, i) => (i === 0 || i === n - 1 || d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
	let i = 0;
	while (t > path[i + 1][0]) i++;
	const h = path[i + 1][0] - path[i][0];
	const s = (t - path[i][0]) / h;
	const s2 = s * s;
	const s3 = s2 * s;
	return (2 * s3 - 3 * s2 + 1) * path[i][1] + (s3 - 2 * s2 + s) * h * m[i] + (3 * s2 - 2 * s3) * path[i + 1][1] + (s3 - s2) * h * m[i + 1];
}

/**
 * Something that follows where it is wanted: it sets off softly, arrives softly and never swings past. `quick` says
 * how soon (about 5 / quick seconds until it is there).
 */
export class Follow {
	v = 0;
	constructor(
		public x = 0,
		public quick = 7
	) {}
	/** One step towards the goal; true while it is on its way. With `still` (reduced motion) it is there at once. */
	step(goal: number, dt: number, still = false): boolean {
		if (this.x === goal && this.v === 0) return false;
		if (still) {
			[this.x, this.v] = [goal, 0];
			return true;
		}
		const q = this.quick;
		// a critically damped spring, solved exactly, so that a slow frame cannot make it jump
		const [d, e] = [this.x - goal, Math.exp(-q * dt)];
		const c = this.v + q * d;
		this.x = goal + (d + c * dt) * e;
		this.v = (this.v - q * c * dt) * e;
		if (Math.abs(this.x - goal) < 2e-4 && Math.abs(this.v) < 2e-3) [this.x, this.v] = [goal, 0];
		return true;
	}
	/** Be there now. */
	put(x: number) {
		[this.x, this.v] = [x, 0];
		return this;
	}
}

/** A clock that runs from where it is to a goal at a steady speed (use it with seg, win and key). */
export class Clock {
	constructor(public t = 0) {}
	step(goal: number, dt: number, still = false): boolean {
		if (this.t === goal) return false;
		this.t = still ? goal : this.t < goal ? Math.min(goal, this.t + dt) : Math.max(goal, this.t - dt);
		return true;
	}
}
