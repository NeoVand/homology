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
	import Recap from '$lib/components/prose/Recap.svelte';
	import Exercise from '$lib/components/prose/Exercise.svelte';
	import Figure from '$lib/components/prose/Figure.svelte';
	import Term from '$lib/components/prose/Term.svelte';
	import Ref from '$lib/components/prose/Ref.svelte';
	import FurtherReading from '$lib/components/prose/FurtherReading.svelte';
	import Cite from '$lib/components/prose/Cite.svelte';
	import RubberSheet from '$lib/figures/topology/spaces/RubberSheet.svelte';
	import MetricBalls from '$lib/figures/topology/spaces/MetricBalls.svelte';
	import WiggleRoom from '$lib/figures/topology/spaces/WiggleRoom.svelte';
	import TopologyBuilder from '$lib/figures/topology/spaces/TopologyBuilder.svelte';
	import EpsilonDelta from '$lib/figures/topology/spaces/EpsilonDelta.svelte';
	import WrapTear from '$lib/figures/topology/spaces/WrapTear.svelte';
	import CupToDonut from '$lib/figures/topology/spaces/CupToDonut.svelte';
	import LetterLab from '$lib/figures/topology/spaces/LetterLab.svelte';
	import OneCircleManyKnots from '$lib/figures/topology/spaces/OneCircleManyKnots.svelte';
	import FiniteCover from '$lib/figures/topology/spaces/FiniteCover.svelte';
	import IntervalToLine from '$lib/figures/topology/spaces/IntervalToLine.svelte';

	const reading = [
		{
			title: 'Topology Without Tears',
			author: 'Sidney A. Morris',
			url: 'https://www.topologywithouttears.net/',
			note: 'A free, famously gentle book that opens with the definition of a topology and many small finite examples, like those of Figure 2.1.4, and is never in a hurry. The best next read.',
			kind: 'book' as const,
			free: true
		},
		{
			title: 'Topology (2nd edition)',
			author: 'James R. Munkres',
			note: 'The standard university text on point-set topology (Prentice Hall, 2000). Chapters 2–3 cover everything here, with full proofs and many exercises. Precise and patient, but a real step up.',
			kind: 'book' as const
		},
		{
			title: 'How does a topologist classify the letters of the alphabet?',
			author: 'Rafael López (arXiv, 2014)',
			url: 'https://arxiv.org/abs/1410.3364',
			note: 'A short, playful paper that does for the whole alphabet what our Letter Lab does, using TeX’s sans-serif capitals. Its font gives nine classes instead of our eight: there G has a spur, K’s arms meet the stem at two points, and Q’s tail crosses the loop.',
			kind: 'paper' as const,
			free: true
		},
		{
			title: 'What Does Compactness Really Mean?',
			author: 'Evelyn Lamb (Scientific American blog, 2017)',
			url: 'https://www.scientificamerican.com/blog/roots-of-unity/what-does-compactness-really-mean/',
			note: 'A friendly essay on the most slippery idea in this chapter: what open covers have to do with being small, and how adding points to a set can make it compact.',
			kind: 'web' as const,
			free: true
		},
		{
			title: 'Topology vs “a” Topology',
			author: 'Kelsey Houston-Edwards (PBS Infinite Series)',
			url: 'https://www.pbs.org/video/topology-vs-a-topology-6onwsj/',
			note: 'A ten-minute video on why the rules for open sets look the way they do. It goes well with our section on topological spaces.',
			kind: 'video' as const,
			free: true
		},
		{
			title: 'Algebraic Topology, Chapter 0',
			author: 'Allen Hatcher',
			url: 'https://pi.math.cornell.edu/~hatcher/AT/ATch0.pdf',
			note: 'Where we are heading: the opening chapter of the standard graduate text. Read it after the next two chapters of this book; it assumes this chapter as background.',
			kind: 'notes' as const,
			free: true
		}
	];
</script>

<Epigraph author="James Munkres" source="Topology, 2nd ed. (2000)">…a set can be open, or closed, or both, or neither!</Epigraph>

<p class="lead">
	Take up the lump of clay from the first page of this book once more. You have squashed it, stretched it and pushed your thumb
	through it, and a clay doughnut became a coffee cup without a single cut. Hence the old joke: a topologist cannot tell the two
	apart. But the joke leaves two questions open. In what sense are a cup and a doughnut “the same”? And when two shapes are
	<em>different</em>, how could we ever <em>prove</em> it?
</p>

<p>
	The rule of the game in <Ref to="prelude/shape-of-a-question" /> was: stretching, bending and squeezing are allowed, tearing and
	gluing are not. That is good enough for clay. For mathematics we have to say what a “shape” is, and what it means to stretch one
	without tearing it. Two short definitions will do both, <em>topological space</em> and <em>continuous map</em>, and we will reach
	them by small steps, starting from something everyone already understands: distance. (The groups and matrices of Part I may rest in
	their toolbox meanwhile. Their turn comes soon enough.)
</p>

<Ahead>
	<p>
		Three things from this chapter will be in daily use for the rest of the book. The first is <em>continuity</em>, which is “no
		tearing” made precise. Its definition looks backwards, like the reversed arrows you met in
		<Ref to="foundations/sets-and-functions" /> and <Ref to="foundations/linear-algebra" />, and in Part IV that backward look grows
		into cohomology. The second is <em>homeomorphism</em>, the precise form of “the same shape”. Homology, the subject of Part III,
		attaches a list of numbers and groups to a space, and <strong>homeomorphic spaces get the same list</strong>. So when two lists
		differ, the spaces differ, and that is how we will prove it. The third is a pair of features that no stretching can change:
		<em>connectedness</em>, which comes back as \(H_0\), the simplest of the homology groups, and <em>compactness</em>, which every
		space built from finitely many simple pieces has. Those are the spaces we will compute with.
	</p>
</Ahead>

<h2 id="rubber-sheet">Rubber-sheet geometry</h2>

<p>
	Imagine drawing on a sheet of very stretchy rubber. Draw a closed loop, put a dot inside it and another dot outside it, and
	draw a curve that crosses the loop. Now grab the sheet and pull. Lengths change. Areas change. Straight lines go wavy, circles
	turn into blobs, right angles open out. Almost everything a geometry teacher would measure is destroyed.
</p>
<p>
	And yet some things stubbornly refuse to change. The dot that was inside the loop is still inside it. The dot outside is
	still outside. The loop is still one closed curve, and the curve still crosses it the same number of times. Pull as long as you
	like, these facts stay, <em>unless</em> you tear the sheet, or press two parts of it together so hard that they stick. Try it in
	Figure 2.1.1.
</p>

<Figure num="2.1.1" title="A rubber sheet" hint="Pull the sheet anywhere, or by the gold pins · then tear it or glue it">
	<RubberSheet />
	{#snippet caption()}
		Pull as you like: the measurements change, the four facts stay. The other two buttons break the rules. A tear through the
		loop opens it, and the dot inside can get out without crossing anything; two points of the loop glued together pinch it into
		a figure eight, with two insides instead of one.
	{/snippet}
</Figure>

<p>
	This is where topology begins. We want to keep the information that survives stretching, and deliberately forget everything else.
	What survives is all about <em>nearness</em>: which points are close to which, which regions touch, what is surrounded by what.
	Distances themselves are forgotten, since the rubber can stretch them. But “being close” is not forgotten, because stretching never
	rips neighbouring points apart.
</p>
<p>
	So here is the plan. First we describe nearness with the help of distance, because distance is familiar. Then we notice that
	all the facts we care about can be stated without mentioning any particular distance, using only certain sets called
	<em>open sets</em>. Finally we throw the distance away and keep only the open sets. What remains is a
	<strong>topological space</strong>: a set of points together with a precise notion of nearness, and nothing else.
</p>

<h2 id="distance">Measuring distance: metric spaces</h2>

<p>
	How far is it from \(A\) to \(B\)? In <Ref to="prelude/distance" hash="rulers" /> we had three answers for one and the same trip: seven by taxi, five for a bird, and four for the king on a chessboard. All three
	were right, and then we stayed with the bird. Now we take the others along as well, and to begin with we write down what each of them does with two addresses.
</p>
<p>
	A point of the plane is a pair of numbers \(x = (x_1, x_2)\), which say how far east it lies and how far north. The
	<strong>straight-line distance</strong> of the bird, or Euclidean distance, between \(x\) and \(y = (y_1, y_2)\) comes from <Ref to="prelude/distance" hash="distance">Pythagoras’ theorem</Ref>. The step
	east–west and the step north–south are the two short sides of a right triangle, and the straight line is the long side:
</p>
\[ d_2(x, y) = \sqrt{(x_1 - y_1)^2 + (x_2 - y_2)^2}. \]
<p>
	If \(y\) lies four blocks east and three blocks north of \(x\), this is \(\sqrt{16 + 9} = 5\) blocks. The <strong>taxicab
	distance</strong> (or Manhattan distance) adds up how far you must go east–west and how far north–south, \(4 + 3 = 7\) blocks for the same trip:
</p>
\[ d_1(x, y) = \abs{x_1 - y_1} + \abs{x_2 - y_2}. \]
<p>
	(Here \(\abs{t}\), read “the absolute value of \(t\)”, means \(t\) with its minus sign removed, if it has one: \(\abs{-3} = 3\)
	and \(\abs{3} = 3\).) The king’s is called the <strong>max distance</strong>, \(d_\infty(x, y) = \max(\abs{x_1 - y_1},
	\abs{x_2 - y_2})\), and it keeps only the larger of the two numbers. He can go one square across and one square up in a single
	move, and so the smaller number costs him nothing extra: for our trip he needs \(4\). The little subscripts \(1, 2, \infty\) (“one”,
	“two”, “infinity”) are just names.
</p>
<p>
	What do these three have in common? They keep <Ref to="prelude/distance" hash="three-rules">three rules</Ref>, which we have already put into words. Mathematicians turn this round: whatever keeps
	the three rules is a distance, wherever it comes from. So here they are once more, as a definition.
</p>

<Definition title="Metric space" id="def-metric">
	<p>
		A <dfn>metric</dfn> on a set \(X\) is a rule \(d\) that gives, for every two points \(x, y \in X\), a real number
		\(d(x, y)\), “the distance from \(x\) to \(y\)”, such that for all \(x, y, z \in X\):
	</p>
	<ol>
		<li><strong>Positivity:</strong> \(d(x, y) \ge 0\), and \(d(x, y) = 0\) exactly when \(x = y\).</li>
		<li><strong>Symmetry:</strong> \(d(x, y) = d(y, x)\).</li>
		<li><strong>Triangle inequality:</strong> \(d(x, z) \le d(x, y) + d(y, z)\).</li>
	</ol>
	<p>A set together with a metric is a <dfn>metric space</dfn>.</p>
</Definition>

<p>
	Each rule is common sense. Distances are never negative, and the only point at distance zero from you is yourself. The way
	there is as long as the way back. And the triangle inequality says that a detour through \(y\) can never be a shortcut: going
	from \(x\) to \(z\) directly is at most as long as going via \(y\). All three of our distances obey all three rules. For the straight-line distance, the third rule says that one side of a triangle is never longer than the other two together, an old theorem of Euclid’s, and we take it from him. The distance along a line, \(d(x, y) = \abs{x - y}\) for real numbers, obeys the rules too. So does the straight-line distance in any dimension \(n\), where \(\R^n\) (read “R n”) is the set of lists of \(n\) real numbers: <Ref to="prelude/distance" hash="distance-in-n">square the \(n\) differences, add them up and take the root</Ref>.
</p>
<p>
	A slightly mischievous example shows how loose the definition is. On <em>any</em> set, declare that the distance between two
	different points is always \(1\), and the distance from a point to itself is \(0\). You can check that the three rules hold.
	This is the <strong>discrete metric</strong>: every point is at arm’s length from every other, and nothing is close to
	anything.
</p>

<Figure num="2.1.2" title="Three rulers for the plane" hint="Drag A and B to other corners">
	<MetricBalls />
	{#snippet caption()}
		The city: at first \(B\) is \(5\) blocks from \(A\) as the crow flies, \(7\) by taxi and \(4\) king’s moves. Every
		taxi route that never turns back is equally long. The balls, all the points at distance less than \(1\) from \(x\): a
		diamond for the taxicab distance, a disk for the straight-line distance, a square for the max distance, each inside the
		next. The rims are dashed because they do not belong to the balls.
	{/snippet}
</Figure>

<p>
	The balls of Figure 2.1.2 will do most of the work in this chapter. The <dfn>open ball</dfn> of radius \(r\)
	around a point \(x\) is the set of all points less than \(r\) away from \(x\):
</p>
\[ B(x, r) = \setb{y \in X}{d(y, x) < r}. \]
<p>
	(Read this as “the set of all \(y\) in \(X\) such that the distance from \(y\) to \(x\) is less than \(r\)”. The letters are for “ball”, “radius” and “distance”.) With the
	straight-line distance in the plane, \(B(x, r)\) is a round disk without its rim. It is called “open” because the rim, where the
	distance equals \(r\), is left out. With the taxicab distance the same formula gives a diamond, and with the max distance
	a square. On the real line, \(B(x, r)\) is the interval from \(x - r\) to \(x + r\), endpoints excluded. With the discrete
	metric, a ball of radius \(\tfrac12\) contains just its centre: everything else is at distance \(1\).
</p>

<h2 id="open-sets">Open sets: room to wiggle</h2>

<p>
	Think of a region of the plane, a pond say, and a point inside it. Call the point <em>comfortably inside</em> if you can draw some
	disk around it, however small, that stays entirely in the pond. A frog sitting at such a point has room to wiggle in every
	direction without getting its feet dry.
</p>
<p>
	Points well inside the pond are comfortably inside. What about a point right on the shore? If the shore belongs to the
	region, then every disk around a shore point, no matter how tiny, pokes out over the land. Shore points have no wiggle room.
</p>

<Definition title="Open set" id="def-open">
	<p>
		A subset \(U\) of a metric space \(X\) is <dfn>open</dfn> if every point of \(U\) has some wiggle room: for every \(x \in U\)
		there is a radius \(r > 0\) with \(B(x, r) \subseteq U\).
	</p>
</Definition>

<p>
	Read the definition slowly, because its shape (“for every point there exists a radius”) will come back. The radius is allowed
	to depend on the point: points near the edge of \(U\) may need very small balls. What is <em>not</em> allowed is a point
	where no radius at all works. Play with Figure 2.1.3: drag the point \(x\) around different regions and watch the largest ball
	that fits.
</p>

<Figure num="2.1.3" title="Wiggle room" hint="Drag x (or focus it and use the arrow keys) · switch regions and rulers">
	<WiggleRoom />
	{#snippet caption()}
		A solid edge belongs to the set; a dashed edge does not. A set is open when every one of its points has a ball around it
		inside the set, so a solid edge anywhere spoils openness. Now switch the ruler: the balls change shape, but which points
		have room never changes.
	{/snippet}
</Figure>

<Example title="Intervals">
	<p>
		On the real line, the <Term t="interval">open interval</Term> \((0, 1)\) (all numbers strictly between \(0\) and \(1\)) is open: a point \(x\) in it is
		at distance \(\min(x, 1 - x)\), the smaller of \(x\) and \(1 - x\), from the nearer end, and the ball with that radius stays
		inside. The closed interval \([0, 1]\) (now \(0\) and \(1\) are included) is not open, because the point \(0\) has no room on
		its left. The half-open interval \([0, 1)\) is not open either, for the same reason.
	</p>
</Example>

<p id="balls-are-open">
	And an open ball is an open set, as its name promises. Take a point \(y\) in \(B(x, r)\). Its distance to \(x\) is less than
	\(r\), so \(s = r - d(x, y)\) is positive, and that is room enough. If \(d(y, z) < r - d(x, y)\), then \(d(x, y) + d(y, z) < r\) (<Ref to="prelude/toolkit" hash="inequalities">add \(d(x, y)\) to both sides</Ref>), and the triangle inequality gives \(d(x, z) \le d(x, y) + d(y, z) < r\). So \(B(y, s)\) lies inside \(B(x, r)\), whatever the metric.
</p>

<p>
	Two facts about open sets take only a few lines to check, and the whole theory will rest on them.
</p>

<Proposition title="Unions and intersections" id="prop-union">
	<p>In a metric space:</p>
	<ol>
		<li>any union of open sets is open, even a union of infinitely many;</li>
		<li>the intersection of <em>two</em> open sets is open, and so (two at a time) is the intersection of finitely many.</li>
	</ol>
</Proposition>

<Proof>
	<p>
		(1) If \(x\) lies in the union, it lies in one of the sets, say \(U\). Some ball around \(x\) fits in \(U\), and therefore
		in the union, which is bigger.
	</p>
	<p>
		(2) If \(x\) lies in both \(U\) and \(V\), there is a ball of radius \(r\) around \(x\) inside \(U\) and one of radius \(s\)
		inside \(V\). The ball whose radius is the smaller of the two, \(\min(r, s)\), fits inside both.
	</p>
</Proof>

<Warning title="Infinitely many intersections can go wrong">
	<p>
		The trick in (2) is to take the smallest radius. With finitely many radii there is always a smallest one, and it is
		positive. With infinitely many radii, they can shrink to nothing. For example, the intervals \((-1, 1)\), \((-\tfrac12,
		\tfrac12)\), \((-\tfrac13, \tfrac13)\), … are all open, but the only number in all of them is \(0\). Their intersection is
		the single point \(\set{0}\), which is not open: it contains no interval at all around \(0\).
	</p>
</Warning>

<p>
	Does it matter which ruler we use? Look again at the three balls of radius \(1\) in Figure 2.1.2: the diamond sits inside the disk,
	which sits inside the square. In general,
</p>
\[ d_\infty(x, y) \;\le\; d_2(x, y) \;\le\; d_1(x, y) \;\le\; 2\, d_\infty(x, y). \]
<p>
	Think of the right triangle between \(x\) and \(y\). Its longer leg is no longer than the long side, the long side is no longer than the two legs together, and the two legs together are at most twice the longer one.
</p>
<p>
	The larger the distance, the harder it is to stay within \(r\) of a point, and so the smaller the ball. The taxicab distance is the
	largest of the three, so it has the smallest ball: the diamond of radius \(r\) sits inside the disk of radius \(r\), and the disk
	inside the square.
</p>
<p>
	Does the disk fit into the diamond too? Yes, once we shrink it. The inequality \(d_1 \le \sqrt2\, d_2\) (you will prove it in <a
		href="#ex-two-rulers">an exercise</a
	>) says that anything within straight-line distance \(r/\sqrt2\) is within taxicab distance \(r\), so a smaller disk sits inside every
	diamond. In the same way, the last inequality of the chain puts the square of radius \(r/2\) inside the diamond of radius \(r\).
	So <em>whenever a ball of one kind fits around a point, inside some set, a ball of each other kind fits too</em>.
</p>

<KeyIdea>
	<p>
		The straight-line, taxicab and max distances give the plane <strong>the same open sets</strong>. They disagree about
		distances, but they agree completely about wiggle room. So “open” is a more robust idea than “distance”: it is the
		part of the information that survives a change of ruler.
	</p>
</KeyIdea>

<h3>Closed sets</h3>

<p>
	What about sets like the closed disk, which contain their whole rim? They have their own name. The <dfn>complement</dfn> of a
	set \(A \subseteq X\) is everything in \(X\) that is not in \(A\); it is written \(X \setminus A\) (read “\(X\) minus
	\(A\)”).
</p>

<Definition title="Closed set" id="def-closed">
	<p>A subset \(A\) of \(X\) is <dfn>closed</dfn> if its complement \(X \setminus A\) is open.</p>
</Definition>

<p>
	The closed disk is closed because the part of the plane outside it is open: every point outside the disk has a little ball
	around it that stays outside. Intuitively, a set is closed when it contains its whole edge, that is, every point it gets
	arbitrarily close to. To say this precisely, call \(x\) a <dfn>limit point</dfn> of \(A\) if every ball around \(x\), however
	small, contains a point of \(A\) other than \(x\) itself. Then a set is closed if and only if it contains all of its limit
	points (<a href="#ex-limit-points">an exercise</a> asks you to see why). The closed interval \([0, 1]\) is closed. So are a single
	point and the set \(\Z\) of whole numbers: they have no limit points at all, so none is missing.
</p>
<p id="interior-and-closure">
	Two more words will be useful later. The points of \(A\) that have room inside \(A\), a whole little ball, make up the <dfn>interior</dfn> of \(A\), the largest open set inside it. If we add to \(A\) all its limit points instead, we get its <dfn>closure</dfn>, the smallest closed set around it. The interior of \([0, 1)\) is \((0, 1)\), and its closure is \([0, 1]\).
</p>

<p>
	The words “open” and “closed” come from these examples, and they are a little unfortunate, because in everyday language a
	door that is not open is closed. Sets are not like doors: as the epigraph of this chapter warns, a set can be open, or closed,
	or both, or neither. The half-open interval \([0, 1)\) is neither: it is not open (no room at \(0\)) and not
	closed (it gets arbitrarily close to \(1\) without containing it). And the whole real line \(\R\) is both: it is open (every
	point has all the room in the world) and closed (its complement is the empty set \(\varnothing\), which is open because it
	has no points that could fail the test). Sets that are both are sometimes called <dfn>clopen</dfn>.
</p>

<Question>
	<p>
		Is the empty set open? The definition says: every point of \(\varnothing\) has a ball around it inside \(\varnothing\). Since
		\(\varnothing\) has no points, there is nothing to check, and the statement is true. It is <em>vacuously</em> true, as we said
		in <Ref to="prelude/logic" hash="if-then" />. Make sure this feels right before you go on: it is the reason why \(\R\) is closed.
	</p>
</Question>

<Warning title="Open depends on where you stand">
	<p>
		Whether a set is open depends on the space it lives in. Inside the real line, \([0, \tfrac12)\) is not open: the point \(0\)
		has no room on its left. But if our whole universe is the interval \([0, 1]\), there <em>is</em> no left of \(0\): the
		“ball” of radius \(\tfrac14\) around \(0\) in the space \([0, 1]\) is \([0, \tfrac14)\), which fits inside \([0, \tfrac12)\).
		So \([0, \tfrac12)\) <em>is</em> open as a subset of \([0, 1]\). Always ask: open in what?
	</p>
</Warning>

<h2 id="topological-spaces">Forgetting the ruler: topological spaces</h2>

<p>
	We now have two kinds of information about the plane: distances, which stretching destroys, and open sets, which survive a
	change of ruler. Later in this chapter we will see that continuity, connectedness and compactness, the three concepts we are
	after, can be described using open sets alone. So let us be bold, throw the distance away, and keep only the list of open sets.
	Which lists are allowed? Those that have the properties we proved above, and that include the two extreme cases: nothing at all,
	and the whole space.
</p>

<Definition title="Topological space" id="def-topology">
	<p>
		A <dfn>topology</dfn> on a set \(X\) is a collection \(\mathcal T\) of subsets of \(X\), called the <dfn>open sets</dfn>,
		such that:
	</p>
	<ol>
		<li>\(\varnothing\) and \(X\) are open;</li>
		<li>any union of open sets is open (however many sets there are);</li>
		<li>the intersection of any two open sets is open (and so of any finite number of them).</li>
	</ol>
	<p>
		A <dfn>topological space</dfn> is a set together with a topology, written \((X, \mathcal T)\), or simply \(X\) when the
		topology is clear. Its elements are called <dfn>points</dfn>.
	</p>
</Definition>

<p>
	(The curly \(\mathcal T\) is just a capital T, for “topology”.) Notice what this definition does <em>not</em> say. It does not
	say what the points are: they can be numbers, pairs of numbers, letters, functions, anything. It does not mention distance,
	angles, straight lines or size. It describes a <em>role</em>: here is a list of sets that behaves like the open sets of a metric
	space, and anything that plays the role counts. The word “topology” is a little overloaded. “Topology” is the subject, while
	“a topology on \(X\)” is a particular collection of open sets.
</p>

<h3>Why these rules?</h3>

<p>
	The first answer is the one we have already given: the open sets of every metric space obey them. (The empty set is open because
	there is nothing to check, and the whole space because every ball lies in it.) So every metric space is automatically a topological
	space, and any theorem we prove about topological spaces will apply to all of them at once.
</p>
<p>
	The second answer explains the strange asymmetry: any union, but only finite intersections. Think of an open
	set as a <em>property you can confirm by a finite measurement</em>. Suppose you want to know whether a number \(x\), which you
	can measure to any precision you like, lies in the open interval \((0, 1)\). If it does, then a precise enough measurement
	will eventually show it: once you know \(x\) to within a small enough error, you can be sure. (For
	\((0, 1]\) this fails: if \(x\) is exactly \(1\), no finite measurement can confirm that \(x \le 1\), because \(x\) might
	still be a hair more. That is why \((0, 1]\) is not open.) Now:
</p>
<ul>
	<li>
		To confirm “\(x\) has property \(P_1\) <em>or</em> \(P_2\) <em>or</em> \(P_3\) or …”, even infinitely many, it is enough to
		confirm <em>one</em> of them, which is a finite job. So unions of open sets are open.
	</li>
	<li>
		To confirm “\(P_1\) <em>and</em> \(P_2\)”, you confirm both, one after the other: still a finite job. But to confirm
		infinitely many properties at once you might need infinitely many measurements, which you can never finish. So only finite
		intersections are guaranteed to be open.
	</li>
</ul>
<p>
	This “observable properties” picture comes from computer science, where topology describes what a program can find out in
	finite time <Cite k="vickers1989" />. Keep it alongside the wiggle-room picture; both will help later.
</p>

<h3>Examples, from blurry to sharp</h3>

<Example title="The usual topologies">
	<p>
		The real line \(\R\), the plane \(\R^2\), space \(\R^3\) and every \(\R^n\) get their topology from the straight-line
		distance (or from the taxicab distance, which gives the same open sets). This is called the <dfn>usual</dfn> or
		<dfn>standard</dfn> topology, and whenever we mention \(\R^n\) without saying more, this is the one we mean.
	</p>
</Example>

<p>
	Two extreme examples exist on every set, and all the others lie between them. In the <dfn>discrete topology</dfn>, <em>every</em>
	subset is open. It is the topology of the discrete metric (each single point is a ball of radius \(\tfrac12\), and any set is a
	union of single points), and it is the sharpest possible view: every point is isolated from every other. In the
	<dfn>indiscrete topology</dfn>, the only open sets are \(\varnothing\) and \(X\). It is the blurriest possible view: no open set
	can tell any two points apart. Check that both obey the three rules.
</p>
<p>
	Between the two extremes there are usually very many topologies. On a set with three points, \(X = \set{a, b, c}\), there are
	\(29\). Figure 2.1.4 lets you hunt for them, and the checker tells you which rule your collection breaks.
</p>

<Figure num="2.1.4" title="Build a topology" hint="Click a subset to make it open (or Enter on the keyboard)">
	<TopologyBuilder />
	{#snippet caption()}
		The eight subsets of \(X = \set{a, b, c}\), each linked to the subsets one size bigger. Choose which ones are open. For
		instance \(\set{\varnothing, \set{a}, \set{b}, X}\) fails, because \(\set{a} \cup \set{b} = \set{a, b}\) is missing; add
		\(\set{a, b}\) and it becomes a topology.
	{/snippet}
</Figure>

<p id="neighbourhoods">
	A last piece of vocabulary. If \(x\) is a point of a topological space, an open set containing \(x\) is called a
	<dfn>neighbourhood</dfn> of \(x\): a region that gives \(x\) some room. In a metric space every neighbourhood of \(x\)
	contains a ball around \(x\), by the definition of “open”.
</p>

<h3>New spaces from old: subspaces and products</h3>

<p>
	What are the open sets of a circle, or of a sphere? A circle is not an open subset of the plane, nor a sphere of space. They are
	thin shapes with no wiggle room at all: every ball around one of their points pokes out on both sides. But you have already
	seen the rule that helps. Inside \([0, 1]\), the set \([0, \tfrac12)\) was open, because it is what we see there of the open
	interval \((-\tfrac12, \tfrac12)\). In general: <em>an open set of the small space is what you see of an open set of the big space
	when you look only at the small space</em>.
</p>

<Definition title="Subspace topology" id="def-subspace">
	<p>
		If \(A\) is a subset of a topological space \(X\), the <dfn>subspace topology</dfn> on \(A\) declares a set open when it is
		of the form \(U \cap A\) for some open set \(U\) of \(X\).
	</p>
</Definition>

<p>
	The unit circle \(S^1\) is the set of points \((x_1, x_2)\) in the plane with \(x_1^2 + x_2^2 = 1\). A small open disk in the plane
	that crosses the circle meets it in an <em>open arc</em>, an arc without its two end points, and these open arcs (and their
	unions) are the open sets of \(S^1\). In the same way the sphere \(S^2\) sits in \(\R^3\), and its open sets are the round
	patches you cut out of it with open balls, and their unions. The circle and the sphere are named after their dimension: \(S^1\) is
	one-dimensional (an ant on it can only walk forwards or backwards) and \(S^2\) is two-dimensional, a surface.
</p>
<p>
	There is a similar recipe for building a space from two others. Recall from <Ref to="foundations/sets-and-functions" /> that the
	<Term t="cartesian-product">Cartesian product</Term> \(X \times Y\) is the set of all pairs \((x, y)\) with \(x \in X\) and
	\(y \in Y\). The <dfn>product topology</dfn> on \(X \times Y\) takes as its basic open sets the “open rectangles” \(U \times
	V\), with \(U\) open in \(X\) and \(V\) open in \(Y\), and calls a set open when it is a union of such rectangles. The product
	\(\R \times \R\) is the plane \(\R^2\) with its usual topology (an open disk is a union of tiny open rectangles). The product
	\(S^1 \times [0, 1]\) is a cylinder: say how far round a point is, and how high up. And the product \(S^1 \times S^1\) of two
	circles is the surface of a doughnut, the <strong>torus</strong> you steered with two dials in that same chapter: one angle round
	the tube, one round the hole.
</p>

<h2 id="continuity">Continuity: no tearing</h2>

<p>
	We have a precise notion of space. Now we need a precise notion of “stretching without tearing”. In topology, a stretching is
	a <em>function</em>, a rule that sends each point of one space to a point of another, with a special property called
	continuity. Let us discover the property on the real line first, where we can draw graphs.
</p>
<p>
	Draw the <Ref to="prelude/addresses" hash="graphs">graph</Ref> of a function \(f\). Informally, \(f\) is continuous if you can draw its graph without lifting your pen. Look at
	the function with a jump in Figure 2.1.5. Near \(a = 2\), the inputs are very close to each other, but the outputs leap from
	about \(0.6\) to about \(1.6\). Points that were neighbours have been torn apart. Continuity is the promise that this never
	happens: <em>inputs that are close enough produce outputs that are close</em>.
</p>
<p>
	How close is “close enough”? To settle it, we play a game against an old acquaintance, the Sceptic of
	<Ref to="prelude/logic" hash="order" />. The Sceptic names a tolerance \(\varepsilon\) (the Greek letter epsilon, by tradition a small
	positive number). You reply with a window \(\delta\) (delta), chosen so that every input within \(\delta\) of \(a\) produces an
	output within \(\varepsilon\) of \(f(a)\). If you can always reply, however small the Sceptic makes \(\varepsilon\), the function
	is continuous at \(a\).
</p>

<Definition title="Continuity (ε–δ)" id="def-continuity-epsilon">
	<p>
		A function \(f \colon \R \to \R\) is <dfn>continuous at</dfn> the point \(a\) if for every \(\varepsilon > 0\) there exists a
		\(\delta > 0\) such that
	</p>
	\[ \abs{x - a} < \delta \quad\text{implies}\quad \abs{f(x) - f(a)} < \varepsilon. \]
	<p>It is <dfn>continuous</dfn> if it is continuous at every point.</p>
</Definition>

<p>
	The order of the quantifiers is the order of the moves. First the Sceptic picks \(\varepsilon\) (“for every
	\(\varepsilon\)”), then you answer with \(\delta\) (“there exists \(\delta\)”), and your \(\delta\) may depend on the \(\varepsilon\) you were given.
</p>
<p>
	Here is a round in numbers. Take \(f(x) = 2x\) and \(a = 3\), so \(f(a) = 6\). The Sceptic says \(\varepsilon = 0.1\): the output must stay between \(5.9\) and \(6.1\). You answer \(\delta = 0.05\), because an input between \(2.95\) and \(3.05\) has its output between \(5.9\) and \(6.1\). If the Sceptic says \(0.001\), you say \(0.0005\). You always answer half of what you are given, and you never lose. Now play a few rounds yourself.
</p>

<Figure num="2.1.5" title="The epsilon–delta game" hint="Drag the teal ε, then the violet δ · drag a along the axis · press “smaller ε!”">
	<EpsilonDelta />
	{#snippet caption()}
		Teal: the band of outputs within \(\varepsilon\) of \(f(a)\). Violet: the window of inputs within \(\delta\) of \(a\). You win
		if the graph over the window stays in the band (green). At the jump, no window works, however narrow, as soon as
		\(\varepsilon\) is smaller than the jump itself. The steep function needs very narrow windows, but some window always works.
	{/snippet}
</Figure>

<h3>From the game to open sets</h3>

<p>
	The ε–δ definition speaks of distances, which we have promised to forget. Let us translate it. The inputs within \(\delta\)
	of \(a\) form the ball \(B(a, \delta)\); the outputs within \(\varepsilon\) of \(f(a)\) form the ball \(B(f(a), \varepsilon)\).
	So continuity at \(a\) says: for every ball around \(f(a)\), some ball around \(a\) is sent entirely inside it.
</p>
<p>
	The balls around \(f(a)\) can make way for open sets. An open set \(V\) that contains \(f(a)\) contains a whole ball around
	\(f(a)\), and that ball is itself an open set. So continuity at \(a\) also says: for every open set \(V\) that contains \(f(a)\),
	some ball around \(a\) is sent inside \(V\).
</p>
<p>
	Now bring in the <Term t="preimage">preimage</Term> from <Ref to="foundations/sets-and-functions" />. For a function \(f \colon X
	\to Y\) and a set \(V \subseteq Y\), the preimage \(f^{-1}(V)\) is the set of all points of \(X\) that \(f\) sends into \(V\):
</p>
\[ f^{-1}(V) = \setb{x \in X}{f(x) \in V}. \]
<p>
	(Despite the notation, this makes sense even when \(f\) has no inverse function: it simply asks “who lands in \(V\)?”) In this
	language, “\(B(a, \delta)\) is sent inside \(V\)” means “\(B(a, \delta) \subseteq f^{-1}(V)\)”. So a function is continuous
	at every point if and only if, for every open \(V\) in the target, every point of \(f^{-1}(V)\) has a little ball around it inside
	\(f^{-1}(V)\). But a set whose points all have such a ball is an open set! In short, continuity means that <em>every preimage of an open set is open</em>. Take \(f(x) = x^2\) and the open interval \((1, 4)\). Which numbers have their square between \(1\) and \(4\)? Those between \(1\) and \(2\), and those between \(-2\) and \(-1\). So \(f^{-1}\big((1, 4)\big) = (-2, -1) \cup (1, 2)\), which is open too.
</p>

<Theorem title="Continuity without distances" id="thm-preimage">
	<p>
		For a function \(f \colon X \to Y\) between metric spaces, the following are equivalent: (a) \(f\) satisfies the ε–δ
		condition at every point, with \(d(x, a) < \delta\) and \(d(f(x), f(a)) < \varepsilon\) in place of the absolute values;
		(b) for every open set \(V \subseteq Y\), the preimage \(f^{-1}(V)\) is open in \(X\).
	</p>
</Theorem>

<Proof>
	<p>
		(a) ⇒ (b): let \(V\) be open and \(a \in f^{-1}(V)\). Since \(f(a) \in V\) and \(V\) is open, some ball \(B(f(a),
		\varepsilon)\) lies in \(V\). By (a) some ball \(B(a, \delta)\) is sent into \(B(f(a), \varepsilon)\), hence into \(V\); that
		is, \(B(a, \delta) \subseteq f^{-1}(V)\). So every point of \(f^{-1}(V)\) has room: it is open.
	</p>
	<p>
		(b) ⇒ (a): given \(a\) and \(\varepsilon\), the ball \(V = B(f(a), \varepsilon)\) is open (<a href="#balls-are-open">as every
		ball is</a>), so by (b) its preimage is open and contains \(a\). Hence some ball \(B(a, \delta)\) lies inside
		\(f^{-1}(V)\), which is the ε–δ condition.
	</p>
</Proof>

<p>
	Condition (b) mentions only open sets, so it makes sense in any topological space. We take it as the definition.
</p>

<Definition title="Continuous map" id="def-continuous">
	<p>
		A function \(f \colon X \to Y\) between topological spaces is <dfn>continuous</dfn> if the preimage \(f^{-1}(V)\) of every
		open set \(V \subseteq Y\) is open in \(X\). From now on, a <dfn>map</dfn> between spaces is always a continuous function.
	</p>
</Definition>

<Intuition title="Why preimages, not images?">
	<p>
		It might seem more natural to ask that a continuous function send open sets to open sets. It does not work. The constant
		function \(f(x) = 7\) is as continuous as a function can be, yet it sends the open interval \((0, 1)\) to the single point
		\(\set{7}\), which is not open. And \(x \mapsto x^2\) sends \((-1, 1)\) to \([0, 1)\), not open either. Images misbehave;
		preimages never do.
	</p>
	<p>
		This is the fourth of the book’s recurring ideas, <strong>reversed arrows</strong>, which you met with preimages in
		<Ref to="foundations/sets-and-functions" /> and with the transpose in <Ref to="foundations/linear-algebra" />. Here it becomes the
		very definition of continuity: \(f\) goes from \(X\) to \(Y\), but the information about open sets travels backwards, from
		\(Y\) to \(X\). The same reversal leads to cohomology in <Ref to="cohomology/cochains" />.
	</p>
</Intuition>

<p id="cos-and-sin">
	One of the examples below is the <Ref to="prelude/circle" hash="cos-and-sin">walk round the circle</Ref> that we packed for the journey, with its two functions, cosine and sine. Stand on the unit circle at \((1, 0)\), the point farthest to the
	right, and walk anticlockwise. After a fraction \(t\) of a full turn you have reached some point of the plane, and its two
	coordinates are written \((\cos 2\pi t, \sin 2\pi t)\): the cosine says how far to the right of the centre you are, the sine how
	far above it. At \(t = \tfrac14\) you are at the top, \((0, 1)\). At \(t = \tfrac12\) you are at the far left, \((-1, 0)\). And
	\(t = 1\) brings you home.
</p>
<p>
	Why \(2\pi t\), and not simply \(t\)? Because mathematicians measure an angle by the distance you walk along the unit circle, and
	once round is \(2\pi \approx 6.28\). So a full turn is the angle \(2\pi\), half a turn is \(\pi\), a quarter turn is \(\pi/2\). If
	you walk the other way, clockwise, the angle is negative.
</p>

<Example title="Continuous or not?">
	<ul>
		<li>
			The step function \(H(x) = 0\) for \(x < 0\) and \(H(x) = 1\) for \(x \ge 0\) is not continuous: the preimage of the open
			interval \((\tfrac12, \tfrac32)\) is \([0, \infty)\), which is not open (the point \(0\) has no room on its left).
		</li>
		<li>
			Constant functions and the identity \(x \mapsto x\) are continuous on any space. If \(f\) and \(g\) are continuous, so is the
			composite \(g \circ f\) (“\(g\) after \(f\)”), because \((g \circ f)^{-1}(W) = f^{-1}(g^{-1}(W))\): pull \(W\) back through
			\(g\), then through \(f\).
		</li>
		<li>
			Every function <em>out of</em> a discrete space is continuous (every set there is open), and every function <em>into</em> an
			indiscrete space is continuous (the only preimages we need are those of \(\varnothing\) and \(Y\)).
		</li>
		<li id="continuous-formulas">
		<strong>Formulas.</strong> Sums, differences and products of continuous number-valued functions are continuous, and so are quotients wherever the bottom is not \(0\): small changes in the ingredients make small changes in the result. Square root, absolute value, cosine and sine are continuous too. A map into the plane, or into any product, is continuous when each of its coordinates is. And two continuous maps that agree where their domains meet, both of them closed, join up into one. From now on we use these facts without further notice.
	</li>
	<li>
		Wrapping the real line around the circle, \(t \mapsto (\cos 2\pi t, \sin 2\pi t)\), is continuous: a small step along the line
			is a small step round the circle. Yet it sends infinitely many points of the line to each point of the circle, because \(t\),
			\(t + 1\), \(t + 2\) and so on all end up in the same place.
		</li>
	</ul>
</Example>

<Warning title="Continuous maps may glue, but never tear">
	<p>
		The last example shows that continuity forbids tearing but permits <em>gluing</em>: the wrapping map presses together points
		that were far apart, and that is fine. Squashing a whole sheet of rubber to a single point is continuous too. To capture
		“same shape” we will need to forbid gluing as well, by asking the stretch to be reversible. That is the next idea.
	</p>
</Warning>

<h2 id="homeomorphism">Homeomorphisms: the same space, up to stretching</h2>

<p>
	Film yourself stretching a rubber sheet, then play the film backwards: you see another perfectly good stretching, which puts
	every point back where it started. The wrapping of the line around the circle has no such reverse film: each point of the
	circle would have to go back to infinitely many places at once. Two spaces have “the same shape” when there is a stretching
	between them that can be run both ways.
</p>

<Definition title="Homeomorphism" id="def-homeomorphism">
	<p>
		A <dfn>homeomorphism</dfn> between spaces \(X\) and \(Y\) is a <Term t="bijective">bijection</Term> \(f \colon X \to Y\) such
		that both \(f\) and its inverse \(f^{-1} \colon Y \to X\) are continuous. If such an \(f\) exists, \(X\) and \(Y\) are
		<dfn>homeomorphic</dfn>, written \(X \cong Y\).
	</p>
</Definition>

<p>
	A bijection is a perfect matching: every point of \(X\) is paired with exactly one point of \(Y\) and vice versa, so no two
	points are pressed into one. Continuity of \(f\) means no tearing on the way there. Continuity of \(f^{-1}\) means no tearing on the
	way back: \(f\) has not joined up places that used to be far apart. (You know the sign \(\cong\) from <Ref to="foundations/groups" />,
	where it meant “isomorphic”. The thought is the same: a perfect matching that respects all the structure there is.)
</p>
<p>
	For groups, the inverse of an isomorphism took care of itself. Why do we have to insist here that the inverse be continuous? Isn’t
	a continuous bijection enough? Figure 2.1.6 shows why not.
</p>

<Figure num="2.1.6" title="A continuous bijection that tears when reversed" hint="Play it forwards · then drag the slider back">
	<WrapTear />
	{#snippet caption()}
		Wrapping the half-open interval \([0, 1)\) once around the circle is continuous and pairs points perfectly. But the small
		open arc \(U\) around \(p\) comes from two separate pieces at opposite ends of the interval. Run backwards, the map rips
		\(U\) in two at \(p\) and carries its neighbour \(q\) far away: the inverse is not continuous. (Nor does any other map do better.
		Cut points will show, further down, that \([0, 1)\) and the circle are not homeomorphic.)
	{/snippet}
</Figure>

<p>
	The language of open sets agrees with our eyes. The set \([0, \tfrac18)\) is open in \([0, 1)\). Its preimage under the inverse map
	is the set of points of the circle that come from it: an arc that starts at \(p\) and runs one way only. It contains \(p\) but no
	room on the other side of \(p\), so it is not open. One open set with a preimage that is not open is enough: the inverse is not
	continuous.
</p>

<Example title="Stretchings that work">
	<ul>
		<li>
			Any two open intervals are homeomorphic: \(x \mapsto c + (d - c)\,x\) stretches \((0, 1)\) onto \((c, d)\) and is undone by
			\(y \mapsto (y - c)/(d - c)\).
		</li>
		<li>
			More surprisingly, \((0, 1) \cong \R\). Here the <dfn>tangent</dfn> helps, the sine divided by the cosine: \(\tan\theta = \sin\theta/\cos\theta\), the <Ref to="prelude/circle" hash="cos-and-sin-rules">slope of the radius</Ref>. At the angle \(\theta = 0\) it is \(0\). Climb towards a quarter turn, and the sine
			approaches \(1\) while the cosine shrinks to \(0\), so the tangent grows beyond all bounds; turn the other way, and it falls
			below all bounds. While \(x\) goes from \(0\) to \(1\), the angle \(\pi(x - \tfrac12)\) goes from a quarter turn clockwise to a quarter turn anticlockwise. So \(x \mapsto \tan\!\big(\pi(x - \tfrac12)\big)\) stretches the short interval along the entire line, faster
			and faster near the ends, and Figure 2.1.10 below draws it as a shadow. Topology cannot see length, not even the difference
			between finite and infinite length.
		</li>
		<li>
			A square (with its inside) is homeomorphic to a disk: push each point towards or away from the centre until the square’s
			edge lands on the circle. Topology cannot see corners either.
		</li>
	</ul>
</Example>

<p>
	And now, finally, the mug. In the Prelude you kneaded a clay doughnut into a cup; here is the film run backwards. A coffee mug, a
	solid one made of clay, has a body and a handle with a hole through it. In Figure 2.1.7 the dent that holds the coffee fills in
	first (a dent is not a hole: it does not go all the way through), and then the body shrinks into the handle while the handle
	thickens. At every moment this is a perfect, reversible stretching. The gold loop round the handle is a hint of what is to come. No
	stretching will ever pull it free, because the hole it passes through never closes.
</p>

<Figure num="2.1.7" title="From coffee mug to doughnut" hint="Play or scrub the deformation · drag the picture to turn it">
	<CupToDonut />
	{#snippet caption()}
		A solid mug becomes a solid doughnut (a <em>solid torus</em>) without tearing or gluing, so the two are homeomorphic. The
		same deformation takes the mug’s surface to the doughnut’s surface, the torus. The gold loop around the handle survives
		the whole way: holes, unlike dents, cannot be stretched away.
	{/snippet}
</Figure>

<h3 id="knots">Knots: one circle, many ways to sit in space</h3>

<p>
	Our mug-to-doughnut film happens inside ordinary space, but a homeomorphism need not. Take a piece of string, tie a knot in it,
	and glue the two ends together. What you hold is a <dfn>knot</dfn>: a closed loop sitting in space. The simplest true knot,
	the <em>trefoil</em>, cannot be untangled into a round ring without cutting the string. Anyone who has fought a tangled cable
	believes this, and we will prove it twice, with loops in <Ref to="topology/homotopy" /> and with three colours in
	<Ref to="homology/knots" />.
</p>
<p>
	Yet the trefoil and the circle are homeomorphic. Walk once around each and pair up the points in order: the pairing is continuous
	both ways, a perfect stretching. In Figure 2.1.8 every point of the knot wears the colour of its partner on the circle, and the
	colours run round the knot in the same order as round the wheel.
</p>

<Figure num="2.1.8" title="One circle, many knots" hint="Choose a knot · play or scrub to force it round · drag to turn it">
	<OneCircleManyKnots />
	{#snippet caption()}
		A circle coloured like a wheel, and a knot whose points carry the colours of the points they came from: the knot is the
		circle, bent. The slider slides every point straight towards its place on a round circle. A trefoil or a
		figure-eight knot gets there only by passing through itself at one moment (the rose glow): a continuous movie of points may do
		that, a string may not. The tangled loop comes apart without it, because it was never knotted.
	{/snippet}
</Figure>

<p>
	So a homeomorphism compares spaces themselves, not the way they sit in the room: as a space, every knot is just a circle.
	What makes a knot a knot is how it is <em>placed</em>. Two knots count as the same knot only when one can be moved to the
	other through space without the string ever passing through itself, a much stricter sameness than homeomorphism. Telling
	knots apart is a subject of its own, and <Ref to="homology/knots" /> is devoted to it.
</p>

<p>
	Being homeomorphic behaves like a sameness should. Every space is homeomorphic to itself (use the identity); if \(X \cong Y\)
	then \(Y \cong X\) (use the inverse); and if \(X \cong Y\) and \(Y \cong Z\) then \(X \cong Z\) (compose). So homeomorphism is
	an <Term t="equivalence-relation">equivalence relation</Term> in the sense of <Ref to="foundations/equivalence" />, and it sorts
	all spaces into classes of “the same shape”.
</p>

<History title="Rubber sheets and rulers" people="listing,frechet,hausdorff">
	<p>
		Johann Listing, a student of Gauss, was the first to write the word <em>Topologie</em>: in a letter in 1836, and in print in his
		book of 1847. He was a physicist by profession and also wrote a classic on the optics of the eye. Abstract distance came in
		Maurice Fréchet’s 1906 thesis <Cite k="frechet1906" />; in the First World War Fréchet spent two and a half years at or near the
		front, as an interpreter with the British Army. Felix Hausdorff gave Fréchet’s spaces the name “metric”, and his
		<em>Grundzüge der Mengenlehre</em> (1914) defined topological spaces by neighbourhoods. The open-set axioms in the form above
		won out over their rivals in the following decades <Cite k="moore2008" />, so the definition of a topological space is younger
		than the motor car.
	</p>
	<p>
		Hausdorff also published poems and philosophy, under the name “Paul Mongré”. He was Jewish. In January 1942, about to be interned
		by the Nazis, he took his own life together with his wife and her sister.
	</p>
</History>

<h2 id="invariants">How do you prove two spaces are different?</h2>

<p>
	To show that two spaces are homeomorphic, one good example is enough: exhibit a homeomorphism. To show that they are
	<em>not</em> homeomorphic is a completely different kind of problem. There are infinitely many functions from one to the other,
	and we would have to rule out every single one.
</p>
<p>
	You have seen the way out. In <Ref to="foundations/groups" />, \(\Z/6\) and \(D_3\) had six elements each, and yet they were
	different groups, because one is abelian and the other is not. Nobody had to go through all the matchings; one property settled the
	matter. For spaces, such a property is called a <dfn>topological invariant</dfn>: a property (or a number computed from the space)
	that homeomorphic spaces always share. If \(X\) has the property and \(Y\) does not, then \(X\) and \(Y\) cannot be homeomorphic.
	This is the <Term t="contrapositive">contrapositive</Term> at work, as in <Ref to="prelude/logic" hash="converse" />: “homeomorphic ⇒ same
	invariant” is equivalent to “different invariant ⇒ not homeomorphic”.
</p>
<p>
	Here are the first few invariants. Keep a scorecard as you read: at the end of the chapter we will set all of them on a sphere and a
	torus, and see which can tell the two apart.
</p>

<h3>Connectedness</h3>

<Definition title="Connected" id="def-connected">
	<p>
		A space \(X\) is <dfn>connected</dfn> if it cannot be split into two disjoint, non-empty open sets. That is, there are no
		open sets \(U\) and \(V\), both non-empty, with \(U \cup V = X\) and \(U \cap V = \varnothing\).
	</p>
</Definition>

<p>
	The interval \([0, 1]\) is connected. That sounds harmless, but the proof needs the fact that the real numbers have no gaps. Suppose \([0, 1]\) did split into two open pieces \(U\) and \(V\), with \(0\) in \(U\). Walk to the right from \(0\) for as long as you are in \(U\). The walk must stop somewhere, since there are points of \(V\) in the way, and because the line has no gaps there is an exact point \(s\) where it stops. Does \(s\) belong to \(U\)? Then it has some room in \(U\), and you could have walked a little further. Does it belong to \(V\)? Then it has some room in \(V\), and the points just before \(s\) were already in \(V\). Neither can be, so there is no such splitting. In the same way, a continuous function that runs from \(0\) to \(1\) must take every value in between (the <em>intermediate value theorem</em>).
</p>
<p>
	The space \([0, 1] \cup [2, 3]\), on the other hand, is not connected. Look only at this space, and \([0, 1]\) is
	what you see of the open interval \((-1, \tfrac32)\), so it is open <em>here</em>; likewise \([2, 3]\). The two of them split the
	space in two. A space that is not connected falls apart into connected pieces, each as large as it can be, its <dfn>connected
	components</dfn>, and the number of components is an invariant.
</p>
<p>
	Why is connectedness invariant? Suppose \(f \colon X \to Y\) is continuous and onto, and \(Y\) splits into open pieces \(U\)
	and \(V\). Then \(f^{-1}(U)\) and \(f^{-1}(V)\) are open (continuity!), disjoint, non-empty, and together they cover \(X\). So
	\(X\) splits too. Taking the contrapositive: <em>a continuous image of a connected space is connected</em>. In particular a
	homeomorphism cannot connect what was split, or split what was connected.
</p>
<p>
	There is a more hands-on version of the same idea. A <dfn>path</dfn> in \(X\) from \(x\) to \(y\) is a continuous map
	\(\gamma \colon [0, 1] \to X\) (gamma, a Greek letter often used for paths) with \(\gamma(0) = x\) and \(\gamma(1) = y\). Think of a
	journey through the space that starts at \(x\) at time \(0\) and arrives at \(y\) at time \(1\). A space is
	<dfn>path-connected</dfn> if any two of its points can be joined by a path.
</p>
<p>
	Every path-connected space is connected. For if two open pieces split the space, a path from a point of one to a point of the other
	would split the interval \([0, 1]\) in the same way, and \([0, 1]\) cannot be split. The converse fails only for rather wild spaces
	(the standard example, the “topologist’s sine curve”, wiggles infinitely fast), and for every space we will meet in this book the
	two notions agree.
</p>
<p id="path-components">
	A space that is not path-connected falls apart into <dfn>path components</dfn>: two points lie in the same path component when
	some path joins them. (Being joined by a path is an equivalence relation: stand still, walk a path backwards, or run one path
	and then another. The path components are its classes.) A homeomorphism carries paths to paths, so it matches up the path
	components of the two spaces one for one: the number of path components is an invariant too.
</p>

<Remark title="A preview">
	<p>
		The number of path components will reappear in Part III as the first number homology computes: the group \(H_0(X)\) has one
		generator for each path component. Counting pieces is the simplest count that homology makes. (The gaps between the pieces
		number one fewer.)
	</p>
</Remark>

<h3>Compactness</h3>

<p>
	The open interval \((0, 1)\) and the closed interval \([0, 1]\) look almost identical: they differ by two points. Are they
	homeomorphic? There is a feeling that \((0, 1)\) is “leaky”: you can walk towards \(0\) for ever, getting closer and closer,
	without ever arriving at a point of the space. The closed interval has no such escape routes. The property that captures this
	is called compactness. In the words of Evelyn Lamb, “Compact means small. It is a peculiar kind of small, but at its heart,
	compactness is a precise way of being small in the mathematical world” <Cite k="lamb2017" />.
</p>
<p>
	The precise definition takes some getting used to. An <dfn>open cover</dfn> of \(X\) is a collection of open
	sets whose union is all of \(X\): a way of covering the space with open patches, possibly infinitely many.
</p>

<Definition title="Compact" id="def-compact">
	<p>
		A space \(X\) is <dfn>compact</dfn> if every open cover of \(X\) contains a finite subcollection that still covers \(X\).
	</p>
</Definition>

<p>
	In other words: however you cover \(X\) with open patches, you can throw all but finitely many of them away and \(X\) is still covered.
</p>
<p>
	Two quick cases first. A space with finitely many points is compact: keep one patch for each point. The line \(\R\) is not compact. The intervals \((-1, 1)\), \((-2, 2)\), \((-3, 3)\), … cover it, but any finitely many of them stop at the end of the largest one.
</p>
<p>
	The interval \((0, 1)\) is not compact. The open intervals \((\tfrac12, 1)\), \((\tfrac13, 1)\), \((\tfrac14, 1)\), … cover it
	(every point \(x > 0\) lies in one of them), but any finitely many of them only cover \((\tfrac1n, 1)\) for the largest
	\(n\) used, leaving out the points near \(0\). In \([0, 1]\) the same trick fails, as
	Figure 2.1.9 shows: some patch must cover the point \(0\), and it covers a little more, which is all that was missing.
</p>

<Figure num="2.1.9" title="Finitely many patches" hint="Move N as far as you like · then close the interval">
	<FiniteCover />
	{#snippet caption()}
		The patches \(U_n = (\tfrac1n, 1)\) together cover \((0, 1)\), but \(U_2\) to \(U_N\) alone never do: the lens, which grows
		with \(N\), shows the same gap (rose) every time. To cover \([0, 1]\), add one patch around \(0\) and one around \(1\)
		(violet). However short the patch at \(0\) is, some \(\tfrac1N\) is shorter, and then three patches are enough.
	{/snippet}
</Figure>

<p>
	One cover proves nothing about all the others, of course, and compactness speaks of <em>every</em> open cover. For subsets of
	\(\R^n\) there is a simple test, the <strong>Heine–Borel theorem</strong>: a subset of \(\R^n\) is compact if and only if it is
	closed and bounded (fits inside some big ball) <Cite k="munkres2000" loc="Thm 27.3" />. We take it on trust. So \([0, 1]\), the circle, the sphere, the
	torus and the solid doughnut are compact; \((0, 1)\), \(\R\) and the open disk are not.
</p>
<p>
	Compactness is an invariant, because a continuous image of a compact space is compact. To see this, suppose \(f\) sends \(X\) onto
	\(Y\), and \(Y\) is covered by open patches. Their preimages are open and cover \(X\). As \(X\) is compact, finitely many of these
	preimages already cover it, and then the corresponding patches cover \(Y\). So \((0, 1) \not\cong [0, 1]\): two points make all the
	difference.
</p>
<p>
	Being bounded, on its own, is <em>not</em> an invariant: \((0, 1)\) is bounded and \(\R\) is not, and yet they are homeomorphic, as
	Figure 2.1.10 shows. What compactness detects is not size but the absence of escape routes, whether to infinity or to a missing
	edge.
</p>

<Figure num="2.1.10" title="A short interval, an endless line" hint="Drag x towards an end · or drag y along the line">
	<IntervalToLine />
	{#snippet caption()}
		The interval \((0, 1)\), bent into a half circle, casts its shadow on the line from a lamp at the centre: \(x\) goes to
		\(\tan\big(\pi(x - \tfrac12)\big)\), and every point of \(\R\) is the shadow of exactly one \(x\). The missing ends could not
		take part: their rays run parallel to the line. The way out of the interval at \(1\) and the way out of the line to infinity are
		one and the same escape route.
	{/snippet}
</Figure>

<h3>Cut points</h3>

<p>
	The sharpest tool of this chapter is also the simplest, and you have already used it on the letter O, in the first exercise of
	<Ref to="prelude/shape-of-a-question" />. Remove a single point from a space and count the pieces that are left.
</p>

<Definition title="Cut point" id="def-cut-point">
	<p>
		A point \(p\) of a connected space \(X\) is a <dfn>cut point</dfn> if \(X \setminus \set{p}\) is not connected.
	</p>
</Definition>

<p>
	If \(f \colon X \to Y\) is a homeomorphism, it restricts to a homeomorphism from \(X \setminus \set{p}\) to \(Y \setminus \set{f(p)}\). (The open sets on both sides are the old ones with one point deleted, and \(f\) still matches them.) So \(f\) matches cut points with cut points, and it keeps the count: if removing \(p\) leaves three pieces, so does
	removing \(f(p)\). This settles several questions at once:
</p>
<ul>
	<li>
		<strong>A circle is not an interval.</strong> Removing any point from a circle leaves it in one piece, but removing a middle
		point from an interval cuts it in two.
	</li>
	<li>
		<strong>A line is not a plane.</strong> Remove a point from \(\R\): two pieces. Remove a point from \(\R^2\): still one
		piece, because you can walk around the gap. So \(\R \not\cong \R^2\), as you would hope. (Between \(\R^2\) and \(\R^3\) the trick
		fails, since both stay in one piece. That case has to wait for homology, in <Ref to="homology/invariance" />.)
	</li>
	<li>
		<strong>\([0, 1)\) is not \((0, 1)\).</strong> Removing \(0\) from \([0, 1)\) leaves one piece. A homeomorphism \(h\) would match
		\(0\) with a point \(h(0)\) of \((0, 1)\), and removing that one leaves two.
	</li>
</ul>
<p>
	The alphabet is a perfect playground. Think of each capital letter as a space, a shape made of thin strokes. Which letters
	are homeomorphic? Removing points tells them apart: an end of a stroke is never a cut point; a point in the middle of a stroke
	that lies on no loop cuts the letter in two; a junction where three strokes meet can cut it into three. In Figure 2.1.11, snip
	points out of letters and count.
</p>

<Figure num="2.1.11" title="The Letter Lab" hint="Pick a letter · click a point of it to remove that point">
	<LetterLab />
	{#snippet caption()}
		Removing the junction of T leaves three pieces, but no single point of O leaves more than one. The numbers of free ends, of
		three-way and four-way junctions, and of loops are invariants, and in this font they sort the 26 capitals into eight
		classes. In other fonts the answer can change: if K’s arms met its stem at two different points, K would be like H instead
		of X.
	{/snippet}
</Figure>

<h3>One more property: Hausdorff</h3>

<p>
	Some topologies are too blurry to be useful. In the indiscrete topology on two points, every neighbourhood of one point
	contains the other, so a sequence of points could “approach” both at once. Almost every space we care about has a property
	that rules this out.
</p>

<Definition title="Hausdorff space" id="def-hausdorff">
	<p>
		A space is <dfn>Hausdorff</dfn> if any two different points \(x\) and \(y\) have disjoint neighbourhoods: there are
		open sets \(U\) and \(V\) with \(x \in U\), \(y \in V\) and \(U \cap V = \varnothing\).
	</p>
</Definition>

<p>
	Every metric space is Hausdorff: if \(d(x, y) = r > 0\), the balls of radius \(r/2\) around \(x\) and \(y\) do not meet: a point \(z\) in both would give \(d(x, y) \le d(x, z) + d(z, y) < \tfrac r2 + \tfrac r2 = r\). In a Hausdorff space a sequence of points can <dfn>converge</dfn> to at most one point. (It converges to \(x\) if every neighbourhood of \(x\), however small, contains all its points from some place on.) Who would want a space without
	this property? Nobody, but in the next chapter we will glue spaces together, and careless gluing can destroy it. In
	<Ref to="topology/manifolds" /> it will be part of the very definition of a manifold.
</p>

<h3>Why we need more: holes</h3>

<p>
	Time for the scorecard: a sphere against a torus. Both are connected, both are compact, both are Hausdorff. Remove a point from the
	sphere: one piece. Remove a point from the torus: one piece. Remove any finite number of points from either: still one piece. Every
	invariant in this chapter fails to tell them apart, and yet surely a sphere is not a doughnut?
</p>
<p>
	Points are too small. What if we cut along a whole loop instead? (Think of the skin of the doughnut now, not of the dough.) On the
	sphere, a loop that does not cross itself cuts off a cap: two pieces. On the torus, pull the gold loop of Figure 2.1.7 snug
	against the handle and cut along it. The torus stays in one piece; it only opens into a tube, as it did under the scissors of the
	Prelude. That tells the two apart. But to turn it into a proof we would have to know what <em>every</em> loop on the sphere
	does, however wild, and that is a hard theorem.
</p>
<p>
	So look at the loop itself. On the sphere every loop can be shrunk to a point without leaving the surface. The gold loop on the
	torus cannot: it goes round the tube and through the hole, and it can slide but never come off.
</p>
<p>
	Here is a way to hunt for such loops with nothing but this chapter’s own tools: send simple shapes into the space and see what
	they find. A map from a single point picks out a point. A map from the segment \([0, 1]\) is a path, and tells us which points can be
	joined. A map from a circle is a loop. Now bend the circle into the three sides of a triangle, which changes nothing that matters,
	and there is a sharp question to ask: can the map be extended over the <em>inside</em> of the triangle? If so, the loop has been
	filled in. In the plane every loop can be filled; on the torus the gold loop cannot. (David Farrell’s video series <em>You Could Have
	Invented Homology</em> builds up to this very test <Cite k="farrell2021" />.)
</p>
<p>
	To turn the test into something we can prove, and then compute, is the work ahead. In <Ref to="topology/homotopy" /> we will make
	“shrinking a loop” precise, and there the sphere and the torus finally part. Homology, in Part III, relaxes the test a little.
	Instead of insisting on a filled triangle, it accepts any surface whose only edge is the loop, as long as the surface has two sides
	like a sheet of paper (the proper word is <em>orientable</em>, and <Ref to="topology/manifolds" /> explains it).
	<Ref to="homology/invariance" /> shows a loop that passes the relaxed test and fails the strict one. And homology counts holes of
	every dimension, with numbers that no homeomorphism can change.
</p>

<KeyIdea>
	<p>
		To prove two spaces are the same, find a homeomorphism. To prove they are different, find an <strong>invariant</strong> that
		tells them apart. Connectedness, compactness and cut points are the first invariants; the holes that homology counts will reach
		much further.
	</p>
</KeyIdea>

<p>
	Before any of that, we need more spaces to try our tools on. So far we have taken them as we found them: a circle in the plane, a sphere
	in the room, a mug on the table. In <Ref to="topology/gluing" /> we make them ourselves, from a square of rubber and a note that
	says which edges to stick together. In this chapter gluing was against the rules. In the next one it is the game.
</p>

<h2 id="exercises">Exercises</h2>

<Exercise level={1} title="Open, closed, both or neither?" id="ex-open-closed">
	<p>
		Classify each subset of \(\R\) as open, closed, both or neither: (a) \((0, 1)\); (b) \([0, 1]\); (c) \([0, 1)\); (d)
		\(\varnothing\); (e) \(\R\); (f) \(\set{0}\); (g) \(\Z\); (h) the union of the intervals \((\tfrac1n, 1)\) for \(n = 2, 3,
		4, \dots\); (i) the intersection of the intervals \((-\tfrac1n, \tfrac1n)\) for \(n = 1, 2, 3, \dots\).
	</p>
	{#snippet hint()}
		<p>For “closed”, look at the complement. For (h) and (i), work out what the union and the intersection actually are.</p>
	{/snippet}
	{#snippet solution()}
		<p>
			(a) open, not closed (it gets close to \(0\) without containing it). (b) closed, not open (\(0\) has no room). (c) neither.
			(d) and (e) both. (f) closed (its complement \((-\infty, 0) \cup (0, \infty)\) is open) but not open. (g) closed (the
			complement is a union of open intervals \((n, n+1)\)) but not open. (h) the union is \((0, 1)\): open, not closed. (i) the
			intersection is \(\set{0}\): closed, not open. An infinite intersection of open sets need not be open.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Two rulers, one topology" id="ex-two-rulers">
	<p>
		Show that \(d_2(x, y) \le d_1(x, y) \le \sqrt 2\, d_2(x, y)\) for points of the plane. Deduce that every taxicab ball around
		\(x\) contains a straight-line ball around \(x\), and vice versa, so the two metrics give the same open sets.
	</p>
	{#snippet hint()}
		<p>
			Write \(a = \abs{x_1 - y_1}\) and \(b = \abs{x_2 - y_2}\). Compare \((a + b)^2\) with \(a^2 + b^2\), and use \(2ab \le a^2 +
			b^2\), which holds because \((a - b)^2 \ge 0\).
		</p>
	{/snippet}
	{#snippet solution()}
		<p>
			With \(a, b\) as in the hint, \(d_1 = a + b\) and \(d_2 = \sqrt{a^2 + b^2}\). We compare their squares, for of two numbers that are not negative, the one with the larger square is the larger. First, \((a + b)^2 = a^2 + 2ab + b^2 \ge a^2 +
			b^2\), so \(d_1 \ge d_2\). Second, \((a + b)^2 = a^2 + 2ab + b^2 \le 2(a^2 + b^2)\), so \(d_1 \le \sqrt2\, d_2\). Now if
			\(d_1(y, x) < r\) then \(d_2(y, x) < r\): the taxicab ball \(B_1(x, r)\) lies inside the round ball \(B_2(x, r)\). And if
			\(d_2(y, x) < r/\sqrt2\) then \(d_1(y, x) < r\): the round ball \(B_2(x, r/\sqrt2)\) lies inside \(B_1(x, r)\). So whenever
			a ball of one kind fits inside a set around \(x\), a smaller ball of the other kind fits too, and “open” means the same for
			both.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Closed sets keep their limit points" id="ex-limit-points">
	<p>
		Let \(A\) be a subset of a metric space \(X\). Recall that \(x\) is a limit point of \(A\) if every ball around \(x\)
		contains a point of \(A\) other than \(x\). Show that \(A\) is closed if and only if it contains all of its limit points.
	</p>
	{#snippet hint()}
		<p>
			Both directions are about a point \(x\) <em>outside</em> \(A\). If \(A\) is closed, its complement is open: what does
			that say about the balls around \(x\)?
		</p>
	{/snippet}
	{#snippet solution()}
		<p>
			Suppose \(A\) is closed and \(x \notin A\). The complement \(X \setminus A\) is open, so some ball \(B(x, r)\) lies
			inside it. That ball contains no point of \(A\) at all, so \(x\) is not a limit point of \(A\). Hence every limit point
			of \(A\) lies in \(A\).
		</p>
		<p>
			Conversely, suppose \(A\) contains all of its limit points, and let \(x \notin A\). Then \(x\) is not a limit point, so
			some ball \(B(x, r)\) contains no point of \(A\) other than \(x\); and \(x\) itself is not in \(A\), so the ball misses
			\(A\) completely and lies inside \(X \setminus A\). Every point of the complement has room around it, so \(X \setminus
			A\) is open, and \(A\) is closed.
		</p>
	{/snippet}
</Exercise>

<Exercise level={1} title="Topology or not?" id="ex-topology-or-not">
	<p>
		Let \(X = \set{a, b, c}\). Which of these collections are topologies on \(X\)? (a) \(\set{\varnothing, \set{a}, X}\); (b)
		\(\set{\varnothing, \set{a}, \set{b}, X}\); (c) \(\set{\varnothing, \set{a}, \set{b}, \set{a, b}, X}\); (d)
		\(\set{\varnothing, \set{a, b}, \set{b, c}, X}\).
	</p>
	{#snippet solution()}
		<p>
			(a) Yes. (b) No: \(\set{a} \cup \set{b} = \set{a, b}\) is missing. (c) Yes: all unions and intersections stay in the
			collection. (d) No: \(\set{a, b} \cap \set{b, c} = \set{b}\) is missing. You can check each in Figure 2.1.4.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Continuity, two ways" id="ex-continuity">
	<p>
		(a) For \(f(x) = 2x + 1\), compute the preimage of an open interval \((c, d)\), and conclude that \(f\) is continuous. (b)
		Find a \(\delta\) that works for a given \(\varepsilon\) in the ε–δ definition for the same \(f\). (c) Using preimages, show
		that the step function \(H\) (\(0\) for \(x < 0\), \(1\) for \(x \ge 0\)) is not continuous.
	</p>
	{#snippet solution()}
		<p>
			(a) \(2x + 1\) lies in \((c, d)\) exactly when \(x\) lies in \(\big(\tfrac{c - 1}2, \tfrac{d - 1}2\big)\) (<Ref to="prelude/toolkit" hash="inequalities">subtract \(1\) everywhere, then halve</Ref>), an open interval.
			Every open set is a union of open intervals, and preimages respect unions, so every preimage of an open set is open.
		</p>
		<p>(b) \(\abs{f(x) - f(a)} = 2\abs{x - a}\), so \(\delta = \varepsilon/2\) works.</p>
		<p>
			(c) \(H^{-1}\big((\tfrac12, \tfrac32)\big) = [0, \infty)\), which is not open: no interval around \(0\) fits inside it.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="An interval is as long as a line" id="ex-interval-line">
	<p>
		Show that every open interval \((c, d)\) is homeomorphic to \(\R\). Then explain why this shows that “being bounded” is not
		a topological invariant.
	</p>
	{#snippet hint()}
		<p>First stretch \((c, d)\) onto \((-\tfrac\pi2, \tfrac\pi2)\) with a function of the form \(x \mapsto kx + m\). Then use \(\tan\).</p>
	{/snippet}
	{#snippet solution()}
		<p>
			The map \(g(x) = \pi\frac{x - c}{d - c} - \frac\pi2\) is a continuous bijection from \((c, d)\) onto \((-\tfrac\pi2,
			\tfrac\pi2)\) with continuous inverse \(y \mapsto c + (d - c)\frac{y + \pi/2}\pi\). Then \(\tan\) is a continuous bijection
			from \((-\tfrac\pi2, \tfrac\pi2)\) onto \(\R\). Its inverse, which asks “which angle has this tangent?”, is called \(\arctan\),
			and it is continuous too. The composite \(\tan \circ g\) is a homeomorphism \((c, d) \cong \R\). Since \((c, d)\) is bounded
			and \(\R\) is not, a property that one has and the other lacks cannot be preserved by homeomorphisms.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Snip and count" id="ex-snip">
	<p>
		Using cut points, show that (a) the letters T and X (in our font) are not homeomorphic; (b) the circle \(S^1\) is not
		homeomorphic to the figure eight (two circles touching at one point). Then (c) explain why the letters E and T are
		homeomorphic.
	</p>
	{#snippet solution()}
		<p>
			(a) Removing the junction of X leaves four pieces; no single point of T leaves more than three (its junction leaves
			exactly three, any other point at most two). A homeomorphism would have to send X’s junction to a point of T whose removal
			leaves four pieces, and there is none.
		</p>
		<p>
			(b) Removing the touching point of the figure eight leaves two pieces, but removing any point of a circle leaves one piece.
		</p>
		<p>
			(c) E consists of one junction (on the stem, where the middle bar meets it) with three strokes coming out of it: up and
			along the top, out along the middle bar, down and along the bottom. The corners do not matter. So E is a “tripod”, just
			like T: stretch the three arms of one onto the three arms of the other.
		</p>
	{/snippet}
</Exercise>

<Exercise level={3} title="Connectedness is an invariant" id="ex-connected">
	<p>
		Prove carefully: if \(f \colon X \to Y\) is continuous and \(X\) is connected, then the image \(f(X)\) is connected (with the
		subspace topology from \(Y\)). Deduce that a connected space cannot be homeomorphic to a disconnected one.
	</p>
	{#snippet hint()}
		<p>Suppose \(f(X)\) splits into two disjoint non-empty open pieces, and pull them back.</p>
	{/snippet}
	{#snippet solution()}
		<p>
			Suppose \(f(X) = A \cup B\) with \(A, B\) disjoint, non-empty and open in \(f(X)\). Then \(A = U \cap f(X)\) and \(B = V \cap
			f(X)\) for some open sets \(U, V\) of \(Y\). Their preimages \(f^{-1}(U)\) and \(f^{-1}(V)\) are open in \(X\) because \(f\)
			is continuous. They cover \(X\) (every \(f(x)\) lies in \(A\) or \(B\)), they are disjoint (a point in both would map into
			\(A \cap B = \varnothing\)), and both are non-empty (\(A\) and \(B\) contain values of \(f\)). That splits \(X\), contradicting
			connectedness. If \(h \colon X \to Y\) were a homeomorphism with \(X\) connected, then \(Y = h(X)\) would be connected; so a
			connected space is never homeomorphic to a disconnected one.
		</p>
	{/snippet}
</Exercise>

<h2 id="summary">Summary</h2>

<Recap>
	<ul>
		<li>A <strong>metric</strong> measures distance; the ball \(B(x, r)\) holds the points less than \(r\) away from \(x\).</li>
		<li>
			A set is <strong>open</strong> if each of its points has some wiggle room; <strong>closed</strong> if its complement is open.
			Sets can be open, closed, both or neither, and the answer depends on the surrounding space.
		</li>
		<li>
			Different metrics can give the same open sets. A <strong>topology</strong> keeps only the open sets: \(\varnothing\) and
			\(X\) are open, unions are open, finite intersections are open.
		</li>
		<li>
			A map is <strong>continuous</strong> when preimages of open sets are open. That is the ε–δ idea without distances, and an
			arrow reversed. Continuous maps may glue but never tear.
		</li>
		<li>
			A <strong>homeomorphism</strong> is a continuous bijection with continuous inverse. Homeomorphic spaces are “the same shape”:
			the mug and the doughnut, the interval and the line, a knot and a circle.
		</li>
		<li>
			To prove spaces <em>different</em>, use <strong>invariants</strong>: connectedness, compactness, cut points, the Hausdorff
			property. They sort the capital letters into eight classes, but they cannot tell the sphere from the torus. For that we need
			holes.
		</li>
	</ul>
</Recap>

<h2 id="further-reading">Further reading</h2>

<FurtherReading items={reading} />
