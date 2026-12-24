// What people call the knots and links of the table, in the language of the
// page. (table.ts itself stays free of the page: a web worker reads it too.)
import { isFa } from '$lib/i18n';
import { knotById } from './table';

const fa: Record<string, string> = {
	unknot: 'گرهٔ بدیهی',
	'3_1': 'گرهٔ سه‌پَر',
	'4_1': 'گرهٔ هشت',
	'5_1': 'گرهٔ پنج‌پَر',
	'5_2': 'گرهٔ سه‌پیچ',
	'6_1': 'گرهٔ باربران',
	'7_1': 'گرهٔ هفت‌پَر',
	granny: 'گرهٔ مادربزرگ',
	square: 'گرهٔ مربع',
	hopf: 'پیوند هوپف',
	solomon: 'گرهٔ سلیمان',
	whitehead: 'پیوند وایتهد',
	borromean: 'حلقه‌های بورومه‌ای'
};

/** "the trefoil", «گرهٔ سه‌پَر»; undefined when the knot has only its number */
export function commonName(id: string): string | undefined {
	return isFa() ? fa[id] : knotById.get(id)?.common;
}

/** "6_1" → "6₁", for text that is not TeX */
export const plainName = (name: string) => name.replace(/_\{?(\d+)\}?/g, (_, d: string) => String.fromCharCode(...[...d].map((c) => 0x2080 + +c)));

/** with a capital to start a sentence (Persian has none) */
export const capital = (s: string) => s[0].toUpperCase() + s.slice(1);
