<script lang="ts">
	import Epigraph from '$lib/components/prose/Epigraph.svelte';
	import Ahead from '$lib/components/prose/Ahead.svelte';
	import KeyIdea from '$lib/components/prose/KeyIdea.svelte';
	import Recap from '$lib/components/prose/Recap.svelte';
	import Exercise from '$lib/components/prose/Exercise.svelte';
	import Figure from '$lib/components/prose/Figure.svelte';
	import Ref from '$lib/components/prose/Ref.svelte';
	import FurtherReading from '$lib/components/prose/FurtherReading.svelte';
	import Cite from '$lib/components/prose/Cite.svelte';
	import History from '$lib/components/prose/History.svelte';
	import PowerLadder from '$lib/figures/prelude/remainders/PowerLadder.svelte';
	import WoundRound from '$lib/figures/prelude/remainders/WoundRound.svelte';
	import WeeksStayWeeks from '$lib/figures/prelude/remainders/WeeksStayWeeks.svelte';
	import StarWalk from '$lib/figures/prelude/remainders/StarWalk.svelte';
	import Primes from '$lib/figures/prelude/remainders/Primes.svelte';
	import EuclidSquares from '$lib/figures/prelude/remainders/EuclidSquares.svelte';
	import Lights from '$lib/figures/prelude/remainders/Lights.svelte';
	import Handshakes from '$lib/figures/prelude/remainders/Handshakes.svelte';
	import SigmaReader from '$lib/figures/prelude/remainders/SigmaReader.svelte';
	import HundredColumns from '$lib/figures/prelude/remainders/HundredColumns.svelte';

	const reading = [
		{
			title: 'The Book of Numbers',
			author: 'John H. Conway and Richard K. Guy',
			url: 'https://link.springer.com/book/9780387979939',
			note: 'Two people who love numbers show their collection: squares that make staircases, primes, choices, numbers that go round and round. Open it anywhere.',
			kind: 'book' as const
		},
		{
			title: 'Algebra',
			author: 'Israel M. Gelfand and Alexander Shen',
			url: 'https://link.springer.com/book/9780817636777',
			note: 'School algebra as a mathematician would want it taught: short, funny, and made of problems that lead to one another. Its pages on powers, sums and polynomials go well with this chapter.',
			kind: 'book' as const
		}
	];
</script>

<Epigraph author="Carl Friedrich Gauss" source="as Sartorius von Waltershausen remembered it (1856), translated from the German">Mathematics is the queen of the sciences, and arithmetic is the queen of mathematics.</Epigraph>

<p class="lead">
	Suppose today is a Tuesday. What day is it in a hundred days? With a little patience you can count it out. And what day is it in
	\(2^{100}\) days? That is a two multiplied by a two, and by a two again, until there are a hundred of them. No calendar goes that far, and
	no patience either. Still, the answer is one of seven words, and before this chapter is half over you will find it in your head.
</p>

<p>
	In <Ref to="prelude/toolkit" /> we drew a line that runs on for ever, and whoever walks along it never comes back. This chapter is about
	everything that does come back: the days of the week, a walk round a ring, a handshake that has been counted twice, a number that
	returns with the opposite sign. It always saves us work, and always for the same reason. What comes back need not be calculated again.
</p>

<Ahead>
	<p>
		Two things in this chapter carry the whole book. To forget full rounds and keep only what is left is our first taste of a
		<strong>quotient</strong>, and homology will be a quotient. And a sum in which <strong>everything in the middle cancels</strong>, so that
		only the ends remain, is how boundaries behave. It is the last sum below.
	</p>
</Ahead>

<!-- ─────────────────────────────────────────────────────────────────── -->
<h2 id="powers">Powers</h2>

<p>
	First we want to know how large our number is. Multiplying is adding the same number again and again. A <dfn>power</dfn> is multiplying by
	the same number again and again:
	\(2^3 = 2\cdot2\cdot2 = 8\), read “two to the power three”. The small raised number, the <dfn>exponent</dfn>, counts the factors.
</p>

<p>
	Put three factors beside four, and you have seven: \(2^3\cdot2^4 = 2^7\). In general, exponents add when powers of the same number are
	multiplied,
</p>

\[ a^m\cdot a^n = a^{m+n} . \]

<p>
	And three packets of four factors each are twelve factors, \((2^4)^3 = 2^{12}\), so that \((a^m)^n = a^{mn}\). This is all we need.
	\(2^{10}\) is \(1024\), a little more than a thousand. A hundred factors are ten packets of ten, \(2^{100} = (2^{10})^{10}\), so we have
	to multiply more than a thousand by itself, ten times over. That makes a number with thirty-one digits. Nobody will ever count so
	many days. The universe has not seen \(2^{43}\) of them yet.
</p>

<p>
	What about the other direction? Climb down. From \(2^3 = 8\) to \(2^2 = 4\) to \(2^1 = 2\), each step to a smaller exponent halves the
	number. Nobody forces us to stop there.
</p>

<Figure title="The ladder of powers" hint="Choose a base · step the exponent down past 0" num="0.3.1">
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
	The powers of \(2\) run away, upwards to numbers with thirty-one digits and downwards to tiny fractions. There is one number whose powers
	do nothing of the kind. Multiplying by \(-1\) is half a turn
	of the number line, so with base \(-1\) the ladder becomes a winding stair, and on every floor the light has changed sides. \((-1)^n\) is \(1\) when \(n\) is
	even and \(-1\) when \(n\) is odd. It comes back every second time, and so it works like a switch: put it in front of something, and it
	decides between plus and minus. From Part III on this book leans on it.
</p>

<p id="squares-are-not-negative">
	A square is never negative, because minus times minus is plus: \((-2)^2 = 4\). (Without the brackets, \(-2^2\) means \(-(2^2) = -4\).
	The square belongs only to the \(2\).) It follows that a sum of squares such as \(x^2+y^2\) can be \(0\) only if every one of them is
	\(0\). This small remark will come in handy surprisingly often.
</p>

<!-- ─────────────────────────────────────────────────────────────────── -->
<h2 id="primes">Remainders</h2>

<p>
	Now for the calendar. Share \(17\) sweets among \(5\) children. Everyone gets \(3\), and \(2\) are left over: \(17 = 5\cdot3+2\). The \(2\) is the
	<dfn>remainder</dfn>. Any whole number \(x\) can be divided by a positive whole number \(n\) like this,
</p>

\[ x = nq + r, \qquad 0\le r\lt n, \]

<p>
	where \(q\) says how many times \(n\) goes into \(x\) and \(r\) what is left over. With the days of the week we do nothing else. The
	week is a ring with seven places, and we wind the number line round it. For a hundred days \(100 = 7\cdot14+2\). After fourteen full rounds
	it is a Tuesday again, and the two steps that are left lead to a Thursday. How many rounds there were makes no difference.
</p>

<Figure title="A hundred days round a week" hint="Wind up more steps · then look at it from above" num="0.3.2">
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
	\(2\cdot9 \equiv 2\cdot2 \pmod 7\). And this is the key to our large number. We need not know it. We only have to know, after every
	doubling, what is left.
</p>

<Figure title="The weeks stay weeks" hint="Wind up the week and double it · then try the powers" num="0.3.3">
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

<h3 id="polynomials">Digits and polynomials</h3>

<p>
	You have been using sums of powers ever since you learned to write numbers. \(365\) means \(3\cdot10^2+6\cdot10+5\), and the digits
	say how many of each power of ten to take. Now put a letter in place of the ten, and you have a <dfn>polynomial</dfn>, \(3x^2+6x+5\): a few
	powers of \(x\), each with a number in front, added up. The numbers in front are its <dfn>coefficients</dfn>. They may be negative too. The
	largest exponent, here \(2\), is its <dfn>degree</dfn>.
</p>

<p>
	Seen like this, an old trick explains itself. Will \(365\) sweets go evenly among nine children? Ten leaves the remainder \(1\) when we divide it
	by \(9\), so a hundred leaves \(1\cdot1 = 1\), and so does every other power of ten. The powers come back at once. Modulo \(9\) we may
	therefore write a \(1\) for each of them, and all that remains of the number is the sum of its digits:
	\(365 \equiv 3+6+5 = 14 \equiv 5 \pmod 9\). Five sweets are left over.
</p>

<p>
	Polynomials are added power by power, and multiplied by opening brackets and collecting what belongs together:
</p>

\[ \begin{aligned} (1+x)(1-x+x^2) &= 1-x+x^2 \\ &\quad{}+x-x^2+x^3 \\ &= 1+x^3 . \end{aligned} \]

<p>
	The first line is \(1\) times the second bracket, the second line is \(x\) times it, and almost everything cancels. Later in the book
	polynomials will carry news about shapes. A knot has one, in <Ref to="homology/knots" />, and so has the surface of a ring: it is
	\(1+2x+x^2\).
</p>

<h3 id="common-divisors">Walks that see everything</h3>

<p id="walks-on-a-ring">
	The doublings came back after three steps, and they had been to only three of the seven days. So when does a walk round a ring come by every
	place? Let us ask it of the simplest walk, with steps that are all of the same size. Take a ring with twelve places and go in steps of
	four. From \(0\) you come to \(4\) and
	to \(8\), and then you are home again. The other nine places never get a visit. In steps of five you come by every one of them. Try the ring of the week
	with its seven places: there every step takes you everywhere.
</p>

<Figure title="Who gets a visit?" hint="Change the ring and the step · watch the star" num="0.3.4">
	<StarWalk />
	{#snippet caption()}
		The walk goes round in steps of one size until it is home. If the greatest common divisor is \(4\), it comes by one place in four.
		The faint stars are the same walk begun somewhere else.
	{/snippet}
</Figure>

<p id="gcd">
	What decides is a number that divides both. A walk in steps of four on a ring of twelve can only ever stand on multiples of four. The
	largest whole number that divides both \(a\) and \(b\) is their <dfn>greatest common divisor</dfn>, written \(\gcd(a,b)\). For
	example \(\gcd(12,4) = 4\) and \(\gcd(12,18) = 6\). If \(\gcd(a,b) = 1\), as for \(12\) and \(5\), the two have no common divisor except \(1\), and we call them
	<dfn>prime to each other</dfn>, though neither need be a prime itself. The walk comes by every place exactly when the ring and the step
	are prime to each other. In <Ref to="foundations/groups" hash="order" /> we take this walk again and prove it.
</p>

<h3 id="taking-apart">Taking a number apart</h3>

<p id="prime-numbers">
	On the ring of the week no step can fail, because nothing divides \(7\) but \(1\) and \(7\) itself. A whole number greater than \(1\) with
	this property is called a <dfn>prime</dfn>: \(2, 3, 5, 7, 11, 13, \dots\) Every other
	whole number from \(4\) on can be broken into primes, \(60 = 2\cdot2\cdot3\cdot5\), and however you go about it, you end with the same ones. (That takes a proof. The tool for it is a <Ref to="foundations/groups" hash="lem-gcd">lemma about clocks</Ref>.) The number \(1\) is not counted as a prime. If it were, \(60\) could be broken up in endlessly many ways, with as many
	\(1\)s as you please.
</p>

<Figure title="What a number is made of" hint="Tap a tile · then try the number with blocks" num="0.3.5">
	<Primes />
	{#snippet caption()}
		Every number lights up the tiles that divide it, and for a prime only two of them shine. In blocks a prime is one long row and no other rectangle.
		Sixty blocks make several rectangles, and whichever you begin with, they come apart into two, two, three and five.
	{/snippet}
</Figure>

<p id="euclid">
	Once two numbers have been taken apart, their greatest common divisor can be read off. \(12 = 2\cdot2\cdot3\) and \(18 = 2\cdot3\cdot3\)
	have \(2\cdot3 = 6\) in common. But taking apart is hard work. For numbers with hundreds of digits nobody knows a fast way, and secrets are
	kept on the internet because nobody knows one. The surprise is that the \(\gcd\) does not need it. Euclid had a wonderful
	idea more than two thousand years ago, and it can be done with paper and scissors.
</p>

<Figure title="Cutting off squares" hint="Cut again and again · then look at the rods" num="0.3.6">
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

<p id="lcm">
	One question about rounds is still open. When two of them have different lengths, when do they come home together? If one bus leaves every
	\(4\) minutes and another every \(6\), and they have just left together, they will leave together again after \(12\) minutes, not
	\(24\). The smallest positive number that both \(a\) and \(b\) divide is their <dfn>least common multiple</dfn>.
</p>

<p>
	And sometimes a round comes home earlier than one expects. Wind a thread evenly around a torus, the surface of a ring, \(6\) times one way
	and \(4\) times the other. It closes up too early, and it takes \(2\) threads to do the job, because \(\gcd(6,4) = 2\). In <Ref
		to="homology/knots"
		hash="torus-knots"
	/> we turn such threads into ropes, and most of them are knotted.
</p>

<!-- ─────────────────────────────────────────────────────────────────── -->
<h2 id="counting">Counting</h2>

<p id="lights">
	The number \(2^{100}\) did not come out of the blue. It counts something. A light is off or on. Put a second one next to it. Whatever the first one does, the second can be off or on, and so the list of all the ways has
	become twice as long. Every new light doubles it again, and a hundred lights can be set in \(2^{100}\) ways. The list also has a shape. With one light it is the two ends of a line, with two the corners of a
	square, with three the corners of a cube. And with four?
</p>

<Figure title="The shape of a list" hint="Add a light · switch them · look at the shape" num="0.3.7">
	<Lights />
	{#snippet caption()}
		All the ways to set up to four lights. Every way is a corner of the shape, and every edge switches one light. Stood on one corner, the cube sorts its
		corners by how many lights are on: \(1, 3, 3, 1\).
	{/snippet}
</Figure>

<p>
	Behind this is the first rule of counting: <strong>when choices do not depend on each other, their numbers multiply.</strong> Three shirts
	and four pairs of trousers make \(3\cdot4 = 12\) outfits, and a coin tossed five times has \(2^5 = 32\) possible results.
</p>

<p id="factorial">
	Sometimes a choice does leave its mark on the next. In how many ways can three books stand on a shelf? For the first place there
	are \(3\) books to choose from, for the second only \(2\) are left, and the last book has no choice: \(3\cdot2\cdot1 = 6\). For \(n\) books it is
	\(n\cdot(n-1)\cdots2\cdot1\), written \(n!\) and read “\(n\) factorial”. So \(4! = 24\) and \(5! = 120\). An empty shelf can be arranged in one way, by doing nothing, and so \(0! = 1\).
</p>

<p>
	The difficulty in counting is hardly ever to find everything. It is that things come back and get counted again. Take a party at which
	everybody shakes hands with everybody else, once. If \(7\) people are there, how many handshakes is that?
</p>

<Figure title="Handshakes" hint="Choose a guest · count the hands" num="0.3.8">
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
	\(\binom73 = \binom74\). (The same happens with six candles on a cake in <Ref to="prelude/reading-math" hash="choose-four" />, and there you can watch it.) We shall need these numbers when we count the corners, edges and triangles of a shape made of simplices: any
	two corners of a pyramid with a triangular base are joined by an edge, just as any two guests shake hands.
</p>

<p>
	You have met some of them already. Each of the eight blocks of <Ref to="prelude/toolkit" hash="cubes-of-sums">the cut cube</Ref> measures \(a\) or \(b\) in each
	of its three directions. There is one way to choose \(b\) in none of them, there are three ways to choose it in one, three ways to choose it in
	two, and one way to choose it in all three: \(\binom30, \binom31, \binom32, \binom33\) are \(1, 3, 3, 1\). The cube of the three lights, standing on
	one corner, has the same numbers, floor by floor.
</p>

<h3 id="sigma">The sign Σ</h3>

<p>
	The staircase of the handshakes had six steps, and we could write them all down. Usually sums get longer than that. Instead of
	\(1^2+2^2+3^2+\dots+100^2\) one writes
</p>

\[ \sum_{k=1}^{100} k^2 , \]

<p>
	read “the sum of \(k\) squared, for \(k\) from \(1\) to \(100\)”. The sign \(\Sigma\) is a Greek capital S, for “sum”. Below it stand the
	name of the counter and its first value, above it the last value, and to the right what is to be added. It is an instruction for
	a patient clerk: put \(k = 1\) and write down the result, put \(k = 2\) and write down the result, and so on; then add up everything you
	have written.
</p>

<Figure title="Reading a sum" hint="Choose what is added · let the counter run" num="0.3.9">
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
	\(\sum_{k=0}^{n-1} a_k\) are the same sum. A big \(\prod\) is read in the same way, and multiplies instead of adding.
</p>

<p id="hundred">
	The best known of all sums is \(\sum_{k=1}^{100}k = 1+2+3+\dots+100\). It is a staircase with a hundred steps, and <a href="#staircase">we know what to do with a
	staircase</a>. Put the same one upside down on top of it. The column with \(1\) gets \(100\) more, the column with \(2\) gets \(99\) more, and now all of them are
	\(101\) high.
</p>

<Figure title="From one to a hundred" hint="Turn the staircase over · choose a column" num="0.3.10">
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
	The last sum is the one to remember. In \((a_1-a_0)+(a_2-a_1)+(a_3-a_2)\) each number in the middle comes once with a plus and comes back
	once with a minus. So they all cancel, and only the two ends survive: \(a_3-a_0\). If you know how high a path is at its start and at its end, you
	know how much it climbs, and nobody needs to add up the steps. If you were to keep one sentence of this chapter in mind for the
	rest of the book, take this one. What happens in the middle cancels, and what is left is at the boundary.
</p>

<KeyIdea>
	<p>
		What comes back need not be calculated again. Full rounds round a ring may be forgotten, what has been counted twice is divided by two,
		and what returns with the opposite sign cancels.
	</p>
</KeyIdea>

<p>
	In all of this our numbers have counted something: days, sweets, handshakes, steps. In the next chapter they get a new occupation. They will
	tell us where something is. A single gold point among a great many, and you want to describe it to somebody on the telephone: that is where
	<Ref to="prelude/addresses" /> begins.
</p>

<h2 id="exercises">Exercises</h2>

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

<Exercise level={2} title="Another calendar question">
	<p>
		Today is a Monday. (a) What day is it in \(3^{100}\) days? (b) Does \(2^{100}\) leave a remainder when it is divided by \(3\)? Which one?
	</p>
	{#snippet hint()}
		<p>Write down what the powers \(3, 3^2, 3^3, \dots\) leave after division by \(7\), until they come back. For (b), \(2 \equiv -1 \pmod 3\).</p>
	{/snippet}
	{#snippet solution()}
		<p>
			(a) The remainders are \(3, 2, 6, 4, 5, 1\), and then they start again. So six steps are a round, \(100 = 6\cdot16+4\), and
			\(3^{100}\equiv3^4\equiv4 \pmod 7\). Four days after a Monday it is a Friday. Unlike the doublings, this walk comes by every day but
			today. (b) Since \(2\equiv-1\), also \(2^{100}\equiv(-1)^{100} = 1 \pmod 3\). The remainder is \(1\).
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

<h2 id="summary">Summary</h2>

<Recap>
	<ul>
		<li>
			\(a^ma^n = a^{m+n}\), \((a^m)^n = a^{mn}\), \(a^0 = 1\), \(a^{-n} = \frac1{a^n}\). \((-1)^n\) is a switch between plus and minus, and
			squares are never negative.
		</li>
		<li>
			\(x = nq+r\) with \(0\le r\lt n\). Two numbers with the same remainder are congruent modulo \(n\), and one may calculate with the
			remainders alone. That is how one finds the day in \(2^{100}\) days. Even is \(2k\), odd is \(2k+1\).
		</li>
		<li>
			A walk in equal steps comes by every place of a ring exactly when ring and step are prime to each other. The \(\gcd\) is found by cutting
			off squares, without knowing the primes.
		</li>
		<li>
			Independent choices multiply; \(n\) things have \(n!\) orders and \(\frac{n(n-1)}2\) pairs. What has been counted several times is divided
			by how often.
		</li>
		<li>
			\(\Sigma\) adds up what its counter brings, and in a sum of differences the middle cancels.
		</li>
	</ul>
</Recap>

<h2 id="further-reading">Further reading</h2>

<FurtherReading items={reading} />
