import type { GlossaryEntry } from './types';

const chapter = 'prelude/reading-math';

export const entries: GlossaryEntry[] = [
	{
		key: 'conjecture',
		term: 'Conjecture',
		def: 'A precise statement believed to be true but not yet proved. A conjecture may end up proved (Fermat’s last theorem), disproved (Euler’s sum of powers conjecture), shown to be undecidable (the continuum hypothesis), or stay open (Goldbach’s conjecture).',
		chapter,
		anchor: 'conjectures',
		see: ['theorem']
	}
];
