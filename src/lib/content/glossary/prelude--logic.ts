import type { GlossaryEntry } from './types';

const chapter = 'prelude/logic';

export const entries: GlossaryEntry[] = [
	{
		key: 'axiom',
		term: 'Axiom',
		def: 'A statement from which a theory begins and which is not proved in it. Some axioms describe what is meant (“through two points there is exactly one line”), others are the rules of a game: whatever keeps them, such as the group axioms, deserves the name.',
		chapter,
		anchor: 'axioms',
		see: ['definition', 'theorem']
	},
	{
		key: 'statement',
		term: 'Statement',
		def: 'A sentence that is either true or false, with no middle way, such as “7 is prime”. “\\(x>3\\)” becomes a statement only once we know which \\(x\\) is meant.',
		chapter,
		anchor: 'logic',
		see: ['universal-quantifier']
	},
	{
		key: 'definition',
		term: 'Definition',
		def: 'A precise membership test that introduces a new word. By an almost-universal convention, definitions are written with “if” but mean “if and only if”.',
		chapter,
		anchor: 'definitions',
		see: ['theorem']
	},
	{
		key: 'theorem',
		term: 'Theorem, proposition, lemma, corollary',
		def: 'True statements with proofs, labelled by importance: a *theorem* is a major result, a *proposition* a lesser one, a *lemma* a stepping stone, a *corollary* a quick consequence.',
		chapter,
		anchor: 'statements',
		see: ['proof', 'hypothesis']
	},
	{
		key: 'hypothesis',
		term: 'Hypothesis and conclusion',
		def: 'In “if [hypotheses], then [conclusion]”, the hypotheses are what we may assume and the conclusion is what follows. Before you use a theorem, check that all its hypotheses hold.',
		chapter,
		anchor: 'hypotheses',
		see: ['implication']
	},
	{
		key: 'conjunction',
		term: 'And, or, not (∧, ∨, ¬)',
		def: '\\(P\\wedge Q\\) holds when both hold; \\(P\\vee Q\\) when at least one holds (“or” is inclusive); \\(\\neg P\\) when \\(P\\) fails. De Morgan: \\(\\neg(P\\wedge Q)\\equiv\\neg P\\vee\\neg Q\\).',
		chapter,
		anchor: 'and-or-not',
		see: ['negation']
	},
	{
		key: 'implication',
		term: 'Implication (⇒)',
		def: '\\(P\\Rightarrow Q\\), “if \\(P\\) then \\(Q\\)”: a promise that is broken only when \\(P\\) is true and \\(Q\\) is false. Also read “\\(P\\) only if \\(Q\\)”, “\\(P\\) is sufficient for \\(Q\\)”.',
		chapter,
		anchor: 'if-then',
		see: ['vacuous-truth', 'converse', 'contrapositive']
	},
	{
		key: 'vacuous-truth',
		term: 'Vacuous truth',
		def: 'An implication whose hypothesis is false is true, because its promise cannot be broken. So “every element of \\(\\varnothing\\) is purple” is true.',
		chapter,
		anchor: 'if-then',
		see: ['implication']
	},
	{
		key: 'converse',
		term: 'Converse',
		def: 'The converse of \\(P\\Rightarrow Q\\) is \\(Q\\Rightarrow P\\). It is a different statement and may be false when the original is true.',
		chapter,
		anchor: 'converse',
		see: ['contrapositive']
	},
	{
		key: 'contrapositive',
		term: 'Contrapositive',
		def: 'The contrapositive of \\(P\\Rightarrow Q\\) is \\(\\neg Q\\Rightarrow\\neg P\\). It always says the same thing as the original. Invariants use it to prove that two shapes are different.',
		chapter,
		anchor: 'converse',
		see: ['converse', 'implication']
	},
	{
		key: 'if-and-only-if',
		term: 'If and only if (⇔, iff)',
		def: '\\(P\\iff Q\\) means \\(P\\Rightarrow Q\\) and \\(Q\\Rightarrow P\\): the two statements are equivalent, each necessary and sufficient for the other.',
		chapter,
		anchor: 'logic',
		see: ['implication']
	},
	{
		key: 'universal-quantifier',
		term: 'For all (∀)',
		def: '\\(\\forall x\\), “for every \\(x\\)”. To prove a ∀-statement, argue for an arbitrary \\(x\\); to disprove it, one counterexample is enough.',
		chapter,
		anchor: 'quantifiers',
		see: ['existential-quantifier', 'counterexample']
	},
	{
		key: 'existential-quantifier',
		term: 'There exists (∃, ∃!)',
		def: '\\(\\exists x\\), “there is at least one \\(x\\)”; \\(\\exists!\\,x\\), “there is exactly one”. The order of quantifiers matters: \\(\\forall x\\,\\exists y\\) lets \\(y\\) depend on \\(x\\).',
		chapter,
		anchor: 'quantifiers',
		see: ['universal-quantifier']
	},
	{
		key: 'counterexample',
		term: 'Counterexample',
		def: 'A single case in which a “for all” statement fails. One counterexample disproves it; no number of examples proves it.',
		chapter,
		anchor: 'quantifiers',
		see: ['universal-quantifier']
	},
	{
		key: 'negation',
		term: 'Negation',
		def: 'The statement that says the opposite. Push \\(\\neg\\) inward: \\(\\neg\\forall\\) becomes \\(\\exists\\neg\\), \\(\\neg\\exists\\) becomes \\(\\forall\\neg\\), and \\(\\neg(P\\Rightarrow Q)\\) becomes \\(P\\wedge\\neg Q\\).',
		chapter,
		anchor: 'negation',
		see: ['conjunction', 'universal-quantifier']
	}
];
