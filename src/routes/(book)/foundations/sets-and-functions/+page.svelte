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
	import IntervalLine from '$lib/figures/foundations/sets-and-functions/IntervalLine.svelte';
	import LastNumber from '$lib/figures/foundations/sets-and-functions/LastNumber.svelte';
	import VennLab from '$lib/figures/foundations/sets-and-functions/VennLab.svelte';
	import ProductGrid from '$lib/figures/foundations/sets-and-functions/ProductGrid.svelte';
	import TorusProduct from '$lib/figures/foundations/sets-and-functions/TorusProduct.svelte';
	import MapGallery from '$lib/figures/foundations/sets-and-functions/MapGallery.svelte';
	import ArrowLab from '$lib/figures/foundations/sets-and-functions/ArrowLab.svelte';
	import PreimageGraph from '$lib/figures/foundations/sets-and-functions/PreimageGraph.svelte';
	import CompositionAnimator from '$lib/figures/foundations/sets-and-functions/CompositionAnimator.svelte';
	import CommutativeSquare from '$lib/figures/foundations/sets-and-functions/CommutativeSquare.svelte';
	import CountingZigZag from '$lib/figures/foundations/sets-and-functions/CountingZigZag.svelte';
	import CantorDiagonal from '$lib/figures/foundations/sets-and-functions/CantorDiagonal.svelte';

	const reading = [
		{
			title: 'Book of Proof, Chapters 1, 12 and 14',
			author: 'Richard Hammack',
			url: 'https://richardhammack.github.io/BookOfProof/',
			note: 'Sets (Ch. 1), functions, images and preimages (Ch. 12) and cardinality (Ch. 14), at the level of this chapter, with many worked exercises. Free.',
			kind: 'book' as const,
			free: true
		},
		{
			title: 'How to Prove It: A Structured Approach',
			author: 'Daniel J. Velleman',
			url: 'https://www.cambridge.org/core/books/how-to-prove-it/6D2965D625C6836CD4A785A2C843B3DA',
			note: 'Chapters 1, 5 and 8 (in the third edition) cover sets, functions and countability, always showing how to turn definitions into proofs.',
			kind: 'book' as const
		},
		{
			title: 'Proofs: A Long-Form Mathematics Textbook',
			author: 'Jay Cummings',
			url: 'https://longformmath.com/proofs-book/',
			note: 'Conversational and generous with “scratch work”; its chapters on sets and functions read like a patient tutor.',
			kind: 'book' as const
		},
		{
			title: 'A Survey of Venn Diagrams',
			author: 'Frank Ruskey and Mark Weston',
			url: 'https://www.combinatorics.org/files/Surveys/ds5/ds5v3-2005/VennEJC.html',
			note: 'For the curious: why four circles cannot make a Venn diagram, and the symmetric diagrams with five, seven and more curves, which are worth the visit for their looks alone.',
			kind: 'web' as const,
			free: true
		},
		{
			title: 'There’s more to mathematics than rigour and proofs',
			author: 'Terence Tao',
			url: 'https://terrytao.wordpress.com/career-advice/theres-more-to-mathematics-than-rigour-and-proofs/',
			note: 'A short essay on why careful definitions like the ones in this chapter sharpen intuition rather than replace it.',
			kind: 'web' as const,
			free: true
		}
	];
</script>

<Epigraph author="David Hilbert" source="as reported by Otto Blumenthal (1935), translated from the German">One must always be able to say, instead of ‘points, straight lines, and planes’, ‘tables, chairs, and beer mugs’.</Epigraph>

<p class="lead">
	How would you convince someone over the phone that a doughnut has a hole and a ball does not? There is no picture to point at,
	so you have to put two things into words. What <em>is</em> a doughnut? You must say which points belong to it. And what does it
	mean to deform one shape into another? You must say where each point goes. For the first we use the word <em>set</em>, for the
	second the word <em>function</em>. Nearly every object in this book, be it a triangle, a doughnut, a family of loops or a group
	of symmetries, is a set with some extra structure, and nearly every comparison between two objects is a function. The words are
	easy. Using them with care is what will let us count the holes in shapes that nobody can draw.
</p>

<Ahead>
	<p>
		Take three things with you from this chapter. The first is the function that can be <strong>undone</strong>: it is our model
		for saying that two groups, or two shapes, are the same. The second is the habit of asking <strong>who lands here?</strong>
		That question reads a function backwards. In <Ref to="topology/spaces" /> it will say what it means to deform a shape without
		tearing it, and in <Ref to="cohomology/cohomology-groups" /> a whole theory will be built on it. The third is a pair of accidents that
		can befall a function, the <strong>collision</strong> and the <strong>miss</strong>. In <Ref to="foundations/groups" /> they
		grow up into the <em>kernel</em> and the <em>image</em>, the two halves of the formula for homology.
	</p>
</Ahead>

<h2 id="sets">Sets: collections of things</h2>

<p>
	A <em>set</em> is a collection of things, called its <em>elements</em> (or <em>members</em>). That sounds like the whole story,
	but the word “collection” hides two decisions:
</p>

<ul>
	<li>
		<strong>A set knows only who is in it.</strong> Order does not matter, and neither does repetition. The only question you
		can ask a set is “is this thing one of your elements?”, and the answer is always yes or no.
	</li>
	<li>
		<strong>Anything can be an element.</strong> Numbers, points, words, shapes, functions, even other sets. This is Hilbert’s
		point in the epigraph: mathematics does not care what its objects <em>are</em>, only how they are related. A set of beer mugs
		is as good a set as a set of numbers.
	</li>
</ul>

<Definition title="Set, element" id="def-set">
	<p>
		A <dfn>set</dfn> is a collection of objects, called its <dfn>elements</dfn>. We write \(x\in X\), read “\(x\) is an element
		of \(X\)” or simply “\(x\) in \(X\)”, when \(x\) is one of the elements of \(X\), and \(x\notin X\) when it is not. Two sets
		are <em>equal</em> when they have the same elements.
	</p>
</Definition>

<p>
	The simplest way to describe a small set is to list its elements between curly braces, separated by commas. This is called
	<em>roster notation</em>:
</p>
\[ X = \set{1, 2, 3}, \qquad 2 \in X, \qquad 7 \notin X. \]
<p>
	Because a set only records membership, \(\set{1,2,3}\), \(\set{3,1,2}\) and \(\set{1,1,2,3}\) are three names for the same
	set: the elements of each are \(1\), \(2\) and \(3\), and nothing else. Listing an element twice does not put it in twice.
</p>

<p>
	For large or infinite sets we use three dots to say “continue the obvious pattern”, as in \(\set{1,2,3,\dots,100}\) or the set of
	all integers \(\set{\dots,-2,-1,0,1,2,\dots}\). Use the dots only when the pattern really is obvious.
</p>

<Example title="Sets of strange things">
	<p>All of the following are perfectly good sets:</p>
	<ul>
		<li>\(\set{\text{red}, \text{green}, \text{blue}}\), a set with three elements;</li>
		<li>\(\set{\pi, 7, \text{Paris}}\), a set whose elements have nothing in common except that we put them together;</li>
		<li>
			\(\set{1, \set{1}}\), a set with <em>two</em> elements: the number \(1\), and the set whose only element is \(1\). A box
			containing an apple is not the same thing as an apple.
		</li>
	</ul>
</Example>

<h3>The empty set</h3>

<p>
	There is only one set with no elements at all: two such sets would have the same elements, namely none, so they would be
	equal. It is called the <dfn>empty set</dfn> and written \(\varnothing\) (or sometimes \(\set{}\)). It may look like a joke,
	but so did the number \(0\) once. We need it as the honest answer to questions such as “which whole numbers lie strictly
	between \(3\) and \(4\)?” Careful: \(\set{\varnothing}\) is <em>not</em> empty. It is a box with an empty box inside it, so
	it has one element.
</p>

<Question title="Check yourself: counting boxes">
	<p>
		How many elements does each set have: \(\varnothing\), \(\set{\varnothing}\), \(\set{\varnothing,\set\varnothing}\),
		\(\set{1,\set1,\set{1,\set1}}\)? Count only the outermost layer: each element is one item in the box, however much is packed
		inside it.
	</p>
	<p>(Answers: \(0\), \(1\), \(2\) and \(3\).)</p>
</Question>

<h3>The number systems</h3>

<Notation title="The number systems" id="number-systems">
	<p>Four sets of numbers have permanent names, written in “blackboard bold” letters:</p>
	<ul>
		<li>\(\N = \set{0,1,2,3,\dots}\), the <em>natural numbers</em> (\(\N\) for “natural”). Some books start at \(1\); in this book \(\N\) includes \(0\).</li>
		<li>\(\Z = \set{\dots,-2,-1,0,1,2,\dots}\), the <em>integers</em> (\(\Z\) for the German <em>Zahlen</em>, “numbers”).</li>
		<li>\(\Q\), the <em>rational numbers</em>: fractions \(\tfrac ab\) of integers with \(b\neq0\) (\(\Q\) for “quotient”).</li>
		<li>\(\R\), the <em>real numbers</em>: every number on the number line, \(\sqrt2\) and \(\pi\) among them (\(\R\) for “real”).</li>
	</ul>
	<p>
		Each sits inside the next: every natural number is an integer, every integer is a fraction (\(5 = \tfrac51\)), and every
		fraction is a real number.
	</p>
</Notation>

<h3 id="intervals">The number line and its intervals</h3>

<p>
	Take the <Ref to="prelude/toolkit" hash="signs">number line</Ref> out of the bag again: a straight line, one of its points marked \(0\), and another, a step to the right, marked \(1\). That settles the place of every real number: \(2\) is one step further on, \(\tfrac12\) is half-way between \(0\) and \(1\), \(-1\) is one step to the left of
	\(0\), and \(\sqrt2\) comes a little after \(1.4\). In return, every point of the line is the place of some real number. So we may think of a number as a point, and then a set of numbers is something we can look at. For the
	first time in this book, a set has a shape.
</p>

<p>
	The simplest shapes on the line are the pieces without gaps. Choose two numbers, say \(1\) and \(4\), and take <em>all</em> the real
	numbers between them: \(2\) and \(3\), of course, but also \(1.5\), \(\sqrt2\), \(\pi\) and infinitely many more. Such a piece is
	called an <em>interval</em>, and only one thing about it is still open: do the two ends themselves belong to it?
</p>

<p>
	We know this question from everyday life. You are fifteen from the day you turn fifteen until just before the day you turn sixteen.
	The fifteenth birthday is in, the sixteenth is out. In mathematics the shape of the bracket says which is which: a
	<em>square</em> bracket keeps its end, a <em>round</em> one leaves it out. In years, being fifteen is \([15,16)\).
</p>

<Definition title="Interval" id="def-interval">
	<p>Let \(a\) and \(b\) be real numbers with \(a \lt b\). The <dfn>intervals</dfn> with ends \(a\) and \(b\) are</p>
	<ul>
		<li>the <dfn>closed interval</dfn> \([a,b]\), all \(x\) with \(a\le x\le b\): both ends belong to it;</li>
		<li>the <dfn>open interval</dfn> \((a,b)\), all \(x\) with \(a\lt x\lt b\): neither end belongs to it;</li>
		<li>
			the <dfn>half-open intervals</dfn> \([a,b)\), all \(x\) with \(a\le x\lt b\), and \((a,b]\), all \(x\) with \(a\lt x\le b\):
			one end belongs, the other does not.
		</li>
	</ul>
	<p>
		An interval may also go on for ever: \([a,\infty)\) is the set of all \(x\ge a\), and \((-\infty,b)\) is the set of all
		\(x\lt b\). The sign \(\infty\), “infinity”, is not a number. There is nothing there to keep, so its bracket is always round.
	</p>
	<p>
		The interval \([0,1]\) is the <dfn>unit interval</dfn>. We need it so often that it has a letter of its own: \(I = [0,1]\), with
		\(I\) for “interval”.
	</p>
</Definition>

<Figure title="Intervals on the number line" hint="Drag an end · tap it to let it in or out · drag x" num="1.1.1">
	<IntervalLine />
	{#snippet caption()}
		The notation hangs above the piece of the line it stands for, each bracket over its own end. A square bracket goes with a full
		dot: the end is in. A round bracket goes with a hollow dot: the end is out. Put \(x\) exactly on an end and change the bracket.
	{/snippet}
</Figure>

<p>
	The closed and the open interval differ by two points, which no eye could ever see. Does it matter? Ask each of them for its largest
	number. In \([0,1]\) it is \(1\). In \((0,1)\) we might try \(0.9\), but \(0.99\) is larger. So \(0.99\)? No, \(0.999\) is larger
	still. Whichever number of the interval you name, the number half-way between yours and \(1\) is larger, and it is still in the
	interval. So the open interval has <em>no largest number at all</em>. It stops at \(1\) without ever reaching \(1\).
</p>

<Figure title="Is there a last number before 1?" hint="Press play or drag the bar to come closer · close the interval" num="1.1.2">
	<LastNumber />
	{#snippet caption()}
		We come closer and closer to the right end of the interval. Every time we are ten times closer, the picture is the same as before: one
		more \(9\) has come out of the crowd, and there is still room between it and \(1\).
	{/snippet}
</Figure>

<p>
	(What if the nines never stop? Then \(0.999\dots\) is not a number just before \(1\). It <em>is</em> \(1\), written in another way. Between two different points of the line there is always room for a third, half-way between them. Between \(0.999\dots\) and \(1\) there is no room at all, so they are one point. Or take \(\frac13 = 0.333\dots\) three times.) Remember these two pictures, because both will come back. In <Ref to="foundations/equivalence" /> we bend \([0,1]\) round and glue
	its two ends together to make a circle, and for that the ends have to be there. In <Ref to="topology/spaces" /> the open interval
	shows what an <em>open set</em> is: a set in which every point has a little room on all sides. All of topology is built on that.
</p>

<h3>Set-builder notation</h3>

<p>
	Most sets are described not by listing their elements but by a property the elements share. The notation for this is called
	<em>set-builder notation</em>:
</p>
\[ \setb{x \in X}{P(x)} \]
<p>
	read “the set of all \(x\) in \(X\) such that \(P(x)\)”. The vertical bar means “such that”; some books use a colon instead,
	writing \(\{x\in X : P(x)\}\). Here \(X\) is a set we already know, and \(P(x)\) is a statement about \(x\) that is either true
	or false. Think of \(P(x)\) as a question put to every \(x\) in \(X\) in turn: those that answer “yes” make up the new set, and nobody
	else gets in.
</p>

<Example title="Reading set-builder notation">
	<ul>
		<li>
			\(\setb{n\in\Z}{n = 2k \text{ for some } k\in\Z}\) is “the set of integers that are twice an integer”, in other words the
			even numbers \(\set{\dots,-4,-2,0,2,4,\dots}\).
		</li>
		<li>\(\setb{x\in\R}{1\le x\lt 4}\) is the half-open interval \([1,4)\) of Figure 1.1.1.</li>
		<li>\(\setb{x\in\R}{x^2<4}\) is the set of real numbers whose square is less than \(4\): the open interval \((-2,2)\).</li>
		<li>\(\setb{x\in\R}{x^2 = -1} = \varnothing\): no real number qualifies.</li>
		<li>
			\(S^1 = \setb{(x,y)\in\R^2}{x^2+y^2=1}\) is the unit circle: all points of the plane at distance \(1\) from the origin.
			(\(\R^2\) is the plane, the set of all pairs \((x,y)\) of real numbers. By <Ref to="prelude/distance" hash="distance">Pythagoras’s theorem</Ref> the distance from \((0,0)\) to \((x,y)\) is \(1\) when \(x^2+y^2=1\), and only then. So the equation is a test: \((0.6, 0.8)\) passes it, since \(0.36+0.64=1\), and \((0.6, 0.6)\) does not.) Read \(S^1\) as “S-one”. The \(S\) is for “sphere”: to a mathematician a circle is a sphere too, the one-dimensional one. The raised \(1\) is a label and not a power, and it gives that dimension. One line of symbols holds a whole circle, and you can
			dictate it over the phone.
		</li>
		<li>
			\(\setb{n^2}{n\in\N} = \set{0,1,4,9,\dots}\). Here a formula stands to the left of the bar: “all the numbers \(n^2\), one for
			each \(n\) in \(\N\)”.
		</li>
	</ul>
</Example>

<Remark title="Why start from a set we already know?">
	<p>
		“A set is a collection” is a picture, not a full definition, and it can be pushed too far. In 1901 Bertrand Russell thought
		of the set of all sets that are not elements of themselves. Is it an element of itself? If it is, then it is one of those that
		are not. If it is not, then it qualifies, and so it is. Either answer refutes itself, so there is no such set: words can
		describe a collection that cannot exist.
	</p>
	<p>
		The way out is to build with care. Modern set theory has a short list of safe ways to make new sets from old ones, and every
		set in this book is made in those ways. Selecting from a set \(X\) that we already have, as set-builder notation does, is one
		of them; the unions, products and power sets of this chapter are others.
	</p>
</Remark>

<h3 id="subsets">Subsets</h3>

<p>
	Shapes sit inside shapes. The rim of a disk is a circle inside the disk; the equator is a circle inside the sphere. The question
	that homology asks is about such a pair: here is a loop inside a shape; is it the rim of some piece of that shape? So the first
	relationship we need between two sets is “inside”.
</p>

<Definition title="Subset" id="def-subset">
	<p>
		\(A\) is a <dfn>subset</dfn> of \(B\), written \(A\subseteq B\) and read “\(A\) is contained in \(B\)”, if every element of
		\(A\) is also an element of \(B\). If moreover \(A\neq B\), we say \(A\) is a <em>proper</em> subset and may write
		\(A\subsetneq B\).
	</p>
</Definition>

<ul>
	<li>\(\set{1,3}\subseteq\set{1,2,3}\), and \(\N\subseteq\Z\subseteq\Q\subseteq\R\).</li>
	<li>Every set is a subset of itself: \(A\subseteq A\).</li>
	<li>
		The empty set is a subset of every set: \(\varnothing\subseteq A\). Why? The definition demands that every element of
		\(\varnothing\) is in \(A\). Since \(\varnothing\) has no elements, there is nothing to check and nothing that could go
		wrong. The statement is true, a <Term t="vacuous-truth">vacuous truth</Term> like the unbroken promises of <Ref
			to="prelude/logic" hash="if-then"
		/>.
	</li>
</ul>

<Warning title="∈ is not ⊆">
	<p>
		\(\in\) relates an <em>element</em> to a set; \(\subseteq\) relates a <em>set</em> to a set. So \(1\in\set{1,2}\) and
		\(\set1\subseteq\set{1,2}\), but \(1\subseteq\set{1,2}\) is meaningless and \(\set1\in\set{1,2}\) is false. A second warning:
		some authors write \(A\subset B\) for “subset” and others for “proper subset”. In this book we avoid the ambiguity by always
		writing \(\subseteq\) or \(\subsetneq\).
	</p>
</Warning>

<p>
	Two sets are equal when they have the same elements, so \(A = B\) says two things at once: \(A\subseteq B\) <em>and</em>
	\(B\subseteq A\). This gives the standard way to prove that two sets are equal, the <Term t="double-inclusion"
		>double inclusion</Term
	> proof: show that every element of the first is in the second, then that every element of the second is in the first. You have
	watched it work once, when the sums of two consecutive integers turned out to be the odd numbers. A page from now it gets its
	next job.
</p>

<h2 id="operations">Union, intersection, difference, complement</h2>

<p>
	A complicated shape is easier to study in pieces. Cut a circle into two arcs that overlap a little at both ends. Every point of
	the circle lies in the first arc <em>or</em> in the second. The points that lie in the first arc <em>and</em> in the second
	form the overlap, and the overlap is not one piece but two: a short arc at each end. In <Ref
		to="homology/exact-sequences"
		hash="mayer-vietoris"
	/> we will compute the holes of a shape from information of this kind, the pieces and how they overlap.
</p>

<p>
	Cutting and combining are done with four operations on sets. In each definition, read the set-builder notation aloud; the
	symbols are shorthand for ordinary words.
</p>

<Definition title="Union, intersection, difference, complement" id="def-set-operations">
	<p>For sets \(A\) and \(B\):</p>
	<ul>
		<li>the <dfn>union</dfn> \(A\cup B = \setb{x}{x\in A \text{ or } x\in B}\) (“\(A\) union \(B\)”) collects everything in either set;</li>
		<li>the <dfn>intersection</dfn> \(A\cap B = \setb{x}{x\in A\text{ and }x\in B}\) (“\(A\) intersect \(B\)”) keeps what they share;</li>
		<li>the <dfn>difference</dfn> \(A\setminus B = \setb{x\in A}{x\notin B}\) (“\(A\) minus \(B\)”) removes from \(A\) whatever is in \(B\);</li>
		<li>
			if all the sets we are discussing live inside one big set \(U\) (a <em>universe</em>), the <dfn>complement</dfn> of \(A\) is
			\(A^c = U\setminus A\), everything in the universe that is not in \(A\).
		</li>
	</ul>
	<p>Two sets with no common element, \(A\cap B = \varnothing\), are called <em>disjoint</em>.</p>
</Definition>

<p>
	The “or” in the definition of union is <em>inclusive</em>: an element that is in both \(A\) and \(B\) is certainly in \(A\cup
	B\). This is what “or” always means in mathematics (see <Ref to="prelude/logic" hash="and-or-not" />). To see the four operations, draw a
	<em>Venn diagram</em>: the universe is a rectangle, each set is a disk in it, and each operation shades a region.
</p>

<Figure title="A Venn diagram laboratory" hint="Choose an operation · tap a number · switch on a third set" num="1.1.3">
	<VennLab />
	{#snippet caption()}
		The universe is \(U = \set{1,\dots,12}\), with \(A\) the even numbers and \(B\) the multiples of \(3\). Each button shades a
		set and lists its elements; tap a number to see why it is in or out. Compare \((A\cup B)^c\) with \(A^c\cap B^c\): they
		shade the same region. With three sets, the middle region \(A\cap B\cap C\) is drawn although no number lives there. A
		picture of a set is not the set.
	{/snippet}
</Figure>

<p>
	Play with the figure for a while and you will discover <em>laws</em>, equations between sets that hold whatever the sets are.
	The two most useful are named after Augustus De Morgan:
</p>
\[ (A\cup B)^c = A^c\cap B^c, \qquad (A\cap B)^c = A^c\cup B^c. \]
<p>
	In words: to be in neither set is to be outside the first and outside the second; not to be in both is to be outside at least
	one of them. You met the same two laws in <Ref to="prelude/logic" hash="and-or-not" />, as the rules for negating “or” and “and”, and
	they had to come back here, because \(x\in A\cup B\) <em>is</em> the statement “\(x\in A\) or \(x\in B\)”. Every law about
	the words “and”, “or” and “not” is also a law about sets.
</p>

<Proof title="of the first De Morgan law, by double inclusion">
	<p>
		(\(\subseteq\)) Let \(x\in(A\cup B)^c\). Then \(x\) is not in \(A\cup B\), so it is not true that “\(x\in A\) or \(x\in B\)”.
		Hence \(x\notin A\) and \(x\notin B\), that is, \(x\in A^c\) and \(x\in B^c\), so \(x\in A^c\cap B^c\).
	</p>
	<p>
		(\(\supseteq\)) Let \(x\in A^c\cap B^c\). Then \(x\notin A\) and \(x\notin B\), so \(x\) is in neither set, so \(x\notin
		A\cup B\), that is, \(x\in(A\cup B)^c\).
	</p>
</Proof>

<p>
	Switch on the third set and you can find another law, the <em>distributive law</em>
	\(A\cap(B\cup C) = (A\cap B)\cup(A\cap C)\). It has the same shape as the rule \(a(b+c) = ab+ac\) for numbers. In this
	comparison the empty set plays the part of \(0\): \(A\cup\varnothing = A\) and \(A\cap\varnothing = \varnothing\), just as
	\(a+0 = a\) and \(a\cdot 0 = 0\).
</p>

<Warning title="Pictures illustrate; they do not prove">
	<p>
		Venn diagrams are wonderful for two or three sets and awkward beyond that. Four sets need 16 regions, one for each way of being
		in or out of all four, and four circles in the plane can make at most 14; a correct diagram needs other shapes (four ellipses
		will do). Besides, a diagram draws every region, even an empty one, and its smooth round blobs say nothing about how many
		elements a set has or how wildly they are scattered. Use the pictures to <em>guess</em>; use the definitions, as in the proof
		above, to <em>know</em>.
	</p>
</Warning>

<p>
	Unions and intersections also make sense for more than two sets, even for infinitely many. If \(A_1, A_2, A_3,\dots\) are sets,
	then \(\bigcup_n A_n\), “the union of all the \(A_n\)”, is the set of things lying in <em>at least one</em> \(A_n\), and
	\(\bigcap_n A_n\), “the intersection of all the \(A_n\)”, is the set of things lying in <em>every</em> \(A_n\). For example,
	the intervals \([\tfrac1n, 1]\) grow as \(n\) grows, and their union is \(\bigcup_{n\ge2} [\tfrac1n,1] = (0,1]\). Every number
	between \(0\) and \(1\), however small, gets included sooner or later; \(0\) itself never does. Each of these intervals has two
	square brackets, and yet the union has a round one. Infinite unions return in <Ref
		to="topology/spaces"
	/>, where they are part of the definition of a space.
</p>

<h2 id="products">Ordered pairs and the Cartesian product</h2>

<p>
	A set does not remember order. Often, though, order matters: go two streets east and five north, and you are not where five east
	and two north would have taken you. The point \((2,5)\) of the plane is not the point \((5,2)\). So we introduce a new kind of
	object.
</p>

<Definition title="Ordered pair, Cartesian product" id="def-product">
	<p>
		An <dfn>ordered pair</dfn> \((a,b)\) consists of a first entry \(a\) and a second entry \(b\); two ordered pairs are equal,
		\((a,b) = (c,d)\), if and only if \(a = c\) and \(b = d\). The <dfn>Cartesian product</dfn> of sets \(A\) and \(B\) is the set
		of all ordered pairs with first entry in \(A\) and second entry in \(B\):
	</p>
	\[ A\times B = \setb{(a,b)}{a\in A,\ b\in B}, \]
	<p>read “\(A\) cross \(B\)”.</p>
</Definition>

<p>
	(Unluckily, \((2,5)\) is also how we write an open interval. The clash is old, and the context tells you which of the two is
	meant.)
</p>

<p>
	The best picture of a product is a grid. Put the elements of \(A\) along a horizontal axis and the elements of \(B\) along a
	vertical axis; then each dot of the grid is one ordered pair. In particular, if \(A\) has \(m\) elements and \(B\) has \(n\),
	the grid has \(m\) columns and \(n\) rows, so
</p>
\[ \abs{A\times B} = \abs{A}\cdot\abs{B}, \]
<p>where \(\abs{X}\) (read “the size of \(X\)”) denotes the number of elements of a finite set.</p>

<Question title="Check yourself: a product with nothing">
	<p>
		What is \(A\times\varnothing\)?
	</p>
	<p>
		To make a pair you need a second entry from \(\varnothing\), and there is none to be had. So no pairs can be made, and
		\(A\times\varnothing = \varnothing\). The formula agrees: \(\abs A\cdot 0 = 0\).
	</p>
</Question>

<Figure title="A × B is a grid" hint="Tap a dot · change the sizes · swap the order" num="1.1.4">
	<ProductGrid />
	{#snippet caption()}
		Every dot is an ordered pair. The dashed lines lead from a dot to its two entries, also called its coordinates. Reading off the
		first coordinate, or the second, gives the two <em>projections</em> \(A\times B\to A\) and \(A\times B\to B\). The pairs in the gold row share
		their second coordinate, those in the teal column their first. Swapping to \(B\times A\) turns the grid over its diagonal:
		\((3,b)\) and \((b,3)\) are different pairs in different sets.
	{/snippet}
</Figure>

<p>
	The most famous product is the plane, \(\R^2 = \R\times\R\), the set of all pairs \((x,y)\) of real numbers. Likewise \(\R^3\)
	is the set of ordered triples \((x,y,z)\), and \(\R^n\) the set of \(n\)-tuples, the ordered lists of \(n\) real numbers. The unit square is the product of two unit intervals,
	\(I\times I = [0,1]\times[0,1]\).
</p>

<History title="Descartes’ grid" people="descartes">
	<p>
		René Descartes lent the product his name. His <em>La Géométrie</em>, published in 1637 as an appendix to the <em>Discourse on
		Method</em>, showed how to describe curves by equations, and so turned geometry into algebra. Every graph you have ever drawn
		lives in the grid that grew from it, \(\R\times\R\). Descartes did his thinking in bed: all his life he worked there in the
		mornings and rose at eleven. In 1649 Queen Christina of Sweden persuaded him to come to Stockholm, where she wanted her
		lessons at five in the morning. They had hardly begun, in the depth of the northern winter, when he fell ill; in February 1650
		he died, of pneumonia by most accounts.
	</p>
</History>

<p>
	Shapes can be multiplied too. A point of the circle \(S^1\) is described by an angle, so a point of \(S^1\times S^1\) is
	described by a <em>pair</em> of angles \((\theta,\varphi)\), two Greek letters read “theta” and “phi”. What shape has points that
	are pairs of angles? One that you know: the torus, the skin of the doughnut in the Prelude. To say where you are on it you need
	two numbers, how far round the tube and how far round the hole. Walk once round the tube, and the first angle makes a full turn;
	walk once round the hole, and the second does.
</p>

<Figure title="The torus is a product of two circles" hint="Turn the dials · drag the point in the square · rotate the torus" num="1.1.5">
	<TorusProduct />
	{#snippet caption()}
		Each point of the torus is an ordered pair: an angle \(\theta\) on the first circle and an angle \(\varphi\) on the second.
		Fix \(\varphi\) and let \(\theta\) vary, and the point runs along the gold circle, a “row” of the product, like a row of the
		grid above; fix \(\theta\) and it runs along the teal “column”. The square is that grid, with \(\theta\) running across and
		\(\varphi\) upwards. Since \(360^\circ\) is \(0^\circ\) again, opposite edges of the square stand for the same points of the
		torus; the next chapter turns “stand for the same points” into mathematics. The torus is written \(T^2\), read “T-two”,
		and \(T^2 = S^1\times S^1\).
	{/snippet}
</Figure>

<h2 id="functions">Functions: rules with a domain and a codomain</h2>

<p>
	Sets on their own are bags of elements. Things begin to happen when we <em>compare</em> them, and the tool for comparing is the
	function. In <Ref to="prelude/addresses" hash="graphs">the bag</Ref> functions were formulas like \(f(x) = x^2\). That is one way to describe a function, but the idea is
	both simpler and more general.
</p>

<Definition title="Function" id="def-function">
	<p>
		A <dfn>function</dfn> (or <dfn>map</dfn>) \(f\) from a set \(X\) to a set \(Y\) is a rule that assigns to <em>each</em>
		element \(x\in X\) <em>exactly one</em> element \(f(x)\in Y\). We write \(f\colon X\to Y\), read “\(f\) from \(X\) to \(Y\)”.
		The set \(X\) is the <dfn>domain</dfn> of \(f\) and \(Y\) is its <dfn>codomain</dfn>. The element \(f(x)\) is the
		<em>value</em> of \(f\) at \(x\).
	</p>
</Definition>

<p>
	The definition makes two demands. <strong>Every</strong> element of the domain is assigned something: no input is left out. And
	it is assigned <strong>only one</strong> thing: no input gets two outputs. Of the codomain nothing at all is demanded. Some
	elements of \(Y\) may be hit many times, others never.
</p>

<Notation title="Two kinds of arrow">
	<p>
		To specify a function we often write \(x\mapsto x^2\), read “\(x\) maps to \(x\) squared”. The barred arrow \(\mapsto\) goes
		between <em>elements</em> and says where one element goes; the plain arrow \(\to\) goes between <em>sets</em> and says where
		the whole function goes from and to. A complete description reads: \(f\colon\R\to\R\), \(x\mapsto x^2\).
	</p>
</Notation>

<p>The best way to see the two demands is an <em>arrow diagram</em>: dots for the elements, an arrow from each \(x\) to \(f(x)\).</p>

<Figure title="Six arrow diagrams" num="1.1.6">
	<MapGallery />
	{#snippet caption()}
		The first two diagrams are not functions: one element of \(X\) (rose) has no arrow, or two. The other four are functions, sorted
		by two questions. Do two arrows ever land on the same point (amber)? And is some point of \(Y\) never hit (dashed violet)?
	{/snippet}
</Figure>

<Example title="A gallery of functions">
	<ul>
		<li>\(f\colon\R\to\R\), \(f(x) = x^2\). Every real number has one square and no more.</li>
		<li>
			<em>Birthday</em>: from the set of all people to the set of 366 possible days of the year. No formula, but a perfectly good
			function: each person has exactly one birthday.
		</li>
		<li>A <em>constant</em> function \(c\colon X\to Y\), \(c(x) = y_0\) for every \(x\): everything goes to the same place.</li>
		<li>
			The <dfn>identity</dfn> function \(\id_X\colon X\to X\), \(\id_X(x) = x\): every element stays where it is. It sounds
			pointless, but so does multiplying by \(1\), and arithmetic could not do without \(1\).
		</li>
		<li>
			If \(A\subseteq X\), the <em>inclusion</em> \(i\colon A\to X\), \(i(a) = a\) (some books write \(\iota\), the Greek letter iota),
			regards each element of \(A\) as an element of the bigger set \(X\).
		</li>
		<li>
			The <dfn>restriction</dfn> of a function \(f\colon X\to Y\) to a subset \(A\subseteq X\), written \(f|_A\colon A\to Y\), follows
			the same rule on fewer inputs: keep only the arrows that start in \(A\).
		</li>
		<li>
			The <em>projections</em> of a product, \(p_1\colon A\times B\to A\), \((a,b)\mapsto a\), and \(p_2\colon A\times B\to B\),
			\((a,b)\mapsto b\), read off one coordinate. (For a function of a pair one writes \(p_1(a,b)\) and not \(p_1((a,b))\).)
		</li>
	</ul>
</Example>

<Example title="A non-example, and how to repair it">
	<p>
		Is “the square root” a function \(\R\to\R\)? No, for two reasons. The input \(-4\) has no square root at all (an input with no arrow, since <Ref to="prelude/remainders" hash="squares-are-not-negative">no square is negative</Ref>), and the input \(4\) has two, \(2\) and \(-2\) (an input with two arrows). Both defects can be repaired by changing
		the domain and making a choice: \(\sqrt{\phantom{x}}\colon[0,\infty)\to\R\), sending \(x\) to its <em>non-negative</em> square
		root, is a function.
	</p>
</Example>

<KeyIdea>
	<p>
		A function is not a formula. It is three pieces of data: a domain, a codomain, and an assignment of one output to
		each input. The same formula with a different domain or codomain is a different function, and it can behave quite differently,
		as we are about to see.
	</p>
</KeyIdea>

<Remark title="What a function “really” is">
	<p>
		In the foundations of mathematics, a function \(f\colon X\to Y\) is defined to be the two sets \(X\) and \(Y\) together with its
		<em>graph</em>, the subset \(\setb{(x,f(x))}{x\in X}\) of \(X\times Y\). The two demands become: for each \(x\in X\) there is exactly one pair in the
		graph with first entry \(x\). This makes “function” a kind of set, so that nothing beyond sets is needed. In practice, think of
		arrows.
	</p>
</Remark>

<h2 id="kinds">Injective, surjective, bijective</h2>

<p>
	Two questions can be asked of any function. They are the two that sorted the four functions in Figure 1.1.6: <em>do different inputs ever
	collide?</em> and <em>is anything in the codomain missed?</em>
</p>

<Definition title="Injective, surjective, bijective" id="def-injective">
	<p>Let \(f\colon X\to Y\).</p>
	<ul>
		<li>
			\(f\) is <dfn>injective</dfn> (or <em>one-to-one</em>) if different inputs always give different outputs: for all
			\(x,x'\in X\), if \(f(x) = f(x')\) then \(x = x'\). <em>No collisions.</em> (Here \(x'\), read “x prime”, is
			just a name for a second element. It looks like \(x\) to remind you that both come from the same set.)
		</li>
		<li>
			\(f\) is <dfn>surjective</dfn> (or <em>onto</em>) if every element of the codomain is hit: for every \(y\in Y\) there is some
			\(x\in X\) with \(f(x) = y\). <em>No misses.</em>
		</li>
		<li>
			\(f\) is <dfn>bijective</dfn> if it is both injective and surjective. <em>A perfect matching</em>: every element of \(Y\) is
			hit by exactly one element of \(X\).
		</li>
	</ul>
</Definition>

<p>
	Read the definition of injective in its other form, the <Term t="contrapositive">contrapositive</Term>: if \(x\neq x'\) then
	\(f(x)\neq f(x')\). That is the “no collisions” picture. In “surjective”, watch the order of the quantifiers: <em>for every</em>
	\(y\) <em>there is</em> an \(x\), and each \(y\) may have an \(x\) of its own. The other order would ask for one single
	\(x\) that is sent to every \(y\) at once (see <Ref to="prelude/logic" hash="quantifiers" />).
</p>

<p>
	A function that is injective is also called an <em>injection</em>, and likewise there are <em>surjections</em> and
	<em>bijections</em>. Injections are sometimes drawn with a hooked arrow, \(X\hookrightarrow Y\), and surjections with a
	double-headed one, \(X\twoheadrightarrow Y\).
</p>

<Figure title="The arrow-diagram lab" hint="Drag from a dot in X to a dot in Y, or tap one and then the other" num="1.1.7" id="fig-arrow-lab">
	<ArrowLab />
	{#snippet caption()}
		Draw any arrows you like between \(X\) and \(Y\). The badges decide whether you have drawn a function and, if so, whether it is
		injective, surjective or bijective, naming a witness whenever the answer is no. Can you make a bijection when \(X\) and \(Y\)
		have different sizes? (Try, then read the pigeonhole principle below.) The other two modes explore images and preimages.
	{/snippet}
</Figure>

<Example title="One formula, four functions">
	<p>The formula \(x\mapsto x^2\) gives four different functions, depending on the domain and codomain:</p>
	<div class="table-wrap">
		<table>
			<thead><tr><th>Function</th><th>Injective?</th><th>Surjective?</th></tr></thead>
			<tbody>
				<tr><td>\(\R\to\R\)</td><td>no: \((-2)^2 = 2^2\)</td><td>no: \(-1\) is missed</td></tr>
				<tr><td>\([0,\infty)\to\R\)</td><td>yes</td><td>no: \(-1\) is missed</td></tr>
				<tr><td>\(\R\to[0,\infty)\)</td><td>no: \((-2)^2 = 2^2\)</td><td>yes</td></tr>
				<tr><td>\([0,\infty)\to[0,\infty)\)</td><td>yes</td><td>yes: a bijection</td></tr>
			</tbody>
		</table>
	</div>
	<p>
		A smaller domain can cure collisions, and a smaller codomain can cure misses. Being injective or surjective is a property of
		the whole package, not of the formula.
	</p>
</Example>

<Question title="Check yourself: birthdays">
	<p>
		Is the birthday function, from all people alive today to the 366 possible days of the year, injective? Is it surjective? Think,
		then read on.
	</p>
	<p>
		It is far from injective: millions of people share each birthday. It is surjective: every day of the year, even 29 February,
		is somebody’s birthday.
	</p>
</Question>

<h3>The pigeonhole principle</h3>

<p>
	For finite sets, injectivity has a famous consequence. If you put 10 pigeons into 9 holes, some hole receives at least two
	pigeons. In our language:
</p>

<Proposition title="Pigeonhole principle" id="prop-pigeonhole">
	<p>If \(X\) and \(Y\) are finite and \(\abs{X}>\abs{Y}\), then no function \(X\to Y\) is injective.</p>
</Proposition>

<p>
	An injective function would give every element of \(X\) an element of \(Y\) of its own, and there are not enough of those to go
	round. For example, among any 367 people two share a birthday, because there are only 366 possible days.
</p>

<p>
	Turn the principle around and it says that an injection \(X\to Y\) between finite sets forces \(\abs{X}\le\abs{Y}\). A
	surjection forces \(\abs{X}\ge\abs{Y}\), since every element of \(Y\) needs an input of its own. A bijection does both, so
	\(\abs{X}=\abs{Y}\). This last fact is the real meaning of counting, as we will see at the end of the chapter.
</p>

<h2 id="images-preimages">Images and preimages</h2>

<p>
	A function sends elements to elements. It can also be used to send <em>sets</em> to sets, and in two directions. Take the
	birthday function. Forwards: start with a set of people, say your family, and collect the days on which they were born.
	Backwards: start with a day, say 1 January, and ask who was born on it. The answer is a set again, a very large set of people.
	Going forwards feels more natural. Going backwards will turn out to be more useful.
</p>

<Definition title="Image and preimage" id="def-preimage">
	<p>Let \(f\colon X\to Y\), let \(A\subseteq X\) and \(B\subseteq Y\).</p>
	<ul>
		<li>
			The <dfn>image</dfn> of \(A\) is \(f(A) = \setb{f(a)}{a\in A}\subseteq Y\): <em>where the elements of \(A\) land</em>. The
			image of the whole domain, \(f(X)\), is called the image (or range) of \(f\).
		</li>
		<li>
			The <dfn>preimage</dfn> of \(B\) is \(f^{-1}(B) = \setb{x\in X}{f(x)\in B}\subseteq X\): <em>everyone who lands in
			\(B\)</em>. (Read \(f^{-1}(B)\) as “the preimage of \(B\) under \(f\)”.)
		</li>
	</ul>
</Definition>

<p>
	Images go forwards, from subsets of \(X\) to subsets of \(Y\). Preimages go backwards, from subsets of \(Y\) to subsets of
	\(X\). The people born on 1 January are the preimage of \(\set{\text{1 January}}\).
</p>

<p>
	The notation \(f^{-1}\) suggests an inverse function, but no inverse is needed: \(f^{-1}(B)\) makes sense for every function
	\(f\) and every \(B\subseteq Y\). To compute it, you never undo \(f\); you go through the elements of \(X\) one at a time and ask
	each one, “do you land in \(B\)?”
</p>

<Example title="Images and preimages under squaring">
	<p>For \(f\colon\R\to\R\), \(f(x) = x^2\):</p>
	<ul>
		<li>\(f([-1,2]) = [0,4]\): the squares of numbers between \(-1\) and \(2\) fill out everything from \(0\) to \(4\).</li>
		<li>\(f^{-1}([1,4]) = [-2,-1]\cup[1,2]\): a number has its square between \(1\) and \(4\) when the number itself lies between \(1\) and \(2\), or between \(-2\) and \(-1\).</li>
		<li>\(f^{-1}(\set4) = \set{-2,2}\), and \(f^{-1}([-3,-1]) = \varnothing\): no square is negative.</li>
	</ul>
</Example>

<Figure title="Image and preimage on a graph" hint="Drag the interval or its ends · switch modes" num="1.1.8">
	<PreimageGraph />
	{#snippet caption()}
		The preimage of an interval \(B\) on the vertical axis: draw the band, see where it cuts the curve, and drop down to the
		horizontal axis. As you move \(B\) down, the answer changes from two pieces to one piece to nothing. In image mode, an
		interval \(A\) on the horizontal axis is carried up to the curve and across to \(f(A)\).
	{/snippet}
</Figure>

<p>
	The arrow-diagram lab (Figure 1.1.7) has image and preimage modes too: switch to them and try a function that is not injective.
	The preimage of a single point, \(f^{-1}(\set{y})\), is the set of all solutions of the equation \(f(x) = y\). This gives a
	neat way to restate the last section: \(f\) is surjective when every \(f^{-1}(\set y)\) is non-empty, and injective when every
	\(f^{-1}(\set y)\) has at most one element.
</p>

<p>
	Now look at all these preimages of single points together. <strong>Every function sorts its domain into piles</strong>, one pile
	for each value that it takes: everything that is sent to \(y\) goes into the pile of \(y\). The birthday function sorts people
	by birthday, into 366 piles. Squaring sorts the real numbers into the pairs \(\set{-x,x}\), with \(0\) in a pile of its own.
	Nobody is left over, because a function gives every input a value, and nobody lies in two piles, because it gives only one.
	Remember this picture. A pile is the preimage of a point, and the next chapter is built entirely out of piles.
</p>

<h3>Preimages are better behaved than images</h3>

<p>Preimages respect every set operation:</p>
\[ f^{-1}(B\cup C) = f^{-1}(B)\cup f^{-1}(C),\qquad f^{-1}(B\cap C) = f^{-1}(B)\cap f^{-1}(C),\qquad f^{-1}(B^c) = f^{-1}(B)^c. \]
<p>
	Each one is a one-line check, because whether \(x\) belongs to a preimage is decided by one question about one element,
	\(f(x)\). For instance, \(x\in f^{-1}(B\cap C)\) means \(f(x)\in B\cap C\), which means \(f(x)\in B\) and \(f(x)\in C\),
	which means \(x\in f^{-1}(B)\) and \(x\in f^{-1}(C)\). (In the last formula, \(B^c\) is the complement of \(B\) in \(Y\), and
	\(f^{-1}(B)^c\) the complement of \(f^{-1}(B)\) in \(X\).)
</p>

<p>
	Images respect unions, \(f(A\cup A') = f(A)\cup f(A')\), but <em>not</em> intersections. Take \(f(x) = x^2\), \(A = \set{-1}\)
	and \(A' = \set{1}\). Then \(A\cap A' = \varnothing\), so \(f(A\cap A') = \varnothing\); but \(f(A) = f(A') = \set1\), so
	\(f(A)\cap f(A') = \set1\). The collision \(f(-1) = f(1)\) is to blame. Two different inputs have become one output, and nothing
	in the image remembers that they came from disjoint sets.
</p>

<Question title="Check yourself: there and back again">
	<p>
		Push a set forwards and then pull it back. Do you get the same set, that is, is \(f^{-1}(f(A)) = A\)? Try \(f(x) = x^2\) and
		\(A = \set{1}\).
	</p>
	<p>
		Here \(f(A) = \set1\), and \(f^{-1}(\set1) = \set{-1,1}\), which is bigger than \(A\). Pulling back also collects everyone who
		collided with a member of \(A\). So in general \(A\subseteq f^{-1}(f(A))\), and the two sides are equal for every \(A\)
		if and only if \(f\) is injective.
	</p>
</Question>

<Intuition title="Why topology prefers preimages">
	<p>
		In <Ref to="topology/spaces" /> we will call a function between shapes <em>continuous</em> when the preimage of every “open”
		set is open, and there it will pay that preimages, unlike images, behave so well. Cohomology works backwards too. Remember the
		temperatures of <Ref to="prelude/proofs" hash="push-pull" />: if \(g\colon Y\to\R\) gives the temperature at every point of \(Y\), then
		every point \(x\) of \(X\) gets a temperature as well, namely \(g(f(x))\). The map \(f\) goes from \(X\) to \(Y\); the
		measurement comes back from \(Y\) to \(X\).
	</p>
	<p>
		The slogan is: <em>points push forward; questions pull back.</em> This backward pull is one of the four ideas announced in the
		Prelude, the <em>reversed arrows</em>, and a preimage is the simplest place to see it.
	</p>
</Intuition>

<h2 id="composition">Composition and inverses</h2>

<p>
	If \(f\) takes you from \(X\) to \(Y\), and \(g\) takes you from \(Y\) onward to \(Z\), you can do one after the other.
</p>

<Definition title="Composition" id="def-composition">
	<p>
		Given \(f\colon X\to Y\) and \(g\colon Y\to Z\), their <dfn>composite</dfn> is the function \(g\circ f\colon X\to Z\)
		defined by
	</p>
	\[ (g\circ f)(x) = g\big(f(x)\big). \]
	<p>Read \(g\circ f\) as “\(g\) after \(f\)” (or “\(g\) composed with \(f\)”).</p>
</Definition>

<p>
	The order looks backwards at first: \(g\circ f\) means <em>first</em> \(f\), <em>then</em> \(g\). The reason is that we write
	functions on the left of their inputs, so that in \(g(f(x))\) the function closest to \(x\) acts first. If you read “\(g\)
	after \(f\)” you cannot go wrong. And the two must fit together: \(f\) has to land where \(g\) starts, so the codomain of
	\(f\) must be the domain of \(g\).
</p>

<Figure title="Composition, step by step" hint="Step or play · tap a person to trace them" num="1.1.9">
	<CompositionAnimator />
	{#snippet caption()}
		\(f\) sends each person to their city, \(g\) sends each city to its country; the composite \(g\circ f\) sends each person
		directly to their country. The middle set is used and then forgotten. (Nobody in \(X\) lives in Rio. As an element of \(Y\) it
		still needs an arrow of \(g\), but \(g\circ f\) never notices.)
	{/snippet}
</Figure>

<Example title="Order matters">
	<p>
		Let \(f,g\colon\R\to\R\) with \(f(x) = x+1\) and \(g(x) = x^2\). Then \((g\circ f)(x) = g(x+1) = (x+1)^2\), while \((f\circ
		g)(x) = f(x^2) = x^2+1\). At \(x = 1\) these give \(4\) and \(2\). So \(g\circ f\neq f\circ g\): adding one and then squaring is
		not the same as squaring and then adding one.
	</p>
</Example>

<p>Composition has two properties that make it behave like multiplication of numbers (except that the order matters):</p>

<ul>
	<li>
		<strong>Associativity.</strong> For \(f\colon X\to Y\), \(g\colon Y\to Z\), \(h\colon Z\to W\): \(h\circ(g\circ f) = (h\circ
		g)\circ f\), because both send \(x\) to \(h(g(f(x)))\). So we can drop the parentheses and write \(h\circ g\circ f\).
	</li>
	<li>
		<strong>Identities.</strong> \(f\circ\id_X = f\) and \(\id_Y\circ f = f\): doing nothing before or after \(f\) changes
		nothing.
	</li>
</ul>

<Question title="Check yourself: who is to blame?">
	<p>
		Suppose \(g\circ f\) is injective. Must \(f\) be injective? Must \(g\)?
	</p>
	<p>
		\(f\) must: if \(f(x) = f(x')\), then applying \(g\) gives \(g(f(x)) = g(f(x'))\), and since \(g\circ f\) is injective, \(x =
		x'\). But \(g\) need not be, because it may collide on points that \(f\) never reaches. (Take \(X\) to be a single point. Then
		\(g\circ f\) is injective whatever \(g\) does.) A collision made early cannot be repaired later.
	</p>
</Question>

<h3 id="inverses">Undoing a function: inverses</h3>

<p>
	Some functions can be undone. Doubling, \(x\mapsto 2x\) on \(\R\), is undone by halving. Squaring on \(\R\) cannot be undone:
	from the output \(4\) you cannot tell whether the input was \(2\) or \(-2\).
</p>

<Definition title="Inverse function" id="def-inverse">
	<p>
		A function \(g\colon Y\to X\) is an <dfn>inverse</dfn> of \(f\colon X\to Y\) if \(g\circ f = \id_X\) and \(f\circ g = \id_Y\):
		doing \(f\) then \(g\) brings every \(x\) back to itself, and doing \(g\) then \(f\) brings every \(y\) back to itself.
	</p>
</Definition>

<Theorem title="Which functions can be undone" id="thm-inverse">
	<p>A function has an inverse if and only if it is bijective. In that case the inverse is unique, and we call it \(f^{-1}\).</p>
</Theorem>

<Proof>
	<p>
		Suppose \(f\) has an inverse \(g\). If \(f(x) = f(x')\), apply \(g\): \(x = g(f(x)) = g(f(x')) = x'\), so \(f\) is injective.
		Any \(y\in Y\) equals \(f(g(y))\), so it is hit: \(f\) is surjective.
	</p>
	<p>
		Conversely, suppose \(f\) is bijective. Then each \(y\in Y\) is hit by exactly one \(x\in X\): at least one because \(f\) is
		surjective, at most one because it is injective. Define \(g(y)\) to be that \(x\). Then \(g(f(x)) = x\) and \(f(g(y)) = y\) by construction. There was no choice: an inverse must send \(y\) back to an element that \(f\) sends to \(y\), and there is only one. In symbols, if \(g'\) is another inverse, then \(g' = g'\circ\id_Y = g'\circ f\circ g = \id_X\circ g = g\), so the inverse is unique.
	</p>
</Proof>

<p>
	In the arrow picture, to invert a bijection is to <em>reverse every arrow</em>. The result is a function only if one arrow, and no
	more than one, arrives at each element of \(Y\), and that is what “bijective” says.
</p>

<Warning title="Two meanings of f⁻¹">
	<p>
		The symbol \(f^{-1}\) is used for two different things. Applied to a <em>set</em>, \(f^{-1}(B)\) is the preimage, which
		<em>always</em> exists. Applied to an <em>element</em>, \(f^{-1}(y)\) is the value of the inverse function, which exists
		<em>only</em> when \(f\) is bijective. When \(f\) is bijective the two agree: \(f^{-1}(\set y) = \set{f^{-1}(y)}\). (Many books, and
		now and then this one, also write \(f^{-1}(y)\) as a short form of the preimage \(f^{-1}(\set y)\) when \(f\) has no inverse; the
		context tells you. A third meaning, \(1/f(x)\), is never intended here.)
	</p>
</Warning>

<p>
	Bijections are the mathematical meaning of “the same, up to renaming”. If there is a bijection between two sets, then as
	<em>sets</em> you cannot tell them apart: rename each element of \(X\) after its partner in \(Y\), and one has become the other.
	When we come to say that two groups are the same (isomorphic), or that two shapes are the same (homeomorphic), we will ask for a
	bijection that respects something more: the sums, in the case of groups, and in the case of shapes, who is near whom.
</p>

<h2 id="diagrams">Dots and arrows: commutative diagrams</h2>

<p>
	Later chapters juggle many maps at once: a shape, its pieces, the groups that record their holes, and maps between all of them.
	Keeping track in sentences is hopeless, so mathematicians draw a <em>diagram</em>: a dot (or a letter) for each set, an arrow
	for each function. A path of arrows stands for the composite of its functions.
</p>

<p>
	Here is a small case. Think of a number, add one, and double the result. Or double your number first and then add two. Either way
	you get the same, since \(2(x+1) = 2x+2\). Two roads, one destination. A diagram draws both roads, and there is a word for their
	agreement.
</p>

<Definition title="Commutative diagram" id="def-commutative-diagram">
	<p>
		A diagram of sets and functions <dfn>commutes</dfn> if, whenever two paths of arrows start at the same set and end at the
		same set, their composites are equal. For the square
	</p>
	\[
	\begin{CD}
	A @>{f}>> B \\
	@V{h}VV @VV{g}V \\
	C @>{k}>> D
	\end{CD}
	\]
	<p>this means \(g\circ f = k\circ h\): going right then down gives the same function as going down then right.</p>
</Definition>

<p>
	Do not look for \(a+b = b+a\) here. “The square commutes” means “all roads lead to the same place”: start with any element of the
	top-left set, follow either path, and you arrive at the same element of the bottom-right set. And this must hold for every
	element you could have started with. Two roads that agree for one traveller can still disagree for the next, as the figure shows.
</p>

<Figure title="All roads lead to the same place" hint="Tap a value of x · change the bottom map k" num="1.1.10">
	<CommutativeSquare />
	{#snippet caption()}
		Four copies of \(\Z\) and four maps. With \(k(y) = y+2\) both roads send \(x\) to \(2x+2\), for every \(x\): the square
		commutes. With \(k(y) = 2y\) the roads agree at \(x=1\) but nowhere else, and one agreement is not enough. The strip
		under the square compares the roads for eleven values of \(x\) at once.
	{/snippet}
</Figure>

<p>
	These pictures come with a vocabulary of their own. Sets are the <em>objects</em>, functions are the <em>arrows</em>, arrows can
	be composed when they meet end to end, composition is associative, and every object has an identity arrow. A collection of
	objects and arrows with these properties is called a <em>category</em>, and sets with their functions are the first example.
	<Ref to="big-picture/categories" /> makes this precise. Long before that, in <Ref to="homology/invariance" />, we will see
	homology turn a commutative diagram of spaces into a commutative diagram of groups, and prove theorems by doing so.
</p>

<h2 id="counting">Counting: finite and infinite</h2>

<p>
	What does it mean to say a set has five elements? When a child counts five apples, they point at the apples one at a time
	while saying “one, two, three, four, five”. They are building a bijection between the apples and the set \(\set{1,2,3,4,5}\).
	That is the definition.
</p>

<Definition title="Cardinality" id="def-cardinality">
	<p>
		A set \(X\) has \(n\) elements, written \(\abs{X} = n\), if there is a bijection \(\set{1,2,\dots,n}\to X\) (and
		\(\abs{\varnothing} = 0\)). Such a set is <em>finite</em>. More generally, two sets have the <dfn>same cardinality</dfn> (the
		same size) if there is a bijection between them.
	</p>
</Definition>

<p>For finite sets, four rules of counting will save us a lot of work:</p>

<ul>
	<li>\(\abs{A\cup B} = \abs{A}+\abs{B}-\abs{A\cap B}\): add the sizes, then subtract what was counted twice.</li>
	<li>\(\abs{A\times B} = \abs A\cdot\abs B\), the grid.</li>
	<li>
		There are \(\abs{Y}^{\abs{X}}\) functions \(X\to Y\): each of the \(\abs X\) elements of \(X\) independently chooses one of the \(\abs Y\) possible destinations, and <Ref to="prelude/remainders" hash="counting">independent choices multiply</Ref>. With three elements and two destinations that is \(2\cdot2\cdot2 = 2^3 = 8\).
	</li>
	<li>
		A set with \(n\) elements has \(2^n\) subsets. Each subset is decided by \(n\) independent yes/no switches, one per element
		(“in or out?”). The set of all subsets of \(X\) is called its <dfn>power set</dfn>, \(\mathcal P(X)\). Remember the switches:
		in <Ref to="homology/chains" /> every edge of a shape gets one, and holes are found by calculating with them.
	</li>
</ul>

<h3>Infinite sets</h3>

<p>
	The definition “same size means there is a bijection” makes sense for infinite sets too, and it leads to surprises. The map
	\(n\mapsto 2n\) is a bijection from \(\N\) to the even natural numbers, so there are “as many” even numbers as natural
	numbers, although the evens are a proper subset. Infinite sets can have the same size as a part of themselves.
</p>

<p>
	A set is called <dfn>countable</dfn> if it is finite or has the same cardinality as \(\N\). In other words, its elements can be
	listed as a first, a second, a third, and so on, with every element appearing somewhere in the list. The integers are countable,
	even though they stretch infinitely far in both directions: just alternate.
</p>

<Figure title="Listing the integers" hint="Play or step · tap an integer to see when its turn comes" num="1.1.11">
	<CountingZigZag />
	{#snippet caption()}
		Hop outward from \(0\), alternating sides: \(0, 1, -1, 2, -2, \dots\). Every integer is reached after finitely many hops, so
		this listing is a bijection \(\N\to\Z\). Position \(0\) holds \(0\); after that, for \(k = 1, 2, 3, \dots\), position \(2k-1\)
		holds \(k\) and position \(2k\) holds \(-k\).
	{/snippet}
</Figure>

<p>
	With more cleverness, the rational numbers \(\Q\) can be listed too, although between any two of them there are infinitely many
	others. The exercise “Listing all pairs” below shows the trick. One thing to watch: \(\tfrac24\) must be skipped, because
	\(\tfrac12\) is on the list already.
</p>

<p>
	But not every set can be listed. In 1891 Georg Cantor published a famously short proof, the <em>diagonal argument</em>, that the
	real numbers cannot. (He wrote it for endless strings of the two letters \(m\) and \(w\); here is the modern form, with
	decimals.) Every real number can be written as an endless decimal, \(\frac12 = 0.5000\dots\) for instance: the first digit says in which tenth of the interval it lies, the second in which tenth of that tenth, and so on. In return, every endless string of digits leads to a point. Take any list of real numbers between \(0\) and \(1\), written like this. Now build a new number, digit by digit.
	Look at the \(n\)-th digit after the point in the \(n\)-th number on the list: if it is \(5\), the \(n\)-th digit of the new number is
	\(4\); if it is anything else, take \(5\). The new number differs from the first number on the list in the first digit, from the
	second in the second, and from the \(n\)-th in the \(n\)-th. So it is not on the list. The list was any list at all, so no list
	is complete.
</p>

<p>
	Why only the digits \(4\) and \(5\)? They avoid a trap. A number such as \(0.2000\ldots = 0.1999\ldots\) can be written in two
	ways, so two decimals that differ in a digit may still be the same number. A decimal made of \(4\)s and \(5\)s has no such
	double. A set that is not countable is called <dfn>uncountable</dfn>, and \(\R\) is one.
</p>

<Figure title="Cantor’s diagonal" hint="Step or play · then put the new number on the list and try again" num="1.1.12">
	<CantorDiagonal />
	{#snippet caption()}
		The first seven numbers of an endless list, and a new number \(y\) built from its diagonal (violet). In the \(n\)-th digit,
		\(y\) differs from \(x_n\). You may put \(y\) on the list, but that gives a new list with a new diagonal, and again a number is
		missing: no list contains them all.
	{/snippet}
</Figure>

<History title="Cantor’s lists" people="cantor">
	<p>
		Georg Cantor, born in St Petersburg and a fine violinist, taught at Halle from 1869 until he retired, and there he founded set
		theory, the language of this chapter. His first proof that the real numbers cannot be listed, published in 1874, used a
		different argument; the diagonal one above came seventeen years later. Not everyone welcomed infinite sets. Leopold Kronecker
		treated Cantor’s paper on dimension (written in 1877, printed in 1878) with such suspicion that it appeared only after Richard
		Dedekind intervened, and Cantor never sent that journal another paper.
	</p>
</History>

<Conjecture k="continuum-hypothesis">
	<p>
		None of the infinite sets of <em>numbers</em> in this chapter lies in between: each is either countable, like \(\N\), \(\Z\)
		and \(\Q\), or as large as \(\R\). (Beyond \(\R\) there is plenty. Cantor showed that a power set is always larger than the
		set itself, so \(\mathcal P(\R)\) is larger than \(\R\).) He asked his question in the very paper on dimension that
		Kronecker held up, and the answer is stranger than yes or no.
	</p>
</Conjecture>

<Remark title="Why this matters for homology">
	<p>
		A circle, a sphere and a torus have uncountably many points each, far too many to list. And yet a short list of corners, edges
		and triangles will be enough to find all their holes, without any error. How can a finite list know so much about an
		uncountable set? Keep the question. Part III answers it.
	</p>
</Remark>

<p>
	Before we leave, one small worry about the fractions. We skipped \(\tfrac24\) because \(\tfrac12\) was on the list already. Two
	ways of writing, one number. Who decided that? And what <em>is</em> the one number that both of them are? You have already met the
	tool for an answer. It is the pile. In <Ref to="foundations/equivalence" /> we put things that count as the same into one pile,
	and then do something bold: we treat each pile as a single thing. It is the first of the four big ideas of this book.
</p>

<h2 id="exercises">Exercises</h2>

<Exercise level={1} title="Operations by hand">
	<p>
		In the universe \(U = \set{1,2,3,4,5,6}\), let \(A = \set{1,2,3,4}\) and \(B = \set{3,4,5}\). Compute \(A\cup B\), \(A\cap B\),
		\(A\setminus B\), \(B\setminus A\), \(A^c\), and \((A\setminus B)\cup(B\setminus A)\).
	</p>
	{#snippet solution()}
		<p>
			\(A\cup B = \set{1,2,3,4,5}\), \(A\cap B = \set{3,4}\), \(A\setminus B = \set{1,2}\), \(B\setminus A = \set5\), \(A^c =
			\set{5,6}\), and \((A\setminus B)\cup(B\setminus A) = \set{1,2,5}\): the elements that lie in one of the two sets but not in both.
		</p>
	{/snippet}
</Exercise>

<Exercise level={1} title="In or out?">
	<ol type="a">
		<li>Which of the numbers \(-1\), \(0\), \(\tfrac12\), \(2\) and \(3\) belong to \([-1,2)\)?</li>
		<li>How many integers are there in \((0,1)\)? In \([0,1]\)? In \((-2,3]\)?</li>
		<li>Write as an interval: \([0,3]\cap(1,5)\) and \([0,3]\cup(1,5)\).</li>
		<li>Does \((0,1)\) have a smallest number?</li>
	</ol>
	{#snippet solution()}
		<ol type="a">
			<li>\(-1\), \(0\) and \(\tfrac12\). The end \(2\) has a round bracket, so it is out, and \(3\) lies beyond it.</li>
			<li>None; two (\(0\) and \(1\)); five (\(-1\), \(0\), \(1\), \(2\) and \(3\)).</li>
			<li>
				\([0,3]\cap(1,5) = (1,3]\): a number in both is larger than \(1\) and at most \(3\). \([0,3]\cup(1,5) = [0,5)\): the two
				pieces overlap, so together they have no gap.
			</li>
			<li>No, for the reason we saw at the other end. If \(x\) is in \((0,1)\), then \(\tfrac x2\) is smaller and still in \((0,1)\).</li>
		</ol>
	{/snippet}
</Exercise>

<Exercise level={1} title="Elements versus subsets">
	<p>True or false?</p>
	<ol type="a">
		<li>\(\varnothing\subseteq\set1\)</li>
		<li>\(\varnothing\in\set1\)</li>
		<li>\(\set1\subseteq\set{1,\set1}\)</li>
		<li>\(\set1\in\set{1,\set1}\)</li>
		<li>\(\set{\varnothing,\set\varnothing}\) has two elements.</li>
	</ol>
	{#snippet solution()}
		<ol type="a">
			<li>True: the empty set is a subset of every set (there is nothing to check).</li>
			<li>False: the only element of \(\set1\) is the number \(1\).</li>
			<li>True: the only element of \(\set1\), namely \(1\), is an element of \(\set{1,\set1}\).</li>
			<li>True: \(\set1\) is literally one of the two listed elements.</li>
			<li>True: its elements are \(\varnothing\) and \(\set\varnothing\), which are different (one is empty, the other is not).</li>
		</ol>
	{/snippet}
</Exercise>

<Exercise level={2} title="Classify these functions">
	<p>Decide whether each function is injective, surjective, both or neither.</p>
	<ol type="a">
		<li>\(f\colon\Z\to\Z\), \(f(n) = 2n\).</li>
		<li>\(g\colon\Z\to\Z\), \(g(n) = n+5\).</li>
		<li>\(p\colon\R^2\to\R\), \(p(x,y) = x\).</li>
		<li>\(h\colon\R\to\R\), \(h(x) = x^3\).</li>
	</ol>
	{#snippet solution()}
		<ol type="a">
			<li>Injective (\(2n = 2m\) forces \(n = m\)), not surjective (odd numbers are missed).</li>
			<li>Bijective, with inverse \(n\mapsto n-5\).</li>
			<li>Surjective (\(x = p(x,0)\)), not injective (\(p(1,0) = p(1,7)\)): the preimage of a point \(x\) is a whole vertical line. So \(p\) sorts the plane into vertical
				lines, one pile for each \(x\).</li>
			<li>
				Bijective: a larger number has a larger cube, so there are no collisions, and the cubes run through all real numbers, from far below
				zero to far above. The inverse is the cube root, \(h^{-1}(y) = \sqrt[3]{y}\).
			</li>
		</ol>
	{/snippet}
</Exercise>

<Exercise level={2} title="Compositions keep their properties">
	<p>
		Let \(f\colon X\to Y\) and \(g\colon Y\to Z\). Show: (a) if \(f\) and \(g\) are injective, so is \(g\circ f\); (b) if \(f\) and
		\(g\) are surjective, so is \(g\circ f\). Conclude that a composite of bijections is a bijection.
	</p>
	{#snippet solution()}
		<p>
			(a) Suppose \(g(f(x)) = g(f(x'))\). Since \(g\) is injective, \(f(x) = f(x')\); since \(f\) is injective, \(x = x'\). (b) Let
			\(z\in Z\). Since \(g\) is surjective, \(z = g(y)\) for some \(y\in Y\); since \(f\) is surjective, \(y = f(x)\) for some
			\(x\in X\). Then \(z = g(f(x))\). A bijection is both, so (a) and (b) together give the last claim.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Images and intersections">
	<p>
		Show that \(f(A\cap A')\subseteq f(A)\cap f(A')\) for every function \(f\) and all subsets \(A, A'\) of its domain. Then show
		that equality holds when \(f\) is injective.
	</p>
	{#snippet solution()}
		<p>
			If \(y\in f(A\cap A')\), then \(y = f(x)\) with \(x\) in both \(A\) and \(A'\), so \(y\in f(A)\) and \(y\in f(A')\). For the
			reverse inclusion when \(f\) is injective: if \(y\in f(A)\cap f(A')\) then \(y = f(a) = f(a')\) with \(a\in A\), \(a'\in
			A'\); injectivity gives \(a = a'\), which therefore lies in \(A\cap A'\), so \(y\in f(A\cap A')\). (The example \(x^2\),
			\(A = \set{-1}\), \(A' = \set1\) in the text shows the inclusion can be strict without injectivity.)
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Counting functions">
	<p>
		How many functions are there from \(\set{1,2,3}\) to \(\set{a,b}\)? How many of them are injective? Surjective? Answer the same
		questions for functions from \(\set{a,b}\) to \(\set{1,2,3}\).
	</p>
	{#snippet solution()}
		<p>
			From \(\set{1,2,3}\) to \(\set{a,b}\): \(2^3 = 8\) functions; none is injective (pigeonhole); all except the two constant
			functions are surjective, so \(6\). From \(\set{a,b}\) to \(\set{1,2,3}\): \(3^2 = 9\) functions; injective ones choose
			two different values, \(3\cdot2 = 6\); none is surjective (two elements cannot hit three).
		</p>
	{/snippet}
</Exercise>

<Exercise level={1} title="Preimages under squaring">
	<p>For \(f\colon\R\to\R\), \(f(x) = x^2\), find \(f^{-1}(\set0)\), \(f^{-1}([0,9])\), \(f^{-1}((4,\infty))\) and \(f\big(f^{-1}([-1,4])\big)\).</p>
	{#snippet solution()}
		<p>
			\(f^{-1}(\set0) = \set0\); \(f^{-1}([0,9]) = [-3,3]\); \(f^{-1}((4,\infty)) = (-\infty,-2)\cup(2,\infty)\). Finally
			\(f^{-1}([-1,4]) = [-2,2]\), whose image is \([0,4]\), not the original \([-1,4]\). In general \(f(f^{-1}(B)) = B\cap f(X)\),
			the part of \(B\) that is actually hit.
		</p>
	{/snippet}
</Exercise>

<Exercise level={3} title="Listing all pairs">
	<p>
		Show that \(\N\times\N\) is countable: describe a list in which every pair \((m,n)\) of natural numbers appears exactly once.
		Use it to explain why \(\Q\) is countable.
	</p>
	{#snippet hint()}
		<p>Draw the grid \(\N\times\N\) and list it diagonal by diagonal: the pairs with \(m+n = 0\), then \(m+n = 1\), and so on.</p>
	{/snippet}
	{#snippet solution()}
		<p>
			List the pairs by the value of \(m+n\): first \((0,0)\); then \((0,1),(1,0)\); then \((0,2),(1,1),(2,0)\); and so on. The
			diagonal \(m+n = s\) contains \(s+1\) pairs, so every pair \((m,n)\) appears after finitely many steps (in the
			diagonal \(s = m+n\)), and exactly once. For \(\Q\): every rational number can be written as \(\pm\frac{m}{n}\) with
			\(m\in\N\), \(n\ge1\); list the pairs \((m,n)\) with \(n\ge1\) diagonal by diagonal, write down \(\frac mn\) and \(-\frac mn\) for each, and
			skip any number already written (such as \(\frac24\) after \(\frac12\)). Every rational appears exactly once.
		</p>
	{/snippet}
</Exercise>

<h2 id="summary">Summary</h2>

<Recap>
	<ul>
		<li>
			A <strong>set</strong> is determined by its elements (\(x\in X\)); order and repetition do not matter. \(\varnothing\) has no
			elements. Set-builder notation \(\setb{x\in X}{P(x)}\) carves a set out of a bigger one.
		</li>
		<li>
			An <strong>interval</strong> is a piece of the number line without gaps. A square bracket keeps its end, a round one leaves it
			out: \([0,1]\) has a largest number, \((0,1)\) has none.
		</li>
		<li>
			\(A\subseteq B\) means every element of \(A\) is in \(B\); \(A = B\) means \(A\subseteq B\) and \(B\subseteq A\) (double
			inclusion).
		</li>
		<li>
			\(\cup,\ \cap,\ \setminus\) and complement are “or”, “and”, “but not” and “not” for sets; De Morgan’s laws are the negation
			rules of logic.
		</li>
		<li>\(A\times B\) is the set of ordered pairs, a grid with \(\abs A\cdot\abs B\) dots; the torus is \(S^1\times S^1\).</li>
		<li>
			A <strong>function</strong> \(f\colon X\to Y\) assigns exactly one output to each input. It may be
			<strong>injective</strong> (no collisions), <strong>surjective</strong> (no misses), or <strong>bijective</strong> (both).
			These properties depend on the domain and the codomain, not only on the formula.
		</li>
		<li>
			<strong>Images</strong> \(f(A)\) push forward; <strong>preimages</strong> \(f^{-1}(B)\) pull back, always exist, and respect
			all set operations. The preimages of single points sort the domain into piles.
		</li>
		<li>
			\(g\circ f\) is “\(g\) after \(f\)”; composition is associative, with identities \(\id_X\). A function has an inverse if
			and only if it is bijective.
		</li>
		<li>
			A diagram <strong>commutes</strong> when all paths with the same ends give the same composite. Counting is building a
			bijection; \(\Z\) and \(\Q\) are countable, \(\R\) is not.
		</li>
	</ul>
</Recap>

<h2 id="further-reading">Further reading</h2>

<FurtherReading items={reading} />
