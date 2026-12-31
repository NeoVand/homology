import { describe, expect, it } from 'vitest';
import { moved, sendOn } from './moved';

// Links to a chapter that was split must lead to the new places, in both editions.

const raw = import.meta.glob('/src/routes/**/prelude/*/+page.svelte', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const page = (fa: string, slug: string) => raw[`/src/routes/${fa}(book)/prelude/${slug}/+page.svelte`];

describe.each(Object.keys(moved))('places that were in prelude/%s', (from) => {
	it.each(['', 'fa/'])('are where the map says (%s)', (fa) => {
		for (const [id, chapter] of Object.entries(moved[from])) {
			expect(page(fa, chapter).includes(`id="${id}"`), `#${id} in ${chapter}`).toBe(true);
			expect(page(fa, from).includes(`id="${id}"`), `#${id} in ${from}`).toBe(false);
		}
	});
});

describe('the script in the head', () => {
	it('finds them', () => {
		const visit = (pathname: string, hash: string) => {
			let went: string | null = null;
			const location = { pathname, hash, search: '?a=1', replace: (to: string) => (went = to) };
			const from = /prelude\/([a-z-]+)/.exec(pathname)![1];
			const code = /^<script>(.*)<\/script>$/.exec(sendOn('prelude/' + from))?.[1] ?? '';
			new Function('location', 'addEventListener', code)(location, () => {});
			return went;
		};
		expect(visit('/homology/prelude/toolkit/', '#coordinates')).toBe('/homology/prelude/addresses/?a=1#coordinates');
		expect(visit('/homology/fa/prelude/toolkit/', '#sigma')).toBe('/homology/fa/prelude/remainders/?a=1#sigma');
		expect(visit('/prelude/toolkit', '#pythagoras')).toBe('/prelude/distance/?a=1#pythagoras');
		expect(visit('/homology/prelude/toolkit/', '#brackets')).toBe(null);
		expect(visit('/homology/prelude/toolkit/', '')).toBe(null);
		expect(visit('/homology/prelude/reading-math/', '#thm-sqrt2')).toBe('/homology/prelude/proofs/?a=1#thm-sqrt2');
		expect(visit('/homology/fa/prelude/reading-math/', '#quantifiers')).toBe('/homology/fa/prelude/logic/?a=1#quantifiers');
		expect(visit('/homology/prelude/reading-math/', '#destination')).toBe(null);
		expect(visit('/homology/prelude/circle/', '#sigma')).toBe(null);
	});
});
