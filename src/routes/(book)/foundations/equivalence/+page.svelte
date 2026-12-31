<script lang="ts">
	import Epigraph from '$lib/components/prose/Epigraph.svelte';
	import Ahead from '$lib/components/prose/Ahead.svelte';
	import Definition from '$lib/components/prose/Definition.svelte';
	import Theorem from '$lib/components/prose/Theorem.svelte';
	import Lemma from '$lib/components/prose/Lemma.svelte';
	import Proposition from '$lib/components/prose/Proposition.svelte';
	import Proof from '$lib/components/prose/Proof.svelte';
	import Example from '$lib/components/prose/Example.svelte';
	import Intuition from '$lib/components/prose/Intuition.svelte';
	import KeyIdea from '$lib/components/prose/KeyIdea.svelte';
	import Warning from '$lib/components/prose/Warning.svelte';
	import Remark from '$lib/components/prose/Remark.svelte';
	import History from '$lib/components/prose/History.svelte';
	import Question from '$lib/components/prose/Question.svelte';
	import Notation from '$lib/components/prose/Notation.svelte';
	import Recap from '$lib/components/prose/Recap.svelte';
	import Exercise from '$lib/components/prose/Exercise.svelte';
	import Figure from '$lib/components/prose/Figure.svelte';
	import Term from '$lib/components/prose/Term.svelte';
	import Conjecture from '$lib/components/prose/Conjecture.svelte';
	import Ref from '$lib/components/prose/Ref.svelte';
	import FurtherReading from '$lib/components/prose/FurtherReading.svelte';
	import Cite from '$lib/components/prose/Cite.svelte';
	import RelationChecker from '$lib/figures/foundations/equivalence/RelationChecker.svelte';
	import PartitionPainter from '$lib/figures/foundations/equivalence/PartitionPainter.svelte';
	import NecklaceClasses from '$lib/figures/foundations/equivalence/NecklaceClasses.svelte';
	import WellDefinedTester from '$lib/figures/foundations/equivalence/WellDefinedTester.svelte';
	import IntervalToCircle from '$lib/figures/foundations/equivalence/IntervalToCircle.svelte';
	import HelixQuotient from '$lib/figures/foundations/equivalence/HelixQuotient.svelte';
	import SquareToTorus from '$lib/figures/foundations/equivalence/SquareToTorus.svelte';

	const reading = [
		{
			title: 'Book of Proof, Chapter 11: Relations',
			author: 'Richard Hammack',
			url: 'https://richardhammack.github.io/BookOfProof/',
			note: 'A patient, free undergraduate text. Sections 11.3–11.5 cover equivalence relations, classes and partitions, and the integers modulo n, with many exercises (the odd-numbered ones are solved at the back).',
			kind: 'book' as const,
			free: true
		},
		{
			title: 'How to Prove It: A Structured Approach',
			author: 'Daniel J. Velleman',
			url: 'https://www.cambridge.org/core/books/how-to-prove-it/6D2965D625C6836CD4A785A2C843B3DA',
			note: 'Chapter 4 (“Relations”) builds equivalence relations from the logic up; excellent if you want to practise writing the proofs in this chapter yourself.',
			kind: 'book' as const
		},
		{
			title: 'What’s a Quotient Group, Really? (Parts 1 and 2)',
			author: 'Tai-Danae Bradley, Math3ma',
			url: 'https://www.math3ma.com/blog/whats-a-quotient-group-really-part-1',
			note: 'Two short, friendly blog posts (2016) built on one picture: a quotient is the set of “piles”. Written for groups (our §1.4), but Part 1 is mostly about this chapter’s idea.',
			kind: 'web' as const,
			free: true
		},
		{
			title: 'Quotient Groups',
			author: 'Keith Conrad',
			url: 'https://kconrad.math.uconn.edu/blurbs/grouptheory/quotientgroups.pdf',
			note: 'Builds the integers modulo m first and explains with care why one may compute with classes through their representatives. A good bridge to §1.4.',
			kind: 'notes' as const,
			free: true
		},
		{
			title: 'Torus Games',
			author: 'Jeff Weeks',
			url: 'https://www.geometrygames.org/TorusGames/',
			note: 'Free games played on a square whose opposite sides are glued: the best way to feel at home on the quotient that becomes a torus.',
			kind: 'interactive' as const,
			free: true
		},
		{
			title: 'This open problem taught me what topology is (the inscribed rectangle problem)',
			author: '3Blue1Brown (Grant Sanderson)',
			url: 'https://www.3blue1brown.com/lessons/inscribed-rect-v2/',
			note: 'Builds a torus and a Möbius strip out of pairs of points on a loop: gluing and quotients used to solve a real problem.',
			kind: 'video' as const,
			free: true
		}
	];
</script>

<Epigraph author="Henri Poincaré" source="Science and Method (1908), translated by G. B. Halsted"
	>…mathematics is the art of giving the same name to different things.</Epigraph
>

<p class="lead">
	Is \(\tfrac12\) the same number as \(\tfrac24\)? Is three o’clock the same time as fifteen o’clock? Is a coffee cup the same
	shape as a doughnut? Each time the honest answer is “yes, once you have decided what to ignore”. In this chapter we make that
	decision precisely, and then watch what it does: a whole pile of different things, once declared the same, becomes a single
	new object.
</p>

<Ahead>
	<p>
		Declaring things the same, and then treating every pile of them as one object, is called taking a <em>quotient</em>. It is the
		first of the four ideas that <Ref to="prelude/shape-of-a-question" /> promised you would keep meeting. (The others are kernels
		and images, formal sums, and reversed arrows, which you have already met as preimages.) It comes back when the hours of a clock
		learn to add (<Ref to="foundations/groups" />), when a whole group is divided by a smaller one (<Ref
			to="foundations/abelian-groups"
		/>), when the sides of a square are glued together into a torus (<Ref to="topology/gluing" />), and in homology itself (<Ref
			to="homology/homology-groups"
		/>), where two loops count as the same when together they enclose a region.
	</p>
</Ahead>

<h2 id="same-up-to">Same, up to what?</h2>

<p>
	Mathematicians say “the same” all the time, and they almost never mean “identical”. They mean <em>the same up to</em> something:
	the same up to a full turn of the clock hand, the same up to cancelling a common factor, the same up to stretching and bending.
	The phrase “up to” names what we have agreed to ignore.
</p>

<ul>
	<li>
		<strong>Clocks.</strong> A wall clock ignores whole turns of its hand: 3 o’clock and 15 o’clock (and 27 o’clock, if you kept
		counting) all point the hand at the same place. The clock treats hours that differ by a multiple of 12 as the same.
	</li>
	<li>
		<strong>Fractions.</strong> \(\tfrac12\), \(\tfrac24\) and \(\tfrac{-3}{-6}\) are written differently, but every one of them
		describes the same amount. A fraction ignores common factors of its top and bottom.
	</li>
	<li>
		<strong>Shapes.</strong> In <Ref to="prelude/shape-of-a-question" /> a topologist declared the coffee cup and the doughnut the
		same, because one can be bent into the other without tearing. Topology ignores bending and stretching.
	</li>
	<li>
		<strong>Parity.</strong> Often the only thing that matters about a whole number is whether it is even or odd. Then
		2, 8 and −40 are “the same”, and so are 1, 7 and 101.
	</li>
</ul>

<p>
	In every case many different things get one shared name, and that is what Poincaré meant in the epigraph <Cite
		k="poincare1908"
		loc="bk I, ch. II"
	/>.
</p>

<p>
	But things cannot be declared the same carelessly. Suppose you decided that two numbers are the same whenever they are
	close, say within \(0.1\) of each other. Then \(0\) is the same as \(0.1\), which is the same as \(0.2\), which is the same
	as \(0.3\), and so on. If sameness may be passed along such a chain, then after a thousand small steps \(0\) is “the same” as
	\(100\), and in the end every number is the same as every other. That is not what we meant by “close”. So sameness has to obey
	some rules, and finding the right rules is our first job.
</p>

<p>We take the idea in five steps:</p>

<ol>
	<li>say precisely what “declaring things the same” means (an <em>equivalence relation</em>);</li>
	<li>see what it does to a set: it sorts it into non-overlapping piles (<em>classes</em>, forming a <em>partition</em>);</li>
	<li>make a new set whose elements are the piles (the <em>quotient set</em>);</li>
	<li>learn the one safety check you need before computing with piles (<em>well-definedness</em>);</li>
	<li>use all of this to build shapes by gluing (a preview of <Ref to="topology/gluing" />).</li>
</ol>

<h2 id="relations">Relations: a yes-or-no question about pairs</h2>

<p>
	Before we can talk about sameness, we need a way to talk about <em>any</em> connection between elements of a set. Think of a
	question that can be asked about two things \(x\) and \(y\), in that order, and that always has a definite yes-or-no answer:
</p>

<ul>
	<li>“Is \(x\) less than \(y\)?” (asked about numbers)</li>
	<li>“Does \(x\) divide \(y\)?” (asked about whole numbers)</li>
	<li>“Was \(x\) born on the same day of the year as \(y\)?” (asked about people)</li>
	<li>“Do \(x\) and \(y\) leave the same remainder when divided by 3?” (asked about integers)</li>
</ul>

<p>
	Such a question is completely described by listing the pairs for which the answer is “yes”. The list is a collection of
	ordered pairs \((x, y)\), in other words a subset of the <Term t="cartesian-product">Cartesian product</Term> \(X\times X\) that
	you met in <Ref to="foundations/sets-and-functions" />. So we take the list itself as the definition.
</p>

<Definition title="Relation" id="def-relation">
	<p>
		A <dfn>relation</dfn> on a set \(X\) is a subset \(R \subseteq X \times X\). When the pair \((x,y)\) belongs to \(R\) we say
		“\(x\) is related to \(y\)” and write \(x \mathrel{R} y\), or, more often in this book, \(x \sim y\) (read “\(x\) is related to
		\(y\)” or “\(x\) twiddle \(y\)”).
	</p>
</Definition>

<p>
	The symbol \(\sim\) is called a <em>tilde</em>. Think of it as a blank, to be filled with whatever question we are asking at the
	moment: \(x\sim y\) is the statement “the answer to our question about \((x,y)\) is yes”, and \(x \not\sim y\) means “the
	answer is no”.
</p>

<Example title="“Less than” on four numbers">
	<p>
		Take \(X = \set{1,2,3,4}\) and the question “is \(x<y\)?” The answer is yes for six ordered pairs, so the relation is
	</p>
	\[ R = \set{(1,2),\ (1,3),\ (1,4),\ (2,3),\ (2,4),\ (3,4)} \subseteq X\times X. \]
	<p>
		The <em>order</em> inside a pair matters: \((1,2)\in R\) because \(1<2\), but \((2,1)\notin R\). A relation is a
		question about <em>ordered</em> pairs, and it is allowed to be lopsided.
	</p>
</Example>

<p>There are two ways to draw a relation, and the next figure shows them side by side.</p>

<ul>
	<li>
		<strong>The table.</strong> Draw the grid \(X\times X\): one row for each \(x\), one column for each \(y\). Mark the cell in row
		\(x\) and column \(y\) when \(x\sim y\). The relation <em>is</em> the set of marked cells. (Careful: in the grid of
		Figure 1.1.4 the first entry of a pair ran across the page. In a table the first entry chooses the row, so here it runs down.)
	</li>
	<li>
		<strong>The arrows.</strong> Draw each element as a dot, and draw an arrow \(x\to y\) whenever \(x\sim y\). If \(x\sim x\), the
		arrow starts and ends at the same dot: a little loop.
	</li>
</ul>

<h2 id="equivalence-relations">Three rules for sameness</h2>

<p>
	Most relations have nothing to do with sameness: “less than” certainly doesn’t. So let us ask what must be true of a question
	like “are \(x\) and \(y\) the same, in the way we care about?” Three things, and you have known all of them all your life
	without saying them out loud.
</p>

<ol>
	<li><strong>Everything is the same as itself.</strong> Whatever we ignore, \(x\) never differs from \(x\).</li>
	<li><strong>Sameness goes both ways.</strong> If \(x\) is the same as \(y\), then \(y\) is the same as \(x\).</li>
	<li>
		<strong>Sameness can be chained.</strong> If \(x\) is the same as \(y\), and \(y\) is the same as \(z\), then \(x\) is the same
		as \(z\).
	</li>
</ol>

<p>
	The third rule is the one that “close to” breaks: \(0\) is close to \(0.1\), and \(0.1\) is close to \(0.2\), but \(0\) and
	\(0.2\) are already too far apart. These three rules are the entire definition.
</p>

<Definition title="Equivalence relation" id="def-equivalence-relation">
	<p>A relation \(\sim\) on a set \(X\) is an <dfn>equivalence relation</dfn> if it is</p>
	<ol>
		<li><strong>reflexive:</strong> \(x\sim x\) for every \(x\in X\);</li>
		<li><strong>symmetric:</strong> for all \(x,y\in X\), if \(x\sim y\) then \(y\sim x\);</li>
		<li><strong>transitive:</strong> for all \(x,y,z\in X\), if \(x\sim y\) and \(y\sim z\) then \(x\sim z\).</li>
	</ol>
	<p>When \(\sim\) is an equivalence relation and \(x\sim y\), we say \(x\) and \(y\) are <em>equivalent</em>.</p>
</Definition>

<p>
	Each rule has a shape, and once you know the three shapes you can look for them in a picture.
</p>

<ul>
	<li>
		<strong>Reflexive:</strong> every cell on the diagonal of the table is marked; in the arrow picture, every dot carries a
		loop.
	</li>
	<li>
		<strong>Symmetric:</strong> the table is a mirror image of itself across the diagonal; in the arrow picture, every arrow has a
		partner coming back.
	</li>
	<li>
		<strong>Transitive:</strong> whenever you can walk \(x\to y\to z\) in two steps, there is also a one-step shortcut
		\(x\to z\). (Trust the arrows for this one. In a table it is hard to see.)
	</li>
</ul>

<Figure title="Three rules, checked live" hint="Tap cells to add or remove pairs · try the presets" num="1.2.1" id="fig-relations">
	<RelationChecker />
	{#snippet caption()}
		A relation on \(\set{1,2,3,4}\), drawn as a table and as arrows. The three lights test the rules. When one
		fails, the figure shows you a <em>witness</em>, a place where it goes wrong: the gold arrows are there, and the dashed rose arrow
		is the one that the rule demands and that is missing. “Close it up” adds the pairs that the rules force, and no others (they
		appear in violet). Try <span class="nw">“\(|x-y|\le 1\)”:</span> it is reflexive and symmetric, yet fails transitivity, just
		like “close to”. When all three lights are green, the numbers fall into piles; we come to those in the next section.
	{/snippet}
</Figure>

<h3>The main example: same remainder</h3>

<p>
	Fix a whole number \(n\ge1\). Two integers are <em>congruent modulo \(n\)</em> if they leave the same remainder when divided by
	\(n\). With \(n = 3\): \(7\) and \(13\) are congruent (both leave remainder \(1\)), while \(7\) and \(8\) are not.
</p>

<p>
	Negative numbers have remainders too, and a remainder is always one of \(0,1,\dots,n-1\). Since \(-1 = 3\cdot(-1)+2\), the remainder of \(-1\) is \(2\). To find the remainder of any negative number, keep adding \(n\) until you reach one of \(0,\dots,n-1\): from \(-5\) you come to \(-2\) and then to \(1\), so \(-5\) leaves the remainder \(1\). Think of a clock with three hours, \(0\), \(1\) and \(2\): one hour before \(0\) it is \(2\) o’clock.
</p>

<p>
	There is a neater way to say all this, without any remainders: two integers are congruent modulo \(n\) exactly when their
	difference is a multiple of \(n\). For example, \(13 - 7 = 6 = 3\cdot 2\). To see why, write the numbers as
	\(x = nq + r\) and \(y = nq' + r'\), with remainders \(r\) and \(r'\). (With numbers: \(13 = 3\cdot4+1\), \(7 = 3\cdot2+1\), and \(13-7 = 3\cdot(4-2)+(1-1)\).) Then
</p>
\[ x - y = n(q-q') + (r-r'). \]
<p>
	If the remainders are equal, the last bracket is \(0\), and \(x-y\) is a multiple of \(n\). Conversely, suppose \(x-y\) is a
	multiple of \(n\). Then \(r-r' = (x-y)-n(q-q')\) is a multiple of \(n\) less another multiple of \(n\), so it is one too. But two numbers between \(0\) and \(n-1\) differ by less than \(n\), and the only
	multiple of \(n\) as small as that is \(0\). So \(r = r'\).
</p>

<p>
	We write \(n\mid m\), read “\(n\) divides \(m\)”, to mean that \(m = nk\) for some integer \(k\). (Careful: \(n \mid m\) is a
	statement, true or false; it is not the fraction \(n/m\).)
</p>

<Notation title="Congruence" id="def-congruence">
	<p>
		We write \(x\equiv y \pmod n\), read “\(x\) is congruent to \(y\) modulo \(n\)”, to mean \(n\mid (x-y)\). For example
		\(-1\equiv 2\pmod 3\), and \(15\equiv 3 \pmod{12}\): fifteen o’clock is three o’clock. You have
		seen this sign before, <Ref to="prelude/remainders" hash="congruence">with the days of the week</Ref>.
	</p>
</Notation>

<Proposition id="prop-congruence">
	{#snippet head()}Congruence modulo \(n\) is an equivalence relation on \(\Z\){/snippet}
	<p>For every \(n\ge 1\), the relation \(x\sim y \iff n\mid(x-y)\) on the integers \(\Z\) is reflexive, symmetric and transitive.</p>
</Proposition>

<Proof>
	<p>
		<strong>Reflexive.</strong> For any integer \(x\), \(x - x = 0 = n\cdot 0\), so \(n\mid (x-x)\), that is, \(x\sim x\).
	</p>
	<p>
		<strong>Symmetric.</strong> Suppose \(x\sim y\), so \(x - y = nk\) for some integer \(k\). Then \(y - x = -(x-y) = n\cdot(-k)\),
		and \(-k\) is an integer, so \(y\sim x\).
	</p>
	<p>
		<strong>Transitive.</strong> Suppose \(x\sim y\) and \(y\sim z\): \(x-y = nk\) and \(y - z = n\ell\) for integers \(k,\ell\).
		Adding the two equations, the \(y\)’s cancel: \(x - z = nk + n\ell = n(k+\ell)\). So \(x\sim z\).
	</p>
</Proof>

<p>
	Each rule needed one everyday fact about the multiples of \(n\): \(0\) is one; the negative of one is one; the sum of two is
	one. Keep that short list in mind. In <Ref to="foundations/groups" /> those three facts become the test for a
	<em>subgroup</em>, and the proof you have just read then works word for word for “differ by an element of a subgroup”. That is
	how homology will declare two loops the same.
</p>

<History title="Gauss and the triple bar" people="gauss">
	<p>
		Carl Friedrich Gauss was twenty-four when he introduced the symbol \(\equiv\) for congruence, in his <em
			>Disquisitiones Arithmeticae</em
		> of 1801, the book that made arithmetic modulo \(n\) a systematic theory. A stipend from the Duke of Brunswick had freed him to
		write it, and its last section held the discovery he had made as a student: a regular 17-sided polygon can be drawn with
		ruler and compasses.
	</p>
	<p>
		A footnote explains the choice of symbol: “We have adopted
		this sign because of the great analogy that is found between equality and congruence.” Adrien-Marie Legendre, Gauss adds,
		had for the same reason simply used the equals sign itself, which Gauss “hesitated to imitate, lest ambiguity arise” <Cite
			k="gauss1801"
			loc="art. 2"
		/>. (The translations from Gauss’s Latin are ours.) So the third bar says: equal, in the one respect we care about.
	</p>
</History>

<h3>More examples</h3>

<ul>
	<li>
		<strong>Equality</strong>, \(x\sim y \iff x = y\), is an equivalence relation. It is the strictest one: nothing is the same as
		anything but itself.
	</li>
	<li>
		<strong>“Everything is related to everything”</strong> is also an equivalence relation, the most generous one. It obeys all
		three rules, and it tells us nothing.
	</li>
	<li>
		<strong>Same colour</strong> on a bag of marbles; <strong>same birthday</strong> on a set of people; <strong
			>same number of letters</strong
		> on a set of words. Any relation of the form “\(x\) and \(y\) give the same answer to a fixed question” is an equivalence
		relation, and the three rules hold for three small reasons: an answer equals itself, equality goes both ways, and equalities
		chain.
	</li>
	<li>
		<strong>Same distance from the origin</strong>, for points of the plane: \((x,y)\sim(x',y')\) when \(x^2+y^2 = x'^2+y'^2\).
		(By <Ref to="prelude/distance" hash="distance">Pythagoras</Ref>, \(x^2+y^2\) is the square of the distance from \((x,y)\) to the origin \((0,0)\).) This is again “same answer
		to a question”. The question is “how far are you from the origin?”
	</li>
</ul>

<p>
	That last pattern is so useful that it deserves to be said in general. If \(f\colon X\to Y\) is any <Term t="function"
		>function</Term
	>, then
</p>
\[ x\sim x' \iff f(x) = f(x') \]
<p>
	is an equivalence relation on \(X\): “same output”. Every function quietly sorts its inputs into piles, one pile for each
	output it actually produces. And you know these piles already. The pile that belongs to the output \(y\) is the preimage
	\(f^{-1}(\set{y})\) of <Ref to="foundations/sets-and-functions" />, the set of all inputs that land on \(y\). For the birthday
	function, it is everybody who blows out candles on the same day.
</p>

<h3>Non-examples, each breaking one rule</h3>

<p>
	A good way to understand a definition with several conditions is to look at things that satisfy all but one of them. Each
	of the following relations breaks one rule and keeps the other two. (The first two are presets in Figure 1.2.1, on four numbers.)
</p>

<div class="table-wrap">
	<table>
		<thead>
			<tr><th>Relation</th><th>Reflexive?</th><th>Symmetric?</th><th>Transitive?</th></tr>
		</thead>
		<tbody>
			<tr>
				<td>\(x\le y\) on \(\Z\)</td>
				<td>yes</td>
				<td><strong>no</strong>: \(1\le 2\) but \(2\not\le 1\)</td>
				<td>yes</td>
			</tr>
			<tr>
				<td>\(\abs{x-y}\le 1\) on \(\Z\) (“close to”)</td>
				<td>yes</td>
				<td>yes</td>
				<td><strong>no</strong>: \(1\sim2\), \(2\sim3\), but \(1\not\sim3\)</td>
			</tr>
			<tr>
				<td>\(xy>0\) on \(\R\) (“same strict sign”)</td>
				<td><strong>no</strong>: \(0\cdot 0 = 0\), so \(0\not\sim 0\)</td>
				<td>yes</td>
				<td>yes</td>
			</tr>
		</tbody>
	</table>
</div>

<p>
	The third row is the subtle one. For nonzero numbers, \(xy>0\) says “\(x\) and \(y\) have the same sign”, which is a perfectly
	good sameness. The trouble comes from a single number, \(0\). It is related to nothing at all, not even to itself, and that one
	number is enough to break the first rule.
</p>

<Warning title="A famous false proof">
	<p>
		Here is an argument that seems to show that symmetry and transitivity together imply reflexivity, so that we could do without
		the first rule: “Take any \(x\). Pick \(y\) with \(x\sim y\). By symmetry \(y\sim x\). By transitivity, \(x\sim y\) and
		\(y \sim x\) give \(x\sim x\).”
	</p>
	<p>
		The mistake is the word “pick”. The argument assumes that \(x\) is related to <em>something</em>. If \(x\) is related to
		nothing, like \(0\) in the third row of the table, or like the element \(2\) in the relation \(\set{(1,1)}\) on \(\set{1,2}\),
		there is no \(y\) to pick, and the argument never starts. So we do need the first rule. (Try the preset “only
		1 ∼ 1” in the figure.)
	</p>
</Warning>

<Question title="Is “is a sibling of” an equivalence relation?">
	<p>
		Think before you read on. Are you your own sibling?
	</p>
	<p>
		Most people would say no, so the relation is not reflexive.
		Transitivity fails too, and half-siblings show it: Ann and Ben can share a mother, and Ben and Cara a father, while Ann
		and Cara share no parent at all. Now take “has the same two parents as” instead. This is a “same answer to a question”
		relation, so it <em>is</em> an equivalence relation. Its piles are the families of full siblings, each person included in
		their own pile. Small changes of wording matter.
	</p>
</Question>

<h2 id="classes">Classes and partitions</h2>

<p>
	Sort the integers by their remainder on division by \(3\) and they fall into three piles: the multiples of \(3\), the numbers
	one more than a multiple, and the numbers two more. Every equivalence relation sorts its set like this. Each element has a
	<em>pile</em>, made of everything equivalent to it, and from here on we look at the piles rather than at the single elements.
</p>

<Definition title="Equivalence class" id="def-class">
	<p>Let \(\sim\) be an equivalence relation on \(X\). The <dfn>equivalence class</dfn> of an element \(x \in X\) is the set</p>
	\[ [x] = \setb{y \in X}{y\sim x}, \]
	<p>
		read “the class of \(x\)”. Any element of a class is called a <dfn>representative</dfn> of that class.
	</p>
</Definition>

<p>
	(The notation \(\setb{y\in X}{y\sim x}\) is the set-builder notation of <Ref to="foundations/sets-and-functions" />: “the set of
	all \(y\) in \(X\) such that \(y\sim x\)”.)
</p>

<Example title="The three classes modulo 3">
	<p>For congruence modulo \(3\) on \(\Z\) there are exactly three classes:</p>
	\[
	\begin{aligned}
	[0] &= \set{\dots,-6,-3,0,3,6,9,\dots} && \text{(multiples of 3)}\\
	[1] &= \set{\dots,-5,-2,1,4,7,10,\dots} && \text{(remainder 1)}\\
	[2] &= \set{\dots,-4,-1,2,5,8,11,\dots} && \text{(remainder 2)}
	\end{aligned}
	\]
	<p>
		Now ask for the class of \(4\). It is \(\set{\dots,-5,-2,1,4,7,\dots}\), the very same set as \([1]\).
		So \([4] = [1]\), and also \([7] = [1]\) and \([-2] = [1]\). One class, many names: <em>every</em> member of a class can be used
		to name it. This is the source of both the power and the danger of quotients.
	</p>
</Example>

<Question title="Check yourself: how many classes?">
	<p>
		How many classes does congruence modulo \(1\) have? Modulo \(2\)? And equality on \(\Z\)?
	</p>
	<p>
		Every difference is a multiple of \(1\), so modulo \(1\) all integers are equivalent: <em>one</em> class, the whole of \(\Z\).
		Modulo \(2\) there are two classes, the evens and the odds. Equality has infinitely many classes, each containing a single
		integer.
	</p>
</Question>

<p>
	Two facts keep classes tidy. The first says that “same class” and “equivalent” are the same thing; the second says that
	classes never partly overlap.
</p>

<Lemma id="lem-same-class">
	{#snippet head()}Equal classes mean equivalent elements{/snippet}
	<p>For all \(x, y\in X\): \([x]=[y]\) if and only if \(x\sim y\).</p>
</Lemma>

<Proof>
	<p>
		(\(\Rightarrow\)) Suppose \([x]=[y]\). By reflexivity \(x\sim x\), so \(x\in[x]\). Since \([x]=[y]\), also \(x\in[y]\), which
		by definition means \(x\sim y\).
	</p>
	<p>
		(\(\Leftarrow\)) Suppose \(x\sim y\). We show \([x]\subseteq[y]\): if \(z\in[x]\) then \(z\sim x\); together with \(x\sim y\),
		transitivity gives \(z\sim y\), so \(z\in[y]\). By symmetry we also have \(y\sim x\), and the same argument with the roles
		swapped gives \([y]\subseteq[x]\). Two sets each contained in the other are equal: \([x]=[y]\). (This is the “double inclusion”
		proof shape from <Ref to="prelude/proofs" hash="double-inclusion" />.)
	</p>
</Proof>

<Theorem id="thm-classes-partition">
	{#snippet head()}Classes never partly overlap{/snippet}
	<p>
		Let \(\sim\) be an equivalence relation on \(X\). Every element of \(X\) lies in some class, and any two classes are either
		equal or disjoint (they have no element in common).
	</p>
</Theorem>

<Proof>
	<p>
		Every \(x\) lies in its own class \([x]\), by reflexivity. Now suppose two classes \([x]\) and \([y]\) share some element
		\(z\). Then \(z\sim x\) and \(z\sim y\). By symmetry \(x\sim z\), and by transitivity (\(x\sim z\), \(z\sim y\)) we get
		\(x\sim y\). By the lemma, \([x] = [y]\). So two classes that overlap at all are completely equal.
	</p>
</Proof>

<p>
	A way of chopping a set into non-overlapping pieces has a name, and the theorem says that the classes are such a chopping.
</p>

<Definition title="Partition" id="def-partition">
	<p>
		A <dfn>partition</dfn> of a set \(X\) is a collection of subsets of \(X\), called its <em>blocks</em>, such that every block
		is non-empty, any two different blocks are disjoint, and every element of \(X\) lies in some block.
	</p>
</Definition>

<p>
	So every equivalence relation gives a partition: its classes. It works backwards too. Give me any chopping of a set into
	piles, and I can tell you the equivalence relation it came from: “is in the same pile as”. Equivalence relations and
	partitions are the same thing, described once by a question and once by its answer <Cite k="hammack2018" loc="§11.4" />.
</p>

<Theorem title="Equivalence relations are partitions" id="thm-eq-partition">
	<p>
		Every equivalence relation on \(X\) determines a partition of \(X\): its classes. Conversely, every partition of \(X\)
		determines an equivalence relation, “\(x\sim y\) if \(x\) and \(y\) lie in the same block”, and its classes are the
		blocks. Going there and back returns what you started with.
	</p>
</Theorem>

<Proof>
	<p>
		The first half is the theorem above; no class is empty, because \(x\in[x]\).
	</p>
	<p>
		For the second half, start with a partition and define \(x\sim y\) when \(x\) and \(y\) are in
		the same block. This is a “same answer to a question” relation. The question is “which block are you in?”, and every element
		has one and only one answer, because the blocks are disjoint and cover \(X\). So it is an equivalence relation, and the class
		of \(x\) is the block containing \(x\).
	</p>
	<p>
		Finally, start from an equivalence relation, form the partition into its classes, and then form “same block”. That is “same
		class”, which by the lemma is the relation we began with.
	</p>
</Proof>

<Intuition title="Piles and surveys">
	<p>
		Imagine handing a survey with one question to everyone in a room (“what colour is your shirt?”) and asking people to stand
		together with those who gave the same answer. The clusters that form are the classes. Nobody stands in two clusters, nobody is
		left out, and two people are “equivalent” when they stand together. An equivalence relation is the survey; the
		partition is the room after everyone has moved.
	</p>
</Intuition>

<p>
	The next figure lets you choose a relation and paints each element with the colour of its class. Press <em>Gather</em>, and the
	elements walk to their piles. Leave <em>Collapse</em> alone for a moment; it is the subject of the next section.
</p>

<Figure title="The partition painter" hint="Choose a relation · tap an element to see its class · gather, then collapse" num="1.2.2">
	<PartitionPainter />
	{#snippet caption()}
		Three equivalence relations, each painting its set by classes: integers with the same remainder modulo \(n\) (try several
		\(n\)), marbles of the same colour, and points with whole-number coordinates at the same distance from \(0\). Tap any element to
		light up its whole class. <em>Gather</em> sorts the elements into piles; <em>Collapse</em> turns every pile into a single
		point of the quotient set \(X/{\sim}\), and the arrows show the projection \(q\) on the class you picked.
	{/snippet}
</Figure>

<h2 id="quotient">The quotient set: one point per class</h2>

<p>
	Now comes the bold step. We have sorted \(X\) into piles. We build a brand-new set whose elements <em>are the piles
	themselves</em>.
</p>

<Definition title="Quotient set and projection" id="def-quotient">
	<p>
		Let \(\sim\) be an equivalence relation on \(X\). The <dfn>quotient set</dfn> of \(X\) by \(\sim\) is the set of all
		equivalence classes,
	</p>
	\[ X/{\sim} \;=\; \setb{[x]}{x\in X}, \]
	<p>
		read “\(X\) modulo twiddle” or “\(X\) mod \(\sim\)”. The <dfn>projection</dfn> (or <em>quotient map</em>) is the function
	</p>
	\[ q\colon X\to X/{\sim},\qquad q(x) = [x], \]
	<p>which sends each element to its class.</p>
</Definition>

<p>
	Two properties of \(q\) follow at once, and between them they sum up everything so far.
</p>

<ul>
	<li>
		\(q\) is <Term t="surjective">surjective</Term>: every class is the class of something (namely of any of its representatives).
	</li>
	<li>
		\(q(x) = q(y)\) exactly when \(x\sim y\). That is the lemma above, rewritten: the projection forgets the
		differences we declared unimportant, and nothing else.
	</li>
</ul>

<p>
	If the relation came from a function, as “same output”, there is a very concrete picture of its quotient. Each pile is a
	preimage \(f^{-1}(\set{y})\), and there is one pile for each output \(y\) that occurs. So \(X/{\sim}\) has one point for each
	output. Sort all the people in the world by birthday, turn every pile into a single point, and what you are holding is the
	calendar.
</p>

<Question title="Check yourself: when does q forget nothing?">
	<p>
		When is the projection \(q\) <Term t="injective">injective</Term>?
	</p>
	<p>
		When \(q(x) = q(y)\) forces \(x = y\), that is, when
		\(x\sim y\) only for \(x = y\). So the relation is equality, and every class has a single member. Then \(X/{\sim}\) is just
		\(X\) with each element \(x\) renamed \([x]\). Every interesting quotient forgets something.
	</p>
</Question>

<Notation title="The integers modulo n">
	<p>
		The quotient of \(\Z\) by congruence modulo \(n\) is written \(\Z/n\) and read “Z mod n”. It has exactly \(n\) elements,
	</p>
	\[ \Z/n = \set{[0],[1],[2],\dots,[n-1]}, \]
	<p>
		because every integer leaves one of the remainders \(0,1,\dots,n-1\), and numbers with different remainders lie in
		different classes. Other books write \(\Z/n\Z\) or \(\Z_n\). In this book we
		write \(\Z/n\), and keep \(\Z/n\Z\) for the moment in <Ref to="foundations/abelian-groups" /> when it is rebuilt as a
		quotient group and shown to be the same thing. The two-element set \(\Z/2 = \set{[0],[1]} = \set{\text{even},\text{odd}}\)
		will be busy in later chapters, where it is also written \(\mathbb F_2\).
	</p>
</Notation>

<p>
	Look back at the partition painter and press <em>Collapse</em>. Each pile shrinks to a single point, and the arrows are
	\(q\). In the first mode you get \(\Z/n\), sitting on a clock face.
</p>

<p>
	In the third mode, “Same distance”, the set is a grid of 25 points, and the points of one pile all lie on one circle round
	\(0\). Here the collapse has a geometric meaning: every point swings along its circle to the positive \(x\)-axis, so points at
	the same distance land on the same spot. Six points in a row are left, one for each distance. (Do the same with <em>all</em> the
	points of the plane, and the piles really are whole circles, apart from the lone point \(0\). What is left then is the whole
	ray \([0,\infty)\).)
</p>

<KeyIdea>
	<p>
		<strong>A class is one thing.</strong> As a subset of \(\Z\), the class \([1]\in\Z/3\) contains infinitely many integers. As an
		element of the quotient set \(\Z/3\), it is a single point, one of three. Learning to hold both views at once, and to
		switch between them at will, is the main skill this chapter teaches.
	</p>
</KeyIdea>

<h3>The hardest step, and how to take it</h3>

<p>
	Researchers who study how people learn this material keep finding the same sticking point: students can compute a class as a
	list, but find it hard to treat the whole class as a single object that can itself be an element of a set, be added, or be fed
	into a function <Cite k="dubinsky1994" />. If that feels strange to you, you are in good company. Here are three ways to make
	it feel natural.
</p>

<ul>
	<li>
		<strong>Sealed envelopes.</strong> Put each pile into an envelope and seal it. The quotient set is the set of envelopes. You can
		count envelopes, line them up, or hand one to a friend, without opening any of them, even if one contains infinitely many
		slips of paper.
	</li>
	<li>
		<strong>Names on the outside.</strong> To refer to an envelope you write a name on it, and any slip inside will do: \([1]\),
		\([4]\) and \([-2]\) are three labels for the same envelope. A label is not the envelope.
	</li>
	<li>
		<strong>Positions on a clock.</strong> \(\Z/12\) is the set of 12 positions of a clock hand. The position “3 o’clock” is one
		thing, even though infinitely many hour-counts (3, 15, 27, −9, …) put the hand there.
	</li>
</ul>

<p>
	Which picture is “right”? All of them, and good mathematicians switch between them constantly. What matters is knowing which
	operations are safe in which picture. Counting envelopes is always safe. Reading what is written on the label is not, because
	the same envelope carries many labels. That danger is the subject of <a href="#well-defined">the well-definedness
	check</a> below.
</p>

<Warning title="ℤ/n is not a set of numbers">
	<p>
		It is tempting to say “\(\Z/3\) is just \(\set{0,1,2}\)”. As a <em>shorthand</em> this is fine, and we will often write \(0, 1,
		2\) for \([0],[1],[2]\). But the elements of \(\Z/3\) are classes, not the integers \(0, 1, 2\). The difference shows
		as soon as you count hours. On a three-hour clock, two hours after \(2\) o’clock it is \(1\) o’clock. The integer \(2+2\) is
		\(4\), which is not one of \(0,1,2\) at all. The integers \(0,1,2\) are only convenient representatives, one from each
		envelope.
	</p>
</Warning>

<h3>Fractions are classes</h3>

<p>
	You have used a quotient since childhood, probably without being told. A fraction is written with an integer on
	top and a nonzero integer on the bottom, so it is described by a pair \((a, b)\) with \(b\neq 0\). But different pairs describe
	the same fraction: \((1,2)\), \((2,4)\) and \((-3,-6)\) all describe one half.
</p>

<p>
	When do \((a,b)\) and \((c,d)\) describe the same fraction? When \(\frac ab = \frac cd\). Multiply both sides by \(bd\), and this says \(ad = bc\); divide by \(bd\), which is not \(0\), and you are back. (Try \(\frac12 = \frac24\): \(1\cdot4 = 2\cdot2\).) That condition involves no division at all, so we can use it as a definition.
</p>

<Example title="The rational numbers as a quotient">
	<p>On the set of pairs \(P = \setb{(a,b)}{a,b\in\Z,\ b\neq 0}\), define</p>
	\[ (a,b)\sim(c,d) \iff ad = bc. \]
	<p>
		Reflexive: \(ab = ba\). Symmetric: if \(ad = bc\) then \(cb = da\). Transitive: suppose \(ad = bc\) and \(cf = de\), as for \((1,2)\), \((2,4)\) and \((3,6)\). (We may not simply say that all three are the same fraction, since fractions are what we are building.) Multiply
		the first equation by \(f\): \(adf = bcf = b(cf) = b(de)\). So \(d(af) = d(be)\), and since \(d\neq 0\) we may cancel \(d\) to
		get \(af = be\), that is, \((a,b)\sim(e,f)\). (Here \(d\neq0\) was needed. If the pair \((0,0)\) were allowed, it would be
		related to every other pair, and transitivity would then make all fractions equal.)
	</p>
	<p>
		The quotient set \(P/{\sim}\) <em>is</em> the set of rational numbers \(\Q\), and the fraction \(\tfrac12\) <em>is</em> the
		class \([(1,2)] = \set{(1,2),(2,4),(3,6),(-1,-2),\dots}\). That settles the
		question <Ref to="foundations/sets-and-functions" /> left open, which one number \(\tfrac12\) and \(\tfrac24\) both are. You can
		point at it: it is this pile. Writing a fraction “in lowest terms”, with a positive
		bottom, is choosing a favourite representative.
	</p>
</Example>

<h3>The same up to rotation</h3>

<p>
	One more example: colour each corner of a square gold or violet. There are \(2\times2\times2\times2=16\) colourings. But
	suppose the square is a necklace of four beads, lying flat on a table, where it can be turned but not flipped over. Then a
	colouring and its rotations should count as the same necklace.
</p>

<p>
	“Can be turned into each other by a rotation” is an equivalence relation, because turning by nothing is a rotation, a rotation
	can be undone by turning back, and two rotations in a row make a rotation. How many different necklaces are there?
</p>

<Figure title="Same up to rotation" hint="Switch stages · tap a necklace to light up its class" num="1.2.3">
	<NecklaceClasses />
	{#snippet caption()}
		The 16 colourings of a square’s corners, sorted into classes of colourings that differ by a rotation. The class sizes are
		\(1,4,4,2,4,1\): a necklace with all beads alike has only itself in its class, and the alternating necklace has just two
		members. Collapsing each class to one point gives the quotient set: exactly 6 necklaces.
	{/snippet}
</Figure>

<p>
	So there are six. (Group theory can find that number without drawing a single necklace. The method is called <em>Burnside’s
	counting theorem</em>, and this book will not need it <Cite k="judson2025" loc="§14.3" />.)
</p>

<p>
	Look at the sizes of the classes: they are not all equal, and nothing in the definition says that they must be. Classes may not
	overlap, and together they have to cover everything. That is all.
</p>

<h2 id="well-defined">Functions on classes: the well-definedness check</h2>

<p>
	We now want to <em>compute</em> with classes, and the natural way is through representatives: to say what a function does to a
	class, say what it does to a member of the class. But a class has many members. The rule had better give the same answer no
	matter which member you ask.
</p>

<Example title="A rule that works, and one that doesn’t">
	<p>
		<strong>On \(\Z/4\):</strong> define \(f([x]) = \) “even” if \(x\) is even, “odd” if \(x\) is odd. Is this a legitimate rule?
		The class \([1]\) has members \(\dots,-3,1,5,9,\dots\), all odd. The class \([2]\) has members \(\dots,-2,2,6,10,\dots\), all
		even. In general, members of one class differ by multiples of \(4\), and adding a multiple of \(4\) never changes whether a
		number is even. Every member gives the same answer. The rule works.
	</p>
	<p>
		<strong>On \(\Z/3\):</strong> try the same rule. The class \([0]\) contains \(0\) (even) and \(3\) (odd). So is \(f([0])\)
		even or odd? It depends on which name you used for the class, even though \([0]\) and \([3]\) are the very same element of
		\(\Z/3\). The “rule” does not define a function at all.
	</p>
</Example>

<Definition title="Well defined" id="def-well-defined">
	<p>
		Let \(\sim\) be an equivalence relation on \(X\) and let \(F\colon X\to Y\) be a function. The rule \(f([x]) = F(x)\) is
		<dfn>well defined</dfn> on \(X/{\sim}\) if equivalent elements give equal answers:
	</p>
	\[ x\sim x' \;\Longrightarrow\; F(x) = F(x'). \]
	<p>In that case \(f\colon X/{\sim}\to Y\) is a genuine function.</p>
</Definition>

<p>
	The name is a little misleading. “Well defined” does not mean “nicely defined”. It means “really defined”: the recipe tells you
	to pick a representative, and the answer turns out not to depend on your pick. Whenever a mathematician defines
	something on classes by using representatives, the very next sentence is the <Term t="well-defined"
		>well-definedness</Term
	> check. (You met it among the proof shapes of <Ref to="prelude/proofs" hash="well-defined" />.)
</p>

<Figure title="Ask every representative" hint="Pick a rule · change n · look for rose clashes" num="1.2.4">
	<WellDefinedTester />
	{#snippet caption()}
		A rule on \(\Z/n\) given by a formula in a representative \(x\). For each class we ask four representatives,
		\(k-n,\ k,\ k+n,\ k+2n\); if they disagree, the class turns rose. When does “remainder mod \(m\)” work? Try to guess before you
		read on: it is well defined on \(\Z/n\) exactly when \(m\) divides \(n\). The rules \([x]\mapsto[2x]\) and \([x]\mapsto[x^2]\) always work (if \(x\) grows by \(n\), then \(x^2\) grows by \(2xn+n^2 = n(2x+n)\), a multiple of \(n\)), and \([x]\mapsto x\) never does.
	{/snippet}
</Figure>

<h3>More checks</h3>

<ul>
	<li>
		<strong>Fractions, badly.</strong> “The numerator of a fraction” is not well defined: \(\tfrac12 = \tfrac24\), but the
		numerators are \(1\) and \(2\). Neither is “add the top and the bottom”: <span class="nw">\(1+2\neq 2+4\).</span> Both rules
		secretly depend on how the fraction is written.
	</li>
	<li>
		<strong>Fractions, well.</strong> “The decimal value \(a\div b\)” is well defined: if \(ad = bc\) then \(a\div b = c \div d\).
		So is the usual addition \(\frac ab+\frac cd = \frac{ad+bc}{bd}\), although proving it takes a few lines (see the exercise
		“Adding fractions is well defined”).
	</li>
	<li>
		<strong>Clock addition.</strong> On \(\Z/n\) define \([x]+[y] = [x+y]\). On the three-hour clock, for instance,
		\([2]+[2] = [4] = [1]\). Does the answer depend on the names we use? Change the representatives, to \(x' = x + kn\) and \(y' =
		y + \ell n\). Then \(x'+y' = (x+y) + (k+\ell)n\), which is congruent to \(x+y\). So the answer stays the same, and clock
		addition is well defined. This tiny check is what makes \(\Z/n\) into a number system with its own
		arithmetic, the subject of <Ref to="foundations/groups" />.
	</li>
</ul>

<p>
	There is a tidy way to package the whole idea. A function \(F\colon X\to Y\) that gives equal answers on equivalent elements is
	said to be <em>constant on classes</em>. Such a function <em>factors through</em> the quotient. That means that \(F\) can be done
	in two steps: first \(q\), which takes \(x\) to its class, and then a function \(f\), which only needs to know the class.
</p>

<Theorem title="Functions out of a quotient" id="thm-descent">
	<p>
		Let \(\sim\) be an equivalence relation on \(X\), with projection \(q\colon X\to X/{\sim}\), and let \(F\colon X\to Y\) be
		constant on classes. Then there is exactly one function \(f\colon X/{\sim}\to Y\) with \(f\circ q = F\), namely \(f([x]) =
		F(x)\). In a picture, the following square <Term t="commutative-diagram">commutes</Term>: both paths from the top-left
		corner to the bottom-right corner give the same result. (The double line on the right means “equal”: nothing happens to \(Y\).) We have already met an example. Let \(X = \Z\), let \(F\) say “even” or “odd”, and let \(q\) take a number to its class in \(\Z/4\). Then \(f\) reads the answer off the class, and \(5\) comes to “odd” by either road.
	</p>
	\[
	\begin{CD}
	X @>{F}>> Y \\
	@V{q}VV @| \\
	X/{\sim} @>{f}>> Y
	\end{CD}
	\]
</Theorem>

<Proof>
	<p>
		The recipe \(f([x]) = F(x)\) is well defined because \(F\) is constant on classes, and then \(f(q(x)) = f([x]) =
		F(x)\) for every \(x\), so \(f\circ q = F\). It is the only possibility: if \(g\circ q = F\) too, then for any class \([x]\),
		\(g([x]) = g(q(x)) = F(x) = f([x])\).
	</p>
</Proof>

<p>
	Read the theorem as a recipe for building functions on a quotient: <em>find a function on the original set that ignores
	at least the differences you declared unimportant, and it automatically becomes a function on the classes.</em> This is how
	almost every function on a quotient in this book will be built, including the maps between homology groups in <Ref
		to="homology/invariance"
	/>.
</p>

<h2 id="gluing">Gluing: making shapes by declaring points the same</h2>

<p>
	So far our quotients have been sets of numbers or necklaces. Now apply the same idea to the points of a shape, and something
	you can see happens: declaring points the same <em>glues</em> them together.
</p>

<h3>An interval becomes a circle</h3>

<p>
	Take the <Term t="interval">interval</Term> \(I = [0,1]\), all real numbers from \(0\) to \(1\). Declare the two endpoints the same, \(0\sim1\), and
	declare nothing else (every point is, of course, still the same as itself). The classes are
</p>
\[ \set{0,1}\qquad\text{and}\qquad \set{x}\ \text{ for each } 0<x<1. \]
<p>
	So the quotient \(I/{\sim}\) has one point for the pair of endpoints and one point for each point in between. Picture a piece of
	string whose two ends are joined: a loop. The quotient of an interval by “its ends are the same” is a circle.
</p>

<Figure title="Gluing the ends" hint="Play or scrub the gluing" num="1.2.5">
	<IntervalToCircle />
	{#snippet caption()}
		Bending the interval changes nothing about which points are the same. Only when the ends meet do \(0\) and \(1\) become a
		single point, and the interval becomes a circle. The marks \(\tfrac14,\tfrac12,\tfrac34\) show that the points in between are
		untouched.
	{/snippet}
</Figure>

<Remark title="An honest caveat">
	<p>
		Strictly speaking, a quotient <em>set</em> is only a set: a bag of points with no sense of which points are near which. To say
		that \(I/{\sim}\) is a circle <em>as a shape</em>, we need to carry over the idea of nearness from \(I\). That is
		what the <em>quotient topology</em> of <Ref to="topology/gluing" /> does <Cite k="munkres2000" loc="§22" />. In this chapter,
		read “is a circle” as “has one point for every point of a circle, arranged the way the picture suggests”.
	</p>
</Remark>

<h3>Winding the real line</h3>

<p>
	Here is a second road to the circle. On the whole real line \(\R\), declare two numbers the same when they differ by a whole
	number:
</p>
\[ s\sim t \iff s - t\in\Z. \]
<p>
	(This is an equivalence relation for the same reasons as congruence: \(0\) is a whole number, the negative of a whole number is
	a whole number, and so is the sum of two.) The quotient is written \(\R/\Z\) and read “R mod Z”: the real numbers, with whole
	numbers ignored. Its elements are classes such as the class of \(0.3\), which is \(\set{\dots,-1.7,-0.7,0.3,1.3,2.3,\dots}\).
	That class is often written \(0.3+\Z\), “\(0.3\) plus any integer”.
</p>

<p>
	What does \(\R/\Z\) look like? Every class has one and only one representative in \([0,1)\): add or take away whole numbers until you are there, so that \(3.7\) and \(-0.3\) both come to \(0.7\). So you might think that it is the
	interval \([0,1)\). But walk along \(\R\) from \(0\) to \(1\): when you reach \(1\), you are back in the class of \(0\). The
	quotient closes up into a circle, just like the glued interval.
</p>

<p>
	The figure below makes this visible by winding the line around a cylinder, one unit per turn, like a spring. Numbers in the
	same class sit directly above one another, on one vertical line. The projection \(q\) drops every point straight down
	onto the floor, where its shadow traces a circle. The integers wound the same way, with \(n\) points per turn, give \(\Z/n\):
	the clock face of the partition painter.
</p>

<Figure title="Winding the line" hint="Drag to rotate · change n or t · press Project" num="1.2.6">
	<HelixQuotient />
	{#snippet caption()}
		The integers (or the real numbers) wound into a helix. Every class lies on one vertical line, called a <em>fibre</em>: in
		\(\Z\) with \(n = 5\), the integers \(-5, 0, 5\) sit on one line above \([0]\). Pressing <em>Project</em> squashes the spring
		flat. One point is left for each class: the circle \(\R/\Z\), or the \(n\) points of \(\Z/n\).
	{/snippet}
</Figure>

<h3>A square becomes a torus</h3>

<p>
	You have seen a square like this before. In Figure 1.1.5 the torus was a square of pairs of angles, and since \(360^\circ\) is
	\(0^\circ\) again, its opposite edges stood for the same points. Now we can say what that means: we declare them the same, and
	take the quotient.
</p>

<p>
	So take a filled square. Glue its left side to its right side, point by point at the same height, and its bottom to its
	top, point by point at the same horizontal position. Sides that are glued to each other get the same name: call the bottom and
	the top \(a\), and the left and the right side \(b\). Gluing the two sides \(b\) rolls the square into a tube (a cylinder).
	Gluing the two sides \(a\), which are now the two ends of the tube, bends it round into a doughnut surface, a <em>torus</em>. We
	will do this carefully in <Ref to="topology/gluing" />. For now there is one subtle point that only equivalence relations can
	settle.
</p>

<p>
	Our gluing instructions (“each left point is the same as the right point at the same height”, and so on) are a relation, but
	they are not yet an equivalence relation. They do not even say that a point is the same as itself, and two gluings in a row
	need not be on the list. So we use the smallest equivalence relation that contains them, the one you get by adding everything
	the three rules force. (The “Close it up” button in <a href="#fig-relations">Figure 1.2.1</a> does just that.) Formally:
</p>

<Definition title="Generated equivalence relation" id="def-generated">
	<p>
		Given any relation \(R\) on \(X\), the <dfn>equivalence relation generated by \(R\)</dfn> is the smallest equivalence relation
		containing \(R\). Concretely, \(x\sim y\) when \(x = y\) or when you can walk from \(x\) to \(y\) in finitely many steps, each
		step following a pair of \(R\) in either direction.
	</p>
</Definition>

<p>
	Why is this the smallest one? “You can walk from \(x\) to \(y\)” obeys the three rules: stay where you are, walk back, or join
	two walks. And no smaller relation will do: an equivalence relation that contains \(R\) contains every step, in both directions,
	and by transitivity every walk made of such steps.
</p>

<p>
	Now watch the corners. The bottom-left corner is glued to the bottom-right corner (left side to right side, at the bottom). It is
	also glued to the top-left corner (bottom to top, at the left). And the top-left corner is glued to the top-right corner. By
	transitivity, <em>all four corners become a single point</em>. A common mistake is to say that the corners give two points, or
	four; the chain of gluings says one. Play Figure 1.2.7 and watch the corner count: four, then two once the sides \(b\) are
	glued, then one.
</p>

<Figure title="A square becomes a torus" hint="Press play or drag the slider · drag the picture to turn it" num="1.2.7">
	<SquareToTorus />
	{#snippet caption()}
		Gluing the sides marked \(a\) to each other and the sides marked \(b\) to each other, matching the arrows. Rolling the sheet
		glues the \(b\)-sides together and bending it glues the \(a\)-sides; points of the same colour close in on each other and meet.
		The line underneath counts how many different points there are at each moment. The two points \(p\) become one, the two points
		\(r\) become one, and the four corners become two points and then one, the point \(v\) of the torus where the
		loops \(a\) and \(b\) cross. (A preview of <Ref to="topology/gluing" />.)
	{/snippet}
</Figure>

<h2 id="the-big-idea">Why this is the most important idea in the book</h2>

<p>
	One recipe has done all the work: declare some things the same, then treat each pile as a single new thing. Applied to
	numbers it gave clocks and fractions; to beads, necklaces; to the points of a square, a torus. Along the way we learned the one
	precaution it demands: check that nothing depends on which representative you picked. The same recipe comes back in every part
	of the book:
</p>

<ul>
	<li>
		<strong>Arithmetic</strong> (<Ref to="foundations/groups" /> and <Ref to="foundations/abelian-groups" />): \(\Z/n\) gets its
		addition from the well-defined rule \([x]+[y]=[x+y]\), and every abelian group can be divided by a subgroup in the same way.
	</li>
	<li>
		<strong>Shapes</strong> (<Ref to="topology/gluing" />): cylinders, Möbius bands, tori, Klein bottles and projective planes are
		all quotients of a square by different gluing instructions.
	</li>
	<li>
		<strong>Homology</strong> (<Ref to="homology/homology-groups" />): two numbers are congruent when \(x-y\) is a multiple of
		\(n\). Homology plays the same game with loops, and “differ by a multiple of \(n\)” becomes “differ by the edge of a region”.
		(What is “minus” for a loop? The same loop, walked backwards. Go round one loop forwards and round the other backwards: if that
		is the whole edge of a region lying between them, the two count as the same.) The piles we get, of loops and of sums of loops, are
		the elements of the first <Term t="homology">homology</Term> group. Each pile is one object with many names, like
		\([1]\in\Z/3\).
	</li>
</ul>

<p>
	You have already seen the formula in the Prelude: \(H_n(X) = \ker\partial_n/\im\partial_{n+1}\). You need not be able to read
	all of it yet, but one sign you now know. The slash is the slash of \(X/{\sim}\) and of \(\Z/n\). When you get there, you will
	also know the moves: choose a representative, do the computation, and check that the answer does not depend on the choice.
</p>

<p>
	One thing the recipe never provides is a way to decide whether two given things lie in the same pile. For remainders it is easy:
	divide and compare. For shapes it is the whole difficulty of topology, and the rest of the book builds tools for it. Even for
	finite, completely explicit objects it can be surprisingly hard.
</p>

<Conjecture k="graph-isomorphism">
	<p>
		A network of dots and lines is the same as another “up to relabelling” if renaming the dots turns one into the other, and this
		is an equivalence relation. Counting the lines, or how many neighbours each dot has, can prove that two networks are different,
		but never that they are the same. Homology will be in the same position with shapes.
	</p>
</Conjecture>

<p>
	Back to the clock for a last look. We built \(\Z/n\) as a set of piles, and then found, almost in passing, that its piles can be
	<em>added</em>: nine o’clock plus five hours is two o’clock, whichever name of nine o’clock you start from. What does this
	addition have in common with turning a cardboard triangle until it fits its hole again? More than you would guess, and the
	next chapter, <Ref to="foundations/groups" />, gives it a name.
</p>

<h2 id="exercises">Exercises</h2>

<Exercise level={1} title="Which are equivalence relations?">
	<p>For each relation, decide whether it is an equivalence relation. If it is, describe its classes; if not, name a rule that fails and give a witness.</p>
	<ol type="a">
		<li>On English words: “has the same number of letters as”.</li>
		<li>On \(\Z\): \(x\sim y\) if \(x-y\) is even.</li>
		<li>On \(\Z\): \(x\sim y\) if \(x-y\) is odd.</li>
		<li>On the positive integers: \(x\sim y\) if \(x\) divides \(y\).</li>
		<li>On \(\R\): \(x\sim y\) if \(x^2 = y^2\).</li>
	</ol>
	{#snippet hint()}
		<p>Look for “same answer to a question” relations: those are automatically equivalence relations.</p>
	{/snippet}
	{#snippet solution()}
		<ol type="a">
			<li>Yes (“same answer to: how many letters?”). One class for each word length: all three-letter words form one class, and so on.</li>
			<li>Yes; it is congruence modulo 2. Two classes: the even integers and the odd integers.</li>
			<li>No. It is not reflexive: \(0 - 0 = 0\) is even, so \(0\not\sim 0\). (It is not transitive either: \(0\sim1\) and \(1\sim2\), but \(0\not\sim2\).)</li>
			<li>No. It is reflexive and transitive, but not symmetric: \(1\) divides \(2\), but \(2\) does not divide \(1\).</li>
			<li>Yes (“same answer to: what is your square?”). The classes are \(\set{0}\) and the pairs \(\set{x,-x}\) for \(x>0\).</li>
		</ol>
	{/snippet}
</Exercise>

<Exercise level={1} title="Close it up">
	<p>
		On \(X = \set{a,b,c,d}\), find the equivalence relation generated by \(a\sim b\) and \(b\sim c\). List its classes, and count
		how many ordered pairs it contains.
	</p>
	{#snippet solution()}
		<p>
			Transitivity forces \(a\sim c\), symmetry forces the reverse pairs, and reflexivity adds \(x\sim x\) for all four elements.
			Nothing ever connects \(d\) to the others. The classes are \(\set{a,b,c}\) and \(\set{d}\). The relation consists of all
			\(3\times3 = 9\) ordered pairs inside \(\set{a,b,c}\), plus \((d,d)\): ten pairs in all.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="All the ways to be the same">
	<p>
		How many different equivalence relations are there on the three-element set \(\set{1,2,3}\)? List them by their classes.
	</p>
	{#snippet hint()}
		<p>By the theorem on partitions, you may count partitions instead.</p>
	{/snippet}
	{#snippet solution()}
		<p>Equivalence relations correspond to partitions, and \(\set{1,2,3}\) has five partitions:</p>
		\[
		\begin{gathered}
		\set{\set1,\set2,\set3},\\
		\set{\set{1,2},\set3},\quad \set{\set{1,3},\set2},\\
		\set{\set{2,3},\set1},\quad \set{\set{1,2,3}}.
		\end{gathered}
		\]
		<p>The first is equality; the last is “everything is related to everything”. So there are five equivalence relations.</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Rules on ℤ/6">
	<p>Which of the following rules are well defined on \(\Z/6\)? Justify each answer.</p>
	<ol type="a">
		<li>\([n]\mapsto\) the remainder of \(n\) on division by \(3\).</li>
		<li>\([n]\mapsto\) the remainder of \(n\) on division by \(4\).</li>
		<li>\([n]\mapsto[2n]\in\Z/6\).</li>
		<li>\([n]\mapsto[n]\in\Z/3\) (a class modulo 6 goes to a class modulo 3).</li>
	</ol>
	{#snippet solution()}
		<ol type="a">
			<li>
				Well defined. Two representatives differ by \(6k\), and \(6k\) is a multiple of \(3\), so they leave the same remainder
				on division by \(3\).
			</li>
			<li>
				Not well defined: \([0] = [6]\), but \(0\) leaves remainder \(0\) and \(6\) leaves remainder \(2\) on division by \(4\).
			</li>
			<li>Well defined: if \(n' = n + 6k\), then \(2n' = 2n + 6(2k)\), so \([2n'] = [2n]\) in \(\Z/6\).</li>
			<li>
				Well defined: if \(n' = n+6k\) then \(n' - n = 3(2k)\) is a multiple of \(3\), so \([n'] = [n]\) in \(\Z/3\). (The
				reverse rule \(\Z/3\to\Z/6\), \([n]\mapsto[n]\), is <em>not</em> well defined: \([0]=[3]\) in \(\Z/3\) but \([0]\neq[3]\) in
				\(\Z/6\).)
			</li>
		</ol>
	{/snippet}
</Exercise>

<Exercise level={2} title="Adding fractions is well defined">
	<p>
		Using pairs \((a,b)\) with \(b\neq0\) and \((a,b)\sim(c,d)\iff ad=bc\), show that the rule \([(a,b)] + [(c,d)] =
		[(ad+bc,\ bd)]\) is well defined. (Change one representative at a time.)
	</p>
	{#snippet solution()}
		<p>
			Replace \((a,b)\) by an equivalent pair \((a',b')\), so \(ab' = a'b\), and keep \((c,d)\). We must show
			\((ad+bc,\ bd)\sim(a'd+b'c,\ b'd)\), that is,
		</p>
		\[ (ad+bc)\,b'd \;=\; bd\,(a'd+b'c). \]
		<p>
			Expand both sides (<Ref to="prelude/toolkit" hash="brackets">every term of the first bracket times every term of the second</Ref>, and \(d\cdot d = d^2\)): the left is \(ab'd^2 + bb'cd\), the right is \(a'bd^2 + bb'cd\). The terms \(bb'cd\) match, and
			\(ab'd^2 = a'bd^2\) because \(ab' = a'b\). So the two sides are equal.
		</p>
		<p>
			Changing \((c,d)\) is the same computation with the
			roles swapped, and changing both is changing one and then the other. (Also note \(bd\neq0\), so the answer is a legal
			pair.)
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="The plane, wrapped twice">
	<p>
		On \(\R^2\) declare \((x,y)\sim(x',y')\) when \(x - x'\in\Z\) and \(y-y'\in\Z\). Show that every class has exactly one
		representative in the half-open square \([0,1)\times[0,1)\). Which points of the closed square \([0,1]\times[0,1]\) are
		equivalent to each other, and what does that suggest the quotient \(\R^2/{\sim}\) looks like?
	</p>
	{#snippet solution()}
		<p>
			Every real number \(x\) can be written in one and only one way as \(x = m + r\) with \(m\in\Z\) and \(0\le r<1\) (take
			\(m\) to be the largest integer not exceeding \(x\)). Doing this to both coordinates gives the unique representative
			\((r,s)\in[0,1)\times[0,1)\) of the class of \((x,y)\).
		</p>
		<p>
			In the closed square, a point \((0,y)\) on the left side is equivalent to \((1,y)\) on the right
			side, a point \((x,0)\) on the bottom to \((x,1)\) on the top, and all four corners to each other. That is
			the gluing of Figure 1.2.7: the quotient is a torus.
		</p>
	{/snippet}
</Exercise>

<Exercise level={1} title="Counting corners">
	<p>
		A square has its four corners labelled \(BL, BR, TR, TL\) (bottom-left, and so on). (a) If we glue only the left side to the
		right side (at the same heights), how many classes do the corners form? (b) If we glue left to right and bottom to top, how
		many?
	</p>
	{#snippet solution()}
		<p>
			(a) Two: \(\set{BL,BR}\) and \(\set{TL,TR}\). The square has become a tube with a circle at each end, and each circle holds
			one of these two points.
			(b) One: \(BL\sim BR\) and \(TL\sim TR\) from the first gluing, \(BL\sim TL\) and \(BR\sim TR\) from the second, and
			transitivity joins all four.
		</p>
	{/snippet}
</Exercise>

<Exercise level={3} title="Every function hides a quotient">
	<p>
		Let \(f\colon X\to Y\) be any function, and let \(x\sim x'\) mean \(f(x)=f(x')\). Show that the rule \(\bar f([x]) = f(x)\)
		is well defined, so that it gives a function \(\bar f\colon X/{\sim}\to f(X)\), and that \(\bar f\) is a bijection onto the
		image \(f(X)\). (Read \(\bar f\) as “\(f\) bar”.)
	</p>
	{#snippet hint()}
		<p>Well-definedness is immediate from the definition of \(\sim\). For injectivity, use the lemma \([x]=[x']\iff x\sim x'\).</p>
	{/snippet}
	{#snippet solution()}
		<p>
			<em>Well defined:</em> if \(x\sim x'\) then \(f(x) = f(x')\) by the very definition of \(\sim\). <em>Surjective onto
			\(f(X)\):</em> any element of \(f(X)\) is \(f(x) = \bar f([x])\) for some \(x\). <em>Injective:</em> if \(\bar f([x]) =
			\bar f([x'])\) then \(f(x)=f(x')\), so \(x\sim x'\), so \([x]=[x']\).
		</p>
		<p>
			So the piles match the outputs, one to one: this is the birthday calendar again, with a proof. This little fact grows up into
			the <em>First Isomorphism Theorem</em> of <Ref to="foundations/abelian-groups" />.
		</p>
	{/snippet}
</Exercise>

<h2 id="summary">Summary</h2>

<Recap>
	<ul>
		<li>A <strong>relation</strong> on \(X\) is a set of ordered pairs, \(R\subseteq X\times X\); we write \(x\sim y\) for \((x,y)\in R\).</li>
		<li>
			An <strong>equivalence relation</strong> is reflexive, symmetric and transitive: the three rules that every notion of “the
			same” must obey. “Same answer to a question” relations, such as congruence modulo \(n\), are always equivalence relations.
		</li>
		<li>
			The <strong>class</strong> \([x]\) collects everything equivalent to \(x\). Classes are equal or disjoint and cover \(X\):
			they form a <strong>partition</strong>, and partitions and equivalence relations are the same thing.
		</li>
		<li>
			The <strong>quotient set</strong> \(X/{\sim}\) has one element per class; the <strong>projection</strong> \(q(x) = [x]\) is
			surjective and \(q(x)=q(y)\iff x\sim y\). A class is <em>one</em> element of the quotient, however many members it has.
		</li>
		<li>
			If the relation is “same output” for a function \(f\), the classes are the preimages \(f^{-1}(\set{y})\), and the quotient has
			one point for each output.
		</li>
		<li>
			A rule on classes given through representatives is <strong>well defined</strong> when equivalent representatives give equal
			answers; then it factors through \(q\).
		</li>
		<li>
			<strong>Gluing</strong> is taking a quotient of a shape: \([0,1]\) with \(0\sim1\) and \(\R/\Z\) are circles, and a square
			with opposite sides glued is a torus (with all four corners becoming one point).
		</li>
	</ul>
</Recap>

<h2 id="further-reading">Further reading</h2>

<FurtherReading items={reading} />

<style>
	/* keep short formulas together with their punctuation */
	.nw {
		white-space: nowrap;
	}
</style>
