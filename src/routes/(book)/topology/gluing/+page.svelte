<script lang="ts">
	import Epigraph from '$lib/components/prose/Epigraph.svelte';
	import Ahead from '$lib/components/prose/Ahead.svelte';
	import Definition from '$lib/components/prose/Definition.svelte';
	import Theorem from '$lib/components/prose/Theorem.svelte';
	import Proposition from '$lib/components/prose/Proposition.svelte';
	import Proof from '$lib/components/prose/Proof.svelte';
	import Example from '$lib/components/prose/Example.svelte';
	import KeyIdea from '$lib/components/prose/KeyIdea.svelte';
	import Warning from '$lib/components/prose/Warning.svelte';
	import Remark from '$lib/components/prose/Remark.svelte';
	import Conjecture from '$lib/components/prose/Conjecture.svelte';
	import History from '$lib/components/prose/History.svelte';
	import Question from '$lib/components/prose/Question.svelte';
	import Recap from '$lib/components/prose/Recap.svelte';
	import Exercise from '$lib/components/prose/Exercise.svelte';
	import Figure from '$lib/components/prose/Figure.svelte';
	import Tone from '$lib/components/prose/Tone.svelte';
	import Term from '$lib/components/prose/Term.svelte';
	import Ref from '$lib/components/prose/Ref.svelte';
	import Cite from '$lib/components/prose/Cite.svelte';
	import FurtherReading from '$lib/components/prose/FurtherReading.svelte';
	import GluedDisk from '$lib/figures/topology/gluing/GluedDisk.svelte';
	import GluingWorkshop from '$lib/figures/topology/gluing/GluingWorkshop.svelte';
	import FlatTorusGame from '$lib/figures/topology/gluing/FlatTorusGame.svelte';
	import IntervalCircle from '$lib/figures/topology/gluing/IntervalCircle.svelte';
	import Immersions from '$lib/figures/topology/gluing/Immersions.svelte';
	import CollapseLab from '$lib/figures/topology/gluing/CollapseLab.svelte';
	import Constructions from '$lib/figures/topology/gluing/Constructions.svelte';
	import OctagonGenus2 from '$lib/figures/topology/gluing/OctagonGenus2.svelte';
	import TorusSquareRules from '$lib/figures/topology/gluing/TorusSquareRules.svelte';

	const reading = [
		{
			title: 'Torus Games',
			author: 'Jeff Weeks',
			url: 'https://www.geometrygames.org/TorusGames/index.html.en',
			note: 'Free apps with nine familiar games, among them chess, mazes, jigsaws and tic-tac-toe, played on a torus or a Klein bottle. The fastest way to get the feel of a glued square into your fingers; our flight game is a small homage.',
			kind: 'interactive' as const,
			free: true
		},
		{
			title: 'The Shape of Space',
			author: 'Jeffrey R. Weeks',
			note: 'A wonderful, gently paced book (3rd ed., CRC Press, 2020) about two- and three-dimensional universes built by gluing, with exercises and many pictures. Written for curious beginners.',
			kind: 'book' as const
		},
		{
			title: 'This open problem taught me what topology is',
			author: '3Blue1Brown (Grant Sanderson)',
			url: 'https://www.3blue1brown.com/lessons/inscribed-rect-v2/',
			note: 'An animated lesson in which a torus and a Möbius strip appear, by cutting and gluing, as spaces of pairs of points on a loop, and then solve a geometry puzzle about rectangles. No prerequisites.',
			kind: 'video' as const,
			free: true
		},
		{
			title: 'Algebraic Topology, Chapter 0',
			author: 'Allen Hatcher',
			url: 'https://pi.math.cornell.edu/~hatcher/AT/ATch0.pdf',
			note: 'The standard graduate text. Its opening chapter covers quotient spaces, cell complexes, cones, suspensions, wedge sums and the polygon pictures of surfaces: everything in this chapter, at a brisker pace.',
			kind: 'notes' as const,
			free: true
		},
		{
			title: 'Topology (2nd edition), §22',
			author: 'James R. Munkres',
			note: 'A careful treatment of the quotient topology, with the precise statements behind our rule “look back before the glue”. For when you want every proof.',
			kind: 'book' as const
		},
		{
			title: 'Klein Bottles',
			author: 'Numberphile, with Cliff Stoll',
			url: 'https://www.youtube.com/watch?v=AAsICMPwGPY',
			note: 'Cliff Stoll, who makes Klein bottles out of glass, shows real ones and talks about what makes them strange. Short and light-hearted: a good antidote to all the formulas.',
			kind: 'video' as const,
			free: true
		},
		{
			title: 'Klein bottle',
			author: 'Wikipedia',
			url: 'https://en.wikipedia.org/wiki/Klein_bottle',
			note: 'Good pictures of several immersions of the Klein bottle, its parametrizations, and its four-dimensional embedding. Its sister article on Boy’s surface does the same for the projective plane.',
			kind: 'web' as const,
			free: true
		}
	];
</script>

<Epigraph author="Leo Moser" source="a limerick"
	>A mathematician named Klein<br />Thought the Möbius band was divine.<br />Said he: ‘If you glue<br />The edges of two,<br />You’ll
	get a weird bottle like mine.’</Epigraph
>

<p class="lead">
	In the arcade game <em>Asteroids</em>, a little spaceship flies off the right-hand edge of the screen and reappears on the left;
	it leaves through the top and comes back through the bottom. The game never says so, but the ship lives on the skin of a ring. What put
	it there is <em>gluing</em>: declaring that certain points are to be regarded as the same. Take a single square, decide which
	edges to glue and which way round, and out come a cylinder, a Möbius band, a torus, a sphere, a Klein bottle and a projective
	plane. Two of them refuse to be built in our three-dimensional world without passing through themselves.
</p>

<p>
	You have glued once already. In <Ref to="foundations/equivalence" /> we declared the two ends of an interval to be one point, \(0
	\sim 1\), and called the result a circle. But what we had made there was only a <em>set</em>, a bag of points that has forgotten
	which of them are neighbours. Now that we know what a topological space is (<Ref to="topology/spaces" />), we can finish the job
	and give the glued set a topology, so that it really <em>is</em> a circle. Then we do the same in two dimensions, where far
	stranger things can happen.
</p>

<Ahead>
	<p>
		Gluing is how this book builds almost every space it studies. In <Ref to="topology/simplicial-complexes" /> spaces are made from
		triangles glued along their edges, and in Part III the gluing instructions turn into algebra. The words we write around a square
		in this chapter, like \(aba^{-1}b^{-1}\) for the torus, will become, almost letter by letter, the formulas that compute homology
		in <Ref to="homology/computing" />. The twist in the Klein bottle’s word \(abab^{-1}\) will reappear there as a mysterious
		\(\Z/2\). And you will watch the first of the book’s four recurring ideas at work with scissors and tape:
		<strong>quotients</strong>, making new things by declaring different things the same.
	</p>
</Ahead>

<h2 id="wrap-around">A screen that wraps around</h2>

<p>
	Fly the ship in Figure 2.2.1 (it will fly itself until you take the controls). Leave through the right edge and you reappear
	on the left, at the same height. Leave through the top and you come back through the bottom, at the same distance from the
	left. As far as the pilot is concerned, there are no edges at all. This universe is finite, since its whole area is one screen,
	and yet it has no boundary anywhere: wherever the ship is, space continues in every direction.
</p>

<Figure num="2.2.1" title="Flight on a glued square" hint="Click the square and steer with the arrow keys, or use the buttons · try all three gluings">
	<FlatTorusGame />
	{#snippet caption()}
		On the square, the arrows on the edges say which edges are glued, and which way round. In torus mode, opposite edges are glued
		straight
		across. In the other two modes some gluings flip the ship over, and it comes back as its own mirror image: watch the rose
		stripe on its wing. Beside the square is the same flight on the glued surface. There the edges of the square are only lines
		painted on the surface, and the path of the ship is never broken.
	{/snippet}
</Figure>

<p>
	What shape is this universe? Picture the screen as a sheet of rubber. Gluing the left edge to the right edge rolls the sheet
	into an upright tube. Gluing the top edge to the bottom edge then bends the tube round until its two end circles meet. The result
	is the
	surface of a doughnut, the <strong>torus</strong>. The picture beside the square shows the same flight on it. On the square, the
	ship’s path is cut into pieces by the edges; on the doughnut it is a single curve, winding round and round.
</p>
<p>
	There is another way to see the same thing: switch on the neighbouring copies in the figure. Instead of gluing, imagine the
	square repeated in every direction, like tiles on a floor, with a copy of the ship in every tile. A pilot who flies to the right sees,
	straight ahead, the back of their own ship, one tile away. This tiled picture is often the easiest way to think about straight
	lines on a torus,
	and it is how a flat torus appears from the inside.
</p>
<p>
	The other two modes of the game change the gluing instructions a little, so that crossing certain edges flips you over. We will
	come back to them once we have the words to say what is going on.
</p>

<h2 id="quotient-topology">Gluing, made precise: the quotient topology</h2>

<p>
	Half of the work is already done: <Ref to="foundations/equivalence" /> glued sets, and we only need to remember how. To glue, we
	choose an
	<Term t="equivalence-relation">equivalence relation</Term> \(\sim\) on a space \(X\): \(x \sim y\) means “\(x\) and \(y\) are to
	become the same point”. The glued set is the <Term t="quotient-set">quotient set</Term> \(X/{\sim}\). Its elements are the
	equivalence classes \([x]\) (read “the class of \(x\)”), and \([x]\) is the pile of all points glued to \(x\). The
	<Term t="quotient-projection">projection</Term>
</p>
\[ q \colon X \to X/{\sim}, \qquad q(x) = [x], \]
<p>
	sends every point to its pile (\(q\) for “quotient”). Gluing the ends of the interval \(X = [0, 1]\) means declaring \(0 \sim 1\)
	and nothing else. Then the
	class \([0] = [1] = \set{0, 1}\) has two points, every other class has just one, and \(X/{\sim}\) is a set that should be a
	circle.
</p>
<p>
	But a set is not yet a space. Which subsets of \(X/{\sim}\) should be open? There is a natural answer: look back at what the set
	was <em>before</em> the glue was applied.
</p>

<Definition title="Quotient topology" id="def-quotient">
	<p>
		Let \(X\) be a topological space and \(\sim\) an equivalence relation on it. The <dfn>quotient topology</dfn> on \(X/{\sim}\)
		declares a set \(U \subseteq X/{\sim}\) open exactly when its preimage
	</p>
	\[ q^{-1}(U) = \setb{x \in X}{[x] \in U} \]
	<p>is open in \(X\). With this topology, \(X/{\sim}\) is called a <dfn>quotient space</dfn> of \(X\).</p>
</Definition>

<p>
	In words: <em>a set of glued points is open if, before the gluing, the same points formed an open set</em>. The
	<Term t="preimage">preimage</Term> does the looking back, as it did in the definition of continuity: another reversed arrow.
	(This rule really gives a topology, because the preimage of a union is the union of the preimages, and the same goes for
	intersections.) Figure 2.2.2 shows it at work on the interval; <Cite k="munkres2000" loc="§22" text /> develops the whole
	theory, with every proof.
</p>

<Figure num="2.2.2" title="Looking back before the glue" hint="Play or scrub the gluing · compare the two sets">
	<IntervalCircle />
	{#snippet caption()}
		A little arc around the glued point is open, because before gluing it was \([0, \varepsilon) \cup (1 - \varepsilon, 1]\), two
		pieces each with room inside \([0, 1]\). A one-sided arc that ends at the glued point is not open: before gluing it was
		\([0, \varepsilon) \cup \set{1}\), and the lonely point \(1\) has no room at all. The quotient topology agrees with our eyes.
	{/snippet}
</Figure>

<p>Two facts make the quotient topology the right one.</p>

<Proposition title="The projection is continuous" id="prop-projection">
	<p>
		With the quotient topology, \(q \colon X \to X/{\sim}\) is continuous. In fact the quotient topology is the largest
		collection of open sets that makes \(q\) continuous.
	</p>
</Proposition>

<p>
	The first half is immediate: the preimage of an open set is open, because that is how we chose the open sets. For the second
	half, try to declare one more set open. Its preimage is not open, or it would have been on our list already, and so \(q\) is no
	longer continuous.
</p>
<p>
	Why insist on the largest collection? With fewer open sets \(q\) would still be continuous, but the glued space would be blurrier
	than it needs to be. Go to the extreme and keep only the two compulsory open sets, the empty set and the whole space. Then the
	glued interval is not a circle at all. It is a blur, in which no open set can tell any two points apart.
</p>

<Proposition title="Maps out of a glued space" id="prop-descend">
	<p>
		A function \(g \colon X/{\sim} \to Y\) is continuous exactly when \(g \circ q \colon X \to Y\) is continuous.
	</p>
</Proposition>

<Proof>
	<p>
		For an open \(V \subseteq Y\), the preimage \((g \circ q)^{-1}(V)\) equals \(q^{-1}(g^{-1}(V))\). By the definition of the
		quotient topology, \(g^{-1}(V)\) is open in \(X/{\sim}\) exactly when \(q^{-1}(g^{-1}(V))\) is open in \(X\). So
		“\(g^{-1}(V)\) is always open” and “\((g \circ q)^{-1}(V)\) is always open” say the same thing.
	</p>
</Proof>

<p>
	You know this from <Ref to="foundations/equivalence" hash="thm-descent">the theorem on functions out of a quotient</Ref>; the only
	new word in it is <em>continuous</em>. Put together, the two say: <strong>a continuous function on a glued space is the same thing
	as a continuous function on the original space that gives glued points the same value</strong>. Functions that respect the glue
	pass through it unharmed.
</p>

<Example title="The interval really becomes a circle">
	<p>
		Let \(t\) run from \(0\) to \(1\). The point \(f(t) = (\cos 2\pi t, \sin 2\pi t)\) then walks once round the unit circle
		\(S^1\) (<Ref to="topology/spaces" hash="cos-and-sin">as in the last chapter</Ref>). So \(f\) maps \([0, 1]\) continuously onto
		the circle, and it respects the glue: \(f(0) = f(1) = (1, 0)\). By the proposition it gives a continuous function \(g \colon
		[0,1]/{\sim} \to S^1\), \(g([t]) = f(t)\). Only the two ends of the interval land on the same point, and they have been glued,
		so \(g\) is a bijection.
	</p>
	<p>
		Is it a homeomorphism? In <Ref to="topology/spaces" /> we met a continuous bijection that tears when it is run backwards. Here a
		theorem comes to the rescue, and we shall need it again.
	</p>
</Example>

<Theorem title="Compact to Hausdorff" id="thm-compact-hausdorff">
	<p>
		A continuous bijection from a compact space to a Hausdorff space is a homeomorphism. <Cite k="munkres2000" loc="Thm 26.6" />
	</p>
</Theorem>

<Proof>
	<p>
		Call the bijection \(g \colon X \to Y\). We must show that its inverse is continuous. Continuity can be tested on closed sets as
		well as on open ones, because the preimage of a complement is the complement of the preimage. And the preimage of a set \(C\) under \(g^{-1}\) is simply \(g(C)\): the points of \(Y\) that \(g^{-1}\) sends into \(C\) are the points that came from \(C\). So what we need is this: if \(C\) is closed in \(X\), then \(g(C)\) is closed in \(Y\). It
		takes three steps.
	</p>
	<p>
		<em>\(C\) is compact.</em> Take any open patches of \(X\) that cover \(C\) (an open patch of \(C\) itself is what you see in \(C\) of a patch of \(X\)), and add one more patch, the complement \(X \setminus C\),
		which is open because \(C\) is closed. Now all of \(X\) is covered. Because \(X\) is compact, finitely many of these patches are
		enough to cover it.
		Throw \(X \setminus C\) away again, and the finitely many that remain still cover \(C\).
	</p>
	<p>
		<em>\(g(C)\) is compact,</em> because a continuous image of a compact set is compact, as we saw in
		<Ref to="topology/spaces" />.
	</p>
	<p>
		<em>A compact set \(K\) in a Hausdorff space is closed.</em> Take a point \(y\) outside \(K\). Since the space is Hausdorff,
		each point \(k\) of \(K\)
		can be separated from \(y\): there are disjoint open sets \(U_k\) around \(k\) and \(V_k\) around \(y\). Finitely many of the
		sets \(U_k\) already cover \(K\). Intersect the finitely many \(V_k\) that go with them. The intersection is open, it contains
		\(y\), and it misses
		\(K\). So every point outside \(K\) has some room outside \(K\), which means that \(K\) is closed.
	</p>
	<p>Apply the third step to \(K = g(C)\), and the proof is complete.</p>
</Proof>

<p>
	The quotient \([0,1]/{\sim}\) is compact, being the image of the compact interval under the continuous map \(q\). The circle is
	Hausdorff, because it is a metric space. So \(g\) is a homeomorphism, \([0, 1]/(0 \sim 1) \cong S^1\), and the glued interval really
	is a circle. (Figure 2.1.6 does not contradict the theorem: the half-open interval \([0, 1)\) that tore there is not compact.)
</p>
<p>
	The theorem also vouches for the pictures that follow. Suppose we bend the square and place it in space so that glued points land
	on the same spot and no other points do. The glued square is compact and space is Hausdorff, so the glued square is homeomorphic
	to its picture. That is how we know that the cylinder, the
	Möbius band, the torus and the sphere of this chapter really are the surfaces we draw. The Klein bottle and the projective plane
	are another story. Their pictures cheat, as we shall see.
</p>

<Warning title="Gluing can make monsters">
	<p>
		Quotients of perfectly nice spaces can be badly behaved. Take two copies of the real line and glue every point \(x \neq 0\) of
		the first to the same point of the second, but leave the two zeros unglued. Near each of its points the result looks like a line,
		but it has two origins that cannot be separated by disjoint open sets: it is not Hausdorff. All the gluings in this chapter are of the
		well-behaved kind, but “glued” does not automatically mean “nice”. (We will meet this creature again in
		<Ref to="topology/manifolds" />.)
	</p>
</Warning>

<h3>Glue spreads</h3>

<p>
	In practice we rarely list the whole equivalence relation. We give a few instructions, “glue this edge to that edge”, and let
	them generate the rest, as in <Ref to="foundations/equivalence" />: the equivalence relation generated by some
	pairs is the smallest one containing them. This has a consequence that is easy to overlook. Glue spreads, by
	<em>transitivity</em>. If \(p\) is glued to \(q\) and \(q\) is glued to \(r\), then \(p\) is glued to \(r\), even though no
	instruction mentioned them together. So when we glue the edges of a square in a moment, its corners may end up glued in surprising
	ways.
</p>

<h2 id="gluing-diagrams">Gluing diagrams: a square with arrows</h2>

<p>
	A <dfn>gluing diagram</dfn> is a polygon whose edges carry letters and arrows. The rule is simple: <em>edges with the same letter
	are glued, matching the arrows</em>. Tail goes to tail and head to head, so a point a quarter of the way along one arrow is glued
	to the point a quarter of the way along the other. Edges without a letter are left free; they will form the boundary of the
	surface.
</p>
<p>
	For the torus the diagram is a square. Its bottom and top edges, both called \(a\), point to the right; its left and right edges,
	both called \(b\), point up.
</p>

<Figure num="2.2.3" title="The torus as a square">
	<TorusSquareRules />
	{#snippet caption()}
		The square is \([0,1] \times [0,1]\), with \((x, y)\) meaning “\(x\) across, \(y\) up”. The arrows say: glue \((x, 0)\) to
		\((x, 1)\) and \((0, y)\) to \((1, y)\). These are the flight rules of torus mode in Figure 2.2.1.
	{/snippet}
</Figure>

<p>
	Two pieces of notation make diagrams easy to talk about. The first is the <dfn>edge word</dfn>. Start at the bottom-left corner,
	walk once around the square anticlockwise, and read the letters as you pass them. Write \(a\) if you walk along the arrow of an
	edge called \(a\), and \(a^{-1}\) (read “\(a\) inverse”) if you walk against it. For the torus: along the bottom \(a\) (with the
	arrow), up the right side \(b\) (with the arrow), back along the top \(a^{-1}\) (against it), down the left side \(b^{-1}\)
	(against it). The torus is \(aba^{-1}b^{-1}\). One short word records the whole diagram, and you could dictate it over the telephone. One gluing has several words, though. Start at another corner, walk the other way round, rename a letter or reverse both of its arrows, and the word changes while the gluing does not: \(ba^{-1}b^{-1}a\) is the torus too.
</p>
<p>
	The second is about the corners. When edges are glued, so are their end points, and then the glue spreads. You followed the chain for
	the torus in <Ref to="foundations/equivalence" />: bottom-left to bottom-right, bottom-left to top-left, top-left to top-right, and
	so <em>all four corners become a single point</em>. The corners that end up as one point form a <dfn>corner class</dfn>. We shall
	count the corner classes of every diagram in this chapter, because the count is needed later, for the Euler characteristic and for homology.
</p>
<p>
	What does the surface look like close to a point of an edge? The rule for open sets gives the answer. Before the gluing, a small disk about such a point was two half-disks, one at each of the two edges. About the corner of the torus it was four quarter-disks. Each piece on its own looks as if it ended at the edge, but after the gluing they lie together and make one round disk. That is why the pilot of Figure 2.2.1 notices nothing on the way across.
</p>

<Figure num="2.2.4" title="A disk about a glued point" hint="Drag the point to an edge, then to a corner · switch the surface">
	<GluedDisk />
	{#snippet caption()}
		In the square, before the gluing, you see a point and a small disk about it. The large round disk is the same one after the gluing. Pieces of the same colour belong together. On the Klein bottle a piece that crosses the top edge is also turned over.
	{/snippet}
</Figure>

<h3>The gluing workshop</h3>

<p>
	Now let us build. In Figure 2.2.5, pick a gluing. The flat square shows the diagram, its equivalence relation,
	its word and its corner classes. Beside it, a rubber sheet with the same grid and the same coloured edges bends, without ever
	tearing, into the glued surface. Watch for the moment when edges of the same colour meet: their chevrons line up, because the
	arrows match.
</p>

<Figure num="2.2.5" title="The gluing workshop" hint="Pick a surface · play or scrub the gluing · drag the picture to turn it">
	<GluingWorkshop />
	{#snippet caption()}
		Six surfaces from one square. Gold edges are called \(a\), teal edges \(b\); dashed <Tone night="ivory" day="dark" /> edges are
		free and become the
		boundary. Corners of the same colour end up at the same point. The Klein bottle and the projective plane cannot be finished
		without the sheet passing through itself; the crossing is drawn in rose.
	{/snippet}
</Figure>

<h3>One pair of edges: the cylinder and the Möbius band</h3>

<p>
	Glue just the left and right edges, straight across: \((0, y) \sim (1, y)\). The square rolls into a <strong>cylinder</strong>,
	the product \(S^1 \times [0, 1]\) of <Ref to="topology/spaces" />. The top and bottom edges stay free and become two
	boundary circles. This is the drinking straw of <Ref to="prelude/shape-of-a-question" />. Those who said that a straw has no hole,
	because it is only a rolled-up sheet of paper, forgot what the rolling does: it glues.
</p>
<p>
	Now glue them with a flip: \((0, y) \sim (1, 1 - y)\), so the arrow on the right points down. To match the arrows, the sheet
	must turn over before its ends meet. Try it with a strip of paper: give one end half a turn, then tape the ends together. The
	result is the <strong>Möbius band</strong>. Follow the free edges. The top edge runs into the bottom edge, the bottom edge runs
	back into the top, and the two together form a <em>single</em> boundary circle. The band has only one side, too. Run a finger once
	round it without lifting, and you arrive at the back of the spot where you started.
</p>
<p>
	(To speak of a “back” you have to look at the band from outside. A creature living <em>in</em> the band could discover the twist as
	well, without ever leaving it. What it would discover is called <em>non-orientability</em>, and <Ref to="topology/manifolds" />
	studies it properly.)
</p>
<p>
	The corners show the difference too. Both surfaces have two corner classes, but paired differently: in the cylinder the two
	bottom corners are glued to each other, and so are the two top corners; in the Möbius band each bottom corner is glued to the
	top corner diagonally opposite.
</p>

<p>
	In the workshop the sheet stretches as it rolls. Topology does not mind: in the words of Poincaré quoted at the start of
	<Ref to="prelude/shape-of-a-question" />, “the proportions may be grossly altered”. Real paper does mind. You cannot bend a
	<em>square</em> of paper into a Möbius band without folding or crumpling it; the strip must be longer than it is wide. How much
	longer was an open question for almost fifty years.
</p>

<Conjecture k="paper-mobius">
	<p>
		This is a question of geometry, not topology: every strip glued with a half twist gives the same topological Möbius band,
		and only lengths decide whether paper can do it.
	</p>
</Conjecture>

<h3>Both pairs: the torus and the Klein bottle</h3>

<p>
	Gluing both pairs straight across gives the torus \(T^2\), with the word \(aba^{-1}b^{-1}\): roll the square into a tube (gluing
	the \(b\) edges), then
	bend the tube round (gluing the end circles \(a\)). In the finished doughnut the gold edge \(a\) has become a loop around the
	tube and the teal edge \(b\) a loop around the hole, crossing at the single corner point. So every point of the torus has an
	address made of two clock hands: \(x\) says how far round the tube it is, and \(y\) how far round the hole. That is why the torus
	is also the product \(S^1 \times S^1\).
</p>
<p>
	Now reverse just one arrow: let the top edge point left. The rule becomes \((x, 0) \sim (1 - x, 1)\) together with \((0, y) \sim
	(1, y)\), and the word becomes \(abab^{-1}\). This is the <strong>Klein bottle</strong> \(K\). Roll the square into a tube as
	before. Now the two end circles must be glued, but with their directions reversed.
</p>
<p>
	Here the trouble begins. Bend the tube round as you did for the torus, and when the two circles meet, their arrows run opposite
	ways. Spinning one end about its axis does not help, since an arrow that runs clockwise goes on running clockwise. What helps is to
	come from the other side: bring one end <em>inside</em> the tube, and let it meet the other end from within. But in our
	three-dimensional space, getting inside means passing through the tube’s own wall. The finished picture is the familiar bottle.
	Stood upright, its narrow neck curls over and dips through the side wall, then opens out to join the base from inside. In the
	workshop, the rose circle is where the neck passes through.
</p>
<p>
	Go back to Figure 2.2.1 and switch to Klein bottle mode. Fly out through the top edge, and you come back through the bottom as
	your own mirror image. Seen from above the square, the rose stripe has moved from the ship’s left wing to its right. On board
	nothing feels different: it is the space itself that has turned you over. Fly through the top edge again and you are restored.
	Remember that stripe, because in <Ref to="topology/manifolds" /> it grows into a test for surfaces. As for the corners, all four are
	glued to one point, just as on the torus.
</p>

<h3>Neighbouring edges: the sphere</h3>

<p>
	A gluing diagram may also glue edges that meet at a corner. Fold the square along the diagonal from its bottom-left to its top-right
	corner. The bottom edge now lies on the left edge, and the right edge on the top edge. Zip them together where they lie, inflate,
	and you get a <strong>sphere</strong> \(S^2\). In formulas the zip is \((x, 0) \sim (0, x)\) and \((x, 1) \sim (1, x)\), and the
	word is \(abb^{-1}a^{-1}\).
</p>
<p>
	The zip runs from pole to pole. The two corners on the fold become the poles, each a point of its own. The other two corners are
	glued to each other, halfway along the zip. That makes three corner classes.
</p>
<p>
	The same idea works with fewer edges. Take a polygon with only two, which then have to be curved, like the outline of a lens. Glue
	them to each other, as when you zip up a coin purse, and you have a sphere again. Its word is \(aa^{-1}\).
</p>

<h3>Twisting both pairs: the projective plane</h3>

<p>
	Finally, flip both pairs: \((x, 0) \sim (1 - x, 1)\) and \((0, y) \sim (1, 1 - y)\), with word \(abab\). Look at what these rules
	do: every point of the boundary is glued to the point <em>diametrically opposite</em> it, through the centre of the square. Round
	the square off into a disk and the description shrinks to a single line: <em>a disk with each point of its rim glued to the
	opposite point of the rim</em>. This is the <strong>real projective plane</strong> \(\RP^2\), with \(P\) for “projective”. Its corners form two classes.
</p>
<p>
	There is a Möbius band inside it. Draw a straight strip across the middle of the disk, from rim to rim. Its two ends are glued to
	each other with a flip, so the strip is a Möbius band. Two caps are left over, one on each side of the strip. Turn the lower cap through half a turn and lay it on the upper one. Now every point of its curved edge lies on its partner, and the two curved edges are sewn together. What you hold is a pocket, open along the straight side. Pull it open, and it is a single disk. In short, the projective plane is a Möbius band with a disk sewn onto its
	one boundary circle.
</p>
<p>
	The projective plane also turns up in two places where nobody is gluing anything. The first is the set of all lines through a
	point of space. Put a ball around the point: every line pierces its surface in two opposite points, so the set of lines is the
	sphere with
	opposite points glued. Most lines are already accounted for by the upper half of the sphere, which they pierce just once; only
	the horizontal lines,
	which pierce the equator twice, still need their two points glued. That is our disk with opposite rim points glued.
</p>
<p>
	The second is perspective drawing, which gave the projective plane its name. There, parallel railway lines meet at a vanishing
	point on the horizon. Give the
	plane one such “point at infinity” for every direction, and squash the whole plane into an open disk, so that the points at
	infinity form its rim. A line runs off to infinity in two opposite directions, yet it has only one vanishing point. So opposite
	rim points must be glued, and the result is \(\RP^2\) once more.
</p>
<p>
	In the workshop, the disk grows into a famous surface called Boy’s surface. It crosses itself along three rose loops, which meet
	at a single <em>triple point</em> where three sheets pass through each other. In the game, choose projective-plane mode: now every
	edge you cross flips you over.
</p>

<p>
	Here are the six surfaces side by side. “Straight” means that the two arrows point the same way, “flip” that they point opposite
	ways.
</p>

<div class="table-wrap">
	<table>
		<thead>
			<tr><th>Surface</th><th>Bottom and top</th><th>Left and right</th><th>Word</th><th>Corner classes</th><th>Fits in \(\R^3\)?</th></tr>
		</thead>
		<tbody>
			<tr><td>Cylinder</td><td>free</td><td>straight</td><td>—</td><td>2</td><td>yes</td></tr>
			<tr><td>Möbius band</td><td>free</td><td>flip</td><td>—</td><td>2</td><td>yes</td></tr>
			<tr><td>Torus \(T^2\)</td><td>straight</td><td>straight</td><td>\(aba^{-1}b^{-1}\)</td><td>1</td><td>yes</td></tr>
			<tr><td>Klein bottle \(K\)</td><td>flip</td><td>straight</td><td>\(abab^{-1}\)</td><td>1</td><td>no</td></tr>
			<tr><td>Sphere \(S^2\)</td><td colspan="2">bottom to left, top to right</td><td>\(abb^{-1}a^{-1}\)</td><td>3</td><td>yes</td></tr>
			<tr><td>Projective plane \(\RP^2\)</td><td>flip</td><td>flip</td><td>\(abab\)</td><td>2</td><td>no</td></tr>
		</tbody>
	</table>
</div>

<Question>
	<p>
		The torus and the Klein bottle both have one corner class, two edge classes and one face. Count “corners minus edges plus
		faces” for each: \(1 - 2 + 1 = 0\). For the sphere, \(3 - 2 + 1 = 2\); for the projective plane, \(2 - 2 + 1 = 1\). These
		numbers are the <em>Euler characteristics</em> of the surfaces, the subject of <Ref to="topology/euler-characteristic" />.
		They cannot tell the torus from the Klein bottle. What could? (One clue is painted on the wing of a spaceship.)
	</p>
</Question>

<h2 id="embedding">Why the Klein bottle will not fit in our space</h2>

<p>
	The torus sits comfortably in ordinary space; the Klein bottle and the projective plane do not. Every picture of them crosses
	itself somewhere. Is that our fault, for not being clever enough, or is it a fact about the surfaces? To answer, we need two
	words for “putting a space into another space”.
</p>

<Definition title="Embedding and immersion" id="def-embedding">
	<p>
		An <dfn>embedding</dfn> of a space \(X\) in a space \(Y\) is a continuous, one-to-one map \(e \colon X \to Y\) that is a
		homeomorphism onto its image \(e(X)\) (with the subspace topology): a faithful copy of \(X\) sitting inside \(Y\).
	</p>
	<p>
		An <dfn>immersion</dfn> of a surface in \(\R^3\) asks for less. It is a smooth map that is faithful <em>near each point</em>:
		every point has a small neighbourhood that is placed in space as a smooth patch with a tangent plane, without crossing itself.
		But different parts of the surface may pass through each other. The places where they meet form the <dfn>double curve</dfn>
		of the immersion.
	</p>
</Definition>

<p>
	Two expressions here run ahead of the story. For now, read “smooth” as “without corners or creases”, and think of a tangent plane as
	a flat board held against the surface at one point. <Ref to="topology/manifolds" /> gives both their exact meaning. (If you know
	calculus: an immersion is a smooth map whose derivative is one-to-one at every point.)
</p>
<p>
	The workshop’s pictures of the Klein bottle and the projective plane are immersions. Each little patch of the Klein bottle looks
	just like a patch of any smooth surface, but the neck passes through the wall. The crossing is a defect of the picture, not of
	the surface: an ant living on the Klein
	bottle would never notice it, any more than the pilot in the game notices an edge. (Fly the ship through the rose circle in
	Figure 2.2.1:
	on the square, nothing whatever happens there.)
</p>

<Theorem title="No room in three dimensions" id="thm-no-embedding">
	<p>
		The Klein bottle and the projective plane cannot be embedded in \(\R^3\). Both can be embedded in \(\R^4\).
	</p>
</Theorem>

<p>
	Why is there no room in \(\R^3\)? Here is the idea, with one step taken on trust. Call a surface <em>closed</em> if it is compact
	and has no boundary. (This “closed” has nothing to do with the closed sets of <Ref to="topology/spaces" />.) Now suppose that a
	closed surface
	in one piece sits in \(\R^3\) without crossing itself. Then it divides space into an inside and an outside, as a balloon does. That is
	the step on trust. It is called the Jordan–Brouwer separation theorem, and it is a three-dimensional relative of the fact that a
	loop drawn in the plane without crossing itself has an inside and an outside.
</p>
<p>
	The Klein bottle and the projective plane both contain a Möbius band. We found one in the projective plane; in the Klein bottle’s
	square, look at the
	vertical strip in the middle, whose ends are glued with a flip. Suppose one of these surfaces did sit in space without crossing
	itself. Put an ant on the inner side of the band and let it walk once round. It never passes through the surface, so it stays
	inside. But after one round of a Möbius band it stands at the back of the spot where it started, and the back of the inner side is
	the outer side. The ant would have to be inside and outside at once. So there is no such surface.
</p>
<p>
	The argument needs both words, <em>one-sided</em> and <em>closed</em>. A Möbius band alone is one-sided too, and it sits in
	\(\R^3\) quite happily, as your strip of paper shows. It has an edge that the ant could climb over, and it divides nothing. There
	is also a startlingly algebraic proof:
	the \(\Z/2\) in the Klein bottle’s homology, promised above, is just what forbids it a place in ordinary space
	<Cite k="hatcher2002" loc="§3.3" />. It rests on a theorem called Alexander duality, which waits in
	<Ref to="cohomology/poincare-duality" hash="alexander" />.
</p>
<p>
	And why is there room in \(\R^4\)? A fourth dimension means a fourth number attached to every point. Show it as a
	colour. In Figure 2.2.6, turn on the colour for one of the Klein bottles: at the rose curve, the two sheets that cross have
	<em>different</em> colours. In four dimensions they are at different “heights” and do not meet at all, just as a bridge does not
	meet the road it crosses, although on a map the two lines intersect.
</p>
<p>
	For the projective plane a formula does it. Think of \(\RP^2\) as the sphere with opposite points glued, and send the point \((x,
	y, z)\) of the sphere to \((x^2 - y^2,\ xy,\ yz,\ zx)\) in \(\R^4\). Changing all three signs changes none of the four numbers, so
	opposite points land on the same spot, since <Ref to="prelude/toolkit" hash="signs">minus times minus is plus</Ref>. That no other two points agree takes a little algebra, which we leave out, because nothing later depends on it. The theorem “Compact to Hausdorff”
	does the rest.
</p>

<Figure num="2.2.6" title="Surfaces that must cross themselves" hint="Pick a surface · drag to turn it · try the fourth coordinate">
	<Immersions />
	{#snippet caption()}
		Two pictures of the Klein bottle and two of the projective plane, each with its double curve in rose. Boy’s surface is a
		smooth immersion with a single triple point; the cross-cap is simpler to describe but has two pinch points, where it fails to
		be smooth. For the two Klein bottles, colour can show a fourth coordinate: the sheets crossing at each rose point get different
		colours, and in four dimensions they never touch.
	{/snippet}
</Figure>

<History title="Bottles, bands and Boy" people="klein,hilbert">
	<p>
		August Möbius and Johann Listing found the one-sided band independently in 1858; Listing published first, but the band
		carries Möbius’s name. Felix Klein described his bottle in 1882, the year his health collapsed in a race with Poincaré. He did
		it in words rather than pictures: take a piece of rubber tubing, turn it inside out, and let it pass through itself so that when the
		ends are bent together the outside meets the inside <Cite k="klein1882" loc="§23" />.
	</p>
	<p>
		Klein brought David Hilbert to Göttingen in 1895. In 1900 Hilbert set mathematics twenty-three problems for the new century, and
		he gave his doctoral student Werner Boy the task of proving that the projective plane cannot be immersed in space without singular
		points. In 1901 Boy found an immersion instead <Cite k="boy1903" />. Our formula for Boy’s surface is much younger: it comes from
		Robert Bryant and Rob Kusner in the 1980s <Cite k="kusner1987" />.
	</p>
</History>

<h2 id="more-gluings">Wedges, cones, suspensions and collapsing</h2>

<p>
	Squares are not the only things we can glue. Four other gluings come up so often in topology that they have names, and each
	answers a plain request: join two spaces at a point; crush part of a space to a point; cap a cylinder at one end; cap it at
	both. First, a way to put two spaces side by side.
</p>

<Definition title="Disjoint union and wedge sum" id="def-wedge">
	<p>
		The <dfn>disjoint union</dfn> \(X \sqcup Y\) of two spaces is the two of them side by side, not touching: a set is open when
		its part in \(X\) and its part in \(Y\) are both open. If \(x_0 \in X\) and \(y_0 \in Y\) are chosen points, the <dfn>wedge
		sum</dfn> \(X \vee Y\) (read “\(X\) wedge \(Y\)”) is the quotient of \(X \sqcup Y\) obtained by gluing \(x_0\) to \(y_0\).
	</p>
</Definition>

<p>
	The wedge of two circles, \(S^1 \vee S^1\), is the figure eight: two loops sharing one point. It is not homeomorphic to a
	circle. Remove the shared point and two pieces are left, while a circle stays in one piece whichever point you remove. (This is
	the cut point argument of <Ref to="topology/spaces" />.) The wedge \(S^2 \vee S^1\) is a balloon with a loop of string attached at
	one point.
</p>

<Definition title="Collapsing a subspace" id="def-collapse">
	<p>
		If \(A\) is a subset of \(X\), the space \(X/A\) is the quotient in which all the points of \(A\) are glued to one another (and
		nothing else is glued). We say \(A\) has been <dfn>collapsed</dfn> to a point.
	</p>
</Definition>

<p>
	The slash is the one you know from \(G/H\) in <Ref to="foundations/abelian-groups" />. There a whole subgroup is declared to be
	zero; here a whole piece of a space is declared to be one point.
</p>
<p>
	An example we shall use often: take a disk \(D^2\) and collapse its boundary circle. The boundary circle is written \(\partial
	D^2\), with the sign \(\partial\) (“boundary”) that you met in the Prelude’s one-line formula for homology. Picture a cloth bag with
	a drawstring around its rim. Pull the string tight, so that the whole rim shrinks to a point, and the bag closes up into a ball. So
</p>
\[ D^2/\partial D^2 \cong S^2. \]
<p>
	The same is true in every dimension, and here are the names. \(D^n\) is the set of points of \(\R^n\) at <Ref to="prelude/distance" hash="distance-in-n">distance</Ref> at most \(1\) from the origin, a solid ball. \(S^{n-1}\), its rim, is the set of those at distance exactly \(1\). For \(n = 4\) nobody can picture them, but distance is still the root of a sum of squares. Then \(D^n/\partial D^n \cong S^n\). The case \(n = 1\) is our very first gluing: the “rim” of a segment \([0, 1]\) is its two end
	points, and collapsing them to one gives a circle. Figure 2.2.7 shows the disk and four more collapses.
</p>

<Figure num="2.2.7" title="Collapsing a subspace" hint="Pick an example · play or scrub the collapse · drag to turn">
	<CollapseLab />
	{#snippet caption()}
		In each example a gold circle shrinks to a single point. Collapsing the rim of a disk gives a sphere. Collapsing the top
		circle of a cylinder gives a cone; collapsing both end circles, each to a point of its own, gives a sphere again. Collapsing the
		equator of a sphere pinches it
		into two spheres touching at a point, \(S^2 \vee S^2\). Collapsing one circle around the tube of a torus gives a “pinched
		torus”, which is a sphere with its north and south poles glued together.
	{/snippet}
</Figure>

<Definition title="Cone and suspension" id="def-cone">
	<p>
		The <dfn>cone</dfn> on a space \(X\) is \(CX = (X \times [0,1]) / (X \times \set{1})\): take the cylinder \(X \times [0, 1]\)
		and collapse its top to a point. The <dfn>suspension</dfn> \(\Sigma X\) (also written \(SX\)) collapses the top to one point
		and the bottom to another.
	</p>
</Definition>

<p>
	The cone on a circle is an ice-cream cone (just the wafer). Push the tip flat and it is a disk: \(CS^1 \cong D^2\). The suspension
	of a circle is a double cone, two wafers joined rim to rim, and it is homeomorphic to a sphere: \(\Sigma S^1 \cong S^2\).
</p>
<p>
	Even two points have a suspension. Together they are called \(S^0\), the sphere of dimension zero, because they are the points of
	the line at distance \(1\) from \(0\), namely \(-1\) and \(1\). Their suspension is two segments with the tops glued and the
	bottoms glued, and that is a circle, \(S^1\). In general \(\Sigma S^n \cong S^{n+1}\): suspension climbs up the dimensions. To see why, slice \(S^{n+1}\) at every height. Each slice is a sphere one dimension down, and at the two poles it shrinks to a point. That is just what a suspension does.
</p>
<p>
	A cone behaves quite differently. It fills its space in, and then the whole cone can be squashed down to its tip. (What
	“squashed” means, and why it matters, is the business of <Ref to="topology/homotopy" />.) As for suspension, Allen Hatcher
	remarks that it “becomes increasingly important the
	farther one goes into algebraic topology, though why this should be so is certainly not evident in advance”
	<Cite k="hatcher2002" loc="p. 9" />.
</p>

<Figure num="2.2.8" title="Three constructions" hint="Pick a construction and a space · play or scrub the gluing · drag to turn">
	<Constructions />
	{#snippet caption()}
		A wedge sum glues two spaces at a single point. A cone collapses the top \(X \times \set{1}\) of the cylinder over \(X\); a
		suspension collapses the bottom as well. The cone on a circle is a disk, on an interval a triangle, on two points a segment.
		The suspension of a sphere is a sphere one dimension up.
	{/snippet}
</Figure>

<h2 id="polygon-words">Every closed surface from a single polygon</h2>

<p>
	A square with four edges gave us the torus, a doughnut with one hole. What about a doughnut with two holes? Take an
	<em>octagon</em> and label its eight edges, going anticlockwise,
</p>
\[ a_1\, b_1\, a_1^{-1}\, b_1^{-1}\; a_2\, b_2\, a_2^{-1}\, b_2^{-1}. \]
<p>
	The word is two copies of the torus word, one after the other. Figure 2.2.9 shows why the result has two holes. Cut the octagon
	along a diagonal \(c\) that separates the first four edges from the last four. Each half is a pentagon with word
	\(a_1b_1a_1^{-1}b_1^{-1}c^{-1}\) or \(c\,a_2b_2a_2^{-1}b_2^{-1}\): a torus diagram with an extra free edge.
</p>
<p>
	Now glue the \(a\) and \(b\) edges of one half. All five corners of the pentagon become one point, so the two ends of \(c\) meet,
	and \(c\) closes up into
	a circle. The result is a torus with a hole cut out, and \(c\) is the hole’s rim. Do the same with the other half. Then glue the
	two rims together along
	\(c\), which undoes the cut, and you have a surface with two handles: the two-holed doughnut, written \(\Sigma_2\).
</p>

<Figure num="2.2.9" title="From an octagon to a two-holed doughnut" hint="Press play or drag the slider · drag the picture to turn it">
	<OctagonGenus2 />
	{#snippet caption()}
		The octagon \(a_1b_1a_1^{-1}b_1^{-1}a_2b_2a_2^{-1}b_2^{-1}\) is cut along its diagonal \(c\). Each half bends round
		until its copy of \(c\) closes up into a circle, which opens out into a hole; then it rolls and bends, as the square does in
		Figure 2.2.5, into a torus with that hole. Last, the two holes are drawn out into a neck and glued along \(c\), its waist. Each
		edge carries half of its arrowhead, so the arrowheads close up as the edges meet. On the finished surface \(a_i\) runs round a
		tube and \(b_i\) round a hole. In the quotient all eight corners of the octagon are a single point, through which all five
		loops pass; the picture draws that point stretched out, so that \(c\) is a separate circle and each torus has its own
		crossing of \(a_i\) with \(b_i\).
	{/snippet}
</Figure>

<p>
	The pattern continues. A polygon with \(4g\) edges labelled \(a_1b_1a_1^{-1}b_1^{-1} \cdots a_gb_ga_g^{-1}b_g^{-1}\) glues
	up into the surface \(\Sigma_g\) with \(g\) handles, a doughnut with \(g\) holes <Cite k="hatcher2002" loc="p. 5" />. (This
	\(\Sigma\) has nothing to do with suspension. Mathematicians ran short of letters.) The
	number \(g\) is called the <em>genus</em>. Following the arrows shows that all \(4g\) corners become a single point, so counting
	corners minus edges plus faces gives
</p>
\[ 1 - 2g + 1 = 2 - 2g. \]
<p>
	For the sphere (\(g = 0\)) that is \(2\), for the torus \(0\), for the two-holed doughnut \(-2\). Every new handle costs \(2\).
</p>
<p>
	And if a letter appears twice the <em>same</em> way round? Then the strip that joins its two edges is a Möbius band, and the surface
	is one-sided. The shortest such word is \(aa\): a lens whose two curved edges are glued with a twist, another
	picture of \(\RP^2\). The word \(aabb\) is another picture of the Klein bottle
	<Cite k="hatcher2002" loc="pp. 51–52" />, as you can check with scissors in the last exercise.
</p>
<p>
	So a word in which every letter appears twice makes a closed surface. Does every closed surface have a word? It does. A famous
	theorem, the <em>classification of surfaces</em>, says that every closed surface in one piece is homeomorphic to exactly one of
	these: the sphere, a surface \(\Sigma_g\) with \(g \ge 1\) handles, or a one-sided surface built from projective planes. We will
	meet it properly in <Ref to="topology/manifolds" />. Until then, enjoy the thought that one word, written around one polygon, is
	enough to describe any of them.
</p>

<KeyIdea>
	<p>
		To glue is to take a quotient: \(U\) is open in \(X/{\sim}\) exactly when \(q^{-1}(U)\) is open in \(X\). A polygon whose edges
		carry letters and arrows is a complete recipe for a surface. The word around its edges, with its \(a\)’s and
		\(a^{-1}\)’s, is a first glimpse of the algebra that homology will make of it.
	</p>
</KeyIdea>

<p>
	We can now make a sphere and a torus from the same square, with nothing but a change of letters. We still cannot prove that they are
	different. The Prelude gave a hint: a rubber band slips off the one and gets caught on the other. The next chapter,
	<Ref to="topology/homotopy" />, turns “slips off” into mathematics.
</p>

<h2 id="exercises">Exercises</h2>

<Exercise level={1} title="Count the corners" id="ex-count-corners">
	<p>
		For each word, label the corners of the polygon and find which are glued together: (a) the torus \(aba^{-1}b^{-1}\); (b) the
		projective plane \(abab\); (c) the hexagon \(abca^{-1}b^{-1}c^{-1}\). Then compute corners − edges + faces for each, counting
		glued corners once and glued edges once.
	</p>
	{#snippet hint()}
		<p>
			When two edges are glued, tail goes to tail and head to head. Write down the pairs of corners this
			produces, then let the glue spread.
		</p>
	{/snippet}
	{#snippet solution()}
		<p>
			(a) One class (all four corners), and \(1 - 2 + 1 = 0\).
		</p>
		<p>
			(b) Two classes: the bottom-left corner is glued to the top-right, and the bottom-right to the top-left; \(2 - 2 + 1 = 1\).
		</p>
		<p>
			(c) Number the corners \(0, 1, \dots, 5\) anticlockwise, with edge
			\(a\) running from corner \(0\) to corner \(1\). The second \(a\) runs from corner \(4\) to corner \(3\), so \(0 \sim 4\) and
			\(1 \sim 3\); the \(b\)’s give \(1 \sim 5\) and \(2 \sim 4\); the \(c\)’s give \(2 \sim 0\) and \(3 \sim 5\). The classes are
			\(\set{0, 2, 4}\) and \(\set{1, 3, 5}\): two corners, three edges, one face, \(2 - 3 + 1 = 0\). (The hexagon with opposite
			sides glued is another picture of the torus.)
		</p>
	{/snippet}
</Exercise>

<Exercise level={1} title="Open or not, after gluing?" id="ex-open-after-gluing">
	<p>
		In the circle \([0, 1]/(0 \sim 1)\), which of these sets are open: (a) the image of \((\tfrac14, \tfrac12)\); (b) the image of
		\([0, \tfrac14)\); (c) the image of \([0, \tfrac14) \cup (\tfrac34, 1]\)?
	</p>
	{#snippet solution()}
		<p>
			Use the definition: look at the preimage, remembering that a set containing the glued point \([0] = [1]\) has both \(0\) and
			\(1\) in its preimage. (a) The preimage is \((\tfrac14, \tfrac12)\), open: yes. (b) The image contains the glued point, so
			its preimage is \([0, \tfrac14) \cup \set{1}\), and \(1\) has no room: not open. (c) The preimage is \([0, \tfrac14) \cup
			(\tfrac34, 1]\), which is open in \([0, 1]\): yes.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Which surface?" id="ex-which-surface">
	<p>
		Identify the space obtained from the square by: (a) gluing only the bottom edge to the top edge, with a flip, \((x, 0) \sim
		(1 - x, 1)\); (b) collapsing the whole boundary of the square to a single point; (c) gluing the bottom edge to the top edge
		straight across, and then collapsing the left edge to a point and the right edge to another point.
	</p>
	{#snippet solution()}
		<p>
			(a) A Möbius band: one pair of edges glued with a flip. (It is the band of the workshop turned on its side.) (b) A sphere:
			the square is homeomorphic to a disk, and collapsing the rim of a disk gives \(D^2/\partial D^2 \cong S^2\). (c) Gluing the
			bottom to the top gives a cylinder whose two boundary circles come from the left and right edges; collapsing each of those
			circles to a point gives the suspension of a circle, a sphere.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Cutting a Möbius band" id="ex-cut-mobius">
	<p>
		Use the square diagram \((0, y) \sim (1, 1 - y)\) to predict what happens when a Möbius band is cut along its centre line \(y =
		\tfrac12\). How many pieces? How many boundary circles? (Then take scissors and see.)
	</p>
	{#snippet hint()}
		<p>Cutting along \(y = \tfrac12\) splits the square into a bottom half and a top half. Where does the gluing rule send the left edge of the bottom half?</p>
	{/snippet}
	{#snippet solution()}
		<p>
			The bottom half \([0,1] \times [0, \tfrac12]\) has its left edge \((0, y)\), \(y \le \tfrac12\), glued to \((1, 1 - y)\),
			which lies on the right edge of the <em>top</em> half. Likewise the top half’s left edge is glued to the bottom half’s right
			edge. So the two halves join end to end into one long strip that closes up on itself. Each of the two joins has a flip, and two
			flips cancel. The result is a single piece, a band with two boundary circles: topologically a cylinder. (In space it comes out
			with two full twists, which is why it surprises people.)
		</p>
	{/snippet}
</Exercise>

<Exercise level={1} title="Wedges and suspensions" id="ex-wedges">
	<p>
		(a) Explain why the figure eight \(S^1 \vee S^1\) is not homeomorphic to the circle. (b) Draw the suspension \(\Sigma S^0\) of
		two points and explain why it is a circle. (c) Why is the cone on a circle homeomorphic to a disk?
	</p>
	{#snippet solution()}
		<p>
			(a) Removing the wedge point from the figure eight leaves two pieces; removing any point from a circle leaves one. (b)
			\(S^0 \times [0, 1]\) is two vertical segments. Collapsing their tops to one point and their bottoms to another joins them
			into a closed loop, a diamond shape, which is a circle. (c) Flatten the cone into the plane by pushing the tip down: the
			circle \(S^1 \times \set{t}\) at height \(t\) becomes the circle of radius \(1 - t\), and the tip becomes the centre. Every
			point of the disk is hit exactly once, continuously, and “Compact to Hausdorff” takes care of the way back.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Three corners against one" id="ex-unglued-corners">
	<p>
		Using the table in this chapter, show that the sphere’s square cannot be matched with the torus’s square <em>edge by edge and
		corner by corner</em>. Then explain why this alone does not prove that the sphere and the torus are different surfaces.
	</p>
	{#snippet solution()}
		<p>
			The sphere’s diagram has three corner classes and the torus’s has one, so no matching of the diagrams sends corners to corners.
			But a surface can be drawn by many different diagrams. The torus, for example, is also a hexagon with two corner classes
			(<a href="#ex-count-corners">the first exercise</a>). Corner
			counts belong to the diagram, not to the surface.
		</p>
		<p>
			What <em>is</em> a property of the surface is the combination corners − edges + faces, which is \(2\) for the sphere and \(0\)
			for the torus. But to prove that this number does not depend on the diagram is real work, begun in
			<Ref to="topology/euler-characteristic" /> and finished by homology in Part III.
		</p>
	{/snippet}
</Exercise>

<Exercise level={3} title="A Klein bottle is two Möbius bands" id="ex-two-mobius">
	<p>
		In the Klein bottle square, with \((x, 0) \sim (1 - x, 1)\) and \((0, y) \sim (1, y)\), cut along the vertical lines \(x =
		\tfrac14\) and \(x = \tfrac34\). Show that this leaves two pieces, that each of them is a Möbius band, and that the two bands are glued
		along their boundary circles.
	</p>
	{#snippet hint()}
		<p>The middle strip is \([\tfrac14, \tfrac34] \times [0, 1]\). Where does the rule \((x, 0) \sim (1 - x, 1)\) send it? The two outer strips are joined by \((0, y) \sim (1, y)\).</p>
	{/snippet}
	{#snippet solution()}
		<p>
			<em>The middle strip.</em> Its bottom edge \((x, 0)\), \(\tfrac14 \le x \le \tfrac34\), is glued to \((1 - x, 1)\), and
			\(1 - x\) is also
			between \(\tfrac14\) and \(\tfrac34\). So the strip’s top is glued to its own bottom with a flip, which makes a Möbius band.
		</p>
		<p>
			<em>The outer strips.</em> The rule \((0, y) \sim (1, y)\) joins them, \([0, \tfrac14]\) and \([\tfrac34, 1]\), into one strip.
			Its bottom is glued to its top
			by \(x \mapsto 1 - x\), which swaps the two parts. That is a flip again, and so another Möbius band.
		</p>
		<p>
			<em>The cuts.</em> The lines \(x = \tfrac14\)
			and \(x = \tfrac34\) are glued end to end, the top of one to the bottom of the other, into a single circle. This circle is the
			boundary of both bands. So \(K\) is two Möbius bands sewn together along their edges: the “weird bottle” of the limerick
			at the top of this chapter.
		</p>
	{/snippet}
</Exercise>

<Exercise level={3} title="Cut and paste: two words, one bottle" id="ex-cut-paste">
	<p>
		Cut the Klein bottle square \(abab^{-1}\) along the diagonal \(c\) that runs from its bottom-left to its top-right corner. Turn
		one of the two triangles over, and glue the triangles back together along their \(a\) edges. Show that the new square has the
		word \(aabb\), after renaming its letters. So the two words describe the same surface.
	</p>
	{#snippet hint()}
		<p>
			Write each triangle’s word anticlockwise, as for the square. Gluing a polygon with word \(a\,P\) to one with word
			\(a^{-1}Q\) along \(a\) gives a polygon with word \(P\,Q\) (here \(P\) and \(Q\) stand for the rest of each word). Turning a
			polygon over reverses its word: \(a\,b\,c\) becomes
			\(c^{-1}b^{-1}a^{-1}\).
		</p>
	{/snippet}
	{#snippet solution()}
		<p>
			With the arrows of Figure 2.2.5 (bottom \(a\) pointing right, top \(a\) pointing left, both \(b\)’s pointing up), the
			lower triangle reads \(a\,b\,c^{-1}\) and the upper one \(c\,a\,b^{-1}\). Both contain \(a\) the same way round, so before
			gluing we turn the upper triangle over: its word becomes \(b\,a^{-1}c^{-1}\), or, starting from \(a^{-1}\), \(a^{-1}c^{-1}b\).
		</p>
		<p>
			Now glue \(a\,(b\,c^{-1})\) to \(a^{-1}(c^{-1}b)\) along \(a\): the new square reads \(b\,c^{-1}c^{-1}b\), which, starting
			from the last letter, is \(b\,b\,c^{-1}c^{-1}\). Reverse the arrow on \(c\) and call it \(d\): the word is \(bbdd\), which is
			\(aabb\) with the letters renamed.
		</p>
		<p>
			Cutting and regluing never changes the surface, only its picture. The same moves drive the
			proof of the classification of surfaces in <Ref to="topology/manifolds" />.
		</p>
	{/snippet}
</Exercise>

<h2 id="summary">Summary</h2>

<Recap>
	<ul>
		<li>
			To <strong>glue</strong> is to pass to a quotient \(X/{\sim}\). Its topology looks back before the glue: \(U\) is open exactly
			when \(q^{-1}(U)\) is open. Continuous functions on \(X/{\sim}\) are continuous functions on \(X\) that respect the glue.
		</li>
		<li>
			A <strong>gluing diagram</strong> labels edges with letters and arrows; its <strong>word</strong> reads them anticlockwise,
			and glue spreads to the <strong>corners</strong>.
		</li>
		<li>
			One square gives the cylinder, Möbius band, torus \(aba^{-1}b^{-1}\), Klein bottle \(abab^{-1}\), sphere \(abb^{-1}a^{-1}\)
			and projective plane \(abab\), which is a disk with opposite rim points glued.
		</li>
		<li>
			The Klein bottle and \(\RP^2\) are closed surfaces with only one side, and no such surface can be <strong>embedded</strong> in
			\(\R^3\); there they can only be <strong>immersed</strong>, crossing themselves. In \(\R^4\) they fit.
		</li>
		<li>
			<strong>Wedge sums</strong> join spaces at a point; <strong>collapsing</strong> \(A\) gives \(X/A\), with \(D^2/\partial D^2 \cong
			S^2\); <strong>cones</strong> fill a space in and <strong>suspensions</strong> raise dimension: \(\Sigma S^n \cong S^{n+1}\).
		</li>
		<li>
			A \(4g\)-gon with word \(a_1b_1a_1^{-1}b_1^{-1}\cdots a_gb_ga_g^{-1}b_g^{-1}\) gives the surface with \(g\) holes, and
			corners − edges + faces \(= 2 - 2g\).
		</li>
	</ul>
</Recap>

<h2 id="further-reading">Further reading</h2>

<FurtherReading items={reading} />
