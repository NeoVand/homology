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
	import ShrinkingSentence from '$lib/figures/prelude/reading-math/ShrinkingSentence.svelte';
	import HenOnPage from '$lib/figures/prelude/reading-math/HenOnPage.svelte';
	import EyesOnPage from '$lib/figures/prelude/reading-math/EyesOnPage.svelte';
	import ThreeKinds from '$lib/figures/prelude/reading-math/ThreeKinds.svelte';
	import Cake from '$lib/figures/prelude/reading-math/Cake.svelte';
	import HouseOfWindows from '$lib/figures/prelude/reading-math/HouseOfWindows.svelte';
	import Paper from '$lib/figures/prelude/reading-math/Paper.svelte';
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
			title: 'Earliest Uses of Various Mathematical Symbols',
			author: 'Jeff Miller',
			url: 'https://mathshistory.st-andrews.ac.uk/Miller/mathsym/',
			note: 'Who used which sign first, and where, with pictures of many of the old pages. Look up any symbol of this book.',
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
	Would you like tea or coffee? If you say “yes” at home, nobody brings you anything. On a page of mathematics “yes” is a perfectly good answer. There, <em>or</em> means at least one of the two, and if you would
	like both, that is fine as well. It is not because mathematicians are difficult, or at least it is not only that. When we talk, we guess what the other one means, and if we guess wrong, we ask. On a page there is nobody to ask. So
	people have agreed on what every word and every sign means, down to the smallest ones.
</p>

<p>
	That has a price, and if you have ever opened a mathematics book, you know it. A page of a novel takes you two minutes. A page of this can take you an hour, and nobody ever tells you whether that is normal, or what you are supposed to do in
	that hour. So let us find out, and let us do it with the hardest line we can get. It is the one that this whole book is heading for, and in the first chapter you were allowed not to understand it:
</p>

\[ H_n(X) = \ker\partial_n/\im\partial_{n+1} . \]

<p>
	It is not longer than a phone number. Try to say it aloud. \(H\), and something small, of \(X\), equals, and there most people are stuck. After that comes something that begins like the word <em>kernel</em>, and a six that has fallen over. Think of it
	as a house at night. Behind every window there is a meaning, and nearly all of them are dark. People have been building on this house for more than four hundred years, and most of them never met. At the end of the chapter you will switch on the lights, one
	after the other, and read the line from the first sign to the last.
</p>

<p>
	The bag is packed, and what is still missing weighs nothing. So far we have talked the way people talk. From the next chapter on we make new things, and words are all they are made of. Then it matters exactly what a small word like “or”, “if” or
	“every” promises. (Nobody learns a phrasebook by heart. Read this one once, and come back whenever a sign or a sentence stops you.)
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

<h2 id="sentence">A formula is a sentence that somebody has shortened</h2>

<p>
	We begin in Baghdad, twelve hundred years ago. You have met al-Khwarizmi and <Ref to="prelude/toolkit" hash="completing-the-square">his riddle</Ref>. In the book that gave algebra its name there is not a single formula. There is a sentence instead: a square and ten of
	its roots are equal to thirty-nine. And then, for eight hundred years, that sentence shrinks. Walk along with it.
</p>

<Figure title="One sentence, eight hundred years" hint="Step from page to page · then put the words back" num="0.7.1">
	<ShrinkingSentence />
	{#snippet caption()}
		At every station you see the page on which a sign was born, and what is left of the sentence. The pages are real; only the lines of Descartes are set anew. Then comes the way back. The last picture is al-Khwarizmi’s own drawing, the one that you
		laid out with tiles in <Ref to="prelude/toolkit" hash="completing-the-square">Figure 0.2.7</Ref>.
	{/snippet}
</Figure>

<p>
	That took eight hundred years, and it is still the same sentence <Cite k="cajori1928,miller-earliest" />. This is the first thing to know about reading a formula. It is not a picture, and it is not a secret code. It is a sentence that somebody has shortened. It even has a verb, the equals
	sign. So you do the opposite of what they did: you put the words back, one after the other, and you say them aloud. “Something times itself, plus ten times the same thing, makes thirty-nine.” As soon as you say it like that, it is a riddle, and you can solve it on a walk.
</p>

<History title="No two things can be more equal" people="recorde">
	<p>
		Robert Recorde was a doctor from Wales, and in 1557 he had had enough of writing “is equal to”. “To avoid the tedious repetition of these words”, says the page in the figure (in his spelling: “to auoide the tediouse repetition of these woordes”), he sets a pair of
		parallel lines of one length, “because no two things can be more equal” <Cite k="recorde1557" />. It is such a good idea that for the next sixty years nobody else printed it <Cite k="cajori1928" />. Others wrote two upright lines, or the letters <em>ae</em>, for
		<em>aequalis</em>, and that went on into the eighteenth century <Cite k="oconnor-robertson-recorde" />. No portrait of him is known; this one is imagined.
	</p>
</History>

<p>Not everybody was happy about the signs.</p>

<History title="The scab and the hen" people="hobbes,wallis">
	<p>
		In 1656 the philosopher Thomas Hobbes went through the books of John Wallis, professor of geometry at Oxford, who had filled them with the new signs. The one on conic sections was “so covered over with the scab of symbols”, Hobbes wrote, “that I had not the patience to examine
		whether it be well or ill demonstrated”. And when he was through with all of them, he had found in them no knowledge of anything, “but only of certain characters, as if a hen had been scraping there” <Cite k="hobbes1656" />.
	</p>
	<HenOnPage>Half a page from Wallis’s <em>Arithmetica Infinitorum</em>, 1656. The page is real, the hen is ours.</HenOnPage>
</History>

<p>
	So if you have ever felt like that in front of a page, you are in very good company. But the hen has won, and there is a good reason for it. A long sentence you have to keep in your head. A formula lies there on the paper, and you can take it apart and
	calculate with it. Try to add twenty-five to both sides of a sentence.
</p>

<h2 id="left-out">What is left out on purpose</h2>

<p>
	That is one reason for the hour. A single line can hold as much as half a page of ordinary writing, and nothing is said twice. In a novel the rain, the coat and the bad mood all come back. Here nothing comes back. If you have missed a line, you have
	missed it.
</p>

<p>
	And there is a second reason. A page leaves things out, and it does so on purpose. Here is a very short one about the riddle that you know. First let your eye run down the four lines, as it would in a novel. Then read them the other way.
</p>

<Figure title="Where mathematicians look" hint="Choose a way of reading · step from line to line" num="0.7.2">
	<EyesOnPage />
	{#snippet caption()}
		The page is the same both times. On the way that was recorded, every jump back is a question, and the answer goes into the margin with a pencil. (The way of the eye is an example, drawn after the researchers’ description; it is not one of their measurements.)
	{/snippet}
</Figure>

<p>
	Matthew Inglis and Lara Alcock, two researchers in England, have recorded where people look when they read a proof. You might expect that mathematicians go straight down the page, only faster. But compared with beginners they are the ones whose eyes keep
	jumping, back to the line before and forward again <Cite k="inglis-alcock2012" />. They are asking all the time: how did we get from there to here? So the people who are good at this do not race through it. They go back more often. If a page takes you an hour,
	you are not slow. That is how much there is on the page.
</p>

<History title="Thus it plainly appears" people="bowditch,laplace">
	<p>
		Nathaniel Bowditch from Salem in Massachusetts knew all about it. He had taught himself mathematics, and on his last voyage, in 1802, when he was in command of a merchant ship, he read one of the heaviest books of his time: the <em>Mécanique céleste</em>, in which Pierre-Simon
		Laplace explains how the planets and the moon move. “I never came across one of Laplace’s ‘Thus it plainly appears’,” he said, “without feeling sure that I have hours of hard work before me to fill up the chasm and find out and show how it plainly
		appears” <Cite k="cajori1890" />. He translated four volumes of it and filled in everything that was missing, and the book came out twice as long <Cite k="oconnor-robertson-bowditch" />.
	</p>
</History>

<p>So why does not everybody simply write down everything? Well, two people have tried.</p>

<History title="One plus one, in volume two" people="whitehead,russell">
	<p>
		Alfred North Whitehead and Bertrand Russell wanted to leave out nothing at all. In their <em>Principia Mathematica</em>, one plus one equals two is proved in the second volume. And right below it, it says: “The above proposition is occasionally
		useful” <Cite k="whitehead-russell1912" loc="✱110·643" />.
	</p>
</History>

<p>
	So the gaps are not there to annoy you. They are there so that you can still see the thought. But somebody has to fill them, and that is you. That is what the pencil is for. (“Clearly” and “it is easy to see” mean: check this yourself.)
</p>

<p>
	This book will do its share. A word with dots under it tells you its meaning when you hover over it or tap it, the figures are there to be played with, and every exercise keeps its solution
	folded away until you have made an honest attempt of your own.
</p>

<h2 id="building-blocks">Three kinds of sentences</h2>

<p>
	But what are they looking for when they go back? That depends on what the sentence is for. There are three kinds that you will meet on every page, and each of them wants something else from you. You have seen all three of them already, at night, beside <Ref
		to="prelude/circle"
		hash="once-round">a pond</Ref
	>.
</p>

<Figure title="A name, a promise, a reason" hint="Choose a kind of sentence · try the examples · pull the path" num="0.7.3">
	<ThreeKinds />
	{#snippet caption()}
		A definition gives something a name: look for an example. A theorem makes a promise, and it has two halves: ask what is needed, and what you get. A proof says why the promise is kept: look for the reason. (The winding number gets a definition with all the details in <Ref
			to="topology/homotopy"
			hash="def-winding-number"
		/>.)
	{/snippet}
</Figure>

<p>
	In a book each of them has a word at the top that tells you which one it is, and in this book also a colour of its own. The other words that you will find there are relatives of these three.
</p>

<ul>
	<li>
		A <strong>proposition</strong> is a theorem of medium importance. A <strong>lemma</strong> is a stepping stone, proved mainly because it helps to prove something else, so look ahead to where it is used. A <strong>corollary</strong> is a quick consequence of a theorem just
		proved. The words describe how important a result is, not what kind it is: all of them are true statements with proofs.
	</li>
	<li>
		An <strong>example</strong> is a thing that satisfies a definition, and a <strong>non-example</strong> is one that does not. A <strong>remark</strong> is a comment, and on a first reading you may skip it.
	</li>
	<li>
		A <strong>conjecture</strong> is something else altogether: a promise for which nobody has found the reason yet. Conjectures get <a href="#conjectures">a section of their own</a> below, and those of the whole book are together on the page of
		<a href={href('/problems/')}>open problems</a>.
	</li>
</ul>

<p>
	And at the end of a proof there is a small square, ∎. It means that you can breathe again. (Paul Halmos brought it into mathematics. It came from popular magazines <Cite k="miller-earliest" />.)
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
	\(-4 = 2\cdot(-2)\). And \(0\)? In 1972 Betty Lichtenberg reported what happened when future teachers were asked whether zero is an even number. About two out of three said no <Cite k="lichtenberg1972" />. Now you could discuss that for a whole evening. Or you read the definition:
	\(0 = 2\cdot0\), and \(0\) is an integer. So zero is even, and everybody can go home. A definition cannot be right or wrong, and you do not have to believe it. But it can end an argument.
</p>

<p>
	With \(7\) the test gets interesting. The equation \(7 = 2k\) does have a solution, \(k = 3.5\), but \(3.5\) is not an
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
	Most theorems have the shape “<em>if</em> [hypotheses], <em>then</em> [conclusion]”. The hypotheses are what is needed; the conclusion is what you get. You can take a theorem apart this way even when you do not understand its words. Here is one
	from topology. (\(f\colon X\to Y\) is read “\(f\) from \(X\) to \(Y\)”, and \(f(X)\) is read “\(f\) of \(X\)”.)
</p>

<Theorem>
	<p>If \(f\colon X\to Y\) is continuous and \(X\) is compact, then \(f(X)\) is compact.</p>
</Theorem>

<p>
	You do not yet know what “continuous” or “compact” mean (that is <Ref to="topology/spaces" />), yet you can already say: there
	are two hypotheses, “\(f\) is continuous” and “\(X\) is compact”, and one conclusion, “\(f(X)\) is compact”. Before you can use a
	theorem, you must check <em>all</em> of its hypotheses. They are not small print. The whole promise hangs on them, as the next page will show.
</p>

<h2 id="one-page">One whole page, read together</h2>

<p>So let us do it once, with a whole page. One theorem, one proof, and that is all.</p>

<Theorem id="thm-cake">
	<p>
		Let \(n\) points be given on a circle, and let each of them be joined to every other one by a straight line. If no three of these lines meet in one point inside the circle, then they divide the disk into \(1+\binom n2+\binom n4\) pieces.
	</p>
</Theorem>

<Proof>
	<p>
		Draw the lines one after the other. Every line adds one piece, and every crossing adds one more. There are \(\binom n2\) lines, since every line belongs to two of the points, and there are \(\binom n4\) crossings, since every crossing belongs to four of them.
	</p>
</Proof>

<p>
	It begins with the word <em>let</em>, and that is like the programme at the theatre: it tells you who is going to be on the stage. Here it is \(n\) points on a circle, and a straight line from each of them to every other one. That sounds rather dry, so the first thing we do
	is turn it into something that we can hold. Take a cake. The points are candles on its rim, the lines are cuts, and the theorem tells us how many pieces there are in the end.
</p>

<p>
	And what is \(n\)? Whatever you like, and that is the best thing about a letter. Whenever there is an \(n\) on a page, make it small. With one candle there is nothing to cut, so it is one piece. With two candles it is two. With three it is four, with four it is eight, and with five,
	you can count them, it is sixteen. One, two, four, eight, sixteen: it doubles every time! So why do they write something so complicated there? Put a sixth candle on the cake, and count.
</p>

<Figure title="A cake with n candles" hint="Add a candle and count the pieces · take the knife · choose four candles" num="0.7.4">
	<Cake />
	{#snippet caption()}
		A straight cut goes from every candle to every other one. <em>Count</em> the pieces first. Then <em>take the knife</em> and watch them being made, one for every cut and one for every crossing. <em>Four candles</em> always have exactly one crossing between them. And at the end go back to
		six candles, move them to exactly equal distances, and watch the small triangle in the middle.
	{/snippet}
</Figure>

<p>
	Thirty-one, and you have not missed one. It never was a doubling. It only looked like one, five times in a row. <em>Always, so far</em> is not the same as <em>always</em>. The page knew it better than we did. Let us read what it really says. One, plus \(\binom n2\), read “\(n\) choose two”, <Ref
		to="prelude/remainders"
		hash="choose">the number of ways to pick two things out of \(n\)</Ref
	>, plus \(\binom n4\). With six candles that is \(1+15+15 = 31\).
</p>

<p>
	But why? That is what the proof is for. It says that every line adds one piece and every crossing adds one more, and this is just such a place where it plainly appears. So take the knife. It starts at a candle. Whenever it runs into an earlier cut, it has just divided one piece
	into two. And when it arrives at the rim, it has divided one more. So it is true: one new piece for the cut, and one for every crossing on its way.
</p>

<p>
	And how many are there? Every cut belongs to two candles, like everybody shaking hands with everybody else. And every crossing belongs to four: take any four candles you like, and of the six cuts between them exactly two cross. So we count the pairs, we count the groups of four, and
	that is the whole proof.
</p>

<p>
	But we have read right over something. It says: <em>if no three of these lines meet in one point</em>. So what happens if they do? Put the six candles at exactly the same distance from each other. The small triangle in the middle shrinks, and it is gone. Thirty pieces. That was
	not small print, that was a piece of cake.
</p>

<p>
	And with that we know it for every cake. With a hundred candles it is \(3\,926\,176\) pieces, and nobody has to pick up a knife. A thousand tries tell you something about a thousand cakes. A reason tells you something about all of them. What we have done with this page works for every other one:
</p>

<KeyIdea title="Four questions for every page" id="four-questions">
	<ol>
		<li><strong>Who is on the stage?</strong> Say what every letter stands for, and turn it into something that you can hold.</li>
		<li><strong>What happens when \(n\) is small?</strong> Try the simplest case that you can think of, and then a silly one.</li>
		<li><strong>What is the reason?</strong> Fill the gaps with a pencil, until you could tell somebody why it is true.</li>
		<li><strong>What goes wrong without the “if”?</strong> Take a condition away, and see what breaks.</li>
	</ol>
</KeyIdea>

<p>
	Paul Halmos, whose advice stands at the top of this chapter, asks the same in the language of the trade: “Is the hypothesis necessary? Is the converse true? What happens in the classical special case? What about the degenerate cases? Where does the proof use the hypothesis?” (A <em>degenerate</em>
	case is an extreme one: a triangle squashed flat, the number \(0\), a cake with a single candle. What a converse is we shall see in a moment.) One short page, and we have needed a cake and quite some time. That is where the hour goes.
</p>

<h2 id="conjectures">A promise without a reason</h2>

<p>
	And sometimes the reason is missing. Take any even number from \(4\) on, and try to write it as a sum of two primes, numbers above \(1\) that only \(1\) and themselves divide. \(4 = 2+2\), \(6 = 3+3\), \(8 = 3+5\), and \(10\) even works in two ways, \(3+7\) and \(5+5\). For
	\(100\) there are six. Is there always at least one? Choose a number of your own, count its ways by hand, and let the figure check you.
</p>

<Figure num="0.7.5" title="Goldbach’s comet" hint="Hover or tap the cloud · type your own even number · change the range">
	<GoldbachComet />
	{#snippet caption()}
		The even numbers run along the bottom. Above each of them there is a dot, and its height counts the ways to write that number as a sum of two primes \(p + q\) with \(p\le q\). The cloud looks like a comet, and it climbs and climbs. Once past its start it never comes near zero, which is why hardly anyone doubts
		Goldbach’s conjecture; but no picture, however large, is a proof. The bands are real: an even number divisible by \(3\) has noticeably more ways than its neighbours, and one divisible by \(5\) somewhat more. (The figure opens on \(1742\), the year of Goldbach’s letter.)
	{/snippet}
</Figure>

<History title="In the margin of a letter" people="goldbach">
	<p>
		On 7 June 1742 Christian Goldbach wrote to Leonhard Euler from Moscow, and up the margin of the letter he added a guess: every number greater than \(2\) seems to be a sum of three primes. (He counted \(1\) as a prime, as some mathematicians of his time did.) Euler answered on 30 June. It would follow, he
		said, if every even number were a sum of two primes, and that he took for a completely certain theorem, although he could not prove it <Cite k="goldbach1742" />.
	</p>
	<Paper src="goldbach" size={[1240, 669]} alt="The upper half of Goldbach’s letter to Euler, with a note written up the margin" marks={[{ at: [2, 17.5, 15.4, 99] }]}>
		{#snippet caption()}The real letter, and the margin with the guess. The portrait is imagined: nobody knows what Goldbach looked like.{/snippet}
	</Paper>
</History>

<Conjecture k="goldbach">
	<p>So it has worked every single time, for two billion billion numbers. Would you call that a theorem? After that cake, no. And nobody else does, either.</p>
</Conjecture>

<p>
	A guess that has been stated precisely, tested and shared, but not yet proved, is a
	<Term t="conjecture">conjecture</Term>: a guess with very good manners. Most theorems began like this, and conjectures tell a field what to try to prove next. George Pólya put it this way: “mathematics in the making resembles any other human knowledge in the making. You have
	to guess a mathematical theorem before you prove it; you have to guess the idea of the proof before you carry through the
	details” <Cite k="polya1954" loc="vol. I, p. vi" />. Here is what can become of a conjecture.
</p>

<ul>
	<li>
		<strong>Proved.</strong> Pierre de Fermat claimed that \(x^n + y^n = z^n\) has no solutions in positive whole numbers when \(n\ge3\). (For \(n = 2\) there are plenty: \(3^2+4^2 = 5^2\).) Andrew Wiles announced a proof in 1993; a gap was found, and in 1994 he closed it, with a final step done
		together with Richard Taylor <Cite k="wiles1995,taylor-wiles1995" />. You will meet both of them at the end of this chapter.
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
	<li><strong>Still open.</strong> Like Goldbach’s conjecture, which has been waiting since 1742.</li>
</ul>

<Warning title="Evidence is not proof">
	<p>
		In 1919 George Pólya conjectured that, for every \(n\ge2\), at least half of the numbers from \(1\) to \(n\) have an odd number
		of prime factors, counted with repetition (so \(12 = 2\cdot2\cdot3\) counts three). It holds for every \(n\) you are likely to
		try, and it held for every \(n\) anyone tried for decades. It is false: the smallest counterexample is \(n = 906{,}150{,}257\)
		<Cite k="haselgrove1958,tanaka1980" />. With the cake it was the sixth try. Here it is one after nine hundred million.
	</p>
</Warning>

<p>
	And who decides that something is proved? In 1859 Bernhard Riemann guessed, in a paper of barely ten pages on counting <Ref to="prelude/remainders" hash="prime-numbers">primes</Ref>, that
	the zeros of a certain function, apart from some that are easy to find, all lie on one line in the plane <Cite k="riemann1859" />.
	In November 2026 a proof of this <em>Riemann hypothesis</em> was announced, found with the help of an AI model and checked, line by line, by a computer <Cite k="lean-rh2026" />. A claimed proof is not yet a theorem, whether it comes from a student, a famous
	professor or a machine. It becomes one when experts have followed every step, or when a <em>proof assistant</em>, a program that
	accepts a line only if the rules of logic allow it, has checked them all; and even then people keep working until they see
	<em>why</em> it is true. The conjecture boxes in this book tell you, for each problem, how far that has got.
</p>

<h2 id="logic">The logic of mathematical sentences</h2>

<p>
	The long words on a page are not the dangerous ones. If you do not know what a kernel is, you notice it, and you look it up. The dangerous ones are so short that you read right over them. We have had one of them already, <em>or</em>. The next one is <em>if</em>, and after it comes <em>every</em>. In everyday language these small words wobble a little, and nobody minds. A
	proof cannot afford that, so mathematics gives each of them one fixed meaning.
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
		is the <em>inclusive</em> or, the one that lets you have both the tea and the coffee.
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

<Figure title="Promises kept and broken" hint="Judge each situation · then compare the columns" num="0.7.6">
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

<p>
	When it rains, the street gets wet. Now look out of the window. The street is wet. So did it rain?
</p>

<p>
	The neighbour is washing the car. The first sentence made a promise about rainy days, and none about wet streets. Turn it round, and it is another sentence. Every implication \(P\Rightarrow Q\) has two famous relatives:
</p>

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
	\(Q\) is not a \(P\)” are the same promise, seen from opposite ends. If the street is dry, it has not rained. The converse is a different promise altogether, and it can
	fail even when the original holds. Confusing the two is one of the commonest errors in reasoning, in and out of mathematics.
</p>

<p>Can you do better than somebody who looks out of the window? Try the next puzzle before you read its explanation. Most people get it wrong the first time.</p>

<Figure title="Which cards must you turn over?" hint="Tap the cards you would turn · then check" num="0.7.7">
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

<Figure title="The quantifier duel" hint="Play several rounds · then swap the order of the quantifiers" num="0.7.8">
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

<Figure title="The negation machine" hint="Step through · choose another statement" num="0.7.9">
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

<Figure title="Odd numbers make squares" hint="Change n with − and +" num="0.7.10">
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
	To put the words back, you have to know them. When a formula stops you, read it out loud, slowly, and find the one symbol at which you get stuck. The dictionary below lists the most common symbols in this
	book, with how to say them and where they are explained (the small § numbers).
</p>

<Figure title="The symbol dictionary" hint="Filter by kind · the § number links to where each symbol is explained" num="0.7.11">
	<SymbolAtlas />
	{#snippet caption()}
		Read each symbol aloud as you meet it. Those under “Coming later” will mean little now; by the end of Part III they will be old
		friends.
	{/snippet}
</Figure>

<p>And now whole lines. Read each one aloud, sign by sign, and let the figure prompt you.</p>

<Figure title="The formula decoder" hint="Hover or tap a symbol · step through · then choose another formula" num="0.7.12">
	<FormulaDecoder preset="set" />
	{#snippet caption()}
		Four short formulas to warm up your voice. The long one is waiting at the end of the chapter.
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

<Figure title="Greek letters by role" num="0.7.13">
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

<Figure title="Levels of sameness" hint="Choose a pair · drag to turn the shapes · see which signs may stand between them" num="0.7.14">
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

<Figure title="Points forward, measurements back" hint="Switch direction · replay" num="0.7.15">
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

<h2 id="destination">The lights go on</h2>

<p>
	Now we have everything we need for the dark house: the definition of <Term t="homology">homology</Term>. In <Ref
		to="prelude/shape-of-a-question"
	/> we read this line to you, and you only had to recognise it. This time you read it. Go from window to window, and ask each of them only two things. What is your name, and what kind of thing are you? Below every window there is a year.
</p>

<Figure title="The house of nine windows" hint="Switch on the lights, one after the other · tap a window" num="0.7.16">
	<HouseOfWindows />
	{#snippet caption()}
		“\(H\) \(n\) of \(X\) is the kernel of boundary \(n\), modulo the image of boundary \(n\) plus one.” Each year belongs to the sign, or to the word behind it. The light behind \(\ker\) and \(\im\) is still weak. You know their names, and you know where to find the switch: in <Ref
			to="foundations/groups"
		/>. The slash gets its chapter in <Ref to="foundations/equivalence" />, and the boundary in <Ref to="homology/chains" />.
	{/snippet}
</Figure>

<p>
	The two short words are the youngest windows, and they are not even a hundred years old <Cite k="miller-earliest,gauss1801,poincare1895,pontrjagin1931,cartan-eilenberg1956" />. And if you put the words back, the line says: <em>the homology of a shape is made of its cycles (pieces with no loose ends), where two cycles count as
	the same if they differ by a boundary, and a cycle that is itself a boundary counts as nothing at all.</em> Try it with walks. On a sphere, every walk that comes back to where it started is the edge of something, so there is nothing left. On a torus there are two that nobody can get rid of, once around the long way and once around the
	short way, and everything else is put together from these two.
</p>

<p>
	For a long time people only wrote down <em>how many</em> are left. It was Emmy Noether who told them not just to count the walks but to keep them, because one can calculate with them; in Vienna, Leopold Vietoris and Walther Mayer saw it at about the same time (<Ref to="homology/homology-groups" />). That is why there is a whole line here, and
	not just a number. And that is how one line of signs can tell a sphere from a torus.
</p>

<h2 id="reading">Stuck again, but in a smaller place</h2>

<p>
	But wait. Now you have read it, and you still could not work anything out with it. No, and that is all right. That takes us another fourteen chapters. But look at the house. When we came, nearly everything was dark. Now there are two windows left where the light is weak. That is what reading is like here. You still get stuck, but each time it is in a
	smaller place. And that happens to everybody.
</p>

<History title="The margin and the mansion" people="fermat,wiles">
	<p>
		Pierre de Fermat once wrote into the margin of a book that two cubes never add up to another cube, and that it is the same for all the higher powers. He had found a wonderful proof, he wrote, but the margin was too narrow for it. His son printed the note in 1670 <Cite k="fermat1670" />, and people looked for a proof for more than three hundred and fifty
		years.
	</p>
	<Paper src="fermat" size={[1240, 234]} alt="Fermat’s note as it was printed in 1670: Observatio Domini Petri de Fermat">
		{#snippet caption()}The note in the edition of 1670. The last line says it: <em>Hanc marginis exiguitas non caperet</em>, this margin is too small to hold it.{/snippet}
	</Paper>
	<p>
		The one who finally found a proof had read about it in a library when he was ten years old <Cite k="oconnor-robertson-wiles" />. Andrew Wiles said that his work was like walking through a dark mansion. You stumble around in the first room, for months, until you find the light switch. And then you go on to the next room, and it is dark
		again <Cite k="horizon1996" />. When he was through with all the rooms, his proof was 109 pages long <Cite k="wiles1995" />. So about the margin, Fermat was right.
	</p>
</History>

<p>Three pieces of advice for a dark room, which generations of mathematicians have found useful:</p>

<ul>
	<li>
		<strong>Statement before proof.</strong> Make sure you understand <em>what</em> a theorem says, and why anyone would want it,
		before worrying about <em>why</em> it is true. On a first reading it is fine to skip a proof and come back.
	</li>
	<li>
		<strong>Don’t miss the big picture; make the idea your own.</strong> This comes from Shai Simonson and
		Fernando Gouvêa’s essay <em>How to Read Mathematics</em>. Ask where a section is going, and try to say each idea in your own
		words.
	</li>
	<li>
		<strong>Go on, and come back.</strong> Every mathematician spends most of their time not understanding something. Being stuck
		is not a sign of failure; it is what thinking feels like.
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
	So why does one page take an hour? Because every sign on it stands for a word, and because half of it is not there at all. You put the words back. You fill the gaps with a pencil. You make \(n\) small. And whenever somebody says <em>always</em>, you ask for the reason. That is not slow reading. That is reading.
</p>

<p>
	Two words lie underneath all the others in our line. A shape is a <em>set</em> of points, and \(\partial\) is a <em>function</em>.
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

<Exercise level={2} title="More candles">
	<p>
		(a) What does the theorem about the cake say for \(n = 7\) and for \(n = 8\)? (b) With eight candles at exactly equal distances you get only \(88\) pieces. Does that disprove the theorem? (c) With three candles or fewer, \(\binom n4 = 0\). What does that say about the cake?
	</p>
	{#snippet hint()}
		<p>For (b), ask the fourth of the four questions, and look at Figure 0.7.4.</p>
	{/snippet}
	{#snippet solution()}
		<p>
			(a) \(1+\binom72+\binom74 = 1+21+35 = 57\) and \(1+\binom82+\binom84 = 1+28+70 = 99\). (b) No. The theorem only speaks about cakes on which no three cuts meet in one point, and with eight candles at equal distances many of them do. A promise is not broken when its
			condition is not met. (c) There are no four candles to choose, so there is no crossing: with three candles the cuts meet only at the rim, and each of them adds just one piece.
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
			in a row proved nothing, no more than five cakes did; only the reason behind a pattern, a proof, makes it certain.
		</p>
	{/snippet}
</Exercise>

<h2 id="summary">Summary</h2>

<Recap>
	<ul>
		<li>A formula is a sentence that somebody has shortened. Put the words back and say them aloud. A page leaves things out on purpose, so read it back and forth, with a pencil.</li>
		<li>
			A definition gives a name (look for an example; its “if” means “if and only if”). A theorem makes a promise (what is needed, and what do I get?). A proof gives the reason.
		</li>
		<li>
			Four questions for every page: Who is on the stage? What happens when \(n\) is small? What is the reason? What goes wrong without the “if”?
		</li>
		<li>
			A conjecture is a statement nobody has proved or disproved yet, and no
			amount of evidence settles it: \(1, 2, 4, 8, 16, 31\).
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
		<li>\(H_n(X) = \ker\partial_n/\im\partial_{n+1}\) reads: \(H\) \(n\) of \(X\) is the kernel of boundary \(n\), modulo the image of boundary \(n\) plus one.</li>
	</ul>
</Recap>

<h2 id="further-reading">Further reading</h2>

<FurtherReading items={reading} />
