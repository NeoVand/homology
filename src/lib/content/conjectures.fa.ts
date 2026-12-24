// The Persian text of conjectures.ts, keyed by the record's key. The years stay
// as in the English record; Persian digits are added when they are printed.
import type { Problem } from './conjectures';

export type ProblemText = Pick<Problem, 'name' | 'posed' | 'statement' | 'known'> & Partial<Pick<Problem, 'settled' | 'wayIn'>>;

export const problemsFa: Record<string, ProblemText> = {};
