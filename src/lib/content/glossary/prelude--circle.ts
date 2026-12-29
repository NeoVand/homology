import type { GlossaryEntry } from './types';

const chapter = 'prelude/circle';

export const entries: GlossaryEntry[] = [
	{
		key: 'radian',
		term: 'Radian, π',
		def: 'The angle measured as a length: how far you walk on a circle of radius \\(1\\). Once round is \\(2\\pi\\approx6.28\\), so \\(360^\\circ = 2\\pi\\), \\(180^\\circ = \\pi\\), \\(90^\\circ = \\frac\\pi2\\). The number \\(\\pi = 3.14159\\dots\\) says how many times the width of a circle fits into its rim.',
		chapter,
		anchor: 'radians',
		see: ['cosine-and-sine']
	},
	{
		key: 'cosine-and-sine',
		term: 'Cosine, sine and tangent',
		def: 'Start at \\((1, 0)\\) and walk a distance \\(\\theta\\) anticlockwise along the circle of radius \\(1\\) around the origin. You arrive at \\((\\cos\\theta, \\sin\\theta)\\): the cosine says how far to the right you are, the sine how far up. By Pythagoras \\(\\cos^2\\theta+\\sin^2\\theta = 1\\). The tangent is \\(\\tan\\theta = \\sin\\theta/\\cos\\theta\\).',
		chapter,
		anchor: 'cos-and-sin',
		see: ['radian']
	}
];
