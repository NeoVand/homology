<script lang="ts">
	import Epigraph from '$lib/components/prose/Epigraph.svelte';
	import Ahead from '$lib/components/prose/Ahead.svelte';
	import Figure from '$lib/components/prose/Figure.svelte';
	import Definition from '$lib/components/prose/Definition.svelte';
	import Theorem from '$lib/components/prose/Theorem.svelte';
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
	import Term from '$lib/components/prose/Term.svelte';
	import Ref from '$lib/components/prose/Ref.svelte';
	import FurtherReading from '$lib/components/prose/FurtherReading.svelte';
	import Cite from '$lib/components/prose/Cite.svelte';
	import TrailMap from '$lib/figures/cohomology/cochains/TrailMap.svelte';
	import Islands from '$lib/figures/cohomology/cochains/Islands.svelte';
	import FindPotential from '$lib/figures/cohomology/cochains/FindPotential.svelte';
	import CurlTriangle from '$lib/figures/cohomology/cochains/CurlTriangle.svelte';
	import StokesPatch from '$lib/figures/cohomology/cochains/StokesPatch.svelte';
	import AnnulusCochain from '$lib/figures/cohomology/cochains/AnnulusCochain.svelte';
	import ImpossibleObjects from '$lib/figures/cohomology/cochains/ImpossibleObjects.svelte';
	import GearRing from '$lib/figures/cohomology/cochains/GearRing.svelte';
	import Arbitrage from '$lib/figures/cohomology/cochains/Arbitrage.svelte';
	import MirrorDiagram from '$lib/figures/cohomology/cochains/MirrorDiagram.svelte';
	import HodgeDecomposer from '$lib/figures/cohomology/cochains/HodgeDecomposer.svelte';

	const reading = [
		{
			title: 'Algebraic Topology, Chapter 3 (“The Idea of Cohomology”, pp. 186–189)',
			author: 'Allen Hatcher',
			url: 'https://pi.math.cornell.edu/~hatcher/AT/AT.pdf',
			note: 'The model for this chapter: trails on a mountain, voltages in a circuit, fences on surfaces, and the local and global obstructions, in four pages. The rest of the chapter is graduate level.',
			kind: 'book' as const,
			free: true
		},
		{
			title: 'Hodge Laplacians on Graphs',
			author: 'Lek-Heng Lim (SIAM Review 62, 2020)',
			url: 'https://arxiv.org/abs/1507.05379',
			note: 'Cohomology and Hodge theory with nothing but matrices and graphs. Section 2, “Cohomology and Hodge theory for pedestrians”, opens with “cohomology on a bumper sticker” and is the best next read after this chapter; the rest is advanced undergraduate.',
			kind: 'paper' as const,
			free: true
		},
		{
			title: 'Discrete Differential Geometry: An Applied Introduction',
			author: 'Keenan Crane',
			url: 'https://www.cs.cmu.edu/~kmcrane/Projects/DDG/paper.pdf',
			note: 'Discrete differential forms as “integrated” measurements on meshes, the discrete exterior derivative, and a chapter (8) on Hodge decomposition of vector fields on surfaces. Undergraduate level, written for graphics programmers, with many pictures.',
			kind: 'notes' as const,
			free: true
		},
		{
			title: 'Statistical ranking and combinatorial Hodge theory',
			author: 'Xiaoye Jiang, Lek-Heng Lim, Yuan Yao, Yinyu Ye (Math. Programming 127, 2011)',
			url: 'https://arxiv.org/abs/0811.1067',
			note: 'HodgeRank: turning pairwise comparisons into a ranking (the gradient part) plus local and global inconsistencies (curl and harmonic parts). Sections 1–2 are readable after this chapter; the statistics comes later.',
			kind: 'paper' as const,
			free: true
		},
		{
			title: 'Obstructions to Reality: Torsors & Visual Paradox',
			author: 'Robert Ghrist & Zoe Cooperband (2025)',
			url: 'https://arxiv.org/abs/2507.01226',
			note: 'A gallery of impossible staircases on cylinders, Möbius bands, tori and Klein bottles, analysed with the ideas of this chapter.',
			kind: 'paper' as const,
			free: true
		},
		{
			title: 'Impossible by Degrees: Cohomology & Bistable Visual Paradox',
			author: 'Lewis Ghrist & Robert Ghrist (2026)',
			url: 'https://arxiv.org/abs/2602.09313',
			note: 'Gears, Necker cubes and rhombic tilings with ℤ/2 coefficients, from H⁰ up to H², with a companion YouTube playlist of animations linked in the introduction. The source of our gear ring.',
			kind: 'paper' as const,
			free: true
		},
		{
			title: 'On the cohomology of impossible figures',
			author: 'Roger Penrose (Leonardo 25, 1992; first published in Structural Topology)',
			url: 'https://doi.org/10.2307/1575844',
			note: 'Penrose’s own three-page essay explaining the tribar as a cohomology class with coefficients in the positive reals. For a gentle walk-through, read Phillips’s column below first.',
			kind: 'paper' as const
		},
		{
			title: 'The Topology of Impossible Spaces',
			author: 'Tony Phillips (AMS Feature Column, October 2014)',
			url: 'https://www.ams.org/publicoutreach/feature-column/fc-2014-10',
			note: 'A friendly, illustrated explanation of Penrose’s argument with depth ratios on overlapping pieces.',
			kind: 'web' as const,
			free: true
		},
		{
			title: 'This Week’s Finds in Mathematical Physics, Week 293',
			author: 'John Baez (2010)',
			url: 'https://math.ucr.edu/home/baez/week293.html',
			note: 'Electrical circuits through the eyes of homology: currents as chains, voltages as cochains, power as their pairing.',
			kind: 'web' as const,
			free: true
		}
	];
</script>

<Epigraph author="Robert Ghrist and Zoe Cooperband" source="Obstructions to Reality: Torsors & Visual Paradox (2025)"
	>Visual paradoxes like the Penrose staircase present a fundamental tension: locally coherent geometric relationships that cannot be realized globally.</Epigraph
>

<p class="lead">
	On the roof of M. C. Escher’s <em>Ascending and Descending</em>, monks walk the impossible staircase of the Prelude. Every step goes up,
	yet one lap of the courtyard brings them back to where they started. Inspect any flight and it is an honest flight of stairs. So where
	is the mistake? Not on any step. It lives in the loop, in the courtyard the stairs go round. Mistakes of that kind are invisible
	everywhere you look and fatal to the whole, and finding them is what cohomology is for.
</p>
<p class="lead">
	Part III collected <em>places</em>. A chain was an inventory of pieces of a shape, these edges and those triangles, each with a
	multiplicity, and homology asked which inventories go around holes. Now we turn the telescope around and <em>measure</em> the pieces
	instead. We write a number on every vertex, or on every edge, the way a hiker writes elevations on a trail map or an engineer writes
	voltages on a circuit diagram.
</p>
<p class="lead">
	The Prelude left a question open. Somebody hands you a list with the climb along every trail. Does the list come from a mountain? A list
	is only a list, and nothing forces it to. In this chapter we find out which lists do: those in which every loop adds up to zero, and no
	others. That sounds like accounting. But it unmasks the staircase, it explains why a ring of gears can jam, it finds free money on the
	currency markets, and it leads straight back to the holes. Homology counted them; cohomology tells you what each one forbids.
</p>

<Ahead>
	<p>
		The numbers we write on simplices are called <em>cochains</em>, and in this chapter we get to know them by using them. The next one,
		<Ref to="cohomology/cohomology-groups" />, gathers them into groups \(H^k\), one for every dimension, just as homology did with its
		chains. After that the measurements begin to do things that places cannot. In <Ref to="cohomology/differential-forms" /> they grow smooth,
		and you can add them up along any curve you like to draw. A little later they can be multiplied, and the products tell apart shapes that
		homology confuses. And in <Ref to="cohomology/sheaves" /> the moral of the staircase, fine wherever you look and impossible as a whole,
		gets a theory of its own.
	</p>
</Ahead>

<!-- ═══════════════════════════════════════════════════════════════════════ -->
<h2 id="places-and-measurements">Places and measurements</h2>

<p>
	Here is a trail map of a small mountain. The dots are junctions, the lines are trails. In the language of
	<Ref to="topology/simplicial-complexes" /> this is a <Term t="simplicial-complex">simplicial complex</Term> of dimension one, that is, a
	graph. Next to each junction is its elevation above sea level, in metres.
</p>
<p>
	A hiker does not really care about elevations; she cares about <em>climbs</em>. How much does the trail from the Spring to the Ridge go
	up? That is the elevation at the Ridge minus the elevation at the Spring: \(1780 - 1460 = 320\) metres. So the elevations on the
	junctions automatically produce a number on every trail. Play with this in the figure: drag a junction up or down and watch the
	numbers on the trails next to it change.
</p>

<Figure id="fig-trail-map" num="4.1.1" title="Heights make climbs" hint="Drag a junction up or down · tap a trail to flip its arrow">
	<TrailMap />
	{#snippet caption()}
		Heights on the junctions (gold) produce climbs on the trails (teal): each trail carries the height at its arrow’s head minus the
		height at its tail. The faint curves are contour lines, one for every \(50\) metres of height: the more
		a trail climbs, the more of them it crosses. Raising one junction changes only the trails that touch it. And however you set the
		heights, the climbs around every closed loop add up to \(0\). Try the three loops with “Next loop”. In the terrain
		view the map rises into the mountain itself; drag it to turn it.
	{/snippet}
</Figure>

<p>
	Let us write this down carefully, because every symbol in it will stay with us for the rest of the book.
</p>

<Definition id="def-potential" title="Potentials and their differences">
	<p>
		Let \(K\) be a graph. A <dfn>potential</dfn> (or <em>height function</em>) on \(K\) is a function \(f\) that assigns a real number
		\(f(v)\) to every vertex \(v\). For an edge \(e\) whose arrow points from \(u\) to \(v\), we define
	</p>
	\[ (\delta f)(e) \;=\; f(v) - f(u), \qquad \text{“head minus tail”}. \]
	<p>
		The function \(\delta f\), which assigns a number to every edge, is called the <dfn>discrete gradient</dfn> (or <em>difference</em>)
		of \(f\). The symbol \(\delta\) is the Greek letter <em>delta</em>, the traditional letter for “change in”.
	</p>
</Definition>

<p>
	The arrow on each edge matters. Walk the trail from the Spring to the Ridge and you climb \(320\) metres; walk it the other way and you
	“climb” \(-320\) metres. A number on an edge only makes sense once we have agreed which way the edge points. In this book every edge of
	a simplicial complex points from its lower-numbered vertex to its higher-numbered one (the convention of <Ref to="homology/chains" />).
	In the figures the arrows are drawn, and now and then one is turned round so that a loop is easier to follow. That only changes the
	sign of its number, as you can see by tapping a trail in Figure 4.1.1. This is the same <Term t="orientation">orientation</Term>
	bookkeeping that gave chains their signs.
</p>

<h3>A second model: voltages</h3>
<p>
	The same arithmetic describes an electrical circuit. The vertices are the connection points, \(f(v)\) is the electric potential at
	\(v\), and \((\delta f)(e)\) is the voltage across the component sitting on the edge \(e\), the number that a voltmeter clipped to its two
	ends would show. (This is where the word <em>potential</em> comes from.) So voltages are numbers on edges, and the mathematical physicist
	John Baez, in an online column on circuits, treats them as just that <Cite k="baez2010" />. He calls such an assignment a <em>1-cochain</em>. The word is
	coming to us in a moment; for now, read it as “a number on every edge”.
</p>

<h3>Walking a path: the climbs telescope</h3>
<p>
	Suppose you walk from the Trailhead to the Summit by way of the Spring and the Ridge. Adding up the climbs along the way gives
</p>
\[ \underbrace{(1460 - 1200)}_{+260} + \underbrace{(1780 - 1460)}_{+320} + \underbrace{(1920 - 1780)}_{+140} \;=\; 1920 - 1200 \;=\; 720. \]
<p>
	Every intermediate height appears once with a plus sign and once with a minus sign, and cancels. Only the two ends survive. A sum that
	collapses like this is called <dfn>telescoping</dfn>, after the old folding telescope whose segments slide inside each other. In
	general, if a walk visits the vertices \(v_0, v_1, \dots, v_k\) in order, then
</p>
\[ \sum_{i=1}^{k} \big( f(v_i) - f(v_{i-1}) \big) \;=\; f(v_k) - f(v_0). \]
<p>
	(If the walk uses an edge against its arrow, the climb counts with a minus sign, which is just what the formula needs.) So the total
	change depends only on where you start and where you finish, and not on the route. The other route in the figure, Trailhead → Meadow →
	Lake → Hut → Summit, gives \(150 + 180 + 80 + 310 = 720\) as well. If you have met calculus, you have met this before: it is the
	fundamental theorem of calculus in miniature. If you have not, nothing in this chapter needs it, and
	<Ref to="cohomology/differential-forms" /> will build it from the beginning.
</p>
<p>
	And here is the consequence that will drive the whole chapter. If the walk is a <em>closed loop</em>, so that it ends where it began,
	then \(v_k = v_0\) and the total is \(f(v_0) - f(v_0) = 0\). <strong>The climbs around any closed loop add up to zero</strong>: you
	cannot walk in a circle and end up higher than you started. In circuit language this is <em>Kirchhoff’s voltage law</em>: the
	voltages around any closed loop of a circuit sum to zero. It dates from 1845, and this is the same Kirchhoff who counted the loops of
	a graph for us in <Ref to="homology/cycles-and-boundaries" />.
</p>

<Intuition title="Places versus measurements">
	<p>
		A walk is a <em>place</em>: a list of edges, each used forwards or backwards. In the language of <Ref to="homology/chains" /> it is a
		<Term t="chain">1-chain</Term> such as \(c = e_1 + e_2 - e_3\). A labelling of the edges is a <em>measurement</em>. Now combine the two:
		walk along the place and add up what the measurement says, with a minus sign wherever the walk goes against an arrow. We will write the
		result as
	</p>
	\[ \ip{\psi}{c} \;=\; \sum_{\text{edges } e} c_e \, \psi(e), \]
	<p>
		read “psi paired with \(c\)”, where \(c_e\) is the coefficient of \(e\) in the chain \(c\). Telescoping says: for a gradient
		\(\psi = \delta f\), the pairing with a path only sees the path’s two ends. (If you know integrals, you know this pairing: \(\psi\) is what
		you integrate and \(c\) is where you integrate it.)
	</p>
</Intuition>

<Question>
	<p>
		In Figure 4.1.1, put the Lake at 1700 m. Which trail numbers change? Now walk the loop Spring → Lake → Ridge → Spring in your head:
		why must the three climbs still add up to zero, whatever the Lake’s height?
	</p>
	<p>
		The four trails that touch the Lake change: Meadow → Lake becomes \(350\), Spring → Lake \(240\), Lake → Ridge \(80\) and Lake → Hut
		\(-90\). Around the loop you get \(240 + 80 - 320 = 0\). Whatever the Lake’s height is, you add it on arriving and take it away again on
		leaving.
	</p>
</Question>

<!-- ═══════════════════════════════════════════════════════════════════════ -->
<h2 id="the-gradient-puzzle">The gradient puzzle</h2>

<p>
	Now run the story backwards. A hiker has kept a notebook: for every trail she walked, she wrote down how much it climbed. She never
	wrote down a single elevation. Can we reconstruct the elevations from her notebook? This is the question of the Prelude. If she was
	careful and the mountain was real, we surely can. But all we hold is a notebook, and you can write any numbers you like in a notebook.
</p>
<p>
	In symbols: we are handed a number \(\psi(e)\) on every edge \(e\) (the letter \(\psi\) is <em>psi</em>), and we ask whether there is
	a potential \(f\) with \(\delta f = \psi\). If there is, we call \(\psi\) a <dfn>gradient</dfn>. Sometimes the answer is yes and
	sometimes no, and the difference between the two is the first glimpse of cohomology. Try it yourself before reading on.
</p>

<Figure num="4.1.2" title="Find the potential" hint="Tap a vertex, set its height · or integrate from it">
	<FindPotential />
	{#snippet caption()}
		The gold numbers on the edges are given; your job is to put heights on the vertices so that every edge equals head minus tail.
		An edge turns green when it is satisfied and rose when it is not. “Integrate” does it systematically: start at one vertex, walk a
		spanning tree (teal), then test every leftover edge. When the test fails, the leftover edge closes a loop whose numbers do
		not add up to \(0\), and that whole loop turns rose.
	{/snippet}
</Figure>

<h3>On a tree, it always works</h3>
<p>
	If the graph is a tree (connected, with no loops at all), the puzzle always has a solution, and here is a recipe. Pick any vertex
	\(r\), the <em>root</em>, and give it height \(0\). Every other vertex \(v\) is joined to \(r\) by a single path, because a tree has
	no loops to provide a second route. Walk that path and add up the numbers on its edges, with a minus sign for edges walked against
	their arrows. Call the result \(f(v)\).
</p>
<p>
	Is every edge satisfied? Take an edge \(e\) from \(u\) to \(v\), and say \(u\) is the end nearer the root. Then the path to \(v\) is the
	path to \(u\) followed by \(e\), so \(f(v) = f(u) + \psi(e)\). If instead \(v\) is nearer, the path to \(u\) is the path to \(v\) followed
	by \(e\) backwards, so \(f(u) = f(v) - \psi(e)\), which is the same equation. (This recipe, like much of this chapter, follows the
	four pages called “The Idea of Cohomology” in Allen Hatcher’s textbook <Cite k="hatcher2002" loc="pp. 186–189" />.)
</p>

<h3>On a loop, the numbers must add up to zero</h3>
<p>
	The square puzzle “A loop that does not” in Figure 4.1.2 has \(+1\) on each of its four edges, all pointing the same way around. Say
	the bottom-left vertex has height \(h\). Following the arrows, the next vertex must be at \(h + 1\), the next at \(h + 2\), the next at
	\(h + 3\). The last edge leads back to the start, which would then have to be at \(h + 4\). But it is at \(h\). Since
	\(h \neq h + 4\), there is no solution, whatever \(h\) you choose.
</p>
<p>
	The culprit is the loop. We showed in the last section that any gradient sums to \(0\) around every loop; here the sum is
	\(1 + 1 + 1 + 1 = 4\). So a non-zero loop sum is a <em>certificate of impossibility</em>, like the two parity checks that settled Lights
	Out in <Ref to="foundations/linear-algebra" />: one number, and nobody needs to go on looking for heights. The surprise is that the converse
	holds too. If every loop sums to zero, a potential exists.
</p>

<Theorem id="gradient-test" label="Theorem (the gradient test)">
	<p>
		A labelling \(\psi\) of the edges of a graph is a gradient (that is, \(\psi = \delta f\) for some potential \(f\)) if and only
		if the sum of \(\psi\) around every closed loop is \(0\).
	</p>
</Theorem>
<Proof>
	<p>
		<em>Only if.</em> If \(\psi = \delta f\), the sum around a closed loop telescopes to \(f(v_0) - f(v_0) = 0\).
	</p>
	<p>
		<em>If.</em> Suppose every loop sum is \(0\). In each connected piece of the graph choose a root \(r\), and let
		\(f(v)\) be the sum of \(\psi\) along some path from \(r\) to \(v\). The answer does not depend on the path: if \(P\) and \(Q\) are
		two paths from \(r\) to \(v\), then “go along \(P\), come back along \(Q\) reversed” is a closed loop, its sum is
		\(\text{sum}(P) - \text{sum}(Q)\), and that is \(0\) by assumption. (A path here may visit a vertex twice.) Now take an edge \(e\)
		from \(u\) to \(v\). A path to \(u\) followed by \(e\) is a path to \(v\), so \(f(v) = f(u) + \psi(e)\), which says
		\((\delta f)(e) = \psi(e)\).
	</p>
</Proof>
<p>
	So the question of the Prelude is answered: a list of climbs comes from a mountain if and only if no round trip gains any height. If
	you remember the <Ref to="foundations/linear-algebra" hash="duality">duality theorem of Part I</Ref>, you have just watched it at work.
	It said that whenever a target is out of reach, there is a measurement that proves it. Here the target is a labelling \(\psi\), the
	labellings within reach are the gradients, and the measurement that proves \(\psi\) out of reach is a loop.
</p>

<h3>How many loops must we check?</h3>
<p>
	A graph can have a great many loops, but we do not have to test them all. Recall from <Ref to="homology/cycles-and-boundaries" /> how
	a <Term t="spanning-tree">spanning tree</Term> organises the loops of a graph: the edges outside the tree are the troublemakers, and
	each of them closes one <em>fundamental loop</em> with the tree. (It is the fundamental cycle of that chapter, now walked in a
	definite direction.)
</p>
<p>
	It is enough to check these, and “Integrate” in Figure 4.1.2 shows why. It builds heights along a spanning tree,
	so the tree edges are satisfied automatically. Then it tests each leftover edge. The mismatch there,
	\(\psi(e) - (f(\text{head}) - f(\text{tail}))\), is the sum of \(\psi\) around that edge’s fundamental loop: along \(e\) from tail to
	head, then back through the tree. If all these sums are \(0\), every edge of the graph is satisfied, and \(\psi\) is a gradient.
</p>
<p>
	For a graph with \(V\) vertices, \(E\) edges and \(c\) connected pieces, a spanning forest (a spanning tree in each piece) has
	\(V - c\) edges. So the number of leftover edges, which is the number of independent checks, is
</p>
\[ E - V + c. \]
<p>
	You have seen this number before. It is the first <Term t="betti-number">Betti number</Term> \(b_1\) of the graph, the number of
	independent holes, and it is Kirchhoff’s count from <Ref to="homology/cycles-and-boundaries" />. Now you can also see what an
	electrician wanted with it: one voltage equation for each independent loop, and not one equation too many. The trail map of
	Figure 4.1.1 has \(9 - 7 + 1 = 3\) independent loops, which is why “Next loop” cycles through three of them.
</p>

<KeyIdea>
	<p>
		Edge labellings can be added to each other and multiplied by numbers, so they form a vector space. Its dimension is \(E\), one free number
		per edge. The gradients form a smaller space inside it, of dimension \(V - c\): one height per vertex, but in each connected piece one of
		them is wasted, because raising the whole piece changes no climb. What is left over is the room for obstructions, and it has dimension
		\(E - V + c = b_1\): <strong>one independent obstruction for each independent hole.</strong> The holes that homology counts are the very
		places where the gradient puzzle can fail.
	</p>
</KeyIdea>

<Example title="Two junctions, three trails">
	<p>
		Two junctions \(u\) and \(w\) are joined by three different trails (put a midpoint on each trail if you want a simplicial complex: then
		\(V = 5\), \(E = 6\)). There are \(6 - 5 + 1 = 2\) independent loops: trail 1 out and trail 2 back, and trail 1 out and trail 3 back.
		A labelling is a gradient if and only if the total climb is the same along each of the three trails. Those are two conditions, and two
		numbers that measure the failure. (Trail 2 against trail 3 is then automatic: it is the difference of the other two loops.)
	</p>
</Example>

<!-- ═══════════════════════════════════════════════════════════════════════ -->
<h2 id="what-never-changes">What never changes: \(H^0\)</h2>

<p>
	When the puzzle has a solution, how many solutions are there? Suppose two hikers reconstruct the heights from the same notebook and get
	two answers, \(f\) and \(g\), so that \(\delta f = \psi\) and \(\delta g = \psi\). Subtract, and you find \(\delta (f - g) = 0\). So the
	question is really this: which potentials \(h\) have \(\delta h = 0\), no climb on any edge at all?
</p>
<p>
	The equation \(\delta h = 0\) says that \(h(v) - h(u) = 0\) across every edge, so neighbours have equal heights. Walk along the edges and
	the height never changes: \(h\) is constant on each connected piece of the graph. But different pieces are free to sit at different heights.
	Nothing connects them, so nothing forces them to agree. Such a function is called <dfn>locally constant</dfn>.
</p>

<Figure num="4.1.3" title="Islands" hint="Drag a post, or the land itself · level each island">
	<Islands />
	{#snippet caption()}
		A graph in three pieces. An edge glows rose whenever its two ends have different heights, and then the land tilts. When every island is
		level, \(\delta f = 0\) everywhere, and still each of the three can sit at a height of its own. The functions with
		\(\delta f = 0\) form a space of dimension \(3\), the number of islands.
	{/snippet}
</Figure>

<p>
	The locally constant functions form a vector space too, with one dimension for each connected piece: choose one height per island. It is
	the first of the cohomology groups, and it gets the name
</p>
\[ H^0(K) \;=\; \{\text{potentials } h \text{ with } \delta h = 0\} \;=\; \{\text{locally constant functions on } K\}, \]
<p>and its dimension is the number of connected pieces:</p>
\[ \dim H^0(K) \;=\; c \;=\; b_0. \]
<p>
	So here is the answer. If \(f\) is one solution of the gradient puzzle, the others are the functions \(f + h\) with \(h\) locally
	constant: you may raise or lower each island as a whole, and nothing else. The notebook of climbs never says how high the sea is. (If you
	have met antiderivatives in calculus, this is the “\(+\,C\)” that everybody forgets to write, one constant per island.)
</p>

<Remark>
	{#snippet head()}\(H^0\) versus \(H_0\){/snippet}
	<p>
		In <Ref to="homology/homology-groups" /> you met \(H_0\), whose elements are formal sums of points, one free generator per
		component. Here \(H^0\) consists of <em>functions</em> on the components. For a finite graph both give the same number \(c\); they are dual
		to each other, the way places and measurements are. (For infinitely many components they genuinely differ, but we will never need
		that.) Remember the agreement about indices from the Prelude: a lower index pushes forward, an upper index pulls back, and when you see
		a number upstairs you should expect the arrows to turn round.
	</p>
</Remark>

<!-- ═══════════════════════════════════════════════════════════════════════ -->
<h2 id="local-and-global">Local tests, global obstructions</h2>

<p>
	So far our shapes have been graphs, and to test a labelling we had to walk whole loops. A shape with filled triangles offers a cheaper
	test, and with it come two words that will stay with us to the end of the book. A test is <em>local</em> if it looks at one small piece of
	the shape at a time, here one triangle. A question is <em>global</em> if it is about the shape as a whole, such as one full lap around a
	hole. Can local tests settle a global question?
</p>
<p>
	Picture the trail map again. Where three trails enclose a clearing that you can walk straight across, we fill the triangle in: it is now a
	2-dimensional simplex of our complex. What does a filled triangle say about measurements on the edges? If the edge numbers come from
	heights, then walking once around the triangle must return you to your starting height. For a triangle with vertices \(a, b, c\) and edges
	pointing \(a \to b\), \(b \to c\) and \(a \to c\), walking \(a \to b \to c \to a\) uses the last edge against its arrow, so the test reads
</p>
\[ \psi(ab) + \psi(bc) - \psi(ac) \;=\; 0. \]
<p>
	The left-hand side is called the <dfn>circulation</dfn> of \(\psi\) around the triangle, or, with a word borrowed from vector calculus,
	its <dfn>curl</dfn>. For a gradient \(\psi = \delta f\) the curl of every filled triangle is \((f(b)-f(a)) + (f(c)-f(b)) - (f(c)-f(a)) = 0\):
	every term cancels. In short, <em>the curl of a gradient is zero</em>.
</p>

<Figure num="4.1.4" title="The local test" hint="Tap a vertex or an edge · use ±1">
	<CurlTriangle />
	{#snippet caption()}
		One filled triangle. When the edge numbers are differences of heights, the circulation in the middle is always \(0\), however you
		change the heights. When you choose the edge numbers yourself, the circulation can be anything, and if it is not zero it proves on the
		spot that no heights can produce these numbers.
	{/snippet}
</Figure>

<p>
	The curl test looks at only three edges at a time. That makes it cheap, and every gradient passes it. The question is whether passing is
	enough: if a labelling passes the curl test on every filled triangle, must it be a gradient?
</p>

<h3>When there are no holes, local is enough</h3>
<p>
	Suppose the complex is a disk, cut into triangles, all of them filled. Take a loop in it that does not cross itself. (That is enough: a loop
	that comes back to a vertex can be cut there into shorter loops, or into an edge walked there and straight back, whose sum is \(0\); and the
	sums of the pieces add up to the sum of the loop.) As we saw in <Ref to="homology/cycles-and-boundaries" />, a loop in a disk is a
	<Term t="boundary">boundary</Term>: it is the edge of the region made of the triangles it encloses.
</p>
<p>
	Now add up the curls of all those triangles, each walked round the same way, say anticlockwise. Every edge inside the region is shared by
	two of them and is walked once in each direction, so it cancels. Only the edges on the loop survive. So the loop sum equals the sum of the
	curls inside it.
</p>

<Figure num="4.1.5" title="Neighbours cancel" hint="Tap triangles to add them to the region or take them out">
	<StokesPatch />
	{#snippet caption()}
		Ten triangles with a number on every edge. Each triangle shows its own circulation, walked anticlockwise. Put some of them together
		and an edge between two of them is walked once each way: it cancels and fades. What is left is one walk around the rim of the region
		(teal), so the sum around the rim is the sum of the circulations inside. In “All local tests pass” every circulation is \(0\), and
		then so is the sum around every region you can make.
	{/snippet}
</Figure>

<p>
	In Figure 4.1.5 you can build a region triangle by triangle and compare the two sums. If every curl is \(0\), every loop sum is
	\(0\), and by the gradient test \(\psi\) is a gradient. In a region without holes, passing every local test is the same as being a
	gradient.
</p>

<h3>When there is a hole, it is not</h3>
<p>
	Now make a hole. The complex in the next figure is a ring, or <em>annulus</em>, cut into triangles. It has an inner triangle
	\(a_0 a_1 a_2\), which is the hole, an outer triangle \(b_0 b_1 b_2\), and six filled triangles between them. The labelling \(\psi\) has a
	\(1\) on the three edges \(a_0 \to a_1\), \(a_0 \to b_1\) and \(b_0 \to b_1\), and \(0\) everywhere else.
</p>
<p>
	There is a good way to draw such a labelling: the way a map draws its contour lines. Put a mark on each of the three edges that carry a
	\(1\). Two of the triangles have two marked edges each. Join the marks through these triangles, and the three marks become one line that starts
	at the hole and ends at the outer rim. We call such a line a <em>fence</em>, and we give it little ticks on its upper side. Whoever crosses
	it towards the ticks goes one step up; whoever crosses it the other way goes one step down. The contour lines of Figure 4.1.1 were fences
	too, each of them a step of \(50\) metres.
</p>
<p>
	Any labelling by whole numbers can be drawn like this: put as many marks on an edge as its number says, with the ticks turned round
	if the number is negative. Then walk round a triangle and look
	at the marks on its rim. Some take you up and some take you down. The triangle passes its test if and only if there are as many of the one kind as
	of the other, and then the marks can be joined in pairs, an up with a down. If the test fails, some fence has to stop in mid-air.
</p>

<Figure num="4.1.6" title="Six green ticks and no mountain" hint="Tap an edge, then −1 or +1 · or raise a vertex · try “Smooth it out”">
	<AnnulusCochain />
	{#snippet caption()}
		Every one of the six triangle tests passes (the green ticks), yet the loop around the hole sums to \(1\): one lap crosses the fence
		once, always uphill. So these numbers are not differences of heights. Raise or lower any vertex, that is, add a gradient: the
		edge numbers change and the fence moves, but no triangle test and no loop sum changes. “Smooth it out” spreads the obstruction as
		evenly as possible: \(\tfrac13\) on every edge of the two triangles, \(\pm\tfrac16\) on the edges between them, and still
		\(1\) once around.
	{/snippet}
</Figure>

<p>
	Check the triangle \(a_0 a_1 b_1\) by hand. Its edges carry \(\psi(a_0 a_1) = 1\), \(\psi(a_1 b_1) = 0\) and
	\(\psi(a_0 b_1) = 1\), and walking around it gives \(1 + 0 - 1 = 0\). The triangle \(a_0 b_0 b_1\) gives \(0 + 1 - 1 = 0\), and the
	other four triangles see only zeros. Every local test passes. But walk around the hole along the inner triangle:
	\(\psi(a_0 a_1) + \psi(a_1 a_2) + \psi(a_2 a_0) = 1 + 0 + 0 = 1 \neq 0\). So \(\psi\) is not a gradient. The loop around the hole is a
	<Term t="cycle">cycle</Term> that is not a boundary, the very definition of a hole in <Ref to="homology/cycles-and-boundaries" />, and
	that is why no collection of triangle tests can reach it.
</p>
<p>
	Allen Hatcher has two names for what you have just seen <Cite k="hatcher2002" loc="p. 188" />. Here is how to read his letters. His
	\(\varphi\) is our potential \(f\), his \(X\) is our complex \(K\), and his \(G\) is the kind of numbers we allow on the edges, for us the
	real numbers. The symbol \(\delta\psi\) stands for the curl of \(\psi\), for a reason that will appear shortly. And \(H^1(X; G)\) is the
	group we are on our way to; for now, read “this class” as “what is left of \(\psi\)”.
</p>
<blockquote>
	We can think of \(\delta\psi\) as a local obstruction to solving \(\psi = \delta\varphi\) since it depends only on the values of \(\psi\)
	within individual 2 simplices of \(X\). … This class in \(H^1(X; G)\) is thus the global obstruction to solving \(\psi = \delta\varphi\).
</blockquote>
<p>
	What is left of \(\psi\), and after what? After we stop caring about <em>bumps</em>. Raise a single vertex by \(1\) and leave the others
	alone: that is a bump, a function \(g\) that is \(1\) at one vertex and \(0\) elsewhere. Adding its gradient \(\delta g\) to \(\psi\) changes
	some of the edge numbers, but it cannot change any loop sum, because the loop sum of a gradient is \(0\). For the annulus, the only thing
	that survives all bumps is a single number, the loop sum around the hole.
</p>

<Definition id="def-closed-exact" title="Closed and exact">
	<p>
		An edge labelling \(\psi\) on a simplicial complex is <dfn>closed</dfn> if its curl is \(0\) on every filled triangle: it passes every
		local test. It is <dfn>exact</dfn> if it is a gradient, \(\psi = \delta f\). Every exact labelling is closed. The annulus shows that a
		closed labelling need not be exact, and the difference between “closed” and “exact” is what cohomology measures.
	</p>
</Definition>

<Warning>
	<p>
		The word “closed” has too many jobs. A <em>closed</em> labelling, one that passes every triangle test, has nothing to do with a
		<em>closed</em> loop, which ends where it starts, nor with the closed sets and closed surfaces of Part II. The context always tells you
		which one is meant.
	</p>
</Warning>

<Intuition title="The same story in calculus">
	<p>
		If you have met vector fields in a calculus course, you have met this story too. (If not, skip this box; <Ref to="cohomology/de-rham" />
		will tell it from the beginning.) A vector field in the plane is a little arrow at every point. It is a <em>gradient</em> if it is the
		slope field of some height function, and it is <em>curl-free</em> if it has no swirl anywhere, not even at the smallest scale. Every
		gradient is curl-free. In a region without holes the converse holds. In the plane with one point removed it fails: the classic example swirls around
		the missing point, has curl \(0\) everywhere, and yet its integral once around the puncture is \(2\pi\). Our annulus is the triangulated,
		whole-number version of that whirlpool.
	</p>
</Intuition>

<Question>
	<p>
		In Figure 4.1.6, switch to “Raise a vertex”, choose \(a_1\) and press −1 once: the fence jumps over \(a_1\) to its other side. Can you
		bring it all the way round the hole, back to where it started? Can you make it disappear altogether?
	</p>
	<p>
		All the way round, yes: lower \(a_1\) and \(b_1\), then \(a_2\) and \(b_2\), then \(a_0\) and \(b_0\), and the fence has done a full lap.
		Make it disappear, never. Bumps do not change the loop sum, so there is always a \(1\) to be paid somewhere on the way round.
	</p>
</Question>

<!-- ═══════════════════════════════════════════════════════════════════════ -->
<h2 id="impossible-figures">Impossible staircases and other paradoxes</h2>

<p>
	We have found a pattern: data that is consistent wherever you look closely, and impossible as a whole. Once you know its shape, you begin
	to see it in unexpected places. Here are four of them, one from art, one from geometry, one from engineering and one from finance.
</p>

<h3>The staircase that climbs forever</h3>
<p>
	The <em>Penrose staircase</em> is a flight of stairs that goes around the four sides of a courtyard, climbing at every step, and
	arrives back where it started. Look at any short stretch and it is an ordinary staircase; look at the whole and it is impossible. The
	geneticist Lionel Penrose and his son, the mathematician Roger Penrose, published it in 1958 in a short note on “impossible objects”
	<Cite k="penrose1958" />, and two years later M. C. Escher put it on the roof of <em>Ascending and Descending</em>, the lithograph this
	chapter opened with.
</p>
<p>
	In our language the staircase is an edge labelling. Make a graph with one vertex per step and one edge from each step to the next; the
	edges form a single loop. “Each step goes up by one” labels every edge \(+1\). If the staircase could exist, there would be a height
	function on the steps with these differences. But the loop sum is the number of steps, not \(0\), so by the gradient test no height
	function exists. The staircase is the puzzle “A loop that does not” from Figure 4.1.2, drawn by an artist.
</p>

<Figure num="4.1.7" title="Possible after all, from one direction" hint="Drag to turn · use the button to find the trick">
	<ImpossibleObjects />
	{#snippet caption()}
		These are real three-dimensional objects, seen through a camera without perspective. From one special direction the top of the
		staircase hides exactly in front of its bottom, so the walker seems to climb for ever. Turn the object and the trick is revealed: the
		real staircase is a spiral with a cliff. The colours follow the true heights, so they must jump somewhere. That is where the cliff is,
		and the closing step carries \(-19\), not \(+1\). The tribar is built the same way: one of its beams is cut, and the two cut ends lie
		on one line of sight.
	{/snippet}
</Figure>

<p>
	The real object in Figure 4.1.7 does have a height function. If it has \(N\) steps (twenty in the figure), step number \(i\) sits at height
	\(i\). Its differences are \(+1\) on every edge except the one that closes the loop, where it drops by \(N - 1\): that is the cliff, hidden
	behind the camera angle. Compare this with the impossible labelling \(\psi\) that is \(+1\) everywhere. The two differ only on the cliff edge,
	and there they differ by \(N\), the loop sum. You may put the cliff wherever you like (raise a few steps by \(N\), changing \(f\)), but you
	cannot get rid of it, because the loop sum \(N\) does not change. The cliff is the obstruction, made of stone. Or of plywood: between 1955 and
	1959 the Penroses built small models of this very kind, meant to be photographed from the one angle at which they look impossible, and
	London’s Science Museum keeps them <Cite k="penrose-models" />.
</p>

<h3>The tribar</h3>
<p>
	The <em>Penrose triangle</em>, or tribar, is three square beams joined at right angles into a triangle. Each corner is a perfectly good
	right-angled joint; the three together are impossible. (The Swedish artist Oscar Reutersvärd had drawn an impossible triangle made of
	cubes as early as 1934; Lionel and Roger Penrose published theirs in 1958.) Decades later Roger Penrose wrote a short paper,
	<em>On the cohomology of impossible figures</em>, that explains the tribar in the terms of this chapter <Cite k="penrose1992" />.
</p>
<p>
	Cut the drawing into three overlapping pieces, one around each corner. Each of them can be built. But a drawing does not say how far away a
	thing is: the same picture could show an object twice as big and twice as far. So each piece is known only up to its scale. Where two pieces
	overlap they show the same stretch of beam, and to make them agree there you have to enlarge one of them by some positive factor. The whole
	figure can be built if and only if we can choose one scale for each piece so that every factor is the ratio of two scales. That is “head
	minus tail” with division in place of subtraction, and the test changes in the same way: the product of the three factors around the triangle
	must be \(1\). For the tribar it is not. It is our gradient test again, except that the numbers on the edges are <em>multiplied</em> around the
	loop. We will meet Penrose’s argument properly in <Ref to="cohomology/sheaves" />.
</p>

<History title="The paradox and the theory" people="escher,lionel-penrose">
	<p>
		M. C. Escher and Lionel Penrose were born six days apart, in June 1898. Escher was a Dutch printmaker who had been a poor pupil and had
		failed his final school examinations. Penrose was an English geneticist, a Quaker who had served with the Friends’ Ambulance Unit in
		France in the First World War. The influence between the two families ran both ways. Roger Penrose drew his triangle in 1954, after seeing
		Escher’s work; father and son sent Escher a copy of their 1958 paper, and he turned the staircase into <em>Ascending and
		Descending</em> (1960) and the tribar into the endless aqueduct of <em>Waterfall</em> (1961) <Cite k="penrose-models" />. It took more
		than thirty years for Roger Penrose to say in print that the impossibility was a cohomology class. Today topologists build whole
		galleries of such figures: Robert Ghrist and Zoe Cooperband put staircases on cylinders, Möbius bands and Klein bottles
		<Cite k="ghrist-cooperband2025" />. The words at the head of
		this chapter come from their paper.
	</p>
</History>

<h3>A ring of gears</h3>
<p>
	Arrange \(n\) identical gears in a ring, each meshing with its two neighbours. When two gears mesh, they turn in opposite directions. So the
	spins must alternate around the ring: clockwise, anticlockwise, clockwise, and so on. If \(n\) is even, that works out and the ring turns freely.
	If \(n\) is odd, the last gear is told by one neighbour to turn one way and by the other neighbour to turn the other way. It does neither, and
	the whole ring is stuck. This example comes from a paper by Lewis Ghrist and Robert Ghrist, who explain the stuck
	ring as a class in \(H^1\) <Cite k="ghrist-ghrist2026" loc="§2.2" />.
</p>
<p>
	Let us do the same. Record the spin of each gear as an element of \(\Z/2 = \set{0, 1}\), the integers mod 2 (also written
	\(\mathbb F_2\)), with \(0\) for clockwise and \(1\) for anticlockwise. Each mesh says “the spins differ”, which in \(\Z/2\) reads
	\(s(v) - s(u) = 1\). So the meshes put the label \(1\) on every edge of the ring, and the gears can turn if and only if this labelling is a
	gradient, the gradient of some spins on the gears. Around the ring the labels add up to \(n\), and in \(\Z/2\) that is \(0\) when \(n\) is
	even and \(1\) when \(n\) is odd.
</p>

<Figure num="4.1.8" title="A ring of gears" hint="Change the number of gears · follow the spins">
	<GearRing />
	{#snippet caption()}
		Gold gears turn clockwise (\(0\)), teal ones anticlockwise (\(1\)). Every mesh carries the label \(1\) in \(\Z/2\): “turn the other
		way”. With an even number of gears the labels add up to \(0\) around the ring and the spins alternate consistently. With an odd number
		they add up to \(1\), the last gear has to turn the same way as the first, which it meshes with, and the ring locks. Any two
		neighbours on their own would turn happily.
	{/snippet}
</Figure>

<p>
	Did you notice that the numbers have changed? Nothing in the gradient test used the fact that they were real numbers; all we needed was to add
	and subtract. So measurements may take values in any <Term t="abelian-group">abelian group</Term>: heights in \(\R\), counts in \(\Z\), spins
	in \(\Z/2\), scale factors in the positive real numbers under multiplication. The choice is called the <em>coefficients</em>, and changing
	it changes what the obstruction can see. Put a \(1\) on every edge of a loop of length \(n\). Over \(\Z\) that is a staircase, and it is impossible
	for every \(n\). Over \(\Z/2\) it is a ring of gears, and it is impossible only when \(n\) is odd.
</p>

<h3>Free money</h3>
<p>
	Our last example is about currencies. Suppose dollars, euros, pounds and yen trade only around a square: dollars for euros, euros for
	pounds, pounds for yen, yen for dollars. Each edge carries an exchange rate \(r\), meaning one unit of the first currency buys \(r\) units
	of the second. Start with $1,000 and go once around. If you come back with more than $1,000, you have found an <dfn>arbitrage</dfn>: free
	money, from nothing but the rates.
</p>
<p>
	Exchange rates multiply around a loop, and our test adds. The bridge between the two is the <dfn>logarithm</dfn>. It turns every positive
	number \(x\) into a real number \(\ln x\), in such a way that multiplying becomes adding: \(\ln(xy) = \ln x + \ln y\). For example,
	\(\ln 2 \approx 0.69\) and \(\ln 3 \approx 1.10\), and \(\ln 6 \approx 1.79\) is their sum. The logarithm of \(1\) is \(0\), because multiplying
	by \(1\) changes nothing and neither does adding \(0\), and \(1\) is the only number whose logarithm is \(0\). Dividing becomes subtracting: \(x = \frac xy\cdot y\), so \(\ln x = \ln\frac xy + \ln y\), and that says \(\ln\frac xy = \ln x - \ln y\). Bigger numbers have positive
	logarithms, smaller ones negative. That is all we need to know about it. So “the rates around the loop multiply to \(1\)” says the same as
	“their logarithms add up to \(0\)”.
</p>

<Figure num="4.1.9" title="An arbitrage loop" hint="Slide the pound–yen rate · send the money round · open a euro–yen market">
	<Arbitrage />
	{#snippet caption()}
		Each corner shows what the $1,000 has become on its way round. The rates multiply around the loop; switch on the logarithms and they add. At
		£1 = ¥200 the loop is fair and the logarithms add up to \(0\). At any higher rate you gain by going around this way, at any lower one by
		going around the other way. Open a direct euro–yen market and the square gets two filled triangles: now the arbitrage
		shows up inside a single triangle, where any trader checking three currencies at a time would spot it.
	{/snippet}
</Figure>

<p>
	What would a <em>fair</em> market be? One in which every currency has a value \(w\), measured in some common unit, and every rate is the ratio
	of two values: \(r(u \to v) = w(u)/w(v)\). In Figure 4.1.9, with the pound at \(200\) yen, it works: counted in yen, a yen is worth \(1\), a
	pound \(200\), a euro \(170\) and a dollar \(153\), and every rate in the square is a ratio of two of these.
</p>
<p>
	Now label each edge with \(\psi(e) = \ln r(e)\). Dividing becomes subtracting, so in a fair market \(\psi(u \to v) = \ln w(u) - \ln w(v)\).
	That is tail minus head, the wrong way round for us. Never mind: take the potential \(f = -\ln w\), and it is head minus tail again. So
	<em>fair market = gradient</em>, and the gradient test says that a market is fair if and only if no loop of trades makes money. (A loop that
	loses money makes money when you go round it backwards, because every rate is then replaced by its reciprocal.) In Figure 4.1.9 the
	logarithms add up to \(\ln(r/200)\), which is zero only at the fair rate \(r = 200\).
</p>
<p>
	A trader who checks every three-currency triangle is running the local curl test. If all six pairs of currencies trade, every triangle is
	filled, every loop of trades is a boundary, and the local test is enough: no triangular arbitrage means no arbitrage at all. (The last
	exercise of this chapter, “No hidden arbitrage in a complete market”, asks you to prove it.) But in our square
	market there are no triangles to check, so a perfectly real arbitrage hides from every local inspection. Arbitrage can only hide in the
	holes.
</p>

<KeyIdea title="The universal pattern">
	<p>
		Staircases, tribars, gears and markets all share one shape. There is <strong>local data</strong> (a step height, a scale factor, a
		spin flip, an exchange rate) on the pieces of a space. There are <strong>local consistency checks</strong>, which the data passes. And
		there is a <strong>global obstruction</strong>: a quantity that adds up around a loop, cannot be detected by any local check, and
		prevents the local data from coming from a single global potential. That obstruction is a cohomology class.
	</p>
</KeyIdea>

<!-- ═══════════════════════════════════════════════════════════════════════ -->
<h2 id="the-coboundary">The coboundary operator</h2>

<p>
	Two operations of this chapter, “differences of heights” and “circulation around a triangle”, are about to turn out to be one. And that
	one operation is the mirror image of an old friend, the boundary operator of Part III. To see it, we first give our objects their proper
	names.
</p>

<Definition id="def-cochains" title="Cochains">
	<p>
		Let \(K\) be a simplicial complex, with its simplices oriented as in <Ref to="homology/chains" /> (vertices listed in increasing
		order). A <dfn>\(k\)-cochain</dfn> on \(K\) is a function that assigns a number to every \(k\)-simplex. We write \(C^k(K)\) for the set of
		all \(k\)-cochains. So a \(0\)-cochain is a potential (numbers on vertices), a \(1\)-cochain is an edge labelling, and a \(2\)-cochain is
		a number on every triangle. A cochain is extended to chains by adding up: if \(c = \sum_i c_i \sigma_i\), then
		\(\varphi(c) = \sum_i c_i\, \varphi(\sigma_i)\). We also write this as \(\ip{\varphi}{c}\) and call it the <dfn>pairing</dfn> of the
		cochain \(\varphi\) (the Greek letter <em>phi</em>) with the chain \(c\).
	</p>
</Definition>

<p>
	If you want to carry one sentence away, carry this one: <em>a chain is a place, a cochain is a measurement.</em> Now look again at our two
	operations, side by side with the boundary formulas of <Ref to="homology/chains" />:
</p>
\[ \partial[u, v] = v - u, \qquad (\delta f)([u, v]) = f(v) - f(u) = f(\partial[u,v]), \]
\[ \partial[a, b, c] = [b, c] - [a, c] + [a, b], \qquad (\delta \psi)([a, b, c]) = \psi([b,c]) - \psi([a,c]) + \psi([a,b]) = \psi(\partial[a,b,c]). \]
<p>
	In both lines the new cochain is computed by <em>evaluating the old cochain on the boundary</em>. That is the definition in every degree.
</p>

<Definition id="def-coboundary" title="The coboundary operator">
	<p>
		The <dfn>coboundary</dfn> of a \(k\)-cochain \(\varphi\) is the \((k+1)\)-cochain \(\delta\varphi\) defined on each \((k+1)\)-simplex
		\(\sigma\) by
	</p>
	\[ (\delta\varphi)(\sigma) \;=\; \varphi(\partial\sigma). \]
	<p>
		Read: “delta phi of sigma equals phi of the boundary of sigma.” In degree \(0\), \(\delta\) is the discrete gradient; in degree \(1\) it
		is the discrete curl. (Some books put an extra sign \((-1)^{k+1}\) in front; we never do. The groups we will compute come out the same
		either way.)
	</p>
</Definition>

<Notation>
	<p>
		When we need to say which degree \(\delta\) starts from, we write \(\delta_k\colon C^k(K) \to C^{k+1}(K)\). Notice that \(\delta\)
		<em>raises</em> the degree by one, while \(\partial_k\colon C_k \to C_{k-1}\) lowers it. There is no contradiction: a \(k\)-cochain knows
		what to say about \(k\)-simplices, so when somebody hands \(\delta\varphi\) a \((k+1)\)-simplex, it takes the boundary and lets
		\(\varphi\) answer.
	</p>
</Notation>

<h3>The discrete Stokes theorem</h3>
<p>
	Since \((\delta\varphi)(\sigma) = \varphi(\partial\sigma)\) for each simplex, adding up over a chain gives the same identity for every chain
	\(c\):
</p>
\[ \ip{\delta\varphi}{c} \;=\; \ip{\varphi}{\partial c}. \]
<p>
	In words: <em>measuring the change of \(\varphi\) over a region is the same as measuring \(\varphi\) on the region’s edge.</em> In degree
	\(0\) this is telescoping: \(\ip{\delta f}{\text{path}} = f(\text{end}) - f(\text{start})\), because the boundary of a path is its end
	minus its start. In degree \(1\) it is what Figure 4.1.5 showed: the sum of the curls over a region equals the loop sum around
	its boundary. The smooth version, Stokes’ theorem, is waiting in <Ref to="cohomology/differential-forms" />, and there it takes real work.
	Here it costs nothing, because we <em>defined</em> the coboundary to make it true.
</p>

<h3>The coboundary of a coboundary is zero</h3>
<p>
	We saw that the curl of a gradient vanishes. Here is the one-line reason, valid in every degree:
</p>
\[ (\delta\delta\varphi)(\sigma) \;=\; (\delta\varphi)(\partial\sigma) \;=\; \varphi(\partial\partial\sigma) \;=\; \varphi(0) \;=\; 0, \]
<p>
	using the fundamental fact \(\partial\partial = 0\) from <Ref to="homology/chains" />. So \(\delta \circ \delta = 0\): “the curl of a
	gradient is zero” is the shadow, in the world of measurements, of “the boundary of a boundary is zero” in the world of places.
</p>

<h3>A matrix picture: \(\delta\) is a transpose</h3>
<p>
	Take the hollow triangle with vertices \(0, 1, 2\) and edges \([0,1], [0,2], [1,2]\). If you did the exercise “Gradients on a triangle” in
	<Ref to="foundations/linear-algebra" />, the next two matrices are old acquaintances. The boundary matrix \(\partial_1\) from
	<Ref to="homology/chains" /> has a row for each vertex and a column for each edge, and the column of an edge lists its boundary. The
	coboundary \(\delta_0\) has a row for each edge and a column for each vertex, and the row of an edge tells how \(\delta f\) on that edge
	depends on the heights:
</p>
\[
\partial_1 = \begin{pmatrix} -1 & -1 & 0 \\ 1 & 0 & -1 \\ 0 & 1 & 1 \end{pmatrix}, \qquad
\delta_0 = \begin{pmatrix} -1 & 1 & 0 \\ -1 & 0 & 1 \\ 0 & -1 & 1 \end{pmatrix} = \partial_1^{\mathsf T}.
\]
<p>
	The second matrix is the first one flipped across its diagonal: its <Term t="transpose">transpose</Term>. That is no accident of this
	example. The entry of \(\partial\) in row \(v\), column \(e\) is the coefficient of \(v\) in \(\partial e\). The entry of \(\delta\) in row \(e\),
	column \(v\) is what \(\delta f\) gives on \(e\) when \(f\) is \(1\) at \(v\) and \(0\) elsewhere. These are the same number. In every
	degree, \(\delta_k = \partial_{k+1}^{\mathsf T}\), and one transposed matrix is all that separates the theory of places from the theory of
	measurements, as Keenan Crane’s notes on discrete geometry point out <Cite k="crane-ddg" loc="p. 138" />.
</p>
<p>
	Look at the directions, too. The arrow of \(\partial\) runs from edges to vertices, and the arrow of \(\delta\) runs from vertices to edges.
	Here, at full strength, is the last of the four ideas promised in the Prelude: <em>reversed arrows</em>, measurements that travel backwards.
	You met it with preimages and with transposes. From now on it does the daily work, beginning in
	<Ref to="cohomology/cohomology-groups" />.
</p>

<Figure num="4.1.10" title="The mirror">
	<MirrorDiagram />
	{#snippet caption()}
		One triangle, seen six times. Above are chains (places, violet): two points, a path, the triangle. Below are cochains (measurements,
		gold): heights on the corners, climbs on the edges, a circulation on the triangle. The boundary maps \(\partial\) lower the dimension;
		the coboundary maps \(\delta\) raise it, and each \(\delta\) is the transpose of the \(\partial\) across from it. The path \(c\) climbs
		\(2 + 3\); its boundary, end minus start, gives \(6 - 1\). That is the formula
		\(\ip{\delta\varphi}{c} = \ip{\varphi}{\partial c}\).
	{/snippet}
</Figure>

<h3>The new vocabulary</h3>
<p>
	Everything we have discovered now gets a name, built by putting “co-” in front of a word from homology. (The prefix means “dual”; the
	names are due to Hassler Whitney in the late 1930s, as we will see in the next chapter <Cite k="whitney1938" />.)
</p>

<Definition id="def-cocycles" title="Cocycles and coboundaries">
	<p>
		A cochain \(\varphi\) is a <dfn>cocycle</dfn> (or <em>closed</em>) if \(\delta\varphi = 0\). It is a <dfn>coboundary</dfn> (or
		<em>exact</em>) if \(\varphi = \delta g\) for some cochain \(g\) one degree lower. Because \(\delta\delta = 0\), every coboundary is a
		cocycle.
	</p>
</Definition>

<p>
	You have met a cocycle before, and it carried a lamp. Whoever sat in the boat on <Ref to="prelude/circle" hash="once-round">the pond</Ref> gave every little piece of a path a number, how far the lamp turns there. This passes every local test: walk round a small
	triangle that does not contain the boat, and the lamp swings out and back again, so the three numbers add up to zero. But once round the boat they add up to one whole turn, so no heights can be behind them, and the lamp is not a coboundary.
</p>

<div class="table-wrap">
	<table>
		<thead>
			<tr><th>Homology: places</th><th>Cohomology: measurements</th><th>In this chapter</th></tr>
		</thead>
		<tbody>
			<tr><td>chain \(c \in C_k\)</td><td>cochain \(\varphi \in C^k\)</td><td>heights, edge labellings</td></tr>
			<tr><td>boundary operator \(\partial\) (lowers degree)</td><td>coboundary operator \(\delta\) (raises degree)</td><td>gradient, curl</td></tr>
			<tr><td>cycle: \(\partial c = 0\)</td><td>cocycle: \(\delta\varphi = 0\)</td><td>passes every local test</td></tr>
			<tr><td>boundary: \(c = \partial b\)</td><td>coboundary: \(\varphi = \delta g\)</td><td>comes from a potential</td></tr>
			<tr><td>\(\partial\partial = 0\)</td><td>\(\delta\delta = 0\)</td><td>curl of a gradient is zero</td></tr>
			<tr><td>\(H_k\) = cycles / boundaries</td><td>\(H^k\) = cocycles / coboundaries</td><td>the global obstructions</td></tr>
		</tbody>
	</table>
</div>

<p>
	The last row is a preview, and it brings two more of the Prelude’s ideas back on stage. The cocycles are the <em>kernel</em> of \(\delta\),
	everything that \(\delta\) sends to zero. The coboundaries are the <em>image</em> of the \(\delta\) one degree lower, everything it can
	reach. And the <em>cohomology group</em> \(H^k(K)\) is a <Term t="quotient-group">quotient</Term> in the sense of
	<Ref to="foundations/abelian-groups" />: cocycles, with two of them counted as the same when they differ by a coboundary. You have made this
	move already, when we agreed that adding a bump should not count as a change.
</p>
<p>
	For the annulus, the cocycles modulo coboundaries form a single copy of \(\R\) (or of \(\Z\), with whole-number labels), and the number
	that identifies a class is its loop sum around the hole. The general recipe is short enough for a bumper sticker, as Lek-Heng Lim remarks:
	take two matrices \(A\) and \(B\) with \(AB = 0\), and form the quotient \(\ker A / \im B\) <Cite k="lim2020" loc="§2.1" />. The precise
	definitions, and many computations, are the subject of <Ref to="cohomology/cohomology-groups" />.
</p>

<!-- ═══════════════════════════════════════════════════════════════════════ -->
<h2 id="hodge-decomposition">Gradient, curl and harmonic: the Hodge decomposition</h2>

<p>
	Real data is almost never a gradient. Take a small league: four teams, five matches. On every edge we write the margin of the
	match, the points of the team at the arrow’s head minus the points of the team at its tail. So the number is positive if the head won and
	negative if it lost. Team 2 beat team 1 by \(3\). Team 3 beat team 2 by \(3\), and team 1 by \(3\) as well. Team 4 beat team 3 by
	\(2\). And then team 4 lost to team 1 by \(2\).
</p>
<p>
	If every team had a “true strength”, the margins would be differences of strengths, a gradient. These are not: team 4 beats 3, 3 beats 1,
	and 1 beats 4, so the league goes round in a circle like the monks on the roof. What is the best ranking we can still get out of it, and what
	should we do with the rest? The answer is to take the numbers apart. When we do that, we like to call the labelling a <em>flow</em>, and
	to imagine the numbers as amounts of water running along the arrows.
</p>

<Figure num="4.1.11" title="Taking a flow apart" hint="Choose a flow · tap an edge in the first panel and use ±1">
	<HodgeDecomposer />
	{#snippet caption()}
		The upper triangle \(1, 2, 3\) is filled; the lower triangle \(1, 3, 4\) is a hole. Any flow (gold) is the sum of a gradient (teal:
		differences of the heights on the vertices), a curl part (violet: a pure swirl around the filled triangle) and a harmonic part (rose:
		a balanced circulation around the hole). The beads run with the arrow where the number is positive and against it where it is
		negative, faster for larger numbers. The energies add like Pythagoras: for the example, \(35 = 8 + 3 + 24\).
	{/snippet}
</Figure>

<p>
	The example in Figure 4.1.11 is our league: the flow \(X = (3, 3, 3, 2, -2)\) on the edges \(1\to2,\ 2\to3,\ 1\to3,\ 3\to4,\ 1\to4\).
	(Teams 1, 3 and 4 have all played each other, so we could fill that triangle too. We leave it open, to have a hole to look at.) The flow
	falls into three parts.
</p>
<ul>
	<li>
		The <strong>gradient part</strong> \(\delta f = (1, 1, 2, -1, 1)\) comes from the heights \(f = (0, 1, 2, 1)\) on vertices \(1, 2, 3, 4\).
		It is the gradient closest to \(X\), the one for which the sum of the squared errors is as small as possible. Read as a ranking, it
		says \(3 > 2 = 4 > 1\).
	</li>
	<li>
		The <strong>curl part</strong> \((1, 1, -1, 0, 0)\) is one unit of swirl around the filled triangle: \(+1\) along \(1 \to 2\) and
		\(2 \to 3\), and \(-1\) along \(1 \to 3\), so it goes once around \(1 \to 2 \to 3 \to 1\). It lives entirely on triangles that are
		filled, and it is what the local curl test detects.
	</li>
	<li>
		The <strong>harmonic part</strong> \((1, 1, 2, 3, -3)\) is what is left. It passes every local test (its curl on the filled triangle
		is \(1 + 1 - 2 = 0\)), and it is balanced: at every vertex, as much flows in as flows out. Yet its sum around the hole is
		\(2 + 3 + 3 = 8\). It is the global obstruction, standing on its own.
	</li>
</ul>
<p>
	Add the three lists and you get \(X\) back. Something else is worth checking, too. Call the sum of the squares of a flow its <em>energy</em>.
	Then \(X\) has energy \(3^2+3^2+3^2+2^2+2^2 = 35\), the parts have \(8\), \(3\) and \(24\), and \(8 + 3 + 24 = 35\). That is Pythagoras at work. On each edge \((a+b)^2 = a^2 + 2ab + b^2\), so the energies of two flows simply add when the products \(ab\), summed over all edges, give \(0\). Here they do: the gradient part times the curl part gives \(1 + 1 - 2 + 0 + 0 = 0\), and you can try the other two pairs. Lists of numbers with this property are called perpendicular, because for arrows in the plane it means <Ref to="prelude/distance" hash="perpendicular">a right angle</Ref>.
</p>
<p>
	How are the heights found? At every vertex, subtract what flows out from what flows in. The swirl and the harmonic part are balanced
	everywhere, so the gradient must take all the imbalance of \(X\) on itself: \(\delta f\) and \(X\) have the same “in minus out” at every vertex.
	That is one equation per vertex. As a matrix, “in minus out” is \(\delta^{\mathsf T}\): its row for the vertex \(v\) is the column of \(\delta\) for \(v\), with \(+1\) for every edge that arrives at \(v\) and \(-1\) for every edge that leaves. So the equations read
	\(\delta^{\mathsf T}\delta f = \delta^{\mathsf T}X\). In our example the right-hand side is \((-4, 0, 4, 0)\), and the heights above solve them.
	The matrix \(L = \delta^{\mathsf T}\delta\) is the <dfn>graph Laplacian</dfn>. It is easy to write down: on the diagonal stands the number of
	edges at each vertex, and in row \(u\), column \(v\) stands \(-1\) whenever an edge joins \(u\) and \(v\).
</p>
<p>
	None of this was special to our league. Put real numbers on the edges of any finite complex, and your labelling \(X\) splits into three pieces, in only one way (we prove it in <Ref to="big-picture/horizons" hash="hodge-discrete" />; for now, take the league as evidence):
</p>
\[ X \;=\; \underbrace{\delta f}_{\text{gradient}} \;+\; \underbrace{X_{\text{curl}}}_{\text{swirls around filled triangles}} \;+\; \underbrace{X_{\text{harm}}}_{\text{circulation around the holes}}, \]
<p>
	where the first is a gradient, the second is a sum of swirls, each of them one number carried once round a filled triangle, and the third is
	both closed and balanced: it passes every triangle test, and at every vertex as much flows in as flows out. The three are perpendicular to
	each other, which means that \(\sum_e a(e) b(e) = 0\) for any two of them. This is the discrete <dfn>Hodge decomposition</dfn>, named after
	W. V. D. Hodge, who developed its smooth version in the 1930s.
</p>
<p>
	People use this. A paper of 2011 made it into a method called HodgeRank, which ranks teams from match results, or films from the preferences
	of viewers <Cite k="jiang2011" />. The gradient part is the ranking, the curl part records quarrels among three neighbours, and the harmonic
	part records the quarrels that go all the way round a hole, the ones that no amount of local checking will find. In
	<Ref to="big-picture/horizons" /> we put it to work on another small league.
</p>

<KeyIdea title="The harmonic part is the obstruction">
	<p>
		If \(X\) is closed (it passes every local test), its curl part is zero. The reason is that a labelling times one swirl round a filled triangle, summed over the edges, is just the curl of the labelling on that triangle. So a closed labelling is perpendicular to every swirl, and has no swirl in it. Hence \(X = \delta f + X_{\text{harm}}\). The harmonic part is then
		the best portrait of the obstruction: among all the labellings \(X + \delta g\) that you can reach from \(X\) by adding gradients, it is
		the one with the least energy, spread out as evenly as possible. In the annulus of Figure 4.1.6 it is \(\tfrac13\) on every edge of the
		two triangles and \(\pm\tfrac16\) on the edges between them: the jump of \(1\), shared out around the ring. The harmonic labellings
		form a space whose dimension is the number of independent holes.
	</p>
</KeyIdea>

<Remark title="Where this continues">
	<p>
		Hodge himself worked with smooth shapes and differential forms, which we meet two chapters from now. On a closed manifold on which lengths
		can be measured, his theorem says what we have just seen here: every closed form differs from one harmonic form, and only one, by an exact
		form. <Ref to="big-picture/horizons" /> takes it up. The discrete version you have just used is pure linear algebra, two least-squares problems (find the heights, or the swirls, for which the sum of the squared errors is smallest) with the matrices \(\delta_0\) and \(\delta_1\), and you could program it in an afternoon.
	</p>
</Remark>

<p>
	That is a lot of cohomology for a chapter that has not yet defined it. We have met it on a mountain, on a staircase, in a ring of gears and on
	the money market. The next chapter builds it in general, and finds the places where it is not just homology in a mirror.
</p>

<!-- ═══════════════════════════════════════════════════════════════════════ -->
<h2 id="exercises">Exercises</h2>

<Exercise level={1} title="Climbs from heights">
	<p>
		A graph has vertices \(A, B, C, D\) with heights \(f(A) = 2\), \(f(B) = 5\), \(f(C) = 4\), \(f(D) = 9\), and edges
		\(A \to B\), \(B \to C\), \(C \to D\), \(A \to D\), \(B \to D\). Compute \(\delta f\) on every edge. Then check that the climbs add up to
		zero around the loop \(A \to B \to D \to A\). What is \((\delta f)(D \to B)\) if the arrow on the edge between \(B\) and \(D\) is reversed?
	</p>
	{#snippet hint()}
		<p>Head minus tail. A walk that uses an edge against its arrow subtracts the edge’s number.</p>
	{/snippet}
	{#snippet solution()}
		<p>
			\((\delta f)(A\to B) = 5 - 2 = 3\), \((\delta f)(B \to C) = 4 - 5 = -1\), \((\delta f)(C \to D) = 9 - 4 = 5\),
			\((\delta f)(A \to D) = 9 - 2 = 7\), \((\delta f)(B \to D) = 9 - 5 = 4\). Around \(A \to B \to D \to A\): \(3 + 4 - 7 = 0\), using the
			edge \(A \to D\) backwards. With the arrow reversed, \((\delta f)(D \to B) = f(B) - f(D) = -4\): the same trail, the opposite sign.
		</p>
	{/snippet}
</Exercise>

<Exercise level={1} title="Is it a gradient?">
	<p>
		The square with vertices \(P, Q, R, S\) has edges \(P \to Q\), \(Q \to R\), \(S \to R\), \(P \to S\) labelled \(4\), \(-1\), \(2\), \(1\).
		Is this labelling a gradient? If so, find the potential with \(f(P) = 0\). Then change the label on \(S \to R\) to \(3\) and answer again.
	</p>
	{#snippet hint()}
		<p>There is one loop. Walk \(P \to Q \to R \to S \to P\) and keep track of which edges you use backwards.</p>
	{/snippet}
	{#snippet solution()}
		<p>
			Around \(P \to Q \to R \to S \to P\): \(\psi(PQ) + \psi(QR) - \psi(SR) - \psi(PS) = 4 - 1 - 2 - 1 = 0\), so by the gradient test it
			is a gradient. Integrating from \(P\): \(f(P) = 0\), \(f(Q) = 4\), \(f(R) = 3\), \(f(S) = 1\), and as a check \(f(R) - f(S) = 2 = \psi(SR)\). With
			\(\psi(SR) = 3\) the loop sum becomes \(4 - 1 - 3 - 1 = -1 \neq 0\), so no potential exists: that loop sum is the certificate.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Counting gradients and obstructions">
	<p>
		A connected graph has \(V = 6\) vertices and \(E = 9\) edges. (a) What is the dimension of the space of all real edge labellings? (b) Of
		the space of gradients? (c) How many independent loop sums must vanish for a labelling to be a gradient? (d) The same questions if the
		graph instead falls into two pieces, still with \(V = 6\) and \(E = 9\).
	</p>
	{#snippet solution()}
		<p>
			(a) \(9\): one free number per edge. (b) \(V - c = 6 - 1 = 5\): six heights, but adding the same constant to all of them changes
			nothing. (c) \(E - V + c = 9 - 6 + 1 = 4\), and indeed \(5 + 4 = 9\). (d) With \(c = 2\): gradients have dimension \(6 - 2 = 4\)
			(one free constant per piece), and \(9 - 6 + 2 = 5\) loop sums must vanish; again \(4 + 5 = 9\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Bumps never change loop sums">
	<p>
		On the annulus of Figure 4.1.6, let \(g\) be the potential that is \(1\) at \(a_1\) and \(0\) at the other five vertices. The vertex
		\(a_1\) lies on four edges. Write down \(\delta g\) on each of them. Add \(\delta g\) to \(\psi\) and recompute the sum around the inner
		loop \(a_0 \to a_1 \to a_2 \to a_0\). Then explain, without computing, why adding \(\delta g\) can never change the sum of a labelling
		around any loop, on any complex.
	</p>
	{#snippet solution()}
		<p>
			The four edges at \(a_1\) are \(a_0 \to a_1\), where \(a_1\) is the head, so \(\delta g = 1 - 0 = +1\); and \(a_1 \to a_2\), the rung
			\(a_1 \to b_1\) and the diagonal \(a_1 \to b_2\), where \(a_1\) is the tail, so \(\delta g = 0 - 1 = -1\). On every other edge
			\(\delta g = 0\). The new inner loop sum is \((1 + 1) + (0 - 1) + (0 + 0) = 1\), unchanged. In general, the sum of \(\delta g\)
			around a closed loop telescopes to \(g(v_0) - g(v_0) = 0\), so the loop sums of \(\psi + \delta g\) equal those of \(\psi\). In the
			language of the coboundary section: \(\ip{\delta g}{z} = \ip{g}{\partial z} = 0\) for every cycle \(z\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Which gear trains can turn?">
	<p>
		Gears are placed at the vertices of a graph, and two gears mesh when they are joined by an edge. Which of these can turn? (a) Four
		gears at the corners of a square, each meshing with its two neighbours. (b) The same four gears, with one diagonal pair also meshing.
		(c) A \(3 \times 3\) grid of gears, each meshing with the gears directly left, right, above and below it. Find a general rule.
	</p>
	{#snippet hint()}
		<p>Label every edge \(1 \in \Z/2\) and look for loops with an odd number of edges.</p>
	{/snippet}
	{#snippet solution()}
		<p>
			The train turns if and only if the labelling “\(1\) on every edge” is a gradient over \(\Z/2\), that is, if every loop has an even
			number of edges. (a) Turns: the only loop has length \(4\). (b) Locks: the diagonal creates two loops of length \(3\). (c) Turns: colour the
			grid like a chessboard and let the dark squares turn clockwise; every mesh joins a dark and a light square, so every loop is even.
			General rule: a gear train can turn if and only if its graph has no loop of odd length. Such graphs are called <em>bipartite</em>: their
			vertices can be split into two camps, clockwise and anticlockwise, with every edge running between the camps.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Curl of a gradient, by hand">
	<p>
		For a filled triangle \([a, b, c]\) and any potential \(f\), compute \((\delta(\delta f))([a, b, c])\) directly from the formulas for
		\(\delta_0\) and \(\delta_1\), and show that it is \(0\). Which terms cancel against which? Explain how this cancellation is the same as
		the cancellation in \(\partial\partial[a,b,c] = 0\).
	</p>
	{#snippet solution()}
		<p>
			\((\delta\delta f)([a,b,c]) = (\delta f)([b,c]) - (\delta f)([a,c]) + (\delta f)([a,b]) = (f(c) - f(b)) - (f(c) - f(a)) + (f(b) - f(a))\).
			The two copies of \(f(c)\) cancel, as do the two of \(f(b)\) and the two of \(f(a)\): total \(0\). In \(\partial\partial[a,b,c] =
			\partial[b,c] - \partial[a,c] + \partial[a,b] = (c - b) - (c - a) + (b - a) = 0\) the same vertices cancel in the same pattern. That is no
			coincidence: \(\delta\delta f\) is \(f\) evaluated on that vanishing sum.
		</p>
	{/snippet}
</Exercise>

<Exercise level={3} title="No hidden arbitrage in a complete market">
	<p>
		Four currencies, and every one of the six pairs trades, so every three-currency triangle is filled. Suppose no triangle offers an
		arbitrage (each triangle’s rates multiply to \(1\)). Prove that no loop of trades at all offers an arbitrage. Then explain why the
		square market of Figure 4.1.9, with only four trading pairs, does not have this property.
	</p>
	{#snippet hint()}
		<p>
			Work with the logarithms of the rates, so that “no triangular arbitrage” says the labelling is closed. Try to build the potential directly: fix the dollar at
			\(0\) and use the three edges at the dollar.
		</p>
	{/snippet}
	{#snippet solution()}
		<p>
			Let \(\psi = \ln r\). Set \(f(\$) = 0\) and, for each other currency \(x\), \(f(x) = \psi(\$ \to x)\) (using the direct dollar edge,
			with a minus sign if the arrow points into the dollar). Now take any edge \(x \to y\) between two non-dollar currencies. The triangle
			\(\$, x, y\) is filled and its curl is \(0\): \(\psi(\$ \to x) + \psi(x \to y) - \psi(\$ \to y) = 0\), so
			\(\psi(x \to y) = f(y) - f(x)\). Edges at the dollar are satisfied by construction. So \(\psi = \delta f\) is a gradient and, by the
			gradient test, every loop sum vanishes: no arbitrage anywhere. (Geometrically: the complex with all four triangles filled is a hollow
			tetrahedron, whose loops are all boundaries.)
		</p>
		<p>
			In the square market there are no filled triangles at all, so there is nothing for the curl test to check. The loop around the square is
			a cycle that bounds nothing, and the logarithms around it can add up to anything.
		</p>
	{/snippet}
</Exercise>

<!-- ═══════════════════════════════════════════════════════════════════════ -->
<h2 id="summary">Summary</h2>

<Recap>
	<ul>
		<li>
			Chains are places; <strong>cochains</strong> are measurements: numbers on the \(k\)-simplices, extended to chains by adding up. The
			pairing \(\ip{\varphi}{c}\) reads off the measurement \(\varphi\) along the place \(c\).
		</li>
		<li>
			Heights \(f\) on vertices give climbs \((\delta f)(u \to v) = f(v) - f(u)\) on edges. Climbs telescope, so around any closed loop they
			sum to \(0\) (Kirchhoff’s voltage law).
		</li>
		<li>
			<strong>The gradient test:</strong> an edge labelling is a gradient if and only if its sum around every loop is \(0\). It suffices to
			check \(E - V + c = b_1\) fundamental loops: one independent obstruction per hole.
		</li>
		<li>\(H^0\) consists of the functions with \(\delta f = 0\), the locally constant ones; its dimension is the number of components.</li>
		<li>
			On filled triangles the curl \(\psi(ab) + \psi(bc) - \psi(ac)\) is a <strong>local</strong> test. Without holes it is enough; around a
			hole (the annulus) a labelling can be <strong>closed but not exact</strong>, and the loop sum is the <strong>global</strong> obstruction.
		</li>
		<li>
			Impossible staircases, the tribar, odd rings of gears (\(\Z/2\) coefficients) and hidden arbitrage are all labellings that are closed
			but not exact.
		</li>
		<li>
			The coboundary \((\delta\varphi)(\sigma) = \varphi(\partial\sigma)\) is the gradient in degree \(0\) and the curl in degree \(1\). It
			satisfies \(\ip{\delta\varphi}{c} = \ip{\varphi}{\partial c}\) (discrete Stokes), \(\delta\delta = 0\), and \(\delta = \partial^{\mathsf T}\).
		</li>
		<li>
			Cocycles (\(\delta\varphi = 0\)) modulo coboundaries (\(\varphi = \delta g\)) give cohomology. Every flow is the sum of a gradient, a
			curl part and a harmonic part, and the harmonic part is the obstruction, spread out evenly.
		</li>
	</ul>
</Recap>

<h2 id="further-reading">Further reading</h2>
<FurtherReading items={reading} />
