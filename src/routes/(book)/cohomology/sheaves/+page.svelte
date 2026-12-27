<script lang="ts">
	import Epigraph from '$lib/components/prose/Epigraph.svelte';
	import Ahead from '$lib/components/prose/Ahead.svelte';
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
	import Figure from '$lib/components/prose/Figure.svelte';
	import Term from '$lib/components/prose/Term.svelte';
	import Ref from '$lib/components/prose/Ref.svelte';
	import FurtherReading from '$lib/components/prose/FurtherReading.svelte';
	import Cite from '$lib/components/prose/Cite.svelte';
	import HikersRing from '$lib/figures/cohomology/sheaves/HikersRing.svelte';
	import CoverNerve from '$lib/figures/cohomology/sheaves/CoverNerve.svelte';
	import SphereCovers from '$lib/figures/cohomology/sheaves/SphereCovers.svelte';
	import CechCircle from '$lib/figures/cohomology/sheaves/CechCircle.svelte';
	import RestrictionMaps from '$lib/figures/cohomology/sheaves/RestrictionMaps.svelte';
	import BoundedGluing from '$lib/figures/cohomology/sheaves/BoundedGluing.svelte';
	import BranchSurface from '$lib/figures/cohomology/sheaves/BranchSurface.svelte';
	import MobiusOrientation from '$lib/figures/cohomology/sheaves/MobiusOrientation.svelte';
	import TribarCocycle from '$lib/figures/cohomology/sheaves/TribarCocycle.svelte';
	import TribarEye from '$lib/figures/cohomology/sheaves/TribarEye.svelte';
	import GraphSheaf from '$lib/figures/cohomology/sheaves/GraphSheaf.svelte';

	const reading = [
		{
			title: 'Sheaf Theory through Examples',
			author: 'Daniel Rosiak (MIT Press, 2022)',
			url: 'https://doi.org/10.7551/mitpress/12581.001.0001',
			note: 'The gentlest book-length introduction: you meet sheaves through colourings, data, chess and music before any formalism. Open access.',
			kind: 'book' as const,
			free: true
		},
		{
			title: 'Sheaves, Cosheaves and Applications',
			author: 'Justin Curry (PhD thesis, 2014)',
			url: 'https://arxiv.org/abs/1303.3255',
			note: 'Where cellular sheaves on graphs and cell complexes are developed as a computational tool for data, networks and sensors. Graduate level, but the early chapters are very readable.',
			kind: 'paper' as const,
			free: true
		},
		{
			title: 'Toward a Spectral Theory of Cellular Sheaves',
			author: 'Jakob Hansen and Robert Ghrist (J. Appl. Comput. Topology, 2019)',
			url: 'https://arxiv.org/abs/1808.01513',
			note: 'Clean definitions of cellular sheaves, the sheaf Laplacian, and the heat flow that settles on global sections: the mathematics behind the coffee prices of our last figure.',
			kind: 'paper' as const,
			free: true
		},
		{
			title: 'Elementary Applied Topology',
			author: 'Robert Ghrist (2014)',
			url: 'https://www2.math.upenn.edu/~ghrist/notes.html',
			note: 'Chapter 9 is a lively, picture-rich tour of cellular sheaves and their cohomology, with applications to flows, network coding and sampling. Undergraduate to graduate level; chapters can be downloaded from the author’s page.',
			kind: 'book' as const
		},
		{
			title: 'Coverage in sensor networks via persistent homology',
			author: 'Vin de Silva and Robert Ghrist (Algebr. Geom. Topol. 7, 2007)',
			url: 'https://doi.org/10.2140/agt.2007.7.339',
			note: 'How to be sure that sensors cover a region when all you know is who can hear whom: nerves and homology at work. Research level, open access.',
			kind: 'paper' as const,
			free: true
		},
		{
			title: 'On the Cohomology of Impossible Figures',
			author: 'Roger Penrose (Structural Topology 17, 1991; reprinted in Leonardo 25, 1992)',
			url: 'https://doi.org/10.2307/1575844',
			note: 'Penrose’s own short paper: impossible figures as Čech cohomology classes with coefficients in the positive real numbers. After this chapter you can read it.',
			kind: 'paper' as const
		},
		{
			title: 'The Topology of Impossible Spaces',
			author: 'Tony Phillips (AMS Feature Column, October 2014)',
			url: 'https://www.ams.org/publicoutreach/feature-column/fc-2014-10',
			note: 'A careful, illustrated walk through Penrose’s argument with the distance ratios d₁₂, d₂₃, d₃₁. (The column prints the year of Penrose’s paper as 1961; it is 1991.)',
			kind: 'web' as const,
			free: true
		},
		{
			title: 'Obstructions to Reality: Torsors & Visual Paradox',
			author: 'Robert Ghrist and Zoe Cooperband (2025)',
			url: 'https://arxiv.org/abs/2507.01226',
			note: 'A gallery of impossible staircases on cylinders, Möbius bands, tori and Klein bottles, classified by sheaf cohomology.',
			kind: 'paper' as const,
			free: true
		},
		{
			title: 'Differential Forms in Algebraic Topology',
			author: 'Raoul Bott and Loring Tu (Springer GTM 82, 1982)',
			url: 'https://doi.org/10.1007/978-1-4757-3951-0',
			note: 'The classic route from good covers and the Čech–de Rham complex to de Rham’s theorem and characteristic classes. First-year graduate level; chapter II is the reference for this chapter.',
			kind: 'book' as const
		},
		{
			title: 'Leray in Oflag XVIIA: the origins of sheaf theory, sheaf cohomology, and spectral sequences',
			author: 'Haynes Miller (Gazette des Mathématiciens, 2000)',
			url: 'https://math.mit.edu/~hrm/papers/ss.pdf',
			note: 'How sheaves were born in a prisoner-of-war camp, told by a topologist with help from Armand Borel, Pierre Cartier and Jean-Pierre Serre. Part history, part mathematics; readable after this chapter.',
			kind: 'paper' as const,
			free: true
		},
		{
			title: 'Contextuality, Cohomology and Paradox',
			author: 'Samson Abramsky, Rui Soares Barbosa, Kohei Kishida, Raymond Lal, Shane Mansfield (2015)',
			url: 'https://arxiv.org/abs/1502.03097',
			note: 'For the adventurous: the same obstructions, from local to global, detect “contextuality” in quantum mechanics and paradoxes in logic.',
			kind: 'paper' as const,
			free: true
		}
	];
</script>

<Epigraph
	author="Jean Leray"
	source="in M. Schmidt, Hommes de science (1990), p. 166, as quoted by Haynes Miller (2000); translated from the French"
	>These notions were poorly received in America when they were published. It was too difficult. Mathematical Reviews asked,
	‘What can this be used for?’ Henri Cartan and Jean-Pierre Serre showed what it is used for!</Epigraph
>

<p class="lead">
	An atlas of the Earth is a book of flat maps. Every page is perfectly trustworthy, and where two pages overlap they agree.
	Yet no single flat page can show the whole globe without tearing it. Local truth, global impossibility.
</p>

<p>
	The last chapter looked at a whole manifold at once. In this one we never see more than a page at a time. The tension
	between <em>local</em> and <em>global</em> has followed us through the whole of Part IV: in <Ref
		to="cohomology/cochains"
	/> a staircase looked fine around every corner, and yet no heights could produce it; in <Ref to="cohomology/de-rham" /> the
	angle around the origin was a perfectly good function near every point of the punctured plane, but not on the plane as a
	whole. Both times, cohomology measured how the local pieces failed to fit together.
</p>

<p>
	Now we turn this theme into a definition. We describe a space by the small pieces that <em>cover</em> it, and we describe data
	by how they live on those pieces. Then we ask the overlaps, and nothing but the overlaps, whether the pieces can be glued.
</p>

<Ahead>
	<p>
		One question runs through the chapter: <em>when do local pieces of data fit together into one global piece?</em> We shall
		answer it with three tools. The <strong>nerve</strong> of a cover turns a pattern of overlapping pieces into a simplicial
		complex with the same holes. <strong>Čech cohomology</strong> finds the cohomology groups you already know by looking only
		at the overlaps. And <strong>sheaves</strong> let the data be nearly anything that can be cut down to a smaller piece:
		heights, square roots, orientations, depths, prices. One and the same kind of cohomology class will then say why each of
		them can fail to glue. In the next chapter (<Ref to="cohomology/characteristic-classes" />) this bookkeeping sorts out
		twisted families of vector spaces, from the Möbius band to the magnetic monopole.
	</p>
</Ahead>

<h2 id="local-and-global">Local pieces, global questions</h2>

<p>
	Imagine a ridge trail that runs in a ring around a crater lake, and three hikers who split it between them. Each carries an
	altimeter that nobody has calibrated: it measures differences in height correctly, but from an arbitrary zero of its own. So
	each hiker can draw a perfect height profile of her own stretch of trail, but her numbers mean “metres above <em>my</em>
	zero”.
</p>

<p>
	Their stretches overlap a little, so on each shared bit of trail two hikers can compare readings. “On our common stretch
	your numbers are always 40 higher than mine.” Since both altimeters measure differences correctly, the offset between
	two readings is the same all along a shared stretch: it is a single number per overlap. Now the question:
</p>

<Question>
	<p>
		Can the three hikers agree on <em>one</em> zero? In other words, can they shift their readings so that all three profiles
		join into a single, consistent height map of the whole ring?
	</p>
</Question>

<Figure num="4.7.1" title="Three hikers, three zeros" hint="Slide a hiker’s zero · line the profiles up · then try the drifting altimeter">
	<HikersRing />
	{#snippet caption()}
		The profile that each hiker drew floats above her own stretch of the trail, at the height her altimeter reads. The bars
		show how much higher the next hiker’s numbers run, walking the way the arrows point. Raising a hiker’s zero slides
		her whole profile down: one of her two bars grows, the other shrinks, and the sum of the three stays what it was.
	{/snippet}
</Figure>

<p>
	Try it with numbers. Walk once round the ring, and each time you pass from one hiker’s stretch into the next, note how
	much higher the new hiker’s numbers run: say \(+40\), then \(+25\), then \(-65\). These add up to zero, and that settles
	it. Leave the first hiker’s zero alone, and the other two have no choice. The second must move her zero up by \(40\) metres,
	which makes all her readings \(40\) smaller, and the third must move hers up by \(40 + 25 = 65\). Now all three gaps are closed.
</p>

<p>
	Next, suppose that the third altimeter loses height while its owner walks alone, so that the last offset comes out as
	\(-35\). The offsets now add up to \(40 + 25 - 35 = 30\), and not to \(0\). Stitch the profiles together as you walk, and by
	the time you are back where you started, the stitched profile lies \(30\) metres below its own beginning: the trail has
	become an Escher staircase, descending for ever (climbing, if you walk the other way) and yet returning to its start.
</p>

<p>
	No shifting of zeros can help. Moving one hiker’s zero raises one of her two offsets and lowers the other by the same amount,
	so the sum around the ring never changes. This is the gradient test of <Ref to="cohomology/cochains" />: numbers on the
	edges of a loop come from heights if and only if their sum around the loop is zero.
</p>

<p>The example has three ingredients, and each will get a section of its own, in this order.</p>

<ol>
	<li>
		<strong>A space covered by overlapping pieces:</strong> the ring, covered by three stretches of trail. This is an
		<em>open cover</em>, and the pattern of overlaps is recorded by its <em>nerve</em>.
	</li>
	<li>
		<strong>Bookkeeping that decides whether local data fit together:</strong> the offsets, and their sum around the ring. This
		is <em>Čech cohomology</em>.
	</li>
	<li>
		<strong>Data on the pieces, which can be compared on the overlaps:</strong> height profiles, which can be cut down to
		shorter stretches. This is a <em>sheaf</em>.
	</li>
</ol>

<KeyIdea>
	<p>
		Cohomology measures the failure of local solutions to glue into a global one. Zero means “everything glues”. A nonzero
		class is a proof that they cannot be glued, and a proof you can compute.
	</p>
</KeyIdea>

<h2 id="covers-and-nerves">Covers and their nerves</h2>

<h3>Open covers</h3>

<p>
	Recall from <Ref to="topology/spaces" /> that the <Term t="open-set">open sets</Term> of a space are the sets that contain
	a little elbow room around each of their points: an open interval of the line, an open disk in the plane, an open arc of
	a circle (an arc without its two endpoints). Open sets are the natural “pieces” of a space because they have no hard
	edges, and where two of them overlap, the overlap is again open.
</p>

<Definition title="Open cover" id="def-open-cover">
	<p>
		An <dfn>open cover</dfn> of a space \(X\) is a family \(\mathcal U = \{U_i\}_{i \in I}\) of open subsets of \(X\)
		whose union is all of \(X\): every point lies in at least one \(U_i\). The sets \(U_i\) are the <em>pieces</em> of the
		cover; \(I\) is a set of labels, usually \(\{0, 1, \dots, n\}\).
	</p>
</Definition>

<Notation>
	<p>
		We shorten intersections by stringing indices together:
		\[ U_{ij} = U_i \cap U_j, \qquad U_{ijk} = U_i \cap U_j \cap U_k, \]
		and in general \(U_{i_0 i_1 \cdots i_p} = U_{i_0}\cap U_{i_1}\cap\cdots\cap U_{i_p}\). Read \(U_{ij}\) aloud as
		“U i j, the overlap of \(U_i\) and \(U_j\)”.
	</p>
</Notation>

<p>Some covers we will use again and again:</p>
<ul>
	<li>
		The circle covered by <strong>three open arcs</strong>, each a bit more than a third of the circle, so that
		neighbouring arcs overlap in a short arc and no point lies in all three.
	</li>
	<li>
		The sphere covered by <strong>two caps</strong>: everything except the south pole, and everything except the north
		pole. They overlap in a wide band around the equator.
	</li>
	<li>
		A region of the plane covered by <strong>disks</strong>. Think of the ranges of radio sensors scattered over a field.
	</li>
	<li>
		A manifold covered by the domains of its <Term t="chart">charts</Term> (<Ref to="topology/manifolds" />): an atlas is
		an open cover with a coordinate system on each piece.
	</li>
</ul>

<h3>The nerve</h3>

<p>
	A cover is a lot of information. We can throw almost all of it away and keep only the <em>pattern of overlaps</em>. You did
	this once in <Ref to="homology/persistence" />, for disks around data points; now the pieces may have any shape. Draw one dot
	for each piece. Join two dots by an edge if the two pieces overlap. Fill in a triangle whenever three pieces have a point in
	common, a solid tetrahedron whenever four do, and so on.
</p>

<Definition title="Nerve of a cover" id="def-nerve">
	<p>
		The <dfn>nerve</dfn> \(N(\mathcal U)\) of a cover \(\mathcal U = \{U_i\}_{i\in I}\) is the <Term
			t="abstract-simplicial-complex">abstract simplicial complex</Term
		> whose vertices are the labels \(i \in I\), and in which a set of labels \(\{i_0, \dots, i_p\}\) spans a
		\(p\)-simplex exactly when
		\[ U_{i_0 i_1 \cdots i_p} = U_{i_0}\cap U_{i_1} \cap\cdots\cap U_{i_p} \neq \varnothing. \]
	</p>
</Definition>

<p>
	Why is this a simplicial complex (<Ref to="topology/simplicial-complexes" />)? The one rule to check is that every face
	of a simplex is again a simplex. If some point lies in all of \(U_{i_0}, \dots, U_{i_p}\), it certainly lies in any
	smaller selection of them. So every subset of a simplex spans a simplex, and that is all we need.
</p>

<Example title="Nerves of familiar covers">
	<p>
		<strong>Three arcs on a circle.</strong> Each pair overlaps, but no point lies in all three. So the nerve has three
		vertices, three edges, and no triangle: a hollow triangle, which is a circle!
	</p>
	<p>
		<strong>Two caps on a sphere.</strong> Two vertices, joined by one edge (the caps overlap). That nerve is a segment,
		which has no holes at all, while the sphere has a cavity. Hold on to your suspicion: we will see in a moment what went
		wrong.
	</p>
	<p>
		<strong>Three disks with a common point.</strong> Three vertices, three edges and a filled triangle: a solid triangle,
		with no holes.
	</p>
</Example>

<Figure num="4.7.2" title="A cover and its nerve" hint="Drag the disks · change their range · add or remove sensors">
	<CoverNerve />
	{#snippet caption()}
		Each disk is a piece of the cover. The nerve is drawn on top: a gold dot for each disk, an edge for each overlap, and a
		shaded triangle for each triple overlap. Rose regions are holes in the covered area. Move the disks: every time a hole
		opens or closes, \(b_1\) of the nerve changes with it.
	{/snippet}
</Figure>

<p>
	Play with the figure. Pull one disk out of the ring and the hole opens to the outside: the cycle of edges breaks
	and \(b_1\) drops to zero. Push the disks together until three of them share a point and a gold triangle appears, filling
	in a little loop of the nerve before it can be counted as a hole. In the readout, the number of holes is computed directly
	from the shape of the covered region, and \(b_1\) from the nerve alone. The two always agree, and there is a theorem behind it.
</p>

<h3>The nerve theorem</h3>

<p>
	For the agreement to be guaranteed, the pieces and their overlaps must themselves have no holes. Recall from <Ref
		to="topology/homotopy"
	/> that a space is <Term t="contractible">contractible</Term> if it can be shrunk continuously to a point: disks, intervals,
	arcs and convex sets are contractible; circles, annuli and spheres are not.
</p>

<Definition title="Good cover" id="def-good-cover">
	<p>
		An open cover is <dfn>good</dfn> if every nonempty finite intersection \(U_{i_0\cdots i_p}\) of its pieces is
		contractible. (Bott and Tu’s book, the standard reference, asks a little more for covers of manifolds: every
		nonempty finite intersection should look like a copy of \(\R^n\). For our purposes contractible is what matters.)
	</p>
</Definition>

<Theorem label="Theorem (the nerve theorem)" id="thm-nerve">
	<p>
		If \(\mathcal U\) is a good open cover of a reasonable space \(X\) (any manifold, any simplicial complex and any
		subset of \(\R^n\) qualifies), then the nerve \(N(\mathcal U)\) is <Term t="homotopy-equivalence"
			>homotopy equivalent</Term
		> to \(X\). In particular \(N(\mathcal U)\) and \(X\) have the same homology and cohomology groups.
	</p>
</Theorem>

<p>
	You met a first version of this in <Ref to="homology/persistence" />: the Čech complex of a point cloud is the nerve of the
	disks around the points. Disks are convex, so every intersection of disks is convex, and therefore contractible. Here the
	pieces need not be disks, and the space need not sit in \(\R^n\).
</p>

<p>
	The word “reasonable” has a precise meaning, <em>paracompact</em>, and <Cite k="hatcher2002" loc="Cor. 4G.3" text /> proves
	the theorem in that generality; versions of it go back to Jean Leray in the 1940s and to Karol Borsuk <Cite
		k="borsuk1948"
	/>. We will not prove it here, but the idea is easy to believe. If every piece and every overlap is a featureless blob, then
	the only way for the space to have a hole is that the pieces are arranged <em>around</em> it. And the arrangement is what the
	nerve records.
</p>

<Warning title="The hypothesis matters">
	<p>
		For the two caps on the sphere, the overlap is a band around the equator, which contains a loop that cannot be shrunk:
		the cover is not good. Its nerve is a segment, which is contractible, and the sphere is not. The theorem says nothing here,
		and indeed its conclusion would be wrong.
	</p>
	<p>
		A good cover of the sphere needs more pieces. Draw a tetrahedron on the sphere and thicken its four faces a little. Any
		three of them meet near a corner, but no point is near all four, so the nerve is the hollow tetrahedron: a sphere, as it
		should be. (The exercise “Covering the sphere” checks the details.)
	</p>
</Warning>

<Figure num="4.7.3" title="Two covers of the sphere" hint="Pull the pieces apart · switch the cover · drag to rotate">
	<SphereCovers />
	{#snippet caption()}
		Pull the pieces apart and the nerve appears between them. Two caps overlap in a band, and the band holds a loop (rose)
		that cannot shrink, so the cover is not good: its nerve is a mere segment. Four enlarged faces of a tetrahedron form a
		good cover, and their nerve is a hollow tetrahedron, which is a sphere again.
	{/snippet}
</Figure>

<h3>Holes in sensor networks</h3>

<p>
	Scatter cheap radio sensors over a field. Each one can detect intruders within some range, a disk around itself, and
	can talk to the sensors whose disks overlap its own. Nobody knows where the sensors are. Can the network decide, from who
	can talk to whom, whether there is a hole in its coverage, a pocket where an intruder could hide?
</p>

<p>
	The nerve theorem says what information would be enough. Record which pairs of disks overlap and which triples share a point,
	compute \(b_1\) of the resulting simplicial complex, and you know how many holes the covered region has, without knowing a
	single position.
</p>

<p>
	In practice sensors cannot easily tell whether <em>three</em> of them share a
	point; they only know pairs. Vin de Silva and Robert Ghrist showed how to certify coverage of a whole region from
	pairwise information alone, using the homology of a related complex (the Vietoris–Rips complex of <Ref
		to="homology/persistence"
	/>) together with a little extra knowledge about the sensors along the border of the region <Cite
		k="desilva-ghrist2007"
	/>.
</p>

<h2 id="cech-cohomology">Čech cohomology: bookkeeping on overlaps</h2>

<p>
	The nerve keeps the <em>shape</em> of a cover. Now we attach <em>numbers</em> to it, as cochains attached numbers
	to the simplices of a complex in <Ref to="cohomology/cochains" />. What is new is where the numbers live: on the
	pieces of the space, and on their overlaps.
</p>

<h3>Back to the hikers</h3>

<p>
	Cover the ring trail \(X = S^1\) by three open arcs \(U_0, U_1, U_2\), the stretches of the three hikers. (We count them from
	zero, as we count vertices, so the first hiker is now hiker \(0\).) Fix a group of values \(G\): the real numbers \(\R\), say, or
	the integers \(\Z\).
</p>

<p>
	Hiker \(i\) may move her zero up by some amount \(f_i \in G\), which lowers all her readings by \(f_i\). On the overlap
	\(U_{ij}\) of two stretches, with \(i \lt j\), let \(c_{ij}\) be the offset: how much higher hiker \(j\)’s readings run than
	hiker \(i\)’s. After the moves, the offset is \(c_{ij} - f_j + f_i\). So the moves \(f\) remove every offset if and only if
	\[ c_{ij} = f_j - f_i \quad\text{on every overlap } U_{ij}. \]
	That is a system of three equations in three unknowns, and a familiar one.
</p>

<Definition title="Čech cochains and coboundary (constant coefficients)" id="def-cech">
	<p>
		Let \(\mathcal U = \{U_0, \dots, U_n\}\) be an open cover of \(X\) and \(G\) an abelian group. A <dfn
			>Čech \(0\)-cochain</dfn
		> assigns an element \(f_i \in G\) to each piece; a <dfn>Čech \(1\)-cochain</dfn> assigns an element \(c_{ij}\in G\) to
		each nonempty overlap \(U_{ij}\) with \(i \lt j\); a <dfn>Čech \(2\)-cochain</dfn> assigns an element \(a_{ijk}\) to
		each nonempty triple overlap with \(i \lt j \lt k\); and so on. They form groups \(\check C^0(\mathcal U;G)\),
		\(\check C^1(\mathcal U;G)\) and so on. (For now every nonempty overlap is assumed to be in one piece; the two-arc
		cover below shows what changes when it is not.)
	</p>
	<p>
		The <dfn>Čech coboundary</dfn> \(\delta\) is
		\[ (\delta f)_{ij} = f_j - f_i, \qquad (\delta c)_{ijk} = c_{jk} - c_{ik} + c_{ij}, \]
		and in general \((\delta c)_{i_0\cdots i_{p+1}} = \sum_{k=0}^{p+1} (-1)^k\, c_{i_0 \cdots \widehat{i_k} \cdots
		i_{p+1}}\), where the hat means “leave this index out”.
	</p>
</Definition>

<p>
	Look closely: these are word for word the formulas for simplicial cochains on the nerve (<Ref
		to="cohomology/cohomology-groups"
	/>), with “piece” for “vertex”, “overlap” for “edge”, and “triple overlap” for “triangle”. In particular
	\(\delta\circ\delta = 0\): for instance
	\[ (\delta\delta f)_{ijk} = (f_k - f_j) - (f_k - f_i) + (f_j - f_i) = 0. \]
	So every coboundary is a cocycle, and we may divide the one by the other, just as before.
</p>

<Definition title="Čech cohomology of a cover">
	<p>
		The <dfn>Čech cohomology</dfn> of the cover is
		\[ \check H^p(\mathcal U; G) = \frac{\ker\big(\delta\colon \check C^p \to \check C^{p+1}\big)}{\im\big(\delta\colon
		\check C^{p-1} \to \check C^{p}\big)}. \]
		The little hook on \(\check H\) is the accent on the name of the Czech mathematician Eduard Čech (in English usually pronounced “check”), and
		\(\check H\) is read “Čech \(H\)”.
	</p>
</Definition>

<p>
	What do the first two groups say? A \(0\)-cochain \(f\) is a <em>cocycle</em> when \(\delta f = 0\), that is, when \(f_i =
	f_j\) on every overlap: the local numbers agree wherever they can be compared.
</p>

<p>
	A \(1\)-cochain \(c\) is a <em>cocycle</em> when \(c_{ik} = c_{ij} + c_{jk}\) on every triple overlap: going from \(i\) to
	\(k\) directly, or by way of \(j\), gives the same offset. It is the least we could ask of the data. And \(c\) is a
	<em>coboundary</em> when \(c = \delta f\): the offsets come from shifting local zeros, and nothing else is wrong. Once more we
	have a kernel modulo an image. \(\check H^1\) takes the offsets that pass every local test, and ignores those that are only a
	matter of where somebody put her zero.
</p>

<Figure num="4.7.4" title="Čech cohomology of the circle" hint="Use − and + to set the offsets · switch between three and two arcs">
	<CechCircle />
	{#snippet caption()}
		Three arcs cover the circle; the gold arcs are their overlaps, labelled with the offsets \(c_{ij}\). The triangle is the nerve, where the figure tries \(f_0 = 0\), \(f_1 = c_{01}\), \(f_2 = c_{02}\), which fixes two overlaps, and checks the
		third. The loop glows green when the offsets come from shifted zeros, and rose when a class survives in
		\(\check H^1\). Switch to two arcs to see the overlap fall apart into two pieces.
	{/snippet}
</Figure>

<h3>The circle, computed</h3>

<p>
	For the three arcs there are no triple overlaps, so \(\check C^2 = 0\) and every \(1\)-cochain is automatically a cocycle.
	Order the overlaps as \(U_{01}, U_{02}, U_{12}\). Then \(\delta\colon G^3 \to G^3\) is the matrix
	\[ \delta = \begin{pmatrix} -1 & 1 & 0 \\ -1 & 0 & 1 \\ 0 & -1 & 1 \end{pmatrix}, \qquad \delta\begin{pmatrix} f_0 \\
	f_1 \\ f_2\end{pmatrix} = \begin{pmatrix} f_1 - f_0 \\ f_2 - f_0 \\ f_2 - f_1\end{pmatrix}. \]
</p>

<ul>
	<li>
		<strong>\(\check H^0\).</strong> The cocycles are the \(f\) with \(f_0 = f_1 = f_2\): the constant choices. So
		\(\check H^0(\mathcal U; G) \cong G\): one free choice, because the circle is connected.
	</li>
	<li>
		<strong>\(\check H^1\).</strong> Define the <em>loop test</em>, or <dfn>holonomy</dfn>, of a \(1\)-cochain:
		\[ h(c) = \cyc{c_{01} + c_{12} - c_{02}}. \]
		It is the total offset collected by walking once around the circle (the minus sign because \(U_{02}\) is crossed
		from \(2\) back to \(0\)). For a coboundary, \(h(\delta f) = (f_1 - f_0) + (f_2 - f_1) - (f_2 - f_0) = 0\).
		Conversely, if \(h(c) = 0\), then \(f = (0, c_{01}, c_{02})\) satisfies \(\delta f = c\). So the coboundaries are
		the cochains with zero holonomy. And \(h\) reaches every element of \(G\): put it on \(U_{01}\), with \(0\) on the other two
		overlaps. By the <Ref to="foundations/abelian-groups" hash="thm-first-iso">first isomorphism theorem</Ref>, then, all we have to divide out is what \(h\) sends to \(0\), and \(h\) gives an isomorphism
		\[ \check H^1(\mathcal U; G) = G^3/\im\delta \;\xrightarrow{\;\cong\;}\; G, \qquad [c] \mapsto c_{01} + c_{12} -
		c_{02}. \]
	</li>
</ul>

<p>
	For the hikers, \(c_{01} = 40\), \(c_{12} = 25\) and \(c_{02} = 65\). The loop test gives \(40 + 25 - 65 = 0\), and
	\(f = (0, 40, 65)\) is the shift we found by hand. With the altimeter that drifts, \(c_{02}\) is \(35\), the loop test
	gives \(30\), and the class \([c]\in\check H^1 \cong G\) is those \(30\) stray metres.
</p>

<p>
	The groups we have found are \(H^0(S^1;G) = G\) and \(H^1(S^1;G) = G\), the cohomology of the circle from <Ref
		to="cohomology/cohomology-groups"
	/>. Even the matrix is the one you met there, for the hollow triangle. Of course it is: the nerve of the three arcs <em>is</em> a
	hollow triangle. This is the nerve theorem doing its job.
</p>

<Theorem label="Theorem (Čech = simplicial, for good covers)">
	<p>
		If \(\mathcal U\) is a good cover of a reasonable space \(X\), then \(\check H^p(\mathcal U;G)\) is the simplicial cohomology of the nerve,
		and therefore (by the nerve theorem) it is the cohomology \(H^p(X;G)\) you already know.
	</p>
</Theorem>

<h3>Two arcs: a cautionary tale</h3>

<p>
	Why not cover the circle with just <em>two</em> arcs, \(U\) (the top, a bit more than half) and \(V\) (the bottom)? These two
	have a record: in <Ref to="homology/persistence" /> their nerve gave the wrong answer. Look
	at the overlap: \(U\cap V\) is not one arc but <em>two</em>, one on the right and one on the left. Call them \(W_1\) and
	\(W_2\). The nerve has only two vertices and one edge, and a segment has no holes; if we trusted it, we would conclude
	that \(\check H^1 = 0\). Wrong!
</p>

<p>
	The repair is to remember what a \(1\)-cochain really is: <em>data on the overlap</em>. An offset is a constant on each
	connected stretch of overlap, and the two stretches \(W_1\) and \(W_2\) are free to carry different offsets
	\(c_1, c_2\). So \(\check C^1 = G^2\), not \(G\), and
	\[ \delta(f_U, f_V) = (f_V - f_U,\; f_V - f_U). \]
	The image is the diagonal \(\{(a,a)\}\), so \(\check H^0 \cong G\) and \(\check H^1 = G^2/\{(a,a)\} \cong G\) via
	\((c_1, c_2)\mapsto c_2 - c_1\). The correct answer is back. Try it in the figure: whenever \(c_{W_1} \neq c_{W_2}\), the
	two hikers disagree on one side or the other, however they shift their zeros.
</p>

<p>
	With two pieces, this is an old friend. What agrees on the overlap is \(\check H^0\). What is left over on the overlap, after
	every shift has been tried, goes into \(\check H^1\). That is how the Mayer–Vietoris sequence begins, and in <Ref
		to="cohomology/de-rham"
		hash="mayer-vietoris"
	/> the same two arcs and the same difference \(c_2 - c_1\) caught the angle form. When we built that sequence, in <Ref
		to="homology/exact-sequences"
		hash="mayer-vietoris"
	/>, we promised that it has a twin in Čech cohomology. Here it is, and it has grown: Čech cohomology is the idea of
	Mayer–Vietoris, carried on from two pieces to as many as you like.
</p>

<Warning title="Data on overlaps, not on edges of the nerve">
	<p>
		The Čech complex is built from the actual overlaps, with one copy of \(G\) for each connected piece of each overlap,
		and it gets the right answer for the two-arc cover. The <em>nerve</em> forgets that \(U\cap V\) has two pieces, so it
		gets the wrong shape: the two-arc cover is not good, and the nerve theorem does not apply. Leray’s theorem, below, says
		when a cover’s Čech complex can be trusted.
	</p>
</Warning>

<Remark title="Refinements">
	<p>
		For an arbitrary space there may be no good cover at all, and different covers can give different answers. So the Čech
		cohomology \(\check H^p(X;G)\) of the <em>space</em> is defined by <em>refining</em> covers, that is, by replacing them with
		covers whose pieces fit inside the old pieces, finer and finer, and taking a limit <Cite k="hatcher2002" loc="§3.3, pp. 256–257" />. On a
		smooth manifold or a simplicial complex every cover can be
		refined to a good one, and all good covers give the same answer, so you may always compute with any one good cover.
	</p>
</Remark>

<History title="Nerves and Čech" people="alexandrov,cech">
	<p>
		Pavel Alexandrov was a student when his teacher Nikolai Luzin set him the continuum hypothesis: is there an infinity strictly between
		that of the whole numbers and that of the real numbers? He failed, as anyone would have, since the usual axioms can neither prove nor
		disprove it. He decided that he had no future in mathematics and went off to produce plays in a provincial theatre. Back in Moscow, in
		the 1920s, he introduced the nerve of a cover, as a way to approximate a compact space by polyhedra <Cite
			k="alexandroff1928,oconnor-robertson-alexandrov"
		/>.
	</p>
	<p>
		In 1932 Eduard Čech used the nerves of finer and finer covers to define homology for arbitrary spaces, however wild, even spaces that
		cannot be triangulated at all <Cite k="cech1932" />. After the Germans closed the Czech universities, his topology seminar in Brno went
		on meeting in the flat of one of its members, Bedřich Pospíšil, until the Gestapo arrested Pospíšil in 1941 <Cite
			k="oconnor-robertson-cech"
		/>. Cohomology itself would only be invented three years after Čech’s paper; the Čech theory we use today is its dual, built on the same
		nerves.
	</p>
</History>

<h2 id="presheaves-and-sheaves">Presheaves and sheaves</h2>

<p>
	So far the data on every piece was a single number. Most interesting data are richer: a height profile on a stretch of
	trail, a temperature field on a region, a solution of a differential equation (an equation about a function and its derivatives)
	on an interval, a choice of square root for every number in some region. What all of these share is that data on a set can be
	<em>cut down</em> to data on any smaller set.
</p>

<h3>Data that can be restricted</h3>

<Definition title="Presheaf" id="def-presheaf">
	<p>
		A <dfn>presheaf</dfn> \(F\) on a space \(X\) assigns
	</p>
	<ul>
		<li>to every open set \(U\subseteq X\) a set \(F(U)\), whose elements are called <dfn>sections</dfn> of \(F\) over \(U\);</li>
		<li>
			to every inclusion of open sets \(V \subseteq U\) a <dfn>restriction map</dfn> \(F(U) \to F(V)\), written \(s
			\mapsto s|_V\) (“\(s\) restricted to \(V\)”),
		</li>
	</ul>
	<p>
		such that restricting to the same set does nothing, \(s|_U = s\), and restricting in two steps is the same as
		restricting in one: \((s|_V)|_W = s|_W\) whenever \(W\subseteq V \subseteq U\). When every \(F(U)\) is an abelian group
		and the restrictions are homomorphisms, \(F\) is a presheaf <em>of abelian groups</em>.
	</p>
</Definition>

<p>
	Why “sections”? Picture a stalk standing above every point of \(X\), with the possible values strung along it. An element of
	\(F(U)\) picks one value above each point of \(U\), so it slices through all the stalks over \(U\) at once. In the next figure
	the slice is the graph of a function.
</p>

<Figure num="4.7.5" title="A presheaf in one picture" hint="Drag the ends of V and W">
	<RestrictionMaps />
	{#snippet caption()}
		Open sets shrink as you go down the page, \(W \subseteq V\subseteq U\); a section \(s\) over \(U\) is cut down to a
		section over \(V\), and that one to a section over \(W\). Cutting \(s\) down to \(W\) in one step gives the same thing. The
		inclusions point up, the restrictions point down: a presheaf reverses arrows.
	{/snippet}
</Figure>

<p>
	<strong>Reversed arrows</strong> are one of the book’s four recurring ideas, and a presheaf is made of nothing else. Sets get
	smaller along inclusions \(W\to V \to U\), but data travels the other way, \(F(U)\to F(V)\to F(W)\). Cochains reversed arrows in
	the same way when we pulled them back along maps, and it is why cohomology, not homology, is the natural home for local data.
</p>

<Example title="Presheaves everywhere">
	<ul>
		<li>
			<strong>Continuous functions.</strong> \(C(U)\) = all continuous real-valued functions on \(U\), restricted in the
			ordinary sense. Likewise the smooth functions on open subsets of \(\R\).
		</li>
		<li>
			<strong>Solutions of an equation.</strong> \(F(U)\) = the functions \(f\) on \(U\subseteq \R\) with \(f'' + f = 0\), where
			\(f''\) is the derivative of the derivative. (Sine and cosine are two of them.) The restriction of a solution is a solution.
		</li>
		<li>
			<strong>Locally constant functions.</strong> \(F(U)\) = the functions \(U\to G\) that are constant near every point,
			that is, constant on each connected piece of \(U\). For real-valued functions these are the solutions of
			\(f' = 0\), and they are what \(H^0\) counted in <Ref to="cohomology/cochains" />.
		</li>
		<li>
			<strong>Constant functions.</strong> \(F(U)\) = the functions \(U\to G\) that take a single value on all of \(U\).
		</li>
		<li><strong>Bounded functions.</strong> \(F(U)\) = the continuous functions \(f\) on \(U\) with \(|f|\) bounded.</li>
		<li>
			<strong>Square roots.</strong> On open subsets \(U\) of the punctured plane, \(F(U)\) = the continuous functions
			\(g\colon U\to\C\) with \(g(z)^2 = z\) for every \(z\) in \(U\). (Here points of the plane are multiplied, as <em>complex
			numbers</em>. You will meet them <Ref to="cohomology/sheaves" hash="complex-numbers">further down</Ref>, before we need them;
			until then you may skip this line.)
		</li>
	</ul>
</Example>

<h3>The sheaf axioms</h3>

<p>
	Some of these presheaves are better behaved than others. Put two questions to any kind of local data. <em>If two
	pieces of data agree on every piece of a cover, are they the same?</em> And: <em>if data given piece by piece agree
	wherever the pieces overlap, do they come from data on the whole?</em>
</p>

<p>
	For the hikers’ height profiles, once the altimeters are calibrated, both answers are yes. Two height maps of the ring that
	agree on every stretch are the same map, and profiles that agree on the overlaps join into one. When the answer is yes both
	times, local knowledge is enough, and the data form a sheaf.
</p>

<Definition title="Sheaf" id="def-sheaf">
	<p>
		A presheaf \(F\) is a <dfn>sheaf</dfn> if, for every open set \(U\) and every open cover \(\{U_i\}\) of \(U\), the
		following two axioms hold.
	</p>
	<ol>
		<li>
			<strong>Locality.</strong> If two sections \(s, t\in F(U)\) agree on every piece, \(s|_{U_i} = t|_{U_i}\) for all
			\(i\), then \(s = t\).
		</li>
		<li>
			<strong>Gluing.</strong> If sections \(s_i \in F(U_i)\) agree on every overlap,
			\[ s_i|_{U_{ij}} = s_j|_{U_{ij}} \quad \text{for all } i, j, \]
			then there is a section \(s\in F(U)\) with \(s|_{U_i} = s_i\) for every \(i\).
		</li>
	</ol>
	<p>By locality, the glued section \(s\) is unique.</p>
</Definition>

<p>
	Continuous functions form a sheaf. Locality holds because every point lies in some piece, so functions that agree on every
	piece agree everywhere. For gluing, define \(s(x) = s_i(x)\) for any \(i\) with \(x\in U_i\). It does not matter which \(i\)
	you take, because the pieces agree on overlaps. And \(s\) is continuous, because continuity can be checked near each point, and
	there \(s\) agrees with one of the continuous \(s_i\).
</p>

<p>
	The same argument works for smooth functions and for solutions of a differential equation, because <em>being a solution</em> is
	also checked point by point. The square roots form a sheaf too, and so do the locally constant functions.
</p>

<p>Two presheaves on the list fail.</p>

<ul>
	<li>
		<strong>Bounded functions.</strong> Cover the line by the intervals \(U_n = (n-1, n+1)\) and let \(s_n(x) = x\) on
		\(U_n\). Each \(s_n\) is bounded (by \(|n| + 1\)), and they agree on overlaps. The only function they could glue to is
		\(x\mapsto x\) on the whole line, which is not bounded. Gluing fails.
	</li>
	<li>
		<strong>Constant functions.</strong> Let \(U\) be two disjoint intervals, covered by themselves. Take the constant \(0\) on
		one and the constant \(1\) on the other. They agree on the overlap, because there is no overlap on which they could
		disagree. But no constant function on \(U\) restricts to both, so gluing fails again. The version that does form a sheaf is
		“locally constant”.
	</li>
</ul>

<Figure num="4.7.6" title="Bounded, versus bounded by 1" hint="Drag the ceiling · add pieces · switch the property">
	<BoundedGluing />
	{#snippet caption()}
		The line is covered by overlapping intervals \(U_n\). Each piece of \(x\mapsto x\) stays inside a box of its own, but the
		boxes grow, and whatever common ceiling \(B\) you choose, some piece breaks through it (rose): the glued function is
		unbounded. A bound fixed in advance, such as \(|f|\le 1\), can be checked point by point, so it survives gluing.
	{/snippet}
</Figure>

<Intuition title="A sheafy property is a local one">
	<p>
		Ask of any property: <em>can I check it by looking near each point separately?</em> For “is continuous”, “is
		differentiable”, “satisfies this differential equation”, “\(|f|\le 1\)” and “is a square root of \(z\)” the answer is yes, and
		the corresponding presheaves are sheaves. For “is bounded”, “is constant” and “has at most one zero” the answer is no: each of
		them looks at the whole of \(U\) at once, and gluing fails. A sheaf is the mathematical shape of <em>data whose correctness is
		local</em>.
	</p>
</Intuition>

<h3>Sections and global sections</h3>

<p>
	A word about words. Leray called these objects <em>faisceaux</em>, French for bundles, of sticks or of rays; the letter \(F\) is a trace of that word. English made them
	sheaves, as of wheat, and so their parts became stalks. The <dfn>stalk</dfn> of \(F\) at a point \(x\) holds the possible
	values there. For functions, “value” means more than the number \(s(x)\): it means how the function behaves near \(x\), however
	closely you look. For locally constant functions the number says it all, and the stalk is \(G\).
</p>

<Definition title="Global sections">
	<p>
		A <dfn>global section</dfn> of \(F\) is a section over the whole space, an element of \(F(X)\). The set of global
		sections is also written \(\Gamma(X;F)\).
	</p>
</Definition>

<p>
	In the language of Čech cochains the sheaf axioms take one line. Put a sheaf \(F\) of abelian groups in place of the constant
	group \(G\). A Čech \(0\)-cochain is then a family of local sections \(s_i\in F(U_i)\), and \(\delta s = 0\) says that they
	agree on all overlaps. By gluing, such a family comes from a global section; by locality, from only one.
</p>

<KeyIdea>
	<p>For a sheaf \(F\) of abelian groups and any open cover \(\mathcal U\) of \(X\),</p>
	<p>
		\[ \check H^0(\mathcal U; F) = \Gamma(X; F) = F(X). \]
	</p>
	<p>
		Zeroth cohomology <em>is</em> the group of global solutions. The interesting question is what \(\check H^1\) records
		when global solutions do not exist.
	</p>
</KeyIdea>

<History title="Open sets, and a seminar" people="cartan">
	<p>
		Henri Cartan, son of the Élie Cartan of <Ref to="cohomology/de-rham" /> and a founding member of Bourbaki, was perhaps the first person
		to understand Leray’s new theory. Leray’s sheaves gave groups to closed sets. In his Paris seminar of 1950–51 Cartan rebuilt
		the theory on open sets, wrote \(\Gamma\) for sections and defined sheaf cohomology by axioms. By 1953 a sheaf was, for him, a presheaf
		satisfying the gluing conditions, as above, though the word “presheaf” had to wait for Grothendieck <Cite k="miller2000" />. This is the
		work Leray had in mind in the epigraph of this chapter.
	</p>
	<p>
		The seminar’s notes, written up at the suggestion of Serre, then his student, appeared until 1964 <Cite k="jackson1999" />. Cartan lived
		to 104. In the 1970s he campaigned for the mathematician Leonid Plyushch, held in a Soviet psychiatric hospital until his release in
		1976 <Cite k="oconnor-robertson-henri-cartan" />.
	</p>
</History>

<h2 id="when-gluing-fails">When local solutions refuse to glue</h2>

<p>
	A sheaf guarantees that local sections glue <em>if they agree</em>. Very often there are local sections everywhere, and yet no
	way to choose them so that they agree. Here are three classic cases, each with the cohomology class that measures the failure.
</p>

<h3 id="complex-numbers">Points you can multiply: the complex numbers</h3>

<p>
	The first case, and a good part of the next chapter, uses the <Ref to="homology/exact-sequences" hash="complex-numbers">complex numbers</Ref> we met when we built \(\CP^n\). In short: a complex number is a point of the plane, treated as a number. The point \((x, y)\) is written \(x + iy\), and the plane, with its points used in this way, is written \(\C\).
</p>

<p>
	Complex numbers add like arrows, and to multiply them you open the brackets and use \(i\cdot i = -1\). Multiplying by \(i\) is a quarter turn of the plane about \(0\), anticlockwise, which takes \((x, y)\) to \((-y, x)\). Two quarter turns take \(1\) to \(-1\), and that is all the rule says.
</p>

<p>
	Other points of the unit circle turn the plane too, each by its own angle. You know from <Ref to="prelude/toolkit" hash="cos-and-sin">the walk round the circle</Ref> that the point at angle \(\theta\) on the unit circle is \((\cos\theta, \sin\theta)\). As a complex number it is written
	\[ e^{i\theta} = \cos\theta + i\sin\theta. \]
	For us, \(e^{i\theta}\) is only a name for this point: \(e^{i\pi/2} = i\), \(e^{i\pi} = -1\), and \(e^{2\pi i} = 1\), since a full
	turn brings you home. Multiplying by \(e^{i\theta}\) carries \(1\) to \(e^{i\theta}\), and \(i\) to the point a quarter turn
	further on; the whole grid of the plane goes round with them, so it is the turn by the angle \(\theta\).
</p>

<p>
	Now you can see why the name is well chosen. A turn by \(\varphi\) followed by a turn by \(\theta\) is a turn by \(\theta +
	\varphi\), so \(e^{i\theta} e^{i\varphi} = e^{i(\theta + \varphi)}\), as you would expect of powers.
</p>

<p>
	Finally, a point \(z \neq 0\) at distance \(r\) from \(0\), in the direction \(\theta\), is a point of the unit circle stretched
	\(r\) times: \(z = r e^{i\theta}\). That is why the rule for multiplying is so short. To multiply two complex numbers, <strong>multiply the
	distances from \(0\) and add the angles</strong>.
</p>

<h3>Square roots and logarithms</h3>

<p>
	Which numbers have square \(z = r e^{i\theta}\)? Squaring squares the distance and doubles the angle. So \(\sqrt r\,
	e^{i\theta/2}\) is a square root of \(z\), and so is the opposite point, half a turn further on, because the doubling turns
	half a turn into a full turn, which changes nothing. There are two square roots, and no more:
	\[ \pm\sqrt{r}\, e^{i\theta/2}. \]
	On a small disk away from \(0\) we can choose one of them continuously. Near \(z = 1\), for instance, take the one that lies to the
	right of \(0\). So the sheaf of square roots has two sections over every small disk, \(g\) and \(-g\).
</p>

<p>
	Now walk once around the origin, following your chosen root continuously. The angle \(\theta\) grows from \(0\) to
	\(2\pi\), so \(\theta/2\) grows from \(0\) to \(\pi\): you come back to the same point \(z\) holding \(\sqrt r e^{i\pi} =
	-\sqrt r\), the <em>other</em> square root. Walk around once more and you have the first one back. When a local solution is followed
	around a loop and comes back as a different one, we speak of <dfn>monodromy</dfn>.
</p>

<Figure num="4.7.7" title="Following a branch around the puncture" hint="Drag the gold point to walk · play the walk · drag elsewhere to rotate">
	<BranchSurface />
	{#snippet caption()}
		The walker circles the origin in the plane below; play the walk, or drag the walker around \(0\) yourself. Above
		it, its chosen value is followed continuously on the <em>Riemann surface</em> of the function. For \(\sqrt z\)
		(the height is the horizontal coordinate of the root) the surface has two sheets, and one turn moves you from one to the other;
		the dial shows the value turning only half a turn. For \(\log z\) the surface is a spiral ramp, and every turn adds \(2\pi i\).
	{/snippet}
</Figure>

<p>
	So the sheaf of square roots on the punctured plane \(\C\setminus\{0\}\) has local sections everywhere but <strong>no global
	section</strong>. There is no continuous square root on the whole punctured plane, or even on a circle around \(0\).
</p>

<p>
	Čech cohomology says why, in numbers. Cover a circle around \(0\) by three arcs and choose a root \(g_i\) on each arc. On each overlap two
	choices are either equal or opposite: \(g_j = \varepsilon_{ij}\, g_i\) with \(\varepsilon_{ij}\in\{+1,-1\}\). Changing
	the choice on arc \(i\) flips the signs of both overlaps at that arc, and therefore cannot change the product around the
	loop,
	\[ \varepsilon_{01}\,\varepsilon_{12}\,\varepsilon_{02}^{-1} = -1. \]
	This is the loop test for a group whose operation is multiplication, and the answer is not \(1\): we have a nontrivial class in
	\(\check H^1(S^1;\{\pm1\})\).
</p>

<p>
	The logarithm behaves the same way with a different group. You met \(\ln\) at the currency market of <Ref to="cohomology/cochains" />: it turns multiplying into adding. A logarithm for complex numbers should do the same. Multiplying complex numbers multiplies the distances \(r\) and adds the angles \(\theta\). So \(\log z = \ln r + i\theta\) does the job, except that \(\theta\) is known only up to full turns. The part \(\ln r\) is an ordinary function and gives no trouble; if you like, forget it and watch \(\theta\) alone.
</p>

<p>
	So two local choices of \(\log z\) differ by a constant \(2\pi i k\) with \(k\in\Z\). Up to a sign fixed by our conventions, the
	loop test gives \(2\pi i\) times the number of times the loop winds around \(0\): a class in \(\check H^1(S^1; 2\pi i\,\Z)\cong
	\Z\). The part of \(\log z\) that will not glue is the angle \(\theta\), and this class is our old friend from <Ref
		to="cohomology/de-rham"
	/>, the class of \(d\theta\).
</p>

<Remark title="Riemann surfaces">
	<p>
		Bernhard Riemann’s response to monodromy, in his doctoral thesis <Cite k="riemann1851" />, was to change the space
		rather than the function. He glued all the local branches together into a new surface lying over the plane, and on that surface the
		branch becomes an ordinary function, with one value at each point.
		The spiral ramp of \(\log z\) and the two-sheeted surface of \(\sqrt z\) in the figure are those surfaces. (The two
		sheets of \(\sqrt z\) seem to pass through each other along the negative horizontal axis only because we drew them in
		three dimensions; the surface itself does not cross itself.)
	</p>
</Remark>

<h3>Orientations of a Möbius band</h3>

<p>
	Recall from <Ref to="topology/manifolds" /> that an <Term t="orientation">orientation</Term> of a small patch of surface
	is a choice of which way is “anticlockwise” there; equivalently, a choice of one of the two sides of the patch. (Curl the fingers of your right hand the anticlockwise way, and your thumb points to one side. An arrow standing upright on that side is called a <em>normal arrow</em>.) Every small patch has two orientations, and orientations restrict to smaller patches, so they
	form a sheaf: the <dfn>orientation sheaf</dfn>. A global section is an orientation of the whole surface. So a surface is
	<Term t="orientable">orientable</Term> if and only if its orientation sheaf has a global section.
</p>

<Figure num="4.7.8" title="The orientation sheaf of the Möbius band" hint="Drag to rotate · flip patches · carry the arrow">
	<MobiusOrientation />
	{#snippet caption()}
		Three overlapping patches cover the band; each has its own consistent choice of normal arrow. On each overlap
		two arrows stand side by side, one from each patch, and they agree (\(+1\)) or disagree (\(-1\)). Flipping a patch changes two signs at once, so the product of the three
		signs never changes: \(-1\) on the Möbius band, \(+1\) on the cylinder. The gold arrow, carried once around, comes back
		upside down.
	{/snippet}
</Figure>

<p>
	The figure computes the Čech cocycle of this sheaf. On each patch \(U_i\) choose an orientation \(o_i\); on an overlap,
	\(o_j = g_{ij}\, o_i\) for a sign \(g_{ij}\in\{\pm1\}\). These signs satisfy the cocycle condition: on a triple overlap,
	comparing \(i\) with \(k\) directly or by way of \(j\) gives the same answer. Changing the choice on one patch multiplies
	\(g\) by a coboundary.
</p>

<p>
	Whatever you do, the product around the band is \(-1\). So the orientation sheaf has no global section, and the obstruction is a
	nontrivial class in \(\check H^1(S^1;\{\pm 1\})\), where \(S^1\) is the circle along the middle of the band. In <Ref
		to="cohomology/characteristic-classes"
	/> this class gets a name, the first Stiefel–Whitney class \(w_1\).
</p>

<h3>The impossible triangle</h3>

<p>
	You know the <em>tribar</em> from <Ref to="cohomology/cochains" />: three square beams in a triangle, each meeting the next at a
	right angle. Every corner of the drawing is a perfectly ordinary corner, and the whole thing cannot exist. The first chapter of
	this book mentioned a paper of 1991, reprinted a year later, in which Roger Penrose explains why. By now we can read its title: <em>On the
	cohomology of impossible figures</em> <Cite k="penrose1992" />. Here is his argument.
</p>

<p>
	Cover the drawing by three overlapping pieces \(U_1, U_2, U_3\), each containing one corner. Each piece on its own is a
	drawing of a real three-dimensional object: an L-shaped corner. But a drawing never tells you how far away an object is. A small
	thing nearby and a large thing far off can look the same: if every distance from your eye is doubled, the object grows to twice
	its size, and the picture does not change at all. So each piece determines a real object only up to a scale factor
	\(\lambda_i \gt 0\). We are free to enlarge it or shrink it about the eye.
</p>

<p>
	On the overlap \(U_1\cap U_2\) both pieces show the same stretch of beam. Read piece \(1\) as a real corner, and it puts that
	stretch at some distance from the eye. Read piece \(2\) as a real corner, and it puts the same stretch at a distance of its own.
	Divide the first distance by the second:
	\[ d_{12} = \frac{\text{distance according to piece 1}}{\text{distance according to piece 2}}. \]
	If \(d_{12} = 1\), the two pieces agree. If \(d_{12} = 2\), piece \(1\) puts the beam twice as far away as piece \(2\) does. (It
	does not matter at which point of the shared stretch you measure, because one reading is the other enlarged about the eye.) The
	numbers \(d_{23}\) and \(d_{31}\) are defined in the same way: the distance according to the piece named first, divided by the
	distance according to the piece named second.
</p>

<p>
	Rescaling piece \(i\) by \(\lambda_i\) multiplies \(d_{ij}\) by \(\lambda_i/\lambda_j\). The three pieces fit together into one real
	object if and only if we can make every ratio equal to \(1\), that is, if and only if \(d_{ij} = \lambda_j/\lambda_i\) for some
	choice of the \(\lambda\)’s. In the language of this chapter, \(d\) is a Čech \(1\)-cochain with values in the group
	\((\R_{\gt 0},\times)\) of positive numbers under multiplication, and the object can be built if and only if \(d\) is a
	coboundary: where we used to subtract, we now divide. The loop test, written with multiplication, is
	\[ d_{12}\, d_{23}\, d_{31} = 1. \]
</p>

<Figure num="4.7.9" title="Penrose’s cocycle" hint="Pull the pieces apart · rescale them">
	<TribarCocycle />
	{#snippet caption()}
		The impossible triangle is three overlapping pieces, each a genuine corner: pull them apart to check. Rescaling a piece about the eye
		does not change its drawing, but it moves the piece along the line of sight, and so it changes the depth ratios on its two overlaps.
		In the row for \(d_{12}\) the ring shows where piece \(1\) puts the shared beam, the dot where piece \(2\) puts it, and \(d_{12}\)
		is the ring’s distance from the eye divided by the dot’s; the other rows work the same way. You can make any two overlaps agree. The
		product \(d_{12}d_{23}d_{31}\) stays put, so the third overlap always disagrees.
	{/snippet}
</Figure>

<p>
	For the tribar the product is not \(1\). Go around the triangle one way, and every corner tells you
	that the next beam comes closer to you; go around the other way, and every next beam lies further off. The steps never cancel. In
	our figure one full round brings you back to the beam you started from, but at about \(0.71\) of its distance.
</p>

<p>
	So the drawing is a nontrivial class in \(\check H^1\) of an annulus (the shape of the drawing) with coefficients in the positive
	real numbers. The slogan of this chapter fits it word for word: every piece of the figure makes sense, and the pieces do not glue.
</p>

<p>
	You can even see the class in three dimensions. Build the three beams for real, as an open chain, and look at it from one carefully
	chosen point, a long way off. There the end of the last beam and the start of the first lie on one line of sight, and the gap seems to
	close.
</p>

<Figure num="4.7.10" title="Possible, from one eye only" hint="Step aside, or drag to look from elsewhere">
	<TribarEye />
	{#snippet caption()}
		Three real beams. From the eye (where the view starts) they are the impossible triangle, with all three corners alike. For that the
		last beam ends in a slanted cut, which follows the line of sight just where the first beam has to pass in front. Step aside, and the gap
		opens. The rose line is the line of sight through the start of beam A and the end of beam C. The gold ghost, visible from the side, is
		how piece \(U_3\) reads beam A, as a genuine corner: beam A shrunk towards the eye by the factor \(\mu\), which is the product
		\(d_{12}d_{23}d_{31}\). In Figure 4.7.9 the eye stood close, and the product was about \(0.71\). Here it stands very far away, or else the
		nearest corner would look larger than the others, and so \(\mu\) is close to \(1\). But it is not \(1\), and that is why no single object
		fits all three pieces.
	{/snippet}
</Figure>

<History title="The same groups, for light" people="roger-penrose">
	<p>
		Roger Penrose drew his triangle as a student, in 1954, and was close to sixty when he wrote down the argument above. In between, he had put the same groups to work in physics. In the 1960s he began to rebuild the geometry of space and time out of rays of light; he called this <em>twistor theory</em>. In the 1970s it turned out that a field such as light is, in that language, a class in \(\check H^1\), with values in a sheaf in the sense of the next section <Cite k="eastwood-penrose-wells1981" />. As with the triangle, there is nothing to see on any single piece. The field is in the way the pieces fail to match.
	</p>
	<p>
		In 2020 he received half of the Nobel Prize in Physics <Cite k="nobel2020" />. It was for a proof of 1965 that, by Einstein’s theory of gravity, a star that has collapsed far enough cannot be saved from a singularity <Cite k="penrose1965" />. There too the decisive step is topological.
	</p>
</History>

<KeyIdea title="One pattern, three times">
	<p>
		Square roots, orientations and depth readings share one structure. On each piece there are local solutions, any two
		of which differ by an element of a group (\(\{\pm 1\}\), \(\{\pm1\}\), \(\R_{\gt 0}\)). Comparing choices on the overlaps
		gives a Čech \(1\)-cocycle. And a global solution exists if and only if that cocycle is a coboundary. The class in
		\(\check H^1\) is the obstruction.
	</p>
</KeyIdea>

<h2 id="sheaf-cohomology">Sheaf cohomology: measuring the failure to glue</h2>

<h3>Čech cochains with values in a sheaf</h3>

<p>
	Everything in the Čech complex works with a sheaf of abelian groups \(F\) in place of the constant group \(G\): put
	sections of \(F\) on the pieces and on their overlaps, and restrict before you subtract.
</p>

<Definition title="Čech cohomology with coefficients in a sheaf">
	<p>
		For a cover \(\mathcal U = \{U_i\}\) with ordered labels and a sheaf (or presheaf) of abelian groups \(F\),
		\[ \check C^p(\mathcal U;F) = \prod_{i_0 \lt i_1 \lt \cdots \lt i_p} F(U_{i_0 i_1\cdots i_p}), \]
		with coboundary
		\[ (\delta c)_{i_0\cdots i_{p+1}} = \sum_{k=0}^{p+1}(-1)^k\, c_{i_0\cdots\widehat{i_k}\cdots
		i_{p+1}}\big|_{U_{i_0\cdots i_{p+1}}}. \]
		Again \(\delta\circ\delta = 0\), and \(\check H^p(\mathcal U;F) = \ker\delta/\im\delta\).
	</p>
</Definition>

<p>
	The symbol \(\prod\) means a list with one entry for each choice of indices: one section on each overlap of
	\(p+1\) pieces. If \(F\) is the sheaf of locally constant functions with values in \(G\), called the <em>constant sheaf</em>, we are
	back in the section on Čech cohomology. A locally constant function on an overlap is one element of \(G\) for each connected
	piece of it, which is the repair we needed for the two arcs.
</p>

<h3>What the groups mean</h3>

<ul>
	<li>
		<strong>\(\check H^0(X;F) = F(X)\)</strong>: the global sections, the global solutions of whatever problem \(F\)
		encodes.
	</li>
	<li>
		<strong>\(\check H^1(X;F)\)</strong>: the obstructions. A \(1\)-cocycle says how the local data compare on each overlap, and
		says it without contradiction on triple overlaps. It is a coboundary when you can make every difference vanish by changing the
		local data. Nonzero classes are “twisted” versions of the trivial situation: impossible figures here, twisted line bundles in
		the next chapter.
	</li>
	<li>
		<strong>Higher \(\check H^p\)</strong>: obstructions to removing the obstructions. These are inconsistencies on triple overlaps
		that cannot be absorbed by changing the data on pairs, and so on.
	</li>
</ul>

<p>
	All our examples follow one recipe, and it shows how \(\check H^1\) grows out of a <em>failure to glue</em>. We need a sheaf
	of solutions of some problem, and a sheaf \(A\) of abelian groups which contains the differences between solutions. Near every
	point there should be a solution. Any two solutions on the same open set should differ by a section of \(A\), and adding a section
	of \(A\) to a solution should always give a solution again.
</p>

<p>
	Now pick local solutions \(s_i\) on the pieces of a cover. On each overlap the difference \(s_j - s_i = c_{ij}\) is a section of
	\(A\). These differences automatically satisfy \(c_{ik} = c_{ij} + c_{jk}\), so \(c\) is a cocycle. And a global solution exists
	if and only if \([c] = 0\) in \(\check H^1(X; A)\): if \(c = \delta a\), the corrected solutions \(s_i - a_i\) agree on every overlap,
	and they glue. The hikers, the logarithm, the square roots and the depth readings all fit the recipe. (For square roots and depths,
	read “ratio” for “difference” and “multiply” for “add”.)
</p>

<h3>Leray’s theorem: when one cover is enough</h3>

<p>
	The true sheaf cohomology \(H^p(X;F)\) belongs to the space and the sheaf, not to a cover. You can define it as the limit of
	\(\check H^p(\mathcal U;F)\) over finer and finer covers, or by the general method that Alexander
	Grothendieck introduced in 1957 <Cite k="grothendieck1957" />, which waits for you in <Ref to="big-picture/homological-algebra" />.
	For the spaces in this book every reasonable definition gives the same groups. To compute them, one well-chosen cover is enough.
</p>

<Theorem label="Theorem (Leray)" id="thm-leray">
	<p>
		Suppose that every finite intersection \(U_{i_0\cdots i_p}\) of the pieces of \(\mathcal U\) has no higher cohomology with
		coefficients in \(F\), that is, \(H^q(U_{i_0\cdots i_p}; F) = 0\) for all \(q\ge 1\). Then
		\[ \check H^p(\mathcal U; F) \cong H^p(X;F) \quad \text{for every } p. \]
		For a proof, see the <Cite k="stacks-project" loc="Lemma 20.11.6, Tag 01ET" text />.
	</p>
</Theorem>

<p>
	Such a cover is called a <dfn>Leray cover</dfn> for \(F\). For constant coefficients it is enough that every intersection
	be a disjoint union of contractible pieces. That explains the cautionary tale. The overlap of the two arcs is two contractible
	pieces, so the two-arc cover is a Leray cover, and its Čech complex, with one number for each piece of the overlap, gives the right
	answer \(H^1(S^1) = G\), even though its nerve does not look like a circle.
</p>

<h3>de Rham, revisited</h3>

<p>
	<Ref to="cohomology/de-rham" /> told you of a letter in which André Weil proved de Rham’s theorem by comparing local data on overlaps.
	You now know enough to follow the first step of the argument. Let \(\omega\) be a <Term t="closed-form"
		>closed</Term
	> \(1\)-form on a manifold \(M\), and take a good cover. Each piece \(U_i\) is contractible, so the Poincaré lemma gives a
	function \(f_i\) on it with \(df_i = \omega\). On an overlap, \(d(f_j - f_i) = \omega - \omega = 0\). A function whose derivative is
	zero is constant on a connected piece, so \(f_j - f_i\) is a constant \(c_{ij}\), and these constants form a Čech \(1\)-cocycle with
	values in \(\R\).
</p>

<p>
	Now the recipe applies. Changing the local functions \(f_i\) by constants changes \(c\) by a coboundary. And \(\omega\) is exact if and
	only if the \(f_i\) can be chosen to agree, that is, if and only if \([c] = 0\). So \([\omega]\mapsto[c]\) is a well-defined, one-to-one
	map. With a <em>partition of unity</em> (a tool for blending local functions into a global one) you can show that every Čech class
	arises in this way, and the map is an isomorphism
	\[ H^1_{\dR}(M) \;\cong\; \check H^1(M;\R). \]
</p>

<p>
	Take the angle form on the circle, for example, with our three arcs numbered anticlockwise. The local functions are three branches
	of the angle, and the offsets are \(c_{01} = c_{12} = 0\) and \(c_{02} = 2\pi\). The holonomy is \(-2\pi \ne 0\), where the sign
	comes only from our conventions, and there is the class of \(d\theta\) once more. The same argument in every degree, which Bott and Tu
	arrange in a “tic-tac-toe” diagram, the Čech–de Rham complex, proves de Rham’s theorem <Cite k="bott-tu1982" loc="§8" />.
</p>

<History title="A topologist in captivity" people="leray" id="leray-captivity">
	<p>
		Jean Leray was an army officer and an expert on fluid dynamics when he was captured in 1940. He spent the next five years in Oflag XVII-A,
		an officers’ camp in Austria. The MacTutor biography records the reason for his change of field: “Not wishing the Germans to know that he was an
		expert in hydrodynamics, since he feared that if they found out he would be forced to undertake war work for them, Leray claimed to be a
		topologist” <Cite k="oconnor-robertson-leray" />.
	</p>
	<p>
		The prisoners organised a university in captivity, with Leray as its rector. The
		course he gave there was sent to a journal in Paris, approved by Heinz Hopf in neutral Zürich, and published in 1945 as “a course in
		algebraic topology taught in captivity”. In 1946 he announced sheaves, sheaf cohomology and spectral sequences <Cite k="miller2000" />.
		Jean-Pierre Serre made sheaves the language of algebraic geometry in 1955 <Cite k="serre1955" />, and two years later came
		Grothendieck’s general definition.
	</p>
</History>

<h2 id="cellular-sheaves">Sheaves on graphs: local data, global consensus</h2>

<p>
	Sheaves can sound forbiddingly abstract. In applied topology they are now a practical tool, thanks to a combinatorial
	version that lives on graphs and cell complexes. It goes back to Allen Shepard’s 1985 thesis. Justin Curry, whose 2014
	thesis turned it into a tool for data, networks and sensors, describes cellular sheaves as “finite families of vector
	spaces and maps parametrized by a cell complex” <Cite k="curry2014" />. Here is the version on a graph.
</p>

<Definition title="Cellular sheaf on a graph" id="def-cellular-sheaf">
	<p>
		A <dfn>cellular sheaf</dfn> \(F\) on a graph assigns a vector space \(F(v)\) to every vertex \(v\) and a vector space
		\(F(e)\) to every edge \(e\) (the <dfn>stalks</dfn>), and for every vertex \(v\) at an end of an edge \(e\) a linear map
		\(F_{v\trianglelefteq e}\colon F(v)\to F(e)\) (the <dfn>restriction maps</dfn>, read “from \(v\) to \(e\)”). A choice of
		vector \(x_v \in F(v)\) at every vertex is a <dfn>global section</dfn> if, for every edge \(e\) from \(u\) to \(v\),
		\[ F_{u\trianglelefteq e}\,x_u = F_{v\trianglelefteq e}\,x_v. \]
	</p>
</Definition>

<p>
	These are the stalks of our picture, one for every vertex and one for every edge. The data at a vertex restrict to its edges, just
	as data on an open set restrict to smaller sets. (Think of a vertex as
	standing for the little star-shaped open set around it, and an edge for the smaller open set around the edge’s middle.)
</p>

<p>
	The cochains are \(C^0 = \bigoplus_v F(v)\) and \(C^1 = \bigoplus_e F(e)\), and the coboundary measures disagreement on
	each edge \(e\) from \(u\) to \(v\):
	\[ (\delta x)_e = F_{v\trianglelefteq e}\,x_v - F_{u\trianglelefteq e}\,x_u, \]
	and as always
	\[ H^0(F) = \ker\delta = \{\text{global sections}\}, \qquad H^1(F) = C^1/\im\delta. \]
	With every stalk equal to \(\R\) and every map the identity, this is the graph cohomology of <Ref
		to="cohomology/cochains"
	/>. The point of a sheaf is that the maps need not be identities.
</p>

<Figure num="4.7.11" title="A sheaf of prices" hint="Change prices with − and + · let them settle · try both rate tables">
	<GraphSheaf />
	{#snippet caption()}
		Each vertex holds the price of the same coffee in its own currency; each edge converts one price into the other’s
		currency and compares. A global section is a consistent price list. With honest rates there is a one-dimensional space
		of them; with an arbitrage loop, only the zero price list is consistent. “Let prices settle” makes every price move a little
		towards agreement with its neighbours, again and again; the text below explains the rule.
	{/snippet}
</Figure>

<Example title="Currencies as a sheaf">
	<p>
		In the figure, the euro, the dollar and the pound form a triangle, and the Swiss franc hangs on the euro by a single edge. The stalk
		at every vertex and edge is \(\R\). The edge from the euro vertex to the dollar vertex compares
		prices in euros: the restriction map from the euro vertex is \(1\), and the one from the dollar vertex is
		\(1/1.10\), which converts dollars into euros. A global section is a price list on which every conversion agrees.
	</p>
	<p>
		Count dimensions. \(C^0 = \R^4\) (four prices) and \(C^1 = \R^4\) (four comparisons). Honest rates are rates for which a trip round
		the triangle leaves your money as it was: it is multiplied by \(1.10\times 0.80\div 0.88 = 1\). Then the euro price forces
		all the others, so \(\dim H^0 = 1\), the rank of \(\delta\) is \(3\), and \(\dim H^1 = 4 - 3 = 1\).
	</p>
	<p>
		Now change one rate, so
		that going around the triangle multiplies money by \(1.257\). The only consistent price list is \(0\): \(\dim H^0 =
		0\), and then \(\dim H^1 = 0\) too. In both cases \(\dim H^0 - \dim H^1 = \dim C^0 - \dim C^1 = 0\). The
		<em>Euler characteristic</em> of a sheaf on a graph does not depend on its maps, as you can prove in the exercise “Sheaves on graphs”.
	</p>
</Example>

<h3>Consensus and data fusion</h3>

<p>
	Many problems have this pattern. Sensors measure one quantity in different units, cameras see overlapping parts of a scene, the members
	of a network try to agree, and every time local measurements must be combined into a global picture. The consistent global pictures
	are the global sections, \(H^0\). Data on the edges that no data on the vertices can explain give the classes in \(H^1\).
</p>

<p>
	A network can even <em>find</em> a global section by itself, with every vertex talking only to its neighbours. Write \(x\) for the list of all
	the data on the vertices, and let the <dfn>sheaf Laplacian</dfn> be \(L = \delta^{\mathsf T}\delta\), where \(\delta^{\mathsf T}\) is
	the matrix of \(\delta\) with rows and columns exchanged. (For a plain graph this was the graph Laplacian of <Ref to="cohomology/cochains" hash="hodge-decomposition" />.) The rule is the heat equation \(\frac{dx}{dt} = -Lx\), which gives
	the speed at which \(x\) changes. It lets every vertex nudge its value so as to reduce its disagreement with its neighbours, and the
	total disagreement only ever goes down. That total is the sum of the squares of all the disagreements, and it is written \(\norm{\delta x}^2\).
</p>

<p>
	The part of \(x\) that is already a global section (it lies in \(\ker\delta\)) never moves. Nothing else stands still: if \(Lx = 0\), then \(\norm{\delta x}^2 = \delta x\cdot\delta x = x\cdot Lx = 0\), and a sum of squares is \(0\) only when every disagreement is \(0\). So \(\ker L = \ker\delta\),
	and everything else dies away. So the flow settles on the global section closest to the starting data. When every map is the
	identity, that is consensus: all the vertices end up with the same value. Jakob Hansen and Robert Ghrist call the study of such Laplacians “spectral sheaf theory — an
	extension of spectral graph theory to cellular sheaves” <Cite k="hansen-ghrist2019" />.
</p>

<p>
	Press “Let prices settle” in the figure and watch it work. With
	honest rates the prices converge to a consistent list. With an arbitrage loop they drain away to zero, the only
	consistent list there is.
</p>

<p>
	All through this chapter the data on a piece were small: a height, a sign, a scale factor, a price. The next chapter puts a whole
	line, or a whole plane, over every point of a space, like the stalks of our picture. Where two pieces overlap, their planes have to be
	fitted together with a turn. Collect these turns as we collected the hikers’ offsets, and you get the last family of
	cohomology classes in Part IV, the subject of <Ref to="cohomology/characteristic-classes" />.
</p>

<h2 id="exercises">Exercises</h2>

<Exercise level={1} title="Four arcs">
	<p>
		Cover the circle by four open arcs \(U_0, U_1, U_2, U_3\), arranged in order around the circle, each overlapping only
		its two neighbours. Draw the nerve. Write down the Čech coboundary \(\delta\colon G^4 \to G^4\) and find a loop test
		\(h\) with \(\check H^1 \cong G\).
	</p>
	{#snippet hint()}
		<p>The overlaps are \(U_{01}, U_{12}, U_{23}\) and \(U_{03}\). Walk around the circle \(0\to1\to2\to3\to0\).</p>
	{/snippet}
	{#snippet solution()}
		<p>
			The nerve has four vertices and the four edges \(01, 12, 23, 03\), and no triangles: a square, which is a circle.
			\(\delta f = (f_1 - f_0,\; f_2 - f_1,\; f_3 - f_2,\; f_3 - f_0)\). Walking around, the offsets accumulate to
			\[ h(c) = c_{01} + c_{12} + c_{23} - c_{03}, \]
			with a minus sign on \(c_{03}\) because that overlap is crossed from \(3\) back to \(0\). For a coboundary everything in the sum
			cancels, and \(h(c) = 0\). Conversely, if \(h(c) = 0\), then \(f = (0,\, c_{01},\, c_{01}+c_{12},\, c_{03})\) satisfies
			\(\delta f = c\). So \(\im\delta = \ker h\), \(h\) is onto \(G\), and \(\check H^1 \cong G\). Also \(\ker\delta\) is
			the constants, so \(\check H^0\cong G\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Covering the sphere">
	<p>
		(a) Cover the sphere by two caps, each missing one pole. What is the nerve, and why does the nerve theorem not apply?
		(b) Draw a tetrahedron on the sphere (four vertices, six great-circle edges, four triangular faces) and let \(U_i\) be a
		slightly enlarged copy of face \(i\). What is the nerve now? What does the nerve theorem say?
	</p>
	{#snippet hint()}
		<p>In (b), which collections of faces share a point? Faces that share an edge; three faces at a vertex; and all four?</p>
	{/snippet}
	{#snippet solution()}
		<p>
			(a) Two vertices and one edge: a segment, which is contractible. The overlap of the caps is a band around the equator,
			which is not contractible (it contains a loop that cannot be shrunk), so the cover is not good and the theorem does
			not apply; indeed the sphere is not contractible.
		</p>
		<p>
			(b) Every two faces of a tetrahedron share an edge and every three share a vertex. So, once they are enlarged a little, every pair
			and every triple of pieces overlaps; but no point is close to all four faces, so there is no \(3\)-simplex. The nerve
			is the boundary of a tetrahedron: four vertices, six edges, four triangles. Each piece is a disk, each overlap of two
			pieces is a thin strip along an edge, and each overlap of three is a small disk around a corner. All of these are
			contractible, so the cover is good, and the nerve theorem says that the sphere is homotopy equivalent to the hollow tetrahedron. The
			hollow tetrahedron has \(H^0 = \Z\), \(H^1 = 0\), \(H^2 = \Z\), the cohomology of \(S^2\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={1} title="Sheaf or not?">
	<p>
		Which of these presheaves on \(\R\) are sheaves? (a) Continuous functions with \(f(x)\ge 0\) for all \(x\). (b)
		Continuous functions with \(|f(x)|\le 1\) for all \(x\). (c) Bounded continuous functions. (d) Constant functions. (e)
		Differentiable functions with \(f' = f\). (f) Continuous functions with at most one zero in \(U\). (g) A trap:
		continuous functions with \(\int_U f = 0\) (for bounded \(U\)).
	</p>
	{#snippet hint()}
		<p>
			Ask whether the defining property can be checked near each point separately. For (g), check first that restriction
			makes sense at all.
		</p>
	{/snippet}
	{#snippet solution()}
		<p>
			(a), (b) and (e) are sheaves: each property is checked point by point, so glued functions still have it (for (e),
			the glued function is differentiable near each point, with \(f' = f\) there). (c) is not (the pieces of \(x\mapsto
			x\) on \((n-1,n+1)\) glue to an unbounded function). (d) is not (two different constants on two disjoint intervals).
			(f) is a presheaf, because cutting a function down cannot create zeros, but it is not a sheaf: the zeros of \(\sin x\) are
			\(\pi\) apart, so on each interval \((n-1, n+1)\), of length \(2 \lt \pi\), it has at most one zero, yet the glued
			function \(\sin x\) on \(\R\) has infinitely many.
		</p>
		<p>
			(g) is not even a presheaf. Take \(f(x) = \sin(\pi x)\) on \(U = (0,2)\): its integral is \(0\), so \(f\) is a
			section over \(U\). On \(V = (0,1)\) the function is positive, so its restriction has a positive integral and is not a section over
			\(V\): there is no restriction map \(F(U)\to F(V)\). Before asking about gluing, always check that the data can be
			restricted.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Cube roots">
	<p>
		Every \(z\neq 0\) has three cube roots. Describe what happens to a continuously chosen cube root as you walk once,
		twice and three times around the origin. Which group do the transition factors \(g_j = \varepsilon_{ij} g_i\) live in,
		and what is their product around the loop?
	</p>
	{#snippet solution()}
		<p>
			The cube roots of \(re^{i\theta}\) are \(r^{1/3}e^{i\theta/3}\) times \(1\), \(\omega = e^{2\pi i/3}\) and \(\omega^2\). Here \(r^{1/3}\) is the positive number whose cube is \(r\). Following one root continuously, the angle \(\theta/3\) grows by \(2\pi/3\) per turn, so one walk multiplies
			the root by \(\omega\), two by \(\omega^2\), and three bring it back. The factors \(\varepsilon_{ij}\) are cube roots
			of \(1\), a group \(\{1,\omega,\omega^2\}\cong\Z/3\) under multiplication. Multiplying the root on one arc by a cube
			root \(\zeta\) of \(1\) multiplies the product \(\varepsilon_{01}\,\varepsilon_{12}\,\varepsilon_{02}^{-1}\) by
			\(\zeta\) once and by \(\zeta^{-1}\) once, so the product does not change. With the arcs numbered anticlockwise it is
			\(\omega^{-1} = \omega^2\) (numbered clockwise, it is \(\omega\)). It is never \(1\), whatever local choices are made: a
			nontrivial class in \(\check H^1(S^1;\Z/3)\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="The Möbius band with two patches">
	<p>
		Cover the Möbius band by two patches \(U\) and \(V\) whose overlap consists of two pieces \(W_1\) and \(W_2\) (like the
		two arcs of the circle). Choose an orientation on \(U\) and one on \(V\), and let \(g_1, g_2\in\{\pm 1\}\) record
		whether they agree on \(W_1\) and on \(W_2\). Show that \(g_1 g_2 = -1\) for every choice, and that \(g_1g_2 = +1\) for
		the cylinder.
	</p>
	{#snippet solution()}
		<p>
			Flipping the orientation on \(U\) (or on \(V\)) flips both \(g_1\) and \(g_2\), so \(g_1g_2\) does not depend on the
			choices. To compute it, carry an orientation from \(W_1\) through \(U\) to \(W_2\), and back through \(V\) to
			\(W_1\): this is carrying it once around the core circle. On the Möbius band it comes back reversed, which means the
			two comparisons differ: \(g_1 g_2 = -1\). On the cylinder it comes back unchanged, so \(g_1g_2 = +1\). This is the
			class in \(\check H^1(S^1;\{\pm1\}) \cong \Z/2\) computed with the two-piece overlap, just as for the two arcs.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Penrose’s invariant">
	<p>
		Take any drawing cut into three pieces like the tribar. Show that rescaling the pieces by \(\lambda_1,\lambda_2,\lambda_3 \gt 0\) does
		not change \(d_{12}d_{23}d_{31}\). Conclude that the pieces can be assembled into one real object if and only if this product is \(1\).
	</p>
	{#snippet solution()}
		<p>
			Rescaling multiplies \(d_{ij}\) by \(\lambda_i/\lambda_j\), so the product is multiplied by
			\((\lambda_1/\lambda_2)(\lambda_2/\lambda_3)(\lambda_3/\lambda_1) = 1\). If one real object fits all three pieces, then some rescaling
			makes every ratio \(1\), and the product with them. Since the product never changes, it must have been \(1\) to begin
			with. Conversely, if \(d_{12}d_{23}d_{31} = 1\), choose \(\lambda_1 = 1\), \(\lambda_2 = d_{12}\), \(\lambda_3 =
			d_{12}d_{23}\); then the new ratios are \(d_{12}\cdot\lambda_1/\lambda_2 = 1\), \(d_{23}\cdot \lambda_2/\lambda_3 =
			1\) and \(d_{31}\cdot\lambda_3/\lambda_1 = d_{31}d_{12}d_{23} = 1\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={3} title="Sheaves on graphs: trees, loops and the Euler characteristic">
	<p>
		Consider a cellular sheaf on a graph in which every stalk is \(\R\) and every restriction map is multiplication by a
		nonzero number. (a) Show that if the graph is a tree, then \(\dim H^0 = 1\) and \(\dim H^1 = 0\). (b) Show that for any
		graph with \(V\) vertices and \(E\) edges, \(\dim H^0 - \dim H^1 = V - E\). (c) For a triangle, show that \(\dim H^0 =
		1\) if the product of the “conversion factors” around the loop is \(1\), and \(0\) otherwise.
	</p>
	{#snippet hint()}
		<p>For (b), use rank–nullity for \(\delta\colon \R^V\to\R^E\).</p>
	{/snippet}
	{#snippet solution()}
		<p>
			(a) Choose \(x\) at one vertex. Each edge condition \(F_{u\trianglelefteq e}x_u = F_{v\trianglelefteq e}x_v\)
			determines the value at the far end from the near end, and in a tree each vertex is reached along exactly one path, so
			every section is determined by one number and every number works: \(\dim H^0 = 1\). A tree with \(V\) vertices has \(V - 1\) edges, and \(\rank\delta = V - \dim H^0 = V - 1\). So \(\dim H^1 = E - \rank\delta
			= (V-1) - (V - 1) = 0\).
		</p>
		<p>
			(b) By rank–nullity, \(\dim H^0 = \dim\ker\delta = V - \rank\delta\) and \(\dim H^1 = E - \rank\delta\); subtract.
		</p>
		<p>
			(c) Going around the triangle, the edge conditions force \(x_1 = a\,x_0\), \(x_2 = b\, x_1\) and \(x_0 = c\, x_2\) for
			the three conversion factors \(a, b, c\); so \(x_0 = abc\, x_0\). If \(abc = 1\) any \(x_0\) works and \(\dim H^0 =
			1\); otherwise \(x_0 = 0\), hence everything is \(0\), and \(\dim H^0 = 0\). By (b), \(\dim H^1\) is then \(1\) or
			\(0\) respectively.
		</p>
	{/snippet}
</Exercise>

<Exercise level={3} title="Refining the two arcs">
	<p>
		Cut the bottom arc \(V\) of the two-arc cover into two overlapping arcs \(V_1, V_2\), so that \(U, V_1, V_2\) is a
		three-arc cover. Explain how a Čech \(1\)-cocycle \((c_1, c_2)\) for the two-arc cover gives one for the three-arc
		cover, and check that its loop test equals \(c_2 - c_1\) (up to sign).
	</p>
	{#snippet solution()}
		<p>
			Label the new pieces \(U_0 = U\), \(U_1 = V_1\) (containing \(W_1\)), \(U_2 = V_2\) (containing \(W_2\)). On
			\(U_{01} = W_1\) use \(c_1\); on \(U_{02} = W_2\) use \(c_2\); and on \(U_{12}\), which lies inside \(V\) where the
			old cochain has a single zero, use \(0\). The loop test is \(c_{01} + c_{12} - c_{02} = c_1 + 0 - c_2 = -(c_2 -
			c_1)\). So the two covers give the same group \(G\), and the classes match up to the direction of the loop. This is Leray’s theorem at work: replacing a Leray cover by another one does not change the Čech cohomology.
		</p>
	{/snippet}
</Exercise>

<h2 id="summary">Summary</h2>

<Recap>
	<ul>
		<li>
			An <strong>open cover</strong> splits a space into overlapping pieces; its <strong>nerve</strong> records which pieces
			overlap. For a <strong>good cover</strong> (contractible overlaps), the nerve is homotopy equivalent to the space. This is the
			nerve theorem, and it can find holes in sensor networks.
		</li>
		<li>
			<strong>Čech cochains</strong> put data on pieces and overlaps; the coboundary \((\delta f)_{ij} = f_j - f_i\) is the
			simplicial coboundary of the nerve. For three arcs on a circle, \(\check H^0 = \check H^1 = G\), detected by the loop
			test \(c_{01} + c_{12} - c_{02}\).
		</li>
		<li>
			With two arcs the overlap has two pieces. The Čech complex, with one value for each piece, still gives the right answer; the
			nerve, with its single edge, does not. <strong>Leray’s theorem</strong> says when a cover computes the true cohomology.
		</li>
		<li>
			A <strong>presheaf</strong> is data on open sets with restriction maps (arrows reversed); a <strong>sheaf</strong>
			also satisfies locality and gluing. Continuous functions and solutions of equations form sheaves; bounded and constant
			functions do not. For a sheaf, \(\check H^0 = F(X)\), the global sections.
		</li>
		<li>
			<strong>Complex numbers</strong> are points of the plane that can be multiplied: multiply the distances from \(0\), add the
			angles. The point of the unit circle at angle \(\theta\) is \(e^{i\theta}\).
		</li>
		<li>
			The monodromy of \(\sqrt z\) and \(\log z\), the orientations of the Möbius band and Penrose’s impossible triangle
			are all nontrivial classes in \(\check H^1\). Local solutions exist everywhere, and no choice of them agrees on every overlap.
		</li>
		<li>
			<strong>Cellular sheaves</strong> on graphs bring all this to data. \(H^0\) is the space of consistent global pictures,
			and the heat flow of the sheaf Laplacian finds them, with every vertex listening only to its neighbours.
		</li>
	</ul>
</Recap>

<h2 id="further-reading">Further reading</h2>

<FurtherReading items={reading} />
