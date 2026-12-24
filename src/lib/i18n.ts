// The book exists in two languages: English at / and Persian at /fa/. The
// address decides the language, nothing else does: every page of either
// edition can be linked to, prerendered and indexed on its own.
//
//   t('Clear', 'پاک کردن')     the string for the current language
//   isFa()                      true in the Persian edition; for whole blocks of
//                               markup:  {#if isFa()} … {:else} … {/if}
//   num(3)                      "3", or "۳" in the Persian edition
//
// These functions read reactive state, so call them where the text is used (in
// the template, in a $derived or in a function), not once at module level.
import { browser } from '$app/environment';
import { page } from '$app/state';

export type Lang = 'en' | 'fa';

/** The language of a route id ("/fa/(book)/…") or of a base-relative path ("/fa/…"). */
export function langOfRoute(route: string | null | undefined): Lang {
	return /^\/fa(\/|$)/.test(route ?? '') ? 'fa' : 'en';
}

// While prerendering there is no global page state, so the root layout (and the
// JSON endpoints) say which language they are about to render. Rendering is
// synchronous, so nothing can change it in between.
let serverLang: Lang = 'en';
export function setServerLang(lang: Lang) {
	serverLang = lang;
}

export function lang(): Lang {
	return browser ? langOfRoute(page.route.id) : serverLang;
}

export function isFa(): boolean {
	return lang() === 'fa';
}

/** The string for the current language. */
export function t(en: string, fa: string): string {
	return isFa() ? keepDimension(fa) : en;
}

/**
 * "۲-خمینه" stays on one line: a line that ended after the hyphen would seem to
 * end in "−۲". (An invisible word joiner; the pages' markup gets the same in
 * katex/preprocess.js.)
 */
export function keepDimension(s: string): string {
	return s.includes('-') ? s.replace(/([۰-۹])-(?=[\u0620-\u06d3])/g, '$1-\u2060') : s;
}

/** "2.2.1" → "۲.۲.۱". Data files call this while they load, so it leans on no constant of this file. */
export function faDigits(s: string | number): string {
	return String(s).replace(/\d/g, (d) => String.fromCharCode(0x06f0 + +d));
}

/**
 * A number, or a label made of numbers such as "2.2.1", written with the digits
 * of the current language. Numbers get the Persian decimal separator (۱٫۵);
 * labels keep their dots.
 */
export function num(x: string | number): string {
	if (!isFa()) return String(x);
	// a string keeps its point: it may be the number of a chapter, "3.5"
	const s = faDigits(typeof x === 'string' ? x : String(x).replace('.', '٫'));
	// an isolate keeps the minus sign on the left of its number inside Persian text
	return /^[-−]/.test(s) ? `\u2066−${s.slice(1)}\u2069` : s;
}

/**
 * Formulas typed as plain characters inside a Persian sentence, "φ(∂σ)" say,
 * each wrapped in an invisible left-to-right isolate: without it the browser
 * may move their brackets and signs to the wrong side. Sums of bare numbers,
 * "−1 + 2 − 1 = 0", would be turned round altogether, and are wrapped too.
 */
export function isolateMath(s: string): string {
	return s.replace(/[^\u0600-\u06ff\u200c«»]+/g, (run) => {
		if (!/[A-Za-z\u0370-\u03ff\u2100-\u214f\u2202]/.test(run)) return run.replace(/−?\d+(?:\.\d+)?(?: ?[−+=×·] ?−?\d+(?:\.\d+)?)+/g, '\u2066$&\u2069');
		let [, before, core, after] = /^([\s)\]:,.;]*)([\s\S]*?)([\s(\[:,.;\-–…]*)$/.exec(run)!;
		// a bracket whose partner stands among the Persian words belongs to them: "(ضلع‌های a)"
		// (all kinds counted together, since [0, 1) is a formula too)
		const depth = () => core.split(/[([]/).length - core.split(/[)\]]/).length;
		while (/[)\]][\s:,.;]*$/.test(core) && depth() < 0) {
			const tail = /[)\]][\s:,.;]*$/.exec(core)![0];
			core = core.slice(0, -tail.length);
			after = tail + after;
		}
		while (/^[(\[]/.test(core) && depth() > 0) {
			before += core[0];
			core = core.slice(1);
		}
		return `${before}\u2066${core}\u2069${after}`;
	});
}

const PARTS: Record<string, [digit: string, name: string]> = {
	'0': ['۰', 'صفر'],
	I: ['۱', 'یکم'],
	II: ['۲', 'دوم'],
	III: ['۳', 'سوم'],
	IV: ['۴', 'چهارم'],
	V: ['۵', 'پنجم']
};
/** A part's numeral as a short mark: "III", or "۳" in the Persian edition. */
export function partNumeral(numeral: string): string {
	return isFa() ? (PARTS[numeral]?.[0] ?? numeral) : numeral;
}
/** A part's number in words, for "بخش سوم" (Persian edition only). */
export function partName(numeral: string): string {
	return PARTS[numeral]?.[1] ?? numeral;
}

/**
 * Give an object Persian values for some of its text fields. The result reads
 * like the original; each field in `fa` answers in the current language.
 */
export function localized<T extends object>(en: T, fa: Partial<T> | undefined): T {
	if (!fa) return en;
	const out = Object.defineProperties({} as T, Object.getOwnPropertyDescriptors(en));
	for (const k of Object.keys(fa) as (keyof T)[]) {
		const e = en[k];
		const f = fa[k];
		if (f === undefined) continue;
		Object.defineProperty(out, k, { enumerable: true, configurable: true, get: () => (isFa() ? f : e) });
	}
	return out;
}
