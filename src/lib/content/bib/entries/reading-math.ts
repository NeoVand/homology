// Works cited in 0.3 “How to read mathematics”.
import type { Work } from '../index';

export const works: Work[] = [
	{
		key: 'aristotle-prior-analytics',
		authors: ['Aristotle'],
		year: 'c. 350 BC',
		title: 'Prior Analytics',
		venue: 'translated by A. J. Jenkinson',
		url: 'https://www.ellopos.net/elpenor/greek-texts/ancient-greece/aristotle/prior-analytics.asp?pg=41',
		free: true,
		kind: 'book'
	},
	{
		key: 'lean-rh2026',
		authors: ['Lean FRO', 'Mathlib Initiative'],
		label: 'Lean FRO & Mathlib Initiative',
		year: 2026,
		title: 'Lean verification of the Riemann Hypothesis',
		venue: 'joint statement, Lean community blog, 21 November 2026',
		url: 'https://leanprover-community.github.io/blog/posts/riemann-hypothesis/',
		free: true,
		kind: 'web'
	}
];
