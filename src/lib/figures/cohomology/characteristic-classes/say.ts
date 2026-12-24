// Numbers with decimals, written for the edition being read: −0.30 or −۰٫۳۰.
import { faDigits, isFa } from '$lib/i18n';

export function dec(v: number, digits = 2): string {
	const s = Math.abs(v) < 0.5 * 10 ** -digits ? (0).toFixed(digits) : v.toFixed(digits);
	const signed = s.replace('-', '−');
	if (!isFa()) return signed;
	const f = faDigits(signed).replace('.', '٫');
	// the isolate keeps the sign in front of its number inside a Persian line
	return f.startsWith('−') ? `\u2066${f}\u2069` : f;
}

/** 20480 → "20,480" or «۲۰٬۴۸۰». */
export function thousands(n: number): string {
	const s = String(n).replace(/\B(?=(\d{3})+$)/g, ',');
	return isFa() ? faDigits(s).replace(/,/g, '٬') : s;
}
