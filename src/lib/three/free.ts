// A free place for a name among the lines and numbers of a picture (all in pixels).

/** a box round its centre */
export interface Box2 {
	x: number;
	y: number;
	w: number;
	h: number;
}
/** a line from (x, y) to (u, v), and how bad it is to stand on it (1 unless said otherwise) */
export type Line2 = [x: number, y: number, u: number, v: number, weight?: number];

/** The length of the piece of a line that lies inside a box. */
export function within([x, y, u, v]: Line2, b: Box2): number {
	let [from, to] = [0, 1];
	for (const [p, d, c, r] of [
		[x, u - x, b.x, b.w / 2],
		[y, v - y, b.y, b.h / 2]
	]) {
		if (Math.abs(d) < 1e-9) {
			if (Math.abs(p - c) >= r) return 0;
			continue;
		}
		const [s, t] = [(c - r - p) / d, (c + r - p) / d];
		from = Math.max(from, Math.min(s, t));
		to = Math.min(to, Math.max(s, t));
	}
	return Math.max(0, to - from) * Math.hypot(u - x, v - y);
}

/** How badly a box stands where it stands: on lines, on other names, or beyond the frame. */
export function trouble(b: Box2, o: { boxes?: Box2[]; lines?: Line2[]; W?: number; H?: number }): number {
	let bad = 0;
	for (const l of o.lines ?? []) bad += (l[4] ?? 1) * within(l, b);
	for (const c of o.boxes ?? []) bad += 0.3 * Math.max(0, (b.w + c.w) / 2 - Math.abs(b.x - c.x)) * Math.max(0, (b.h + c.h) / 2 - Math.abs(b.y - c.y));
	const past = (x: number, r: number, end: number) => Math.max(0, r + 3 - x, x + r + 3 - end);
	if (o.W) bad += 20 * past(b.x, b.w / 2, o.W);
	if (o.H) bad += 20 * past(b.y, b.h / 2, o.H);
	return bad;
}

/**
 * Which of the places is the best one: the first that is quite free, or the one with the least trouble. The place `now`
 * is kept as long as no other is clearly better, so a name does not jump to and fro.
 */
export function freePlace(places: Box2[], o: { boxes?: Box2[]; lines?: Line2[]; W?: number; H?: number }, now = -1): number {
	let [best, least] = [0, Infinity];
	places.forEach((b, i) => {
		const t = trouble(b, o) + 0.8 * i - (i === now ? 9 : 0);
		if (t < least) [best, least] = [i, t];
	});
	return best;
}
