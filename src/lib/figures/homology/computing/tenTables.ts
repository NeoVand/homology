// The ten boundary matrices of the ten-dimensional sphere with twelve corners: every set of at most eleven of the
// twelve corners is a simplex. Rows and columns stand in dictionary order, and every entry is in its true place.
// (From the first film, scene "matrix".)

export const CORNERS = 12;
/** the dimension of the sphere, and the number of its matrices */
export const DIM = CORNERS - 2;

/** all sets of `size` corners, in dictionary order */
export function sets(size: number, n = CORNERS): number[][] {
	const out: number[][] = [];
	const go = (a: number[], from: number) => {
		if (a.length === size) {
			out.push(a);
			return;
		}
		for (let v = from; v < n; v++) go([...a, v], v + 1);
	};
	go([], 0);
	return out;
}

export const choose = (n: number, k: number): number => (k < 0 || k > n ? 0 : k === 0 ? 1 : (choose(n, k - 1) * (n - k + 1)) / k);

export interface Table {
	/** this is the matrix of ∂ₖ */
	k: number;
	rows: number;
	cols: number;
	/** the simplex of each column */
	simplices: number[][];
	/** for each column its entries: row, and +1 or −1. The m-th one belongs to the face without the m-th corner. */
	entries: [number, 1 | -1][][];
	rank: number;
}

export function table(k: number): Table {
	const simplices = sets(k + 1);
	const faces = sets(k);
	const row = new Map(faces.map((f, i) => [f.join(), i]));
	return {
		k,
		rows: faces.length,
		cols: simplices.length,
		simplices,
		entries: simplices.map((s) => s.map((_, m) => [row.get(s.filter((_v, l) => l !== m).join())!, m % 2 ? -1 : 1])),
		// the columns of the simplices that contain corner 0 are independent, and all others depend on them (checked in the test)
		rank: choose(CORNERS - 1, k)
	};
}

/** the k-simplices, and the Betti number that the ranks leave over */
export const count = (k: number) => (k < 0 || k > DIM ? 0 : choose(CORNERS, k + 1));
export const rank = (k: number) => (k < 1 || k > DIM ? 0 : choose(CORNERS - 1, k));
export const betti = (k: number) => count(k) - rank(k) - rank(k + 1);

/** The side on which n rows or columns are drawn: large tables are packed more closely, or the small ones would vanish. */
const side = (n: number) => 2.36 * Math.pow(n, 0.7);
export interface Place {
	k: number;
	x: number;
	y: number;
	w: number;
	h: number;
	/** where the line of names below this row of tables begins */
	foot: number;
}
/** All ten tables in one row, or in two on a narrow page, in a frame of the given width. Each has room for its name below. */
export function arrange(width: number, twoRows: boolean, name = 34): { places: Place[]; height: number } {
	const lines = twoRows ? [[1, 2, 3, 4, 5], [6, 7, 8, 9, 10]] : [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]];
	const size = (k: number) => [side(choose(CORNERS, k + 1)), side(choose(CORNERS, k))];
	const gap = twoRows ? 30 : 26;
	const long = Math.max(...lines.map((l) => l.reduce((s, k) => s + Math.max(size(k)[0], 60), 0) + gap * (l.length - 1)));
	const scale = (width - 8) / long; // (the frames stand out a little)
	const places: Place[] = [];
	let y = 4; // (room for the frames)
	for (const l of lines) {
		const high = Math.max(...l.map((k) => size(k)[1])) * scale;
		let x = (width - (l.reduce((s, k) => s + Math.max(size(k)[0], 60), 0) + gap * (l.length - 1)) * scale) / 2;
		for (const k of l) {
			const [w, h] = size(k).map((s) => s * scale);
			const room = Math.max(w, 60 * scale);
			places.push({ k, x: x + (room - w) / 2, y: y + (high - h) / 2, w, h, foot: y + high });
			x += room + gap * scale;
		}
		y += high + name;
	}
	return { places, height: y };
}
