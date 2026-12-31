<script lang="ts">
	import Epigraph from '$lib/components/prose/Epigraph.svelte';
	import Ahead from '$lib/components/prose/Ahead.svelte';
	import Warning from '$lib/components/prose/Warning.svelte';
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

	const reading = [
		{
			title: 'Algebra',
			author: 'Israel M. Gelfand and Alexander Shen',
			url: 'https://link.springer.com/book/9780817636777',
			note: 'School algebra as a mathematician would want it taught: short, funny, and made of problems that lead to one another. If you want to make this chapter your own, work through this one.',
			kind: 'book' as const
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
	journey needs a handful of things that people usually learn at school and then, quite sensibly, forget. There are not many of them,
	and every one can be made from adding, subtracting, multiplying and dividing. So before we set out, we pack.
</p>

<p>We pack in five short chapters, and each of them follows one question:</p>

<ul>
	<li>
		<strong>Numbers and Letters</strong>, this one: what does it take to make subtraction always possible, and what can a single letter
		do?
	</li>
	<li><Ref to="prelude/remainders" />: what day is it in \(2^{100}\) days?</li>
	<li><Ref to="prelude/addresses" />: how do you say exactly where a point is?</li>
	<li><Ref to="prelude/distance" />: how far apart are two points, if all you know is their addresses?</li>
	<li>
		<Ref to="prelude/circle" />: you have been walking round a circle. Where are you now, and how often have you been round?
	</li>
</ul>

<p>
	All this is a review, and it is meant to be one. After it come three chapters about the language, beginning with <Ref to="prelude/reading-math" />, and
	then the foundations begin. There we stop looking back and start to build.
</p>

<p>
	The five chapters are a bag, not a road. Nobody has to carry all of it before setting out. If school is long ago, or still going on, take
	your time and play with every picture. If you know most of this, read the parts you want and leave the rest. And whenever a later
	chapter needs something from the bag, a link will bring you back to the right pocket. To find out what you already carry, here are twelve
	small questions, one for each pocket. They are not an exam. Think of an answer, turn the card, and tick what you knew. Where you did
	not, the link at the foot of the card takes you to the place where it is explained.
</p>

<Figure title="What is in your bag already?" hint="Think, then tap a card · tick what you knew" num="0.2.1">
	<PackingList />
	{#snippet caption()}
		Twelve questions, twelve pockets, in five chapters. If all twelve are ticked, go straight on to <Ref to="prelude/reading-math" />. If
		none is, you are in the right place: nothing here uses anything that has not been explained before it.
	{/snippet}
</Figure>

<Ahead>
	<p>
		None of this is homology yet, but homology is made of it. When we ask in Part III whether a chain of edges closes up, the answer
		comes from <strong>signs that cancel</strong>. How many independent loops a shape has comes out of a few <strong>equations</strong>,
		solved just as in this chapter. And we do all this once for every shape there is, because we write it with <strong>letters</strong>.
	</p>
</Ahead>

<!-- ─────────────────────────────────────────────────────────────────── -->
<h2 id="signs">Numbers on a line</h2>

<p>
	The numbers we count with, \(1, 2, 3, \dots\), have a weakness. You can add any two of them, or multiply them, and you always get
	another one. But try to undo it. You have three coins and owe five: what is \(3-5\)? You have three pizzas for four people: what is
	\(3\div4\)? Neither answer is among the numbers we count with. People wanted an answer all the same, and so they made new numbers. We do
	it once more, quickly: first for dividing, then for subtracting.
</p>

<p>
	For dividing there are fractions. The fraction \(\frac ab\) is simply the answer to \(a\) divided by \(b\), and three pizzas for four
	people are \(\frac34\) for each. To multiply two fractions, multiply the tops and multiply the bottoms:
	\(\frac23\cdot\frac57 = \frac{10}{21}\). To add them, first cut both into pieces of the same size:
	\(\frac12+\frac13 = \frac36+\frac26 = \frac56\).
</p>

<p id="fractions">
	Dividing by a fraction is the part one forgets. How often does a quarter fit into \(3\)? Four times into each whole, so twelve times:
	\(3\div\frac14 = 3\cdot4 = 12\). In general, dividing by a fraction is multiplying by the same fraction upside down,
	\(\frac ab\div\frac cd = \frac ab\cdot\frac dc\). One gap remains, and nobody can close it. Nothing can be divided by \(0\), since no
	number of nothings makes \(6\). Whenever something stands under a fraction bar in this book, we make sure that it is not \(0\).
</p>

<p>
	For subtracting, draw a straight line. Mark a point on it and call it \(0\); mark another, one step to the right, and call it \(1\). Going on in
	equal steps you meet \(2\), \(3\), \(4\), and the fractions lie in between, \(\frac12\) half-way from \(0\) to \(1\). This is the
	<dfn>number line</dfn>. It also goes on to the left of \(0\), and there live the <dfn>negative numbers</dfn>: \(-1\) is one step to
	the left, \(-2\) two steps. You know them from winter temperatures, from the buttons for the basement in a lift, and from what you
	owe a friend. It is as if a mirror stood at \(0\): every number has its image on the other side, just as far away, and the two together
	make nothing, \(3+(-3) = 0\).
</p>

<p>
	On the line, adding is walking. To work out \(a+b\), stand at \(a\) and walk \(b\) steps, to the right if \(b\) is positive, to the
	left if \(b\) is negative. Subtracting \(b\) is the same walk in the other direction, so \(a-b\) and \(a+(-b)\) are the same number.
	And now \(3-5\) has an answer. Three steps to the right and five back, and you stand at \(-2\): two coins short. Longer sums work in the
	same way, \(8-12+6 = 2\): eight steps to the right, twelve back, six forward. (That sum is not chosen at random. It is the count of the
	cube’s corners, edges and faces from the last chapter.) Subtracting a negative number is walking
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
	So subtraction always has an answer now. But new numbers bring new questions. What is \((-3)\cdot(-4)\)? We cannot simply choose. To
	see why, look at what multiplying does to the whole line at once. Multiply every number by \(2\), and the line is stretched to twice its
	length with \(0\) held still. Multiply by \(\frac12\), and it shrinks. And multiply by \(-1\)? Then \(1\) goes to \(-1\), \(2\) goes to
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
	is \(|a-b|\) steps, and the order does not matter. From \(-3\) to \(2\), for instance, it is \(|2-(-3)| = 5\). So on a line two numbers are
	enough to say how far apart two places are. Off the line, on a sheet of paper, the same question needs a chapter to itself, <Ref
		to="prelude/distance"
	/>.
</p>

<!-- ─────────────────────────────────────────────────────────────────── -->
<h2 id="letters">Letters for numbers</h2>

<p>
	We have just said things about <em>all</em> numbers: that taking \(b\) away is the same as adding \(-b\), and that a negative factor
	turns the line round. How can anybody be sure of all of them? There is no end of numbers, and nobody can try every one. Here is how it is
	done. Think of a number, and keep it to yourself. Then do what the figure asks, one step at a time. At the end it will tell you your
	answer.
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
	One step of the trick deserves a second look. Twice \(n+3\) is \(2n+6\), and not \(2n+3\). Why? Pack three boxes, each with \(b\) apples
	and \(c\) pears, and you have packed \(3b\) apples and \(3c\) pears. So \(3(b+c) = 3b+3c\), and with any number in place of \(3\)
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
	Keep the numbers \(1, 3, 3, 1\) in mind. They come back in the next chapter, when we <Ref to="prelude/remainders" hash="choose">count choices</Ref>.
</p>

<p>
	One thing to keep at the back of the bag. For numbers \(ab\) and \(ba\) are the same. Later we multiply other things, turns of a
	triangle for instance, and there the order can matter. Brackets still open in the same way, as long as whatever stood on the left
	stays on the left.
</p>

<!-- ─────────────────────────────────────────────────────────────────── -->
<h2 id="equations">Equations</h2>

<p>
	So far the letter could be any number, and what we said about it was true for every one of them. Now we turn the question round. We know
	what comes out, and we want to know which number is in the box. An <dfn>equation</dfn> says that two things are equal, and with a letter
	in it, it can be a riddle: for which number is this true? Take \(3x+2 = x+8\). Three boxes and two pebbles weigh as much as one box and
	eight pebbles, and all boxes are alike. How many pebbles are in a box?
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

<p>
	Here the new numbers earn their place. Every step on the balance undoes something: taking away undoes adding, and dividing undoes
	multiplying. Because we can always subtract now, and divide by everything except \(0\), a riddle of this kind does not get stuck.
	In pebbles \(2x+9 = 3\) has no answer, for nobody can take nine pebbles from three. On the line it has one: \(2x = -6\), and so
	\(x = -3\).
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
	\(4\), by \(12\) and \(-2\), and by infinitely many other pairs. On a sheet of paper one can <Ref to="prelude/addresses" hash="equations-as-shapes">see all of them at once</Ref>.
</p>

<p id="inequalities">
	A statement with \(\lt\) or \(\le\) is called an <dfn>inequality</dfn>, and the balance almost works for it too. You may add the same
	number to both sides, and you may multiply both sides by the same <em>positive</em> number. But a negative factor turns the line
	round, as we saw, and then left and right change places. From \(2\lt3\) we get \(-2 > -3\). So: when you multiply or divide an
	inequality by a negative number, turn the sign as well.
</p>

<h3 id="completing-the-square">Completing the square</h3>

<p>
	There is one kind of riddle with which the balance does get stuck, and it is as old as algebra. The secret number and its square are both
	in it: \(x^2+10x = 39\). Taking the same away from both sides does not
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
		the book. Our riddle \(x^2+10x = 39\) is his, and in his book it is a sentence <Cite k="rosen1831" />. How that sentence shrank, for eight hundred years, until it
		was a formula is told in <Ref to="prelude/reading-math" hash="sentence" />.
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
		cross <Cite k="kasir1931" />. That an equation can be a shape we shall see in <Ref to="prelude/addresses" />. No likeness of either man has come down to us. Both faces here are imagined.
	</p>
</History>

<p>
	So this is what it takes. To subtract whenever we like, we need numbers on the other side of zero, and once they are there, they leave us
	no choice in how to multiply them. And one letter is enough to speak about all numbers at once, or to ask for the one we do not know.
</p>

<p>
	The line we have drawn runs on for ever in both directions, and whoever walks along it in equal steps never comes back. Much of the world
	is not like that. After Sunday comes Monday, and after twelve o’clock comes one. What becomes of arithmetic when the line is wound round a
	ring? <Ref to="prelude/remainders" /> finds out, and it begins with a question about the calendar that no calendar can answer.
</p>

<h2 id="exercises">Exercises</h2>

<p>Do them with a pencil. If one annoys you, leave it and come back tomorrow; it will still be there.</p>

<Exercise level={1} title="Signs">
	<p>Work out:</p>
	<ol type="a">
		<li>\(4-6+4\)</li>
		<li>\(5-(2-9)\)</li>
		<li>\((-2)\cdot(-3)\cdot(-1)\)</li>
		<li>\(|3-8|-|8-3|\)</li>
	</ol>
	{#snippet solution()}
		<ol type="a">
			<li>\(2\). (These are the corners, edges and faces of a pyramid with a triangular base.)</li>
			<li>\(5-(-7) = 12\)</li>
			<li>\(-6\). The first two factors turn the line round twice, the third once more.</li>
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

<Exercise level={2} title="Two more corners">
	<p>Complete the square and find both answers: (a) \(x^2+6x = 16\), (b) \(x^2-4x = 5\).</p>
	{#snippet hint()}
		<p>Halve the number in front of \(x\), and square the half. In (b) the half is \(-2\); its square is not negative.</p>
	{/snippet}
	{#snippet solution()}
		<p>
			(a) Add \(9\) on both sides: \((x+3)^2 = 25\), so \(x+3\) is \(5\) or \(-5\), and \(x = 2\) or \(x = -8\). (b) Add \(4\):
			\((x-2)^2 = 9\), so \(x-2\) is \(3\) or \(-3\), and \(x = 5\) or \(x = -1\). Check them: \(4+12 = 16\), \(64-48 = 16\), \(25-20 = 5\),
			\(1+4 = 5\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={3} title="Two equals one">
	<p>
		Here is a proof that \(2 = 1\). Take two numbers that are equal, \(a = b\). Multiply both sides by \(a\): \(a^2 = ab\). Take \(b^2\)
		away: \(a^2-b^2 = ab-b^2\). Take out a common factor on each side: \((a-b)(a+b) = (a-b)\,b\). Cancel it: \(a+b = b\). With
		\(a = b = 1\) this says \(2 = 1\). Where is the mistake?
	</p>
	{#snippet hint()}
		<p>Put \(a = b = 1\) into every line. Which is the last one that is still true?</p>
	{/snippet}
	{#snippet solution()}
		<p>
			The lines say \(1 = 1\), then \(0 = 0\), then \(0\cdot2 = 0\cdot1\), and all of that is true. The next one says \(2 = 1\). So the mistake
			is in the cancelling. What was cancelled is \(a-b\), and since \(a = b\), this factor is \(0\), the only one that must not be
			cancelled.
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
			A letter is a number nobody has looked at. What is done with it is done for all numbers at once. \((a+b)(c+d) = ac+ad+bc+bd\), and so
			\((a+b)^2 = a^2+2ab+b^2\) and \((a-b)(a+b) = a^2-b^2\).
		</li>
		<li>
			In an equation, do the same to both sides. You may cancel any factor except \(0\). If the equation contains \(x^2\) as well as \(x\),
			complete the square, and expect two answers.
		</li>
	</ul>
</Recap>

<h2 id="further-reading">Further reading</h2>

<FurtherReading items={reading} />
