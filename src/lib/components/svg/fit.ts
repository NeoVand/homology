/**
 * The size of a label of the UI font inside a disc of radius r (or a box of half-height r), so that
 * it has air around it: its ink reaches about 60% of the way from the centre to the edge.
 * Give the longest label a set of discs must hold, and they will all match.
 * Centre it with y={cy} dy="0.36em" and text-anchor="middle".
 */
export function fitLabel(r: number, label: string | number, max = 13): number {
	const chars = String(label).length;
	// half the diagonal of the ink, in em: a digit is about 0.63 wide and 0.73 high
	const reach = Math.hypot(0.315 * chars, 0.365);
	return Math.round(10 * Math.min(max, 1.12 * r, (0.61 * r) / reach)) / 10;
}
