// Svelte preprocessor: writes the day twin beside every colour in the styles and the markup.
//
//   stroke="#5fd6cf"   becomes   stroke="var(--day,#0b7f79)var(--night,#5fd6cf)"
//
// so a figure is drawn once, in the colours of the night, and is right by day as well. app.css sets
// --day and --night so that exactly one of the two colours counts. Four ways to step in where a
// drawing needs something else by day:
//   - write the pair yourself: fill="var(--day,#fff) var(--night,#060912)"; it is left alone;
//   - a style rule under html[data-theme='day'] is left alone too;
//   - so are the rules between /* same by day */ and /* /same by day */: a thing of one colour (a printed map);
//   - colours in <script>, and those handed to both() or now() of $lib/theme, are never touched: use these.
import { dayOf, dayText, pair, read, triple } from './twin.js';

const COLOUR = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])|\b(?:rgb|hsl)a?\((?:[^(){}$]*)\)/g;
/** rgba(…) whose opacity is worked out as it is drawn: rgba(95,214,207,${x}) or rgba(95,214,207,{x}) */
const LIVE = /\brgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*(?=\$?\{)/g;

/** @param {string} s @param {string} open the text that opens a parenthesis @returns {[number, number][]} the ranges of every open…) */
function ranges(s, open) {
	/** @type {[number, number][]} */
	const out = [];
	for (let i = s.indexOf(open); i >= 0; i = s.indexOf(open, i + 1)) {
		let depth = 0;
		let j = i + open.indexOf('(');
		for (; j < s.length; j++) {
			if (s[j] === '(') depth++;
			else if (s[j] === ')' && --depth === 0) break;
		}
		out.push([i, j + 1]);
	}
	return out;
}

let tag = 0;
/** Work on a text with some of its parts put out of reach. @param {string} s @param {[number, number][]} hide @param {(s: string) => string} f */
function around(s, hide, f) {
	/** @type {string[]} */
	const kept = [];
	const id = ++tag; // calls are nested: each has marks of its own
	let out = '';
	let at = 0;
	for (const [a, b] of hide.sort((x, y) => x[0] - y[0])) {
		if (a < at) continue;
		out += s.slice(at, a) + `\u0001${id}.${kept.push(s.slice(a, b)) - 1}\u0001`;
		at = b;
	}
	return f(out + s.slice(at)).replace(new RegExp(`\u0001${id}\\.(\\d+)\u0001`, 'g'), (_, k) => kept[+k]);
}

/** Split at the commas that are not inside parentheses. @param {string} s */
function layers(s) {
	const out = [''];
	let depth = 0;
	for (const c of s) {
		if (c === '(') depth++;
		if (c === ')') depth--;
		if (c === ',' && !depth) out.push('');
		else out[out.length - 1] += c;
	}
	return out;
}

/** One shadow, as in box-shadow, text-shadow or drop-shadow(…). @param {string} s @param {'box' | 'text' | 'drop'} kind */
function shadow(s, kind) {
	const bare = s.replace(COLOUR, '').replace(/(?:var|color-mix|calc)\([^)]*\)/g, '');
	const blur = parseFloat(bare.match(/-?[\d.]+(?:px|rem|em)?(?=[\s]|$)/g)?.[2] ?? '0');
	const inset = /\binset\b/.test(s);
	if (!blur && !inset) return colours(s, 'box-shadow'); // a ring: a colour like any other
	const out = s.replace(COLOUR, (c) => pair(c, dayText(c, kind === 'text' ? 'halo' : 'shadow')));
	// a glow in one of the named colours is only a breath of it by day
	return out === s ? s.replace(/var\(--(?!day|night)[\w-]+\)/g, (v) => `color-mix(in srgb, ${v} var(--glow), transparent)`) : out;
}

const AREA = /^(?:background(?:-color|-image)?|fill)$/;
/** the golds of app.css, which are deep enough by day to be read as letters */
const GOLDS = /var\(--gold(?:-line|-bright|-rich)?\)/g;
const leaf = (/** @type {string} */ s) => s.replace(GOLDS, (v) => `var(--day,var(--leaf))var(--night,${v})`);
/** the last property or attribute named before a place in the markup */
const NAMED = /(?:^|[\s"';{])(background(?:-color|-image)?|fill|stroke|border[\w-]*|color|stop-color|outline[\w-]*|--[\w-]+)\s*[=:](?!.*[\s"';{](?:background|fill|stroke|border|color|stop-color|outline|--)[\w-]*\s*[=:])/s;

/** @param {string} prop @param {boolean} letters whether the property belongs to a piece of text @returns {import('./twin.js').Role} */
const role = (prop, letters) => (prop === 'stroke' ? 'line' : prop === 'fill' ? (letters ? 'ink' : 'shape') : AREA.test(prop) ? 'wash' : 'ink');

/** @param {string} s @param {string} [prop] the property the colours belong to; without it (in markup) it is looked up @param {boolean} [letters] */
function colours(s, prop, letters = false) {
	return s
		.replace(COLOUR, (c, at) => {
			const before = s.slice(Math.max(0, at - 400), at);
			const name = prop ?? NAMED.exec(before.slice(-200))?.[1] ?? '';
			return pair(c, dayText(c, role(name, letters || (!prop && /<(?:text|tspan)\b[^<]*$/.test(before)))));
		})
		.replace(LIVE, (_, r, g, b) => {
			const c = read(`rgb(${r},${g},${b})`);
			return c ? `rgba(var(--day,${triple(dayOf(c.rgb, 1).rgb)})var(--night,${r},${g},${b}),` : _;
		});
}

/** The value of one CSS property. @param {string} prop @param {string} value @param {boolean} [letters] whether it colours a piece of text */
export function dayValue(prop, value, letters) {
	if (/^(box|text)-shadow$/.test(prop)) return layers(value).map((l) => shadow(l, prop === 'text-shadow' ? 'text' : 'box')).join(',');
	if (value.includes('drop-shadow(')) {
		const parts = ranges(value, 'drop-shadow(');
		let out = '';
		let at = 0;
		for (const [a, b] of parts) {
			out += colours(value.slice(at, a), prop) + 'drop-shadow(' + shadow(value.slice(a + 12, b - 1), 'drop') + ')';
			at = b;
		}
		return out + colours(value.slice(at), prop);
	}
	// the tint of a pressed button, a badge: see the role `wash` in twin.js
	if (AREA.test(prop)) value = value.replace(/(color-mix\(in srgb, *)(var\(--gold(?:-bright)?\))(?= *\d+%, *transparent)/g, '$1var(--day,var(--gold-wash))var(--night,$2)');
	if (prop === 'stroke' || (prop === 'fill' && !letters) || /^background/.test(prop)) value = leaf(value);
	return around(value, [...ranges(value, 'var(--day,'), ...ranges(value, 'var(--night,')], (v) => colours(v, prop, letters));
}

/** Does a rule colour letters? @param {string} css @param {number} at a place in the rule @param {Set<string>} words the classes that text elements carry */
function lettersAt(css, at, words) {
	const open = css.lastIndexOf('{', at);
	const selector = css.slice(Math.max(...['{', '}', ';'].map((c) => css.lastIndexOf(c, open - 1))) + 1, open);
	const body = css.slice(open, css.indexOf('}', at));
	if (/font-|text-anchor|paint-order|letter-spacing|dominant-baseline/.test(body)) return true;
	return selector.split(',').some((s) => {
		const last = s.trim().split(/[\s>+~]+/).pop() ?? '';
		return /^(?:text|tspan)\b/.test(last) || [...last.matchAll(/\.([\w-]+)/g)].some((m) => words.has(m[1]));
	});
}

/** The classes on the <text> and <tspan> elements of a piece of markup. @param {string} html @returns {Set<string>} */
export function textClasses(html) {
	const out = new Set();
	for (const m of html.matchAll(/<(?:text|tspan)\b([^<]*?)>/g)) {
		for (const c of m[1].matchAll(/class="([^"]*)"/g)) for (const w of c[1].matchAll(/[\w-]+/g)) out.add(w[0]);
		for (const c of m[1].matchAll(/class:([\w-]+)/g)) out.add(c[1]);
	}
	return out;
}

/** @param {string} css @param {Set<string>} [words] the classes of text elements (see textClasses) */
export function dayStyles(css, words = new Set()) {
	/** @type {[number, number][]} */
	const hide = [...ranges(css, 'var(--day,'), ...ranges(css, 'var(--night,')];
	for (const m of css.matchAll(/\/\* same by day \*\/[\s\S]*?\/\* \/same by day \*\//g)) hide.push([m.index, m.index + m[0].length]);
	for (const m of css.matchAll(/\/\*[\s\S]*?\*\//g)) hide.push([m.index, m.index + m[0].length]);
	for (const m of css.matchAll(/[^{};]*data-theme[^{}]*\{[^{}]*\}/g)) hide.push([m.index, m.index + m[0].length]);
	return around(css, hide, (s) =>
		s.replace(/(^|[;{}\s\u0001])([-\w]+)(\s*:\s*)([^;{}]+)(?=[;}])/g, (_, before, prop, colon, value, at) => before + prop + colon + dayValue(prop, value, prop === 'fill' && lettersAt(s, at + before.length + prop.length, words)))
	);
}

/** @param {string} html */
export function dayMarkup(html) {
	/** @type {[number, number][]} */
	const hide = [...ranges(html, 'var(--day,'), ...ranges(html, 'var(--night,'), ...ranges(html, 'both('), ...ranges(html, 'now('), ...ranges(html, 'url(#')];
	// (KaTeX takes only plain colours: render.ts sees to those of a formula set at run time)
	// a gradient of nothing but white (and black) is part of a mask, or a gleam: it stays as it is
	for (const m of html.matchAll(/<(radialGradient|linearGradient)\b[\s\S]*?<\/\1>/g))
		if (/#fff\b/i.test(m[0]) && !/#(?!(?:fff|000|ffffff|000000)\b)[0-9a-f]{3,8}\b|rgb|hsl|var\(|\{/i.test(m[0].replace(/\bid=("[^"]*"|\{[^}]*\})/g, ''))) hide.push([m.index, m.index + m[0].length]);
	for (const re of [/<!--[\s\S]*?-->/g, /textcolor\{#\w+\}/g, /<mask[\s>][\s\S]*?<\/mask>/g, /\b(?:xlink:)?(?:href|id)=(?:"[^"]*"|'[^']*'|\{[^}]*\})/g])
		for (const m of html.matchAll(re)) hide.push([m.index, m.index + m[0].length]);
	return around(html, hide, (s) => {
		// inline shadows first, by the name of the property, then every other colour
		const t = s.replace(/\b(box-shadow|text-shadow|filter)(\s*:\s*)([^;"'`{}]+)/g, (_, p, colon, v) => `${p}${colon}${dayValue(p, v)}`);
		const u = around(t, [...ranges(t, 'var(--day,'), ...ranges(t, 'var(--night,')], (v) =>
			// the golds of app.css on lines, and on shapes that hold no letters
			v.replace(/\b(stroke|fill)(?:="|=\{|:\s*)[^"};]*/g, (m, name, at) =>
				name === 'fill' && /<(?:text|tspan)\b[^<]*$/.test(v.slice(Math.max(0, at - 400), at)) ? m : leaf(m)
			)
		);
		return around(u, [...ranges(u, 'var(--day,'), ...ranges(u, 'var(--night,')], (v) => colours(v));
	});
}

/** @returns {import('svelte/compiler').PreprocessorGroup} */
export function dayPreprocess() {
	return {
		name: 'day-twins',
		markup({ content, filename }) {
			if (filename?.includes('node_modules')) return;
			const words = textClasses(content);
			const code = content
				.split(/(<(?:script|style)(?:\s[^>]*)?>[\s\S]*?<\/(?:script|style)>)/g)
				.map((part) => {
					if (part.startsWith('<script')) return part;
					const m = /^(<style(?:\s[^>]*)?>)([\s\S]*)(<\/style>)$/.exec(part);
					return m ? m[1] + dayStyles(m[2], words) + m[3] : dayMarkup(part);
				})
				.join('');
			return code === content ? undefined : { code };
		}
	};
}
