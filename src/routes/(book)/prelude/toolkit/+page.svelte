<script lang="ts">
	import Epigraph from '$lib/components/prose/Epigraph.svelte';
	import Ahead from '$lib/components/prose/Ahead.svelte';
	import Example from '$lib/components/prose/Example.svelte';
	import Theorem from '$lib/components/prose/Theorem.svelte';
	import Proof from '$lib/components/prose/Proof.svelte';
	import KeyIdea from '$lib/components/prose/KeyIdea.svelte';
	import Warning from '$lib/components/prose/Warning.svelte';
	import Remark from '$lib/components/prose/Remark.svelte';
	import Recap from '$lib/components/prose/Recap.svelte';
	import Exercise from '$lib/components/prose/Exercise.svelte';
	import Figure from '$lib/components/prose/Figure.svelte';
	import Ref from '$lib/components/prose/Ref.svelte';
	import FurtherReading from '$lib/components/prose/FurtherReading.svelte';
	import Cite from '$lib/components/prose/Cite.svelte';
	import History from '$lib/components/prose/History.svelte';
	import PackingList from '$lib/figures/prelude/toolkit/PackingList.svelte';
	import WalkTheLine from '$lib/figures/prelude/toolkit/WalkTheLine.svelte';
	import TurnRound from '$lib/figures/prelude/toolkit/TurnRound.svelte';
	import ThinkOfANumber from '$lib/figures/prelude/toolkit/ThinkOfANumber.svelte';
	import BracketTiles from '$lib/figures/prelude/toolkit/BracketTiles.svelte';
	import Balance from '$lib/figures/prelude/toolkit/Balance.svelte';
	import CompleteSquare from '$lib/figures/prelude/toolkit/CompleteSquare.svelte';
	import RoundCity from '$lib/figures/prelude/toolkit/RoundCity.svelte';
	import OneSentence from '$lib/figures/prelude/toolkit/OneSentence.svelte';
	import PowerLadder from '$lib/figures/prelude/toolkit/PowerLadder.svelte';
	import WoundRound from '$lib/figures/prelude/toolkit/WoundRound.svelte';
	import WeeksStayWeeks from '$lib/figures/prelude/toolkit/WeeksStayWeeks.svelte';
	import Primes from '$lib/figures/prelude/toolkit/Primes.svelte';
	import StarWalk from '$lib/figures/prelude/toolkit/StarWalk.svelte';
	import EuclidSquares from '$lib/figures/prelude/toolkit/EuclidSquares.svelte';
	import Lights from '$lib/figures/prelude/toolkit/Lights.svelte';
	import HundredColumns from '$lib/figures/prelude/toolkit/HundredColumns.svelte';
	import Handshakes from '$lib/figures/prelude/toolkit/Handshakes.svelte';
	import SigmaReader from '$lib/figures/prelude/toolkit/SigmaReader.svelte';
	import PicturePoint from '$lib/figures/prelude/toolkit/PicturePoint.svelte';
	import PlaneGame from '$lib/figures/prelude/toolkit/PlaneGame.svelte';
	import PointTest from '$lib/figures/prelude/toolkit/PointTest.svelte';
	import SliceLab from '$lib/figures/prelude/toolkit/SliceLab.svelte';
	import GraphLab from '$lib/figures/prelude/toolkit/GraphLab.svelte';
	import TriangleWalk from '$lib/figures/prelude/toolkit/TriangleWalk.svelte';
	import PythagorasProof from '$lib/figures/prelude/toolkit/PythagorasProof.svelte';
	import BoxDiagonal from '$lib/figures/prelude/toolkit/BoxDiagonal.svelte';
	import WheelUnroll from '$lib/figures/prelude/toolkit/WheelUnroll.svelte';
	import CircleWalk from '$lib/figures/prelude/toolkit/CircleWalk.svelte';
	import FourSigns from '$lib/figures/prelude/toolkit/FourSigns.svelte';
	import WalkSum from '$lib/figures/prelude/toolkit/WalkSum.svelte';

	const reading = [
		{
			title: 'Algebra',
			author: 'Israel M. Gelfand and Alexander Shen',
			url: 'https://link.springer.com/book/9780817636777',
			note: 'School algebra as a mathematician would want it taught: short, funny, and made of problems that lead to one another. If you want to make the first half of this chapter your own, work through this one.',
			kind: 'book' as const
		},
		{
			title: 'Measurement',
			author: 'Paul Lockhart',
			url: 'https://www.hup.harvard.edu/books/9780674284388',
			note: 'Lengths, angles, areas and circles, found out from scratch by looking and wondering. The best cure for anyone who was told at school that they are no good at geometry.',
			kind: 'book' as const
		},
		{
			title: 'Pythagorean Theorem',
			author: 'Alexander Bogomolny, Cut the Knot',
			url: 'https://www.cut-the-knot.org/pythagoras/',
			note: 'More than a hundred proofs of the theorem you prove here by pushing triangles about. Look for ours, then for the one you like best.',
			kind: 'web' as const,
			free: true
		},
		{
			title: 'Algebra basics',
			author: 'Khan Academy',
			url: 'https://www.khanacademy.org/math/algebra-basics',
			note: 'Free short lessons and as many practice problems as you like, checked at once. Good if you want your fingers to learn something your head has already understood. Its neighbours on the site do the same for geometry and for cosine and sine.',
			kind: 'interactive' as const,
			free: true
		}
	];
</script>

<Epigraph author="Leopold Kronecker" source="talk in Berlin, 1886">God made the integers, all else is the work of man.</Epigraph>

<p class="lead">
	The last chapter ended with a promise: this book asks for arithmetic and builds the rest itself. Here we begin to keep it. The
	journey needs a handful of things that people usually learn at school and then, quite sensibly, forget: letters that stand for
	numbers, powers, points that have an address, a theorem about triangles, a walk round a circle. There are not many of them, and
	every one can be made from adding, subtracting, multiplying and dividing. Let us pack.
</p>

<p>
	This chapter is a bag, not a road. Nobody has to carry all of it before setting out. If school is long ago, or still going on, take
	your time and play with every picture. If you know most of this, read the parts you want and leave the rest. And whenever a later
	chapter needs something from the bag, a link will bring you back to the right pocket.
</p>

<p>
	To find out what you already carry, here are twelve small questions, one for each pocket. They are not an exam. Think of an answer,
	turn the card, and tick what you knew. Where you did not, the link at the foot of the card takes you to the place where it is
	explained.
</p>

<Figure title="What is in your bag already?" hint="Think, then tap a card · tick what you knew" num="0.2.1">
	<PackingList />
	{#snippet caption()}
		Twelve questions, twelve pockets. If all twelve are ticked, go straight on to <Ref to="prelude/reading-math" />. If none is, you
		are in the right place: nothing below uses anything that has not been explained above it.
	{/snippet}
</Figure>

<Ahead>
	<p>
		None of this is homology yet, but homology is made of it. When we ask in Part III whether a chain of edges closes up, the answer
		comes from <strong>signs that cancel</strong>. When we count holes, we solve a few <strong>equations</strong>. The shapes
		themselves arrive as equations too: a circle, a sphere and a doughnut are the points that pass a test. And the
		<strong>walk round the circle</strong> at the end of this chapter is the first loop of the book, the one that all other loops will be
		compared with.
	</p>
</Ahead>

<!-- ─────────────────────────────────────────────────────────────────── -->
<h2 id="signs">Numbers on a line</h2>

<p>
	We take for granted that you can add, subtract, multiply and divide whole numbers. Fractions follow from that, and three reminders
	are enough. The fraction \(\frac ab\) is what you get when you divide \(a\) by \(b\). To multiply two fractions, multiply the tops
	and multiply the bottoms: \(\frac23\cdot\frac57 = \frac{10}{21}\). To add them, first cut both into pieces of the same size:
	\(\frac12+\frac13 = \frac36+\frac26 = \frac56\).
</p>

<p id="fractions">
	The third reminder is the one people lose. How often does a quarter fit into \(3\)? Four times into each whole, so twelve times:
	\(3\div\frac14 = 3\cdot4 = 12\). In general, dividing by a fraction is multiplying by the same fraction upside down,
	\(\frac ab\div\frac cd = \frac ab\cdot\frac dc\). And nothing can be divided by \(0\), since no number of nothings makes
	\(6\). Whenever something stands under a fraction bar in this book, we make sure that it is not \(0\).
</p>

<p>
	Now draw a straight line. Mark a point on it and call it \(0\); mark another, one step to the right, and call it \(1\). Going on in
	equal steps you meet \(2\), \(3\), \(4\), and the fractions lie in between, \(\frac12\) half-way from \(0\) to \(1\). This is the
	<dfn>number line</dfn>. It also goes on to the left of \(0\), and there live the <dfn>negative numbers</dfn>: \(-1\) is one step to
	the left, \(-2\) two steps. You know them from winter temperatures, from the buttons for the basement in a lift, and from what you
	owe a friend. It is as if a mirror stood at \(0\): every number has its image on the other side, just as far away, and the two together
	make nothing, \(3+(-3) = 0\).
</p>

<p>
	On the line, adding is walking. To work out \(a+b\), stand at \(a\) and walk \(b\) steps, to the right if \(b\) is positive, to the
	left if \(b\) is negative. Subtracting \(b\) is the same walk in the other direction, so \(a-b\) and \(a+(-b)\) are the same number.
	For example \(3-5 = -2\), and \(8-12+6 = 2\): eight steps to the right, twelve back, six forward. (That sum is not chosen at
	random. It is the count of the cube’s corners, edges and faces from the last chapter.) Subtracting a negative number is walking
	backwards twice over, which is forwards: \(5-(-3) = 8\). If somebody takes away your debt of three coins, you are three coins richer.
</p>

<Figure title="Walking on the line" hint="Drag the lights along the line · tap a coin in the third picture" num="0.2.2">
	<WalkTheLine />
	{#snippet caption()}
		A mirror stands at \(0\), and each number has its image in it. In the second picture the sum \(8-12+6\) is folded into three
		storeys, so that every step can still be seen. The order of the parts changes the walk but not its end. In the third a ring is a
		coin that you owe.
	{/snippet}
</Figure>

<p>
	Multiplying does something to the whole line at once. Multiply every number by \(2\), and the line is stretched to twice its length
	with \(0\) held still. Multiply by \(\frac12\), and it shrinks. And multiply by \(-1\)? Then \(1\) goes to \(-1\), \(2\) goes to
	\(-2\), and \(-3\) goes to \(3\): the whole line turns round about \(0\).
</p>

<Figure title="Multiplying turns the line round" hint="Drag the slider past 0 · then turn the line in space" num="0.2.3">
	<TurnRound />
	{#snippet caption()}
		Each thread joins a number on the upper line to its multiple below. While the factor \(k\) is positive the threads never cross:
		right stays right. At \(k = 0\) everything collapses to one point. With a negative factor they all cross, and the line comes out
		turned round. In space, times \(-1\) is half a turn.
	{/snippet}
</Figure>

<p>
	This picture explains the rule that so many people learned by heart and never believed. Why is minus times minus plus? Because
	turning round twice leaves you facing the way you did at first: \((-1)\cdot(-1) = 1\), and so \((-3)\cdot(-4) = 12\). Or read the
	list
</p>

\[ 2\cdot(-4) = -8,\qquad 1\cdot(-4) = -4,\qquad 0\cdot(-4) = 0,\qquad (-1)\cdot(-4) = {?} \]

<p>
	Each answer is \(4\) more than the one before. The next can only be \(4\).
</p>

<p id="comparing">
	The line also tells us which of two numbers is larger: the one further to the right. We write \(a \lt b\) for “\(a\) is less than
	\(b\)”, so \(2\lt 5\), and \(-5\lt-2\), which looks odd until you find both on the line. The sign \(\le\) means “less than or equal
	to”, and \(>\) and \(\ge\) are the same two signs seen from the other side. A chain like \(0\le x\le1\) says two things at once,
	that \(x\) is at least \(0\) and at most \(1\). Finally \(\ne\) means “is not equal to”, \(\approx\) “is about”, and \(\pm3\) is
	short for “\(3\) or \(-3\)”.
</p>

<p id="absolute-value">
	How far is a number from \(0\), if we do not care on which side it lies? This distance is called its <dfn>absolute value</dfn> and is
	written between two bars: \(|3| = 3\) and \(|-3| = 3\). It measures every other distance on the line as well. From \(a\) to \(b\) it
	is \(|a-b|\) steps, and the order does not matter. From \(-3\) to \(2\), for instance, it is \(|2-(-3)| = 5\).
</p>

<!-- ─────────────────────────────────────────────────────────────────── -->
<h2 id="letters">Letters for numbers</h2>

<p>
	Think of a number, and keep it to yourself. Now do what the figure asks, one step at a time. At the end it will tell you your answer.
</p>

<Figure title="Think of a number" hint="Go through the steps · then change your number and try again" num="0.2.4">
	<ThinkOfANumber />
	{#snippet caption()}
		Whatever you started with, you end at \(1\). The box shows why: nobody has looked into it, and every step treats it in the same way,
		whatever is inside.
	{/snippet}
</Figure>

<p>
	That is all a letter is: a closed box with a number in it that nobody has looked into. We call it \(n\), and then “add \(3\)” gives
	\(n+3\), and “double the result” gives \(2(n+3)\), which is two boxes and six pebbles, \(2n+6\). To try the trick on a thousand numbers you would need a thousand checks. With one letter you have done them all.
</p>

<p id="reading-letters">
	Some habits of writing save ink, and everybody follows them. \(2n\) means \(2\) times \(n\), and \(ab\) means \(a\) times \(b\);
	where a dot helps, we write \(2\cdot n\). Multiplying and dividing come before adding and subtracting, unless brackets say otherwise:
	\(2+3\cdot4\) is \(14\), but \((2+3)\cdot4\) is \(20\). Three dots mean “and so on, as you would expect”: \(1, 2, 3, \dots, 10\).
</p>

<p id="indices">
	When one alphabet is not enough, a letter gets a small number at its foot: \(x_1, x_2, x_3\) are three different numbers of one
	family, read “\(x\) one, \(x\) two, \(x\) three”. The little number is a name tag, and there is no arithmetic in it. Now and then a
	letter wears two of them, as in \(a_{12}\), read “\(a\) one two”: this is the number in row \(1\) and column \(2\) of a table, and
	has nothing to do with twelve. And \(x'\), read “\(x\) prime”, is simply another number beside \(x\).
</p>

<h3 id="brackets">Brackets</h3>

<p>
	Pack three boxes, each with \(b\) apples and \(c\) pears, and you have packed \(3b\) apples and \(3c\) pears. So
	\(3(b+c) = 3b+3c\), and with any number in place of \(3\)
</p>

\[ a(b+c) = ab + ac . \]

<p>
	The factor in front goes to <em>everyone</em> inside the bracket. This is called the <dfn>distributive law</dfn>, because the factor is
	handed out, or distributed, over the sum. Read from right to left, the same line lets us take a common factor out:
	\(6x+9 = 3(2x+3)\). A minus sign in front of a bracket is the factor \(-1\), so it too goes to everyone, and
	turns every sign inside: \(-(a-b) = -a+b\), which is \(b-a\).
</p>

<p>
	What if there are brackets on both sides, as in \((a+b)(c+d)\)? Draw a rectangle whose sides are \(a+b\) and \(c+d\). One cut across
	and one cut down divide it into four tiles, and the area of the whole is the sum of the four.
</p>

<Figure title="Opening brackets with a knife" hint="Drag the crossing · then try the other three shapes" num="0.2.5">
	<BracketTiles />
	{#snippet caption()}
		The whole area is the product of the sides; the four tiles are the four products. In the square, two of the tiles have the same area
		\(ab\). They are the \(2ab\) that is so often forgotten: without them, \(13\cdot13\) would be \(109\). The cube is cut once more, in the
		third direction, and falls into eight blocks.
	{/snippet}
</Figure>

<p>So everyone in the first bracket meets everyone in the second. It is the distributive law, used twice:</p>

\[ (a+b)(c+d) = ac + ad + bc + bd . \]

<p id="squares-of-sums">
	Write \(x^2\), “\(x\) squared”, for \(x\cdot x\), and \(x^3\), “\(x\) cubed”, for \(x\cdot x\cdot x\). Three cases come up all the time, and the book uses each of them more than once:
</p>

\[ \begin{aligned} (a+b)^2 &= a^2 + 2ab + b^2, \\ (a-b)^2 &= a^2 - 2ab + b^2, \\ (a-b)(a+b) &= a^2 - b^2 . \end{aligned} \]

<p>
	They are also good for showing off. \(21^2 = (20+1)^2 = 400+40+1 = 441\), and \(99\cdot101 = (100-1)(100+1) = 10000-1 = 9999\), both
	without a pencil.
</p>

<Warning title="The square of a sum">
	<p>
		\((a+b)^2\) is <em>not</em> \(a^2+b^2\). Try \(a=b=1\): the first is \(4\), the second is \(2\). When you are not sure whether two
		formulas say the same thing, put in small numbers. One failure settles it. (Agreement does not settle it, but it is encouraging.)
	</p>
</Warning>

<p id="cubes-of-sums">
	Three equal brackets make a volume. Cut the cube in the figure once in each direction, and you have one large cube, three plates, three
	rods and one small cube:
</p>

\[ (a+b)^3 = a^3 + 3a^2b + 3ab^2 + b^3 . \]

<p>
	Keep the numbers \(1, 3, 3, 1\) in mind. They come back as soon as we <a href="#choose">count choices</a>.
</p>

<p>
	One thing to keep at the back of the bag. For numbers \(ab\) and \(ba\) are the same. Later we multiply other things, turns of a
	triangle for instance, and there the order can matter. Brackets still open in the same way, as long as whatever stood on the left
	stays on the left.
</p>

<!-- ─────────────────────────────────────────────────────────────────── -->
<h2 id="equations">Equations</h2>

<p>
	An <dfn>equation</dfn> says that two things are equal. When there is a letter in it, it can be a riddle: for which number is this
	true? Take \(3x+2 = x+8\). Three boxes and two pebbles weigh as much as one box and eight pebbles, and all boxes are alike.
	How many pebbles are in a box?
</p>

<Figure title="An equation is a balance" hint="Tap a box or a pebble to take it off · keep the beam level" num="0.2.6">
	<Balance />
	{#snippet caption()}
		Take something off one side only, and the beam tips. Do the same to both sides, and it stays level: the equation has changed, but the
		weight of the box has not. When one box is alone on its side, the riddle is solved.
	{/snippet}
</Figure>

<p>
	There is one rule, and it is the balance: <strong>whatever you do to one side, do to the other.</strong> Take away \(2\) on both
	sides, \(3x = x+6\). Take away \(x\) on both sides, \(2x = 6\). Halve both sides, \(x = 3\). Always check: \(3\cdot3+2\) is \(11\),
	and so is \(3+8\).
</p>

<p id="rearranging">
	The rule does not care whether the letters are secret or not. If \(V-E+F = 2\), then adding \(E\) and taking away \(F\) on both sides
	gives \(V = 2+E-F\). We say that we have <em>rearranged</em> the equation, and in this book we do it constantly. A term crosses the
	equals sign with its sign turned; a factor crosses it by dividing. So \(ab = c\) becomes \(a = \frac cb\), provided that \(b\) is not
	\(0\), and \(\frac ab = \frac cd\) says the same as \(ad = bc\). Fractions with letters in them obey the rules of all fractions, for instance \(\frac1n-\frac1{n+1} = \frac{(n+1)-n}{n(n+1)} = \frac1{n(n+1)}\).
</p>

<p id="cancelling">
	Two consequences are worth naming. If \(ac = bc\) and \(c\) is not \(0\), then \(a = b\): we may <dfn>cancel</dfn> \(c\). (Not when
	\(c = 0\). Otherwise \(0\cdot5 = 0\cdot7\) would make \(5\) equal to \(7\).) And if a product is \(0\), then one of its factors is
	\(0\), because otherwise we could divide it away. So \(x(x-1) = 0\) has two answers, \(x = 0\) and \(x = 1\).
</p>

<p id="two-unknowns">
	With two secret numbers we need two equations. Say \(x+y = 10\) and \(x-y = 4\). Since the two sides of each are equal, we may add the
	left sides and add the right sides: \((x+y)+(x-y) = 10+4\). The \(y\) cancels, \(2x = 14\), so \(x = 7\) and \(y = 3\). Making one
	letter disappear like this is the whole secret of <Ref to="foundations/linear-algebra" />, where there will be many letters and a
	method for all of them. One equation alone does not pin down two numbers. \(x+y = 10\) is solved by \(7\) and \(3\), by \(6\) and
	\(4\), by \(12\) and \(-2\), and by infinitely many other pairs. Below we shall see all of them at once.
</p>

<p id="inequalities">
	A statement with \(\lt\) or \(\le\) is called an <dfn>inequality</dfn>, and the balance almost works for it too. You may add the same
	number to both sides, and you may multiply both sides by the same <em>positive</em> number. But a negative factor turns the line
	round, as we saw, and then left and right change places. From \(2\lt3\) we get \(-2 > -3\). So: when you multiply or divide an
	inequality by a negative number, turn the sign as well.
</p>

<h3 id="completing-the-square">Completing the square</h3>

<p>
	Sometimes the riddle also contains the square of the secret number: \(x^2+10x = 39\). Taking the same away from both sides does not
	help here. The letter stands in two places, and we cannot get it alone. So think of areas, as we did with the brackets. \(x^2\) is a
	square with side \(x\), and \(10x\) is a strip, \(10\) long and \(x\) wide. Cut the strip into two halves and lay them along two sides of
	the square. That is almost a larger square, with side \(x+5\). Only one corner is missing, and it measures \(5\) by \(5\). Add \(25\) to
	both sides, and the corner is filled:
</p>

\[ (x+5)^2 = x^2+10x+25 = 39+25 = 64 . \]

<p>
	This is called <dfn>completing the square</dfn>. Now the letter stands in one place only, and the rest is easy. The square of \(8\) is
	\(64\), so \(x+5 = 8\) and \(x = 3\). But minus times minus is plus, so the square of \(-8\) is \(64\) as well, and \(x+5 = -8\) gives
	\(x = -13\). Check them both: \(9+30 = 39\), and \(169-130 = 39\). This equation has two answers.
</p>

<Figure title="One corner is missing" hint="Cut the strip · drag the tiles into place · then look for the second answer" num="0.2.7">
	<CompleteSquare />
	{#snippet caption()}
		The tiles are true to scale. Laid along two sides, the strip almost makes a larger square; the corner that is missing is added to
		both sides of the equation. A tile cannot have a negative side. So for the second answer go to the line, where a mirror stands at
		\(0\).
	{/snippet}
</Figure>

<p>
	It works with any number in place of \(10\). Halve it, and the square of that half is the corner you need:
	\(x^2+2bx+b^2 = (x+b)^2\). You have met this line before. It is the first of the three under “Brackets”, read from right to left.
</p>

<History title="A word from Baghdad, a poet from Nishapur" people="al-khwarizmi,khayyam">
	<p>
		In the early ninth century Muhammad ibn Musa al-Khwarizmi worked at the House of Wisdom in Baghdad. The city was some sixty years old
		and round. When the caliph al-Mansur decided to build it, al-Tabari tells, he had its outline drawn on the ground with ashes, and
		walked through the gates that were not there yet. Then he had cotton seeds and oil laid along the lines, lit them, and saw his whole
		city burning on the plain <Cite k="tabari28" />.
	</p>
	<RoundCity>The round city of Baghdad, founded in 762. Nothing of it is standing; it is known from descriptions.</RoundCity>
	<p>
		Al-Khwarizmi’s name points to Khwarazm, south of the Aral Sea. He wrote a book on solving equations, and one of the two moves in its
		title is <em>al-jabr</em>, “completion”: when something is subtracted on one side, restore it on both. That is a move on our balance,
		and it is where the word <em>algebra</em> comes from. The word <em>algorithm</em> comes from his own name. There is not one symbol in
		the book. Our riddle \(x^2+10x = 39\) is his, and in his book it is a sentence <Cite k="rosen1831" />.
	</p>
	<OneSentence />
	<p>
		His <em>root</em> is the side of the square, our \(x\), and a dirhem is a silver coin. He explains the answer with a drawing too: a square,
		two strips along two of its sides, and in the corner a square of five by five that is still missing. He finds \(3\) and stops there. Of
		\(-13\) he says nothing.
	</p>
	<p>
		Omar Khayyam, born in Nishapur in 1048, is loved the world over for his poems. He also wrote an algebra, in which he sorted all the
		equations up to the third power of the unknown into kinds, and found the solutions of the hardest ones as points where two curves
		cross <Cite k="kasir1931" />. An equation can be a shape: we come to that below. No likeness of either man has come down to us. Both faces here are imagined.
	</p>
</History>

<!-- ─────────────────────────────────────────────────────────────────── -->
<h2 id="powers">Powers and roots</h2>

<p>
	Multiplying is adding the same number again and again. A <dfn>power</dfn> is multiplying by the same number again and again:
	\(2^3 = 2\cdot2\cdot2 = 8\), read “two to the power three”. The small raised number, the <dfn>exponent</dfn>, counts the factors.
	\(x^2\) is “\(x\) squared”, because it is the area of a square with side \(x\), and \(x^3\) is “\(x\) cubed”, the volume of a cube.
</p>

<p>
	Put three factors beside four, and you have seven: \(2^3\cdot2^4 = 2^7\). In general, exponents add when powers of the same number are
	multiplied,
</p>

\[ a^m\cdot a^n = a^{m+n} . \]

<p>
	And now climb down. From \(2^3 = 8\) to \(2^2 = 4\) to \(2^1 = 2\), each step to a smaller exponent halves the number. Nobody forces
	us to stop there.
</p>

<Figure title="The ladder of powers" hint="Choose a base · step the exponent down past 0" num="0.2.8">
	<PowerLadder />
	{#snippet caption()}
		One step to the right multiplies by the base, one step to the left divides by it. So the exponent \(0\) must give \(1\), and the
		negative exponents give fractions. The ladder has no lowest rung. With base \(-1\) every step is half a turn, and we only swing between
		\(1\) and \(-1\).
	{/snippet}
</Figure>

<p>
	One more halving gives \(2^0 = 1\), and one more \(2^{-1} = \frac12\), then \(2^{-2} = \frac14\). So for every number \(a\) that is
	not \(0\)
</p>

\[ a^0 = 1, \qquad a^{-n} = \frac{1}{a^n} . \]

<p>
	In particular \(a^{-1}\) is just another way to write \(\frac1a\), the number that brings \(a\) back to \(1\):
	\(a\cdot a^{-1} = 1\). The rule for adding exponents still holds, and that is why everybody agreed on these definitions:
	\(2^3\cdot2^{-1} = 8\cdot\frac12 = 4 = 2^{3-1}\).
</p>

<p id="powers-of-minus-one">
	The powers of \(-1\) deserve a look of their own, for this book leans on them from Part III on. Multiplying by \(-1\) is half a turn
	of the number line, so with base \(-1\) the ladder becomes a winding stair, and on every floor the light has changed sides. \((-1)^n\) is \(1\) when \(n\) is
	even and \(-1\) when \(n\) is odd. It is a switch: put it in front of something, and it decides between plus and minus.
</p>

<p id="squares-are-not-negative">
	A square is never negative, because minus times minus is plus: \((-2)^2 = 4\). (Without the brackets, \(-2^2\) means \(-(2^2) = -4\).
	The square belongs only to the \(2\).) It follows that a sum of squares such as \(x^2+y^2\) can be \(0\) only if every one of them is
	\(0\). This small remark will come in handy surprisingly often.
</p>

<h3 id="roots">Roots</h3>

<p>
	Going back from the area of a square to its side is taking the <dfn>square root</dfn>. \(\sqrt9 = 3\), because \(3^2 = 9\) and \(3\)
	is not negative. That last bit matters. There are two numbers whose square is \(9\), and the sign \(\sqrt{\phantom9}\) always means the one
	that is not negative. So the equation \(x^2 = 9\) has two solutions, \(x = \pm3\), and \(\sqrt{x^2}\) is \(|x|\). Of a negative number
	there is no square root, at least not on the number line. The same can be done for cubes, and there no sign is a problem:
	\(\sqrt[3]{8} = 2\) and \(\sqrt[3]{-8} = -2\).
</p>

<p id="root-rules">
	Roots and products get along, \(\sqrt{ab} = \sqrt a\cdot\sqrt b\), so \(\sqrt{12} = \sqrt4\cdot\sqrt3 = 2\sqrt3\). Roots and sums do
	not: \(\sqrt{9+16} = \sqrt{25} = 5\), while \(\sqrt9+\sqrt{16} = 7\).
</p>

<p id="decimals">
	What is \(\sqrt2\)? \(1.4^2 = 1.96\) is too small and \(1.5^2 = 2.25\) too big. \(1.41^2 = 1.9881\), \(1.42^2 = 2.0164\). We can go on
	like this as long as we like, and get \(\sqrt2 = 1.41421356\dots\), a decimal that never ends. That is nothing to be afraid of:
	\(\frac13 = 0.333\dots\) never ends either. Every point of the number line has such an address, and every such address is a point of
	the line. But the digits of \(\sqrt2\) never settle into a repeating pattern, for \(\sqrt2\) is not a fraction at all. In <Ref
		to="prelude/reading-math"
	/> we prove it.
</p>

<h3 id="polynomials">Polynomials</h3>

<p>
	Add up a few powers of \(x\), each with a number in front, and you have a <dfn>polynomial</dfn>: \(3x^2-2x+5\), for instance. The
	numbers in front are its <dfn>coefficients</dfn>, and the largest exponent, here \(2\), is its <dfn>degree</dfn>. Polynomials are
	added power by power, and multiplied by opening brackets and collecting what belongs together:
</p>

\[ \begin{aligned} (1+x)(1-x+x^2) &= 1-x+x^2 \\ &\quad{}+x-x^2+x^3 \\ &= 1+x^3 . \end{aligned} \]

<p>
	The first line is \(1\) times the second bracket, the second line is \(x\) times it, and almost everything cancels. Later in the book polynomials will carry news about shapes. A knot has one, in <Ref to="homology/knots" />, and so has the surface of a doughnut: it is \(1+2x+x^2\).
</p>

<!-- ─────────────────────────────────────────────────────────────────── -->
<h2 id="primes">Remainders and primes</h2>

<p>
	Share \(17\) sweets among \(5\) children. Everyone gets \(3\), and \(2\) are left over: \(17 = 5\cdot3+2\). The \(2\) is the
	<dfn>remainder</dfn>. Any whole number \(x\) can be divided by a positive whole number \(n\) like this,
</p>

\[ x = nq + r, \qquad 0\le r\lt n, \]

<p>
	where \(q\) says how many times \(n\) goes into \(x\) and \(r\) what is left over. You use remainders every day. If today is a Tuesday, what
	day is it in a hundred days? The week is a ring with seven places, and \(100 = 7\cdot14+2\). After fourteen full rounds it is a Tuesday again,
	and the two steps that are left lead to a Thursday. How many rounds there were makes no difference.
</p>

<Figure title="A hundred days round a week" hint="Wind up more steps · then look at it from above" num="0.2.9">
	<WoundRound />
	{#snippet caption()}
		A number is wound round a ring, one step for each unit. The full rounds pile up into a tower, and the golden steps on top are the remainder.
		From above the tower has no height, and the remainder is all that one sees.
	{/snippet}
</Figure>

<p>
	It works for negative numbers too, if we insist that the remainder is not negative. Ten days ago? Go back two whole weeks, which is four days
	too many, and come four days forward again: \(-10 = 7\cdot(-2)+4\), so it was a Saturday.
</p>

<p id="congruence">
	Two numbers that leave the same remainder when we divide them by \(n\) stop at the same place on the ring. Carl Friedrich Gauss gave
	this a sign of its own, an equals sign with a third line. For the week \(8 \equiv 1 \pmod 7\), read
	“\(8\) is congruent to \(1\) modulo \(7\)”, because eight days from now it will be the same day of the week as tomorrow. The sign gets
	its proper definition in <Ref to="foundations/equivalence" hash="def-congruence" />, where numbers like these are made into a new kind of number.
</p>

<p id="calculating-with-remainders">
	What is the sign good for? One may go on calculating with the steps that are left and forget the rounds. Nine days are a week and two days,
	and twice nine days are two weeks and four days. The weeks stay weeks, they never turn into anything else. So from \(9 \equiv 2\) follows
	\(2\cdot9 \equiv 2\cdot2 \pmod 7\). And now a large number: what day is it in \(2^{100}\) days? No calendar goes that far, for
	\(2^{100}\) has thirty-one digits.
</p>

<Figure title="The weeks stay weeks" hint="Wind up the week and double it · then try the powers" num="0.2.10">
	<WeeksStayWeeks />
	{#snippet caption()}
		Whatever is done to the days, a full week stays a full week and may be left out. So the remainders of the powers of a number go round in a ring
		of their own, a small one, and it is enough to know where on it one stops.
	{/snippet}
</Figure>

<p>
	The remainders of \(1, 2, 4, 8, 16, 32, \dots\) are \(1, 2, 4, 1, 2, 4, \dots\), because \(8 \equiv 1\). After three doublings we are back
	where we were. A hundred doublings are thirty-three such rounds, and one is left, \(100 = 3\cdot33+1\). So
	\(2^{100} \equiv 2 \pmod 7\), and it is a Thursday again. We never counted.
</p>

<p id="even-and-odd">
	When the remainder is \(0\), we say that \(n\) <dfn>divides</dfn> \(x\), or that \(x\) is a multiple of \(n\). The multiples of
	\(2\) are the <dfn>even</dfn> numbers, and they are the numbers of the form \(2k\) with \(k\) whole. The others leave remainder \(1\).
	They are the <dfn>odd</dfn> numbers, of the form \(2k+1\). Theirs is a ring with only two places, the smallest that is of any use. Even and odd
	is the shortest arithmetic there is, two answers and no more, and in Part III we shall do a good deal of homology with it.
</p>

<h3 id="taking-apart">Taking a number apart</h3>

<p id="prime-numbers">
	A <dfn>prime</dfn> is a whole number greater than \(1\) that only \(1\) and itself divide: \(2, 3, 5, 7, 11, 13, \dots\) Every other
	whole number from \(4\) on can be broken into primes, \(60 = 2\cdot2\cdot3\cdot5\), and however you go about it, you end with the same ones. (That takes a proof. The tool for it is a <Ref to="foundations/groups" hash="lem-gcd">lemma about clocks</Ref>.) The number \(1\) is not counted as a prime. If it were, \(60\) could be broken up in endlessly many ways, with as many
	\(1\)s as you please.
</p>

<Figure title="What a number is made of" hint="Tap a tile · then try the number with blocks" num="0.2.11">
	<Primes />
	{#snippet caption()}
		Every number lights up the tiles that divide it, and for a prime only two of them shine. In blocks a prime is one long row and no other rectangle.
		Sixty blocks make several rectangles, and whichever you begin with, they come apart into two, two, three and five.
	{/snippet}
</Figure>

<h3 id="common-divisors">What two numbers have in common</h3>

<p id="gcd">
	Take two positive whole numbers \(a\) and \(b\). The largest whole number that divides both is their <dfn>greatest common divisor</dfn>, written \(\gcd(a,b)\). For
	example \(\gcd(12,18) = 6\). If \(\gcd(a,b) = 1\), as for \(8\) and \(15\), the two have no common divisor except \(1\), and we call them
	<dfn>prime to each other</dfn>, though neither need be a prime itself.
</p>

<p id="walks-on-a-ring">
	What a common divisor does can be seen on a ring. Take one with twelve places and walk around it in steps of four. From \(0\) you come to \(4\) and
	to \(8\), and then you are home again. The other nine places never get a visit. In steps of five you come by every one of them. Try the ring of the week
	with its seven places: there every step takes you everywhere.
</p>

<Figure title="Who gets a visit?" hint="Change the ring and the step · watch the star" num="0.2.12">
	<StarWalk />
	{#snippet caption()}
		The walk goes round in steps of one size until it is home. If the greatest common divisor is \(4\), it comes by one place in four.
		The faint stars are the same walk begun somewhere else.
	{/snippet}
</Figure>

<p>
	The walk comes by every place exactly when the two numbers are prime to each other. Nothing goes into seven but \(1\) and \(7\) itself, and so on a ring with
	seven places, or with any prime number of them, no step from \(1\) to \(6\) can fail. In <Ref to="foundations/groups" hash="order" /> we take this walk
	again and prove it.
</p>

<p id="euclid">
	How do we find the \(\gcd\) of two large numbers? Euclid had a wonderful
	idea more than two thousand years ago, and it can be done with paper and scissors.
</p>

<Figure title="Cutting off squares" hint="Cut again and again · then look at the rods" num="0.2.13">
	<EuclidSquares />
	{#snippet caption()}
		Cut off the largest square that fits, then again from what is left, and so on until nothing is left over.
		The side of the last square is the greatest common divisor of the two sides. It is the largest square tile that covers the whole sheet. The rods
		show why.
	{/snippet}
</Figure>

<p>
	Why does it work? Look at the two rods in the figure. Both are built of the same blocks. If we take the short one away from the long one, only
	whole blocks are taken away, and so whole blocks are left. In letters: a number that divides both \(a\) and \(b\) also divides \(a-b\), for if
	\(a = dk\) and \(b = dl\), then \(a-b = d(k-l)\). No common divisor is lost, and no new one appears, because we can add \(b\) back.
	The pair of numbers gets smaller and smaller, and its \(\gcd\) never changes. In numbers:
</p>

\[ \gcd(48,18) = \gcd(12,18) = \gcd(12,6) = 6. \]

<p>
	Something stays the same while everything around it changes. We have seen this once already, in <Ref to="prelude/shape-of-a-question" hash="eulers-clue" />:
	from solid to solid the numbers of corners, edges and faces change, and \(V - E + F\) is \(2\) every time. That is what we shall be looking
	for in this whole book.
</p>

<History title="Two lines in Alexandria" people="euclid">
	<p>
		Euclid worked in Alexandria around 300 BC, and next to nothing is known about his life. In the seventh of the thirteen books of his
		<em>Elements</em> he asks for the greatest number that measures two others. He draws both numbers as lines, takes the shorter one away from the
		longer one, and goes on with what is left <Cite k="euclid-elements" loc="VII.2" />. The oldest complete copy of the <em>Elements</em> that carries a
		date was written in Constantinople in 888, nearly twelve hundred years after him. Nobody knows what he looked like. The face here is imagined.
	</p>
</History>

<p>
	The greatest common divisor also turns up where we don’t expect it. Wind a thread evenly around a torus, \(6\) times one way and \(4\) times the
	other. It closes up too early, and it takes \(2\) threads to do the job, because \(\gcd(6,4) = 2\). In <Ref to="homology/knots" hash="torus-knots" />
	we turn such threads into ropes, and most of them are knotted.
</p>

<p id="lcm">
	The other way round, the smallest positive number that both \(a\) and \(b\) divide is their <dfn>least common multiple</dfn>. If one bus leaves every
	\(4\) minutes and another every \(6\), and they have just left together, they will leave together again after \(12\) minutes, not
	\(24\).
</p>

<!-- ─────────────────────────────────────────────────────────────────── -->
<h2 id="counting">Counting</h2>

<p>
	You have \(3\) shirts and \(4\) pairs of trousers. How many different outfits? For each shirt four, so \(3\cdot4 = 12\). This is the
	first rule of counting: <strong>when choices do not depend on each other, their numbers multiply.</strong> Toss a coin five times,
	and there are \(2\cdot2\cdot2\cdot2\cdot2 = 2^5 = 32\) possible results.
</p>

<p id="lights">
	A light is off or on. Put a second one next to it. Whatever the first one does, the second can be off or on, and so the list of all the ways has
	become twice as long. Every new light doubles it again. The list also has a shape. With one light it is the two ends of a line, with two the corners of a
	square, with three the corners of a cube. And with four?
</p>

<Figure title="The shape of a list" hint="Add a light · switch them · look at the shape" num="0.2.14">
	<Lights />
	{#snippet caption()}
		All the ways to set up to four lights. Every way is a corner of the shape, and every edge switches one light. Stood on one corner, the cube sorts its
		corners by how many lights are on: \(1, 3, 3, 1\).
	{/snippet}
</Figure>

<p id="factorial">
	Sometimes a choice does leave its mark on the next. In how many ways can three books stand on a shelf? For the first place there
	are \(3\) books to choose from, for the second only \(2\) are left, and the last book has no choice: \(3\cdot2\cdot1 = 6\). For \(n\) books it is
	\(n\cdot(n-1)\cdots2\cdot1\), written \(n!\) and read “\(n\) factorial”. So \(4! = 24\) and \(5! = 120\). An empty shelf can be arranged in one way, by doing nothing, and so \(0! = 1\).
</p>

<p>
	Now for a party. Everybody shakes hands with everybody else, once. If \(7\) people are there, how many handshakes is that?
</p>

<Figure title="Handshakes" hint="Choose a guest · count the hands" num="0.2.15">
	<Handshakes />
	{#snippet caption()}
		Each of the \(n\) guests shakes \(n-1\) hands. That makes \(n(n-1)\), but every handshake has been counted twice, once by each of
		the two people. So there are \(\frac{n(n-1)}2\). Counted one guest after another they make a staircase, and two staircases make a rectangle.
	{/snippet}
</Figure>

<p>
	Each of the \(7\) shakes \(6\) hands, which gives \(42\). But this counts the handshake of Ada and Ben twice, once for Ada and once for Ben. So
	it is \(\frac{7\cdot6}{2} = 21\). Remember the trick, it returns again and again: <strong>count too much on purpose, then divide by
	how often each thing was counted.</strong>
</p>

<p id="staircase">
	We can check it by counting in another way. Let the guests come in one at a time. The first one finds nobody to shake hands with, the second one shakes
	one hand, the third one two, and the last one six. Together that is \(1+2+3+4+5+6\), a staircase. Two of the same staircase fit together into a rectangle,
	\(6\) by \(7\), and so one of them is \(21\) again.
</p>

<p id="choose">
	Three people out of seven, for a small committee? Choose them in a row, \(7\cdot6\cdot5\) ways. Every committee has then been counted
	\(3! = 6\) times, once for each order of its members, and so there are \(\frac{7\cdot6\cdot5}{6} = 35\). The number of ways to choose
	\(k\) things out of \(n\), when the order does not matter, is written \(\binom nk\) and read “\(n\) choose \(k\)”:
</p>

\[ \binom nk = \frac{n(n-1)\cdots(n-k+1)}{k!}, \qquad \binom73 = \frac{7\cdot6\cdot5}{3\cdot2\cdot1} = 35 . \]

<p>
	There are \(k\) factors above the bar and \(k\) below. Whoever chooses three to come also chooses four to stay at home, so
	\(\binom73 = \binom74\). We shall need these numbers when we count the corners, edges and triangles of a shape made of simplices: any
	two corners of a pyramid are joined by an edge, just as any two guests shake hands.
</p>

<p>
	You have met some of them already. Each of the eight blocks of <a href="#cubes-of-sums">the cut cube</a> measures \(a\) or \(b\) in each
	of its three directions. There is one way to choose \(b\) in none of them, there are three ways to choose it in one, three ways to choose it in
	two, and one way to choose it in all three: \(\binom30, \binom31, \binom32, \binom33\) are \(1, 3, 3, 1\). The cube of the three lights, standing on
	one corner, has the same numbers, floor by floor.
</p>

<h3 id="sigma">The sign Σ</h3>

<p>
	Sums get long. Instead of \(1^2+2^2+3^2+\dots+100^2\) one writes
</p>

\[ \sum_{k=1}^{100} k^2 , \]

<p>
	read “the sum of \(k\) squared, for \(k\) from \(1\) to \(100\)”. The sign \(\Sigma\) is a Greek capital S, for “sum”. Below it stand the
	name of the counter and its first value, above it the last value, and to the right what is to be added. It is an instruction for
	a patient clerk: put \(k = 1\) and write down the result, put \(k = 2\) and write down the result, and so on; then add up everything you
	have written.
</p>

<Figure title="Reading a sum" hint="Choose what is added · let the counter run" num="0.2.16">
	<SigmaReader />
	{#snippet caption()}
		One bar for each value of the counter. The last of the sums swings from side to side, because its sign is \((-1)^k\): this is
		the kind we meet when we count corners minus edges plus faces.
	{/snippet}
</Figure>

<p>
	The counter may start anywhere, often at \(0\), and it may be called anything: \(\sum_{i=0}^3 2^i = 1+2+4+8 = 15\). Often there is
	no first or last value at all, but a condition underneath. \(\sum_i a_i\) means “add up all the \(a_i\) there are”, and
	\(\sum_{i\ne j}\) “over all \(i\) except \(j\)”. The rules are those of ordinary adding. A common factor can be taken out,
	\(\sum_k 3a_k = 3\sum_k a_k\), a sum can be split into two, and the counter can be shifted: \(\sum_{k=1}^{n} a_{k-1}\) and
	\(\sum_{k=0}^{n-1} a_k\) are the same sum.
</p>

<p id="hundred">
	The best known of all sums is \(\sum_{k=1}^{100}k = 1+2+3+\dots+100\). It is a staircase with a hundred steps, and <a href="#staircase">we know what to do with a
	staircase</a>. Put the same one upside down on top of it. The column with \(1\) gets \(100\) more, the column with \(2\) gets \(99\) more, and now all of them are
	\(101\) high.
</p>

<Figure title="From one to a hundred" hint="Turn the staircase over · choose a column" num="0.2.17">
	<HundredColumns />
	{#snippet caption()}
		A staircase with \(n\) steps, and the same one upside down on top of it: \(n\) columns, each of them \(n+1\) high. So the numbers from \(1\) to \(n\) add up to
		\(\frac{n(n+1)}2\), and those from \(1\) to \(100\) to \(5050\).
	{/snippet}
</Figure>

<History title="The numbers that nobody wrote down">
	<p>
		There is a story about this sum. When Carl Friedrich Gauss was a boy in Brunswick, his class was told to add up a long row of numbers, and he put his slate on the
		table almost at once, with the right answer on it. We know it from Wolfgang Sartorius von Waltershausen, a friend of his old age, who published it in 1856, a year after Gauss had
		died. The friend speaks of an arithmetic series, that is, of numbers that grow by equal steps, and he doesn’t say which numbers they were. The row from one to a hundred came
		into the story much later, when others told it again <Cite k="hayes2006" />.
	</p>
</History>

<p id="telescope">
	One kind of sum is worth a smile. In \((a_1-a_0)+(a_2-a_1)+(a_3-a_2)\) each number in the middle comes once with a plus and once with
	a minus. They all cancel, and only the two ends survive: \(a_3-a_0\). If you were to keep one sentence of this chapter in mind for the
	rest of the book, take this one. What happens in the middle cancels, and what is left is at the boundary.
</p>

<p>
	\(\Sigma\) has relatives, and they are all read in the same way. A big \(\prod\) multiplies instead of adding. Later on there are a
	big \(\bigcup\) and a big \(\bigoplus\). What they do to things is explained when they appear; the counter underneath works as it does here.
</p>

<!-- ─────────────────────────────────────────────────────────────────── -->
<h2 id="coordinates">An address for every point</h2>

<p>
	Lay a second number line across the first, at a right angle, so that they cross at their zeros. Now every point of the sheet has an
	address made of two numbers. To get to \((3,2)\), start at the crossing, go \(3\) steps to the right, then \(2\) steps up. The two numbers
	are the <dfn>coordinates</dfn> of the point, usually called \(x\) and \(y\); the two lines are the <dfn>axes</dfn>, and the
	crossing \((0,0)\) is the <dfn>origin</dfn>. Negative numbers mean left and down.
</p>

<Figure title="Across, then up" hint="Drag the point · swap its two numbers · let it fly · move the lines" num="0.2.18">
	<PlaneGame />
	{#snippet caption()}
		Every point has one address, and every address belongs to one point. The order matters: \((3,2)\) and \((2,3)\) are two
		different places. The third number of a point in space is its height above the sheet.
	{/snippet}
</Figure>

<p id="other-lines">
	The points were there before the lines. Where we put the origin and which way the axes run was our own choice, and somebody who chooses
	otherwise gives the same points other addresses. In the last picture of the figure you can be that somebody. Keep it in mind: an address
	says as much about the lines as about the point, and what is true of a shape itself must not depend on them.
</p>

<p id="dimension">
	For a point in the room we need a third number, its height above the floor: \((3,2,5)\). One number for a line, two for a sheet, three
	for space. That is the first meaning of the word <em>dimension</em>: how many numbers it takes to say where you are. Nothing stops us
	from writing down four numbers, or a hundred. Nobody can picture the space they live in, but the addresses work exactly as before, and
	we can calculate with them.
</p>

<Figure title="A picture is one point" hint="Drag a tile brighter or darker · then try more tiles" num="0.2.19">
	<PicturePoint />
	{#snippet caption()}
		As many numbers as tiles, in a fixed order: that is an address, and the picture is the point that lives there. The portrait is that of
		Descartes, \(28\) tiles across and \(28\) down.
	{/snippet}
</Figure>

<p id="adding-points">
	We calculate with them place by place. \((3,1)+(-1,2) = (2,3)\): add the first numbers, add the second numbers. This is walking again.
	Go \(3\) across and \(1\) up, then \(1\) back and \(2\) up, and you stand at \((2,3)\). It is often better to think of such a pair as an arrow, a walk
	that can begin anywhere. And \(2\cdot(3,1) = (6,2)\) is the same walk done twice.
</p>

<p id="from-a-to-b">
	So how do we walk in a straight line from a point \(a\) to a point \(b\)? The whole way is the arrow \(b-a\). Start at \(a\) and go a
	fraction \(t\) of it:
</p>

\[ a + t(b-a) = (1-t)\,a + t\,b . \]

<p>
	At \(t = 0\) you are at \(a\), at \(t = 1\) at \(b\), and at \(t = \frac12\) half-way between them. Both forms are the same, as opening the bracket
	shows. The second one reads as a mixture: so much of \(a\), so much of \(b\), and the two shares add up to \(1\). While \(t\) runs
	from \(0\) to \(1\) you walk along the piece between the two points; if \(t\) may be any number, you get the whole line through them. Think of
	\(t\) as a clock. Put \(1-t\) in its place, and the walk runs backwards. Put \(2t\), and it runs at double speed.
</p>

<Figure title="Walks that add up and mix" hint="Drag the tips · then move t from a to b" num="0.2.20">
	<WalkSum />
	{#snippet caption()}
		First two walks and their sum, in either order. Then the way from \(a\) to \(b\), where the row of beads shows how much of each is in the
		mixture. Last the same recipe for two portraits, Descartes and Leibniz, each of them a single point.
	{/snippet}
</Figure>

<h3 id="equations-as-shapes">An equation can be a shape</h3>

<p>
	Now the two halves of this chapter meet. Take the equation \(x^2+y^2 = 4\) and put a question to every point of the sheet: if I put in
	your two coordinates, does it come out right? The point \((2,0)\) says yes, since \(4+0 = 4\). The point \((1,1)\) says no, since
	\(1+1\) is only \(2\). Ask enough points, and those that said yes begin to draw something.
</p>

<Figure title="A question to every point" hint="Drag the point and try many places · then ask them all" num="0.2.21">
	<PointTest />
	{#snippet caption()}
		Gold: the two sides agree. Blue: the left side is too small. Rose: it is too large. The points that pass the test make up the shape of the
		equation, and it runs where the two colours meet.
	{/snippet}
</Figure>

<p>
	The points that pass are a circle of radius \(2\). (Why this one is a circle, we shall see when we come to Pythagoras.) So an equation
	is a test, and its shape is the collection of all points that pass it. The solutions of \(x+y = 10\) that we could not count before form a straight line. The equation \(y = 0\) is passed by the points of the level axis, all of them and no others. With
	\(\le\) in place of \(=\) we get filled shapes: \(x^2+y^2\le4\) is the whole disk.
</p>

<p>
	The last equation in the figure is much harder to picture. But a question is still easy to ask. Take the point \(\left(\frac32,\frac32\right)\). On the left
	stands \(\frac{27}{8}+\frac{27}{8}\), on the right \(3\cdot\frac32\cdot\frac32\), and both are \(\frac{27}{4}\). It is the tip of a leaf.
</p>

<History title="The flower that was not there">
	<p>
		In 1638 a new way of finding tangents, the straight lines that touch a curve, reached René Descartes in a letter. It came from Pierre de Fermat, and
		Descartes did not think much of it. He sent back a curve on which it was sure to fail: \(x^3+y^3 = 3axy\), for us with \(a = 1\).
		Fermat found its tangents without any trouble.
	</p>
	<p>
		And Descartes, who had just taught the world that an equation is a shape, had got this shape wrong. He knew the leaf, and he believed that it grew in all four quarters of the
		sheet, like the petals of a flower. Ask the points of the quarter where both numbers are negative. There the left side is negative and the right side is
		positive. Not one of them says yes.
	</p>
</History>

<p id="slices">
	In space we ask points with three coordinates. \(z = 0\) is the floor, and \(x^2+y^2+z^2 = 4\) is a sphere. When you meet an equation
	that you cannot picture, cut it into slices. What is \(x^2+y^2 = z^2\)? At height \(z = 1\) it says \(x^2+y^2 = 1\), a circle of
	radius \(1\). At height \(2\) it is a circle of radius \(2\), at height \(0\) a single point, and below the floor the circles grow
	again. So these are two ice-cream cones, tip to tip.
</p>

<Figure title="One slice at a time" hint="Move the sheet up and down · then tilt it" num="0.2.22">
	<SliceLab />
	{#snippet caption()}
		Each height gives one circle, and all the circles together are the surface. A sheet may also cut the cones at an angle. Next to it you see the curve of the cut
		straight on.
	{/snippet}
</Figure>

<p id="conics">
	Nobody says that a slice has to be level. Tilt the sheet a little, and the circle becomes an <dfn>ellipse</dfn>. Tilt it exactly as much as
	the side of the cone, and the curve never comes round again: a <dfn>parabola</dfn>, the shape of \(y = x^2\). Tilt it more, and the sheet
	meets the other cone as well. That curve has two pieces, and it is called a <dfn>hyperbola</dfn>.
</p>

<History title="Eighteen hundred years early">
	<p>
		Apollonius of Perga wrote eight books about these curves, some two hundred years before our calendar begins. Their three names come from his books. In the sky
		nobody looked for them. There everything was supposed to move in circles.
	</p>
	<p>
		Then Johannes Kepler tried to find the path of Mars. He had the measurements of Tycho Brahe, the best ones made before there were telescopes, and in 1609 he published the answer. The planets go round on
		ellipses, and the sun does not stand in the middle. At about the same time Galileo found out how a ball flies when it is thrown: along
		a parabola. For the hyperbola you need no telescope, only a lamp with a round shade next to a wall.
	</p>
</History>

<h3 id="graphs">Drawing a rule</h3>

<p>
	A rule that makes one number out of another is called a <dfn>function</dfn>, and it gets a letter too. If \(f\) is the rule “square it”, we write
	\(f(x) = x^2\), read “\(f\) of \(x\)”. Then \(f(3) = 9\), and \(f(x+1) = (x+1)^2\): whatever stands between the brackets goes wherever \(x\) stood. Here
	the brackets do not multiply anything. A rule may need two numbers, like \(g(x,y) = x+2y\), where \(g(1,3) = 7\). And it may
	treat different numbers differently:
</p>

\[ |x| = \begin{cases} x & \text{if } x\ge0,\\ -x & \text{if } x\lt0. \end{cases} \]

<p>
	Functions have a chapter to themselves, <Ref to="foundations/sets-and-functions" />. For now we want to look at them. Above each
	number \(x\) of the level axis mark the point at height \(f(x)\). All these points together are the <dfn>graph</dfn> of the function,
	the shape of the equation \(y = f(x)\). A rule for two numbers \(x\) and \(y\) gives a height above every point of a sheet, and its graph is a whole
	landscape. You can make one rise out of its map in <Ref to="cohomology/cochains" hash="fig-trail-map" />.
</p>

<p id="slope">
	The graph of \(f(x) = ax+b\) is a straight line. At \(x = 0\) it has the height \(b\), and with each step to the right it climbs by \(a\).
	That number \(a\) is its <dfn>slope</dfn>. Positive means uphill, negative downhill, \(0\) level. If you know two points of a line, you
	know its slope: divide how much it climbed by how far it went. If a train has gone \(80\) kilometres after one hour and \(240\) after three, the graph of
	its journey has the slope \(\frac{240-80}{3-1} = 80\), and that is its speed.
</p>

<Figure title="Rules and their graphs" hint="Choose a rule · drag x · then take the train" num="0.2.23">
	<GraphLab />
	{#snippet caption()}
		Start at \(x\) on the level axis, go up to the curve, then across: there stands \(f(x)\). For a straight line the little stair
		shows the slope, how much it climbs for one step to the right. The train writes its graph while it runs: the hours to the right, the kilometres up.
	{/snippet}
</Figure>

<!-- ─────────────────────────────────────────────────────────────────── -->
<h2 id="angles">Angles</h2>

<p>
	An <dfn>angle</dfn> is a turn. Turn right round once, until you face the way you did at the start, and you have turned by \(360\)
	degrees, \(360^\circ\). (Why \(360\)? The astronomers of Babylon divided the circle that way. After their Revolution the French tried to make it \(400\). It did not catch on.) Half
	a turn is \(180^\circ\), and you look straight back. A quarter turn is \(90^\circ\), a <dfn>right angle</dfn>, and two lines that meet
	at a right angle are <dfn>perpendicular</dfn>. An angle smaller than a right angle is <dfn>acute</dfn>, one between \(90^\circ\) and
	\(180^\circ\) is <dfn>obtuse</dfn>.
</p>

<p>
	Now walk once round a triangle, along its edges. At each corner you turn a little. When you are back where you started, facing the
	way you did at first, how much have you turned altogether?
</p>

<Figure title="Turns" hint="Turn the hand · then walk round the triangle and drag its corners" num="0.2.24">
	<TriangleWalk />
	{#snippet caption()}
		A turn opens an angle. Whatever the triangle, the three turns on the way round make one whole turn, \(360^\circ\). The turn at a corner and
		the angle inside it make half a turn. So the three angles inside make \(3\cdot180^\circ-360^\circ = 180^\circ\), and side by side they fill a straight line.
	{/snippet}
</Figure>

<p>
	You have turned right round once, whatever the triangle looks like: \(360^\circ\). At each corner the turn and the angle inside add up to a straight line, \(180^\circ\). Three corners
	make \(540^\circ\), and \(360^\circ\) of them are turns, so the angles inside a triangle add up to \(540^\circ-360^\circ = 180^\circ\), always. If the
	three are equal, each is \(60^\circ\).
</p>

<p id="polygons">
	A shape with straight sides is called a <dfn>polygon</dfn>. The same walk goes round any polygon with \(k\) corners, as long as it has no dents. The turns
	add up to \(360^\circ\), so the angles inside add up to \(k\cdot180^\circ-360^\circ = (k-2)\cdot180^\circ\). For four corners that is \(360^\circ\), for five \(540^\circ\). A polygon is <dfn>regular</dfn> when all its sides are
	equal and all its angles are equal, and then each angle is the \(k\)th part of this. In a regular pentagon each is \(108^\circ\).
</p>

<p>
	Keep this walk in mind. On a flat sheet it always comes to one whole turn. On the skin of an orange it does not, and what is missing
	tells you how curved the orange is. That is where <Ref to="cohomology/characteristic-classes" /> will take it. And an angle can be an
	address too: one of them says where a pendulum is, and two of them, for two pendulums, will make a whole surface in <Ref to="topology/manifolds" />.
</p>

<p id="areas">
	A few areas will be useful too. A rectangle with sides \(a\) and \(b\) has the area \(ab\). Cut a triangle off one end of a slanted
	rectangle, a <dfn>parallelogram</dfn>, push it across to the other end, and you have an upright rectangle: so its area is base times height. A triangle is half a parallelogram, \(\frac12\cdot\text{base}\cdot\text{height}\). And if only two of the four sides are parallel (this is a <dfn>trapezium</dfn>), take the average of those two and multiply it by the height. If all lengths of a shape are doubled, its area becomes four times as
	large, because it doubles in two directions.
</p>

<!-- ─────────────────────────────────────────────────────────────────── -->
<h2 id="pythagoras">The theorem of Pythagoras</h2>

<p>
	If you walk \(3\) kilometres east and then \(4\) north, how far are you from home? Not \(7\), since there is a short cut. The path is
	two sides of a triangle with a right angle, and the short cut is the third side, the longest one, opposite the right angle. The most famous theorem of all tells us its length.
</p>

<Theorem title="Pythagoras" id="thm-pythagoras">
	<p>
		In a triangle with a right angle, let \(a\) and \(b\) be the sides at the right angle and \(c\) the side opposite. Then
		\(a^2+b^2 = c^2\).
	</p>
</Theorem>

<Figure title="The same frame, the same triangles" hint="Push the triangles together · change their sides" num="0.2.25">
	<PythagorasProof />
	{#snippet caption()}
		Four copies of one triangle in a square frame of side \(a+b\). First they leave a tilted square free, with area \(c^2\). Slid
		together they leave two squares free, \(a^2\) and \(b^2\). The free space cannot have changed.
	{/snippet}
</Figure>

<Proof>
	<p>
		Put four copies of the triangle into a square frame of side \(a+b\), one in each corner, as in the figure. The space they leave free has
		four sides of length \(c\). Its corners are right angles, too: at such a corner two acute angles of the triangle and the corner itself make up
		a straight line, and the two acute angles add up to \(180^\circ-90^\circ = 90^\circ\), so \(90^\circ\) is left. The free space is a square, and
		its area is \(c^2\).
	</p>
	<p>
		Now slide the triangles together in pairs. The free space consists of two squares, with areas \(a^2\) and \(b^2\). The frame is the
		same and the triangles are the same, so the free space is as large as before: \(a^2+b^2 = c^2\).
	</p>
</Proof>

<p>
	So you are \(\sqrt{3^2+4^2} = \sqrt{25} = 5\) kilometres from home. And the diagonal of a square with side \(1\) is \(\sqrt{1+1} = \sqrt2\). On a clay tablet from Babylonia, small enough to hold in one hand, a pupil has drawn a square with just this diagonal and written \(\sqrt2\) beside it, right to five decimal places. That was more than a thousand years before Pythagoras <Cite k="fowler-robson1998" />.
</p>

<Example title="The height of a triangle with equal sides" id="ex-equilateral">
	<p>
		Take a triangle whose three sides all have length \(1\). Its height cuts it into two halves with a right angle. The longest side of each half is
		\(1\), one short side is \(\frac12\), and the height \(h\) is the other: \(h^2 = 1-\frac14 = \frac34\), so \(h = \frac{\sqrt3}{2}\approx0.87\). This number turns up wherever there are such triangles.
	</p>
	<p>
		The centre of the triangle is the average of its corners: add the three addresses and divide by \(3\). Two of the corners have height \(0\) and one has height \(h\), so the centre is at height \(\frac h3\), which is two thirds of the way down from the top.
	</p>
</Example>

<p id="converse">
	The theorem can also be read backwards. Suppose the three sides of a triangle satisfy \(a^2+b^2 = c^2\). Is there a right angle in it?
	Yes. Build a second triangle, with sides \(a\) and \(b\) and a right angle between them. By the theorem its third side is \(c\)
	as well. But three rods of given lengths can be put together to a triangle in only one way (that is why cranes and bridges are made of triangles). So
	the two triangles are the same, and the first has a right angle too. Masons use it to this day: a rope with \(3+4+5\) equal parts gives a right
	angle.
</p>

<h3 id="distance">Distance</h3>

<p>
	With addresses, Pythagoras becomes a machine for distances. From \((x_1,y_1)\) to \((x_2,y_2)\) you go \(x_2-x_1\) across and
	\(y_2-y_1\) up, and the straight way is
</p>

\[ \sqrt{(x_2-x_1)^2+(y_2-y_1)^2} . \]

<p>
	Whether you went to the right or to the left makes no difference, since the squares swallow the sign. From \((1,2)\) to \((4,6)\) the distance
	is \(\sqrt{9+16} = 5\). And now the riddle of the circle is solved. The distance of \((x,y)\) from the origin is \(\sqrt{x^2+y^2}\), so
	\(x^2+y^2 = 4\) says “I am at distance \(2\) from the origin”, and the points that can say this form a circle. In space we use the
	theorem twice.
</p>

<Figure title="Pythagoras twice" hint="Drag to look round · move the point with the sliders" num="0.2.26">
	<BoxDiagonal />
	{#snippet caption()}
		First along the floor: \(\sqrt{x^2+y^2}\). This way and the height \(z\) meet at a right angle, so the theorem works
		once more: \(\sqrt{x^2+y^2+z^2}\).
	{/snippet}
</Figure>

<p id="distance-in-n">
	The distance of \((x,y,z)\) from the origin is \(\sqrt{x^2+y^2+z^2}\), and so \(x^2+y^2+z^2 = 1\) is a sphere, all points at
	distance \(1\). What about addresses with four numbers, or \(n\)? There nobody can go and measure. So we do what mathematicians
	like to do. We take the formula that has worked so far and make it the <em>definition</em> of distance: the square root of the sum
	of the squares of all the differences. Then we can speak of a sphere in four-dimensional space without having to see it.
	Even two photographs have a distance now: go through them tile by tile and compare their numbers. In
	<Ref to="homology/persistence" hash="faces" /> we do this with all the portraits of this book, and see who is close to whom.
</p>

<h3 id="perpendicular">A test for right angles</h3>

<p>
	Do two arrows \((a_1,a_2)\) and \((b_1,b_2)\) that start at the origin form a right angle? There is a test that needs no protractor:
</p>

\[ a_1b_1+a_2b_2 = 0 . \]

<p>
	The number on the left is called the <dfn>dot product</dfn> of the two arrows. Take \((3,1)\) and \((-1,3)\): \(-3+3 = 0\), a right
	angle. (Here is a recipe for making one, by the way: a quarter turn anticlockwise takes \((x,y)\) to \((-y,x)\).) In space there is a third term, \(a_3b_3\),
	and in general there are as many as there are coordinates.
</p>

<Proof label="Why the test works">
	<p>
		The two tips and the origin form a triangle. By Pythagoras, read forwards and backwards, there is a right angle at the origin exactly when
		\((a_1^2+a_2^2)+(b_1^2+b_2^2)\) equals the square of the third side, which is \((a_1-b_1)^2+(a_2-b_2)^2\). Open these brackets and you
		find \((a_1^2+a_2^2)+(b_1^2+b_2^2)-2(a_1b_1+a_2b_2)\). The two agree exactly when the last bracket is \(0\).
	</p>
</Proof>

<Remark title="What the dot product measures" id="dot-product">
	<p>
		If the arrow \(u\) has length \(1\), then the dot product of \(a\) with \(u\) says how far \(a\) goes in the direction of \(u\). To see it, split \(a\) into
		two walks, \(s\) steps along \(u\) and then a rest at a right angle to it: \(a = s\,u+r\). Dot products open like brackets, so the dot product of \(a\) with \(u\) is
		\(s\) times that of \(u\) with itself, which is \(1\), plus that of \(r\) with \(u\), which is \(0\). What is left is \(s\).
	</p>
</Remark>

<!-- ─────────────────────────────────────────────────────────────────── -->
<h2 id="circle">The circle</h2>

<p>
	A circle is all points at a given distance, the <dfn>radius</dfn>, from its centre. Roll a wheel along the ground until it has turned
	once. How far has it gone? A little more than three times as far as it is wide. This number is the same for every wheel, because a large circle is
	only a small one seen through a magnifying glass. It is called \(\pi\), “pi”, and
</p>

\[ \pi = 3.14159265\dots \]

<p>
	goes on for ever. The way across is twice the radius \(r\), so the way round is \(2\pi r\). For the circle with radius \(1\), the
	<dfn>unit circle</dfn>, it is \(2\pi\approx6.28\).
</p>

<Figure title="An angle is a length" hint="Roll the wheel" num="0.2.27">
	<WheelUnroll />
	{#snippet caption()}
		A wheel of radius \(1\) lays its rim down on the ground. The length it has laid down measures how far it has turned. Once it has laid down
		one radius, it has turned by one radian, about \(57^\circ\).
	{/snippet}
</Figure>

<p id="radians">
	This gives a second way to measure angles, and it is the one mathematicians prefer. Say how far the rim of a wheel of radius \(1\) has
	rolled. The unit is called the <dfn>radian</dfn>, and most people do not even write it down. A whole turn is \(2\pi\), and everything
	else is a fraction of that:
</p>

\[ {360^\circ = 2\pi,}\quad {180^\circ = \pi,}\quad {90^\circ = \frac\pi2,}\quad {60^\circ = \frac\pi3,}\quad {45^\circ = \frac\pi4 .} \]

<p>
	Why take the trouble? Because an angle is then simply a length. On a circle of radius \(r\) an angle \(\theta\) (the Greek letter theta) cuts
	out an arc of length \(r\theta\), with nothing to convert. If a turn goes the other way, clockwise, we count it as negative.
</p>

<p id="disk-area">
	And the area inside? Cut a pizza of radius \(r\) into many thin slices and lay them side by side, point up, point down, point up. You get
	something that is almost a rectangle. Its height is \(r\), and its width is half the rim, \(\pi r\). The thinner the slices, the better it
	fits, so the area of a disk is \(\pi r\cdot r = \pi r^2\). For the skin of a ball there is a formula nearly as short,
	\(4\pi r^2\), four times the disk you see when you cut the ball in half. Archimedes found it, and it is said that he wanted a sphere on his grave because of it. We need it when we add up curvature over a sphere, late in the book, and take it on trust.
</p>

<h3 id="cos-and-sin">Cosine and sine</h3>

<p>
	One thing is still missing. Stand on the unit circle at \((1,0)\), the point furthest to the right, and walk anticlockwise until you have turned by the angle
	\(\theta\). Where are you? Your two coordinates have names. The first, how far to the right of the centre you are, is the <dfn>cosine</dfn> of
	\(\theta\); the second, how far above it, is the <dfn>sine</dfn>:
</p>

\[ (\cos\theta,\ \sin\theta) . \]

<Figure title="A walk round the circle" hint="Drag the point round · watch its shadows and the wave" num="0.2.28">
	<CircleWalk />
	{#snippet caption()}
		The cosine is the shadow on the level axis, the sine the shadow on the upright one. Unroll the walk to the right, and the height
		draws a wave. The shaded triangle has the long side \(1\), so Pythagoras says \(\cos^2\theta+\sin^2\theta = 1\).
	{/snippet}
</Figure>

<p>
	That is all. Cosine and sine are not formulas to be calculated but the answer to the question “where am I on the circle?” A few
	places you can read off. At a quarter turn you are at the top, \(\cos\frac\pi2 = 0\) and \(\sin\frac\pi2 = 1\). After half a turn you
	are at the far left, \(\cos\pi = -1\) and \(\sin\pi = 0\). After an eighth of a turn both coordinates are the same, and since their squares add up to \(1\), each is
	\(\frac{\sqrt2}{2}\). After a sixth of a turn you, the starting point and the centre are the corners of a triangle with three equal sides, so you
	are at \(\bigl(\frac12, \frac{\sqrt3}{2}\bigr)\).
</p>

<p id="cos-and-sin-rules">
	Whatever is true of the walk is true of the two functions. You are always at distance \(1\) from the centre:
</p>

\[ \cos^2\theta+\sin^2\theta = 1 , \]

<p>
	where \(\cos^2\theta\) is short for \((\cos\theta)^2\). After a whole turn everything repeats: \(\cos(\theta+2\pi) = \cos\theta\). Walk the
	other way, and you are at the mirror image below: \(\cos(-\theta) = \cos\theta\) and \(\sin(-\theta) = -\sin\theta\). On a circle of radius \(r\) all lengths are \(r\) times as large, so
	the point in direction \(\theta\) at distance \(r\) is \((r\cos\theta, r\sin\theta)\). And the slope of the line from the
	centre to your point, height divided by way across, is the third name on every calculator, the <em>tangent</em>:
	\(\tan\theta = \frac{\sin\theta}{\cos\theta}\).
</p>

<p id="once-round">
	Most often we shall want to walk round once while a clock \(t\) runs from \(0\) to \(1\). After the fraction \(t\) of the way the angle is
	\(2\pi t\), and you are at
</p>

\[ (\cos 2\pi t,\ \sin 2\pi t) . \]

<p>
	Remember this line. It is a loop, the first of many, and in <Ref to="topology/homotopy" /> it will turn out that there is no way to
	pull it together to a point without tearing it. With \(4\pi t\) in place of \(2\pi t\) it runs round twice in the same time, with
	\(-2\pi t\) once round backwards.
</p>

<Remark title="Turning any point" id="turning">
	<p>
		Where does the point \((x,y)\) go when the whole plane is turned about the origin by the angle \(\theta\)? The arrow \((1,0)\) goes to
		\((\cos\theta,\sin\theta)\), by definition. The arrow \((0,1)\) is always a quarter turn ahead, so it goes to
		\((-\sin\theta,\cos\theta)\). And \((x,y)\) is \(x\) steps along the first and \(y\) steps along the second, before the turn and after it. So it goes to
	</p>
	\[ (x\cos\theta-y\sin\theta,\ x\sin\theta+y\cos\theta) . \]
	<p>
		You need not learn it. Its place is here, and when a chapter needs it, the link leads to this box. (Put in
		\((\cos\varphi,\sin\varphi)\) for \((x,y)\), and you have the formulas for \(\cos(\varphi+\theta)\) and \(\sin(\varphi+\theta)\) as a present.)
	</p>
</Remark>

<p>
	A last word on the word <em>sine</em>, which has nothing to do with any of this. In Sanskrit it was <em>jya</em>, “bowstring”, which is a good name: look at the
	upright line in the figure and the arc behind it. Astronomers writing in Arabic took over the sound, <em>jiba</em>, which meant nothing in their language, and in time it was read as <em>jaib</em>, “fold”. The translators in Europe took the word at its word and wrote <em>sinus</em>, the Latin for “fold” <Cite
		k="mactutor-trigonometric"
	/>. A bowstring became a fold through two languages, and the mathematics came through without a scratch.
</p>

<!-- ─────────────────────────────────────────────────────────────────── -->
<h2 id="not-in-the-bag">What is not in the bag</h2>

<p>Some things that are taught at school, or soon after, are missing here. The book builds them itself, at the place where they are needed:</p>

<ul>
	<li><strong>sets and functions</strong> in <Ref to="foundations/sets-and-functions" />, the next chapter but one;</li>
	<li><strong>tables of numbers that multiply</strong>, called matrices, in <Ref to="foundations/linear-algebra" />;</li>
	<li><strong>complex numbers</strong>, in which \(-1\) does have a square root, in <Ref to="homology/exact-sequences" hash="complex-numbers" />;</li>
	<li>
		<strong>slopes of curves, and the sums of infinitely many tiny pieces</strong>, which is what calculus is about, in <Ref
			to="cohomology/differential-forms"
		/>;
	</li>
	<li><strong>the logarithm</strong> in <Ref to="cohomology/cochains" />, where a famous old table turns out to be a piece of cohomology.</li>
</ul>

<KeyIdea>
	<p>
		That is the whole bag: four kinds of arithmetic, letters to do it with, and points that have addresses. Every formula in this book can
		be traced back to these, and wherever a step uses something from this chapter, there is a link you can follow. If you ever feel
		that something is missing, it is not you. Go back a few links, and take your time.
	</p>
</KeyIdea>

<Figure title="Four signs, one ring" hint="Choose a sign · then put them together" num="0.2.29">
	<FourSigns />
	{#snippet caption()}
		The four kinds of arithmetic, in glass. Their eight strokes, bent and joined end to end, make a ring. Mathematicians call this
		shape a <em>torus</em>. It will come back in every part of this book, and by then the arithmetic will be about the shape.
	{/snippet}
</Figure>

<p>
	One more thing before we leave, and it is not a piece of mathematics at all. A page of mathematics is not written like a page of a novel, and it is not
	read like one. There are small words in it that mean more than they seem to, and signs that nobody ever reads out to you. The next
	chapter, <Ref to="prelude/reading-math" />, reads them out.
</p>

<h2 id="exercises">Exercises</h2>

<p>Do them with a pencil. If one annoys you, leave it and come back tomorrow; it will still be there.</p>

<Exercise level={1} title="Signs">
	<p>Work out:</p>
	<ol type="a">
		<li>\(4-6+4\)</li>
		<li>\(5-(2-9)\)</li>
		<li>\((-1)^{7}\cdot(-6)\)</li>
		<li>\(|3-8|-|8-3|\)</li>
	</ol>
	{#snippet solution()}
		<ol type="a">
			<li>\(2\). (These are the corners, edges and faces of a pyramid with a triangular base.)</li>
			<li>\(5-(-7) = 12\)</li>
			<li>\((-1)\cdot(-6) = 6\), because \(7\) is odd.</li>
			<li>\(5-5 = 0\). The way there is as long as the way back.</li>
		</ol>
	{/snippet}
</Exercise>

<Exercise level={1} title="Your own trick">
	<p>
		Think of a number. Add \(5\), multiply by \(3\), take away \(9\), divide by \(3\), take away the number you thought of. What do you
		get, and why? Then change the trick so that everybody ends at \(10\).
	</p>
	{#snippet solution()}
		<p>
			With \(n\) for the number: \(n+5\), then \(3(n+5) = 3n+15\), then \(3n+6\), then \(n+2\), and in the end \(2\). To end at \(10\) you could
			simply add \(8\) as a last step. More elegantly, begin by adding \(13\) instead of \(5\): \(3(n+13)-9 = 3n+30\), a third of which is \(n+10\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={1} title="Ages">
	<p>A mother and her daughter are together \(50\) years old. The mother is \(28\) years older. How old is each of them?</p>
	{#snippet hint()}
		<p>Call the ages \(m\) and \(d\). What do the two sentences say as equations? Then add them.</p>
	{/snippet}
	{#snippet solution()}
		<p>
			\(m+d = 50\) and \(m-d = 28\). Adding gives \(2m = 78\), so \(m = 39\) and \(d = 11\). Check: \(39+11 = 50\) and
			\(39-11 = 28\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={1} title="Down the ladder">
	<p>
		Write without exponents: \(3^{-2}\), \(10^{-3}\), \((-2)^{3}\), \(\left(\frac12\right)^{-1}\). Then write \(\frac{2^5\cdot2^{-3}}{2^{2}}\) as a
		single number.
	</p>
	{#snippet solution()}
		<p>
			\(\frac19\); \(\frac1{1000}\); \(-8\); and \(2\), because one divided by a half is two. In the last one the exponents add up:
			\(5-3-2 = 0\), so it is \(2^0 = 1\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Tiles without cutting">
	<p>
		A hall is \(84\) metres long and \(36\) metres wide. It is to be covered with square tiles, all of one size, as large as possible and without
		cutting any. How large are they? Find out by cutting off squares, and check your answer with prime factors.
	</p>
	{#snippet solution()}
		<p>
			\(84 = 2\cdot36+12\), and \(36 = 3\cdot12\) with nothing left over, so the tiles are \(12\) metres wide. In primes:
			\(84 = 2\cdot2\cdot3\cdot7\) and \(36 = 2\cdot2\cdot3\cdot3\). In common they have \(2\cdot2\cdot3 = 12\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="What was on the slate?">
	<p>
		Nobody knows <a href="#hundred">which numbers young Gauss had to add up</a>. One of his biographers, E. T. Bell, gave him harder ones, a hundred numbers, each of them \(198\) greater than the one
		before <Cite k="hayes2006" />:
	</p>
	\[ 81297+81495+81693+\dots+100899 . \]
	<ol type="a">
		<li>What should be on the slate?</li>
		<li>Find a formula for the sum of the first \(n\) odd numbers, \(\sum_{k=1}^n(2k-1)\), in the same way.</li>
	</ol>
	{#snippet hint()}
		<p>Write the row down once more beneath itself, from the last number to the first. What do you notice in each column?</p>
	{/snippet}
	{#snippet solution()}
		<ol type="a">
			<li>
				The first column adds up to \(81297+100899 = 182196\). In the next one the upper number is \(198\) greater and the lower one \(198\) smaller, and so it goes on: all
				hundred columns add up to the same. Twice the sum is \(100\cdot182196\), and the sum is \(9109800\).
			</li>
			<li>
				The row goes from \(1\) to \(2n-1\), and here every column adds up to \(2n\). There are \(n\) columns, twice the sum is \(2n^2\), and the sum is \(n^2\). The
				first \(n\) odd numbers add up to a square.
			</li>
		</ol>
	{/snippet}
</Exercise>

<Exercise level={2} title="Which shape?">
	<p>What do the points look like that pass each test? Make a sketch.</p>
	<ol type="a">
		<li>\(x = 2\), in the plane</li>
		<li>\((x-1)^2+y^2 = 9\)</li>
		<li>\(xy = 0\)</li>
		<li>\(x^2+y^2 = 1\), in space</li>
	</ol>
	{#snippet hint()}
		<p>For (c): when is a product \(0\)? For (d): cut at a height \(z\). Does the test say anything about \(z\)?</p>
	{/snippet}
	{#snippet solution()}
		<ol type="a">
			<li>An upright line, two steps to the right of the origin.</li>
			<li>The points at distance \(3\) from \((1,0)\): a circle of radius \(3\) round that point.</li>
			<li>A product is \(0\) when one factor is: \(x = 0\) or \(y = 0\). These are both axes together, a cross.</li>
			<li>The same circle at every height, so a pipe without ends, a cylinder.</li>
		</ol>
	{/snippet}
</Exercise>

<Exercise level={2} title="Tiling a floor">
	<p>
		At a corner where tiles meet, their angles must add up to \(360^\circ\). Which regular polygons can cover a floor, if all tiles are to be alike and to meet corner to corner?
	</p>
	{#snippet hint()}
		<p>Work out the angle of a regular polygon with \(3, 4, 5, 6\) corners. How many of them fit round a point? What about \(7\) corners and more?</p>
	{/snippet}
	{#snippet solution()}
		<p>
			The angles are \(60^\circ\), \(90^\circ\), \(108^\circ\) and \(120^\circ\). Six triangles, four squares and three hexagons make
			\(360^\circ\); pentagons do not fit, for \(360\) is not a multiple of \(108\). With seven corners or more the angle is larger than \(120^\circ\) and smaller than
			\(180^\circ\), so three are too many and two are not enough. There are only the three. If you leave a gap and close it by folding, you leave the plane,
			and that is how solids are made: see <Ref to="topology/euler-characteristic" />.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="How far to the opposite corner?">
	<p>
		(a) How long is the diagonal through a cube of side \(1\), from one corner to the opposite one? (b) And in four dimensions, from
		\((0,0,0,0)\) to \((1,1,1,1)\)? (c) Are the arrows \((1,2,2)\) and \((2,1,-2)\) perpendicular? How long are they?
	</p>
	{#snippet solution()}
		<p>
			(a) \(\sqrt{1+1+1} = \sqrt3\approx1.73\). (b) \(\sqrt4 = 2\), a round number, though nobody has ever seen this cube. (c) The dot
			product is \(2+2-4 = 0\), so yes. Both have the length \(\sqrt{1+4+4} = 3\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={3} title="Round and round">
	<p>
		A clock \(t\) runs from \(0\) to \(1\). Describe the walk (a) \((\cos 6\pi t, \sin 6\pi t)\), (b)
		\((3\cos 2\pi t, 3\sin 2\pi t)\), (c) \((\cos 2\pi t, -\sin 2\pi t)\). (d) Find a walk that goes once round the circle of radius \(1\) with
		centre \((5,0)\) and starts at \((6,0)\). Does it go round the origin?
	</p>
	{#snippet solution()}
		<p>
			(a) Three times round the unit circle, anticlockwise. (b) Once round the circle of radius \(3\). (c) Once round clockwise, since this is
			the first walk with \(-2\pi t\) in place of \(2\pi t\). (d) \((5+\cos 2\pi t, \sin 2\pi t)\). It stays far to the right and does not
			go round the origin, though it is a closed loop. How to tell such loops from the others by calculating is a question for <Ref
				to="topology/homotopy"
			/>.
		</p>
	{/snippet}
</Exercise>

<h2 id="summary">Summary</h2>

<Recap>
	<ul>
		<li>
			Adding is walking along the number line, multiplying stretches it, and a negative factor turns it round. That is why minus times minus is
			plus, and why an inequality turns when it is multiplied by a negative number. \(|a-b|\) is the distance from \(a\) to \(b\).
		</li>
		<li>
			A letter is a number nobody has looked at. \((a+b)(c+d) = ac+ad+bc+bd\), and so \((a+b)^2 = a^2+2ab+b^2\) and
			\((a-b)(a+b) = a^2-b^2\). In an equation, do the same to both sides. If it contains \(x^2\) as well as \(x\), complete the square.
		</li>
		<li>
			\(a^ma^n = a^{m+n}\), \(a^0 = 1\), \(a^{-n} = \frac1{a^n}\). \((-1)^n\) is a switch between plus and minus. Squares are never negative, and \(\sqrt a\)
			is the root that is not negative.
		</li>
		<li>
			\(x = nq+r\) with \(0\le r\lt n\). Even is \(2k\), odd is \(2k+1\). The \(\gcd\) is found by cutting off squares.
		</li>
		<li>
			Independent choices multiply; \(n\) things have \(n!\) orders and \(\frac{n(n-1)}2\) pairs. \(\Sigma\) adds up what its counter
			brings, and in a sum of differences the middle cancels.
		</li>
		<li>
			A point is a list of numbers, and an equation is a test that some points pass: its shape. \((1-t)a+tb\) walks from \(a\) to \(b\).
		</li>
		<li>
			Walking round a triangle turns you by \(360^\circ\), so its angles add up to \(180^\circ\). In a triangle with a right angle \(a^2+b^2 = c^2\), and from this
			comes every distance.
		</li>
		<li>
			Angles are measured by the way round the unit circle, \(2\pi\) for a whole turn. After the angle \(\theta\) you are at
			\((\cos\theta, \sin\theta)\).
		</li>
	</ul>
</Recap>

<h2 id="further-reading">Further reading</h2>

<FurtherReading items={reading} />
