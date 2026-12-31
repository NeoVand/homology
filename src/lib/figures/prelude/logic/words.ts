// How far apart are two words? For words of the same length one counts the places where they differ. Richard Hamming used
// this distance in 1950 to find and repair mistakes in what a computer reads.

/** the letters of a word as one sees them: marks that belong to a letter stay with it */
export function letters(word: string): string[] {
	const w = word.trim().normalize('NFC');
	if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) return [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(w)].map((s) => s.segment);
	return [...w];
}

/** the places where two words of the same length differ, or null if their lengths are different */
export function differ(a: string, b: string): number[] | null {
	const x = letters(a.toLowerCase()),
		y = letters(b.toLowerCase());
	if (x.length !== y.length) return null;
	return x.flatMap((c, i) => (c === y[i] ? [] : [i]));
}

export const distance = (a: string, b: string): number | null => differ(a, b)?.length ?? null;
