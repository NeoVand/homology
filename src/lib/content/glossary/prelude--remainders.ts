import type { GlossaryEntry } from './types';

const chapter = 'prelude/remainders';

export const entries: GlossaryEntry[] = [
	{
		key: 'power',
		term: 'Power, exponent',
		def: '\\(a^n\\) is \\(n\\) factors \\(a\\) multiplied together; \\(n\\) is the exponent. One step down in the exponent divides by \\(a\\), so \\(a^0 = 1\\) and \\(a^{-n} = 1/a^n\\). Exponents add: \\(a^m\\cdot a^n = a^{m+n}\\).',
		chapter,
		anchor: 'powers',
		see: ['square-root', 'polynomial']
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
	}
];
