// Cut and paste on a polygon whose edges are glued in pairs. A move cuts the
// polygon along a chord from one corner to another (the chord gets a new letter,
// and both sides of the cut keep it), then glues the two pieces along a letter
// that has one copy in each. The surface never changes, only the word.
//
// Corners v0, v1, … run anticlockwise and edge i goes from v_i to v_{i+1}.

export interface Edge {
	l: string;
	/** +1 if the arrow runs anticlockwise round the polygon, −1 if clockwise */
	e: 1 | -1;
}
export type Word = Edge[];

export interface Move {
	/** the cut runs from corner p to corner q */
	p: number;
	q: number;
	/** the letter of the cut */
	cut: string;
	/** the letter along which the pieces are glued again */
	glue: string;
}

/** "aba'b'" → a b a⁻¹ b⁻¹ */
export function parse(s: string): Word {
	const out: Word = [];
	for (const c of s) {
		if (c === "'") out[out.length - 1].e = -1;
		else out.push({ l: c, e: 1 });
	}
	return out;
}
export const show = (w: Word) => w.map((x) => x.l + (x.e < 0 ? "'" : '')).join('');

const inverse = (w: Word): Word => w.map((x) => ({ l: x.l, e: -x.e as 1 | -1 })).reverse();

/** One of the two pieces: its corners (indices into the polygon) and its edges, both anticlockwise; the last edge is the cut. */
export interface Piece {
	corners: number[];
	edges: Edge[];
}

export function cut(w: Word, m: Move): [Piece, Piece] {
	const n = w.length;
	const run = (a: number, b: number) => {
		const corners = [a];
		const edges: Edge[] = [];
		for (let i = a; i !== b; i = (i + 1) % n) {
			edges.push(w[i]);
			corners.push((i + 1) % n);
		}
		return { corners, edges };
	};
	const one = run(m.p, m.q);
	const two = run(m.q, m.p);
	one.edges.push({ l: m.cut, e: -1 }); // walked back from q to p
	two.edges.push({ l: m.cut, e: 1 });
	return [one, two];
}

export interface Glued {
	word: Word;
	/** the piece that stays where it is, and the one that moves */
	fixed: Piece;
	moving: Piece;
	/** where the glued letter sits in each piece */
	iFixed: number;
	iMoving: number;
	/** the moving piece must be turned over (the two copies run the same way round) */
	flip: boolean;
	/**
	 * the corners of the new polygon, starting where the new word starts: each is a
	 * corner of the fixed piece ('f') or of the moving one ('m'), by its place in that piece
	 */
	corners: { from: 'f' | 'm'; i: number }[];
}

export function apply(w: Word, m: Move): Glued {
	const pieces = cut(w, m);
	const at = pieces.map((p) => p.edges.findIndex((x) => x.l === m.glue));
	if (at[0] < 0 || at[1] < 0) throw new Error(`the letter ${m.glue} needs one copy in each piece`);
	// the larger piece stays; of two equal ones, the second
	const k = pieces[0].edges.length > pieces[1].edges.length ? 0 : 1;
	const fixed = pieces[k];
	const moving = pieces[1 - k];
	const iFixed = at[k];
	const iMoving = at[1 - k];
	const nf = fixed.edges.length;
	const nm = moving.edges.length;
	const flip = fixed.edges[iFixed].e === moving.edges[iMoving].e;
	const word: Word = [];
	const corners: Glued['corners'] = [];
	// round the fixed piece, from the end of the glued edge to its beginning …
	for (let s = 1; s < nf; s++) {
		const i = (iFixed + s) % nf;
		corners.push({ from: 'f', i });
		word.push(fixed.edges[i]);
	}
	// … then round the moving piece, back to where we began
	const rest: Word = [];
	for (let s = 1; s < nm; s++) rest.push(moving.edges[(iMoving + s) % nm]);
	word.push(...(flip ? inverse(rest) : rest));
	corners.push({ from: 'f', i: iFixed });
	for (let s = 1; s < nm - 1; s++) corners.push({ from: 'm', i: flip ? (iMoving - s + nm) % nm : (iMoving + 1 + s) % nm });
	return { word, fixed, moving, iFixed, iMoving, flip, corners };
}

/** The number of points that the corners make once the edges are glued. */
export function cornerClasses(w: Word): number {
	const n = w.length;
	const parent = Array.from({ length: n }, (_, i) => i);
	const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i])));
	for (let i = 0; i < n; i++)
		for (let j = i + 1; j < n; j++) {
			if (w[i].l !== w[j].l) continue;
			const [ti, hi] = w[i].e > 0 ? [i, (i + 1) % n] : [(i + 1) % n, i];
			const [tj, hj] = w[j].e > 0 ? [j, (j + 1) % n] : [(j + 1) % n, j];
			parent[find(ti)] = find(tj);
			parent[find(hi)] = find(hj);
		}
	return new Set(parent.map((_, i) => find(i))).size;
}
export const chi = (w: Word) => cornerClasses(w) - w.length / 2 + 1;
export const orientable = (w: Word) => w.every((x, i) => w.every((y, j) => i === j || x.l !== y.l || x.e !== y.e));

// ── the two stories told in the figure ──────────────────────────────────────

/** K: one move turns abab⁻¹ into two cross-caps. */
export const kleinStory: { start: Word; moves: Move[] } = {
	start: parse("abab'"),
	moves: [{ p: 1, q: 3, cut: 'c', glue: 'a' }]
};

/** Dyck’s theorem: a handle beside a cross-cap becomes three cross-caps. */
export const dyckStory: { start: Word; moves: Move[] } = (() => {
	const start = parse("aba'b'cc");
	const moves: Move[] = [{ p: 5, q: 2, cut: 'd', glue: 'c' }];
	let w = apply(start, moves[0]).word;
	// then gather the letters that run the same way round, one after another: cut from head to head
	for (const [glue, name] of [
		['a', 'e'],
		['b', 'f'],
		['d', 'g']
	]) {
		const [i, j] = w.map((x, k) => (x.l === glue ? k : -1)).filter((k) => k >= 0);
		const head = (k: number) => (w[k].e > 0 ? (k + 1) % w.length : k);
		const m: Move = { p: head(i), q: head(j), cut: name, glue };
		moves.push(m);
		w = apply(w, m).word;
	}
	return { start, moves };
})();

/** All the words of a story, from the first to the last. */
export function words(s: { start: Word; moves: Move[] }): Word[] {
	const out = [s.start];
	for (const m of s.moves) out.push(apply(out[out.length - 1], m).word);
	return out;
}

/** Is the word, read round the polygon, made of pairs xx (cross-caps)? */
export function crossCaps(w: Word): number | null {
	const n = w.length;
	for (const s of [0, 1]) {
		let ok = n % 2 === 0;
		for (let i = 0; i < n && ok; i += 2) {
			const x = w[(s + i) % n];
			const y = w[(s + i + 1) % n];
			ok = x.l === y.l && x.e === y.e;
		}
		if (ok) return n / 2;
	}
	return null;
}
