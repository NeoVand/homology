// A solid arrow as one SVG path: a shaft of width w and a head that grows with it,
// so that a thick arrow keeps a clear point.
export function arrowPath(x1: number, y1: number, x2: number, y2: number, w: number): string {
	const L = Math.hypot(x2 - x1, y2 - y1) || 1;
	const ux = (x2 - x1) / L;
	const uy = (y2 - y1) / L;
	const head = Math.min(0.55 * L, 7 + 1.5 * w);
	const half = 2.8 + 0.95 * w;
	const s = w / 2;
	const at = (d: number, side: number) => `${(x1 + ux * d - uy * side).toFixed(2)} ${(y1 + uy * d + ux * side).toFixed(2)}`;
	const neck = L - head;
	return `M ${at(0, s)} L ${at(neck + 0.18 * head, s)} L ${at(neck, half)} L ${at(L, 0)} L ${at(neck, -half)} L ${at(neck + 0.18 * head, -s)} L ${at(0, -s)} Z`;
}
