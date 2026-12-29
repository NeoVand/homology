<script lang="ts">
	import Epigraph from '$lib/components/prose/Epigraph.svelte';
	import Ahead from '$lib/components/prose/Ahead.svelte';
	import Definition from '$lib/components/prose/Definition.svelte';
	import Theorem from '$lib/components/prose/Theorem.svelte';
	import Proposition from '$lib/components/prose/Proposition.svelte';
	import Proof from '$lib/components/prose/Proof.svelte';
	import Example from '$lib/components/prose/Example.svelte';
	import Intuition from '$lib/components/prose/Intuition.svelte';
	import KeyIdea from '$lib/components/prose/KeyIdea.svelte';
	import Warning from '$lib/components/prose/Warning.svelte';
	import Remark from '$lib/components/prose/Remark.svelte';
	import Question from '$lib/components/prose/Question.svelte';
	import Recap from '$lib/components/prose/Recap.svelte';
	import Exercise from '$lib/components/prose/Exercise.svelte';
	import Figure from '$lib/components/prose/Figure.svelte';
	import SignNote from '$lib/components/prose/SignNote.svelte';
	import Term from '$lib/components/prose/Term.svelte';
	import Ref from '$lib/components/prose/Ref.svelte';
	import FurtherReading from '$lib/components/prose/FurtherReading.svelte';
	import Cite from '$lib/components/prose/Cite.svelte';
	import History from '$lib/components/prose/History.svelte';
	import FormulaDecoder from '$lib/figures/prelude/reading-math/FormulaDecoder.svelte';
	import QuantifierDuel from '$lib/figures/prelude/reading-math/QuantifierDuel.svelte';
	import NegationMachine from '$lib/figures/prelude/reading-math/NegationMachine.svelte';
	import PromiseCards from '$lib/figures/prelude/reading-math/PromiseCards.svelte';
	import WasonCards from '$lib/figures/prelude/reading-math/WasonCards.svelte';
	import SymbolAtlas from '$lib/figures/prelude/reading-math/SymbolAtlas.svelte';
	import SamenessLadder from '$lib/figures/prelude/reading-math/SamenessLadder.svelte';
	import PushPull from '$lib/figures/prelude/reading-math/PushPull.svelte';
	import InductionSquares from '$lib/figures/prelude/reading-math/InductionSquares.svelte';
	import GoldbachComet from '$lib/figures/prelude/reading-math/GoldbachComet.svelte';
	import Conjecture from '$lib/components/prose/Conjecture.svelte';
	import { href } from '$lib/util/paths';

	const reading = [
		{
			title: 'Book of Proof, Chapters 2 and 4–10',
			author: 'Richard Hammack',
			url: 'https://richardhammack.github.io/BookOfProof/',
			note: 'Logic, quantifiers and every proof shape in this chapter (direct, contrapositive, contradiction, induction), explained slowly, with many exercises. The best free companion to this chapter.',
			kind: 'book' as const,
			free: true
		},
		{
			title: 'How to Prove It: A Structured Approach',
			author: 'Daniel J. Velleman',
			url: 'https://www.cambridge.org/core/books/how-to-prove-it/6D2965D625C6836CD4A785A2C843B3DA',
			note: 'Teaches you to find a proof by looking at the logical form of what you want to prove. If you enjoyed the quantifiers and the negation machine, this is where they lead.',
			kind: 'book' as const
		},
		{
			title: 'Reading Mathematics (Mathematical Communication)',
			author: 'MAA Mathematical Communication project',
			url: 'https://mathcomm.org/writing/reading-mathematics/',
			note: 'A gathering of advice on reading mathematics, including Simonson and Gouvêa’s essay “How to Read Mathematics” (“don’t miss the big picture”, “make the idea your own”).',
			kind: 'web' as const,
			free: true
		},
		{
			title: 'Proofs: A Long-Form Mathematics Textbook',
			author: 'Jay Cummings',
			url: 'https://longformmath.com/proofs-book/',
			note: 'A friendly, chatty introduction that shows the “scratch work” behind each proof: how it was found, and not only how it is written down.',
			kind: 'book' as const
		},
		{
			title: 'There’s more to mathematics than rigour and proofs',
			author: 'Terence Tao',
			url: 'https://terrytao.wordpress.com/career-advice/theres-more-to-mathematics-than-rigour-and-proofs/',
			note: 'The three stages of mathematical education (pre-rigorous, rigorous, post-rigorous), and why rigour should sharpen intuition and not replace it.',
			kind: 'web' as const,
			free: true
		},
		{
			title: 'On proof and progress in mathematics',
			author: 'William P. Thurston',
			url: 'https://arxiv.org/abs/math/9404236',
			note: 'A great mathematician on what it means to understand mathematics, and on the many ways people think about the same idea.',
			kind: 'paper' as const,
			free: true
		}
	];
</script>

<Epigraph author="Paul Halmos" source="I Want to Be a Mathematician (1985)">Don’t just read it; fight it! Ask your own questions, look for your own examples, discover your own proofs.</Epigraph>

<p class="lead">
	Try to read this aloud: \(H_n(X) = \ker\partial_n/\im\partial_{n+1}\). It is the formula you were allowed not to understand in the first chapter, and it looks less like a sentence than like something a cat typed. But it is a sentence. It has a subject and a
	verb, and mathematicians say it to each other over lunch. Mathematics is written in a language of its own, with a few
	hundred symbols, a few dozen stock phrases and a logic stricter than any lawyer’s. It is not so much difficult as dense: a single line can hold a paragraph of meaning. This chapter is your phrasebook. Nobody learns a phrasebook by heart, so read it once, and
	come back whenever a symbol or a sentence stops you. When we reach the end, you will read that line aloud yourself.
</p>

<p>
	The bag is packed now: numbers and letters, an address for every point, a ruler, and a way round the circle. One thing is still missing before we can start to build, and it
	weighs nothing. So far we have talked the way people talk. From the next chapter on we make new things, and words are all they are made of. Then it matters exactly what a small word like “or”, “if” or “every” promises.
</p>

<Ahead>
	<p>
		Every chapter is written in this language, and three phrases will be used again and again. The
		<strong>contrapositive</strong> is how all of algebraic topology tells shapes apart: “if two shapes were the same, their numbers
		would match; the numbers do not match; so the shapes are different” (<Ref to="homology/invariance" />). The
		<strong>well-defined</strong> check is the safety test we run whenever we declare different things to be the same (<Ref
			to="foundations/equivalence"
		/>). And the reflex <strong>subscripts push forward, superscripts pull back</strong> is the difference between homology
		(Part III) and cohomology (Part IV).
	</p>
</Ahead>

<h2 id="building-blocks">What a page of mathematics is made of</h2>

<p>
	A page of a novel is a stream of sentences. A page of mathematics is built from a handful of standard blocks, each with a
	label, and each with a different job. Knowing the job tells you how to read the block.
</p>

<div class="table-wrap">
	<table>
		<thead><tr><th>Block</th><th>Its job</th><th>How to read it</th></tr></thead>
		<tbody>
			<tr><td><strong>Definition</strong></td><td>Introduces a new word and says exactly which things deserve it.</td><td>Slowly. Find an example and a non-example before moving on.</td></tr>
			<tr><td><strong>Theorem</strong></td><td>An important true statement, with a proof.</td><td>Separate the hypotheses (what is assumed) from the conclusion (what follows).</td></tr>
			<tr><td><strong>Proposition</strong></td><td>A true statement of medium importance.</td><td>Like a theorem, but less famous.</td></tr>
			<tr><td><strong>Lemma</strong></td><td>A stepping stone: a result proved mainly to help prove something else.</td><td>Ask what it is for; look ahead to where it is used.</td></tr>
			<tr><td><strong>Corollary</strong></td><td>A quick consequence of a theorem just proved.</td><td>Check that you can see why it follows.</td></tr>
			<tr><td><strong>Conjecture</strong></td><td>A statement believed to be true, but not yet proved.</td><td>As an invitation. Test it on examples, find where it gets hard, and remember that evidence is not proof.</td></tr>
			<tr><td><strong>Proof</strong></td><td>The argument that shows why a statement is true. It ends with ∎.</td><td>Line by line, with a pencil. Every step should be justified.</td></tr>
			<tr><td><strong>Example / Non-example</strong></td><td>A specific object that does (or does not) satisfy a definition.</td><td>Check it yourself against the definition.</td></tr>
			<tr><td><strong>Remark</strong></td><td>A comment: context, warnings, connections.</td><td>Optional on a first reading, often illuminating on a second.</td></tr>
		</tbody>
	</table>
</div>

<p>
	The words “theorem”, “proposition” and “lemma” describe the <em>importance</em> of a result, not its kind: all three are true
	statements with proofs. A conjecture is another kind of sentence altogether: nobody knows yet whether it is true. In this book
	each block lives in its own coloured box, so you can always see what kind of sentence you are reading. Some boxes are the book’s
	own: key ideas, intuition, warnings, history notes, and questions to pause and ponder. The conjecture boxes describe open
	problems from every part of the subject, together with what is known about them, and the <a href={href('/problems/')}>Open Problems</a>
	page collects them all.
</p>

<h3>Definitions are membership tests</h3>

<p>
	A mathematical definition is a <em>test</em>. Each clause is a box to tick, and an object qualifies when every box is ticked, and
	only then. Here is a definition you have known since childhood, written the way a mathematician would write it. (An
	<em>integer</em> is a whole number, which may be positive, negative or zero.)
</p>

<Definition title="Even number" id="def-even">
	<p>
		An integer \(n\) is <dfn>even</dfn> if \(n = 2k\) for some integer \(k\), and <dfn>odd</dfn> if \(n = 2k+1\) for some integer \(k\).
	</p>
</Definition>

<p>
	Run some objects through the test. Is \(6\) even? Yes: \(6 = 2\cdot 3\), and \(3\) is an integer. Is \(-4\) even? Yes,
	\(-4 = 2\cdot(-2)\). Is \(0\) even? People often hesitate here, but the definition does not: \(0 = 2\cdot0\), so yes. Is
	\(7\)? Here the test gets interesting. The equation \(7 = 2k\) does have a solution, \(k = 3.5\), but \(3.5\) is not an
	integer, so \(7\) fails. It fails on a single clause, “for some <em>integer</em>”, and that shows you what the clause is for:
	without it, every number would be even. <em>Non-examples</em> that almost qualify are the quickest way to see what each part
	of a definition is doing.
</p>

<p>
	There is one convention you must know. Read literally, “\(n\) is even <em>if</em> \(n = 2k\)” only says that numbers of the
	form \(2k\) are even; it does not seem to say that <em>every</em> even number has this form. But a definition is always meant both
	ways. It gives a name to these things and to nothing else, so inside a definition the little word “if” really means “if, and only
	if”. Everywhere else in mathematics, as you will soon see, the two are worlds apart.
</p>

<h3>Theorems have hypotheses and a conclusion</h3>

<p>
	Most theorems have the shape “<em>if</em> [hypotheses], <em>then</em> [conclusion]”. The hypotheses are what you are allowed to
	assume; the conclusion is what you get. You can take a theorem apart this way even when you do not understand its words. Here is one
	from topology. (\(f\colon X\to Y\) is read “\(f\) from \(X\) to \(Y\)”, and \(f(X)\) is read “\(f\) of \(X\)”.)
</p>

<Theorem>
	<p>If \(f\colon X\to Y\) is continuous and \(X\) is compact, then \(f(X)\) is compact.</p>
</Theorem>

<p>
	You do not yet know what “continuous” or “compact” mean (that is <Ref to="topology/spaces" />), yet you can already say: there
	are two hypotheses, “\(f\) is continuous” and “\(X\) is compact”, and one conclusion, “\(f(X)\) is compact”. Before you can use a
	theorem, you must check <em>all</em> of its hypotheses. And two questions are worth asking every time: is each hypothesis
	really necessary, and where does the proof use it?
</p>

<h3 id="conjectures">Conjectures: mathematics in the making</h3>

<p>
	Most theorems began as guesses. A guess that has been stated precisely, tested and shared, but not yet proved, is a
	<Term t="conjecture">conjecture</Term>, and conjectures are where much of mathematics happens: they tell a field what to try to
	prove next. George Pólya put it this way: “mathematics in the making resembles any other human knowledge in the making. You have
	to guess a mathematical theorem before you prove it; you have to guess the idea of the proof before you carry through the
	details” <Cite k="polya1954" loc="vol. I, p. vi" />.
</p>

<p>
	A saying that mathematicians like to repeat, though hardly anyone can tell you where it comes from, ranks the work: a mathematician
	proves theorems, a good mathematician makes conjectures, and a great one creates definitions. It is unfair to proofs, which are the
	only way a guess becomes knowledge. But it is right that knowing <em>what</em> to prove is much of the art, and that the deepest
	contributions are often new ways of seeing, written down as definitions.
</p>

<p>
	Bernhard Riemann gave mathematics both: a new definition and a great conjecture. In 1854 he gave a lecture that introduced what we
	now call manifolds, spaces that look like flat space near each of their points <Cite k="riemann1854" />; you will meet them, with a
	modern definition, in <Ref to="topology/manifolds" />. In 1859, in a paper of barely ten pages on counting <Ref to="prelude/remainders" hash="prime-numbers">primes</Ref>, he guessed that
	the zeros of a certain function, apart from some that are easy to find, all lie on one line in the plane <Cite k="riemann1859" />.
	That guess, the Riemann hypothesis, kept mathematicians busy for more than a century and a half. In November 2026 a proof was
	announced that had been found with the help of an AI model and checked, line by line, by a computer <Cite k="lean-rh2026" />.
</p>

<p>
	What should you think when you hear such news? A claimed proof is not yet a theorem, whether it comes from a student, a famous
	professor or a machine. It becomes one when experts have followed every step, or when a <em>proof assistant</em>, a program that
	accepts a line only if the rules of logic allow it, has checked them all; and even then people keep working until they see
	<em>why</em> it is true. The conjecture boxes in this book tell you, for each problem, how far that has got.
</p>

<p>Here is what can become of a conjecture.</p>
<ul>
	<li>
		<strong>Proved.</strong> Pierre de Fermat wrote, around 1637, that \(x^n + y^n = z^n\) has no solutions in positive whole numbers when \(n\ge3\). (For \(n = 2\) there are plenty: \(3^2+4^2 = 5^2\).) Andrew Wiles announced a proof in 1993; a gap was found, and in 1994 he closed it, with a final step done
		together with Richard Taylor <Cite k="wiles1995,taylor-wiles1995" />.
	</li>
	<li>
		<strong>Disproved.</strong> In 1769 Leonhard Euler conjectured that a fifth power cannot be a sum of fewer than five fifth powers,
		and similarly for the other powers from the third on. In 1966 Leon Lander and Thomas Parkin found, by computer search, that
		\(27^5 + 84^5 + 110^5 + 133^5 = 144^5\) <Cite k="lander-parkin1966" />.
	</li>
	<li>
		<strong>Undecidable.</strong> Some questions cannot be settled at all by the usual axioms of mathematics, the ground rules from
		which everything else is proved. The first famous example is about sizes of infinity, and it appears in <Ref
			to="foundations/sets-and-functions"
		/>.
	</li>
	<li><strong>Still open.</strong> Like Goldbach’s conjecture, in the box below, which has been waiting since 1742.</li>
</ul>

<Warning title="Evidence is not proof">
	<p>
		In 1919 George Pólya conjectured that, for every \(n\ge2\), at least half of the numbers from \(1\) to \(n\) have an odd number
		of prime factors, counted with repetition (so \(12 = 2\cdot2\cdot3\) counts three). It holds for every \(n\) you are likely to
		try, and it held for every \(n\) anyone tried for decades. It is false: the smallest counterexample is \(n = 906{,}150{,}257\)
		<Cite k="haselgrove1958,tanaka1980" />. A conjecture checked in almost a billion cases is still a conjecture.
	</p>
</Warning>

<p>
	One of the oldest open conjectures is simple enough to explain to a child. Take an even number, say \(10\), and try to write it as a
	sum of two primes, numbers above \(1\) that only \(1\) and themselves divide. There are two ways: \(3+7\) and \(5+5\). For
	\(100\) there are six. Is there always at least one? Goldbach’s conjecture says yes, for every even number from \(4\) on. Choose a
	number of your own, count its ways by hand, and let the figure check you.
</p>

<Figure num="0.7.1" title="Goldbach’s comet" hint="Hover or tap the cloud · type your own even number · change the range">
	<GoldbachComet />
	{#snippet caption()}
		The even numbers run along the bottom. Above each of them there is a dot, and its height counts the ways to write that number as a sum of two primes \(p + q\) with \(p\le q\). The cloud
		rises and, once past its start, never comes near zero, which is why hardly anyone doubts Goldbach’s conjecture; but no picture,
		however large, is a proof. The bands are real: an even number divisible by \(3\) has noticeably more ways than its neighbours, and
		one divisible by \(5\) somewhat more. (The figure opens on \(1742\), the year of Goldbach’s letter.)
	{/snippet}
</Figure>

<Conjecture k="goldbach">
	<p>
		Goldbach’s own letter counted \(1\) as a prime, as some mathematicians of his time did; the form above is the one Euler gave in
		his reply.
	</p>
</Conjecture>

<h2 id="logic">The logic of mathematical sentences</h2>

<p>
	Everyday language lets its small words wobble. A parent who says “if you don’t finish your vegetables, there is no
	pudding” is heard by every child as promising pudding if they do, although, strictly speaking, nothing of the kind was said. A
	proof cannot afford that wobble, so mathematics gives each small word one fixed meaning.
</p>

<p>
	Sentences need something to be about, so let us first borrow a few words from the next chapter. A <em>set</em> is a collection of
	things, and the things in it are its <em>elements</em>. A set may also have nothing in it, like an empty box; then it is the
	<em>empty set</em>. Two sets will turn up all the time: \(\Z\), the integers \(\dots,-2,-1,0,1,2,\dots\), and \(\R\), the real
	numbers, which are all the points of the number line, whole numbers, fractions, \(\sqrt2\), \(\pi\) and all. (\(\R\) is for “real”; \(\Z\) is for <em>Zahlen</em>, the German word for numbers.) The sign \(\in\) is
	read “in”: \(3\in\Z\) says that \(3\) is an element of \(\Z\).
</p>

<p>
	Now the sentences. A <dfn>statement</dfn> is a sentence that is either true or false, with no middle way. “\(7\) is a prime number”
	is a true statement; “\(2+2=5\)” is a false one. We need not know which of the two it is: Goldbach’s conjecture is a statement too.
	But “\(x>3\)” is not yet a statement, because its truth depends on \(x\). It becomes one as soon as we know what \(x\) is, or as soon
	as we put “for every \(x\)” or “for some \(x\)” in front of it, which is the subject of the next section. Statements are combined
	with a handful of small words, and those are what we pin down now.
</p>

<h3>And, or, not</h3>

<ul>
	<li>
		“\(P\) <strong>and</strong> \(Q\)”, written \(P\wedge Q\), is true when both \(P\) and \(Q\) are true. (The symbol \(\wedge\) looks like an A, for “and”. The \(P\) is for “proposition”, another word for a statement, and \(Q\) is simply the next letter.)
	</li>
	<li>
		“\(P\) <strong>or</strong> \(Q\)”, written \(P\vee Q\), is true when at least one of them is true, and also when both are. This
		is the <em>inclusive</em> or. In everyday speech, “tea or coffee?” usually means one or the other, not both; a mathematician may
		have both.
	</li>
	<li>“<strong>not</strong> \(P\)”, written \(\neg P\), is true when \(P\) is false, and false when \(P\) is true.</li>
</ul>

<p>
	Now put “not” in front of the other two. If someone tells you “it is not true that I speak French and German”, what do you know about
	them? They may speak neither, or just one of the two; all you know is that at least one is missing. If they say “it is not true that I
	speak French or German”, both are missing. These are De Morgan’s laws: “not (\(P\) and \(Q\))” means “not \(P\), or not \(Q\)”, and
	“not (\(P\) or \(Q\))” means “not \(P\), and not \(Q\)”.
</p>

<h3>If … then: an implication is a promise</h3>

<p>
	The little word that does the most work in mathematics is “if”. The statement “if \(P\) then \(Q\)”, written \(P\Rightarrow Q\) and
	read “\(P\) implies \(Q\)”, is best understood as a <em>promise</em>: whenever \(P\) happens, \(Q\) will happen too. A promise is
	broken in exactly one situation, when \(P\) happens and \(Q\) does not. In every other situation the promise is kept.
</p>

<Figure title="Promises kept and broken" hint="Judge each situation · then compare the columns" num="0.7.2">
	<PromiseCards />
	{#snippet caption()}
		The promise \(P\Rightarrow Q\) in four situations. Only the second card breaks it. The last two, with no rain at all, keep it
		automatically: the promise said nothing about dry days. Add the columns for the converse \(Q\Rightarrow P\) and the
		contrapositive \(\neg Q\Rightarrow\neg P\), which we meet in a moment: the contrapositive agrees with the promise in every row, the
		converse does not.
	{/snippet}
</Figure>

<p>
	The last two cards are the ones people find strange. If it does not rain, the promise “if it rains, I bring an umbrella” cannot
	have been broken, whatever I did. In logic, “not broken” counts as true. A statement \(P\Rightarrow Q\) whose hypothesis \(P\) is
	false is called <dfn>vacuously true</dfn>. So “if \(2+2 = 5\), then the Moon is made of cheese” is a true statement: a
	silly one, but true.
</p>

<p>
	Why does mathematics want such a convention? Imagine an empty box, and suppose I tell you: “every apple in this box is purple.”
	To catch me lying you would have to take out an apple that is not purple, and you cannot, because there is no apple. So the claim
	stands. In the language of sets it reads “every element of the empty set is purple”, that is: for every \(x\), <em>if</em> \(x\) is in
	the empty set, <em>then</em> \(x\) is purple. The “if” never happens, so the promise is never broken, and the statement is vacuously
	true. The same goes for any other property you put in place of “purple”. This will matter: sooner or later we meet the empty set and
	the empty shape, and they pass every test of this kind.
</p>

<p>There are many ways to say \(P\Rightarrow Q\) in words, and you will meet all of them:</p>

<ul>
	<li>if \(P\), then \(Q\); \(\quad Q\) if \(P\); \(\quad Q\) whenever \(P\);</li>
	<li>\(P\) implies \(Q\); \(\quad P\) only if \(Q\);</li>
	<li>\(P\) is <em>sufficient</em> for \(Q\); \(\quad Q\) is <em>necessary</em> for \(P\).</li>
</ul>

<p>
	“\(P\) only if \(Q\)” trips everyone up at first: it means that \(P\) cannot happen without \(Q\), which is the same promise as
	\(P\Rightarrow Q\). “You may board only if you have a ticket” rules out boarding without a ticket; it does not promise that a
	ticket gets you on board.
</p>

<h3>Converse and contrapositive</h3>

<p>Every implication \(P\Rightarrow Q\) has two famous relatives:</p>

<ul>
	<li>its <dfn>converse</dfn>, \(Q\Rightarrow P\), which swaps the two sides;</li>
	<li>its <dfn>contrapositive</dfn>, \(\neg Q\Rightarrow\neg P\), which swaps them <em>and</em> negates both.</li>
</ul>

<Example title="One true statement, two relatives">
	<p>
		<strong>Statement:</strong> if \(n\) is divisible by \(4\), then \(n\) is even. True: \(n = 4k = 2(2k)\).
	</p>
	<p>
		<strong>Converse:</strong> if \(n\) is even, then \(n\) is divisible by \(4\). False: \(6\) is even but not divisible by \(4\).
	</p>
	<p>
		<strong>Contrapositive:</strong> if \(n\) is not even (odd), then \(n\) is not divisible by \(4\). True, and it has to be,
		because it says the same thing as the statement.
	</p>
</Example>

<Question title="Check yourself: which says the same thing?">
	<p>
		Take the statement “every square is a rectangle”, that is, “if a shape is a square, then it is a rectangle”. Which of these
		says the same thing? (a) Every rectangle is a square. (b) Anything that is not a rectangle is not a square. (c) Anything that is
		not a square is not a rectangle.
	</p>
	<p>
		<em>Answer:</em> only (b), the contrapositive. Statement (a) is the converse, and (c) is the contrapositive of the converse. Both
		are false: think of a long thin rectangle.
	</p>
</Question>

<p>
	An implication and its contrapositive are always both true or both false: “every \(P\) is a \(Q\)” and “anything that is not a
	\(Q\) is not a \(P\)” are the same promise, seen from opposite ends. The converse is a different promise altogether, and it can
	fail even when the original holds. Confusing the two is one of the commonest errors in reasoning, in and out of mathematics.
</p>

<p>
	The child with the vegetables made it. The parent said: “if you don’t finish, no pudding.” The child heard: “if you finish, pudding.”
	Take the contrapositive of what the child heard: “if there is no pudding, you didn’t finish.” Now lay it beside the parent’s sentence.
	The two halves have changed places: it is the <em>converse</em>, and nobody promised that. Can you do better than the child? Try
	the next puzzle before you read its explanation. Most people get it wrong the first time.
</p>

<Figure title="Which cards must you turn over?" hint="Tap the cards you would turn · then check" num="0.7.3">
	<WasonCards />
	{#snippet caption()}
		A version of the psychologist Peter Wason’s selection task (1966). The rule is a promise \(P\Rightarrow Q\) with \(P\) =
		“even” and \(Q\) = “gold”. Only two cards can break it: the even card (check \(P\Rightarrow Q\)) and the violet card (check the
		contrapositive, “not gold ⇒ not even”). Turning the gold card tests the converse, which nobody promised.
	{/snippet}
</Figure>

<KeyIdea>
	<p>
		<strong>The contrapositive is how <Term t="invariant">invariants</Term> work.</strong> Much of this book proves theorems of the shape “if two spaces are the
		same shape, then a certain number comes out the same for both”. One such number you know already, <Ref
			to="prelude/shape-of-a-question"
			hash="eulers-clue">Euler’s count</Ref
		> \(V-E+F\). The contrapositive is the useful part: “if the number comes out differently, then the two spaces are not the same
		shape”. For the sphere it is \(2\) and for the torus \(0\), so no stretching will ever turn a sphere into a torus. But beware the converse, “same
		number ⇒ same shape”, which is false: a single point and a solid disk both give \(1\), yet a point is not a disk.
	</p>
</KeyIdea>

<h3>If and only if</h3>

<p>
	When a promise holds in both directions, \(P\Rightarrow Q\) and \(Q\Rightarrow P\), we write \(P\iff Q\) and say “\(P\) if and
	only if \(Q\)”, often shortened to “\(P\) iff \(Q\)”. It means that \(P\) and \(Q\) are true in exactly the same situations: they are
	<em>equivalent</em>, and each is both necessary and sufficient for the other. To prove an “iff”, you prove two implications, one
	in each direction; proofs often label them (\(\Rightarrow\)) and (\(\Leftarrow\)).
</p>

<h2 id="quantifiers">Quantifiers: for all, there exists</h2>

<p>
	We saw that a sentence like “\(x^2\ge0\)” becomes a statement once we say <em>which</em> \(x\) we mean. Two symbols do almost all of
	this work.
</p>

<ul>
	<li>
		\(\forall\), read “<strong>for all</strong>” or “for every” (an upside-down A, for <em>all</em>). “\(\forall x\in\R,\ x^2\ge 0\)”
		is read “for every \(x\) in \(\R\), \(x\) squared is at least zero”: no real number has a negative square. True, because <Ref to="prelude/remainders" hash="squares-are-not-negative">minus times minus is plus</Ref>.
	</li>
	<li>
		\(\exists\), read “<strong>there exists</strong>” or “for some” (a backwards E, for <em>exists</em>). “\(\exists x\in\Z,\ x^2 =
		4\)” is read “there exists an \(x\) in \(\Z\) with \(x\) squared equal to four”. True: \(x=2\) works, and so does \(-2\). “There
		exists” means <em>at least one</em>.
	</li>
	<li>
		\(\exists!\), read “there exists exactly one”. “\(\exists! x\in\R,\ x^3 = 8\)” is true (only \(x=2\)), but “\(\exists!
		x\in\R,\ x^2=4\)” is false: there are two.
	</li>
</ul>

<p>
	The phrase “\(\in\R\)” names the <em>domain</em>, the collection from which the variable takes its values, and it matters:
	“\(\exists x,\ x^2 = 2\)” is true over the real numbers (\(x=\sqrt2\)) but false over the fractions, as we prove below.
</p>

<h3>Proving and disproving</h3>

<p>Each quantifier tells you what a proof, or a disproof, has to do:</p>

<ul>
	<li>
		To <strong>prove</strong> “for all \(x\), …”: take an <em>arbitrary</em> \(x\) (“let \(x\) be any real number”) and argue for it
		without using anything special about it. Checking examples, however many, is not a proof.
	</li>
	<li>To <strong>disprove</strong> “for all \(x\), …”: find a single <dfn>counterexample</dfn>, one \(x\) for which it fails.</li>
	<li>To <strong>prove</strong> “there exists \(x\), …”: exhibit one \(x\) that works.</li>
	<li>To <strong>disprove</strong> “there exists \(x\), …”: show that every \(x\) fails. That is a “for all” statement again.</li>
</ul>

<Question title="Check yourself: quantifiers over nothing">
	<p>
		Is “for every \(x\) in the empty set, \(x\neq x\)” true? And what about “there exists \(x\) in the empty set with \(x=x\)”?
	</p>
	<p>
		<em>Answer:</em> the first is true, absurd as it looks. It is the promise “if \(x\) is in the empty set, then \(x\neq x\)”, and
		nothing is ever in the empty set, so the promise is never broken: true, vacuously. The second is false, because there is nothing to
		exhibit. Over the empty set every “for all” statement is true and every “there exists” statement is false.
	</p>
</Question>

<h3>Order matters</h3>

<p>
	When a sentence has several quantifiers, changing their order can change its meaning completely. Compare: “everyone has a mother” and
	“there is someone who is everyone’s mother”. In symbols, with \(x\) and \(y\) ranging over people:
</p>
\[ \forall x\ \exists y:\ y \text{ is the mother of } x \qquad\text{versus}\qquad \exists y\ \forall x:\ y\text{ is the mother of } x. \]
<p>
	Read them aloud: “for every \(x\) there is a \(y\) such that \(y\) is the mother of \(x\)”, and “there is a \(y\) such that, for
	every \(x\), \(y\) is the mother of \(x\)”. The first is true; the second is absurd. The difference is <em>who chooses first</em>. In
	the first, \(y\) is chosen after \(x\), so it may depend on \(x\): each person has their own mother. In the second, one \(y\) must be
	chosen before seeing any \(x\), and it must work for all of them.
</p>

<p>
	The best way to feel the difference is to play it as a game. You play \(\exists\): your job is to find the values that make the
	statement true. A Sceptic plays \(\forall\): their job is to choose values that make it false. The quantifiers, read left to right, say
	who moves when. The statement is true exactly when you have a strategy that always wins.
</p>

<Figure title="The quantifier duel" hint="Play several rounds · then swap the order of the quantifiers" num="0.7.4">
	<QuantifierDuel />
	{#snippet caption()}
		The claim in play is \(x+y=0\), for integers. With \(\forall x\ \exists y\), the Sceptic chooses \(x\) first and you reply, and
		you can always win, with \(y=-x\). With \(\exists y\ \forall x\), you must commit to \(y\) first, and the Sceptic always finds an
		\(x\) that defeats it. Same symbols, different order, opposite truth values. (Try the property \(y>x\) too: there is no largest
		integer.)
	{/snippet}
</Figure>

<Remark title="Why this matters later">
	<p>
		Some famous definitions in mathematics are long chains of alternating quantifiers. The definition of
		continuity, “\(\forall\varepsilon>0\ \exists\delta>0\ \forall x\ \dots\)”, has frightened generations of students, and it is only a
		three-move game between you and a Sceptic. Once you see quantifiers as moves in a game, such definitions lose their teeth.
	</p>
</Remark>

<h3 id="negation">Negating a statement, mechanically</h3>

<p>
	To disprove a statement, you prove its negation. So you need to be able to write the negation of a complicated statement, and do
	it reliably. The good news is that it takes no cleverness at all: write “not” in front, then push it inward one step at a time
	using a handful of rules. Each time “not” passes a quantifier, the quantifier flips. Write \(P(x)\) for any statement about \(x\), such as “\(x\) passed the exam”:
</p>
\[ \neg\,\forall x\,P(x)\ \equiv\ \exists x\,\neg P(x), \qquad \neg\,\exists x\,P(x)\ \equiv\ \forall x\,\neg P(x). \]
<p>
	(The symbol \(\equiv\) here means “says the same thing as”. Between numbers the same sign does another job, as in \(8\equiv1\pmod 7\)
	in <Ref to="prelude/remainders" hash="congruence" />.) “Not everyone passed” means “someone did not pass”. “There is no one who passed” means “everyone failed”. When “not”
	passes “and”, “or” or “if … then”, it uses De Morgan’s laws and the rule of the broken promise,
	\(\neg(P\Rightarrow Q)\equiv P\wedge\neg Q\).
</p>

<Figure title="The negation machine" hint="Step through · choose another statement" num="0.7.5">
	<NegationMachine />
	{#snippet caption()}
		The \(\hole{\neg}\) moves inward one step at a time; each step uses one rule (lit up below), and what just changed is shown in
		gold. In the “boss level”, watch what happens to the condition \(\varepsilon>0\): negating “\(\forall\varepsilon>0\)” gives
		“\(\exists\varepsilon>0\)”, so the quantifier flips and the condition stays as it was.
	{/snippet}
</Figure>

<Warning title="Three classic mistakes">
	<ul>
		<li>
			The negation of “every loop can be shrunk” is “<em>some</em> loop cannot be shrunk”. It is not “no loop can be shrunk”, which
			claims much more.
		</li>
		<li>
			The negation of “if \(P\) then \(Q\)” is “\(P\) and not \(Q\)”: the promise was made and broken. It is not “if \(P\) then not
			\(Q\)”.
		</li>
		<li>
			The negation of “\(x\) and \(y\) are both positive” is “at least one of them is not positive”. It is not “both are negative”.
		</li>
	</ul>
</Warning>

<h2 id="proofs">The shapes of proofs</h2>

<p>
	A proof is an argument that would convince a careful, sceptical reader, in which every step follows from definitions, from results
	already proved, or from logic. Henri Poincaré put the division of labour in a single line: “it is by logic one demonstrates, by
	intuition one invents” <Cite k="poincare1908" loc="Book II, ch. 2" />. Finding a proof is an act of imagination; writing it down is an
	act of logic. Most proofs you will meet in this book have one of six shapes, and recognising the shape is half of understanding the
	proof.
</p>

<h3>Direct proof</h3>

<p>To prove \(P\Rightarrow Q\): assume \(P\), and reason forward until you reach \(Q\).</p>

<Proposition id="prop-even-square">
	{#snippet head()}If \(n\) is even, then \(n^2\) is even{/snippet}
	<p>For every integer \(n\): if \(n\) is even, then \(n^2\) is even.</p>
</Proposition>

<Proof>
	<p>
		Assume \(n\) is even. By definition, \(n = 2k\) for some integer \(k\). Then \(n^2 = 2k\cdot2k = 4k^2 = 2\,(2k^2)\), and \(2k^2\) is an integer, so \(n^2\) is even.
	</p>
</Proof>

<p>
	Look at the first move: we replaced the word “even” by its definition. Unpacking definitions is the first step of
	almost every proof, and when you are stuck it is the first thing to try.
</p>

<h3>Proof by contrapositive</h3>

<p>
	To prove \(P\Rightarrow Q\), it is enough to prove the contrapositive \(\neg Q\Rightarrow\neg P\), since the two say the same
	thing. This is useful when “not \(Q\)” gives you something concrete to work with.
</p>

<Proposition id="prop-square-even">
	{#snippet head()}If \(n^2\) is even, then \(n\) is even{/snippet}
	<p>For every integer \(n\): if \(n^2\) is even, then \(n\) is even.</p>
</Proposition>

<Proof>
	<p>
		We prove the contrapositive: if \(n\) is odd, then \(n^2\) is odd. Assume \(n\) is odd, so \(n = 2k+1\) for some integer \(k\).
		Then \(n^2 = (2k+1)^2 = 4k^2+4k+1 = 2(2k^2+2k)+1\), which is odd. (The middle step is the <Ref to="prelude/toolkit" hash="squares-of-sums">square of a sum</Ref>, with \(a = 2k\) and \(b = 1\).)
	</p>
</Proof>

<p>
	Try to prove this directly and you will feel the difference: knowing that \(n^2\) is even tells you little about \(n\) itself. The
	contrapositive starts from the other end, with “\(n\) is odd”, and that hands you \(n = 2k+1\), something you can calculate with.
</p>

<h3>Proof by contradiction</h3>

<p>
	To prove a statement, assume it is <em>false</em> and derive something impossible. Since logic never leads from truths to
	impossibilities, the assumption must have been wrong.
</p>

<p>
	Here is a famous example. Draw a square with sides of length \(1\). By <Ref to="prelude/distance" hash="pythagoras">Pythagoras’s theorem</Ref> the square of its diagonal is
	\(1^2+1^2=2\), so the diagonal has length \(\sqrt2\). Is that a fraction? Some fractions come wonderfully close:
	\(\left(\frac{99}{70}\right)^2 = \frac{9801}{4900}\), and with one less on top it would have been exactly \(2\). Perhaps a larger
	top and bottom would do it? You could search all your life. The next theorem saves you the trouble.
</p>

<Theorem title="√2 is irrational" id="thm-sqrt2">
	<p>There is no fraction \(\frac ab\) of integers with \(\left(\frac ab\right)^2 = 2\).</p>
</Theorem>

<Proof>
	<p>
		Suppose, for a contradiction, that \(\sqrt2 = \frac ab\) for integers \(a, b\) with \(b\neq0\). Cancelling common factors, we may
		assume the fraction is in lowest terms; in particular, \(a\) and \(b\) are not both even. Squaring gives \(\frac{a^2}{b^2} = 2\), and multiplying both sides by \(b^2\) gives \(a^2 = 2b^2\). So \(a^2\) is even. By the proposition we have just proved, \(a\) is even: \(a = 2c\). Then \(a^2 = 4c^2\), so \(4c^2 = 2b^2\). Halve both sides: \(b^2 = 2c^2\) is even, and by the
		same proposition \(b\) is even. Now both \(a\) and \(b\) are even, and we had agreed that they are not. So no such fraction exists.
	</p>
</Proof>

<History title="Odd, even and the diagonal" people="pythagoras,aristotle">
	<p>
		Pythagoras left us no writings and no likeness; the drawing follows a later, imagined one. The society he led at Croton, in
		southern Italy, was half religious and half scientific, kept a code of secrecy, and held that all things are numbers, by which it
		meant whole numbers and their ratios. The proof above breaks that creed, since the diagonal of a square is no such ratio of its side.
		The discovery is credited to the Pythagoreans, though probably not to Pythagoras himself. Aristotle, who came to Plato’s Academy
		at seventeen and stayed twenty years, called logic “analytics”, and in his <em>Prior Analytics</em> this argument
		is already the example of a proof “through the impossible”: if the side and the diagonal of a square could both be measured in
		whole numbers of some common unit, he says, odd numbers would equal even ones <Cite k="aristotle-prior-analytics" loc="I.23, 41a" />.
	</p>
</History>

<p>
	So the argument is more than two thousand years old, and nobody has needed to repair it. Look back at the last lines of the proof and you
	will find Aristotle’s quarrel between odd and even still going on there.
</p>

<h3>Double inclusion</h3>

<p>
	To show that two sets are the same, show that everything in the first belongs to the second, and everything in
	the second belongs to the first. For instance: <em>the numbers that are sums of two consecutive integers are exactly the odd
	numbers.</em> First direction: \(m + (m+1) = 2m+1\) is odd. Second direction: an odd number \(2k+1\) equals \(k + (k+1)\). Both
	inclusions hold, so the two sets coincide. In <Ref to="foundations/sets-and-functions" /> this becomes the standard way
	to prove two sets equal.
</p>

<h3>Induction</h3>

<p>
	How do you prove infinitely many statements at once, one for each positive whole number \(n = 1, 2, 3,\dots\)? Think of an infinite
	row of dominoes. If the first one falls, and if each falling domino knocks over the next, then all of them fall. So it is enough to
	prove two things: the <em>base case</em>, that the statement holds for \(n = 1\); and the <em>inductive step</em>, that whenever it
	holds for some \(n\), it also holds for \(n+1\).
</p>

<p>
	Almost everyone objects at first: “but in the inductive step you <em>assume</em> the statement for \(n\), and that is what we want to
	prove!” Look again at the dominoes. The inductive step does not claim that domino \(n\) falls. It only claims that <em>if</em> it
	falls, it takes the next one with it. It is the base case that gives the first push.
</p>

<Figure title="Odd numbers make squares" hint="Change n with − and +" num="0.7.6">
	<InductionSquares />
	{#snippet caption()}
		Each odd number is an L-shaped layer; the number written in its corner counts its squares. The \(n\)-th layer has \(2n-1\) of
		them and turns an \((n-1)\times(n-1)\) square into an \(n\times n\) square. That picture <em>is</em> the inductive step of the
		proof below.
	{/snippet}
</Figure>

<Proposition id="prop-odd-sum">
	{#snippet head()}The sum of the first \(n\) odd numbers is \(n^2\){/snippet}
	<p>
		For every \(n\ge1\): \(1+3+5+\dots+(2n-1) = n^2\). (The sum has \(n\) terms. The first odd number is \(1\) and each is \(2\) more than the one before, so the \(n\)th is \(2n-1\).)
	</p>
</Proposition>

<Proof>
	<p>
		<em>Base case</em>, \(n=1\): the sum is \(1 = 1^2\). <em>Inductive step</em>: suppose the formula holds for some \(n\), so that
		\(1+3+\dots+(2n-1) = n^2\). Add the next odd number, \(2(n+1)-1 = 2n+1\), to both sides. The right side becomes \(n^2+2n+1 = (n+1)^2\) (in the figure: a square, two strips and one corner make the next larger square), and this is the formula for \(n+1\). By induction, the formula holds for every \(n\).
	</p>
</Proof>

<h3>“Well-defined”</h3>

<p>
	The last shape is not a proof of a theorem but a check on a definition. Sometimes we try to define something by a rule that seems
	to depend on a choice. The rule is <dfn>well-defined</dfn> if it gives one and the same answer whatever choice is made. For
	example, “the numerator of a fraction” is <em>not</em> well-defined: \(\tfrac12\) and \(\tfrac24\) are the same number, but
	their numerators are \(1\) and \(2\).
</p>

<p>
	Now try another rule: “double the top and keep the bottom”. It looks at the numerator too, so should we worry? From \(\tfrac12\) we get
	\(\tfrac22\), and from \(\tfrac24\) we get \(\tfrac44\), and both answers are \(1\). This rule <em>is</em> well-defined: it is simply
	“take twice the number”. Using a choice is allowed; the answer must not depend on it. Such checks are everywhere once we start
	“declaring things the same” in <Ref to="foundations/equivalence" />, and every rule that defines a map on homology classes has to
	pass one.
</p>

<h2 id="symbols">A dictionary of symbols</h2>

<p>
	Every symbol is an abbreviation for words, and every formula can be read aloud as a sentence. When you meet a formula, try reading
	it out loud, slowly; if you cannot, find the symbol that stops you. The dictionary below lists the most common symbols in this
	book, with how to say them and where they are explained (the small § numbers).
</p>

<Figure title="The symbol dictionary" hint="Filter by kind · the § number links to where each symbol is explained" num="0.7.7">
	<SymbolAtlas />
	{#snippet caption()}
		Read each symbol aloud as you meet it. Those under “Coming later” will mean little now; by the end of Part III they will be old
		friends.
	{/snippet}
</Figure>

<h3>Where the letters come from</h3>

<p>
	Many symbols are the first letter of a word: \(\R\) for “real”, \(H\) for “homology”. The word is often English, sometimes German or French, and once you
	know it the letter is hard to forget. So the first time a letter appears, we say which word is behind it, and the
	<a href="{href('/notation/')}#letters">notation page</a> has them all in one place.
</p>

<h3>Greek letters and their jobs</h3>

<p>
	Mathematicians run out of Latin letters quickly, so Greek ones are everywhere. Each tends to have a typical job, which gives you a
	head start: a \(\gamma\) is probably a path, a \(\sigma\) probably a simplex (a triangle or one of its cousins), an \(\varepsilon\)
	probably small. Here is the whole alphabet in order, with a common English pronunciation and the job each letter does in this book. The
	few letters this book never needs are there too, with the work they do elsewhere.
</p>

<Figure title="Greek letters by role" num="0.7.8">
	<SymbolAtlas mode="greek" />
	{#snippet caption()}
		All twenty-four letters, small and capital, with the second shapes some of them have in print (\(\epsilon\) and
		\(\varepsilon\) are the same letter). Thirteen of the capitals are faded: they are drawn exactly like Latin letters
		(\(\Alpha\) is A, \(\Chi\) is X), so hardly anyone uses them as symbols. These are habits, not laws: a letter can be used for anything, but a writer
		who uses \(\varepsilon\) for a large number is being unkind.
	{/snippet}
</Figure>

<h3>One symbol, several meanings</h3>

<p>
	There are fewer symbols than ideas, so some of them do several jobs. The context always decides, but it helps to be warned:
</p>

<div class="table-wrap">
	<table>
		<thead><tr><th>Symbol</th><th>Meanings</th></tr></thead>
		<tbody>
			<tr><td>\(f^{-1}\)</td><td>the inverse of a function (only when it has one); the preimage \(f^{-1}(B)\) of a set (always); but for a number, \(x^{-1}\) means \(1/x\)</td></tr>
			<tr><td>\(\partial\)</td><td>the boundary map of homology; the boundary of a shape; a partial derivative</td></tr>
			<tr><td>\(\equiv\)</td><td>“says the same thing as”, between statements; “is congruent to”, between numbers, as in \(7\equiv1 \pmod 3\)</td></tr>
			<tr><td>\(\wedge\)</td><td>“and” in logic; the wedge product of differential forms</td></tr>
			<tr><td>\(\vee\)</td><td>“or” in logic; the wedge sum \(X\vee Y\) of two spaces joined at a point</td></tr>
			<tr><td>\([\;\,]\)</td><td>a closed interval \([0,1]\); the class \([x]\) of an element; a homotopy class \([f]\); an oriented simplex \([v_0,v_1]\); the commutator \([g,h]\)</td></tr>
			<tr><td>\(\lvert\;\,\rvert\)</td><td>absolute value; the number of elements of a set, \(\lvert G\rvert\); the space \(\lvert K\rvert\) underlying a simplicial complex</td></tr>
			<tr><td>\(/\)</td><td>division; a quotient (“modulo”), as in \(\Z/n\) or \(X/{\sim}\)</td></tr>
			<tr><td>\(\mid\)</td><td>“such that” inside braces; “divides”, as in \(3\mid 12\)</td></tr>
			<tr><td>\((a,b)\)</td><td>an ordered pair; an open interval of real numbers</td></tr>
			<tr><td>\(x_1,\ x^2\)</td><td>subscripts are labels (“\(x\) one”); superscripts are often powers (“\(x\) squared”), but in \(H^n\) a superscript is a label too</td></tr>
		</tbody>
	</table>
</div>

<h2 id="sameness">Sameness, and which way the arrows go</h2>

<p>
	When are two things the same? It depends on what you are willing to overlook. The equals sign overlooks nothing. But it is only
	the strictest of several sameness symbols, and choosing the right notion of sameness is often the whole art of a subject. Topology is the
	art of choosing a very generous one.
</p>

<Figure title="Levels of sameness" hint="Choose a pair · drag to turn the shapes · see which signs may stand between them" num="0.7.9">
	<SamenessLadder />
	{#snippet caption()}
		From strict to loose: equal, isomorphic (for spaces, homeomorphic), homotopy equivalent. A pair that passes one test passes
		every looser one too, and each looser test forgets more, so more things count as the same. The definition sign \(:=\) and the
		equivalence sign \(\sim\) do different jobs: one names, the other declares a chosen kind of sameness.
	{/snippet}
</Figure>

<p>
	The equivalence sign \(\sim\) will be the hero of <Ref to="foundations/equivalence" />, where we learn how to declare things the
	same and what happens when we do. The symbol \(\cong\) is introduced properly in <Ref to="foundations/groups" /> (isomorphic groups) and again in
	<Ref to="topology/spaces" /> (homeomorphic spaces), and \(\simeq\) in <Ref to="topology/homotopy" />.
</p>

<h3>Subscripts push forward, superscripts pull back</h3>

<p>
	Here is a reflex worth building now, long before it is needed. Suppose \(f\colon X\to Y\) is a <em>function</em>: a rule that takes
	each point \(x\) of \(X\) to a point of \(Y\), which we call \(f(x)\). Two kinds of things can be carried along it, and they go in
	<em>opposite</em> directions.
</p>

<ul>
	<li>
		<strong>Points go forward.</strong> A point \(x\) of \(X\) is carried to the point \(f(x)\) of \(Y\). So is anything built from
		points: a set, a path, a loop.
	</li>
	<li>
		<strong>Measurements come back.</strong> Suppose \(g\) assigns a number, say a temperature, to every point of \(Y\). Then every
		point of \(X\) gets a temperature too: to measure at \(x\), go to \(f(x)\) and read \(g\) there. The result is written \(g\circ f\)
		and read “\(g\) after \(f\)”, since \(f\) is done first. The function \(f\) went from \(X\) to \(Y\), but the measurement travelled from
		\(Y\) to \(X\).
	</li>
</ul>

<p>
	Does it still feel odd that something can travel against the arrow? Watch it happen.
</p>

<Figure title="Points forward, measurements back" hint="Switch direction · replay" num="0.7.10">
	<PushPull />
	<SignNote to="homology/homology-groups cohomology/cohomology-groups">\(H_n(X)\) is the homology of \(X\), and \(H^n(X)\) its cohomology.</SignNote>
	{#snippet caption()}
		The same map \(f\colon X\to Y\) carries points forward and measurements backward. The numbers in the second view
		are temperatures. Homology is built from things made of points and uses subscripts, \(H_n\) and \(f_*\); cohomology is built from
		measurements and uses superscripts, \(H^n\) and \(f^*\).
	{/snippet}
</Figure>

<Intuition title="A reflex for Parts III and IV">
	<p>
		Throughout the book, a <em>lower</em> index marks things that are pushed <em>along</em> a map, in its direction (\(C_n,\ H_n,\
		f_*\)), and an <em>upper</em> index marks measurements that are pulled <em>back</em> against it (\(C^n,\ H^n,\ f^*\)). When you see
		a superscript, expect the arrows to turn around. This turning around is the last of the four ideas that <Ref
			to="prelude/shape-of-a-question"
		/> told you to greet like old friends, so say hello: you will not see it at full strength until Part IV.
	</p>
</Intuition>

<h2 id="reading">How to read a mathematics book</h2>

<p>
	Mathematics is not read like a novel. A page can take as long as a chapter of fiction, and that does not mean that something is
	wrong. Here is some advice that generations of mathematicians have found useful.
</p>

<ul>
	<li>
		<strong>Fight it.</strong> Paul Halmos’s advice, from the epigraph, continues with a list of questions to ask of every result:
		“Is the hypothesis necessary? Is the converse true? What happens in the classical special case? What about the degenerate cases?
		Where does the proof use the hypothesis?” You now know what a hypothesis and a converse are. A <em>special case</em> is the
		statement for one particular thing you know well, and a <em>degenerate</em> case is an extreme one: a triangle squashed flat, the
		number \(0\), the empty set.
	</li>
	<li>
		<strong>Examples first.</strong> When you meet a definition, stop and build an example, and a non-example. When you meet a theorem,
		test it on the simplest case you can think of, and then on a silly one.
	</li>
	<li>
		<strong>Keep a pencil.</strong> Redo each computation. Draw the pictures. Fill in the steps the author skipped (“clearly” and
		“it is easy to see” mean “check this yourself”).
	</li>
	<li>
		<strong>Statement before proof.</strong> Make sure you understand <em>what</em> a theorem says, and why anyone would want it,
		before worrying about <em>why</em> it is true. On a first reading it is fine to skip a proof and come back.
	</li>
	<li>
		<strong>Don’t miss the big picture; make the idea your own.</strong> These two pieces of advice come from Shai Simonson and
		Fernando Gouvêa’s essay <em>How to Read Mathematics</em>. Ask where a section is going, and try to say each idea in your own
		words.
	</li>
	<li>
		<strong>Being stuck is normal.</strong> Every mathematician spends most of their time not understanding something. Being stuck
		is not a sign of failure; it is what thinking feels like. Move on, and come back.
	</li>
</ul>

<Remark title="Rigour and intuition">
	<p>
		Terence Tao describes three stages of mathematical education: a <em>pre-rigorous</em> stage of examples and intuition, a
		<em>rigorous</em> stage of precise definitions and proofs, and a <em>post-rigorous</em> stage in which you return to intuition,
		now trustworthy. “The point of rigour is <em>not</em> to destroy all intuition; instead, it should be used to destroy
		<em>bad</em> intuition while clarifying and elevating <em>good</em> intuition.” This book tries to give you both at every step:
		a picture first, then the precise version, then the picture again.
	</p>
</Remark>

<p>
	The book will do its share. Any word with dots under it tells you its meaning when you hover over it or tap it; a link like <Ref
		to="foundations/equivalence"
	/> takes you to the place where an idea is explained; the figures are there to be played with; and every exercise keeps its solution
	folded away until you have made an honest attempt of your own.
</p>

<h2 id="destination">A first look at the destination</h2>

<p>
	Here, finally, is the line this chapter began with: the definition of <Term t="homology">homology</Term>. In <Ref
		to="prelude/shape-of-a-question"
	/> we read it to you, and you only had to recognise it. This time you read it, the way a mathematician does: symbol by symbol, aloud.
	The figure opens on a shorter formula, to warm up your voice. When you are ready, choose “The destination”.
</p>

<Figure title="The formula decoder" hint="Hover or tap a symbol · step through · then choose another formula" num="0.7.11">
	<FormulaDecoder preset="set" />
	{#snippet caption()}
		The destination, read aloud: “\(H\) sub \(n\) of \(X\) is the kernel of boundary \(n\), modulo the image of boundary \(n\) plus one.”
		Each piece names an idea with its own chapter: kernel and image (<Ref to="foundations/groups" />), quotients (<Ref
			to="foundations/equivalence"
		/>), the boundary map (<Ref to="homology/chains" />). The other formulas are warm-ups.
	{/snippet}
</Figure>

<p>
	Read in words, the formula says: <em>the homology of a shape is made of its cycles (pieces with no loose ends), where two cycles count as
	the same if they differ by a boundary, and a cycle that is itself a boundary counts as nothing at all.</em> If you can say that
	sentence but could not yet explain it to a friend, you are where you should be. Every word in it will be given an exact meaning, a
	picture, and a set of examples you can play with. By the end of Part III, \(H_n(X) = \ker\partial_n/\im\partial_{n+1}\) will read as
	naturally as \(2+2=4\).
</p>

<p>
	Two words lie underneath all the others in that formula. A shape is a <em>set</em> of points, and \(\partial\) is a <em>function</em>.
	We borrowed both of them in this chapter, a little hastily. The next one gives them back properly, and that is where Part I starts.
</p>

<h2 id="exercises">Exercises</h2>

<Exercise level={1} title="Read it aloud">
	<p>
		Read each line aloud as an English sentence, then say what it means. (\(\N\) is the set of natural numbers \(0, 1, 2, \dots\); in this book it starts at \(0\). The arrow \(\mapsto\) is read “maps to”, and the bar between the braces “such that”.)
	</p>
	<ol type="a">
		<li>\(f\colon\R\to\R,\ x\mapsto x^2+1\)</li>
		<li>\(\setb{n\in\Z}{n = 3k+1 \text{ for some } k\in\Z}\)</li>
		<li>\(\forall x\in\R\ \ \exists n\in\N:\ n>x\)</li>
	</ol>
	{#snippet solution()}
		<ol type="a">
			<li>“\(f\) from \(\R\) to \(\R\), \(x\) maps to \(x\) squared plus one”: the function that adds one to the square of a real number.</li>
			<li>
				“The set of all integers \(n\) such that \(n\) equals \(3k\) plus \(1\) for some integer \(k\)”: the integers leaving
				remainder \(1\) on division by \(3\), that is \(\set{\dots,-5,-2,1,4,7,\dots}\). (\(-5\) is among them, because \(-5 = 3\cdot(-2)+1\).)
			</li>
			<li>“For every real number \(x\) there is a natural number \(n\) bigger than \(x\)”: there is no real number beyond all the natural numbers. (True.)</li>
		</ol>
	{/snippet}
</Exercise>

<Exercise level={1} title="Hypotheses and conclusion">
	<p>
		“If \(f\colon X\to Y\) is continuous and \(X\) is connected, then \(f(X)\) is connected.” Without knowing what the words mean,
		list the hypotheses and the conclusion. Then write the contrapositive.
	</p>
	{#snippet solution()}
		<p>
			Hypotheses: \(f\colon X\to Y\) is continuous; \(X\) is connected. Conclusion: \(f(X)\) is connected. For the contrapositive we keep
			“\(f\) is continuous” in force throughout and turn round the rest: if \(f\colon X\to Y\) is continuous and \(f(X)\) is not connected,
			then \(X\) is not connected. (Turning round everything is right too, only longer: if \(f(X)\) is not connected, then \(f\) is not
			continuous or \(X\) is not connected. De Morgan again.)
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Converse and contrapositive">
	<p>
		Consider: “If a shape is contractible, then every loop in it can be shrunk to a point.” (You do not need to know what
		“contractible” means.) Write the converse and the contrapositive. Which of the two is guaranteed to be true if the original is?
	</p>
	{#snippet solution()}
		<p>
			Converse: “If every loop in a shape can be shrunk to a point, then the shape is contractible.” Contrapositive: “If some loop in a
			shape cannot be shrunk to a point, then the shape is not contractible.” The contrapositive is guaranteed to be true, since it is
			equivalent to the original. The converse is not, and in fact it is false: on a sphere every loop can be shrunk to a point, yet
			the sphere is not contractible (<Ref to="topology/homotopy" />).
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Negate">
	<p>Write the negation of each statement, with the “not” pushed all the way in.</p>
	<ol type="a">
		<li>Every loop on the sphere can be shrunk to a point.</li>
		<li>There is a number larger than every integer.</li>
		<li>If it rains, the match is cancelled.</li>
		<li>\(\forall x\in\R\ \exists y\in\R:\ y^2 = x\).</li>
	</ol>
	{#snippet solution()}
		<ol type="a">
			<li>There is a loop on the sphere that cannot be shrunk to a point.</li>
			<li>For every number, there is an integer at least as large as it. (“There is no number larger than every integer” says the same thing, but there the “not” has not moved in at all.)</li>
			<li>It rains and the match is not cancelled.</li>
			<li>
				\(\exists x\in\R\ \forall y\in\R:\ y^2\neq x\). This negation is true (take \(x=-1\)), so the original statement was false.
			</li>
		</ol>
	{/snippet}
</Exercise>

<Exercise level={1} title="Vacuous truth">
	<p>True or false? (a) Every element of the empty set is purple. (b) If \(2+2=5\), then \(1=1\). (c) If \(1=1\), then \(2+2=5\).</p>
	{#snippet solution()}
		<p>
			(a) True, vacuously: there is no element to check. (b) True: the hypothesis is false, so the promise cannot be broken (and the
			conclusion happens to be true anyway). (c) False: the hypothesis is true and the conclusion false, which is the one way to break a
			promise.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Who moves first?">
	<p>Decide whether each statement is true. (Remember that \(\N\) starts at \(0\).)</p>
	<ol type="a">
		<li>\(\forall x\in\Z\ \exists y\in\Z:\ y>x\)</li>
		<li>\(\exists y\in\Z\ \forall x\in\Z:\ y>x\)</li>
		<li>\(\exists x\in\N\ \forall y\in\N:\ x\le y\)</li>
		<li>\(\exists x\in\Z\ \forall y\in\Z:\ x\le y\)</li>
	</ol>
	{#snippet solution()}
		<ol type="a">
			<li>True: reply to \(x\) with \(y = x+1\).</li>
			<li>False: whatever \(y\) you commit to, the Sceptic plays \(x = y\), and \(y\) is not greater than itself.</li>
			<li>True: play \(x = 0\). No natural number is smaller.</li>
			<li>False: whatever \(x\) you choose, the Sceptic plays \(y = x-1\). The integers have no smallest element.</li>
		</ol>
	{/snippet}
</Exercise>

<Exercise level={2} title="Your first induction">
	<p>Prove by induction that \(1+2+3+\dots+n = \dfrac{n(n+1)}{2}\) for every \(n\ge1\).</p>
	{#snippet hint()}
		<p>For the inductive step, add \(n+1\) to both sides of the formula for \(n\) and simplify.</p>
	{/snippet}
	{#snippet solution()}
		<p>
			Base case: for \(n=1\) both sides equal \(1\). Inductive step: assume \(1+\dots+n = \frac{n(n+1)}2\). Then
		</p>
		\[ \begin{aligned} &1+\dots+n+(n+1) \\[0.6ex] &\quad= \frac{n(n+1)}{2} + (n+1) \\[2ex] &\quad= \frac{n(n+1) + 2(n+1)}{2} \\[2ex] &\quad= \frac{(n+1)(n+2)}{2}, \end{aligned} \]
		<p>
			which is the formula for \(n+1\). (In the last step, \(n\) lots of \(n+1\) and two more lots of \(n+1\) are \(n+2\) lots of \(n+1\).) By induction it
			holds for all \(n\ge1\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={1} title="Evidence is not proof">
	<p>
		Check that \(n^2 + n + 41\) is prime for \(n = 0, 1, 2, 3, 4\). (It stays prime all the way to \(n = 39\).) Then find, without a
		computer, a positive whole number \(n\) for which it is <em>not</em> prime. What does this say about a conjecture supported by forty
		examples?
	</p>
	{#snippet hint()}
		<p>Try a value of \(n\) that makes every term divisible by \(41\).</p>
	{/snippet}
	{#snippet solution()}
		<p>
			The values are \(41, 43, 47, 53, 61\), all prime. At \(n = 41\) every term is a multiple of \(41\):
			\(41^2 + 41 + 41 = 41\cdot43\). (And \(n = 40\) already fails: \(40^2 + 40 + 41 = 40\cdot41 + 41 = 41^2\).) Forty successes
			in a row proved nothing; only the reason behind a pattern, a proof, makes it certain.
		</p>
	{/snippet}
</Exercise>

<h2 id="summary">Summary</h2>

<Recap>
	<ul>
		<li>
			Mathematical text is built from labelled blocks: definitions (membership tests, where “if” means “if and only if”), theorems,
			lemmas, corollaries, proofs, examples and non-examples. A conjecture is a statement nobody has proved or disproved yet, and no
			amount of evidence settles it.
		</li>
		<li>
			\(\wedge\), \(\vee\), \(\neg\) are and, (inclusive) or, not. An implication \(P\Rightarrow Q\) is a promise, broken only when
			\(P\) holds and \(Q\) fails; with \(P\) false it is vacuously true.
		</li>
		<li>
			The contrapositive \(\neg Q\Rightarrow\neg P\) says the same as \(P\Rightarrow Q\); the converse \(Q\Rightarrow P\) does not.
			Invariants separate shapes through the contrapositive.
		</li>
		<li>
			\(\forall\) and \(\exists\) are moves in a game; their order decides who moves first. Negation flips each quantifier as it
			passes, and turns \(P\Rightarrow Q\) into \(P\wedge\neg Q\).
		</li>
		<li>Proof shapes: direct, contrapositive, contradiction, double inclusion, induction, and the check that something is well-defined.</li>
		<li>
			Sameness comes in levels: \(=\), \(\cong\), \(\simeq\), plus \(:=\) (naming) and \(\sim\) (a chosen equivalence). Subscripts
			push forward; superscripts pull back.
		</li>
		<li>Read actively: examples first, pencil in hand, statement before proof. And fight it.</li>
	</ul>
</Recap>

<h2 id="further-reading">Further reading</h2>

<FurtherReading items={reading} />
