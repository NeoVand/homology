import { describe, expect, it } from 'vitest';
import { people, biographyLink } from './people';
import { FRAME, heads, place } from './portraits';

// (the Persian pages show the same boxes; parity.test.ts compares them)
const pages = import.meta.glob<string>(['/src/routes/**/+page.svelte', '!/src/routes/fa/**'], { query: '?raw', import: 'default', eager: true });
const portraits = Object.keys(import.meta.glob('/static/portraits/*.webp')).map((f) => f.replace(/^.*\/(.*)\.webp$/, '$1'));

const usedKeys = () => {
	const out: string[] = [];
	for (const src of Object.values(pages)) {
		for (const m of src.matchAll(/<History[^>]*\speople="([^"]+)"/g)) out.push(...m[1].split(',').map((s) => s.trim()));
	}
	return out;
};

describe('people and portraits', () => {
	it('has a name, dates and a biography for everyone', () => {
		for (const p of Object.values(people)) {
			expect(p.name.length, p.key).toBeGreaterThan(2);
			expect(p.dates, p.key).toMatch(/\d/);
			expect(biographyLink(p), p.key).toMatch(/^https:\/\//);
		}
	});

	it('knows every person a history box shows, and has their portrait', () => {
		const missing = usedKeys().filter((k) => !people[k] || !portraits.includes(k));
		expect(missing).toEqual([]);
	});

	it('shows each portrait in at most one history box', () => {
		const keys = usedKeys();
		expect(keys.filter((k, i) => keys.indexOf(k) !== i)).toEqual([]);
	});

	it('knows where the head is in every portrait', () => {
		expect(Object.keys(heads).sort()).toEqual([...portraits].sort());
		for (const [k, [crown, chin, middle]] of Object.entries(heads)) {
			expect(crown, k).toBeLessThan(chin);
			expect(middle, k).toBeGreaterThan(0.3);
			expect(middle, k).toBeLessThan(0.7);
		}
	});

	it('gives people side by side heads of the same height, crowns level, inside the frame', () => {
		for (const [k, h] of Object.entries(heads))
			for (const strict of [true, false]) {
				const { size, top } = place(h, strict);
				const crown = top + h[0] * size;
				const chin = top + h[1] * size;
				if (strict) {
					expect(crown, k).toBeCloseTo(FRAME.crown);
					expect(chin - crown, k).toBeCloseTo(FRAME.head);
				}
				expect(crown, k).toBeGreaterThan(0.02);
				expect(chin, k).toBeLessThan(0.85 * FRAME.height);
			}
	});
});
