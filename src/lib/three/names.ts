// Where to write a name beside a line in a picture, so that it touches nothing: used by figures whose view turns freely.

export interface Bar {
	/** the two ends, in pixels */
	a: [number, number];
	b: [number, number];
	/** half the thickness, in pixels */
	r: number;
}
export interface Box {
	x: number;
	y: number;
	w: number;
	h: number;
}

/** The gap between a box (given by its centre) and a thick line; 0 or less where they touch. */
export function gap(box: Box, bar: Bar): number {
	const [hw, hh] = [box.w / 2, box.h / 2];
	const [ax, ay, bx, by] = [bar.a[0] - box.x, bar.a[1] - box.y, bar.b[0] - box.x, bar.b[1] - box.y];
	// the part of the line inside the box, if any
	let [s0, s1] = [0, 1];
	for (const [p, d, h] of [
		[ax, bx - ax, hw],
		[ay, by - ay, hh]
	]) {
		if (Math.abs(d) < 1e-9) {
			if (Math.abs(p) > h) s1 = -1;
			continue;
		}
		const [u, v] = [(-h - p) / d, (h - p) / d];
		s0 = Math.max(s0, Math.min(u, v));
		s1 = Math.min(s1, Math.max(u, v));
	}
	if (s0 <= s1) return -bar.r;
	const outside = (x: number, y: number) => Math.hypot(Math.max(0, Math.abs(x) - hw), Math.max(0, Math.abs(y) - hh));
	const toLine = (x: number, y: number) => {
		const [dx, dy] = [bx - ax, by - ay];
		const s = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
		return Math.hypot(x - ax - s * dx, y - ay - s * dy);
	};
	return Math.min(outside(ax, ay), outside(bx, by), toLine(hw, hh), toLine(-hw, hh), toLine(hw, -hh), toLine(-hw, -hh)) - bar.r;
}

/**
 * The best free place for a name of the given size beside the bar `own`: near its middle, close to it, clear of all
 * `others` and of the names already `written`, inside `frame`. Null where there is none. A name that could be read as
 * another line's keeps nearer to its own line than to any other; one that cannot (its colour tells) may set `plain`.
 */
export function placeName(own: Bar, size: { w: number; h: number }, others: Bar[], written: Box[], frame: Box, plain = false, free = 7): Box | null {
	let best: Box | null = null;
	let least = Infinity;
	for (const s of [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8]) {
		const [x0, y0] = [own.a[0] + s * (own.b[0] - own.a[0]), own.a[1] + s * (own.b[1] - own.a[1])];
		for (let k = 0; k < 24; k++) {
			const [c, d] = [Math.cos((k * Math.PI) / 12), Math.sin((k * Math.PI) / 12)];
			for (let far = 10; far < 110; far += 3) {
				const cost = far + 50 * Math.abs(s - 0.5);
				if (cost >= least) break;
				const box = { x: x0 + far * c, y: y0 + far * d, ...size };
				if (Math.abs(box.x - frame.x) + size.w / 2 > frame.w / 2 || Math.abs(box.y - frame.y) + size.h / 2 > frame.h / 2) break;
				const near = gap(box, own);
				if (near < free || others.some((o) => gap(box, o) < (plain ? free : Math.max(free, near + 1)))) continue;
				if (written.some((w) => Math.abs(w.x - box.x) < (w.w + size.w) / 2 + free && Math.abs(w.y - box.y) < (w.h + size.h) / 2 + free)) continue;
				[best, least] = [box, cost];
				break;
			}
		}
	}
	return best;
}
