import { describe, expect, it } from 'vitest';
import css from '../../app.css?raw';
import { LEAF, dayText, pair, pairFor, palette, pick, read, toLab, write } from './twin.js';
import { dayMarkup, dayStyles } from './preprocess.js';

const contrast = (a: string, b: string) => {
	const Y = (s: string) => {
		const [r, g, bl] = read(s)!.rgb.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
		return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
	};
	const [x, y] = [Y(a), Y(b)].sort((p, q) => q - p);
	return (x + 0.05) / (y + 0.05);
};
const PAPER = '#fdfaf3';
const hue = (s: string) => {
	const [, a, b] = toLab(read(s)!.rgb);
	return (Math.atan2(b, a) * 180) / Math.PI;
};

describe('the day twin of a colour', () => {
	it('turns the accents of the book into inks that can be read on paper', () => {
		for (const c of ['#f2d08f', '#f4d79c', '#d8b26e', '#5fd6cf', '#a493ff', '#f28db6', '#74a9ff', '#84d9a2', '#f4b55f', '#ff7f7f', '#ebe5d5', '#fff'])
			expect(contrast(dayText(c), PAPER), c).toBeGreaterThan(4.5);
	});
	it('keeps the hue, so that a caption that says “teal” stays true', () => {
		for (const c of ['#5fd6cf', '#a493ff', '#f28db6', '#74a9ff', '#84d9a2']) {
			const d = Math.abs(((hue(dayText(c)) - hue(c) + 540) % 360) - 180);
			expect(d, c).toBeLessThan(22);
		}
	});
	it('turns the dark of the night into the light of the paper', () => {
		for (const c of ['#060912', '#0b1020', '#121a2f']) expect(contrast(dayText(c), '#1c2140')).toBeGreaterThan(10);
	});
	it('leaves alone what is no colour', () => {
		for (const s of ['none', 'transparent', 'currentColor', 'url(#a)', 'var(--gold)']) expect(dayText(s)).toBe(s);
	});
	it('is lighter gold where nothing has to be read', () => {
		expect(contrast(dayText('#f2d08f', 'line'), PAPER)).toBeLessThan(contrast(dayText('#f2d08f'), PAPER));
	});
	it('gives a palette of pairs, the night first', () => {
		for (const [name, [night, day]] of Object.entries(palette)) {
			expect(read(night), name).toBeTruthy();
			expect(read(day), name).toBeTruthy();
		}
	});
	it('has the same palette as app.css, in both editions', () => {
		const block = (open: string) => css.slice(css.indexOf(open), css.indexOf('\n}', css.indexOf(open)));
		const [night, day] = [block('\n:root {\n\t/* ink'), block("\nhtml[data-theme='day'] {\n\t--bg-0")];
		for (const [name, pair] of Object.entries(palette)) {
			if (name === 'goldLine' || name === 'goldRich') continue; // not in app.css
			const v = name.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
			expect(night, v).toContain(`--${v}: ${pair[0]};`);
			expect(day, v).toContain(`--${v}: ${pair[1]};`);
		}
		expect(day).toContain(`--leaf: ${write(LEAF)};`);
	});
});

describe('pairs', () => {
	it('can be undone', () => {
		for (const c of ['#5fd6cf', '#f2d08f', 'rgba(242, 208, 143, 0.4)'])
			for (const p of [pair(c), pairFor(c)]) {
				expect(pick(p, false)).toBe(c);
				expect(read(pick(p, true))).toBeTruthy();
			}
		expect(pick(`1px solid ${pair('#5fd6cf')}`, false)).toBe('1px solid #5fd6cf');
	});
	it('read and write are inverse', () => {
		for (const c of ['#5fd6cf', '#060912']) expect(write(read(c)!.rgb, 1)).toBe(c);
	});
});

describe('the preprocessor', () => {
	const night = (s: string) => pick(s, false);
	it('never changes the night', () => {
		const css = `.a { color: #5fd6cf; background: linear-gradient(180deg, rgba(18, 26, 47, 0.78), #0b1020 40%); stroke: rgba(1, 2, 3, 0.5) }`;
		expect(night(dayStyles(css)).replace(/\s+/g, '')).toBe(css.replace(/\s+/g, ''));
		const html = `<path stroke="#5fd6cf" fill="rgba(242,208,143,0.2)" d="M0 0" /><text fill={on ? '#fff' : '#f2d08f'}>#1</text>`;
		expect(night(dayMarkup(html))).toBe(html);
	});
	it('leaves alone pairs written by hand, day rules, masks, gleams and links', () => {
		for (const css of [`.a{fill:var(--day, #fff) var(--night, #060912)}`, `:global(html[data-theme='day']) .a{color:#fff}`, `/* same by day */ .a{color:#fff} .b{fill:#efe4c9} /* /same by day */`]) expect(dayStyles(css)).toBe(css);
		for (const html of [
			`<mask id="m"><rect fill="#fff" /></mask>`,
			`<linearGradient id="g"><stop stop-color="#fff" /><stop stop-color="#000" /></linearGradient>`,
			`<a href="#abc">x</a>`,
			`<rect fill="url(#fade)" />`,
			`<rect fill={on ? both('#fff', '#000') : now("#fff")} />`
		])
			expect(dayMarkup(html)).toBe(html);
	});
	it('gives letters the deep gold and shapes the lighter one', () => {
		const deep = pick(pair('#f2d08f'), true);
		expect(pick(dayMarkup(`<text fill="#f2d08f">a</text>`), true)).toContain(deep);
		expect(pick(dayMarkup(`<path fill="#f2d08f" />`), true)).not.toContain(deep);
		expect(pick(dayStyles(`.t { fill: #f2d08f; font-size: 12px; }`), true)).toContain(deep);
		expect(pick(dayStyles(`.t { fill: #f2d08f; }`, new Set(['t'])), true)).toContain(deep);
		expect(pick(dayStyles(`.s { fill: #f2d08f; }`), true)).not.toContain(deep);
	});
	it('handles a colour whose opacity is worked out while drawing', () => {
		expect(night(dayMarkup('<path fill={`rgba(95,214,207,${x})`} />'))).toBe('<path fill={`rgba(95,214,207,${x})`} />');
	});
});
