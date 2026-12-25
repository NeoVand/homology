<script lang="ts">
	import Epigraph from '$lib/components/prose/Epigraph.svelte';
	import Ahead from '$lib/components/prose/Ahead.svelte';
	import Definition from '$lib/components/prose/Definition.svelte';
	import Theorem from '$lib/components/prose/Theorem.svelte';
	import Corollary from '$lib/components/prose/Corollary.svelte';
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
	import Tone from '$lib/components/prose/Tone.svelte';
	import Term from '$lib/components/prose/Term.svelte';
	import Conjecture from '$lib/components/prose/Conjecture.svelte';
	import Ref from '$lib/components/prose/Ref.svelte';
	import FurtherReading from '$lib/components/prose/FurtherReading.svelte';
	import Cite from '$lib/components/prose/Cite.svelte';
	import BettiMirror from '$lib/figures/cohomology/poincare-duality/BettiMirror.svelte';
	import KeplerWeddings from '$lib/figures/cohomology/poincare-duality/KeplerWeddings.svelte';
	import DualCells from '$lib/figures/cohomology/poincare-duality/DualCells.svelte';
	import LoopFence from '$lib/figures/cohomology/poincare-duality/LoopFence.svelte';
	import CapGrid from '$lib/figures/cohomology/poincare-duality/CapGrid.svelte';
	import IntersectionGame from '$lib/figures/cohomology/poincare-duality/IntersectionGame.svelte';
	import KnotLink from '$lib/figures/cohomology/poincare-duality/KnotLink.svelte';
	import AnnulusDuality from '$lib/figures/cohomology/poincare-duality/AnnulusDuality.svelte';

	const reading = [
		{
			title: 'Algebraic Topology, §3.3 “Poincaré Duality”',
			author: 'Allen Hatcher (2002)',
			url: 'https://pi.math.cornell.edu/~hatcher/AT/AT.pdf',
			note: 'Fundamental classes, the cap product, the duality theorem for all closed manifolds (Theorem 3.30), the odd-dimensional Euler characteristic, and the Lefschetz and Alexander duality theorems. The section opens with the dual-cell picture of this chapter.',
			kind: 'book' as const,
			free: true
		},
		{
			title: 'Cup product and intersections',
			author: 'Michael Hutchings (2011)',
			url: 'https://math.berkeley.edu/~hutching/teach/215b-2011/cup.pdf',
			note: 'A short handout proving that the cup product is Poincaré dual to intersection, with careful signs and worked examples.',
			kind: 'notes' as const,
			free: true
		},
		{
			title: 'What is…Poincaré duality? Or: My face is 0-dimensional',
			author: 'Daniel Tubbenhauer',
			url: 'https://www.dtubbenhauer.com/slides/algebraic-topology/25-poincareduality.pdf',
			note: 'Slides for a short video in his “What is…?” series on YouTube (index at dtubbenhauer.com/youtube.html). It opens with Kepler’s dual solids, then dual graphs, dual cells and palindromic Betti numbers; a companion video does Alexander duality.',
			kind: 'notes' as const,
			free: true
		},
		{
			title: 'Differential Forms in Algebraic Topology',
			author: 'Raoul Bott and Loring Tu (Springer GTM 82, 1982)',
			url: 'https://link.springer.com/book/10.1007/978-1-4757-3951-0',
			note: 'Poincaré duality for smooth manifolds via forms: the pairing (α, β) ↦ ∫ α∧β, Poincaré duals of submanifolds as forms concentrated near them, and the Thom class. Graduate level.',
			kind: 'book' as const
		},
		{
			title: 'Characteristic Classes',
			author: 'John Milnor and James Stasheff (Princeton, 1974)',
			url: 'https://doi.org/10.1515/9781400881826',
			note: 'The classic source for the Thom isomorphism and the duality between submanifolds and cohomology classes that underlies the Euler class of §4.8. Graduate level, and a model of clear writing.',
			kind: 'book' as const
		},
		{
			title: 'Papers on Topology: Analysis Situs and Its Five Supplements',
			author: 'Henri Poincaré, translated by John Stillwell (AMS, 2010)',
			url: 'https://webhomes.maths.ed.ac.uk/~v1ranick/papers/poincare2009.pdf',
			note: 'The source, in English, with a lucid introduction by the translator. Analysis Situs states the duality theorem; the first supplement (1899) answers Heegaard with the dual (“reciprocal”) cells of this chapter. The free PDF is the translator’s 2009 version.',
			kind: 'book' as const,
			free: true
		},
		{
			title: 'The Essence of de Rham Cohomology',
			author: 'Alice Petrov (2024)',
			url: 'https://arxiv.org/abs/2411.06296',
			note: 'Student-level notes that reach Poincaré duality through differential forms; a good complement to the combinatorial route taken here.',
			kind: 'paper' as const,
			free: true
		}
	];
</script>

<Epigraph author="Michael Atiyah" source="Duality in Mathematics and Physics, lecture in Barcelona (2007)">Duality in mathematics is not a theorem, but a “principle”.</Epigraph>

<p class="lead">
	Write down the Betti numbers of the torus: \(1, 2, 1\). Of the sphere: \(1, 0, 1\). Of the surface
	with two handles: \(1, 4, 1\). They read the same forwards and backwards. Henri Poincaré noticed in
	the 1890s that this is no accident: for every closed, orientable manifold of dimension \(n\), the
	\(k\)-th Betti number equals the \((n-k)\)-th <Cite k="poincare1895" />.
</p>

<p class="lead">
	Behind the palindrome of numbers there is a palindrome of pieces. Every triangulated manifold can be cut
	up a second time, in such a way that each \(k\)-dimensional piece of the first cutting has an
	\((n-k)\)-dimensional partner in the second, and cohomology on one side is homology on the other. That is
	the mirror we are going to build. It also settles the question that <Ref to="cohomology/cup-product" /> left
	open: which fence belongs to which class?
</p>

<Ahead>
	<p>
		Three things to look forward to. First, you will see a fence and a loop become one object. On a closed oriented surface every
		cohomology class of degree \(1\) is the fence along some loop, and there is a formula that finds the loop. The palindromes follow
		at once, and so does the fact that every closed manifold of odd dimension has Euler characteristic \(0\).
	</p>
	<p>
		Second, the cup products of the last chapter turn into something you can count with a finger: the points where two curves cross.
	</p>
	<p>
		Third, two old promises are kept. A cousin of Poincaré duality, for the space <em>around</em> a shape, explains why the necklaces and
		plugs of <Ref to="prelude/shape-of-a-question" /> tell the truth about the shape itself, and why there is no room for a Klein bottle
		in ordinary space.
	</p>
</Ahead>

<h2 id="palindromes">Betti numbers that read the same backwards</h2>

<p>
	Recall from <Ref to="homology/homology-groups" /> that the <Term t="betti-number">Betti number</Term>
	\(b_k\) counts the independent \(k\)-dimensional holes of a space: \(b_0\) counts pieces, \(b_1\)
	independent loops, \(b_2\) enclosed cavities, and so on. Make a list of them for a few familiar spaces
	and something odd jumps out. Try it in the figure.
</p>

<Figure num="4.6.1" title="The Betti mirror" hint="Pick a space · reflect it in the mirror">
	<BettiMirror />
	{#snippet caption()}
		Bars show the Betti numbers \(b_0,\dots,b_n\); dashed outlines show the same list read backwards, and each bracket
		compares \(b_k\) with its partner \(b_{n-k}\). For closed orientable manifolds the outlines fit. The Klein bottle and
		\(\RP^2\) fit only over \(\Z/2\); the last two spaces (dashed buttons) are not closed manifolds at all, and the mirror breaks.
	{/snippet}
</Figure>

<p>
	A sphere with \(g\) handles has Betti numbers \(1, 2g, 1\): that is \(1,0,1\) for the sphere itself and
	\(1,2,1\) for the torus. The 3-sphere \(S^3\) has \(1,0,0,1\); the 3-dimensional torus \(T^3\) has
	\(1,3,3,1\); the complex projective plane \(\CP^2\), a four-dimensional space with one cell in each of the dimensions \(0\), \(2\) and \(4\) (<Ref to="homology/exact-sequences" />), has \(1,0,1,0,1\). All
	palindromes.
</p>

<p>
	The failures are just as instructive. The wedge \(S^2\vee S^2\) of two spheres touching at a point has
	\(1,0,2\), but it is not a <Term t="manifold">manifold</Term>: near the touching point it does not look
	like a flat plane. The disk has \(1,0,0\). It is a manifold, but it has a boundary, a rim where it stops.
	And the <Term t="klein-bottle">Klein bottle</Term> has rational Betti numbers \(1,1,0\). It is a closed manifold, but it is not
	<Term t="orientable">orientable</Term>: an ant walking around it can come back mirror-reversed
	(<Ref to="topology/manifolds" />). Count <em>mod 2</em>, however, and the Klein bottle has
	\(1,2,1\), a palindrome again.
</p>

<Question>
	<p>
		Three conditions keep appearing: <em>manifold</em> (it looks like \(\R^n\) everywhere),
		<em>closed</em> (compact, no boundary) and <em>orientable</em> (or else work mod 2). What could
		connect the \(k\)-dimensional holes of such a space to its \((n-k)\)-dimensional ones?
	</p>
</Question>

<h2 id="fundamental-class">The fundamental class</h2>

<p>
	Before we can match \(k\)-dimensional holes with \((n-k)\)-dimensional ones, we need the whole manifold as a
	single object of algebra. The natural place to look for it is the top dimension. Take a closed manifold \(M\) of
	dimension \(n\), cut into \(n\)-simplices: triangles for a surface, tetrahedra for a 3-manifold. Every edge of a
	triangulated closed surface is shared by <em>exactly two</em> triangles, one on each side. In the same way, because
	\(M\) is a manifold without boundary, every \((n-1)\)-dimensional face is shared by exactly two top simplices.
</p>

<p>
	Now try to orient all the top simplices compatibly, as in <Ref to="homology/computing" />: neighbouring
	simplices should induce <em>opposite</em> orientations on the face they share, so that in the
	boundary of the sum, every face appears once with a plus sign and once with a minus sign. If this can
	be done, the sum over all top simplices
</p>
\[ [M] \;=\; \sum_{\sigma} \pm\,\sigma \]
<p>
	has boundary zero. It is an \(n\)-cycle that uses every top simplex once. A triangulated manifold whose signs can be
	chosen like this is orientable; that is what the word means.
</p>

<Definition id="def-fundamental-class" title="Fundamental class">
	<p>
		Let \(M\) be a triangulated closed, connected, orientable \(n\)-manifold. The <dfn>fundamental class</dfn>
		\([M]\in H_n(M;\Z)\) is the class of the sum of all its top simplices, <Term t="coherent-orientation">coherently oriented</Term>. It
		generates \(H_n(M;\Z)\cong\Z\). Choosing the other coherent orientation replaces \([M]\) by \(-[M]\).
	</p>
</Definition>

<p>
	Why does it generate? There are no \((n+1)\)-simplices, so \(H_n(M;\Z)\) is just the group of \(n\)-cycles. A cycle that uses
	one top simplex \(m\) times must use each of its neighbours \(m\) times too, with the matching orientation, or the face between them
	would not cancel. Since \(M\) is connected, the number \(m\) spreads from neighbour to neighbour over the whole manifold, and the
	cycle is \(m\,[M]\).
</p>

<p>
	A manifold that comes without a triangulation has a fundamental class as well. It is the class that gives a generator of the
	<Ref to="homology/exact-sequences" hash="local-homology">local homology</Ref> at every single point: wherever you look closely, it
	covers the manifold once.
</p>

<Example title="The torus and the projective plane">
	<p>
		For the \(3\times3\) torus of <Ref to="cohomology/cup-product" />, the anticlockwise orientation
		gives \([T^2]=\sum L-\sum U\): the lower triangles with a plus sign, the upper ones with a minus sign. We used it
		there to read off cup products.
	</p>
	<p>
		For the six-vertex projective plane of <Ref to="homology/computing" />, no choice of signs works. Orient every
		triangle anticlockwise in the hexagon picture of that chapter. The interior edges cancel, but the rim, glued to
		itself with a twist, survives twice: the boundary of the sum is \(2c\) for a loop \(c\). Turning some of the
		triangles over only moves the trouble elsewhere. So \(\RP^2\) has no fundamental class over \(\Z\), and indeed
		\(H_2(\RP^2;\Z)=0\).
	</p>
</Example>

<p>
	Mod 2 the sign problem disappears. Every \((n-1)\)-dimensional face lies in two top simplices, so in the boundary of
	their sum it is counted twice, and with \(\Z/2\) coefficients twice is zero: \(1+1=0\). The plain sum of all top
	simplices is therefore always a cycle. Every closed manifold, orientable or
	not, has a <dfn>mod-2 fundamental class</dfn> \([M]_2\in H_n(M;\Z/2)\).
</p>

<p>
	The fundamental class is the whole manifold, written as a cycle. To measure an \(n\)-cochain \(\omega\) on it, add up
	the values of \(\omega\) over all the top simplices, with their signs. That is how the last chapter turned a 2-cochain on
	the torus into a number. For every closed, connected, orientable \(M\) this measurement,
	\(\omega\mapsto\ip{\omega}{[M]}\), is an isomorphism \(H^n(M;\Z)\cong\Z\).
</p>

<h2 id="dual-cells">Cutting a manifold the other way</h2>

<p>
	The key idea begins with a marriage far older than topology. In his <em>Harmonices Mundi</em> of 1619,
	Johannes Kepler saw “two noteworthy weddings” among the Platonic solids, the cube with the octahedron and the
	dodecahedron with the icosahedron, and one solid left over, the tetrahedron, “as it were bachelor or
	hermaphrodite … because it is inscribed in itself” <Cite k="kepler1619" />. What marks the partners, he wrote,
	is “angles opposite planes”. Put a dot in the middle of each face of a cube and join the dots on neighbouring
	faces: you have built an octahedron, whose corners sit where the cube had faces and whose faces sit where the
	cube had corners.
</p>

<Figure num="4.6.2" title="Kepler’s weddings" hint="Rotate · let the partner grow · press a pair to colour the partners alike">
	<KeplerWeddings />
	{#snippet caption()}
		A Platonic solid (<Tone night="ivory" day="grey" />) and its partner (violet), one corner over the middle of each face. Let the partner grow: from
		inside the solid it passes through it, and in the end the solid sits inside the partner in exactly the same way. Corners
		are matched with faces, faces with corners, and every edge with the one edge that crosses it. The tetrahedron is its own
		partner, turned over.
	{/snippet}
</Figure>

<p>
	Poincaré’s insight, in effect, was that Kepler’s wedding can be performed on any triangulated manifold. It is
	the picture to keep in mind for the rest of the chapter. Take a triangulated surface and build a
	<em>second</em> decomposition of it into cells, as follows.
</p>

<ul>
	<li>
		In the middle of each triangle, at its centre of mass (its barycentre), put a <strong>dual vertex</strong>.
	</li>
	<li>
		Across each edge, draw a <strong>dual edge</strong>: it runs from the centre of the triangle on one side,
		through the midpoint of the edge, to the centre of the triangle on the other side. It crosses the
		original edge once and no other edge at all.
	</li>
	<li>
		Now look at one vertex and at the edges that end there. Their dual edges close up into a polygon around the
		vertex: this is its <strong>dual face</strong>. It has one side for each edge at the vertex and one corner for
		each triangle at the vertex.
	</li>
</ul>

<Figure num="4.6.3" title="Dual cells" hint="Point at any cell · play or scrub between the two worlds">
	<DualCells />
	{#snippet caption()}
		A triangulation (<Tone night="ivory" day="dark" />) and its dual (violet). Point at a vertex, an edge or a triangle and its partner
		lights up: a dual face, a dual edge crossing it, a dual vertex inside it. The timeline fades one
		decomposition into the other, and you point at whichever is in front. In the plane the dual of the
		triangular grid is the honeycomb; on the torus every dual face is a (slanted) hexagon.
	{/snippet}
</Figure>

<p>
	The dual vertices and dual edges are old friends: on a polyhedron they make up the dual graph of
	<Ref to="topology/euler-characteristic" hash="two-trees" />. What is new is the dual faces. With them, the dual cells cut the whole
	surface again into vertices, edges and faces. The faces need not be triangles any more, only polygons, and the counts are swapped:
</p>
\[ V^* = F, \qquad E^* = E, \qquad F^* = V. \]
<p>
	For the \(3\times 3\) torus that is \(18\) dual vertices, \(27\) dual edges and \(9\) hexagonal dual faces.
	For an octahedron (\(6\) vertices, \(12\) edges, \(8\) faces) the counts are \(8, 12, 6\): the dual of the octahedron
	is the cube, and Kepler’s “angles opposite planes” is the swap \(V^* = F\), \(F^* = V\). The seven-vertex torus of
	<Ref to="topology/simplicial-complexes" hash="seven-vertex-torus" /> has a dual with seven hexagonal faces. You met its
	straight-edged form there too: Szilassi’s polyhedron, the twin of Császár’s. That is a wedding Kepler would have enjoyed.
</p>

<p>
	The Euler characteristic does not notice any of this. The sum \(V-E+F\) reads the same in both directions, so it does not care
	that \(V\) and \(F\) have changed places.
</p>

<History title="Weddings, barrels and a trial" people="kepler">
	<p>
		Johannes Kepler, Tycho Brahe’s successor as Imperial Mathematician, is remembered for three laws of planetary motion. The third
		appeared in the same book as the polyhedral weddings, <em>Harmonices Mundi</em>, whose second book also holds the first systematic
		treatment of tilings of the plane.
	</p>
	<p>
		He wrote the book while his mother, Katharina, stood accused of witchcraft. He enlisted the law faculty at Tübingen in her defence,
		and on the coach journey to Württemberg he read a treatise on music by Galileo’s father, which the book cites again and again.
		Katharina was arrested the year after it appeared, and set free in 1621.
	</p>
	<p>
		Kepler had weddings of his own, and even his second one produced mathematics. At the celebrations he watched the wine barrels being
		measured with a rod pushed in through the bung-hole, and began the study of volumes that became his <em>New Stereometry of Wine
		Barrels</em> (1615) <Cite k="field-kepler" />.
	</p>
</History>

<Definition id="def-dual-cells" title="Dual cell decomposition">
	<p>
		Let \(M\) be a closed \(n\)-manifold with a triangulation \(K\). The <dfn>dual cell</dfn> \(\sigma^*\) of a
		\(k\)-simplex \(\sigma\) is the union of those small simplices of the barycentric subdivision of \(K\) whose corners are
		all barycentres of simplices that contain \(\sigma\) (\(\sigma\) itself counts as one of them). It is a cell of dimension
		\(n-k\). It meets \(\sigma\) in exactly one point, the barycentre of \(\sigma\), and it passes cleanly through
		\(\sigma\) there, with no direction in common: it crosses \(\sigma\) <em>transversely</em>. The dual cells form a new cell
		decomposition \(K^*\) of \(M\).
	</p>
</Definition>

<p>
	Compare this with the recipe above. The <Term t="barycentric-subdivision">barycentric subdivision</Term>, which you met in
	<Ref to="topology/simplicial-complexes" hash="barycentric-subdivision" />, cuts each triangle of a surface into six small triangles. The dual face
	of a vertex is the union of the small triangles that touch the vertex: the shaded region in the figure. For an edge \(e\), the
	simplices that contain \(e\) are \(e\) itself and the two triangles beside it, so \(e^*\) consists of two short segments, from the
	midpoint of \(e\) to the centres of those two triangles. And a triangle is contained in no triangle but itself, so its dual is a
	single point, its centre.
</p>

<p>
	Now for some honesty about the word “cell”. Up to dimension four every dual cell really is a ball. From dimension five on
	there are strange triangulations in which some dual cells are not balls, only cones over spaces with the homology of a sphere.
	Homology cannot tell the difference, so everything we are about to do with dual cells works for them too.
</p>

<p>What makes the construction so useful is that it reverses the face relation:</p>

<KeyIdea>
	<p>
		\(\sigma\) is a face of \(\tau\) \(\iff\) \(\tau^*\) is a face of \(\sigma^*\). Bigger simplices have smaller
		duals.
	</p>
	<p>
		Here the fourth of the four ideas of <Ref to="prelude/shape-of-a-question" />, <em>reversed arrows</em>, becomes something you can
		see. In the triangulation a triangle leads down to its edges, and an edge down to its two ends. In the mirror the same steps lead up:
		from a dual vertex to the dual edges that end there, and from a dual edge to the two dual faces beside it. Going down is the work of
		homology, going up is the work of cohomology, and the mirror exchanges the two.
	</p>
</KeyIdea>

<h2 id="duality-theorem">The duality theorem</h2>

<p>
	Now watch what the reversal does to the algebra. Start with one vertex \(v\) of a triangulated surface, and the \(0\)-cochain that is
	\(1\) at \(v\) and \(0\) at every other vertex. Its coboundary takes the value \(\pm1\) on every edge that ends at \(v\), and \(0\) on
	all the others. So the coboundary of \(v\) is, up to signs, a list: the edges at \(v\). Now look into the mirror. The dual of \(v\)
	is a polygon \(v^*\), and its rim is made of dual edges, one for each edge at \(v\). So the boundary of \(v^*\) is a list too,
	and it is the same list.
</p>

<p>
	This happens in every dimension. Recall the <em>indicator cochain</em> \(\mathbf 1_\sigma\) of a \(k\)-simplex \(\sigma\) from
	<Ref to="cohomology/cohomology-groups" />: the \(k\)-<Term t="cochain">cochain</Term> that is \(1\) on \(\sigma\) and \(0\) on every
	other \(k\)-simplex. Its coboundary is a signed sum over the \((k+1)\)-simplices \(\tau\) that have \(\sigma\) as a face:
</p>
\[ \delta(\mathbf 1_\sigma) = \sum_{\tau \supset \sigma} \pm\,\mathbf 1_\tau. \]
<p>
	On the dual side, the cells \(\tau^*\) of those bigger simplices are the faces of \(\sigma^*\). So the
	<em>boundary</em> of the dual cell \(\sigma^*\) is a signed sum over the same list:
</p>
\[ \partial(\sigma^*) = \sum_{\tau\supset\sigma} \pm\,\tau^*. \]

<p>
	Now match \(\mathbf 1_\sigma\) with \(\sigma^*\), and in general each \(k\)-cochain \(\varphi\) with the dual \((n-k)\)-chain
	\(\sum_\sigma \varphi(\sigma)\,\sigma^*\). The two displays say that, under this matching, <strong>the coboundary map \(\delta\) of
	the original triangulation becomes the boundary map \(\partial\) of the dual decomposition</strong>, as long as the signs
	agree. Cocycles become cycles, coboundaries become boundaries, and therefore
</p>
\[ H^k(K) \;\cong\; H_{n-k}(K^*) \;\cong\; H_{n-k}(M), \]
<p>
	where the last step holds because homology does not depend on how the manifold is cut into cells
	(<Ref to="homology/exact-sequences" hash="cellular-homology" />).
</p>

<p>
	And the signs? Each dual cell needs an orientation, and it has to be chosen so that it fits with the orientation of \(\sigma\)
	<em>and</em> with the orientation of the manifold. On an oriented surface there is a natural recipe. The dual edge \(e^*\) is the edge
	\(e\) turned a quarter-turn anticlockwise, and all triangles and all dual faces are oriented anticlockwise. With these choices the
	boundary matrices of the dual cells are the coboundary matrices of the triangulation, that is, the transposes of its boundary
	matrices, except that one of the two comes with a minus sign throughout. Check it on one edge. Let \(e\) run east from \(v\) to \(w\), so that \(e^*\) points north. Along \(e\) the indicator of \(v\) falls from \(1\) to \(0\), so \(\delta\mathbf 1_v\) is \(-1\) on \(e\); but the rim of \(v^*\), walked anticlockwise, runs north along \(e^*\), which counts \(+1\). Opposite signs. One degree up, \(\delta\mathbf 1_e\) is \(+1\) on the triangle north of \(e\), whose rim runs along \(e\), and \(-1\) on the triangle south of it; and \(e^*\) ends in the first and starts in the second. Equal signs. A minus sign in front of a whole map changes neither its
	kernel nor its image, so it does no harm to homology.
</p>

<p>
	On a <em>non-orientable</em> surface “anticlockwise” cannot be chosen consistently, and the signs cannot be made to match. Mod 2 there
	are no signs to match, and the argument goes through for every closed manifold.
</p>

<Theorem id="poincare-duality" label="Theorem (Poincaré duality)">
	<p>Let \(M\) be a closed \(n\)-manifold.</p>
	<ul>
		<li>If \(M\) is orientable, then \(H^k(M;\Z)\cong H_{n-k}(M;\Z)\) for every \(k\).</li>
		<li>Whether or not \(M\) is orientable, \(H^k(M;\Z/2)\cong H_{n-k}(M;\Z/2)\) for every \(k\).</li>
	</ul>
</Theorem>

<Proof label="Proof sketch">
	<p>
		For a triangulated manifold, the argument above is the proof: the matching of cochains with dual chains
		turns \(\delta\) into \(\pm\partial\), with the orientation of \(M\) fixing the signs (and nothing to fix mod 2).
	</p>
	<p>
		Not every manifold can be triangulated, however, and the modern proof <Cite k="hatcher2002" loc="Theorem 3.30" /> avoids triangulations
		altogether: it uses the cap product of the next section and builds the isomorphism one small open set at a
		time. We do not reproduce it.
	</p>
</Proof>

<p>
	On a surface you can draw this isomorphism. In <Ref to="cohomology/cup-product" /> we drew cohomology classes of degree \(1\) as
	<Term t="fence">fences</Term>, and never said which fence belongs to which class. Here is the rule. Duality turns the class into
	a class of loops; put up a fence along any one of those loops. It is easiest to write down the other way round, starting from the
	loop:
</p>

<Definition id="def-poincare-dual" title="The Poincaré dual of a loop">
	<p>
		Let \(C\) be an oriented closed curve on a closed oriented surface. Its <dfn>Poincaré dual</dfn>
		\(\mathrm{PD}[C]\in H^1\) is the class of the fence along \(C\) that counts \(+1\) each time you cross \(C\)
		from its left side to its right side (and \(-1\) the other way).
	</p>
</Definition>

<p>
	This is the matching of cochains with dual chains, seen up close. Let \(C\) run along dual edges, and let \(\varphi\) be its fence.
	The only edges with a nonzero value are those that \(C\) crosses, and the dual chain \(\sum_e\varphi(e)\,e^*\) replaces each of them by
	its dual edge, which is a piece of \(C\). The signs fit as well. An edge \(e\) that crosses \(C\) from left to right has the value
	\(+1\), and its dual edge, \(e\) turned a quarter-turn anticlockwise, points forwards along \(C\). An edge that crosses the other way has
	the value \(-1\), and minus its dual edge points forwards too. Laid end to end, the dual edges are \(C\) itself.
</p>

<Figure num="4.6.4" title="Loop and fence" hint="Drag γ to slide it · drag elsewhere to rotate · choose the curves">
	<LoopFence />
	{#snippet caption()}
		The same curve \(C\), seen as a loop (with beads showing its direction) or as a fence (a band with chevrons
		pointing from the left of \(C\) to its right). On this torus \(a\) runs round the tube and \(b\) round the hole. The fence measures
		the violet test loop \(\gamma\) by counting signed crossings. (Here \(\gamma\) is a loop, not the class \(\gamma\) of the last
		chapter.) Drag \(\gamma\) across the surface: the crossings move, appear and
		vanish, but the count depends only on the classes of the two curves.
	{/snippet}
</Figure>

<h3 id="consequences">Three consequences</h3>

<Corollary title="Betti numbers are palindromes">
	<p>
		For a closed orientable \(n\)-manifold, \(b_k = b_{n-k}\) for all \(k\) (Betti numbers over \(\Q\)). For every
		closed \(n\)-manifold, the same holds for Betti numbers over \(\Z/2\).
	</p>
</Corollary>

<Proof>
	<p>
		Over a field such as \(\Q\), cohomology has the same dimension as homology in each degree (the
		<Term t="universal-coefficient-theorem">Universal Coefficient Theorem</Term>): \(\dim H^k = b_k\). Poincaré duality, which also holds with \(\Q\) coefficients,
		says \(\dim H^k = \dim H_{n-k} = b_{n-k}\). Mod 2, use the \(\Z/2\) version of the theorem.
	</p>
</Proof>

<Corollary title="The top class">
	<p>
		For a closed, connected, orientable \(n\)-manifold, \(H_n(M;\Z)\cong H^0(M;\Z)=\Z\), generated by the
		fundamental class. (For a closed, connected, non-orientable \(M\), \(H_n(M;\Z)=0\), while \(H_n(M;\Z/2)=\Z/2\).)
	</p>
</Corollary>

<Corollary id="odd-euler" title="Odd dimensions have zero Euler characteristic">
	<p>Every closed manifold of odd dimension has \(\chi(M)=0\). <Cite k="hatcher2002" loc="Corollary 3.37" /></p>
</Corollary>

<Proof>
	<p>
		Compute \(\chi\) with mod-2 Betti numbers (the <Term t="euler-poincare-formula">Euler–Poincaré formula</Term> of
		<Ref to="homology/homology-groups" /> works over any field): \(\chi = \sum_k (-1)^k b_k\). Pair the term
		for \(k\) with the term for \(n-k\). The two Betti numbers are equal by the first corollary. But \(n\) is odd, so one of
		\(k\) and \(n-k\) is even and the other is odd, and the two terms have opposite signs. They cancel. For \(n=3\):
	</p>
	\[ \chi = b_0 - b_1 + b_2 - b_3 = (b_0-b_3) - (b_1-b_2) = 0. \]
</Proof>

<p>
	So the claim about odd dimensions at the end of <Ref to="topology/euler-characteristic" /> is proved. Thanks to the mod-2 Betti numbers,
	the proof covers <em>every</em> closed manifold of odd dimension, orientable or not.
</p>

<Example title="The projective plane, both ways">
	<p>
		Over \(\Z\), \(\RP^2\) has \(H^0=\Z\) and \(H_2=0\): duality fails, as it must for a non-orientable
		surface. Over \(\Z/2\), every group in sight is \(\Z/2\), and \(H^k(\RP^2;\Z/2)\cong H_{2-k}(\RP^2;\Z/2)\) holds
		for \(k=0,1,2\).
	</p>
	<p>
		You can see the mod-2 mirror at work. The six-vertex projective plane has \(6\) vertices, \(15\) edges and \(10\) triangles, with
		five triangles round each vertex. So its dual has \(10\) vertices, \(15\) edges and \(6\) pentagons. The original is half of an
		icosahedron and the dual is half of a dodecahedron: Kepler’s second wedding, cut in half.
	</p>
</Example>

<Remark>
	<p>
		Duality pairs up <Term t="torsion-subgroup">torsion</Term> too, with a shift of one. By the Universal Coefficient Theorem the torsion
		of \(H_k\) reappears one degree higher, in \(H^{k+1}\), and duality carries \(H^{k+1}\) to \(H_{n-k-1}\). So in a closed
		orientable \(n\)-manifold, the torsion of \(H_k\) matches the torsion of \(H_{n-k-1}\). For instance the
		3-dimensional projective space has \(H_1(\RP^3)=\Z/2\), and \(n-k-1 = 3-1-1 = 1\): it is matched with itself.
	</p>
</Remark>

<h2 id="cap-product">The cap product: a formula for the mirror</h2>

<p>
	Dual cells explain <em>why</em> duality holds. For computing there is something quicker: a formula that turns a cochain into a
	chain directly, without building the dual decomposition. It is the sibling of the <Term t="cup-product">cup product</Term>.
</p>

<Definition id="def-cap" title="Cap product">
	<p>
		For an ordered \(n\)-simplex \(\sigma=[v_0,\dots,v_n]\) and a \(p\)-cochain \(\varphi\) (with \(p\le n\)), the
		<dfn>cap product</dfn> is the \((n-p)\)-chain
	</p>
	\[ \sigma\frown\varphi = \varphi([v_0,\dots,v_p])\cdot[v_p,\dots,v_n], \]
	<p>
		read “sigma cap phi”, extended to all chains by linearity. The cochain eats the front face; the back face
		is what is left over.
	</p>
</Definition>

<p>
	Compare this with the cup product. There both factors were measurements, one read on the front face and the other on the back
	face. Here one factor is a measurement and the other a place; the measurement is spent on the front face, and
	the back face survives as a smaller place. The two products are tied together by the identity
	\(\ip{\psi}{c\frown\varphi} = \ip{\varphi\smile\psi}{c}\). Check it on a single triangle, with two \(1\)-cochains: both sides are
	\(\varphi([v_0,v_1])\,\psi([v_1,v_2])\).
</p>

<Definition title="The duality map">
	<p>
		For a closed oriented \(n\)-manifold with fundamental class \([M]\), the map
		\(D(\varphi) = [M]\frown\varphi\) sends \(p\)-cochains to \((n-p)\)-chains.
	</p>
</Definition>

<p>
	Does \(D\) make sense for classes? That is settled by the formula
	\(\partial(\sigma\frown\varphi) = (-1)^p(\partial\sigma\frown\varphi - \sigma\frown\delta\varphi)\) <Cite k="hatcher2002" loc="p. 240" />. (Try it on a triangle with a \(1\)-cochain. The left side is the boundary of \(\varphi_{01}\,[v_1,v_2]\), that is, \(\varphi_{01}(v_2 - v_1)\). On the right, \(\partial\sigma\frown\varphi = (\varphi_{12} - \varphi_{02})\,v_2 + \varphi_{01}\,v_1\) and \(\sigma\frown\delta\varphi = (\varphi_{12} - \varphi_{02} + \varphi_{01})\,v_2\). The difference is \(\varphi_{01}(v_1 - v_2)\), and the sign \((-1)^1\) in front turns it round.) Put \([M]\) in place of \(\sigma\). Its boundary is zero, so only the second term is left. If \(\varphi\) is a cocycle, that term is zero
	too, and \(D(\varphi)\) is a cycle. And the coboundary of any \(\varphi\) goes to \([M]\frown\delta\varphi\), which the formula says is
	\(\pm\) a boundary. So \(D\) is defined on classes, \(D\colon H^p(M)\to H_{n-p}(M)\). The modern statement of Poincaré duality is that
	<strong>this map is an isomorphism</strong>.
</p>

<p>
	Let us try it on the torus, with the \(3\times3\) grid of the last chapter. Every lower triangle \(L\) hands its back edge (vertical)
	the value of \(\varphi\) on its front edge (horizontal). Every upper triangle \(U\), counted with a minus sign, hands
	its back edge (horizontal) the value of \(\varphi\) on its front edge (vertical).
</p>

<p>
	Take \(\varphi=\alpha\), the vertical fence. It is \(1\) on the horizontal edges of its column and \(0\) on all the other horizontal and
	vertical edges. (It is \(1\) on the diagonals of the column too, but a diagonal is never a front edge.) So \(D(\alpha)\) is the sum of
	the vertical back edges of the lower triangles in that column. Together they are <strong>a vertical loop running right beside the
	fence</strong>. In the same way \(D(\beta)\) is the horizontal loop just above the fence \(\beta\), traversed backwards:
	\(D(\beta)=-a\).
</p>

<Figure num="4.6.5" title="The cap product at work" hint="Choose a class · tap vertices to add coboundaries">
	<CapGrid />
	{#snippet caption()}
		\(D(\varphi)=[T^2]\frown\varphi\) on the \(3\times3\) torus: the rose 1-chain. The numbers on the edges are the values of \(\varphi\), and a
		thin arrow shows a triangle handing the value on its front edge to its back edge, with a minus sign for the upper triangles. For the fence \(\alpha\) the result is the
		vertical loop beside the fence, of class \(b\); for \(\beta\) it is \(-a\). Tap vertices to change \(\varphi\) by a
		coboundary. The rose chain changes, sometimes into something that hardly looks like a loop, but it is
		always a cycle, and its homology class never moves.
	{/snippet}
</Figure>

<p>
	Notice how this matches the fence picture. In <Ref to="cohomology/cup-product" />, \(\alpha\) was the fence of the
	vertical loop \(b\) running upwards, so \(\alpha=\mathrm{PD}[b]\); and \(\beta\) was the fence of the horizontal
	loop running leftwards, \(\beta=\mathrm{PD}[-a]\). The cap product undoes this step: \(D(\alpha) = b\) and
	\(D(\beta)=-a\). From the loop to its fence and back again: the two really are one object seen from two sides.
</p>

<Warning title="Dual, but not the dual basis">
	<p>
		It is tempting to guess that the Poincaré dual of the loop \(a\) is the class that takes the value \(1\) on
		\(a\). It is not. The class with \(\alpha(a)=1\) is \(\alpha=\mathrm{PD}[b]\), the fence of the <em>other</em> loop,
		since that is the fence \(a\) crosses. The Poincaré dual of \(a\) counts crossings with \(a\), and \(a\) does not
		cross itself (push it off itself and the copy runs parallel).
	</p>
</Warning>

<h2 id="intersections">Intersection numbers</h2>

<p>
	We have been counting crossings with signs all along; let us make it official. Take two oriented closed
	curves \(C_1, C_2\) on an oriented surface, in general position: they cross at finitely many points, and each
	crossing is a clean “×”, never a mere touch.
</p>

<Definition id="def-intersection-number" title="Intersection number">
	<p>
		At each crossing point, record \(+1\) if \(C_2\) passes from the right of \(C_1\) to its left (equivalently: the
		short turn from the direction of \(C_1\) to the direction of \(C_2\) is anticlockwise), and \(-1\) otherwise. The
		<dfn>intersection number</dfn> \(C_1\cdot C_2\) is the sum of these signs.
	</p>
</Definition>

<p>
	Swapping the order reverses every turn, so \(C_2\cdot C_1 = -\,C_1\cdot C_2\).
</p>

<p>
	The key fact is that the intersection number depends only on the homology classes of the two curves. You can see why: slide one
	curve across the other, and crossings are created or destroyed in pairs with opposite signs, as with the bent fence of
	Figure 4.5.4, which crossed three times with signs \(+1,-1,+1\). And you can prove it. The crossings of a curve \(\gamma\) with
	\(C\), counted with signs, are what the fence of \(C\) measures on \(\gamma\). A fence is a cocycle, so it gives homologous curves the
	same value. That lets us change the first curve; and since \(C_1\cdot C_2\) and \(C_2\cdot C_1\) differ only in sign, we may change
	the second one just as well.
</p>

<p>
	What about a curve and itself? To count, nudge one copy of \(C\) a little, until the two copies are in general position; we have
	just seen that it does not matter how. The answer is always \(C\cdot C = 0\). For swapping the two factors must change the sign, and
	here swapping changes nothing, since both factors are the same class. The only number that equals its own negative is \(0\). When
	\(C\) does not cross itself you can see it too: move the copy slightly to one side, and it runs parallel to \(C\) and never meets it.
</p>

<p>
	On the torus, write \((p,q)\) for the class \(pa+qb\) of a curve that winds \(p\) times around horizontally and
	\(q\) times vertically. A signed count adds up when curves are added up, so the brackets may be multiplied out: \[ (p_1a+q_1b)\cdot(p_2a+q_2b) = p_1q_2\,(a\cdot b) + q_1p_2\,(b\cdot a), \] where the terms with \(a\cdot a\) and \(b\cdot b\) are \(0\), \(a\cdot b = 1\) and \(b\cdot a = -1\). Straight curves in fact cross in just \(|p_1q_2-p_2q_1|\) points, all with the same sign. (A class such as \((2,0)\), whose two numbers have a common factor, is drawn as parallel circles, here two copies of
	\((1,0)\).) So, for all classes,
</p>
\[ (p_1,q_1)\cdot(p_2,q_2) = p_1q_2 - p_2q_1 = \det\begin{pmatrix}p_1&q_1\\p_2&q_2\end{pmatrix}. \]

<Figure num="4.6.6" title="The intersection game" hint="Change the classes · drag the teal curve">
	<IntersectionGame />
	{#snippet caption()}
		Two straight closed curves on the torus, their crossings marked \(+\) (filled) or \(-\) (hollow). Wherever you
		drag the teal curve, the signed count is the determinant \(p_1q_2-p_2q_1\). The last line is the cup product of the two
		fences, computed by front face × back face on a hidden \(7\times7\) triangulation. It is the same number.
	{/snippet}
</Figure>

<Theorem id="cup-intersection" label="Theorem (cup product = intersection)">
	<p>For oriented closed curves \(C_1, C_2\) on a closed oriented surface \(M\),</p>
	\[ \ip{\mathrm{PD}[C_1]\smile\mathrm{PD}[C_2]}{[M]} = C_1\cdot C_2, \qquad\text{and}\qquad \ip{\mathrm{PD}[C]}{\gamma} = \gamma\cdot C. \]
</Theorem>

<Proof>
	<p>
		Begin with the second formula. The fence of \(C\) counts \(+1\) when \(\gamma\) crosses \(C\) from left to right. At such a point \(C\)
		crosses \(\gamma\) from right to left, and that is when \(\gamma\cdot C\) counts \(+1\).
	</p>
	<p>
		For the first formula, use the identity \(\ip{\varphi\smile\psi}{c}=\ip{\psi}{c\frown\varphi}\) with \(c=[M]\), and the fact that the duality map turns the fence of \(C_1\) back into the loop \(C_1\). We checked this for the two fences of the torus. In general, \([M]\frown\varphi\) hands the values of a fence to edges that run beside it, so what comes out is the loop again; we take the details on trust <Cite k="hatcher2002" loc="§3.3" />. So
	</p>
	\[ \begin{aligned}
	&\ip{\mathrm{PD}[C_1]\smile\mathrm{PD}[C_2]}{[M]} \\
	&\qquad = \ip{\mathrm{PD}[C_2]}{[M]\frown\mathrm{PD}[C_1]} \\
	&\qquad = \ip{\mathrm{PD}[C_2]}{C_1} = C_1\cdot C_2.
	\end{aligned} \]
</Proof>

<p>
	This is the precise form of the key idea at the end of the last chapter, with our sign conventions (other
	books use others; the content is the same). The last line of Figure 4.6.6 puts it to the test: it computes the cup product
	by front face × back face, without looking at a single crossing, and always lands on the same number as the count.
</p>

<p>
	The theorem holds in every dimension. On a closed oriented \(n\)-manifold, a closed oriented submanifold of dimension \(p\) has a
	Poincaré dual too, a class of degree \(n-p\): the submanifold is the “wall” of that class. The cup product of two such classes is
	dual, up to a sign convention, to the intersection of the two submanifolds, once they are in general position. In
	<Ref to="cohomology/characteristic-classes" /> the points where a vector field vanishes will turn out to be the dual of a class with
	a name of its own, the Euler class.
</p>

<p>
	Poincaré duality can also be phrased entirely in terms of intersections. The <dfn>intersection pairing</dfn>
	between \(H_k(M)\) and \(H_{n-k}(M)\) counts the intersections of a \(k\)-cycle with an \((n-k)\)-cycle, with signs, and
	it is <em>perfect</em>. With coefficients in a field this means that every nonzero class has a nonzero intersection number with some
	class of the complementary dimension. Over \(\Z\), once torsion is set aside, it means even more: a class that is not a multiple
	\(2x, 3x,\dots\) of another one has intersection number \(1\) with some class
	<Cite k="hatcher2002" loc="Proposition 3.38 and Corollary 3.39" /> (stated there with cup products). In other words, for every hole
	there is another hole, of the complementary dimension, that passes through it and gives it away.
</p>

<p>
	On a smooth manifold you can compute this pairing with an integral, as <Ref to="cohomology/de-rham" /> promised. Take two closed forms
	\(\alpha\) and \(\beta\) whose degrees add up to \(n\), and integrate their wedge product: \(\int_M\alpha\wedge\beta\). Duality says that
	a closed form \(\alpha\) that is not exact always has a partner \(\beta\) for which this integral is not zero. On the torus \(dx\) and
	\(dy\) are such partners, and the integral is the area of the square: \(\int_{T^2}dx\wedge dy=1\).
</p>

<h2 id="intersection-form">The intersection form and the signature</h2>

<p>
	When a manifold has even dimension \(n=2m\), its middle dimension is its own partner in the mirror. The classes of degree \(m\) pair
	with each other, and the cup product gives a square table of integers.
</p>

<Definition id="def-intersection-form" title="Intersection form">
	<p>
		For a closed oriented \(2m\)-manifold, the <dfn>intersection form</dfn> is the pairing
		\(Q(\alpha,\beta) = \ip{\alpha\smile\beta}{[M]}\) on \(H^m(M;\Z)\) (modulo torsion), written as a matrix in a basis. (The entry in row \(i\), column \(j\) is \(Q\) of the \(i\)-th and the \(j\)-th basis element, and for other elements one multiplies out the brackets. With the matrix \(\begin{pmatrix}0&1\\1&0\end{pmatrix}\), \(Q\) of \((x_1,x_2)\) and \((y_1,y_2)\) is \(x_1y_2 + x_2y_1\).) By <Term t="graded-commutativity">graded commutativity</Term> it is antisymmetric when \(m\) is odd and symmetric when \(m\) is even, and by
		Poincaré duality it is <dfn>unimodular</dfn>: its determinant is \(\pm1\).
	</p>
</Definition>

<p>
	For a surface (\(m=1\)) you have met it already: it is the multiplication table of Figure 4.5.6. The torus gives
	\(\left(\begin{smallmatrix}0&1\\-1&0\end{smallmatrix}\right)\), and the genus-\(g\) surface gives \(g\) copies of that block. For
	four-dimensional manifolds (\(m=2\)) the form is symmetric, and it is where the modern study of those spaces begins. Three examples:
</p>

<ul>
	<li>
		\(\CP^2\): \(H^2=\Z\), and \(Q=(1)\). The generator is dual to a complex projective line inside \(\CP^2\). Two different lines always meet in exactly one point: each is given by one equation in \(\C^3\), and two equations leave one complex line through the origin, which is one point of \(\CP^2\). The sign is always \(+1\), because multiplying by \(i\) gives every complex line its own anticlockwise. So a line and a copy of it moved aside meet once.
	</li>
	<li>
		\(S^2\times S^2\): \(H^2=\Z^2\), dual to the two spheres \(S^2\times\{\text{pt}\}\) and \(\{\text{pt}\}\times S^2\).
		They meet once, and each can be moved aside so that it does not meet its old self at all, so
		\(Q=\left(\begin{smallmatrix}0&1\\1&0\end{smallmatrix}\right)\).
	</li>
	<li>
		Reversing the orientation of \(\CP^2\) gives a manifold, usually written \(\overline{\CP^2}\), with \(Q=(-1)\).
	</li>
</ul>

<p>
	What can such a table tell us? Its size is only the Betti number \(b_2\). A finer number hides in the signs. Change the basis, allowing
	real coefficients, until the matrix is diagonal. The <dfn>signature</dfn> of the form is the number of positive entries on the
	diagonal minus the number of negative ones, and it is the same however you did it. (If you know eigenvalues: count their signs.)
	The matrix of \(\CP^2\) is diagonal already, and its signature is \(1\). For \(S^2\times S^2\), take the vectors \((1,1)\) and
	\((1,-1)\) as a new basis. The first gives \(Q=1\cdot1+1\cdot1=2\) with itself, the second gives \(-2\), and the two give \(0\) with each other. So the
	signature is \(1-1=0\).
</p>

<p>
	There is also the <em>parity</em> of the form. A form is <em>even</em> if \(Q(x,x)\) is an even number for every integer vector \(x\), and
	<em>odd</em> if not. Signature and parity together already tell many 4-manifolds with the same Betti numbers apart; the exercise “Forms
	that tell 4-manifolds apart” does it for one such pair.
</p>

<Remark title="Why 4-manifolds care">
	<p>
		Two results of the early 1980s put the intersection form at the centre of four-dimensional topology, and each won its author a
		Fields Medal. Michael Freedman showed in 1982 that a closed simply connected topological 4-manifold is determined, up to
		homeomorphism, by its intersection form together with one extra mod-2 invariant, and that every unimodular symmetric form
		occurs <Cite k="freedman1982" />.
	</p>
	<p>
		Simon Donaldson showed in 1983 that smooth manifolds are far more particular. Suppose such a manifold is smooth, and suppose its form is
		<em>definite</em>: \(Q(x,x)\) has the same sign for every \(x\neq0\). Then in a suitable basis, this time with integer coefficients only, the
		matrix of the form is plus or minus the identity <Cite k="donaldson1983" />.
	</p>
	<p>
		Between these two results lies a strange world. There is a form of rank eight, called the \(E_8\) form, that is definite and even. So
		no such basis turns its matrix into plus or minus the identity, whose form is odd. By Freedman’s theorem it is the form of a topological
		4-manifold. By Donaldson’s, that manifold has no smooth structure at all.
	</p>
	<p>
		The strangeness goes further. An older theorem of Vladimir Rokhlin rules the smooth structure out as well: if a closed simply connected
		4-manifold is smooth and its form is even, the signature is divisible by \(16\) <Cite k="rokhlin1952" />, and here it is \(\pm8\). And
		Andrew Casson showed in the 1980s that the manifold cannot even be triangulated. We only glimpse this world; it lies far beyond this
		book.
	</p>
</Remark>

<p>
	Which forms <em>do</em> occur for smooth 4-manifolds? For forms that are not definite, the answer is still unknown, and the open case
	concerns even forms, like that of \(S^2\times S^2\).
</p>

<Conjecture k="eleven-eighths">
	<p>
		The two numbers in the conjecture are old friends by now: \(b_2\) is the size of the matrix \(Q\), and \(\sigma\) is its signature. A
		smooth manifold, the conjecture says, cannot have a large signature without paying for it in extra homology.
	</p>
</Conjecture>

<History>
	<p>
		Henri Poincaré stated the symmetry of Betti numbers in his 1895 memoir <em>Analysis Situs</em> and tried to prove
		it there by intersecting cycles with one another <Cite k="poincare1895" />. Heegaard’s counterexample sent him back to the
		problem (<Ref to="homology/chains" />), and in 1899 he explained duality through the “reciprocal” subdivision, the dual cells
		of this chapter <Cite k="poincare1899" />. The formula \(D(\varphi) = [M]\frown\varphi\) had to wait for the cup and
		cap products of the late 1930s; it was Hassler Whitney who named the cap <Cite k="whitney1938" />.
	</p>
	<p>
		Gaston Darboux recalled that Poincaré drafted each memoir “all in one go, with only a few
		erasures, and did not return to what he had written”; John Stillwell, who translated the memoir and its
		supplements, advises reading them the same way, taking in “their general sweep without lingering too long
		over gaps and errors” <Cite k="poincare1895" />.
	</p>
</History>

<h2 id="boundaries-and-complements">Boundaries and complements: Lefschetz and Alexander</h2>

<p>
	Poincaré duality needs a closed manifold. It has two classical cousins that ask for less. One lets the manifold have
	a rim. The other looks at the space left over around a shape that sits inside a sphere.
</p>

<h3 id="lefschetz">Manifolds with boundary</h3>

<p>
	For a compact manifold \(M\) with boundary \(\partial M\), duality survives if one side of the mirror is taken
	<em>relative to the boundary</em>. <Term t="relative-homology">Relative homology</Term> \(H_k(M,\partial M)\) was introduced in
	<Ref to="homology/exact-sequences" />: its cycles are chains whose boundary lies in \(\partial M\), such as paths that start and end
	on the rim. Its cohomological twin uses cochains that vanish on every simplex of
	\(\partial M\): measurements that ignore the rim. They form the <dfn>relative cohomology</dfn>
	groups \(H^k(M,\partial M)\).
</p>

<Theorem label="Theorem (Lefschetz duality)">
	<p>
		For a compact orientable \(n\)-manifold \(M\) with boundary,
		\(H^k(M,\partial M;\Z)\cong H_{n-k}(M;\Z)\) and \(H^k(M;\Z)\cong H_{n-k}(M,\partial M;\Z)\).
		<Cite k="hatcher2002" loc="Theorem 3.43" />
	</p>
</Theorem>

<p>
	The annulus \(A\), a flat ring, shows both halves of the theorem at once, and the rule is the one you already know: a curve is
	matched with the fence along it. Start with the core circle \(C\), which runs round the middle of the ring and generates
	\(H_1(A)\). The fence along \(C\) stays away from the rim, so it is a measurement that ignores the rim: a class in
	\(H^1(A,\partial A)\). That class is the dual of \(C\). A path that crosses the ring from one rim to the other meets the fence once.
</p>

<p>
	For the other half, take a <em>rung</em> \(R\), a straight segment from the outer rim to the inner one. Its ends lie on the rim, so it
	is a relative cycle, and it generates \(H_1(A,\partial A)\). Its dual is the fence along it. That fence counts how many times a loop goes
	round the ring anticlockwise, and this is a class in \(H^1(A)\).
</p>

<Figure num="4.6.7" title="Lefschetz duality on the annulus" hint="Drag the ends of the path · switch to the other pairing · turn the rung">
	<AnnulusDuality />
	{#snippet caption()}
		Each curve (gold) is matched with the fence along it; the chevrons show which way of crossing counts \(+1\). The core circle \(C\) goes with
		its own fence, which never touches the rim, and tests a path between two points of the rim. The rung \(R\), read as a relative cycle, goes
		with the fence along the rung, and tests a loop. Move things as you like: the crossings (rose) move, the signed count does not, until
		the path changes rims or the loop goes round a different number of times.
	{/snippet}
</Figure>

<h3 id="alexander">Complements: knots in space</h3>

<p>
	Now take a shape \(K\) sitting inside a sphere \(S^n\) (think of \(S^3\) as ordinary space \(\R^3\) with one point at infinity added, by <Ref to="topology/manifolds" hash="stereographic">stereographic projection</Ref>) and ask about the space around it, the complement \(S^n\setminus K\). Its
	homology is determined by the cohomology of \(K\) alone, no matter how \(K\) is tangled up inside. In ordinary space it goes like this: the loops in the space around \(K\) are matched with the loops of \(K\), and the pieces of that space, after the first, with the cavities of \(K\).
</p>

<Theorem label="Theorem (Alexander duality)">
	<p>
		If \(K\) is a compact, locally contractible, nonempty subspace of \(S^n\) other than all of \(S^n\), then
		\(\tilde H_i(S^n\setminus K;\Z)\cong\tilde H^{n-i-1}(K;\Z)\) for every \(i\). (The tildes denote <Term t="reduced-homology">reduced</Term>
		(co)homology, which only changes degree \(0\).) <Cite k="hatcher2002" loc="§3.3, Alexander duality" />
	</p>
</Theorem>

<p>
	The words “locally contractible” rule out infinitely wild sets. A knot tied from finitely many arcs is fine, and so is a surface built
	from finitely many triangles, or any other finite complex. And reduced cohomology is made like reduced homology:
	\(\tilde H^0(K)\) has one \(\Z\) less than \(H^0(K)\), so it is zero for a shape in one piece. We do not prove the theorem here. Why the two degrees \(i\) and \(n-i-1\) should add up to \(n-1\) is explained in a box at the end of this section.
</p>

<p>
	With this theorem we can keep a promise from the first pages of the book. In <Ref to="prelude/shape-of-a-question" /> we measured
	shapes with necklaces and plugs: \(b_1\) was the number of necklaces you could thread onto the shape, \(b_2\) the number of plugs you
	needed to inflate it. But necklaces and plugs are not part of the shape. They live in the space around it. Why should they tell the truth
	about the shape itself?
</p>

<p>
	Let \(K\) be the shape, sitting in \(S^3\). A necklace is a loop in the space around \(K\), so to count independent necklaces is to find
	the rank of \(H_1(S^3\setminus K)\). Alexander duality says that this group is \(H^1(K)\), and its rank is \(b_1(K)\). Every plug
	belongs to a cavity, a piece of the outside that \(K\) shuts in. So to count plugs is to count the pieces of \(S^3\setminus K\)
	beyond the first one, and that is the rank of \(\tilde H_0(S^3\setminus K)\). Alexander duality says that this group is \(H^2(K)\),
	and its rank is \(b_2(K)\). For the swimming ring, a hollow torus, \(H^1=\Z^2\) and \(H^2=\Z\): two necklaces and one plug. The
	necklaces hang in the space outside, but what they count belongs to the shape.
</p>

<p>Three more examples show how far the theorem reaches.</p>

<ul>
	<li>
		<strong>Curves in the plane.</strong> A circle \(C\) drawn in \(S^2\) (the plane with a point at infinity), however
		wiggly, has \(\tilde H_0(S^2\setminus C)\cong\tilde H^1(C)=\Z\). One \(\Z\) in reduced \(H_0\) means two pieces: an inside and
		an outside. This is the <Term t="jordan-curve-theorem">Jordan curve theorem</Term>, stated in
		<Ref to="homology/invariance" hash="thm-jordan" /> and proved in <Ref to="homology/exact-sequences" hash="jordan-curve" />.
	</li>
	<li>
		<strong>No Klein bottle in space.</strong> Suppose a Klein bottle \(K\) did sit in ordinary space without crossing itself. Then it
		would sit in \(S^3\) too, and duality would give \(\tilde H_0(S^3\setminus K)\cong\tilde H^2(K;\Z)=\Z/2\), the group we found in
		<Ref to="cohomology/cohomology-groups" hash="torsion-moves-up" />. But \(\tilde H_0\) does nothing but count pieces: one \(\Z\) for
		each piece after the first. The space around \(K\) can have one piece, or two, or three; it cannot have “one piece and a
		\(\Z/2\)”. So there is no such \(K\), and <Ref to="topology/gluing" hash="thm-no-embedding" /> has the algebraic proof it promised.
		The projective plane, whose \(H^2\) is \(\Z/2\) as well, is shut out in the same way.
	</li>
	<li>
		<strong>Knots in space.</strong> A knot \(K\) is a circle embedded in \(S^3\). Then
		\(H_1(S^3\setminus K)\cong H^1(K)=H^1(S^1)=\Z\). Every knot complement has the first homology of a circle,
		generated by a small loop around the knot’s strand, its <Term t="knot-meridian">meridian</Term>. <Ref to="homology/knots" />
		proved this with Mayer–Vietoris; Alexander duality says why it had to be so. The homology of the complement depends
		only on the cohomology of the knot, and as a space every knot is just a circle.
	</li>
</ul>

<p>
	A loop \(\gamma\) in the complement of a knot is therefore homologous to some multiple \(n\mu\) of the meridian \(\mu\), and the number
	\(n\) is the <Term t="linking-number">linking number</Term> of \(\gamma\) with \(K\): how many times \(\gamma\) winds around the
	knot. Carl Friedrich Gauss wrote down an integral formula for it in a brief diary note dated 22 January 1833, which stayed unknown until
	it was printed in his collected works in 1867 <Cite k="ricca-nipoti2011" />. The figure below computes that integral numerically.
</p>

<p>
	Where is the fence? The group \(H^1(S^3\setminus K)\cong\Z\) is generated by the measurement “linking number with \(K\)”, and a
	measurement of degree \(1\) should have a fence. In three dimensions a curve makes a poor fence, since a loop can slip
	round it. The fence has to be a whole <em>surface</em>. Here it is a <Term t="seifert-surface">Seifert surface</Term>, an oriented surface whose boundary is
	the knot. Seifert’s algorithm (<Ref to="homology/knots" hash="seifert-surfaces" />) builds one for every knot <Cite k="seifert1935" />.
	For the unknot it is a disk, and the linking number of a loop is the signed number of times it pierces the disk.
</p>

<Figure num="4.6.8" title="Loops around a knot" hint="Drag γ along the knot · drag elsewhere to rotate · pick a knot and a loop">
	<KnotLink />
	{#snippet caption()}
		The complement of any knot has \(H_1\cong\Z\), generated by a meridian \(\mu\). The class of a loop is its linking
		number with the knot, computed here by the Gauss linking integral: \(1\) for a meridian, \(2\) for a loop going
		twice around the strand, \(0\) for a loop that does not link. Drag the loop along the knot: its class does not
		change. For the unknot, the glassy disk is a fence for the class “linking number”: the signed piercings (rose) agree with
		the integral, even for the loop that goes through the disk and comes back.
	{/snippet}
</Figure>

<Remark title="Duality explains the blindness">
	<p>
		Alexander duality cuts both ways: since \(H_*(S^3\setminus K)\) depends only on \(H^*(K)\), the homology of the
		complement can never distinguish a trefoil from an unknot. That is the blindness <Ref to="homology/knots" /> ran into,
		and the reason knot theorists turned to the knot group, to the homology of covering spaces, which gives Alexander’s own
		1928 polynomial <Cite k="alexander1928" />, and eventually to Khovanov homology.
	</p>
</Remark>

<Intuition title="Why the dimensions add up to n − 1">
	<p>
		In Alexander duality the degrees \(i\) and \(n-i-1\) add up to \(n-1\), not \(n\). Picture a knot in 3-space. The
		knot is 1-dimensional, and the loop that detects it is also 1-dimensional: \(1+1=2=3-1\). The missing dimension is what makes
		linking possible. A loop and a surface, with \(1+2=3\), have just enough dimensions to meet in single points. A loop and a knot are one dimension short of that, so
		they need not meet, but they can still catch hold of each other.
	</p>
	<p>
		The same thing happens on a circle, with points in place of loops. Put two gold points and two teal points on it, alternately: gold,
		teal, gold, teal. You cannot bring the two gold points together without pushing one of them through a teal point. The two pairs are
		linked, and \(0+0=1-1\).
	</p>
</Intuition>

<p>
	Duality looks at the whole manifold at once. Usually nobody has that view. A hiker sees one valley, a chart covers one stretch of coast,
	a sensor hears only its neighbours. In <Ref to="cohomology/sheaves" /> we shall know a space only through small overlapping pieces like
	these, and ask how much of the whole can be read off the overlaps.
</p>

<h2 id="exercises">Exercises</h2>

<Exercise level={1} title="A mystery 3-manifold">
	<p>
		A closed orientable 3-manifold is connected and has \(b_1=2\). What are \(b_0,b_2,b_3\) and \(\chi\)?
	</p>
	{#snippet solution()}
		<p>
			The manifold is connected, so \(b_0=1\), and duality gives \(b_3=b_0=1\) and \(b_2=b_1=2\). So the Betti numbers are \(1,2,2,1\) and
			\(\chi = 1-2+2-1=0\), as it must be in odd dimension.
		</p>
	{/snippet}
</Exercise>

<Exercise level={1} title="Duals of the Platonic solids">
	<p>
		The surface of a cube has \(8\) vertices, \(12\) edges and \(6\) square faces. Describe its dual cell decomposition:
		how many dual vertices, edges and faces, and what do the dual faces look like? What is the dual of the
		tetrahedron?
	</p>
	{#snippet solution()}
		<p>
			The construction works with squares just as it does with triangles. There are \(6\) dual vertices (one per square), \(12\) dual
			edges and \(8\) dual faces (one per vertex). Each vertex of the cube touches three squares, so each dual face is a triangle: the
			dual of the cube is the octahedron. The tetrahedron (\(4\) vertices, \(6\) edges, \(4\) faces, three triangles at each vertex) is
			its own dual. These are Kepler’s weddings of Figure 4.6.2.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Intersections on the torus">
	<p>
		Compute \((1,2)\cdot(3,1)\) and \((3,1)\cdot(1,2)\). Show that \((p,q)\cdot(p,q)=0\) for every class, both from the
		formula and by a picture.
	</p>
	{#snippet solution()}
		<p>
			\((1,2)\cdot(3,1) = 1\cdot1-3\cdot2 = -5\), and \((3,1)\cdot(1,2)=3\cdot2-1\cdot1 = 5\). The formula gives
			\(pq-pq=0\). In a picture, a straight \((p,q)\) curve and a parallel copy of it (the same line moved sideways) never
			meet.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Is the Klein bottle a counterexample?">
	<p>
		The Klein bottle has rational Betti numbers \(1,1,0\). Explain why this does not contradict Poincaré duality, and
		check the \(\Z/2\) version of the theorem for it.
	</p>
	{#snippet solution()}
		<p>
			The integral and rational versions of the theorem require an orientable manifold, and the Klein bottle is not
			orientable. The \(\Z/2\) version applies to every closed manifold. The mod-2 groups of the Klein bottle \(K\), in homology and in
			cohomology alike, are \(\Z/2,\ (\Z/2)^2,\ \Z/2\). They read the same backwards, so
			\(H^k(K;\Z/2)\cong H_{2-k}(K;\Z/2)\) for \(k=0,1,2\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Why χ = 0 in odd dimensions">
	<p>
		Write out the cancellation in \(\chi=\sum_k(-1)^kb_k\) for a closed 5-manifold. Why does the argument fail for a
		closed 4-manifold, and what is \(\chi(\CP^2)\)?
	</p>
	{#snippet solution()}
		<p>
			For \(n=5\): \(\chi = (b_0-b_5) - (b_1-b_4) + (b_2-b_3) = 0\), because duality makes each bracket zero. For \(n=4\) the terms
			for \(k\) and \(4-k\) have the <em>same</em> sign, so they add instead of cancelling, and the middle term \(b_2\) has no
			partner. For \(\CP^2\), \(\chi=1-0+1-0+1=3\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Two circles in space">
	<p>
		Use Alexander duality to compute the reduced homology of the complement of two disjoint circles \(K\) in \(S^3\)
		(linked or not). Interpret each group.
	</p>
	{#snippet solution()}
		<p>
			Here \(n=3\), so \(\tilde H_i(S^3\setminus K)\cong\tilde H^{2-i}(K)\). The space \(K\) has two components, so
			\(\tilde H^0(K)=\Z\), and \(H^1(K)=\Z^2\). Hence \(\tilde H_0=\tilde H^2(K)=0\) (the complement is connected),
			\(H_1=H^1(K)=\Z^2\) (one meridian around each circle), and \(H_2=\tilde H^0(K)=\Z\) (the surface of a thin tube around
			one circle, with that circle inside and the other outside). Notice the answer is the same whether the circles are linked or not. The cup product sees more: the
			measurements “linking number with the first circle” and “linking number with the second” have product zero exactly when the
			circles have linking number zero (<Ref to="cohomology/cup-product" hash="intersections" />).
		</p>
	{/snippet}
</Exercise>

<Exercise level={3} title="Forms that tell 4-manifolds apart">
	<p>
		The manifolds \(S^2\times S^2\) and \(\CP^2\#\overline{\CP^2}\) (the <Term t="connected-sum">connected sum</Term> of \(\CP^2\) and its mirror image)
		both have Betti numbers \(1,0,2,0,1\). Their intersection forms are \(\left(\begin{smallmatrix}0&1\\1&0\end{smallmatrix}\right)\)
		and \(\left(\begin{smallmatrix}1&0\\0&-1\end{smallmatrix}\right)\). Show that no change of basis turns one form into
		the other, and conclude that the two manifolds are not <Term t="homotopy-equivalence">homotopy equivalent</Term>.
	</p>
	{#snippet hint()}
		<p>Look at the numbers \(Q(x,x)\) for integer vectors \(x\).</p>
	{/snippet}
	{#snippet solution()}
		<p>
			For the first form, \(Q(x,x) = 2x_1x_2\) is always even. For the second, \(Q((1,0),(1,0)) = 1\) is odd. A change of
			basis over \(\Z\) replaces \(x\) by another integer vector but does not change the set of values \(Q(x,x)\), so an
			“even” form cannot become an “odd” one. A homotopy equivalence would induce an isomorphism of cohomology rings
			preserving the fundamental class up to sign, hence an equivalence of the forms up to sign, and \(-Q\) is even exactly
			when \(Q\) is. So the manifolds are not homotopy equivalent. (Both forms have signature \(0\); evenness is what tells
			them apart.)
		</p>
	{/snippet}
</Exercise>

<Exercise level={3} title="Lefschetz duality on the annulus">
	<p>
		Let \(A\) be an annulus. Compute \(H_1(A)\), \(H^1(A,\partial A)\), \(H^1(A)\) and \(H_1(A,\partial A)\) from Lefschetz duality and
		the fact that \(A\) <Term t="deformation-retraction">deformation retracts</Term> onto a circle. Describe a generator of each by a picture.
	</p>
	{#snippet solution()}
		<p>
			\(A\simeq S^1\), so \(H_1(A)=\Z\) (the core circle) and \(H^1(A)=\Z\) (the measurement counting how often you go
			around, whose fence is a radial rung). Lefschetz duality with \(n=2\) gives \(H^1(A,\partial A)\cong H_1(A)=\Z\),
			generated by a fence that avoids the rim: a circle parallel to the core, which every path straight across the ring meets once.
			It also gives \(H_1(A,\partial A)\cong H^1(A)=\Z\), generated by the rung, read as a path from one rim to the other. This is
			Figure 4.6.7.
		</p>
	{/snippet}
</Exercise>

<h2 id="summary">Summary</h2>

<Recap>
	<ul>
		<li>
			A closed, connected, orientable \(n\)-manifold has a fundamental class \([M]\in H_n(M;\Z)\cong\Z\): all top simplices, coherently
			oriented. Every closed manifold has one mod 2.
		</li>
		<li>
			The dual cell decomposition trades each \(k\)-simplex for an \((n-k)\)-cell that crosses it once; it reverses the face
			relation and turns coboundary maps into boundary maps (up to sign).
		</li>
		<li>
			Poincaré duality: \(H^k(M;\Z)\cong H_{n-k}(M;\Z)\) for closed orientable \(M\), and \(H^k(M;\Z/2)\cong H_{n-k}(M;\Z/2)\) for
			every closed \(M\). The map is the cap product with the fundamental class, \(D(\varphi)=[M]\frown\varphi\).
		</li>
		<li>
			Consequences: \(b_k=b_{n-k}\); \(H_n\cong\Z\); \(\chi(M)=0\) in odd dimensions; torsion pairs up too, with a shift of one.
		</li>
		<li>
			On a surface, the Poincaré dual of a loop is its fence; intersection numbers count signed crossings, and
			\(\ip{\mathrm{PD}[C_1]\smile\mathrm{PD}[C_2]}{[M]}=C_1\cdot C_2\). On the torus, \((p_1,q_1)\cdot(p_2,q_2)=p_1q_2-p_2q_1\).
		</li>
		<li>
			In dimension \(4\), the cup product on \(H^2\) is the intersection form; its signature and parity are powerful
			invariants of 4-manifolds.
		</li>
		<li>
			Lefschetz duality handles boundaries (\(H^k(M,\partial M)\cong H_{n-k}(M)\)); Alexander duality handles complements
			(\(\tilde H_i(S^n\setminus K)\cong\tilde H^{n-i-1}(K)\)). It explains why necklaces and plugs count correctly and why no Klein bottle
			fits in \(\R^3\). Every knot complement has \(H_1\cong\Z\), generated by a meridian, and the class of a loop is its linking number.
		</li>
	</ul>
</Recap>

<h2 id="further-reading">Further reading</h2>

<FurtherReading items={reading} />
