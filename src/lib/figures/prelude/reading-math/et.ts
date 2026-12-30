// The Latin word “et”, written five times, faster and faster, until a cross is left (the strokes of the seventh film).
// Every stroke is a list of points that a pen goes through; the first number of a word is where on the line it stands.
type P = [number, number];
export const ET: [x: number, strokes: P[][], start: number, time: number][] = [
	[-2.95, [[[0.04, 0.34], [0.26, 0.4], [0.36, 0.58], [0.22, 0.7], [0.07, 0.52], [0.06, 0.24], [0.22, 0.06], [0.42, 0.14]], [[0.66, 1.02], [0.62, 0.55], [0.62, 0.16], [0.74, 0.04], [0.9, 0.14]], [[0.5, 0.66], [0.7, 0.69], [0.92, 0.68]]], 0.2, 1.4],
	[-1.62, [[[0.04, 0.34], [0.26, 0.42], [0.34, 0.6], [0.2, 0.7], [0.06, 0.5], [0.1, 0.18], [0.3, 0.08], [0.5, 0.34], [0.58, 0.98], [0.54, 0.4], [0.58, 0.1], [0.8, 0.12]], [[0.38, 0.62], [0.84, 0.66]]], 1.8, 1.1],
	[-0.34, [[[0.08, 0.4], [0.3, 0.56], [0.24, 0.72], [0.08, 0.52], [0.2, 0.2], [0.42, 0.46], [0.5, 0.96], [0.46, 0.38], [0.5, 0.08]], [[0.2, 0.58], [0.8, 0.62]]], 3.05, 0.8],
	[0.82, [[[0.16, 0.44], [0.32, 0.62], [0.42, 0.94], [0.42, 0.5], [0.42, 0.06]], [[0.1, 0.52], [0.76, 0.54]]], 4.0, 0.6],
	[1.92, [[[0.42, 0.94], [0.42, 0.5], [0.42, 0.06]], [[0.02, 0.5], [0.42, 0.5], [0.82, 0.5]]], 4.75, 0.55]
];

/** a smooth curve through the points (Catmull–Rom) */
function curve(p: P[]): string {
	const at = (i: number) => p[Math.max(0, Math.min(p.length - 1, i))];
	const f = (x: number) => x.toFixed(3);
	let d = `M${f(p[0][0])} ${f(p[0][1])}`;
	for (let i = 0; i + 1 < p.length; i++) {
		const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
		d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
	}
	return d;
}
/** the strokes as paths for a drawing in which y runs down, each with the moment at which the pen begins it and how long it takes */
export function hand(words: typeof ET, size = 1.12): { d: string; late: number; time: number }[] {
	return words.flatMap(([x, strokes, start, time]) => {
		const long = strokes.map((s) => s.length);
		const all = long.reduce((a, b) => a + b, 0);
		let t = start;
		return strokes.map((s, i) => {
			const own = (time * long[i]) / all;
			const out = { d: curve(s.map(([a, b]): P => [x + a * size, 0.62 - b * size])), late: +t.toFixed(3), time: +(0.9 * own).toFixed(3) };
			t += own;
			return out;
		});
	});
}
