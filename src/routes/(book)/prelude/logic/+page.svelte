<script lang="ts">
	import Epigraph from '$lib/components/prose/Epigraph.svelte';
	import Ahead from '$lib/components/prose/Ahead.svelte';
	import Definition from '$lib/components/prose/Definition.svelte';
	import Theorem from '$lib/components/prose/Theorem.svelte';
	import Example from '$lib/components/prose/Example.svelte';
	import KeyIdea from '$lib/components/prose/KeyIdea.svelte';
	import Warning from '$lib/components/prose/Warning.svelte';
	import Remark from '$lib/components/prose/Remark.svelte';
	import Question from '$lib/components/prose/Question.svelte';
	import Recap from '$lib/components/prose/Recap.svelte';
	import Exercise from '$lib/components/prose/Exercise.svelte';
	import Figure from '$lib/components/prose/Figure.svelte';
	import Term from '$lib/components/prose/Term.svelte';
	import Ref from '$lib/components/prose/Ref.svelte';
	import FurtherReading from '$lib/components/prose/FurtherReading.svelte';
	import Cite from '$lib/components/prose/Cite.svelte';
	import History from '$lib/components/prose/History.svelte';
	import ThreeWorlds from '$lib/figures/prelude/logic/ThreeWorlds.svelte';
	import HatSaddle from '$lib/figures/prelude/logic/HatSaddle.svelte';
	import CurvedMap from '$lib/figures/prelude/logic/CurvedMap.svelte';
	import InsideSpace from '$lib/figures/prelude/logic/InsideSpace.svelte';
	import HouseOfReasons from '$lib/figures/prelude/logic/HouseOfReasons.svelte';
	import Meadow from '$lib/figures/prelude/logic/Meadow.svelte';
	import CoatsAndRain from '$lib/figures/prelude/logic/CoatsAndRain.svelte';
	import DoorsAndKeys from '$lib/figures/prelude/logic/DoorsAndKeys.svelte';
	import FamilyTree from '$lib/figures/prelude/logic/FamilyTree.svelte';
	import PromiseCards from '$lib/figures/prelude/logic/PromiseCards.svelte';
	import WasonCards from '$lib/figures/prelude/logic/WasonCards.svelte';
	import QuantifierDuel from '$lib/figures/prelude/logic/QuantifierDuel.svelte';
	import NegationMachine from '$lib/figures/prelude/logic/NegationMachine.svelte';
	import WordDistance from '$lib/figures/prelude/logic/WordDistance.svelte';
	import WhyStairs from '$lib/figures/prelude/logic/WhyStairs.svelte';
	import OtherSide from '$lib/figures/prelude/logic/OtherSide.svelte';

	const reading = [
		{
			title: 'Non-Euclidean geometry',
			author: 'John J. O’Connor and Edmund F. Robertson',
			url: 'https://mathshistory.st-andrews.ac.uk/HistTopics/Non-Euclidean_geometry/',
			note: 'The story of the fifth postulate from Euclid to Klein, with everybody who believed that they had proved it.',
			kind: 'web' as const,
			free: true
		},
		{
			title: 'Book of Proof, Chapter 2',
			author: 'Richard Hammack',
			url: 'https://richardhammack.github.io/BookOfProof/',
			note: 'Statements, the small words and the quantifiers, explained slowly, with many exercises. The best free companion to the second half of this chapter.',
			kind: 'book' as const,
			free: true
		},
		{
			title: 'How to Prove It: A Structured Approach',
			author: 'Daniel J. Velleman',
			url: 'https://www.cambridge.org/core/books/how-to-prove-it/6D2965D625C6836CD4A785A2C843B3DA',
			note: 'Teaches you to find a proof by looking at the logical form of what you want to prove. If you enjoyed the quantifiers and the negation machine, this is where they lead.',
			kind: 'book' as const
		}
	];
</script>

<Epigraph author="Bertrand Russell" source="Recent Work on the Principles of Mathematics (1901)">Thus mathematics may be defined as the subject in which we never know what we are talking about, nor whether what we are saying is true.</Epigraph>

<p class="lead">
	A child asks: why does it get dark? Because the earth turns round. And why does it turn round? Because nothing has stopped it. And why has nothing stopped it? This can go on all evening, until one of the grown-ups says: I don’t know. In <Ref to="prelude/reading-math" /> we have learned to ask like this child. Every theorem gets a “why?”, and the answer is a proof. But a proof leans
	on other statements, and those need a proof, too. So does it ever end?
</p>

<p>
	It does. In mathematics nobody gets away with “I don’t know”, so one does something else. One picks a few sentences to start from, with great care, and writes them down, so that everybody can see what the whole thing is standing on. Those sentences are called axioms. From there on we look at everything that can stand on a page: what each sentence is for, what holds it up, and what the smallest words in it promise.
</p>

<Ahead>
	<p>
		In <Ref to="foundations/groups" /> four axioms are enough to say what a group is, and in <Ref to="topology/spaces" /> three are enough for a space. Homology itself can be pinned down by axioms, in <Ref to="big-picture/homological-algebra" hash="axioms" />. And the <strong>contrapositive</strong>, further down, is how all of algebraic topology tells shapes apart: “if two shapes were the same, their numbers
		would match; the numbers do not match; so the shapes are different” (<Ref to="homology/invariance" />).
	</p>
</Ahead>

<h2 id="axioms">Where the asking ends</h2>

<p>
	An <dfn>axiom</dfn> is a statement with which one begins, and which one does not prove. It is not a statement that is so clear that nobody could doubt it, although it used to be explained like that. It is an agreement about where we start.
</p>

<p>
	Could we do without? Try to look up a word in a dictionary, and then every word in the explanation, and so on. Either you go on for ever, or you come back in a circle to the word you wanted to know. With reasons it is the same. A chain of reasons without a beginning holds up nothing, and a reason that leans on itself does not either. So somebody has to put down the first sentences.
</p>

<p>
	The most famous first sentences are more than two thousand years old. Around 300 BC Euclid set down five of them for the whole geometry of the plane <Cite k="euclid-elements-1" />. In our words:
</p>

<ol>
	<li>From any point to any other one can draw a straight line.</li>
	<li>A straight line can be made longer at both ends.</li>
	<li>Around any point one can draw a circle of any size.</li>
	<li>All right angles are equal.</li>
	<li>If a line crosses two others, and on one side the two angles inside add up to less than two right angles, then these two lines meet on that side if they are made long enough.</li>
</ol>

<p>
	You have noticed it, too. Four short sentences, and then that one. It sounds like something that ought to be proved from the other four. For the plane it can be said more simply: <em>through a point beside a line there is exactly one line that never meets it</em>. (This is how John Playfair put it in 1795. Together with the other axioms it says the same.) But it still talks about what
	happens infinitely far away, where nobody has ever looked.
</p>

<History title="Two thousand years of trying" people="farkas-bolyai,janos-bolyai,lobachevsky">
	<p>
		Euclid himself seems to have used it as late as he could: his first twenty-eight propositions do without it. After him, people tried for two thousand years to prove it from the others. Omar Khayyam, who is better known for his verses, finished a commentary on Euclid’s postulates in 1077. He looked at a four-sided figure with two right angles at the bottom and two equal sides, and asked about the angles at the
		top: are they right, too, or larger, or smaller <Cite k="khayyam1077" />? He ruled out the last two, with the help of an assumption of his own, and on the way he found out things about geometries that nobody knew yet <Cite k="oconnor-robertson-khayyam" />.
	</p>
	<p>
		Carl Friedrich Gauss had come to the conclusion by 1817 that it cannot be done, and told hardly anybody. Nikolai Lobachevsky in Kazan published it in 1829, and János Bolyai in 1832, each without knowing of the other. Bolyai had written to his father that he had created a strange new world out of nothing <Cite k="oconnor-robertson-noneuclidean" />.
	</p>
	<p>
		His father, Farkas, had given the parallels years of his own life, and had begged him to keep away from them: “I have traversed this bottomless night, which extinguished all light and joy of my life. I entreat you, leave the science of parallels alone” <Cite k="lamb2014" />. The son did what sons do. He went on.
	</p>
</History>

<p>What Lobachevsky and Bolyai did was very bold and very simple. They crossed out the fifth sentence, wrote down another one, and went on.</p>

<p>
	What does "straight" mean on a saddle? Whoever walks along a straight line turns neither left nor right. With that, Euclid's words make sense on every surface, and we can simply look at what the fifth sentence does there.
</p>

<Figure title="One sentence replaced" hint="Choose a world · turn the line through P · drag to rotate" num="0.8.1">
	<ThreeWorlds />
	{#snippet caption()}
		In all three worlds there is a golden line, a point \(P\) beside it, and a second line through \(P\). Each line is the straightest one its surface allows. On the flat sheet exactly one position never meets the golden line, on the saddle a whole fan of them does not, and on the ball every line meets it, twice.
	{/snippet}
</Figure>

<p>
	(On the ball one has to give up a little more than the fifth sentence. Through the north pole and the south pole there is not one line, there are endlessly many. On the saddle the other four can stay as they are.)
</p>

<h3 id="curved-worlds">Worlds that are curved</h3>

<p>
	You need a sheet of paper, scissors and some tape. In Bolyai's world it is around every single point as it is around the middle of this saddle: there is a little too much room.
</p>

<Figure title="Make a curved world yourself" hint="Pull the slider to either side · change the size of the slice" num="0.8.2">
	<HatSaddle />
	{#snippet caption()}
		No length on the paper ever changes, only the angle around the middle point does. With less than \(360°\) the circle gets shorter than \(2\pi r\) and the sheet becomes a hat; with more it gets longer, and the sheet becomes a saddle.
	{/snippet}
</Figure>

<p>
	In Bolyai’s world there is so much room everywhere that it does not fit on a page. It does not even fit into our space as a surface: David Hilbert proved in 1901 that no surface can show all of it <Cite k="hilbert1901" />. So one draws a map of it, and every map of something curved has to cheat. Henri Poincaré liked to use this one.
</p>

<Figure title="The map of the saddle world" hint="Drag the pattern · compare two tiles · look at the lines" num="0.8.3">
	<CurvedMap />
	{#snippet caption()}
		All tiles are equally large; only the map draws them smaller towards the rim, as a map of the Earth draws Greenland too large. Wherever you walk, you are in the middle again, and the rim is as far away as before. What looks like an arc here is straight for whoever lives there.
	{/snippet}
</Figure>

<p>
	The map also answers the old question. It is drawn in Euclid’s own plane, with Euclid’s circles, and in it his first four sentences are true and the fifth is false. So whoever could prove the fifth from the first four would have found a contradiction in Euclid’s own geometry. It cannot be proved, and it cannot be refuted either. It is a choice.
</p>

<p>
	Sheets and balls can be looked at from outside. But we live inside a space, and nobody can step out of it to see whether it is curved. What would one see from in there? One can count: how many rooms fit around an edge?
</p>

<Figure title="Go inside" hint="Fly · drag to look around · count the rooms at an edge" num="0.8.4">
	<InsideSpace />
	{#snippet caption()}
		Three spaces built of equal rooms, whose edges are beams. Nothing but the number of rooms around an edge is different, and the whole space changes: with four it is flat, with five there is far more room, with three there are only eight rooms and no wall.
	{/snippet}
</Figure>

<p>
	Bernhard Riemann asked this about our own space, in his lecture in Göttingen in 1854 <Cite k="riemann1854" />. Sixty years later Albert Einstein needed it. Near something as heavy as the sun, space is curved, so light that passes by has to take a curved way, too. In 1919, during an eclipse, people could see it: the stars beside the sun stood a little beside the places where they belonged <Cite k="dyson1920" />. (Half of that comes
	from space, and the other half from time, which is bent there as well.) How one measures such a curvature, and what it has to do with holes, is told in <Ref to="cohomology/characteristic-classes" />.
</p>

<h3 id="rules-of-the-game">The rules of the game</h3>

<p>
	Since then axioms have changed their job. Think of chess. Nobody asks whether it is <em>true</em> that a bishop moves diagonally. Whoever moves it differently is not wrong, they are only not playing chess. The rules say what the game is, and then there is a great deal to find out about it.
</p>

<p>
	You have already played such a game. In <Ref to="prelude/distance" hash="three-rules" /> we said that whatever satisfies three rules may call itself a distance. It is never zero between different points, it is the same there and back, and a detour is never shorter. These three rules are axioms, and together they are a definition. The bird, the taxi and the king satisfy them all. And now comes the reward: whatever we prove from the three
	rules alone is true for the bird, the taxi and the king at once, and for every distance that somebody will invent next year.
</p>

<p>
	There is one that you might not expect. Take two words of the same length and count the places where they differ. From <em>lemma</em> to <em>llama</em> it is two: the second letter and the third. This, too, is a distance, and it satisfies all three rules. Richard Hamming used it in 1950 to find out how badly a message has been damaged on its way, and computers have done so ever since <Cite k="hamming1950" />.
</p>

<Figure title="From a lemma to a llama" hint="Type your own words · go by way of a third one" num="0.8.5">
	<WordDistance />
	{#snippet caption()}
		The distance between two words is the number of places where they differ. It is zero only when both words are the same, it is the same there and back, and whoever goes by way of a third word never has to change fewer letters. (Why not? Every place where the two words differ must have been changed on at least one of the two parts of the way.)
	{/snippet}
</Figure>

<p>
	Let us try out the reward. Say two places are both at most \(3\) away from you. How far can they be from each other? At most \(6\), because one could always go from one to the other by way of you, and a detour is never shorter. Look at what we have used: not a single street, and not a single letter. Only the rules. So we have proved it for the bird, for the taxi, and for the llama.
</p>

<p>
	The great definitions of this book are made in the same way. A <Ref to="foundations/groups" hash="def-group">group</Ref> is anything in which one can combine two things into one, group them with brackets as one likes, do nothing, and undo everything. The whole numbers with \(+\) satisfy these rules, and so do the turns of a triangle. A <Ref to="topology/spaces" hash="def-topology">space</Ref> is a collection of points in which somebody has said
	which parts are open, and these parts satisfy three rules. Neither definition says what the things <em>are</em>. They only say how the things behave.
</p>

<History title="Tables, chairs and beer mugs">
	<p>
		In 1891 David Hilbert is said to have explained it in a waiting room in Berlin. Instead of points, lines and planes, one must always be able to say tables, chairs and beer mugs <Cite k="blumenthal1935" />. If the beer mugs satisfy the axioms, then every theorem of geometry is true for beer mugs. (Otto Blumenthal, his first doctoral student, told the story many years later.)
	</p>
</History>

<KeyIdea title="What a mathematician does not have to believe" id="no-belief">
	<p>
		Not the axioms. A theorem never says “this is so”. It says “<em>if</em> the axioms hold, <em>then</em> this is so”, and that “if” you can check without believing anything. That is what Russell’s joke at the top is about. There is only one thing that axioms may not do: contradict each other. And the best way to show that they do not is to find something that satisfies them all. That is what the map of the saddle world did for Bolyai.
	</p>
</KeyIdea>

<p>
	Whether axioms fit the world outside is a question that a proof cannot answer. For that, somebody has to go and look, as in 1919.
</p>

<h3 id="trust">Why one trusts an axiom</h3>

<p>
	So could one make up any rules one likes? One could, and nobody would stop us. But good rules are rare. They must not contradict each other, or the game is broken. There should be only a few of them, and still a great deal has to follow: the rules of chess fit on a page, and after more than a thousand years nobody has come to the end of it. And they should be good for something. Many things that we care about have to satisfy them.
</p>

<p>
	Euclid did not pull his five out of a hat either. He had seen stretched ropes, and shadows, and the edge of a ruler. There is a great deal of experience in those sentences.
</p>

<p>
	There is a second reason to trust them, and it comes from the other end: one looks at what grows on top. Whitehead and Russell say it in the introduction to their <em>Principia Mathematica</em> <Cite k="whitehead-russell1910" />. An axiom is not accepted only because it looks right. It is accepted because so many things follow from it that are right, and because nothing has ever followed from it that was wrong. It is like the
	ground under a cathedral. One trusts it because it holds.
</p>

<p>
	And it does not have to be the only ground. Most of mathematics stands on sets today, and we get to know them in <Ref to="foundations/sets-and-functions" />. But people have laid other foundations, too, and one of the newest comes straight out of topology. In <em>homotopy type theory</em> two things are equal when there is a path from one to the other <Cite k="hott2013" />. (What topology does with paths is the subject of <Ref to="topology/homotopy" />.) Its language, type theory, is also the one that programs like Lean understand. They check a proof line by line, down to the rules, so that nobody has to take somebody’s word for it. What lies
	under the floor is a field of its own, the foundations of mathematics, and it is anything but finished.
</p>

<h2 id="statements">Who is who on a page</h2>

<p>Now we have the ground, and we can build. On a page of mathematics nearly every sentence of importance has a name tag. These are the tags, from the bottom to the top.</p>

<ul>
	<li><strong>Axiom.</strong> We begin here. Nobody proves it. Ask: which things satisfy it?</li>
	<li><strong>Definition.</strong> A new word, and exactly what it means. There is nothing to believe. Ask for an example, and for something that just fails.</li>
	<li><strong>Lemma.</strong> A stepping stone: a true statement that is proved because something else needs it. Look ahead to where it is used. (Some lemmas have become more famous than any theorem that they were made for.)</li>
	<li><strong>Proposition.</strong> A true statement of medium size, worth knowing for its own sake.</li>
	<li><strong>Theorem.</strong> The one that it was all about. Ask what is needed, and what you get.</li>
	<li><strong>Corollary.</strong> It drops out of a theorem almost by itself. Ask how.</li>
	<li><strong>Conjecture.</strong> A promise whose reason is still missing, like <Ref to="prelude/reading-math" hash="conjectures">Goldbach’s</Ref>. Nothing may lean on it, unless it says so.</li>
	<li><strong>Example.</strong> A thing that satisfies a definition or shows a theorem at work. It proves nothing, and it often helps more than the proof.</li>
	<li><strong>Remark.</strong> A word in passing. On a first reading you may skip it.</li>
</ul>

<p>
	Lemma, proposition, theorem and corollary all have proofs, and logic makes no difference between them. The tag only tells you what the author thinks of it. What really counts is what stands on what. Here are two families. The first is about triangles, and the second is the one that this book is going to build.
</p>

<Figure title="A family of statements" hint="Click a statement and see what it stands on · then take one away" num="0.8.6">
	<FamilyTree />
	{#snippet caption()}
		The ground is at the bottom, and every line is a real use in a real proof. Choose a corollary, and everything that it stands on lights up, down to the axioms. Then take away the axiom of the one parallel: the angle sum falls and everything above it, but the lemma beside it stays, because it never needed it.
	{/snippet}
</Figure>

<p>
	Take away the parallel, and the \(180°\) are gone. That is what happens in the curved worlds, too: on a ball a triangle has more, and on a saddle it has less. But did we not prove the \(180°\) in <Ref to="prelude/addresses" hash="angles" />, without a word about parallels? We walked once round the triangle and said: now you have turned right round once. In the plane that is so. On a sphere, somebody who walks round a triangle has turned by less. The fifth sentence
	had been hiding in the word “once”. This is what reading with a pencil is good for. (How much a triangle on a curved surface is off, and what that has to do with holes, is told in <Ref to="cohomology/characteristic-classes" />.)
</p>

<p>
	Here is the first family once more, this time the way Euclid built it, from his own five sentences. (The family tree begins with other axioms, which make the proof shorter. There is often more than one way up.) Pull out the fifth stone and see what happens. Then try the others. Does any of them turn out not to be needed?
</p>

<Figure title="Take one stone away" hint="Click a part · click a foundation stone to take it away · drag to turn" num="0.8.7">
	<HouseOfReasons />
	{#snippet caption()}
		Euclid’s proof of the angle sum, as a building. Five axioms are the ground, a lemma is the arch, the theorem is the hall, and a corollary stands on top. Whatever you choose lights up together with everything it stands on. Take away any of the five stones, and only the plan is left: the definition.
	{/snippet}
</Figure>

<p>
	Go back to the family tree once more, to the second family, and look at the definition of homology. It stands on a lemma! That does happen. The line only makes sense if every boundary is a cycle, and somebody has to prove that first. We shall do it at the end of <Ref to="prelude/proofs" />.
</p>

<h3 id="definitions">Definitions are membership tests</h3>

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

<h3 id="hypotheses">Theorems have hypotheses and a conclusion</h3>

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
	theorem, you must check <em>all</em> of its hypotheses. They are not small print. The whole promise hangs on them, as the cake has shown in <Ref to="prelude/reading-math" hash="one-page" />.
</p>

<h2 id="logic">The logic of mathematical sentences</h2>

<p>
	The long words on a page are not the dangerous ones. If you do not know what a kernel is, you notice it, and you look it up. The dangerous ones are so short that you read right over them. You have met one of them over tea and coffee, <em>or</em>. The next one is <em>if</em>, and after it comes <em>every</em>. In everyday language these small words wobble a little, and nobody minds. A
	proof cannot afford that, so mathematics gives each of them one fixed meaning.
</p>

<p>
	Sentences need something to be about, so let us first borrow a few words from <Ref to="foundations/sets-and-functions" />. A <em>set</em> is a collection of
	things, and the things in it are its <em>elements</em>. A set may also have nothing in it, like an empty box; then it is the
	<em>empty set</em>. Two sets will turn up all the time: \(\Z\), the integers \(\dots,-2,-1,0,1,2,\dots\), and \(\R\), the real
	numbers, which are all the points of the number line, whole numbers, fractions, \(\sqrt2\), \(\pi\) and all. (\(\R\) is for “real”; \(\Z\) is for <em>Zahlen</em>, the German word for numbers.) The symbol \(\in\) is
	read “in”: \(3\in\Z\) says that \(3\) is an element of \(\Z\).
</p>

<p>
	Now the sentences. A <dfn>statement</dfn> is a sentence that is either true or false, with no middle way. “\(7\) is a prime number”
	is a true statement; “\(2+2=5\)” is a false one. We need not know which of the two it is: Goldbach’s conjecture is a statement too.
	But “\(x>3\)” is not yet a statement, because its truth depends on \(x\). It becomes one as soon as we know what \(x\) is, or as soon
	as we put “for every \(x\)” or “for some \(x\)” in front of it, which is the subject of the next section. Statements are combined
	with a handful of small words, and those are what we pin down now.
</p>

<h3 id="and-or-not">And, or, not</h3>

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

<h3 id="if-then">If … then: an implication is a promise</h3>

<p>
	The little word that does the most work in mathematics is “if”. The statement “if \(P\) then \(Q\)”, written \(P\Rightarrow Q\) and
	read “\(P\) implies \(Q\)”, is best understood as a <em>promise</em>: whenever \(P\) happens, \(Q\) will happen too. A promise is
	broken in exactly one situation, when \(P\) happens and \(Q\) does not. In every other situation the promise is kept.
</p>

<Figure title="Promises kept and broken" hint="Judge each situation · then compare the columns" num="0.8.8">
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

<h3 id="converse">Converse and contrapositive</h3>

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

<p>
	If it’s a llama, then it’s an animal. Nobody will argue with that. Now swap the two sides, and tell that to the cat.
</p>

<Figure title="Llamas and animals" hint="Choose a sentence · pick somebody and try to break it" num="0.8.9">
	<Meadow />
	{#snippet caption()}
		To break the sentence, somebody would have to stand inside the golden curve and outside the blue one. For the contrapositive it is the same place, and it doesn’t exist. The converse is broken by everybody who stands between the two curves.
	{/snippet}
</Figure>

<p>With numbers it is no different.</p>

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

<p>
	There is one more trap. People who teach statistics love an old story about London: on days when the cab drivers wore coats, there were far more accidents. So, away with the coats?
</p>

<Figure title="Do coats cause accidents?" hint="Make a guess · then ask about the weather" num="0.8.10">
	<CoatsAndRain />
	{#snippet caption()}
		Coats and accidents come together because both come from the rain. Forbid the coats, and nothing changes; stop the rain, and both are gone. An “if” only tells you what comes along with what. It doesn’t tell you why.
	{/snippet}
</Figure>

<p>Can you do better than somebody who looks out of the window? Try the next puzzle before you read its explanation. Most people get it wrong the first time.</p>

<Figure title="Which cards must you turn over?" hint="Tap the cards you would turn · then check" num="0.8.11">
	<WasonCards />
	{#snippet caption()}
		The psychologist Peter Wason tried out such cards in 1966, with letters and numbers, and hardly anybody got them right. The promise is \(P\Rightarrow Q\), with \(P\) = “it rains” and \(Q\) = “the street gets wet”. Only two cards can break it: the rain (check \(P\Rightarrow Q\)) and the dry street (check the
		contrapositive, “dry ⇒ no rain”). Turning over the wet street tests the converse, which nobody promised. With numbers and colours it is the same puzzle in other clothes: \(P\) = “even”, \(Q\) = “gold”.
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

<History title="The E that looks the other way" people="peano">
	<p>
		Giuseppe Peano turned the E round in 1897. For “every” there was no such symbol yet; one put the letter in brackets, like \((x)\), and that had to do. The A was only stood on its head in 1935, by Gerhard Gentzen, so that Peano’s \(\exists\) should have company <Cite k="miller-logic" />.
	</p>
</History>

<p>
	The phrase “\(\in\R\)” names the <em>domain</em>, the collection from which the variable takes its values, and it matters:
	“\(\exists x,\ x^2 = 2\)” is true over the real numbers (\(x=\sqrt2\)) but false over the fractions, as we prove in <Ref to="prelude/proofs" hash="thm-sqrt2" />.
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

<h3 id="order">Order matters</h3>

<p>
	When a sentence has several quantifiers, changing their order can change its meaning completely. Compare: “everyone has a mother” and
	“there is someone who is everyone’s mother”. In symbols, with \(x\) and \(y\) ranging over people:
</p>
\[ \forall x\ \exists y:\ y \text{ is the mother of } x \qquad\text{versus}\qquad \exists y\ \forall x:\ y\text{ is the mother of } x. \]
<p>
	Read them aloud: “for every \(x\) there exists a \(y\) such that \(y\) is the mother of \(x\)”, and “there exists a \(y\) such that, for
	every \(x\), \(y\) is the mother of \(x\)”. The first is true; the second is absurd. The difference is <em>who chooses first</em>. In
	the first, \(y\) is chosen after \(x\), so it may depend on \(x\): each person has their own mother. In the second, one \(y\) must be
	chosen before seeing any \(x\), and it must work for all of them.
</p>

<p>
	Here are two towns. In one of them every lock has its own key. In the other one there is also a key that opens every door. In which would you rather live?
</p>

<Figure title="A key for every lock" hint="Choose a door · swap the two · choose a key" num="0.8.12">
	<DoorsAndKeys />
	{#snippet caption()}
		The same words in another order. First the lock: then the key may depend on it, and every lock may have its own. First the key: then this one key has to open whatever comes. Whoever has one key for all also has a key for each, but not the other way round.
	{/snippet}
</Figure>

<p>
	The best way to feel the difference is to play it as a game. You play \(\exists\): your job is to find the values that make the
	statement true. A Sceptic plays \(\forall\): their job is to choose values that make it false. The quantifiers, read left to right, say
	who moves when. The statement is true exactly when you have a strategy that always wins.
</p>

<Figure title="The quantifier duel" hint="Play several rounds · then swap the order of the quantifiers" num="0.8.13">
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
	(The symbol \(\equiv\) here means “says the same thing as”. Between numbers the same symbol does another job, as in \(8\equiv1\pmod 7\)
	in <Ref to="prelude/remainders" hash="congruence" />.) “Not everyone passed” means “someone did not pass”. “There is no one who passed” means “everyone failed”. When “not”
	passes “and”, “or” or “if … then”, it uses De Morgan’s laws and the rule of the broken promise,
	\(\neg(P\Rightarrow Q)\equiv P\wedge\neg Q\).
</p>

<Figure title="The negation machine" hint="Step through · choose another statement" num="0.8.14">
	<NegationMachine />
	{#snippet caption()}
		The \(\hole{\neg}\) moves inward one step at a time; each step uses one rule (lit up below), and what just changed is shown in
		gold. In the “boss level”, watch what happens to the condition \(\varepsilon>0\): negating “\(\forall\varepsilon>0\)” gives
		“\(\exists\varepsilon>0\)”, so the quantifier flips and the condition stays as it was.
	{/snippet}
</Figure>

<Example title="A sentence about walks" id="walks-negated">
	<p>
		On a sphere the following is true. <em>For every closed walk there exists a patch of the sphere whose whole edge it is.</em> Two quantifiers, “for every” and “there exists”. Now push a “not” through them. <em>There exists a closed walk that is not the whole edge of any patch.</em> On a torus, that is the true one: take the walk once around the tube.
	</p>
	<p>
		So to show that the torus is different, one walk is enough. But you have to show that <em>every</em> patch fails for it, and there are endlessly many. That is why it takes a whole theory, and this theory is homology.
	</p>
</Example>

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

<h2 id="all-the-way-down">All the way down</h2>

<p>
	Now we have all the words. So let us ask once more like the child at the beginning, and this time about the question of this whole course. You need not understand every answer yet. Only look at which kind of sentence it is, and what it leans on. And when you have reached the ground, ask once more.
</p>

<Figure title="Asking like a child" hint="Ask “why?” until you are on the ground · then look under the floor" num="0.8.15">
	<WhyStairs />
	{#snippet caption()}
		Every step carries its real formula, and every “why?” leads one step down: a corollary leans on a theorem, the theorem on lemmas, those on a definition, and at the bottom are the rules for adding. You need not be able to read the formulas yet. Under the floor there are three rules for counting, and nine for sets.
	{/snippet}
</Figure>

<p>
	The last answer is not the one of somebody who is tired of being asked. Every bill, every clock and every bridge in the world is a test for these rules, and they have passed all of them. And if you still want to go deeper, you can dig. Under the numbers there are sets, and under the sets there are people who are still digging. But from here on up there is nothing left to believe. Every step stands on the one below it. A mathematics book is not a pile of true sentences. It is a building, and every sentence in it can tell you what it is standing on.
</p>

<p>
	So now we know what the sentences say. But how does one get from the first sentence to the last? How can a few lines be certain about infinitely many numbers, or about every walk on a torus? That is what <Ref to="prelude/proofs" /> is about.
</p>

<h2 id="exercises">Exercises</h2>

<Exercise level={1} title="Who satisfies the rules?">
	<p>Which of the three rules for a distance (never zero between different points, the same there and back, no detour is shorter) are satisfied?</p>
	<ol type="a">
		<li>Between two towns: the price of the cheapest train ticket, where every journey may be made with several tickets, and the way back always costs the same.</li>
		<li>Between two words with the same number of letters: the number of places at which they differ, as between “lemma” and “llama”.</li>
		<li>Between any two different points: always \(1\).</li>
	</ol>
	{#snippet solution()}
		<p>
			(a) All three, as long as no journey is free. If going by way of a third town were cheaper, that would <em>be</em> the cheapest ticket. (b) All three. The two words differ at two places. And whoever changes a word by way of a third one has to change at least all the places at which the first and the last differ. (c) All three, and it is called the <em>discrete</em> distance. It is a strange one, but a rule is a rule: \(1\) is never more than \(1+1\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="What falls?">
	<p>
		Use Figure 0.8.6. (a) In the first family, which statements survive if you take away the axiom about turning and flipping? (b) In the second one, which survive if you take away “the boundary of a boundary is nothing”? (c) Somebody finds a mistake in the proof of the angle sum. Is the corollary about the four corners then false?
	</p>
	{#snippet solution()}
		<p>
			(a) Only the other two axioms and the two definitions. Both lemmas, the proposition and everything above fall. (b) The rules for sets, and the definitions of a boundary and of the same shape. Homology falls, and with it everything that is made of it. (c) No. It has only lost its support. Perhaps there is another way to it. “Not proved” and “false” are two different things.
		</p>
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

<Exercise level={1} title="Three people on a train">
	<p>
		Three people look out of the window of a train and see a llama. “The llamas here are black”, says the first. “No”, says the second, “some of the llamas here are black.” The third is a mathematician: “There is at least one llama here, and at least one side of it is black.”
	</p>
	<OtherSide />
	<p>Write down what each of them claims, with \(\forall\) and \(\exists\). Which of these claims go further than what they saw? Then look at the llama from the other side: who was right?</p>
	{#snippet solution()}
		<p>
			The first claims: \(\forall\) llama \(x\) here, \(x\) is black. That goes much further than one llama. The second claims: \(\exists\) llama \(x\) here, \(x\) is black. (Strictly speaking even more than one, because of the plural.) That goes further, too, for they saw only one side of it. The third claims: \(\exists\) llama \(x\) here, \(\exists\) side \(s\) of \(x\), \(s\) is black. That is exactly what they saw.
		</p>
		<p>
			Seen from the other side, the llama is white. So it is not a black llama, and the first claim is false: a single counterexample is enough. The second claim has lost its witness. It may still be true, but only if somebody finds another llama that is black all over. The mathematician was right.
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

<h2 id="summary">Summary</h2>

<Recap>
	<ul>
		<li>Every “why?” leads to another one, so a theory has to begin somewhere. The first sentences are its axioms. They are agreements, not certainties: Euclid’s fifth could be replaced, and other geometries came out. We trust them for the experience behind them, and because what has grown on them is right.</li>
		<li>Today axioms are mostly the rules of a game. Whatever satisfies them is a distance, a group or a space, and everything that is proved from them holds for all of these at once.</li>
		<li>A definition gives a name (its “if” means “if and only if”). Lemmas, propositions, theorems and corollaries are proved; the words only say how they are used. A conjecture has no proof yet.</li>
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
	</ul>
</Recap>

<h2 id="further-reading">Further reading</h2>

<FurtherReading items={reading} />
