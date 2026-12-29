import { describe, expect, it } from 'vitest';
import { moved, sendOn } from './moved';

// Links to the old chapter 0.2 must lead to the new places, in both editions.

const raw = import.meta.glob('/src/routes/**/prelude/*/+page.svelte', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const page = (fa: string, slug: string) => raw[`/src/routes/${fa}(book)/prelude/${slug}/+page.svelte`];

describe('places that were in prelude/toolkit', () => {
	it.each(['', 'fa/'])('are where the map says (%s)', (fa) => {
		for (const [id, chapter] of Object.entries(moved)) {
			expect(page(fa, chapter).includes(`id="${id}"`), `#${id} in ${chapter}`).toBe(true);
			expect(page(fa, 'toolkit').includes(`id="${id}"`), `#${id} in toolkit`).toBe(false);
		}
	});

	it('are found by the script in the head', () => {
		const code = /^<script>(.*)<\/script>$/.exec(sendOn())![1];
		const visit = (pathname: string, hash: string) => {
			let went: string | null = null;
			const location = { pathname, hash, search: '?a=1', replace: (to: string) => (went = to) };
			new Function('location', 'addEventListener', code)(location, () => {});
			return went;
		};
		expect(visit('/homology/prelude/toolkit/', '#coordinates')).toBe('/homology/prelude/addresses/?a=1#coordinates');
		expect(visit('/homology/fa/prelude/toolkit/', '#sigma')).toBe('/homology/fa/prelude/remainders/?a=1#sigma');
		expect(visit('/prelude/toolkit', '#pythagoras')).toBe('/prelude/distance/?a=1#pythagoras');
		expect(visit('/homology/prelude/toolkit/', '#brackets')).toBe(null);
		expect(visit('/homology/prelude/toolkit/', '')).toBe(null);
		expect(visit('/homology/prelude/circle/', '#sigma')).toBe(null);
	});
});
