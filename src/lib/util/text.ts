/**
 * Text as search compares it: lower case, without accents or Persian vowel
 * marks, with the zero-width non-joiner as a space and with one form of the
 * letters that Persian and Arabic keyboards type differently (ی/ي, ک/ك, ه/ة).
 * آ counts as ا, as in most Persian search boxes.
 */
export function norm(s: string): string {
	return s
		.normalize('NFD')
		.replace(/[\u0300-\u036f\u064b-\u0654\u0670\u0640\u2060\u2066-\u2069]/g, '')
		.normalize('NFC')
		.replace(/[يى]/g, 'ی')
		.replace(/ك/g, 'ک')
		.replace(/ة/g, 'ه')
		.replace(/[أإ]/g, 'ا')
		.replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x6f0))
		.replace(/\u200c/g, ' ')
		.toLowerCase();
}

/** Where an index files a term: from its first letter of the edition's own script (“2-cycle” goes with C, “K-نظریه” with ن). */
export function indexKey(term: string, fa: boolean): string {
	const s = norm(term);
	const at = fa ? s.search(/[ا-ی]/) : -1;
	const from = at >= 0 ? at : s.search(/[a-z]/);
	return from >= 0 ? s.slice(from) : '';
}
