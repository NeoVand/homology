<script lang="ts">
	import Epigraph from '$lib/components/prose/Epigraph.svelte';
	import Ahead from '$lib/components/prose/Ahead.svelte';
	import Theorem from '$lib/components/prose/Theorem.svelte';
	import Proposition from '$lib/components/prose/Proposition.svelte';
	import Lemma from '$lib/components/prose/Lemma.svelte';
	import Proof from '$lib/components/prose/Proof.svelte';
	import Example from '$lib/components/prose/Example.svelte';
	import Intuition from '$lib/components/prose/Intuition.svelte';
	import Recap from '$lib/components/prose/Recap.svelte';
	import Exercise from '$lib/components/prose/Exercise.svelte';
	import Figure from '$lib/components/prose/Figure.svelte';
	import SignNote from '$lib/components/prose/SignNote.svelte';
	import Ref from '$lib/components/prose/Ref.svelte';
	import FurtherReading from '$lib/components/prose/FurtherReading.svelte';
	import Cite from '$lib/components/prose/Cite.svelte';
	import History from '$lib/components/prose/History.svelte';
	import InductionSquares from '$lib/figures/prelude/proofs/InductionSquares.svelte';
	import SymbolAtlas from '$lib/figures/prelude/proofs/SymbolAtlas.svelte';
	import FormulaDecoder from '$lib/figures/prelude/proofs/FormulaDecoder.svelte';
	import SamenessLadder from '$lib/figures/prelude/proofs/SamenessLadder.svelte';
	import PushPull from '$lib/figures/prelude/proofs/PushPull.svelte';
	import BoundaryTwice from '$lib/figures/prelude/proofs/BoundaryTwice.svelte';
	import WalkBridges from '$lib/figures/prelude/proofs/WalkBridges.svelte';
	import EuclidMachine from '$lib/figures/prelude/proofs/EuclidMachine.svelte';
	import FloodPlanet from '$lib/figures/prelude/proofs/FloodPlanet.svelte';
	import { href } from '$lib/util/paths';

	const reading = [
		{
			title: 'Book of Proof, Chapters 4–10',
			author: 'Richard Hammack',
			url: 'https://richardhammack.github.io/BookOfProof/',
			note: 'Every proof shape in this chapter (direct, contrapositive, contradiction, induction), explained slowly, with many exercises. The best free companion to this chapter.',
			kind: 'book' as const,
			free: true
		},
		{
			title: 'How to Prove It: A Structured Approach',
			author: 'Daniel J. Velleman',
			url: 'https://www.cambridge.org/core/books/how-to-prove-it/6D2965D625C6836CD4A785A2C843B3DA',
			note: 'Teaches you to find a proof by looking at the logical form of what you want to prove. If you enjoyed the quantifiers and the negation machine of the last chapter, this is where they lead.',
			kind: 'book' as const
		},
		{
			title: 'Proofs: A Long-Form Mathematics Textbook',
			author: 'Jay Cummings',
			url: 'https://longformmath.com/proofs-book/',
			note: 'A friendly, chatty introduction that shows the “scratch work” behind each proof: how it was found, and not only how it is written down.',
			kind: 'book' as const
		},
		{
			title: 'Earliest Uses of Various Mathematical Symbols',
			author: 'Jeff Miller',
			url: 'https://mathshistory.st-andrews.ac.uk/Miller/mathsym/',
			note: 'Who used which symbol first, and where, with pictures of many of the old pages. Look up any symbol of this book.',
			kind: 'web' as const,
			free: true
		},
		{
			title: 'There’s more to mathematics than rigour and proofs',
			author: 'Terence Tao',
			url: 'https://terrytao.wordpress.com/career-advice/theres-more-to-mathematics-than-rigour-and-proofs/',
			note: 'The three stages of mathematical education (pre-rigorous, rigorous, post-rigorous), and why rigour should sharpen intuition and not replace it.',
			kind: 'web' as const,
			free: true
		}
	];
</script>

<Epigraph author="Henri Poincaré" source="Science and Method (1908)">It is by logic one demonstrates, by intuition one invents.</Epigraph>

<p class="lead">
	With a hundred candles a cake falls into \(3\,926\,176\) pieces, and nobody has ever counted them. How can anybody be so sure? In <Ref to="prelude/reading-math" /> we have seen a proof do it, and in <Ref to="prelude/logic" /> we have seen what it may lean on. Now we look at how it is made.
</p>

<p>
	A proof is less mysterious than it looks. There are about half a dozen shapes, and nearly all proofs have one of them. There are perhaps ten phrases that come back again and again. And there are the symbols, which one can look up. When you know these three, you can read most of what comes. Towards the end you will read a real lemma of homology, line by line, and it is the one on which everything
	else in this book stands. And after that, three proofs are waiting that you can play with: a city, a machine and a planet.
</p>

<Ahead>
	<p>
		Two things from this chapter will be used again and again. The <strong>well-defined</strong> check is the safety test we run whenever we declare different things to be the same (<Ref to="foundations/equivalence" />). And the reflex <strong>subscripts push forward, superscripts pull back</strong> is the difference between homology (Part III) and cohomology (Part IV).
	</p>
</Ahead>

<h2 id="proofs">The shapes of proofs</h2>

<p>
	A proof is an argument that would convince a careful, sceptical reader, in which every step follows from definitions, from results
	already proved, or from logic. Finding one is an act of imagination; writing it down is an act of logic. Henri Poincaré says it at the top of this chapter <Cite k="poincare1908" loc="Book II, ch. 2" />. Most proofs you will meet in this book have one of six shapes, and recognising the shape is half of understanding the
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

<p>
	It is the same with shapes. If two walks have no loose ends, then the two together have none either. Unpack: a walk has no loose ends if its boundary is zero. The boundary of the two together is the sum of their boundaries, and that is \(0 + 0 = 0\). Three short steps, and two of them were only the definition.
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

<h3 id="double-inclusion">Double inclusion</h3>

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

<Figure title="Odd numbers make squares" hint="Change n with − and +" num="0.9.1">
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

<h3 id="well-defined">“Well-defined”</h3>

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

<h2 id="phrases">Phrases that you will meet</h2>

<p>
	Proofs are written in a language of their own, and it is a small one. Some of its phrases sound like politeness, but each of them does a job. Here are those that come up most often.
</p>

<div class="table-wrap phrases">
	<table>
		<thead><tr><th>On the page</th><th>What it means</th><th>For example</th></tr></thead>
		<tbody>
			<tr><td>let \(n\) be an integer</td><td>Somebody hands you one, and you may not choose. Whatever is shown now is shown for all of them.</td><td>“Let \(\gamma\) be a loop on the sphere.” Any loop, also the ugliest.</td></tr>
			<tr><td>let \(\varepsilon > 0\) be given</td><td>The Sceptic has moved: \(\forall\varepsilon\). Now it is your turn, and your answer may depend on \(\varepsilon\).</td><td>“How close do you want it?” You ask first, and then you measure.</td></tr>
			<tr><td>it suffices to show</td><td>The goal is exchanged for an easier one, from which the old one follows. Check that it does follow.</td><td>To show that a loop on the sphere can be shrunk, it suffices to find one point that it misses.</td></tr>
			<tr><td>without loss of generality</td><td>There are several cases, but they are all alike, so we do only one. Ask whether they really are.</td><td>“Of two different numbers let \(a\) be the smaller one.” Otherwise we swap the names.</td></tr>
			<tr><td>clearly; it is easy to see</td><td>A step has been left out, and the author thinks that you can fill it. Take the pencil. If it takes long, that is normal.</td><td>“Clearly, every crossing adds one piece.” That was the knife.</td></tr>
			<tr><td>the converse fails</td><td>The promise holds in one direction only, and there is an example against the other.</td><td>The same shape, so the same \(V-E+F\). The converse fails: a point and a disk.</td></tr>
			<tr><td>this is well-defined</td><td>We made a choice, and the answer does not depend on it. Somewhere there has to be a check.</td><td>“The day of the week in \(100\) days” does not depend on which Tuesday it is today.</td></tr>
			<tr><td>unique up to …</td><td>There is only one, if you are willing to overlook what follows.</td><td>Up to order, \(12 = 2\cdot2\cdot3\) is the only way to write \(12\) with primes. Up to bending, the coffee mug is a torus.</td></tr>
			<tr><td>suppose not</td><td>A proof by contradiction begins. From here on you are in a world that will soon collapse.</td><td>“Suppose that \(\sqrt2\) were a fraction.”</td></tr>
		</tbody>
	</table>
</div>

<h2 id="how-to-read">First the plan, then the steps</h2>

<p>
	One can check every line of a proof, find nothing wrong, and still not know why the theorem is true. It is like following a sat-nav. You have arrived, and you have no idea where you are. So read a proof at least twice, and look for something different each time.
</p>

<ol>
	<li><strong>The plan.</strong> Read quickly, and do not stop at the details. Which shape is it? What is the one idea? Try to say it in a single sentence.</li>
	<li><strong>The steps.</strong> Now go slowly, with the pencil. At every line ask: how did we get here from what stood above? From a definition, from an earlier result, or by calculating?</li>
	<li><strong>Where is each “if” used?</strong> Go through the hypotheses and find the line in which each of them does its work. If you cannot find it, either you have missed something, or the theorem is true without it. Both are worth knowing.</li>
</ol>

<Example title="The square root of two, read three times" id="reading-sqrt2">
	<p>
		<strong>The plan:</strong> suppose that there is such a fraction, and find a two in the top and in the bottom, although we had cancelled. <strong>The steps:</strong> \(a^2 = 2b^2\), so \(a^2\) is even; now comes the proposition, so \(a\) is even; we put in \(a = 2c\), and the same thing happens to \(b\).
	</p>
	<p>
		<strong>Where is it used that the fraction is in lowest terms?</strong> Only in the last line. Without it we would have found two even numbers, and nothing would be wrong with that. And <strong>where is the two used?</strong> In the proposition. “If \(a^2\) is even, then \(a\) is even” is true, but with a four in place of the two it is not: \(4\) divides \(6^2 = 36\), and does not divide \(6\). That is as it should be,
		because \(\sqrt4\) is \(2\), and nobody could prove that it is no fraction.
	</p>
</Example>

<p>
	This last question is also the best way to find mistakes. If a proof never uses one of its hypotheses, try it on an example in which that hypothesis is false. If the proof still goes through and the result is wrong, then something is broken, and now you know where to look.
</p>

<h2 id="symbols">A dictionary of symbols</h2>

<p>
	To put the words back, you have to know them. When a formula stops you, read it out loud, slowly, and find the one symbol at which you get stuck. The dictionary below lists the most common symbols in this
	book, with how to say them and where they are explained (the small § numbers).
</p>

<Figure title="The symbol dictionary" hint="Filter by kind · the § number links to where each symbol is explained" num="0.9.2">
	<SymbolAtlas />
	{#snippet caption()}
		Read each symbol aloud as you meet it. Those under “Coming later” will mean little now; by the end of Part III they will be old
		friends.
	{/snippet}
</Figure>

<p>And now whole lines. Read each one aloud, symbol by symbol, and let the figure prompt you.</p>

<Figure title="The formula decoder" hint="Hover or tap a symbol · step through · then choose another formula" num="0.9.3">
	<FormulaDecoder preset="set" />
	{#snippet caption()}
		Four short formulas. The long one you have read already, <Ref to="prelude/reading-math" hash="destination">window by window</Ref>.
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

<Figure title="Greek letters by role" num="0.9.4">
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

<Figure title="Levels of sameness" hint="Choose a pair · drag to turn the shapes · see which symbols may stand between them" num="0.9.5">
	<SamenessLadder />
	{#snippet caption()}
		From strict to loose: equal, isomorphic (for spaces, homeomorphic), homotopy equivalent. A pair that passes one test passes
		every looser one too, and each looser test forgets more, so more things count as the same. The symbol \(:=\) for a definition and the symbol
		\(\sim\) for an equivalence do different jobs: one names, the other declares a chosen kind of sameness.
	{/snippet}
</Figure>

<p>
	The symbol \(\sim\) will be the hero of <Ref to="foundations/equivalence" />, where we learn how to declare things the
	same and what happens when we do. The symbol \(\cong\) is introduced properly in <Ref to="foundations/groups" /> (isomorphic groups) and again in
	<Ref to="topology/spaces" /> (homeomorphic spaces), and \(\simeq\) in <Ref to="topology/homotopy" />.
</p>

<h3 id="push-pull">Subscripts push forward, superscripts pull back</h3>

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

<Figure title="Points forward, measurements back" hint="Switch direction · replay" num="0.9.6">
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

<h2 id="one-lemma">One real lemma, line by line</h2>

<p>
	And now you have everything for a first piece of homology. In <Ref to="prelude/logic" hash="statements">the family of the torus</Ref> there was a small lemma near the bottom, and everything else stood on it: the boundary of a boundary is nothing. We prove it here for a triangle.
</p>

<p>
	What is needed for it is quickly said. The corners of the triangle are called \(0\), \(1\) and \(2\), and the triangle itself is written \([0,1,2]\). An edge \([a,b]\) runs from \(a\) to \(b\). We write a walk as a sum of edges, simply as a list, and a minus in front of an edge means: this one was walked against its arrow. It is an account of the trip, and nobody is asked to add up a street and a corner.
</p>

<Lemma id="lem-boundary-twice" title="The boundary of a boundary">
	<p>Let \([0,1,2]\) be a triangle. Then \(\partial\partial[0,1,2] = 0\).</p>
</Lemma>

<p>
	First the plan. The boundary of the triangle is a walk once round it, and this walk ends where it began. A walk that comes home has no ends. So its boundary should be nothing. The proof is this thought, done with an account book.
</p>

<Figure title="The boundary of a boundary" hint="Step from line to line · then leave out the minus" num="0.9.7">
	<BoundaryTwice />
	{#snippet caption()}
		On the page stand five short lines, and below them what the pencil says to each one. Then leave out the minus in line 2, and look for the line at which the proof breaks. That is the place where it was needed.
	{/snippet}
</Figure>

<p>
	You have just read a proof in homology, and nothing was skipped. In <Ref to="homology/chains" hash="boundary-squared" /> it is done for pieces of every dimension. The account book gets longer, but the reason stays the same: every corner is the end of one step and the beginning of the next. This is why each boundary is a cycle, and only because of that does the line with the nine windows mean anything at all.
</p>

<h2 id="three-proofs">Three proofs to play with</h2>

<p>
	A proof is a reason that is good enough for somebody who doesn’t believe you. So far you have read such reasons. Here are three that you can take into your hands. The first is certain about every walk through a city, and it doesn’t look at a single one of them. The second is a machine. And the third answers a question that has been open since <Ref to="prelude/shape-of-a-question" hash="eulers-clue">the first chapter</Ref>: why do the corners, minus the edges, plus the faces always come to two?
</p>

<h3 id="bridges">Walk across the bridges</h3>

<p>
	This is Königsberg, in the year 1735. A river runs through the city, and there are two islands in it. Seven bridges connect the islands and the two banks. And when people go for a walk on Sundays, they have a riddle: can you cross all the bridges, and each of them only once? You may begin wherever you like, and you may end wherever you like. Try it.
</p>

<Figure title="Walk across the bridges" hint="Tap a piece of land to begin · then tap bridges" num="0.9.8">
	<WalkBridges />
	{#snippet caption()}
		Seven bridges in 1735. Wherever you begin and whatever you choose, sooner or later there is no way on, and at least one bridge is left. Count the bridges at each place. Then switch to the city of today, where there are only five.
	{/snippet}
</Figure>

<p>
	Here, trying can really settle the matter, because there are only so many ways to walk. If you write down every one of them, until it gets stuck, then there are \(372\), and not one of them gets over more than six bridges. So it can’t be done. That is a proof, and nothing is missing from it. But it is not a reason that one is happy with. In the next city you would have to start all over again. And if somebody asks why it can’t be done, all that the list can say is: because it never worked.
</p>

<p>
	Leonhard Euler found a better one <Cite k="euler1741" />. It begins with a surprising step. Let us suppose that somebody has done it.
</p>

<Theorem id="thm-bridges" title="The bridges of Königsberg">
	<p>No walk through the city of 1735 crosses each of the seven bridges once and only once.</p>
</Theorem>

<Proof>
	<p>
		Suppose, for a contradiction, that somebody has done it. She comes home on Sunday evening and says: I have crossed all seven, each of them once. We don’t even ask which way she went.
	</p>
	<p>
		Choose a piece of land on which she didn’t begin and didn’t end. Every time she came there, she came over a bridge. And every time she also left again, over a different one. So every visit uses up two bridges, one to come and one to go. She has used all the bridges, so at this place they come in pairs, and their number is even. In other words: where the number of bridges is odd, the walk began, or it ended.
	</p>
	<p>
		Now let us count. The north bank has three bridges. The south bank has three, too. The eastern island has three, and the island with the cathedral has five. All four numbers are odd. But a walk has only one beginning and only one end, so at most two places can be odd. Four places would have to be two. So she hasn’t crossed them all, whatever she says, and nobody else will either.
	</p>
</Proof>

<p>
	Look at what this reason can do. It doesn’t talk about her walk, or about yours. It is about every walk, even the ones that nobody has ever thought of, because every walk has a beginning and an end, and in between you come and you go. There is no other kind.
</p>

<p>
	And it is still true today. Königsberg is called Kaliningrad now, and in the places of the seven bridges there are five: two at each bank, and three at each of the islands. Only two numbers are odd. So Euler’s reason doesn’t forbid the walk any more, and it even tells you where to look for it: if there is one, it begins on one island and ends on the other. When we come to <Ref to="homology/cycles-and-boundaries" />, his question, even or odd, will be the test by which one recognises a loop.
</p>

<h3 id="euclids-machine">Euclid’s machine</h3>

<p>
	A <Ref to="prelude/remainders" hash="prime-numbers">prime</Ref> is a number bigger than one that you can’t get by multiplying two smaller ones, like seven, or eleven. The claim is that there is no last prime. They never end. And that is a new kind of trouble. In Königsberg there were only so many walks. But here you can show as many primes as you like, and somebody can always say: and after that? How do you prove something about endlessly many things, if you will never be done with them?
</p>

<p>
	You let the other one begin. You don’t show her endlessly many primes. She gives you a list of primes, any list she likes, as long as it ends somewhere. And you promise to find a prime that isn’t on her list. Then no list can ever have all of them. The idea is more than two thousand years old <Cite k="euclid-elements" loc="IX.20" />, and one can build it as a machine.
</p>

<Figure title="Euclid’s machine" hint="Tap numbers for your list, or type one · then turn the crank" num="0.9.9">
	<EuclidMachine />
	{#snippet caption()}
		The machine multiplies everything on your list and adds one. Lay the result in rows, as long as any number on the list: one stone is always left over. So none of your primes goes into it. But some prime does, and the machine hands it to you in gold. Put it on the list, and go again.
	{/snippet}
</Figure>

<Theorem id="thm-primes" title="The primes never end">
	<p>For every list of primes that ends somewhere, there is a prime that is not on the list.</p>
</Theorem>

<Proof>
	<p>
		Take the list, multiply all its numbers, and then add one. Every number on the list goes into the product, because the product is made of them: you can lay it in rows of this length, and it comes out even. So with the one that we have added, there is always one left over. No number on the list goes into our result.
	</p>
	<p>
		But the result has to be made of something. It is bigger than one. So take it apart, into smaller and smaller pieces, until you can’t go on. What you can’t take apart any more is a prime. This prime goes into our result, and the numbers on the list don’t. So it isn’t one of them.
	</p>
</Proof>

<p>
	Be careful with one thing. The proof doesn’t say that the result is a prime itself. Sometimes it is: \(2\cdot3\cdot5+1 = 31\). But take \(2, 3, 5, 7, 11\) and \(13\), and the result is \(30031 = 59\cdot509\). Then the new prime is \(59\). It goes into \(30031\), and your primes don’t, since they all leave one over.
</p>

<p>
	So a few lines can be certain about endlessly many cases. We don’t need a proof for every single list. We have one way to answer, and it works for all of them. And look at what comes out of the machine: a prime, and together with it the reason why it isn’t on the list.
</p>

<h3 id="flood">Flood the planet</h3>

<p>
	A cube has eight corners, twelve edges and six faces, and \(8 - 12 + 6 = 2\). In the first chapter we took other solids, and it was two again and again. And we never said why. So let us blow up the cube until it is round. Now it is a little planet. The edges are walls, made of stone, and the faces are fields. It can have as many fields as you like, and the walls can be as crooked as you like, as long as they all hang together. To see where the two comes from, we let the water in.
</p>

<Figure title="Flood the planet" hint="Drag to turn · tap a field, then walls between water and dry land" num="0.9.10">
	<FloodPlanet />
	{#snippet caption()}
		Every gate brings the water to one new field. When everything is wet, follow the walls that are still closed: on the ball they are a tree. Then flood the torus. There two walls too many stay closed, and with them two rings that cut nothing off.
	{/snippet}
</Figure>

<Theorem id="thm-flood">
	{#snippet head()}Corners, walls and fields{/snippet}
	<p>If walls divide the surface of a ball into fields, and all the walls hang together, then</p>
	\[ \text{corners} - \text{walls} + \text{fields} = 2. \]
</Theorem>

<Proof>
	<p>
		<strong>The flood.</strong> We choose one field and let the water in. It can’t get out, because there are walls all around it. Now we look for a wall with water on one side and dry land on the other, and open a gate in it. The water runs through, and one more field is wet. As long as anything is dry, there is such a wall: walk from the water to any dry field, and somewhere on your way you climb over one. Only, we never open a gate between two fields that are both wet already. So we go on until everything is under water.
	</p>
	<p>
		<strong>The open walls.</strong> The first field we filled ourselves. After that, every gate has brought the water to one new field. So the number of open walls is the number of fields, minus one.
	</p>
	<p>
		<strong>The closed walls hang together.</strong> Go back to any of our gates, to the moment before we opened it. On the other side there was a dry field, with closed walls all the way around it. That is a ring. And if you take one wall out of a ring, the rest of it still holds everything together. So nothing has ever come apart.
	</p>
	<p>
		<strong>The closed walls make no ring.</strong> If some of them did, there would be land inside the ring, and land outside. The water could never have got across, so on one of the two sides it would still be dry. But everything is wet.
	</p>
	<p>
		<strong>So they are a tree,</strong> and a tree is easy to count. Begin at one corner and follow the walls. Every wall takes you to one new corner. It can’t take you to an old one, because then you would have walked in a ring. So the number of closed walls is the number of corners, minus one.
	</p>
	<p>
		Every wall is either open or closed. So there are as many walls as fields, minus one, and as many as corners, minus one:
	</p>
	\[ \text{walls} = (\text{fields} - 1) + (\text{corners} - 1). \]
	<p>Take the corners and the fields together, and they are always two more than the walls.</p>
</Proof>

<p>
	That is where the two comes from. One is for the first field, and one is for the first corner. In <Ref to="topology/euler-characteristic" hash="two-trees" /> this proof comes back with two trees in place of the water. (One thing we have taken on trust: that a ring on a ball always has an inside and an outside. It is easy to believe, and hard to prove. Its time comes in <Ref to="homology/invariance" hash="dimension-and-jordan" />.)
</p>

<p>
	The philosopher Imre Lakatos wrote a whole book about this one sentence <Cite k="lakatos1976" />, in which a class of students keeps trying to break it. Do it, too: switch to the torus. You let the water in, you open one gate for every new field, and everything is wet. But when you count, two walls too many are still closed, and corners minus walls plus fields is \(0\). So our reason must have a crack, and the figure shows you where. We said that a ring of walls has an inside and an outside, and that the water can’t get across. But here is a ring for which that isn’t true: the water simply comes around from the other side. And there is a second one.
</p>

<p>
	A proof that holds tells you that you were right. A proof that breaks can tell you something better: it shows you exactly where there is something to discover. Those two rings are what homology counts.
</p>

<p>
	There is one word that we have used all the time without ever looking at it. <em>Every</em> walk, <em>every</em> list, <em>every</em> wall: all of them at once. But what is that, all of them? It is called a <em>set</em>. And \(\partial\), which made an account of a triangle, is a <em>function</em>. We have borrowed both words, a little hastily. Now the bag is packed and the language is learned, and in <Ref to="foundations/sets-and-functions" /> Part I begins by giving them back properly.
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

<Exercise level={2} title="Where does it break?">
	<p>Somebody proves that \(\sqrt9\) is not a fraction. “Suppose that \(\sqrt9 = \frac ab\) in lowest terms. Then \(a^2 = 9b^2\), so \(9\) divides \(a^2\), and therefore \(9\) divides \(a\). So \(a = 9c\), and \(81c^2 = 9b^2\), so \(b^2 = 9c^2\), and \(9\) divides \(b\), too. Contradiction.” But \(\sqrt9 = 3\). In which step is the mistake?</p>
	{#snippet hint()}
		<p>Try every step on \(a = 3\), \(b = 1\).</p>
	{/snippet}
	{#snippet solution()}
		<p>
			“\(9\) divides \(a^2\), and therefore \(9\) divides \(a\)” is wrong: \(9\) divides \(3^2\), but not \(3\). The same mistake comes once more with \(b\); everything else is correct. (With \(3\) in place of \(9\) the step is right, because \(3\) is a prime, and so the same proof shows that \(\sqrt3\) is no fraction.)
		</p>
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

<Exercise level={2} title="Well-defined or not?">
	<p>Each rule takes a fraction \(\frac ab\) with \(a\) and \(b\) positive. Does the answer depend only on the number, or on how it is written?</p>
	<ol type="a">
		<li>Swap top and bottom.</li>
		<li>Add \(1\) to the top and to the bottom.</li>
		<li>Cancel as far as possible, and then take the bottom.</li>
	</ol>
	{#snippet solution()}
		<ol type="a">
			<li>Well-defined. If you multiply top and bottom by the same number, the swapped fraction is only multiplied through in the same way: \(\frac21 = \frac42\).</li>
			<li>Not well-defined. From \(\frac12\) you get \(\frac23\), from \(\frac24\) you get \(\frac35\).</li>
			<li>Well-defined. Every number has only one fraction in lowest terms, so there is no choice left. (That is a common trick: choose one special representative for everybody.)</li>
		</ol>
	{/snippet}
</Exercise>

<Exercise level={3} title="Two triangles">
	<p>
		Two triangles \([0,1,2]\) and \([0,2,3]\) share the edge \([0,2]\), and together they make a square. (a) Write down the boundary of each. (b) Add the two. What has become of the shared edge? (c) Without calculating: what is the boundary of the result?
	</p>
	{#snippet hint()}
		<p>For \([0,2,3]\) use line 2 of the figure with \(0, 2, 3\) in place of \(0, 1, 2\).</p>
	{/snippet}
	{#snippet solution()}
		<p>
			(a) \(\partial[0,1,2] = [1,2]-[0,2]+[0,1]\) and \(\partial[0,2,3] = [2,3]-[0,3]+[0,2]\). (b) \([0,1]+[1,2]+[2,3]-[0,3]\). The shared edge has gone: it was walked once in each direction. What is left is the way round the square. (c) Nothing. It is the sum of two boundaries of boundaries, \(0+0\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="One more bridge">
	<p>It is 1735, and the city of Königsberg has the money for one more bridge.</p>
	<ol type="a">
		<li>Where do you build the eighth bridge, so that one can walk across all of them, each of them once? And where does the walk begin and end then?</li>
		<li>Where do you build a ninth, so that the walk ends where it began?</li>
	</ol>
	{#snippet hint()}
		<p>A new bridge adds one to the count at two of the places. What becomes of \(3, 3, 3\) and \(5\)?</p>
	{/snippet}
	{#snippet solution()}
		<ol type="a">
			<li>
				Between any two of the four places. Their two numbers become even, and only the other two stay odd. The walk begins at one of those, and it ends at the other. If you build the new bridge between the two banks, for instance, then this works: cathedral island, north bank, cathedral island, south bank, cathedral island, eastern island, north bank, south bank, eastern island. Eight bridges, each of them once.
			</li>
			<li>Between the two places that are still odd. Then all the numbers are even, and the walk can come home.</li>
		</ol>
	{/snippet}
</Exercise>

<h2 id="summary">Summary</h2>

<Recap>
	<ul>
		<li>Proof shapes: direct, contrapositive, contradiction, double inclusion, induction, and the check that something is well-defined.</li>
		<li>Set phrases do a job. “Let … be given” means that somebody else chooses; “it suffices” exchanges the goal; “clearly” means: take the pencil.</li>
		<li>Read a proof more than once: first the plan, then the steps, and then ask where each hypothesis is used.</li>
		<li>
			Sameness comes in levels: \(=\), \(\cong\), \(\simeq\), plus \(:=\) (naming) and \(\sim\) (a chosen equivalence). Subscripts
			push forward; superscripts pull back.
		</li>
		<li>\(\partial\partial = 0\): the boundary of a boundary is nothing, because every corner is the end of one step and the beginning of the next.</li>
		<li>A good reason speaks about every case: every walk (one comes and goes, so only the beginning and the end can be odd), every list of primes (the product plus one leaves one over), every round planet (one for the first field, and one for the first corner).</li>
	</ul>
</Recap>

<h2 id="further-reading">Further reading</h2>

<FurtherReading items={reading} />

<style>
	.phrases td:first-child {
		font-weight: 600;
	}
	/* on a phone every phrase is a small paragraph of its own */
	@media (max-width: 40rem) {
		.phrases thead {
			display: none;
		}
		.phrases :is(table, tbody, tr, td) {
			display: block;
		}
		.phrases tr {
			padding: 0.6rem 0.2rem;
			border-bottom: 1px solid var(--line-faint);
		}
		.phrases td {
			padding: 0.1rem 0.8rem;
			border: 0;
		}
		.phrases td:last-child {
			color: var(--ink-dim);
		}
	}
</style>
