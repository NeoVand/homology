import type { GlossaryEntry } from './types';

const chapter = 'prelude/proofs';

export const entries: GlossaryEntry[] = [
	{
		key: 'proof',
		term: 'Proof',
		def: 'An argument that convinces a careful sceptic, because each step rests on a definition, an earlier result or logic. Its end is marked ∎.',
		chapter,
		anchor: 'proofs',
		see: ['proof-by-contradiction', 'induction']
	},
	{
		key: 'proof-by-contrapositive',
		term: 'Proof by contrapositive',
		def: 'Proving \\(P\\Rightarrow Q\\) by proving the equivalent \\(\\neg Q\\Rightarrow\\neg P\\) instead.',
		chapter,
		anchor: 'proofs',
		see: ['contrapositive', 'proof']
	},
	{
		key: 'proof-by-contradiction',
		term: 'Proof by contradiction',
		def: 'Assume the statement is false and derive an impossibility; then the statement must be true. Classic example: \\(\\sqrt2\\) is irrational.',
		chapter,
		anchor: 'proofs',
		see: ['proof']
	},
	{
		key: 'double-inclusion',
		term: 'Double inclusion',
		def: 'To show two sets are equal, show every element of the first is in the second and every element of the second is in the first: \\(A\\subseteq B\\) and \\(B\\subseteq A\\).',
		chapter,
		anchor: 'double-inclusion',
		see: ['proof']
	},
	{
		key: 'induction',
		term: 'Induction',
		def: 'To prove a statement for all \\(n = 1,2,3,\\dots\\): prove it for \\(n=1\\) (base case) and show that truth for \\(n\\) implies truth for \\(n+1\\) (inductive step). Like a row of falling dominoes.',
		chapter,
		anchor: 'proofs',
		see: ['proof']
	},
	{
		key: 'well-defined',
		term: 'Well-defined',
		def: 'A rule is well defined when it gives one unambiguous answer, however its input is presented. A rule on equivalence classes, \\(f([x]) = F(x)\\), is well defined when equivalent representatives give the same answer.',
		chapter,
		anchor: 'well-defined',
		see: ['proof']
	},
	{
		key: 'defined-as',
		term: 'Defined as (:=)',
		def: '\\(A := B\\) means “\\(A\\) is defined to be \\(B\\)”. It claims nothing; it gives \\(B\\) the new name \\(A\\).',
		chapter,
		anchor: 'sameness'
	},
	{
		key: 'push-forward-pull-back',
		term: 'Subscripts push forward, superscripts pull back',
		def: 'Along a map \\(f\\colon X\\to Y\\), points travel forward and measurements travel backward (\\(g\\mapsto g\\circ f\\)). Homology uses lower indices and \\(f_*\\); cohomology uses upper indices and \\(f^*\\).',
		chapter,
		anchor: 'push-pull'
	},
	{
		key: 'walk-over-every-bridge',
		term: 'Walk over every bridge',
		def: 'A walk that uses every bridge of a network once and only once. Whoever passes through a place uses up two of its bridges, one to come and one to go. So at most two places can have an odd number of bridges: the beginning and the end. In Königsberg there were four.',
		chapter,
		anchor: 'bridges',
		see: ['konigsberg', 'proof-by-contradiction']
	},
	{
		key: 'endlessly-many-primes',
		term: 'Endlessly many primes',
		def: 'Euclid’s theorem: whatever list of primes you take, there is a prime that is not on it. Multiply the whole list and add one: each prime on the list leaves one over, so the primes that go into the result are new.',
		chapter,
		anchor: 'euclids-machine',
		see: ['prime-number', 'proof']
	}
];
