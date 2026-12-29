import type { GlossaryEntry } from './types';

const chapter = 'prelude/toolkit';

export const entries: GlossaryEntry[] = [
	{
		key: 'number-line',
		term: 'Number line',
		def: 'A straight line on which every number has its point and every point its number: \\(0\\) somewhere, \\(1\\) a step to the right, \\(-1\\) a step to the left, \\(\\tfrac12\\) half-way between \\(0\\) and \\(1\\). Adding is walking along it; multiplying stretches it, and a negative factor turns it round.',
		chapter,
		anchor: 'signs',
		see: ['absolute-value', 'interval']
	},
	{
		key: 'absolute-value',
		term: 'Absolute value',
		def: '\\(|a|\\), the distance of the number \\(a\\) from \\(0\\) on the number line, whichever side it is on: \\(|3| = |-3| = 3\\). The distance between two numbers is \\(|a-b|\\).',
		chapter,
		anchor: 'absolute-value',
		see: ['number-line']
	},
	{
		key: 'distributive-law',
		term: 'Distributive law',
		def: '\\(a(b+c) = ab+ac\\): a factor in front of a bracket goes to everyone inside it. Used twice, it opens two brackets, \\((a+b)(c+d) = ac+ad+bc+bd\\). Read from right to left, it takes a common factor out.',
		chapter,
		anchor: 'brackets',
		see: ['completing-the-square']
	},
	{
		key: 'equation',
		term: 'Equation, inequality',
		def: 'An equation says that two things are equal, an inequality (with \\(<\\) or \\(\\le\\)) that one is less than the other. Whatever you do to one side of an equation you must do to the other. An inequality turns its sign when both sides are multiplied by a *negative* number.',
		chapter,
		anchor: 'equations',
		see: ['completing-the-square']
	},
	{
		key: 'completing-the-square',
		term: 'Completing the square',
		def: 'A way to solve an equation with \\(x^2\\) and \\(x\\) in it. Seen as areas, \\(x^2+2bx\\) is a square with side \\(x+b\\) in which one corner is missing. Add the corner, \\(b^2\\), to both sides, and \\(x\\) stands in one place only: \\((x+b)^2\\).',
		chapter,
		anchor: 'completing-the-square',
		see: ['equation', 'square-root', 'distributive-law']
	}
];
