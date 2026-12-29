// The chapter "Packing for the Journey" (prelude/toolkit) was split into five. Links to places that have moved, such as
// /prelude/toolkit/#coordinates, are all over the world and must go on working. The part after # never reaches a server, so a
// little script in the head of the page sends the reader on, before anything is drawn.

/** where the places of prelude/toolkit went: chapter of the prelude → the ids that live there now */
const NOW: Record<string, string> = {
	remainders:
		'powers powers-of-minus-one squares-are-not-negative polynomials primes congruence calculating-with-remainders even-and-odd taking-apart prime-numbers common-divisors gcd walks-on-a-ring euclid lcm counting lights factorial staircase choose sigma hundred telescope',
	addresses: 'coordinates other-lines dimension adding-points from-a-to-b equations-as-shapes slices conics graphs slope angles polygons',
	distance: 'areas pythagoras thm-pythagoras roots root-rules decimals ex-equilateral converse distance distance-in-n perpendicular dot-product',
	circle: 'circle radians disk-area cos-and-sin cos-and-sin-rules once-round turning not-in-the-bag'
};

/** id of a place that once was in prelude/toolkit → the chapter of the prelude that has it now */
export const moved: Record<string, string> = Object.fromEntries(Object.entries(NOW).flatMap(([chapter, ids]) => ids.split(' ').map((id) => [id, chapter])));

/** The script, for the head of prelude/toolkit in both editions. */
export function sendOn(): string {
	const go = `var h=location.hash.slice(1),c=${JSON.stringify(moved)}[h];if(c&&/\\/prelude\\/toolkit\\/?$/.test(location.pathname))location.replace(location.pathname.replace(/toolkit\\/?$/,c+'/')+location.search+'#'+h)`;
	return `<script>(function(){function go(){${go}}go();addEventListener('hashchange',go)})()</${'script'}>`;
}
