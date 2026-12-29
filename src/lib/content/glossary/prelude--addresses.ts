import type { GlossaryEntry } from './types';

const chapter = 'prelude/addresses';

export const entries: GlossaryEntry[] = [
	{
		key: 'coordinates',
		term: 'Coordinates, origin',
		def: 'The list of numbers that says where a point is: \\((3,2)\\) is \\(3\\) steps across and \\(2\\) up from the *origin* \\((0,0)\\), where the axes cross. In space a third number gives the height.',
		chapter,
		anchor: 'coordinates',
		see: ['number-line', 'dimension']
	},
	{
		key: 'graph-of-a-function',
		term: 'Graph of a function',
		def: 'The picture of a function \\(f\\): all points \\((x, f(x))\\), so above each \\(x\\) a point at height \\(f(x)\\). (Not to be confused with a *graph* made of dots and edges.)',
		chapter,
		anchor: 'graphs',
		see: ['slope', 'function', 'graph']
	},
	{
		key: 'slope',
		term: 'Slope',
		def: 'How much a straight line climbs for one step to the right: \\(\\frac{\\text{how far up}}{\\text{how far across}}\\) between any two of its points. The line \\(y = ax+b\\) has slope \\(a\\). Positive is uphill, negative downhill.',
		chapter,
		anchor: 'slope',
		see: ['graph-of-a-function']
	},
	{
		key: 'right-angle',
		term: 'Right angle, perpendicular',
		def: 'A right angle is a quarter turn, \\(90^\\circ\\) or \\(\\frac\\pi2\\). Two lines that meet at a right angle are perpendicular. A smaller angle is *acute*, a larger one (up to half a turn) *obtuse*.',
		chapter,
		anchor: 'angles',
		see: ['radian', 'dot-product']
	}
];
