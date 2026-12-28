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
	},
	{
		key: 'power',
		term: 'Power, exponent',
		def: '\\(a^n\\) is \\(n\\) factors \\(a\\) multiplied together; \\(n\\) is the exponent. One step down in the exponent divides by \\(a\\), so \\(a^0 = 1\\) and \\(a^{-n} = 1/a^n\\). Exponents add: \\(a^m\\cdot a^n = a^{m+n}\\).',
		chapter,
		anchor: 'powers',
		see: ['square-root', 'polynomial']
	},
	{
		key: 'square-root',
		term: 'Square root',
		def: '\\(\\sqrt a\\), the number whose square is \\(a\\) and that is not negative. So \\(\\sqrt9 = 3\\), although \\((-3)^2\\) is \\(9\\) as well. A negative number has no square root on the number line.',
		chapter,
		anchor: 'roots',
		see: ['power']
	},
	{
		key: 'polynomial',
		term: 'Polynomial',
		def: 'A sum of powers of a letter, each with a number (its *coefficient*) in front, like \\(3x^2-2x+5\\). The largest exponent is the *degree*. Polynomials are added power by power and multiplied by opening brackets.',
		chapter,
		anchor: 'polynomials',
		see: ['power']
	},
	{
		key: 'remainder',
		term: 'Remainder, even and odd',
		def: 'What is left over when \\(x\\) is divided by \\(n\\): \\(x = nq+r\\) with \\(0\\le r\\lt n\\). If \\(r = 0\\), then \\(n\\) *divides* \\(x\\). Dividing by \\(2\\) sorts the whole numbers into even ones, \\(2k\\), and odd ones, \\(2k+1\\).',
		chapter,
		anchor: 'primes',
		see: ['prime-number', 'gcd']
	},
	{
		key: 'prime-number',
		term: 'Prime number',
		def: 'A whole number greater than \\(1\\) that only \\(1\\) and itself divide: \\(2, 3, 5, 7, 11, \\dots\\) Every whole number from \\(2\\) on is a product of primes, and in only one way apart from their order.',
		chapter,
		anchor: 'prime-numbers',
		see: ['gcd', 'remainder']
	},
	{
		key: 'gcd',
		term: 'Greatest common divisor',
		def: '\\(\\gcd(a, b)\\), the largest whole number that divides both \\(a\\) and \\(b\\): the side of the largest square tile that covers an \\(a\\times b\\) sheet. For example \\(\\gcd(12, 18) = 6\\). If it is \\(1\\), the two numbers are *prime to each other*, or *coprime*.',
		chapter,
		anchor: 'gcd',
		see: ['least-common-multiple', 'prime-number', 'order-of-an-element']
	},
	{
		key: 'least-common-multiple',
		term: 'Least common multiple',
		def: 'The smallest positive whole number that both \\(a\\) and \\(b\\) divide. For \\(4\\) and \\(6\\) it is \\(12\\).',
		chapter,
		anchor: 'lcm',
		see: ['gcd']
	},
	{
		key: 'factorial',
		term: 'Factorial, n choose k',
		def: '\\(n! = n\\cdot(n-1)\\cdots2\\cdot1\\), the number of orders in which \\(n\\) things can stand; \\(0! = 1\\). The number of ways to choose \\(k\\) of them, when the order does not matter, is \\(\\binom nk\\), so there are \\(\\binom n2 = \\frac{n(n-1)}2\\) pairs.',
		chapter,
		anchor: 'counting'
	},
	{
		key: 'sigma-sign',
		term: 'Sum sign Σ',
		def: '\\(\\sum_{k=1}^n a_k\\) is \\(a_1+a_2+\\dots+a_n\\): the counter \\(k\\) runs from the number below to the number above, and everything it brings is added up. With only a condition underneath, the sum runs over everything that satisfies it.',
		chapter,
		anchor: 'sigma'
	},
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
	},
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
