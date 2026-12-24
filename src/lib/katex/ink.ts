// Where the ink of a formula is. The boxes of KaTeX are made for typesetting, not
// for showing: the space after a symbol belongs to the symbol's own box, and an
// exponent or index hangs out of it. Whatever draws a frame round a part of a
// formula should measure the letters instead.

/** The TeX of a formula with its parts, @0, @1, … in the template, put in and marked so that they can be found again. */
export function withParts(template: string, parts: string[]): string {
	return template.replace(/@(\d+)/g, (_, d: string) => `\\htmlClass{fpart fpart-${d}}{${parts[Number(d)]}}`);
}

export interface InkBox {
	left: number;
	top: number;
	right: number;
	bottom: number;
}

let pen: CanvasRenderingContext2D | null = null;

/** The part of the page covered by the letters, rules and roots inside `el`, in viewport px; null if there is nothing to see. */
export function inkBox(el: Element): InkBox | null {
	pen ??= document.createElement('canvas').getContext('2d');
	if (!pen) return null;
	const b: InkBox = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity };
	const add = (left: number, top: number, right: number, bottom: number) => {
		if (!(right > left && bottom > top)) return;
		b.left = Math.min(b.left, left);
		b.top = Math.min(b.top, top);
		b.right = Math.max(b.right, right);
		b.bottom = Math.max(b.bottom, bottom);
	};
	const range = document.createRange();
	const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
	for (let n = walk.nextNode(); n; n = walk.nextNode()) {
		const text = n.nodeValue ?? '';
		// spaces and the zero-width spaces of KaTeX leave no ink
		if (!text.replace(/[\s\u00a0\u200b-\u200f\ufeff]/g, '')) continue;
		range.selectNodeContents(n);
		const r = range.getBoundingClientRect();
		if (!r.width) continue;
		const s = getComputedStyle(n.parentElement!);
		pen.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
		const m = pen.measureText(text);
		const baseline = r.top + Math.round(m.fontBoundingBoxAscent);
		add(r.left - m.actualBoundingBoxLeft, baseline - m.actualBoundingBoxAscent, r.left + m.actualBoundingBoxRight, baseline + m.actualBoundingBoxDescent);
		// signs like = and ∈ are lower than letters: count the height of a digit for all, so that frames in a row match
		const em = parseFloat(s.fontSize);
		add(r.left - m.actualBoundingBoxLeft, baseline - 0.66 * em, r.left + m.actualBoundingBoxRight, baseline);
	}
	for (const x of el.querySelectorAll('.frac-line, .overline-line, .underline-line, .rule, svg')) {
		const r = x.getBoundingClientRect();
		add(r.left, r.top, r.right, r.bottom);
	}
	return b.right > b.left ? b : null;
}
