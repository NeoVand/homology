// KaTeX's HTML output is marked aria-hidden, because it expects a MathML copy
// for assistive technology. We ship HTML only (the MathML copy doubled the size
// of every chapter), so instead each formula gets role="math" and an
// aria-label holding a lightly cleaned version of its TeX source.

const COLOUR_MACROS = /\\(?:cyc|bdy|chn|hole|hlb|hlg)\b/g;

/**
 * The text a screen reader announces for a formula.
 * @param {string} tex
 */
export function spokenTeX(tex) {
	return tex
		.replace(COLOUR_MACROS, '')
		.replace(/\\htmlClass\{[^{}]*\}/g, '')
		.replace(/\$/g, '')
		.replace(/\\(?:,|;|:|!|quad|qquad)/g, ' ')
		.replace(/\\(?:left|right|bigl|bigr|Bigl|Bigr|big|Big|displaystyle|textstyle|allowbreak|nobreak)\b/g, '')
		.replace(/\s+/g, ' ')
		.trim();
}

const FA = /[\u0620-\u06d3]/;
const STRUT = '\\rule[-0.35em]{0pt}{1.2em}';

/**
 * Persian words inside a formula, \text{…}, run from right to left, and so does
 * the mathematics written among them with dollar signs: in
 * \text{برای هر $k$} the k stands to the left of the words. Spaces at the ends
 * of the text go outside it, where they keep their place in the formula.
 * KaTeX knows no sizes for Persian letters and takes them for flat, so an
 * invisible strut tells it how tall the words are; without it a label under a
 * brace, or a fraction, would run into its neighbour.
 * @param {string} tex
 */
export function persianWords(tex) {
	if (!FA.test(tex)) return tex;
	let out = '';
	let i = 0;
	while (true) {
		const at = tex.indexOf('\\text{', i);
		if (at === -1) return out + tex.slice(i);
		let end = at + 6;
		for (let depth = 1; depth > 0 && end < tex.length; ) {
			const c = tex[end];
			if (c === '\\') end++;
			else if (c === '{') depth++;
			else if (c === '}') depth--;
			end++;
		}
		const body = tex.slice(at + 6, end - 1);
		out += tex.slice(i, at);
		if (FA.test(body)) {
			const words = body.trim().replace(/(^|[^\\])\$([^$]+)\$/g, (_, before, math) => `${before}$\\htmlClass{fa-math}{${math}}$`);
			out += `${/^\s/.test(body) ? '\\ ' : ''}\\htmlClass{fa-text}{\\text{${words.includes('\\rule') ? '' : STRUT}${words}}}${/\s$/.test(body) ? '\\ ' : ''}`;
		} else out += tex.slice(at, end);
		i = end;
	}
}

/** @param {string} s */
function escapeAttr(s) {
	return s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// A formula that shows at most this many characters stays on one line. KaTeX lets a
// line end after any relation or operator, which is what a long formula needs on a
// phone; but “2k +” at the end of a line and “1” on the next is only a stumble.
const WHOLE = 14;

const BOX = '<span class="katex-base">';

/** @param {string} html */
const shown = (html) => html.replace(/<[^>]*>/g, '').replace(/&[a-z]+;|&#\d+;/g, 'x').replace(/[\s\u200b\u200c]/g, '');

/**
 * Keep short brackets in one piece too: a line may end before (a − b)², never inside it.
 * @param {string} html
 */
function holdBrackets(html) {
	// the boxes between which a line may break, one after the other
	/** @type {string[]} */
	const boxes = [];
	const start = html.indexOf(BOX);
	let end = start;
	while (start >= 0 && html.startsWith(BOX, end)) {
		const from = end;
		let depth = 0;
		do {
			const close = html.indexOf('>', html.indexOf('<', end)) + 1;
			if (!close) return html;
			const tag = html.slice(html.lastIndexOf('<', close - 1), close);
			if (tag[1] === '/') depth--;
			else if (!tag.endsWith('/>')) depth++;
			end = close;
		} while (depth > 0);
		boxes.push(html.slice(from, end));
	}
	let out = '';
	let run = '';
	let open = 0;
	for (const box of boxes) {
		run += box;
		for (const c of shown(box)) open += '([{⟨'.includes(c) ? 1 : ')]}⟩'.includes(c) ? -1 : 0;
		if (open > 0) continue;
		open = 0;
		out += run !== box && shown(run).length <= WHOLE ? `<span class="whole">${run}</span>` : run;
		run = '';
	}
	return start < 0 ? html : html.slice(0, start) + out + run + html.slice(end);
}

/**
 * Give rendered KaTeX HTML an accessible name, and mark a short formula, or a short bracket in a long one, as one piece.
 * @param {string} html output of katex.renderToString with output: 'html'
 * @param {string} tex the source it was rendered from
 */
export function labelKatex(html, tex) {
	const breaks = html.indexOf(BOX) !== html.lastIndexOf(BOX);
	const whole = breaks && shown(html).length <= WHOLE;
	return (breaks && !whole ? holdBrackets(html) : html).replace('<span class="katex">', `<span class="${whole ? 'katex whole' : 'katex'}" role="math" aria-label="${escapeAttr(spokenTeX(tex))}">`);
}

/**
 * Put text inside the last box of rendered inline KaTeX, styled as prose.
 * @param {string} html
 * @param {string} text
 */
export function attachPunctuation(html, text) {
	// inline output ends with the closing tags of: the last .base, .katex-html, .katex
	const tail = '</span></span></span>';
	if (!html.endsWith(tail)) return html + text;
	const esc = text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
	return html.slice(0, -tail.length) + `<span class="mpunct">${esc}</span>` + tail;
}

// What may follow inline math without a space, and must not begin a line:
//   English   \(x\).   \(X\)’s   \(k\)-chain   \(n\)th
//   Persian   \(x\)،   \(k\)-زنجیر   \(n\)ام
const TAIL_LTR = /^(?:[-‑–]?[A-Za-z]+|[.,;:!?)’”]+s?(?![A-Za-z]))/;
const TAIL_RTL = /^(?:[-‑–]?[\u200c\u0620-\u065f\u0670-\u06d3]+)?[.,;:!?)’”،؛؟»…]*/;

/**
 * The text that belongs on the same line as the inline math it follows.
 * @param {string} rest the source right after the closing delimiter
 * @param {boolean} rtl
 */
export function mathTail(rest, rtl) {
	return (rtl ? TAIL_RTL : TAIL_LTR).exec(rest)?.[0] ?? '';
}

/**
 * Is the formula between `from` and `to` part of right-to-left text? Pages of the
 * Persian edition are; in a component that holds both languages, look for Persian
 * letters in the same element.
 * @param {string} src
 * @param {number} from
 * @param {number} to
 */
export function inPersian(src, from, to) {
	const edge = /\{[#:/@][^}]*\}|<\/?(?:p|li|td|th|tr|div|h[1-6]|figcaption|blockquote|label|button|dd|dt)\b[^>]*>|\n\n/g;
	const before = src.slice(Math.max(0, from - 600), from).split(edge).pop() ?? '';
	const after = src.slice(to, to + 600).split(edge)[0];
	return /[\u0620-\u06d3]/.test(before + after);
}

// Browsers may break a line after KaTeX's inline boxes even before a full stop.
// Only `white-space: nowrap` around the whole formula stops them, so formulas
// short enough for a phone's column get that (.mj in app.css).
const SHORT = 24;

/**
 * Inline math together with the text that must stay on its line.
 * @param {string} html
 * @param {string} tail from mathTail()
 * @param {boolean} rtl
 */
export function joinTail(html, tail, rtl) {
	if (!tail && !rtl) return html;
	const word = /[A-Za-z\u0620-\u06d3]{2}/.test(tail);
	// A formula broken over two lines of Persian reads in the wrong order at first
	// sight (its left half ends one line, its right half begins the next), so there
	// every short formula stays whole.
	// In a left-to-right line, punctuation can sit inside the formula's last box:
	// then even a long formula, which may break after = or +, keeps it
	if (!rtl && !word) return attachPunctuation(html, tail);
	const esc = tail.replace(/&/g, '&amp;').replace(/</g, '&lt;');
	const length = html.replace(/<[^>]*>/g, '').replace(/&[a-z]+;/g, '.').length;
	return length <= SHORT ? `<span class="mj">${html}${esc}</span>` : html + esc;
}
