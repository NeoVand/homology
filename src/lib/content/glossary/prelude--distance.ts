import type { GlossaryEntry } from './types';

const chapter = 'prelude/distance';

export const entries: GlossaryEntry[] = [
	{
		key: 'square-root',
		term: 'Square root',
		def: '\\(\\sqrt a\\), the number whose square is \\(a\\) and that is not negative. So \\(\\sqrt9 = 3\\), although \\((-3)^2\\) is \\(9\\) as well. A negative number has no square root on the number line.',
		chapter,
		anchor: 'roots',
		see: ['power']
	},
	{
		key: 'pythagoras-theorem',
		term: 'Theorem of Pythagoras',
		def: 'In a triangle with a right angle, \\(a^2+b^2 = c^2\\), where \\(c\\) is the side opposite the right angle. It gives every distance: from \\((x_1,y_1)\\) to \\((x_2,y_2)\\) it is \\(\\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}\\).',
		chapter,
		anchor: 'thm-pythagoras',
		see: ['coordinates', 'dot-product', 'metric']
	},
	{
		key: 'dot-product',
		term: 'Dot product',
		def: '\\(a\\cdot b = a_1b_1+a_2b_2+\\dots\\) for two arrows with these coordinates. It is \\(0\\) if and only if they are perpendicular. If \\(b\\) has length \\(1\\), it says how far \\(a\\) goes in the direction of \\(b\\).',
		chapter,
		anchor: 'dot-product',
		see: ['right-angle', 'pythagoras-theorem']
	}
];
