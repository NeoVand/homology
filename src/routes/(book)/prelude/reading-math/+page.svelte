<script lang="ts">
	import Epigraph from '$lib/components/prose/Epigraph.svelte';
	import Ahead from '$lib/components/prose/Ahead.svelte';
	import Theorem from '$lib/components/prose/Theorem.svelte';
	import Proof from '$lib/components/prose/Proof.svelte';
	import KeyIdea from '$lib/components/prose/KeyIdea.svelte';
	import Warning from '$lib/components/prose/Warning.svelte';
	import Remark from '$lib/components/prose/Remark.svelte';
	import Recap from '$lib/components/prose/Recap.svelte';
	import Exercise from '$lib/components/prose/Exercise.svelte';
	import Figure from '$lib/components/prose/Figure.svelte';
	import Term from '$lib/components/prose/Term.svelte';
	import Ref from '$lib/components/prose/Ref.svelte';
	import FurtherReading from '$lib/components/prose/FurtherReading.svelte';
	import Cite from '$lib/components/prose/Cite.svelte';
	import History from '$lib/components/prose/History.svelte';
	import ShrinkingSentence from '$lib/figures/prelude/reading-math/ShrinkingSentence.svelte';
	import EyesOnPage from '$lib/figures/prelude/reading-math/EyesOnPage.svelte';
	import ThreeKinds from '$lib/figures/prelude/reading-math/ThreeKinds.svelte';
	import Cake from '$lib/figures/prelude/reading-math/Cake.svelte';
	import HouseOfWindows from '$lib/figures/prelude/reading-math/HouseOfWindows.svelte';
	import WalksDiffer from '$lib/figures/prelude/reading-math/WalksDiffer.svelte';
	import Paper from '$lib/figures/prelude/reading-math/Paper.svelte';
	import GoldbachComet from '$lib/figures/prelude/reading-math/GoldbachComet.svelte';
	import Conjecture from '$lib/components/prose/Conjecture.svelte';
	
	const reading = [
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
			note: 'Who used which symbol first, and where, with pictures of many of the old pages. Look up any symbol of this book.',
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
	people have agreed on what every word and every symbol means, down to the smallest ones.
</p>

<p>
	That has a price, and if you have ever opened a mathematics book, you know it. A page of a novel takes you two minutes. A page of this can take you an hour, and nobody ever tells you whether that is normal, or what you are supposed to do in
	that hour. So let us find out, and let us do it with the hardest line we can get. It is the one that this whole book is heading for, and in the first chapter you were allowed not to understand it:
</p>

\[ H_n(X) = \ker\partial_n/\im\partial_{n+1} . \]

<p>
	It is not longer than a phone number. Try to say it aloud. \(H\), and something small, of \(X\), equals, and there most people are stuck. After that comes something that begins like the word <em>kernel</em>, and a six that has fallen over. Think of it
	as a house at night. Behind every window there is a meaning, and nearly all of them are dark. People have been building on this house for more than four hundred years, and most of them never met. At the end of the chapter you will switch on the lights, one
	after the other, and read the line from the first symbol to the last.
</p>

<p>
	The bag is packed, and what is still missing weighs nothing. From Part I on we make new things, and words are all they are made of. So three short chapters are about the words. This one is about reading: why it is slow, and what one does in all that time. <Ref to="prelude/logic" /> asks what the
	sentences on a page are for, and what small words like “or”, “if” and “every” promise. <Ref to="prelude/proofs" /> shows how one can be sure of infinitely many cases at once.
</p>

<Ahead>
	<p>
		What we practise here on a cake comes back on every later page. Say it aloud, make it small, ask for the reason, take the “if” away: this is how we shall read the boundary of a triangle in <Ref to="homology/chains" />, and the line above in <Ref to="homology/homology-groups" />.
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
		At every station you see the page on which a symbol was born, and what is left of the sentence. The pages are real; only the lines of Descartes are set anew. Then comes the way back. The last picture is al-Khwarizmi’s own drawing, the one that you
		laid out with tiles in <Ref to="prelude/toolkit" hash="completing-the-square">Figure 0.2.7</Ref>.
	{/snippet}
</Figure>

<p>
	That took eight hundred years, and it is still the same sentence <Cite k="cajori1928,miller-earliest" />. This is the first thing to know about reading a formula. It is not a picture, and it is not a secret code. It is a sentence that somebody has shortened. It even has a verb, the equals
	sign. So you do the opposite of what they did: you put the words back, one after the other, and you say them aloud. “Something times itself, plus ten times the same thing, makes thirty-nine.” As soon as you say it like that, it is a riddle, and you can solve it on a walk.
</p>

<p id="letters-for-numbers">
	The youngest guests in it are the letters. Writing letters for numbers as a matter of course began with François Viète in 1591, and it was René Descartes who gave the letters the jobs that they still have <Cite k="cajori1928,miller-earliest" />. The first ones, \(a, b, c\), stand for what is given, and the last ones, \(x, y, z\), for what is
	wanted. So even in \(ax^2+bx=c\) you know at once whom to look for.
</p>

<History title="No two things can be more equal" people="recorde">
	<p>
		Robert Recorde was a doctor from Wales, and in 1557 he had had enough of writing “is equal to”. “To avoid the tedious repetition of these words”, says the page in the figure (in his spelling: “to auoide the tediouse repetition of these woordes”), he sets a pair of
		parallel lines of one length, “because no two things can be more equal” <Cite k="recorde1557" />. His were much longer than ours, as you can see in the figure; the twins have shrunk with the sentence. It is such a good idea that for the next sixty years nobody else printed it <Cite k="cajori1928" />. Others wrote two upright lines, or the letters <em>ae</em>, for
		<em>aequalis</em>, and that went on into the eighteenth century <Cite k="oconnor-robertson-recorde" />. No portrait of him is known; this one is imagined.
	</p>
</History>

<p>Not everybody was happy about the symbols.</p>

<History title="The scab and the hen" people="hobbes,wallis">
	<p>
		In 1656 the philosopher Thomas Hobbes went through the books of John Wallis, professor of geometry at Oxford, who had filled them with the new symbols. The one on conic sections was “so covered over with the scab of symbols”, Hobbes wrote, “that I had not the patience to examine
		whether it be well or ill demonstrated”. And when he was through with all of them, he had found in them no knowledge of anything, “but only of certain characters, as if a hen had been scraping there” <Cite k="hobbes1656" />.
	</p>
	<Paper src="wallis" size={[1100, 665]} alt="Half a page by John Wallis, full of plus and equals signs">
		{#snippet caption()}Half a page from Wallis’s <em>Arithmetica Infinitorum</em>, 1656.{/snippet}
	</Paper>
</History>

<p>
	So if you have ever felt like that in front of a page, you are in very good company. But the hen has won, and there is a good reason for it. A long sentence you have to keep in your head. A formula lies there on the paper, and you can take it apart and
	calculate with it. Try to add twenty-five to both sides of a sentence.
</p>

<h2 id="left-out">What is left out on purpose</h2>

<p>
	That is one reason for the hour. A single line can hold as much as half a page of ordinary writing, and usually it is said only once. In a novel the rain, the coat and the bad mood all come back. Here usually nothing comes back. If you have missed a line, you have missed it. (A good textbook is kinder. There, important things are often explained
	again, and this one does it too.)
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
	In a book each of them has a word at the top that tells you which one it is, and in this book also a colour of its own. At the end of a proof there is a small square, ∎. It means that you can breathe again. (Paul Halmos brought it into mathematics. It came from popular magazines <Cite k="miller-earliest" />.)
</p>

<p>
	Only one of the three asks you to believe anything. If somebody says “let us call this path a detour”, you cannot answer “that is not true”. They have only told you how they are going to use a word. That is why a definition needs no belief. It can be handy or clumsy, but not wrong. A theorem can be wrong, and that is why it needs a proof. These three have
	relatives, the axiom, the lemma, the corollary and some more, and you will meet the whole family in <Ref to="prelude/logic" />.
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
	Thirty-one, and you have not missed one. It never was a doubling. It only looked like one, five times in a row. <em>Always, so far</em> is not the same as <em>always</em>. The page knew it better than we did. Let us read what it really says.
</p>

<p>
	One, plus \(\binom n2\), plus \(\binom n4\). The tall brackets are not fractions. The first one is read “\(n\) choose two”, and it counts <Ref to="prelude/remainders" hash="choose">the ways to pick two things out of \(n\)</Ref>. Take six candles, and let them shake hands. Each of the six shakes hands with the five others, which makes \(6\cdot5 = 30\). But
	then we have counted every handshake twice, once from each side. So \(\binom62 = 15\) pairs.
</p>

<p>
	The second one, “\(n\) choose four”, counts the groups of four. For the first candle of the group you have six to choose from, then five, then four, then three: \(6\cdot5\cdot4\cdot3 = 360\) ways. But the same four candles can be picked in \(4\cdot3\cdot2\cdot1 = 24\) orders, and it is always the same group. So \(\binom64 = 360/24 = 15\). (That it is fifteen again is easy to see
	from the other end: whoever picks four of six leaves out two.) And now the line says \(1+15+15 = 31\).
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
	case is an extreme one: a triangle squashed flat, the number \(0\), a cake with a single candle. What a converse is we shall see in the next chapter.) One short page, and we have needed a cake and quite some time. That is where the hour goes.
</p>

<h2 id="conjectures">A promise without a reason</h2>

<p>
	And sometimes the reason is missing. A prime is a whole number above \(1\) that only \(1\) and the number itself divide: \(2, 3, 5, 7, 11, 13\) and so on. They are <Ref to="prelude/remainders" hash="prime-numbers">what all the other numbers are multiplied together from</Ref>, as \(12 = 2\cdot2\cdot3\).
</p>

<p>
	But here we do not multiply them, we add them. Take any even number from \(4\) on, and try to write it as a sum of two primes. \(4 = 2+2\), \(6 = 3+3\), \(8 = 3+5\), and \(10\) even works in two ways, \(3+7\) and \(5+5\). For
	\(100\) there are six. So here is the guess, as a whole sentence: <strong>every even number greater than \(2\) is the sum of two primes.</strong> Choose a number of your own, count its ways by hand, and let the figure check you.
</p>

<Figure num="0.7.5" title="Goldbach’s comet" hint="Hover or tap the cloud · type your own even number · change the range">
	<GoldbachComet />
	{#snippet caption()}
		Every dot is an even number: how far to the right, says how large it is, and how high, says in how many ways it is a sum of two primes \(p + q\) with \(p\le q\). A dot on the ground would be a number without any way, and it would finish the conjecture. The colours show why the cloud has bands. The gold dots are the numbers divisible by \(3\), and they have
		clearly more ways than their neighbours; the violet ones are divisible by \(5\) but not by \(3\), and have somewhat more. The cloud climbs and climbs, and that is why hardly anyone doubts Goldbach’s conjecture; but no picture, however large, is a proof. (The figure opens on \(1742\), the year of his letter.)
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
		which everything else is proved (<Ref to="prelude/logic" hash="axioms" />). The first famous example is about sizes of infinity, and it appears in <Ref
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

<h2 id="destination">The lights go on</h2>

<p>
	Now we have everything we need for the dark house: the definition of <Term t="homology">homology</Term>. In <Ref
		to="prelude/shape-of-a-question"
	/> we read this line to you, and you only had to recognise it. This time you read it. Go from window to window, and ask each of them only two things. What is your name, and what kind of thing are you? Below every window there is a year.
</p>

<Figure title="The house of nine windows" hint="Switch on the lights, one after the other · tap a window" num="0.7.6">
	<HouseOfWindows />
	{#snippet caption()}
		“\(H\) \(n\) of \(X\) is the kernel of boundary \(n\), modulo the image of boundary \(n\) plus one.” Each year belongs to the symbol, or to the word behind it. The light behind \(\ker\) and \(\im\) is still weak. You know their names, and you know where to find the switch: in <Ref
			to="foundations/groups"
		/>. The slash gets its chapter in <Ref to="foundations/equivalence" />, and the boundary in <Ref to="homology/chains" />.
	{/snippet}
</Figure>

<p>
	The two short words are the youngest windows. The first is not a hundred years old, and the second is younger still <Cite k="miller-earliest,gauss1801,poincare1895,pontrjagin1931,cartan-eilenberg1956" />. And if you put the words back, the line says: <em>the homology of a shape is made of its cycles (pieces with no loose ends), where two cycles count as
	the same if they differ by a boundary.</em>
</p>

<p>
	The round d had been made for something else, for derivatives. Topology borrowed it for a very good reason. There is a theorem, named after George Stokes, in which the derivative of a thing and the boundary of a piece stand face to face, and each can take over the work of the other. You will find it in <Ref to="cohomology/differential-forms" hash="stokes" />.
</p>

<p id="differ-by-an-edge">
	What does it mean that two walks <em>differ by the edge of something</em>? Go along the first one, and come home along the second, the other way round. If on this trip you have walked along the whole edge of a piece of the shape, then the two count as one. And a walk that is itself the edge of a piece counts as nothing at all, because it differs only by an edge from
	staying at home.
</p>

<Figure title="Differing by an edge" hint="Choose a place · move the walk · drag to turn" num="0.7.7">
	<WalksDiffer />
	{#snippet caption()}
		Round the pond there are endless ways to walk, and all of them that go round once count as one. On a sphere every closed walk is the edge of the cap that it cuts off. On a torus this walk is not the edge of anything.
	{/snippet}
</Figure>

<p>
	So on a sphere there is nothing left. On a torus there are two walks that nobody can get rid of, once around the long way and once around the short way, and everything else is put together from these two.
</p>

<p>
	For a long time people only wrote down <em>how many</em> are left. It was Emmy Noether who told them not just to count the walks but to keep them, because one can calculate with them; in Vienna, Leopold Vietoris and Walther Mayer saw it at about the same time (<Ref to="homology/homology-groups" />). That is why there is a whole line here, and
	not just a number. And that is how one line of symbols can tell a sphere from a torus.
</p>

<h2 id="reading">Stuck again, but in a smaller place</h2>

<p>
	But wait. Now you have read it, and you still could not work anything out with it. No, and that is all right. That takes us another sixteen chapters. But look at the house. When we came, nearly everything was dark. Now there are two windows left where the light is weak. That is what reading is like here. You still get stuck, but each time it is in a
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
	So why does one page take an hour? Because every symbol on it stands for a word, and because half of it is not there at all. You put the words back. You fill the gaps with a pencil. You make \(n\) small. And whenever somebody says <em>always</em>, you ask for the reason. That is not slow reading. That is reading.
</p>

<p>
	But when you ask for the reason, and then for the reason of the reason, where does that end? That is the first question of the next chapter, <Ref to="prelude/logic" />.
</p>

<h2 id="exercises">Exercises</h2>

<Exercise level={1} title="Put the words back">
	<p>Read each line aloud as a sentence, without using the name of any letter, as in “something times itself, plus ten times the same thing, makes thirty-nine”.</p>
	<ol type="a">
		<li>\(3x + 4 = 19\)</li>
		<li>\(x^2 = x\)</li>
		<li>\((x+1)^2 = x^2 + 2x + 1\)</li>
	</ol>
	<p>Two of them are riddles, and one is not. Which one?</p>
	{#snippet solution()}
		<ol type="a">
			<li>“Three times something, plus four, makes nineteen.” The something is \(5\).</li>
			<li>“Something times itself is the same thing again.” That is true for \(0\) and for \(1\), and for no other number.</li>
			<li>“Take one more than something, times itself: that is the something times itself, plus twice the something, plus one.” This one is no riddle. It is true whatever the something is, so it makes a promise about all numbers.</li>
		</ol>
	{/snippet}
</Exercise>

<Exercise level={1} title="A name, a promise, or a reason?">
	<p>What does each sentence want to be, and what do you ask it?</p>
	<ol type="a">
		<li>A walk is called <em>closed</em> if it ends where it began.</li>
		<li>If a closed walk is drawn on a sphere, then it cuts off a piece of the sphere whose edge it is.</li>
		<li>Every candle is joined to every other one, so each of the six cuts between four candles belongs to one of the pairs.</li>
		<li>Every even number greater than \(2\) is the sum of two primes.</li>
	</ol>
	{#snippet solution()}
		<p>
			(a) A name. Ask for an example: once round the pond is closed, the way to school is not. There is nothing to believe. (b) A promise. What is needed: a closed walk, and a sphere. What you get: a piece with this edge. (On a torus the first half is not met, and nothing is promised.) (c) A reason. (d) A promise that is still waiting for its reason: a conjecture.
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

<Exercise level={2} title="Which walks count as one?">
	<p>
		In a park there are two ponds. (a) You walk once round both of them, and a friend walks once round the left one only. Do these two walks differ by the edge of a piece of the park? (b) Another friend walks once round the left pond and then once round the right one, both times anticlockwise like you. What about her? (The ponds do not belong to the park.)
	</p>
	{#snippet hint()}
		<p>Colour the ground between the walks. What is its whole edge?</p>
	{/snippet}
	{#snippet solution()}
		<p>
			(a) No. The ground between the two walks has a third edge, the shore of the right pond. (b) Yes. Between your walk and her two rounds there is a piece of ground like a pair of trousers. Its edge is your walk, and her two rounds the other way. So yours counts as the sum of her two, and this is how homology calculates with walks.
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
		<li>A definition gives a name, and needs no belief, only an example. A theorem makes a promise (what is needed, and what do I get?). A proof gives the reason.</li>
		<li>
			Four questions for every page: Who is on the stage? What happens when \(n\) is small? What is the reason? What goes wrong without the “if”?
		</li>
		<li>
			A conjecture is a statement nobody has proved or disproved yet, and no
			amount of evidence settles it: \(1, 2, 4, 8, 16, 31\).
		</li>
		<li>Letters for numbers came with Viète and Descartes: the first ones for what is given, the last ones for what is wanted.</li>
		<li>Two walks differ by the edge of something if one there and the other one back make the whole edge of a piece. Then they count as one.</li>
		<li>\(H_n(X) = \ker\partial_n/\im\partial_{n+1}\) reads: \(H\) \(n\) of \(X\) is the kernel of boundary \(n\), modulo the image of boundary \(n\) plus one.</li>
	</ul>
</Recap>

<h2 id="further-reading">Further reading</h2>

<FurtherReading items={reading} />
