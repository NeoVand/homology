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
	import Tone from '$lib/components/prose/Tone.svelte';
	import Term from '$lib/components/prose/Term.svelte';
	import Conjecture from '$lib/components/prose/Conjecture.svelte';
	import Ref from '$lib/components/prose/Ref.svelte';
	import FurtherReading from '$lib/components/prose/FurtherReading.svelte';
	import Cite from '$lib/components/prose/Cite.svelte';
	import BundleSections from '$lib/figures/cohomology/characteristic-classes/BundleSections.svelte';
	import CombBall from '$lib/figures/cohomology/characteristic-classes/CombBall.svelte';
	import IndexExplorer from '$lib/figures/cohomology/characteristic-classes/IndexExplorer.svelte';
	import TriangulationFlow from '$lib/figures/cohomology/characteristic-classes/TriangulationFlow.svelte';
	import TurningCurve from '$lib/figures/cohomology/characteristic-classes/TurningCurve.svelte';
	import SliceSurface from '$lib/figures/cohomology/characteristic-classes/SliceSurface.svelte';
	import AngleExcess from '$lib/figures/cohomology/characteristic-classes/AngleExcess.svelte';
	import BallSkin from '$lib/figures/cohomology/characteristic-classes/BallSkin.svelte';
	import SphereSlices from '$lib/figures/cohomology/characteristic-classes/SphereSlices.svelte';

	import SpreadOut from '$lib/figures/cohomology/characteristic-classes/SpreadOut.svelte';
	import GaussBonnetSculptor from '$lib/figures/cohomology/characteristic-classes/GaussBonnetSculptor.svelte';
	import MonopolePatches from '$lib/figures/cohomology/characteristic-classes/MonopolePatches.svelte';
	import MomentumTorus from '$lib/figures/cohomology/characteristic-classes/MomentumTorus.svelte';

	const reading = [
		{
			title: 'Visual Differential Geometry and Forms',
			author: 'Tristan Needham (Princeton University Press, 2021)',
			url: 'https://doi.org/10.1515/9780691219899',
			note: 'A picture-first account of curvature, the Theorema Egregium, geodesic triangles and Gauss–Bonnet, written for readers who want to see why. Undergraduate level.',
			kind: 'book' as const
		},
		{
			title: 'General Investigations of Curved Surfaces',
			author: 'Carl Friedrich Gauss (1827), translated by J. C. Morehead and A. M. Hiltebeitel (1902)',
			url: 'https://www.gutenberg.org/ebooks/36856',
			note: 'Gauss’s own paper: the measure of curvature, the Theorema Egregium (article 12) and the angle-excess theorem (article 20). Surprisingly readable, and free.',
			kind: 'paper' as const,
			free: true
		},
		{
			title: 'Topology from the Differentiable Viewpoint',
			author: 'John Milnor (1965; Princeton Landmarks, 1997)',
			url: 'https://press.princeton.edu/books/paperback/9780691048338/topology-from-the-differentiable-viewpoint',
			note: 'Sixty-odd pages of perfect exposition: degree, the index of a zero and the Poincaré–Hopf theorem (§6). Advanced undergraduate level.',
			kind: 'book' as const
		},
		{
			title: 'Discrete Differential Geometry: An Applied Introduction',
			author: 'Keenan Crane (lecture notes, CMU)',
			url: 'https://www.cs.cmu.edu/~kmcrane/Projects/DDG/paper.pdf',
			note: 'Curvature on triangle meshes, angle defects and the discrete Gauss–Bonnet theorem (§5.5), which is the mathematics behind the sculptor figure, with many illustrations and coding exercises.',
			kind: 'notes' as const,
			free: true
		},
		{
			title: 'Vector Bundles and K-Theory',
			author: 'Allen Hatcher (online book, version 2.2, 2017)',
			url: 'https://pi.math.cornell.edu/~hatcher/VBKT/VBpage.html',
			note: 'Vector bundles from the ground up, with Stiefel–Whitney, Chern and Euler classes and the classification of line bundles. Graduate level, free, and in the same friendly voice as Hatcher’s Algebraic Topology.',
			kind: 'book' as const,
			free: true
		},
		{
			title: 'Characteristic Classes',
			author: 'John Milnor and James Stasheff (Princeton, 1974)',
			url: 'https://doi.org/10.1515/9781400881826',
			note: 'The classic reference for Stiefel–Whitney, Euler, Chern and Pontryagin classes. Graduate level, famously clear.',
			kind: 'book' as const
		},
		{
			title: 'Differential Forms in Algebraic Topology',
			author: 'Raoul Bott and Loring Tu (Springer GTM 82, 1982)',
			url: 'https://doi.org/10.1007/978-1-4757-3951-0',
			note: 'Euler and Thom classes, Chern classes via the splitting principle, and the Čech–de Rham viewpoint of the previous chapter. First-year graduate level.',
			kind: 'book' as const
		},
		{
			title: 'Cup product and intersections',
			author: 'Michael Hutchings (lecture handout, 2011)',
			url: 'https://math.berkeley.edu/~hutching/teach/215b-2011/cup.pdf',
			note: 'Short notes explaining, among other things, why the Euler class is Poincaré dual to the zero set of a section.',
			kind: 'notes' as const,
			free: true
		},
		{
			title: 'Geometry, Topology and Physics',
			author: 'Mikio Nakahara (2nd edition, CRC Press)',
			url: 'https://doi.org/10.1201/9781315275826',
			note: 'The standard bridge for physicists: bundles, connections, characteristic classes, the Dirac monopole and Berry’s phase.',
			kind: 'book' as const
		},
		{
			title: 'The Geometry of Physics',
			author: 'Theodore Frankel (3rd edition, Cambridge University Press, 2011)',
			url: 'https://doi.org/10.1017/CBO9781139061377',
			note: 'A rich, physically motivated tour of forms, curvature, bundles and characteristic classes, including monopoles and gauge fields.',
			kind: 'book' as const
		},
		{
			title: 'Quantised singularities in the electromagnetic field',
			author: 'Paul Dirac (Proc. R. Soc. A 133, 1931)',
			url: 'https://doi.org/10.1098/rspa.1931.0130',
			note: 'The paper in which the magnetic monopole and the quantisation of electric charge first appear.',
			kind: 'paper' as const
		},
		{
			title: 'Holonomy, the Quantum Adiabatic Theorem, and Berry’s Phase',
			author: 'Barry Simon (Phys. Rev. Lett. 51, 1983)',
			url: 'https://doi.org/10.1103/PhysRevLett.51.2167',
			note: 'Four pages that identify Berry’s phase as holonomy and the TKNN integers as Chern numbers. Research level, but short.',
			kind: 'paper' as const
		},
		{
			title: 'Colloquium: Topological insulators',
			author: 'M. Zahid Hasan and Charles L. Kane (Rev. Mod. Phys. 82, 2010)',
			url: 'https://arxiv.org/abs/1002.3895',
			note: 'The standard review of the Z/2 cousins of the Chern number and the materials that carry them, written for physicists outside the field.',
			kind: 'paper' as const,
			free: true
		}
	];
</script>

<Epigraph author="Carl Friedrich Gauss" source="abstract of General Investigations of Curved Surfaces (1827), trans. Morehead &amp; Hiltebeitel"
	>The excess of the sum of the angles of a triangle formed by shortest lines over two right angles is equal to the total
	curvature of the triangle.</Epigraph
>

<p class="lead">
	You cannot comb a coconut. You proved it in <Ref to="homology/invariance" hash="hairy-ball" />: however you brush, somewhere
	a tuft will not lie down, or the hair swirls around a bald spot. Now ask how badly the combing has to fail. Count the trouble
	spots, give each of them a number that says how the hair turns around it, and add. You get \(2\), whoever holds the comb.
	Next, take the lump of clay from the first page of this book, roll it into a ball, and then squash it, dent it, pull out a
	nose. Its curvature changes everywhere. Add it up over the whole surface and you get \(4\pi\), every time, which is \(2\pi\)
	times the same \(2\).
</p>

<p>
	So a hairdresser and a sculptor who have never met keep arriving at the same number. How can that be? A combing is a choice
	of one arrow at every point, and curvature is a measurement at every point; neither of them can see further than the end of
	its nose. The number they agree on belongs to the shape as a whole. It is the Euler characteristic \(\chi = V - E + F\) of
	the sphere. This chapter explains how <em>local geometry knows global topology</em>.
</p>

<p>
	The explanation begins where the last chapter stopped. There we laid numbers over a space and compared them where two pieces
	overlap. Now we put a whole line, or a whole plane, over every point, and where two pieces overlap the planes have to be
	fitted together with a turn. What these turns amount to is recorded by a family of cohomology classes, the
	<em>characteristic classes</em>. They explain the \(2\), and they reach a good deal further than coconuts. They give a famous
	argument for why electric charge should come in whole units, and they explain why a certain electrical measurement keeps
	coming out, sample after sample, as a whole multiple of the same unit.
</p>

<Ahead>
	<p>
		By the end of the chapter you will be able to say, before anyone picks up a comb, what the tufts and whirls on any surface
		must add up to. You will know why every potato has the same total curvature as a ball, and what the comb and the clay have
		to do with each other. You have all the ingredients already: the Euler characteristic
		(<Ref to="topology/euler-characteristic" />), de Rham cohomology (<Ref to="cohomology/de-rham" />), Poincaré duality
		(<Ref to="cohomology/poincare-duality" />) and the Čech cocycles of the last chapter (<Ref to="cohomology/sheaves" />). The
		final section, on physics, is a guided tour. Read it for pleasure; nothing later in the book needs it.
	</p>
</Ahead>

<h2 id="vector-bundles">Families of vector spaces</h2>

<p>
	Stand at a point \(p\) of a sphere. The directions in which you can walk without leaving the surface form a flat plane
	touching the sphere at \(p\): the <Term t="tangent-space">tangent plane</Term> \(T_pS^2\) of <Ref to="topology/manifolds"
	/>. Every point has its own tangent plane, and as \(p\) moves the plane tilts with it. Each one is a copy of \(\R^2\), a
	<Term t="vector-space">vector space</Term> in which arrows can be added and scaled. But there is no single, natural way to
	match the plane at the north pole with a plane at the equator. The whole collection, one plane attached at every
	point and varying continuously, is called the <dfn>tangent bundle</dfn> \(TS^2\).
</p>

<p>
	A simpler example lives over a circle. Attach to every point of a circle a short segment, a copy of the real line \(\R\)
	(we draw only a piece of it). If all the segments stand upright, they sweep out a <strong>cylinder</strong>. If instead
	they turn slowly as we go round, so that after one full trip the segment has turned upside down, they sweep out a
	<strong>Möbius band</strong>. Look at either one near any point and you see the same thing, a little strip: a piece of
	circle times a piece of line. Only the whole band tells them apart.
</p>

<Definition title="Vector bundle" id="def-vector-bundle">
	<p>
		A <dfn>vector bundle of rank \(n\)</dfn> over a space \(B\) (the <em>base</em>) is a space \(E\) (the <em>total
		space</em>) with a continuous map \(\pi\colon E\to B\), which sends every vector to the point it sits over, such that
	</p>
	<ul>
		<li>
			each <dfn>fibre</dfn> \(E_b = \pi^{-1}(b)\), the part of \(E\) sitting over the point \(b\), is a vector space of
			dimension \(n\);
		</li>
		<li>
			\(E\) is <em>locally trivial</em>: every point of \(B\) has an open neighbourhood \(U\) over which \(E\) looks like a
			product, \(\pi^{-1}(U)\cong U\times\R^n\), by a homeomorphism that carries each fibre \(E_b\) to
			\(\{b\}\times\R^n\) by a linear map.
		</li>
	</ul>
	<p>
		A bundle of rank \(1\) is a <dfn>line bundle</dfn>. The bundle \(B\times\R^n\) itself is the <dfn>trivial bundle</dfn>;
		a bundle is called trivial if it is isomorphic to it.
	</p>
</Definition>

<p>
	(In this definition \(\pi\) is the name of a map. Everywhere else in the chapter it is the number.) The cylinder
	\(S^1\times\R\) is the trivial line bundle over the circle. The Möbius band is a line bundle over the circle
	too, and we are about to prove that it is not trivial. The tangent bundle of a surface is a bundle of rank \(2\).
</p>

<p>
	Local triviality is where the last chapter comes in. Cover the base by open sets \(U_i\) over which the bundle is a
	product, with coordinates chosen on each. Over a point \(b\) of an overlap \(U_i \cap U_j\) every vector of the fibre is
	described twice, by a column of coordinates \(x_i\) and by a column \(x_j\), and the two are related by an <em>invertible</em> matrix (one that another matrix can undo), \(x_i = g_{ij}(b)\,x_j\), which depends continuously on \(b\). If your axes are your neighbour’s, turned by some angle, then \(g_{ij}(b)\) is a <Ref to="prelude/circle" hash="turning">turning matrix</Ref>, and the angle may change as \(b\) moves along the overlap. These matrices are the <dfn>transition functions</dfn>
	of the bundle. On triple overlaps they satisfy \(g_{ik} = g_{ij}\,g_{jk}\): going from \(k\) to \(i\) directly is the same as
	going by way of \(j\). That is a Čech cocycle condition, written multiplicatively. (Mind the order of the indices. Here
	\(g_{ij}\) leads from piece \(j\) to piece \(i\); the signs of <Ref to="cohomology/sheaves" /> led the other way, which for a
	sign makes no difference.)
</p>

<p>
	For a line bundle each \(g_{ij}(b)\) is a single nonzero number. Cover the circle by two arcs, whose overlap has two pieces.
	For the cylinder we can take \(g = +1\) on both pieces; for the Möbius band, \(g = +1\) on one piece and \(g = -1\) on the
	other. Choosing other coordinates on the arcs changes \(g\) by a coboundary, as in the last chapter, but no choice
	turns the second cocycle into the first. (Larger matrices do not commute, so for bundles of higher rank the classes of cocycles
	form only a set, not a group. The idea is the same.)
</p>

<KeyIdea>
	<p>
		A vector bundle is put together from trivial pieces by transition functions, and these form a Čech cocycle. Stop caring
		about the choice of coordinates, and what is left of the cocycle is its class. The twist <em>is</em> a cohomology class.
	</p>
</KeyIdea>

<h2 id="sections">Sections: choosing a vector at every point</h2>

<p>
	Here is a test that tells the cylinder from the Möbius band. Take a pencil and draw a line once around the band,
	crossing every fibre once, without ever touching the core circle that runs down the middle. On the cylinder it
	is easy: draw a line parallel to the core. On the Möbius band, try it in the figure below. The line you are drawing has
	a name.
</p>

<Definition title="Section" id="def-section">
	<p>
		A <dfn>section</dfn> of a vector bundle \(\pi\colon E \to B\) is a continuous map \(s\colon B\to E\) with \(\pi(s(b)) =
		b\) for every \(b\): a continuous choice of one vector \(s(b)\) in each fibre \(E_b\). The <dfn>zero section</dfn> picks
		the zero vector everywhere. A section of the tangent bundle of a surface is a <dfn>vector field</dfn>: an arrow tangent
		to the surface at every point.
	</p>
</Definition>

<p>
	The word is the one you know from the last chapter: the sections of a bundle over an open set \(U\) form a sheaf, and a section
	over the whole base is a global section of it. There is always at least one, the zero section. The interesting question is
	whether there is a better one:
</p>

<Question>
	<p>Does a given bundle have a section that is <em>nowhere zero</em>?</p>
</Question>

<p>
	For a trivial bundle the answer is yes: take the same nonzero vector of \(\R^n\) over every point. So whenever the answer is
	no, the bundle must be twisted, and the pencil test suggests that the Möbius band is the first example.
</p>

<Figure num="4.8.1" title="Sections of the cylinder and the Möbius band" hint="Drag the gold points in the strip · switch bundles · drag the 3D view">
	<BundleSections />
	{#snippet caption()}
		Above, the bundle: each blue segment is a fibre, a copy of \(\R\) whose midpoint is \(0\); the golden curve is a
		section. Below, the same band cut open along one fibre and laid flat. For the cylinder the two cut edges are glued
		directly; for the Möbius band they are glued upside down, so a curve that starts above the middle must arrive below it.
		The zeros of the section are marked in rose.
	{/snippet}
</Figure>

<Proposition title="Every section of the Möbius band has a zero" id="prop-mobius">
	<p>
		Every section of the Möbius line bundle vanishes somewhere. Hence the Möbius band is not a trivial bundle.
	</p>
</Proposition>

<Proof>
	<p>
		Cut the band open along the fibre over one point of the circle, as in the strip of the figure. A section becomes a
		continuous function \(s\colon[0,2\pi]\to\R\), the height of the curve above the middle, and the upside-down gluing says
		\(s(2\pi) = -s(0)\). If \(s(0) = 0\) we have found a zero. Otherwise \(s(0)\) and \(s(2\pi)\) have opposite signs, and the continuous function \(s\) is zero somewhere in between: a graph drawn without lifting the pen cannot get from one side of \(0\) to the other without crossing it. (This is the <em>intermediate value theorem</em>, and it rests on the interval being in one piece, as we saw in <Ref to="topology/spaces" />.)
	</p>
</Proof>

<p>
	For line bundles the question is decisive: a line bundle has a nowhere-zero section if and only if it is trivial. (Given
	such a section \(s\), every vector in the fibre over \(b\) is \(t\,s(b)\) for one number \(t\) and no other, so \((b,t)\) are
	coordinates that make the bundle a product.) So the Möbius band really is twisted, and in a moment we will see that it is
	the only twisted line bundle over the circle.
</p>

<p>
	There is a cohomology class that tells the two bands apart. Of a transition function of a line bundle only the <em>sign</em>
	matters topologically: a positive number can be slid to \(1\) without ever meeting \(0\), and a negative one cannot. So a line
	bundle gives a Čech cocycle of signs \(\pm1\), and its class lives in \(\check H^1(B;\{\pm1\}) = H^1(B;\Z/2)\). (Write \(0\) for \(+1\) and \(1\) for \(-1\), and multiplying signs becomes adding mod \(2\).)
</p>

<Definition title="The first Stiefel–Whitney class" id="def-w1">
	<p>
		The <dfn>first Stiefel–Whitney class</dfn> \(w_1(E)\in H^1(B;\Z/2)\) of a real vector bundle is the class of the signs
		of the determinants of its transition functions (positive where the two systems of coordinates agree about the
		orientation of the fibre, negative where they do not). It is zero if and only if the bundle can be oriented, that is, if
		the fibres can be given orientations that vary continuously. For a surface \(M\), \(w_1(TM) = 0\) exactly when \(M\) is
		<Term t="orientable">orientable</Term>.
	</p>
</Definition>

<p>
	Read as a cochain, \(w_1\) answers a question about loops. Carry an orientation of the fibre once around the loop: \(w_1\) is
	\(0\) if it comes home unchanged and \(1\) if it comes home reversed. You have met it twice. For the Möbius band it is the
	nonzero element of \(H^1(S^1;\Z/2)\cong\Z/2\), the obstruction that kept the orientation sheaf of
	<Ref to="cohomology/sheaves" /> from having a global section. And for the tangent bundle of a surface it is the class in Wu’s formula
	\(x\smile x = w_1\smile x\), which we glimpsed on the Klein bottle in <Ref to="cohomology/cup-product" hash="klein" />.
</p>

<p>
	For line bundles \(w_1\) is the whole story. Over a reasonable space \(B\) there is, up to isomorphism, one real line bundle for
	every element of \(H^1(B;\Z/2)\) and no others <Cite k="hatcher-vbkt2017" loc="Prop. 3.10" />. That makes
	\(2\) over a circle (the cylinder and the Möbius band), \(4\) over a torus (\(H^1(T^2;\Z/2) \cong (\Z/2)^2\)), and only
	the trivial one over a sphere.
</p>

<Warning title="Where does the twist live?">
	<p>
		The Möbius band, as a space, has the same cohomology as a circle, because it deformation retracts onto its core circle (<Ref
			to="topology/homotopy"
		/>). So the cohomology of the band shows nothing of the twist. The twist lives in the cohomology of the <em>base</em>, as the
		class \(w_1\in H^1(S^1;\Z/2)\) of the bundle.
	</p>
</Warning>

<History title="From vector fields to a rented computer" people="stiefel">
	<p>
		Eduard Stiefel, a Zürich painter’s son, wrote his thesis under Heinz Hopf in 1935 on fields of directions on manifolds: how many
		vector fields, independent at every point, can a manifold carry? The obstructions he found, generalising the Euler characteristic,
		were the first characteristic classes. Hassler Whitney discovered them at the same time, and they are now named after both. Stiefel
		served in the Swiss army, rising to colonel, and was so often away on duty that Olga Taussky-Todd, whom Hopf had advised to talk to him, kept
		missing him. In 1948 his career turned: he founded an institute for applied mathematics at ETH Zürich, and in 1949, hearing that
		Konrad Zuse’s Z4 computer was standing in a German Alpine village, he went to see it and rented it. Among the methods his group
		developed is the conjugate gradient algorithm <Cite k="oconnor-robertson-stiefel" />.
	</p>
</History>

<h2 id="hairy-balls">Combing a hairy ball</h2>

<p>
	Now take the tangent bundle of the sphere. A nowhere-zero section would be a combing with no bald spot and no cowlick (a tuft
	that will not lie down). <Ref to="homology/invariance" /> showed with homology that there is none: <Term
		t="hairy-ball-theorem">every continuous tangent vector field on \(S^2\) vanishes somewhere</Term
	>. On a torus, by contrast, you can comb the hair flat, all the way around the hole. What is new is the counting. The next figure
	puts a number on every zero. The rest of this section explains the numbers, and the next section says what they have to
	add up to, and why.
</p>

<Figure num="4.8.2" title="Combing the sphere and the torus" hint="Choose a surface and a field · press a zero to see it · drag to rotate">
	<CombBall />
	{#snippet caption()}
		Hair combed along a tangent vector field; the glints run the way the comb went. Where the field is zero the hair stands
		on end. Every field on the sphere has such a place. Here you find two centres, a source and a sink, one cowlick that counts
		double, and twenty-six zeros at once, and the indices (the numbers in the picture, explained just below) always add up to
		\(2\). On the torus the hair can lie flat everywhere. A steady wind blowing across a doughnut has four zeros, whose indices
		add up to \(0\).
	{/snippet}
</Figure>

<h3>The index of a zero</h3>

<p>
	A zero of a vector field can look like many things: a <em>source</em> (everything flows out), a <em>sink</em>
	(everything flows in), a <em>centre</em> (everything circulates), a <em>saddle</em> (flowing in along one line and out
	along another). To describe a zero by a single number, draw a small loop around it that encloses no other zero, walk
	once around the loop anticlockwise, and watch the arrow of the field. When you are back, the arrow is back too, so it has
	turned a whole number of times: the <Term t="winding-number">winding number</Term> of <Ref to="topology/homotopy" />,
	now applied to the direction of the field.
</p>

<Definition title="Index of a zero" id="def-index">
	<p>
		The <dfn>index</dfn> of an isolated zero (one with no other zero nearby) of a vector field in the plane is the number of
		anticlockwise turns made by the field’s arrow as you go once anticlockwise around a small loop enclosing the zero and no
		other. On a surface, use coordinates near the zero and do the same. (It does not matter which: coordinates that reverse the
		orientation reverse the walk and the turning together, and the index stays the same.)
	</p>
</Definition>

<p>
	Walk around a source. The arrow always points away from the centre, so it turns once with you: index \(+1\). The same
	happens at a sink (the arrow points inwards and still turns once) and at a centre (the arrow points sideways, and again
	turns once). At a saddle the arrow turns once the <em>other</em> way: index \(-1\). There are zeros of index \(+2\)
	(a <em>dipole</em>, like the field lines of a bar magnet seen from far away) and \(-2\) (a <em>monkey saddle</em>, with room for
	two legs and a tail), and every other integer occurs too. The size of the loop does not matter. If you shrink the loop, the
	winding number changes continuously, and an integer that changes continuously does not change.
</p>

<Figure num="4.8.3" title="Index explorer" hint="Choose a zero and walk around it · in the playground, drag zeros and the loop">
	<IndexExplorer />
	{#snippet caption()}
		The colour shows the direction of the field; the wheel in the corner says which is which (gold points right, violet
		up-left, teal down-left…), and its spiral records how far the arrow has turned. Around a zero of
		index \(k\) the colours go round \(|k|\) times, and they go backwards when \(k\) is negative. In the playground, the winding number of
		the dashed loop is always the sum of the indices of the zeros inside it, and a zero at infinity tops the total up to
		\(2\).
	{/snippet}
</Figure>

<p>
	The playground shows the key property of the index: it adds up. A big loop around several zeros has winding number equal to the
	<em>sum</em> of their indices. Cut the region inside the loop into small pieces, each around one zero. The turnings
	along the interior cuts cancel, because each cut is walked twice, in opposite directions, and only the big loop is left.
</p>

<p>
	The playground also shows something stranger. Think of the plane as a sphere with one point missing, by the stereographic
	projection of <Ref to="topology/manifolds" />, and fill that point back in. (Near it the arrows may first have to be
	shortened, so that the field stays continuous there; an index looks only at directions, so nothing is lost.) What happens at
	the new point? Try the plainest field there is: all arrows parallel, no zeros in the plane. On the sphere its flow lines
	become circles that all leave the missing point on one side and return to it on the other. That is a dipole, of index \(2\). In
	general the index at infinity is \(2 - w\), where \(w\) is the sum of the indices of the zeros in the plane. (When \(w = 2\)
	this is \(0\): the field need not vanish at infinity at all.) So however you arrange the zeros, the total on the sphere is \(2\). So far this is something we have seen in one field and can try in the playground. The reason comes in the next section, with a theorem that knows the total for every surface.
</p>

<h2 id="poincare-hopf">Poincaré–Hopf: the zeros know the shape</h2>

<p>
	Add up the indices in Figure 4.8.2. On the sphere every field comes to \(2\): spinning about an axis gives two
	centres, \(1 + 1\); flowing from pole to pole gives a source and a sink, \(1 + 1\); the dipole has a single zero of
	index \(2\). On the torus the total is \(0\): the field around the hole has no zeros at all, and the wind blowing
	across the doughnut has a source and a sink on the outside and two saddles on the inside, \(1 + 1 - 1 - 1\). Two
	surfaces, two totals, and neither budges however the hair is combed. You have seen both numbers before:
	\(\chi(S^2) = 2\) and \(\chi(T^2) = 0\). This is what <Ref to="topology/euler-characteristic" hash="deeper" /> promised when it
	let a breeze blow over a surface.
</p>

<Theorem label="Theorem (Poincaré–Hopf)" id="thm-poincare-hopf">
	<p>
		Let \(M\) be a closed surface and \(v\) a continuous tangent vector field on \(M\) with finitely many zeros. Then the sum
		of the indices of the zeros is the Euler characteristic of \(M\):
		\[ \sum_{v(p) = 0} \operatorname{ind}_p(v) = \chi(M). \]
	</p>
</Theorem>

<p>
	(The same statement holds for closed manifolds of any dimension, with the index defined using spheres instead of
	loops.) Henri Poincaré proved the theorem for surfaces <Cite k="poincare1885" />, and Heinz Hopf proved it in
	every dimension <Cite k="hopf1927" />; the place to read about it is <Cite k="milnor1965" loc="§6" text />, a slim
	classic.
</p>

<p>
	The theorem makes predictions about surfaces we have not combed. A double torus has \(\chi = -2\). Stand it on end and
	let water run down it. There is a source at the top, a sink at the bottom and four saddles, one at the top and one at the bottom
	of each hole, and indeed \(1 + 1 - 4 = -2\).
</p>

<h3>Why it is true: a sketch</h3>

<p>
	The proof has two parts. First, <strong>the total index is the same for every vector field</strong> on \(M\). Take two fields
	\(v_0\) and \(v_1\) and slide the one into the other, through \((1-t)\,v_0 + t\,v_1\) for \(t\) from \(0\) to \(1\). On the way
	the zeros move, and they can collide, merge or split. Draw a loop around the place where that happens. As long as no zero crosses the
	loop, the winding number along it changes continuously, hence not at all, and so the indices inside add up to the same
	number before and after. (Making this airtight takes care, but this is the idea.)
</p>

<p>
	Second, <strong>compute the total for one cleverly chosen field</strong>. Triangulate \(M\) (<Ref
		to="topology/simplicial-complexes"
	/>) and let everything flow away from the vertices, along the edges to the midpoints of the edges, and then into the middles
	of the triangles.
</p>

<Figure num="4.8.4" title="The field that counts V − E + F">
	<TriangulationFlow />
	{#snippet caption()}
		On a triangulated surface, put a source at every vertex (index \(+1\)), a saddle at the middle of every edge (index
		\(-1\): flow arrives from the two ends and leaves towards the two neighbouring faces) and a sink at the centre of every
		face (index \(+1\)). The total index is \(V - E + F = \chi(M)\).
	{/snippet}
</Figure>

<p>
	So the total index of this field is \(V - E + F\), which is \(\chi(M)\) by <Ref to="topology/euler-characteristic" />, and by the
	first part every other field has the same total. That is Poincaré–Hopf. (You have already seen such a field: the sphere with
	twenty-six zeros in Figure 4.8.2 is this one, for the octahedron, and its indices add up to \(6 - 12 + 8 = 2\).)
</p>

<Example title="Consequences">
	<ul>
		<li>
			<strong>The hairy ball theorem</strong> again: \(\chi(S^2) = 2\neq 0\), so every field on the sphere has at least one
			zero. Now we know more. If it has only one, that zero has index \(2\).
		</li>
		<li>
			<strong>The converse:</strong> on a closed connected surface (indeed on a closed connected manifold of any dimension) with \(\chi = 0\), such
			as the torus or the Klein bottle, there is a field with no zeros at all. This is also due to Hopf.
		</li>
		<li>
			<strong>A surface with \(\chi \lt 0\)</strong> needs zeros of negative index. A double torus cannot be combed
			without at least one saddle, or a more complicated parting such as a monkey saddle.
		</li>
	</ul>
</Example>

<h3>The Euler class</h3>

<p>
	Poincaré–Hopf says that the sum of the indices does not depend on the vector field. Nothing in that idea
	needs the planes to be tangent planes. Take any oriented bundle of rank \(2\) over an oriented surface \(M\), that is, any family of
	planes with a direction of turning, called anticlockwise, chosen continuously in each of them. It has sections, the sections
	have zeros, and we can count them in the same way. Only the word <em>index</em> needs a second look, because now you
	walk in one plane and the arrow turns in another.
</p>

<p>
	Let \(p\) be an isolated zero of a section \(s\). Over a small disk around \(p\) the bundle is a product, so we may regard all the
	fibres there as one and the same plane, and \(s\) as an arrow in that plane which changes as you move about in the disk. Walk
	once around \(p\) and count the turns of the arrow. The orientation of \(M\) says which way round you must walk, and the
	orientation of the bundle says which turns of the arrow count as positive. (Someone else may see the bundle as a product in another
	way. But over a disk the two ways can be slid into each other, and a whole number cannot change by sliding: the count is
	the same.) For a vector field, where the arrow turns in the very plane in which you walk, this is the old index.
</p>

<Definition title="Euler class (for rank-2 bundles over surfaces)" id="def-euler-class">
	<p>
		Let \(E\) be an oriented bundle of rank \(2\) over a closed, connected, oriented surface \(M\). The <dfn>index</dfn> of an isolated
		zero \(p\) of a section \(s\) is the number of anticlockwise turns that \(s\) makes, seen in a product \(U\times\R^2\) near
		\(p\), as you go once anticlockwise around a small loop enclosing \(p\) and no other zero.
	</p>
	<p>
		Choose a section \(s\) with finitely many zeros. The sum of their indices does not depend on \(s\),
		and it defines the <dfn>Euler class</dfn> \(e(E)\in H^2(M;\Z)\cong \Z\) of the bundle. If \(E\) has a nowhere-zero
		section, then \(e(E) = 0\) (count the zeros of that section: there are none); over a surface the converse holds too. For
		the tangent bundle, Poincaré–Hopf says
		\[ e(TM) = \chi(M). \]
	</p>
</Definition>

<p>
	Why does the sum not depend on \(s\)? For the same reason as before: slide one section into another, through
	\((1-t)\,s_0 + t\,s_1\), and at no moment can the sum jump. The Euler class is our main example of a characteristic class. It turns
	the question “is there a nowhere-zero section?” into arithmetic.
</p>

<p>
	But why call a number a cohomology class? Two more descriptions of \(e\) show it. The first is an <em>obstruction cocycle</em>.
	Try to build a nowhere-zero section one cell at a time. Over the vertices and edges of a triangulation it is easy: in a
	plane you can walk from any nonzero vector to any other without meeting \(0\). Over each triangle the section is
	already given on the boundary loop, and it extends without zeros across the triangle exactly when its winding number around that loop is \(0\). (A loop of nonzero arrows is a loop in the punctured plane. By <Ref to="topology/homotopy" hash="circle">Chapter 2.3</Ref> it can be shrunk there only if it winds \(0\) times, and the shrinking loop sweeps out the triangle.) So every triangle gets a whole number. These numbers form a
	\(2\)-cochain, in fact a \(2\)-cocycle, and its class is \(e(E)\).
</p>

<p>
	The second is the one that <Ref to="cohomology/poincare-duality" /> announced. Take a generic section, one whose zeros
	are as simple as possible, each of index \(\pm1\). Counted with these signs, the zeros are a \(0\)-cycle, and the Euler class
	is its Poincaré dual. In this form it works in every dimension. An oriented bundle of
	rank \(n\) has an Euler class in \(H^n\): it is the first obstruction to a nowhere-zero section,
	it is dual to the zeros of a generic section, and for the tangent bundle of a closed oriented manifold it adds up to
	\(\chi(M)\) <Cite k="milnor-stasheff1974" loc="§9, Cor. 11.12, Thm 12.5" />.
</p>

<h2 id="curvature">Curvature from scratch</h2>

<p>
	So much for the comb. The clay starts with a more elementary question: how curved is a curve?
</p>

<h3>Curves: turning per unit length</h3>

<p>
	Drive along a road. On a straight stretch your steering wheel is centred; on a bend you turn it. The <dfn
		>curvature</dfn
	> \(\kappa\) (the Greek letter kappa) of a curve at a point is the rate at which its direction turns, per unit of distance
	travelled:
	\[ \kappa = \frac{d\theta}{ds}, \]
	where \(\theta\) is the angle of the tangent direction and \(s\) is arc length, the distance on your odometer. A straight line has
	\(\kappa = 0\). A circle of radius \(r\) turns through \(2\pi\) radians in a length of \(2\pi r\), so \(\kappa = 1/r\): small
	circles are very curved, huge ones nearly straight. For a plane curve we keep a sign: positive for left turns, negative for right.
</p>

<p>
	Add up the curvature all the way around a closed curve and you get the total angle through which its tangent turns,
	\(\oint \kappa\, ds\). Since the direction returns to where it started, the total is a whole number of full turns.
</p>

<Figure num="4.8.5" title="The total turning of a closed curve" hint="Drag the gold points · drive around the curve">
	<TurningCurve />
	{#snippet caption()}
		The comb shows the curvature along the curve: gold teeth where it turns left, teal where it turns right, longer where
		it turns more sharply. Drive once around it: the needle of the dial points the way you are going, and its spiral records
		every turn, left and right. However you drag the points, a whole lap makes a whole number of turns: \(+1\) for a simple
		loop traversed anticlockwise, \(0\) for a figure eight, \(2\) with an extra loop.
	{/snippet}
</Figure>

<Theorem label="Theorem (total turning)">
	<p>
		For a smooth closed plane curve that never stops (its velocity is never zero), \(\oint \kappa\,ds = 2\pi k\), where the
		<dfn>turning number</dfn> \(k\) is an integer. If the curve is simple (does not cross itself), then \(k = \pm 1\)
		(the <em>Umlaufsatz</em>; the classic proof is that of <Cite k="hopf1935" text />).
	</p>
</Theorem>

<p>
	This is a one-dimensional preview of Gauss–Bonnet: a local quantity, \(\kappa\), adds up to a topological one. For a
	polygon, all the turning happens at the corners, and the theorem becomes <Ref to="prelude/addresses" hash="polygons">a fact we packed at the start</Ref>: walk round a convex polygon, and the angles you turn through at the corners, its <em>exterior angles</em>, add up to \(360^\circ\). It is also what stood behind the pond in <Ref to="prelude/circle" hash="one-step-outside" />: whoever goes round it one step outside walks \(2\pi\) steps more than the edge, however dented it is, because they turn once in all.
</p>

<h3>Surfaces: two curvatures and their product</h3>

<p>
	At a point \(p\) of a surface there is one line perpendicular to the surface, the <em>normal line</em>. Slice the surface with
	planes that contain it, as you would halve an apple through its stalk. Each slice is a curve
	through \(p\) with its own curvature, the <dfn>normal curvature</dfn> in that direction. (Choose one of the two directions of the
	normal line; the curvature counts as positive if the curve bends towards it.)
</p>

<p>
	As the slicing plane turns around the normal line, the normal curvature varies between a
	largest value \(k_1\) and a smallest \(k_2\), the <dfn>principal curvatures</dfn>. Leonhard Euler showed, in a memoir
	written in 1763, that they occur in perpendicular directions, and that these two numbers decide all the others: the slice at
	an angle \(\theta\) to the first direction has curvature \(k(\theta) = k_1\cos^2\theta + k_2\sin^2\theta\) <Cite
		k="euler1767"
	/>.
</p>

<Definition title="Gaussian curvature" id="def-gaussian-curvature">
	<p>
		The <dfn>Gaussian curvature</dfn> of a surface at a point is the product of the principal curvatures,
		\[ K = k_1\,k_2. \]
	</p>
</Definition>

<Figure num="4.8.6" title="Slicing a surface" hint="Choose a shape · turn the plane · drag to rotate">
	<SliceSurface />
	{#snippet caption()}
		A plane through the normal at \(p\) cuts the surface along a glowing curve. The thin circle is the one that fits the curve
		best at \(p\), and if its radius is \(r\) the curve has curvature \(\pm1/r\) there: gold where it bends towards the normal,
		teal where it bends away. As the plane turns, the curvature \(k(\theta)\) runs along the graph below, between \(k_1\) and
		\(k_2\), which belong to the two violet directions.
	{/snippet}
</Figure>

<ul>
	<li>
		<strong>Sphere of radius \(r\)</strong>: every slice is a great circle and bends towards the centre, so \(k_1 = k_2 = 1/r\) (with the
		normal pointing inwards) and \(K = 1/r^2 \gt 0\).
	</li>
	<li>
		<strong>Cylinder of radius \(r\)</strong>: around the cylinder \(k = 1/r\), along it \(k = 0\) (a straight line); so
		\(K = 0\). A cylinder is a rolled-up sheet of paper, and curvature in only one direction does not count.
	</li>
	<li>
		<strong>Saddle</strong> (a mountain pass, or a Pringle): it curves up in one direction and down in the perpendicular
		one, so \(k_1 \gt 0 \gt k_2\) and \(K \lt 0\).
	</li>
	<li>
		<strong>Torus</strong>: the outer half is curved like a ball (\(K \gt 0\)), the inner half, around the hole, like a
		saddle (\(K \lt 0\)), and the top and bottom circles have \(K = 0\).
	</li>
</ul>

<p>
	Turn the normal round, and \(k_1\) and \(k_2\) both change sign, so their product \(K\) does not care which side is
	which: it makes sense even on a non-orientable surface. In 1827 Gauss discovered something much deeper about it.
</p>

<blockquote>
	“If a curved surface is developed upon any other surface whatever, the measure of curvature in each point remains
	unchanged.” — <Cite k="gauss1827" loc="art. 12" text />
</blockquote>

<p>
	“Developed” means bent without stretching, as you can bend paper but not a ping-pong ball. We defined \(K\) by looking at the surface
	from outside. Gauss’s <dfn>Theorema Egregium</dfn> (“remarkable theorem”) says that it can be measured
	by an ant who lives <em>in</em> the surface and measures only lengths and angles there.
</p>

<p>
	The theorem explains why a slice of pizza
	stiffens when you curl up its crust into a U. Dough hardly stretches, so \(K = k_1k_2\) stays \(0\); once the slice is bent
	across, it cannot bend along its length too, and the tip no longer droops. It also explains why no flat map of the Earth can be
	perfect: the sphere has \(K \gt 0\), the paper \(K = 0\), and no amount of bending without stretching can change that.
</p>

<h3>Triangles on curved surfaces</h3>

<p>
	How could the ant measure \(K\)? With triangles. On a surface, the straightest possible paths are called <dfn
		>geodesics</dfn
	>; on a sphere they are arcs of great circles, like the routes of long-distance flights. A triangle whose sides are
	geodesics is a <dfn>geodesic triangle</dfn>. In the plane its angles <Ref to="prelude/addresses" hash="polygons">add up to</Ref> \(\pi\) (180°). On a sphere they add up to
	more.
</p>

<Figure num="4.8.7" title="Angle excess on a sphere" hint="Drag the gold corners · drag elsewhere to turn the sphere">
	<AngleExcess />
	{#snippet caption()}
		A geodesic triangle on a sphere of radius \(R\). Its angles add up to more than \(180^\circ\), and the excess
		\(\alpha + \beta + \gamma - \pi\) equals the area divided by \(R^2\), which is the curvature \(K = 1/R^2\) integrated
		over the triangle. The octant triangle has three right angles: excess \(\pi/2\), and area one eighth of \(4\pi R^2\).
	{/snippet}
</Figure>

<Theorem label="Theorem (Gauss, 1827)" id="thm-angle-excess">
	<p>
		Let \(T\) be a disk-shaped piece of a surface bounded by three geodesic arcs, a geodesic triangle, with angles
		\(\alpha, \beta, \gamma\). Then
	</p>
	<p>
		\[ \alpha + \beta + \gamma - \pi = \iint_T K\, dA. \]
	</p>
	<p>
		On a sphere of radius \(R\), where \(K = 1/R^2\), the excess is the area of the triangle divided by \(R^2\). On a
		saddle-shaped surface (\(K \lt 0\)) the angles add up to <em>less</em> than \(\pi\).
	</p>
</Theorem>

<p>
	The symbol \(\iint_T K\,dA\) means: chop \(T\) into tiny pieces, multiply the curvature at each piece by its area, and
	add up. The result is the <dfn>total curvature</dfn> of \(T\). Gauss wrote that this theorem, “if we mistake not, ought to be counted
	among the most elegant in the theory of curved surfaces” <Cite k="gauss1827" loc="art. 20" />. Everything that follows grows out
	of it. For a general surface we quote it without proof. On a sphere you can see it with your own eyes, and all you need is an orange.
</p>

<p id="skin-of-a-ball">
	First the peel: how large is the skin of a ball of radius \(R\)? Put the ball into a cylinder that just fits and cut both into thin rings by level cuts. Look at two rings of the same height \(h\), one on the ball and one on the cylinder. Near the
	top the ring on the ball is much shorter around, because it is closer to the axis: \(2\pi\rho\) in place of \(2\pi R\). But it also leans, and so it is wider than \(h\). How much wider? The section on the right in the picture tells it. The skin of a ball
	stands at a right angle to the radius, so the small triangle with the sides \(h\) and \(s\) has the same angles as the large one with the sides \(\rho\) and \(R\). Triangles with the same angles differ only in size, therefore \(\frac sh = \frac R\rho\).
	What the ring loses in length it gains in width, by exactly the same factor, and its area is \(2\pi\rho\cdot s = 2\pi R\cdot h\), the same as that of the ring on the cylinder.
</p>

<Figure num="4.8.8" title="The peel of an orange" hint="Move the ring up and down · then take all of them">
	<BallSkin />
	{#snippet caption()}
		The gold ring lies on the ball, the teal one on the cylinder at the same height. What lies behind the ball is dotted. For a thin ring the two areas are equal, and since this holds for every ring, the ball has as much skin as the cylinder.
	{/snippet}
</Figure>

<p>
	So the ball as a whole has as much skin as the cylinder, and the cylinder can be rolled out: a rectangle \(2\pi R\) wide and \(2R\) high. The area of a sphere is \(4\pi R^2\). Archimedes found this, and it is said that he was so proud of it that he wanted a ball and a cylinder on
	his grave.
</p>

<p>
	Now the slices. Take a corner of the triangle, with angle \(\alpha\). The two great circles that cross there meet again at the opposite point of the
	sphere, and between them they cut out two slices, facing each other like two segments of an orange. How much of the sphere is that? If
	\(\alpha\) were a half turn, \(\pi\), the two slices together would be the whole sphere. So for the angle \(\alpha\) they are the share
	\(\alpha/\pi\) of it. The whole sphere has the area \(4\pi R^2\), so the pair of slices has the area \(4\alpha R^2\). Now cut such a
	pair at each of the three corners.
</p>

<Figure num="4.8.9" title="Six slices of an orange" hint="Go step by step · drag to turn the sphere">
	<SphereSlices />
	{#snippet caption()}
		The three great circles cut the sphere into eight triangles. Each step adds the pair of slices at one corner, and the numbers count
		how many slices lie on each triangle. In the end there is one layer everywhere, except on our triangle and on its twin on the far
		side of the sphere: turn the sphere and look. There the count is \(3\).
	{/snippet}
</Figure>

<p>
	Count the layers. The six slices cover the whole sphere once, and the triangle \(T\) and its twin twice more. The twin is \(T\) seen through the centre
	of the sphere, so it has the same area. Altogether the extra layers come to four times the area of \(T\):
</p>
\[ 4\alpha R^2 + 4\beta R^2 + 4\gamma R^2 = 4\pi R^2 + 4\cdot\text{area of }T. \]
<p>
	Divide everything by \(4R^2\) and take \(\pi\) to the other side: \(\alpha + \beta + \gamma - \pi\) is the area of \(T\) divided by \(R^2\). This is Gauss’s theorem for the
	sphere, and nobody had to measure a curvature.
</p>

<History title="A triangle in Hanover">
	<p>
		Carl Friedrich Gauss spent years surveying the Kingdom of Hanover, measuring the angles of enormous triangles between hilltops. In the
		abstract of his 1827 paper he reports that in the greatest triangle of his survey, whose longest side is almost fifteen
		geographical miles (more than \(100\) km), the excess of the sum of the angles over two right angles “amounts almost to
		fifteen seconds” <Cite k="gauss1827" loc="abstract" />. That is about four thousandths of a degree: the curvature of the Earth,
		visible in three angles.
	</p>
</History>

<h2 id="gauss-bonnet">The Gauss–Bonnet theorem</h2>

<p>
	Now cover a whole closed surface with geodesic triangles and add up Gauss’s formula over all of them. (If the triangles are small enough, this can always be done. We borrow that fact.) The right-hand
	sides add up to the total curvature of the surface. On the left, the angles that meet at each vertex fill a full turn,
	\(2\pi\), so all the angles together come to \(2\pi V\), and the left-hand sides add up to \(2\pi V - \pi F\). A little
	counting, done in the proof below, turns that into \(2\pi(V - E + F)\). The shape has dropped out, and only the count is left.
	<Cite k="needham2021" text /> gives four different geometric proofs of the result.
</p>

<Theorem label="Theorem (Gauss–Bonnet)" id="thm-gauss-bonnet">
	<p>For every closed surface \(M\) with a smooth way of measuring lengths,</p>
	<p>
		\[ \iint_M K\, dA = 2\pi\,\chi(M). \]
	</p>
</Theorem>

<ul>
	<li>
		<strong>Round sphere</strong> of radius \(r\): \(K = 1/r^2\) and the area is \(4\pi r^2\), so the total is \(4\pi =
		2\pi\cdot 2\).
	</li>
	<li>
		<strong>Any deformed sphere</strong>, be it a potato, an egg or a dumbbell with a thin neck, also has total curvature
		\(4\pi\). Pull out a bump and you add positive curvature at its tip, but negative curvature appears around its base to
		make up for it.
	</li>
	<li>
		<strong>Torus</strong>: the positive curvature of the outer half and the negative curvature of the inner half cancel,
		\(2\pi\cdot 0 = 0\).
	</li>
	<li><strong>Surface of genus \(g\)</strong>: \(2\pi(2 - 2g)\); for the double torus, \(-4\pi\).</li>
</ul>

<h3>The polyhedral version, an old friend</h3>

<p>
	On a surface made of flat triangles there is nothing to integrate, because all the curvature sits at the corners. And there you
	have proved the theorem already. In <Ref to="topology/euler-characteristic" hash="deeper" /> the angle defects of any closed
	polyhedral surface added up to \(360^\circ\times\chi\), whatever the shape of the faces. In radians, and for triangles, the
	proof takes three lines. We repeat it, because only now can we say what it means: the defects <em>are</em> curvature, squeezed
	into the corners.
</p>

<Definition title="Angle defect" id="def-angle-defect">
	<p>
		The <dfn>angle defect</dfn> at a vertex \(v\) of a triangulated surface is \(2\pi\) minus the angles of the triangles
		that meet at \(v\):
	</p>
	\[ \delta(v) = 2\pi - \sum \big(\text{angles at } v\big). \]
</Definition>

<p>
	(This \(\delta\) is a plain number, an angle. It has nothing to do with the coboundary.) At a corner like those of a cube the defect
	is positive, at a saddle-like corner negative. A cube has three right angles at each corner, defect \(2\pi - 3\pi/2 = \pi/2\),
	and eight corners: total \(4\pi\). (Its faces are squares, but cutting each of them along a diagonal changes no sum of angles.)
	That is the \(720^\circ\) of <Ref to="topology/euler-characteristic" />, and it is also the total curvature of a round ball.
</p>

<Theorem label="Theorem (discrete Gauss–Bonnet)" id="thm-discrete-gb">
	<p>For every closed surface made of flat triangles, of any shape,</p>
	<p>
		\[ \sum_{\text{vertices } v} \delta(v) = 2\pi\,(V - E + F) = 2\pi\,\chi(M). \]
	</p>
</Theorem>

<Proof>
	<p>
		Add up the defects: \(\sum_v \delta(v) = 2\pi V - (\text{sum of all angles of all triangles})\). Each flat triangle has
		angles adding up to \(\pi\), so the second term is \(\pi F\). On a closed surface every triangle has three edges and
		every edge lies in exactly two triangles, so \(3F = 2E\), that is \(F = 2E - 2F\). Therefore
		\[ \sum_v \delta(v) = 2\pi V - \pi F = 2\pi V - 2\pi E + 2\pi F = 2\pi(V - E + F), \]
		which is \(2\pi\chi(M)\) by the definition of the Euler characteristic.
	</p>
</Proof>

<p>
	Nothing in the proof used the shape, only that the triangles are flat and fit together into a closed surface. And the step back to smooth
	surfaces is short. On a fine mesh of well-shaped triangles inscribed in a smooth surface, the angle defect at a vertex, divided
	by the area around the vertex, estimates the Gaussian curvature there. The estimate is good on average: the sum of the defects over a
	region approaches the integral \(\iint K\,dA\) over it <Cite k="crane-ddg" loc="§5.5" />.
</p>

<p>
	You can watch it happen. Take a solid with twelve corners and give it more and more of them. The two full turns that are missing are still
	missing, but each corner carries less and less, until there are no corners left and the two turns are spread evenly over a ball.
</p>

<Figure id="fig-spread-out" num="4.8.10" title="Two full turns, spread out" hint="Go step by step · squeeze the ball · drag to turn it">
	<SpreadOut />
	{#snippet caption()}
		<em>Corners:</em> an icosahedron whose triangles are cut into four again and again. Every bead is as large as the angle that is missing at its corner.
		<em>Squeeze:</em> 720 lights, one for every degree of curvature. Each light belongs to one direction and sits where the surface faces that
		way. So the lights crowd together where the surface bends more, and none of them is ever lost. <em>Torus:</em> here every direction occurs twice, once on the outside,
		where the torus bends like a ball, and once on the inner side, where it bends like a saddle and the lights count as minus.
	{/snippet}
</Figure>

<p>
	Now knead the surface yourself.
</p>

<Figure num="4.8.11" title="The Gauss–Bonnet sculptor" hint="Knead it · click the surface to pull or push · drag to rotate">
	<GaussBonnetSculptor />
	{#snippet caption()}
		A sphere made of 20,480 flat triangles (or a torus of 28,800), coloured by curvature, that is, by angle defect per unit area:
		gold where the surface curves like a ball, teal where it curves like a saddle, <Tone night="violet" day="white" /> where it is
		nearly flat. Knead it, and click to pull or push. The colours wander over the whole surface, and the two parts of the sum swell
		and shrink. Their total stays. Before the division by \(2\pi\) it is \(4\pi\) for the sphere, where \(\chi = 2\), and \(0\) for the
		torus. Every number is added up afresh from the angle defects of the surface you see.
	{/snippet}
</Figure>

<p>
	Watch the two bars under the figure. The golden one is all the positive curvature, laid off from \(0\); the teal one is all
	the negative curvature, laid off backwards from its end. Pulling out a bump adds positive curvature at its tip and makes a
	ring of negative curvature around its base. Both bars grow, and the second always ends at the mark \(\chi\). Only a change of
	topology could move that mark, and no amount of pushing, pulling or twisting makes one.
</p>

<Remark title="With a boundary">
	<p>
		For a surface with boundary, Gauss–Bonnet picks up the turning of the boundary curve:
		\[ \iint_M K\,dA + \oint_{\partial M} k_g\,ds = 2\pi\chi(M), \]
		where \(k_g\) is the geodesic curvature (how much the boundary bends within the surface, positive where it bends towards
		\(M\)). If the boundary has corners, their exterior angles join the left-hand side. For a geodesic triangle, a disk with
		\(\chi = 1\) and straight sides, this is Gauss’s angle-excess theorem:
		\[ \iint_T K\,dA + (\pi - \alpha) + (\pi - \beta) + (\pi - \gamma) = 2\pi. \]
		For a flat region it is the total turning theorem. Gauss proved the triangle version in 1827; Pierre Ossian Bonnet
		published the version for regions with curved boundaries in 1848.
	</p>
</Remark>

<h3>Why curvature is a cohomology class</h3>

<p>
	Here is the point of view that generalises. On an oriented surface \(M\), the expression \(K\,dA\) is a <Term
		t="k-form">\(2\)-form</Term
	> (<Ref to="cohomology/differential-forms" />). It is closed, because a surface has no \(3\)-forms that \(d\) could turn it into
	except \(0\). So it has a de Rham cohomology class in \(H^2_{\dR}(M)\) (<Ref to="cohomology/de-rham" />).
</p>

<p>
	Now let the sculptor loose on the surface, or change the way lengths are measured. The form \(K\,dA\) changes everywhere, but by
	Gauss–Bonnet its integral does not. On a closed, connected, oriented surface a class in \(H^2_{\dR}(M)\cong\R\) is known by its
	integral. So the old form and the new one have the same class; they differ only by an exact form \(d\eta\), whose
	integral over a closed surface is zero by Stokes’ theorem. The <em>class</em> of \(\tfrac{1}{2\pi}K\,dA\) does not depend on the
	shape at all. It is the Euler class of the tangent bundle, and Gauss–Bonnet says
	\(\tfrac{1}{2\pi}\iint_M K\,dA = e(TM) = \chi(M)\).
</p>

<p>
	This idea, that <em>curvature, a local quantity, represents a characteristic class, a global one</em>, is called <dfn
		>Chern–Weil theory</dfn
	>. In 1944 Shiing-Shen Chern gave an intrinsic proof of the Gauss–Bonnet formula for manifolds of every even dimension
	<Cite k="chern1944" />, and in 1946 he introduced the characteristic classes of complex vector bundles that now bear his
	name <Cite k="chern1946" />. The standard short account is the appendix on connections and curvature in <Cite
		k="milnor-stasheff1974"
		loc="App. C"
		text
	/>.
</p>

<p>
	For surfaces the <em>sign</em> of the curvature decides the sign of \(\chi\): a sphere curves positively and has \(\chi = 2\), and a
	surface of genus \(2\) can be curved negatively everywhere and has \(\chi = -2\). In higher dimensions Chern’s formula integrates a
	more complicated expression in the curvature, and it is natural to ask whether the sign still decides.
</p>

<Conjecture k="hopf-sign">
	<p>
		In dimension \(2\), \(n = 1\) and the conjecture says \(-\chi\gt0\) for negatively curved surfaces, which Gauss–Bonnet proves in one
		line: the integral of a negative function is negative. From dimension \(6\) on, the expression Chern integrates no longer has a sign
		that curvature controls, and no other way is known that works in general.
	</p>
</Conjecture>

<History title="A week through Africa and South America" people="chern">
	<p>
		Shiing-Shen Chern was taught mathematics as a boy by his father, a lawyer with a classical Confucian education, and was one of a class
		of four mathematics students at Nankai University in Tianjin. In Paris in 1936–37 he worked with Élie Cartan, from whom, he remembered, a
		letter usually came the day after each meeting: “After you left, I thought more about your questions …”. He came home in 1937 to a
		country at war with Japan, and taught at a university that had fled to Kunming. Invited to Princeton, he was given a seat on an almost
		empty US military plane from Calcutta to Miami; the trip took a week, through Africa and South America. Both pieces of work above
		belong to the two years that followed, 1943–45, in Princeton <Cite k="oconnor-robertson-chern" />.
	</p>
</History>

<h2 id="characteristic-classes">Characteristic classes</h2>

<p>
	Follow the sphere through the chapter so far. Its number \(2\) turned up as the Euler characteristic \(V - E + F\), as
	the total index of every combing (Poincaré–Hopf), as the Euler class \(e(TS^2)\), and as the total curvature divided by
	\(2\pi\) (Gauss–Bonnet). A count of cells, a count of cowlicks, a cohomology class and an integral: the theorems of
	this chapter say they are one invariant, the Euler class of the tangent bundle, which measures how the tangent planes
	twist as they are carried around the sphere. That is what the hairdresser and the sculptor have in common. The Möbius band gave us a
	second invariant of the same kind, \(w_1\). Both belong to a family.
</p>

<Definition title="Characteristic class (the idea)" id="def-characteristic-class">
	<p>
		A <dfn>characteristic class</dfn> assigns to every vector bundle \(E\to B\) (of a given kind) a cohomology class
		\(c(E) \in H^*(B)\) such that
	</p>
	<ul>
		<li>isomorphic bundles get the same class;</li>
		<li>
			it is <em>natural</em>: if \(f\colon B'\to B\) is a map and \(f^*E\) is the bundle over \(B'\) whose fibre over
			\(b'\) is the fibre of \(E\) over \(f(b')\), then \(c(f^*E) = f^*c(E)\) (cohomology pulls back, as in <Ref to="cohomology/cohomology-groups" />). For example, let \(f\) wrap a circle twice round the core of the Möbius band. Carried along the doubled circle, the fibre makes two half-twists and comes home the right way up, so \(f^*E\) is a cylinder. And on classes \(f^*\) doubles, so \(w_1\) goes to \(2w_1 = 0\). The bundle and its class tell the same story;
		</li>
		<li>it vanishes on trivial bundles (at least in positive degrees).</li>
	</ul>
	<p>So a nonzero characteristic class proves that a bundle is twisted.</p>
</Definition>

<p>
	In the second condition an old friend is at work: <em>reversed arrows</em>, the last of the book’s four ideas. A map
	\(B'\to B\) carries bundles backwards, from \(B\) to \(B'\), and it carries their classes backwards with them.
</p>

<p>
	Here is the family in one table. In this book you need only the first, the third and the fourth row. The others are a map of the
	country beyond, and <Cite k="milnor-stasheff1974" loc="§4, §9, §14, §15" text /> is the classic guide to it.
</p>

<div class="table-wrap">
	<table>
		<thead>
			<tr><th>class</th><th>for</th><th>lives in</th><th>measures</th></tr>
		</thead>
		<tbody>
			<tr>
				<td>Stiefel–Whitney \(w_1\)</td>
				<td>real bundles</td>
				<td>\(H^1(B;\Z/2)\)</td>
				<td>orientability (the Möbius band)</td>
			</tr>
			<tr>
				<td>Stiefel–Whitney \(w_i\)</td>
				<td>real bundles</td>
				<td>\(H^i(B;\Z/2)\)</td>
				<td>finer twisting; an oriented bundle has a spin structure exactly when \(w_2 = 0\)</td>
			</tr>
			<tr>
				<td>Euler \(e\)</td>
				<td>oriented real bundles of rank \(n\)</td>
				<td>\(H^n(B;\Z)\)</td>
				<td>nowhere-zero sections; \(e(TM) = \chi\) (hairy ball)</td>
			</tr>
			<tr>
				<td>Chern \(c_1\)</td>
				<td>complex line bundles</td>
				<td>\(H^2(B;\Z)\)</td>
				<td>twisting of phases (monopoles, quantum Hall effect)</td>
			</tr>
			<tr>
				<td>Chern \(c_i\)</td>
				<td>complex bundles of rank \(n\), \(i\le n\)</td>
				<td>\(H^{2i}(B;\Z)\)</td>
				<td>the top one, \(c_n\), is the Euler class of the bundle seen as a real one</td>
			</tr>
			<tr>
				<td>Pontryagin \(p_i\)</td>
				<td>real bundles</td>
				<td>\(H^{4i}(B;\Z)\)</td>
				<td>for a closed oriented 4-manifold, \(\langle p_1(TM), [M]\rangle\) is three times the signature</td>
			</tr>
		</tbody>
	</table>
</div>

<p>
	Now for the fourth row, the class that physics needs most.
</p>

<h3>Complex line bundles and the first Chern class</h3>

<p>
	A <dfn>complex line bundle</dfn> has a copy of the complex numbers \(\C\) over every point. It is called a <em>line</em> bundle because
	one complex number is enough to name a point of the fibre, although to our eyes the fibre is a plane. Its transition functions are
	nonzero complex numbers \(g_{ij}(b)\), and topologically only their direction matters. A direction is a point of the unit circle,
	\(e^{i\alpha}\), the one at angle \(\alpha\) (you met it in <Ref to="cohomology/sheaves" />); multiplying by it turns the whole plane through
	the angle \(\alpha\). Physicists call it a <em>phase</em>.
</p>

<p>
	Take the sphere. Cover it by a northern patch \(U_N\) and a southern patch
	\(U_S\), each a disk, overlapping in a band around the equator. Over each disk the bundle is trivial: choose coordinates in the fibre over the centre and carry them outwards along the radii, which never meet again, so nothing can clash. So the whole bundle is described by a single transition function on the band. This is a map from the equator to the circle of phases, and by <Ref to="topology/homotopy" hash="thm-pi1-circle">Chapter 2.3</Ref> such a map is known, up to deformation, by the number of times it goes round. The standard one is
	\[ g_{NS}(\varphi) = e^{in\varphi}, \]
	where \(\varphi\) is the longitude and \(n\) is the number of times the phase winds around as you go once
	around the equator. It must be a whole number, because \(g_{NS}\) has to return to its starting value after a full turn.
</p>

<p>
	What is the cohomology class? We already have it. A complex line is a plane that comes with an orientation: multiplying a
	vector \(v\) by \(i\) is a quarter turn, and we call that direction anticlockwise. So a complex line bundle is an oriented
	bundle of rank \(2\), and it has an Euler class.
</p>

<Definition title="First Chern class and Chern number" id="def-chern">
	<p>
		The <dfn>first Chern class</dfn> \(c_1(L)\in H^2(B;\Z)\) of a complex line bundle \(L\) is the Euler class of \(L\), seen as
		an oriented real bundle of rank \(2\). Over a closed, connected, oriented surface it is a single integer, the <dfn
			>Chern number</dfn
		>: the number of zeros of a section, counted with their indices.
	</p>
</Definition>

<p>
	For the bundle over the sphere with \(g_{NS}(\varphi) = e^{in\varphi}\) the Chern number is \(n\). To see it, take the
	section that is constantly \(1\) in the southern coordinates; it has no zeros on \(U_S\). In the northern coordinates the same
	section is \(x_N = g_{NS}\cdot 1 = e^{in\varphi}\). So as you walk east along the equator, which is anticlockwise around the northern
	patch, its arrow turns \(n\) times. Continue it over the northern patch any way you like: the indices of the zeros you are
	forced to make there add up to \(n\). (Books that define the transition functions the other way round, by \(x_S = g\,x_N\),
	find \(-n\).)
</p>

<p>
	As \(w_1\) does for real line bundles, \(c_1\) tells the whole story for complex ones: over a reasonable space there is, up to
	isomorphism, one of them for every element of \(H^2(B;\Z)\). Over the sphere that makes one for each whole number
	<Cite k="hatcher-vbkt2017" loc="Prop. 3.10" />.
</p>

<Example title="Three bundles over the sphere" id="ex-three-bundles">
	<ul>
		<li><strong>The trivial bundle</strong> \(S^2\times\C\) has the constant section \(1\), no zeros, and Chern number \(0\).</li>
		<li>
			<strong>The tangent bundle</strong> \(TS^2\), with each tangent plane regarded as a copy of \(\C\) (multiplying by \(i\) is
			the quarter turn that is anticlockwise as seen from outside), has Chern number \(2\). This is \(\chi(S^2)\) once more.
		</li>
		<li>
			<strong>The bundle of lines.</strong> Add a point \(\infty\) to the plane of complex numbers and you have a sphere, the
			<em>Riemann sphere</em>. Let each of its points stand for a complex line through the origin of \(\C^2\): \(z\) for the line through
			\((1, z)\), and \(\infty\) for the line through \((0, 1)\). Now attach to each point the line that it stands for. This is the
			<em>tautological</em> bundle. Choose the vector \((1, z)\) over \(z\); it is never zero. What happens near \(\infty\)? Put
			\(w = 1/z\), so that \(\infty\) is the point \(w = 0\). The same line contains \((w, 1)\), and our vector is
			\((1, z) = \frac1w\,(w, 1)\), which grows without bound. So shrink it by the positive factor \(|w|^2\), which does not change its
			direction. Since \(w\bar w = |w|^2\) (<Ref to="homology/exact-sequences" hash="complex-numbers">remember</Ref> \(\bar w\), read “w-bar”, the mirror image of \(w\) in the real axis), \(\tfrac1w|w|^2 = \bar w\), and it becomes
			\(\bar w\,(w, 1)\). This is \(0\) at \(\infty\) and nowhere else, and as \(w\) goes once around \(0\), the mirror image \(\bar w\)
			goes once around <em>backwards</em>. The Chern number is \(-1\).
		</li>
	</ul>
	<p>
		Every unit vector of \(\C^2\) lies in one of these lines and only one. And the unit vectors of \(\C^2\) are \(S^3\): two complex numbers are four real ones, and “length \(1\)” is the equation of \(S^3\) in \(\R^4\). So the unit vectors of the last bundle fill the whole sphere \(S^3\), and sending each of them to its line is a map \(S^3\to S^2\) whose fibres are circles: the <Ref
			to="big-picture/horizons"
			hash="hopf-fibration">Hopf fibration</Ref
		>. That any two of its circles are linked is one more trace of the twist.
	</p>
</Example>

<p>
	Characteristic classes can also forbid things. A manifold is <dfn>almost complex</dfn> if each of its tangent spaces can be made
	into a complex vector space, continuously from point to point. Its tangent bundle then has Chern classes, and these must satisfy
	conditions that many manifolds fail. Among the spheres, only \(S^2\) and \(S^6\) pass. The \(2\)-sphere is even a genuine complex
	manifold: it is covered by the complex coordinates \(z\) and \(w = 1/z\) that we have just used. Is there anything like them for
	\(S^6\)? The question goes back to the 1940s. In August 2026 an answer was claimed, and it is still waiting for its referees.
</p>

<Conjecture k="s6-complex">
	<p>
		An almost complex structure lives in each tangent space separately; a complex structure needs coordinates that fit together. The
		gap between the two is what makes the question hard.
	</p>
</Conjecture>

<p>
	Chern–Weil theory says that \(c_1\), too, can be computed from a curvature, just as Gauss–Bonnet computes \(e(TM)\). A way of
	comparing phases in nearby fibres (a <em>connection</em>) has a curvature \(2\)-form \(F\), and with the right sign convention
	\(\frac{1}{2\pi}\iint F\) is the Chern number.
	We have not defined connections in this book; think of \(F\) as a curvature density, like \(K\,dA\). Physicists know it
	better as a magnetic field.
</p>

<h2 id="physics">Monopoles, Berry phases and topological matter</h2>

<p>
	This section is a guided tour rather than a course, with simplifications flagged as we go. All three stories are about
	complex line bundles over the two surfaces we know best, the sphere and the torus, and in each of them a Chern number is waiting
	to be recognised.
</p>

<h3>Dirac’s monopole and the quantisation of charge</h3>

<p>
	A magnet always has two poles; cut it in half and you get two smaller magnets. But nothing in the equations of
	electromagnetism forbids an isolated magnetic pole, a <dfn>magnetic monopole</dfn>, whose field \(\mathbf B\) points straight out like
	the electric field of a point charge:
	\[ \mathbf B = g\,\frac{\hat{\mathbf r}}{r^2}, \qquad \text{flux through any sphere around it} = 4\pi g. \]
	Here \(\hat{\mathbf r}\) is the arrow of length \(1\) that points straight out, \(r\) is the distance from the pole, and \(g\) is
	the strength of the pole. (That is the physicists’ letter; it has nothing to do with the transition functions \(g_{ij}\).) The flux is the same through every sphere, because on the sphere of radius \(r\) the field has strength \(g/r^2\) and the area is \(4\pi r^2\), and \(r\) cancels. Away from the monopole \(\mathbf B\) has zero divergence, so as a \(2\)-form it is closed. It is a multiple of the closed form on
	\(\R^3\setminus\{0\}\) that is not exact, the one you met in <Ref to="cohomology/de-rham" hash="gauss" />.
</p>

<p>
	Quantum mechanics describes magnetism not by \(\mathbf B\) but by a <em>vector potential</em> \(\mathbf A\) with
	\(\operatorname{curl}\mathbf A = \mathbf B\). And here is the trouble: no such \(\mathbf A\) can exist on a whole sphere around the monopole.
	If it did,
	Stokes’ theorem would give \(\iint_{S^2}\mathbf B\cdot\mathbf n\,dA = \iint_{S^2}\operatorname{curl}\mathbf A\cdot\mathbf n\,dA = 0\) (a closed
	surface has no boundary), contradicting the flux \(4\pi g\).
</p>

<p>
	In 1931 Paul Dirac found a way around this <Cite
		k="dirac1931"
	/>, and in 1975 Tai Tsun Wu and Chen Ning Yang gave it its cleanest form <Cite k="wu-yang1975" />: do as a map-maker does, and use two
	patches. Take one potential \(\mathbf A_N\) on the northern patch and another, \(\mathbf A_S\), on the southern patch. On the overlap
	the two describe the same field, so they differ by a gradient,
	\[ \mathbf A_N - \mathbf A_S = \nabla\chi, \qquad \chi = 2g\varphi, \]
	(here \(\chi\) is a function, not the Euler characteristic). The gradient has one value at each point. But \(\chi\) itself is a
	staircase like those of <Ref to="cohomology/cochains" />: each time you go around the equator it has grown by \(4\pi g\), the flux
	of the monopole.
</p>

<p>
	What does a particle make of two potentials? In quantum mechanics a particle is described by a complex number at every point, its
	<em>wavefunction</em> \(\psi\) (the Greek letter psi). The angle of this number, its phase, is the small clock hand you met in <Ref to="cohomology/de-rham" hash="aharonov-bohm">the Aharonov–Bohm experiment</Ref>. The potential shifts it. So a particle of charge \(q\)
	has one wavefunction for each of the two descriptions, and on the overlap they differ by a phase,
	\(\psi_N = e^{iq\chi/\hbar}\,\psi_S\). Here \(\hbar\), read “h-bar”, is Planck’s constant divided by \(2\pi\), and we use units in
	which the speed of light is \(1\). You know this pattern. Two patches, two sets of coordinates, a transition function: the
	wavefunction of the particle is not a function on the sphere but a section of a complex line bundle.
</p>

<Figure num="4.8.12" title="A monopole in two patches" hint="Change the charge · let it take any value · drag to rotate">
	<MonopolePatches />
	{#snippet caption()}
		Field lines stream out of the monopole. The northern patch (violet) and the southern patch (teal) overlap in a band where
		the two descriptions are related by the phase \(e^{in\varphi}\). The phase is drawn as an arrow, which turns as the
		longitude \(\varphi\) runs east around the equator and sweeps out a ribbon; the row of clocks shows the same arrow from
		\(\varphi = 0\) to \(2\pi\). For a whole number \(n\) the arrow comes home as it left. Let \(n\) take other values and the
		ribbon is torn: the phase is no longer single-valued.
	{/snippet}
</Figure>

<p>
	Now the transition function must do what all transition functions do: have a single value at each point. The phase
	\(e^{iq\chi/\hbar} = e^{i(2qg/\hbar)\varphi}\) must come back to itself after one turn around the equator. That forces
	\[ \frac{2qg}{\hbar} = n \in \Z. \]
	This is <dfn>Dirac’s quantisation condition</dfn>. In our language it says that the transition function is a
	map of winding number \(n\), so that the monopole is a complex line bundle over the sphere with Chern number \(n\).
</p>

<p>
	Now follow the consequence. If a single magnetic monopole exists anywhere in the universe, every electric charge \(q\)
	must be a whole multiple of \(\hbar/2g\): <em>electric charge is quantised</em>, as it is observed to be. No monopole has
	ever been found, so the explanation stays conditional, and physicists still hunt for monopoles in cosmic rays and in
	particle colliders.
</p>

<Warning title="Simplifications">
	<p>
		We used units with the speed of light equal to \(1\), and have not distinguished between conventions (Gaussian, SI) or
		tracked signs, which vary between books; in Gaussian units the condition reads \(qg = n\hbar c/2\). That the potential shifts the
		phase by the factor \(e^{iq\chi/\hbar}\) is physics, and we have only stated it; deriving it needs the gauge principle of quantum
		mechanics.
	</p>
</Warning>

<History title="A man of few words" people="dirac">
	<p>
		Paul Dirac was the son of a Swiss teacher of French in Bristol, who allowed only French at the dinner table. He first studied electrical
		engineering, because he thought the only career open to a mathematician was school teaching. By 1928 he had found the equation of the
		electron that joins quantum mechanics to relativity, and in 1932 he became Lucasian Professor at Cambridge, in Newton’s old chair. A
		whole folklore grew up around his literal-mindedness. Told at dinner that it was windy, he left the table, looked out of the door, came
		back and agreed that it was. He once said: “I was taught at school never to start a sentence without knowing the end of it”
		<Cite k="oconnor-robertson-dirac" />.
	</p>
</History>

<h3>Berry’s phase</h3>

<p>
	Take a quantum system that depends on some external knobs, such as a spin sitting in a magnetic field whose direction you can
	turn. Turn the knobs slowly around a loop and back. The system ends where it started, except for a phase, and in 1984
	Michael Berry showed that part of this phase is <em>geometric</em>: it depends only on the loop of knob settings, not on
	how fast you went around <Cite k="berry1984" />. For a spin-\(\frac12\) particle it is, up to sign, half the solid angle swept out
	by the direction of the field.
</p>

<p>
	Barry Simon had seen Berry’s work before it was published, and in 1983 he recognised what this phase is. Over every knob setting
	stands a complex line, the possible states of the system. The lines form a bundle over the space of settings, with a connection, and
	Berry’s phase is its <em>holonomy</em>: the phase a fibre picks up when it is carried around a loop <Cite k="simon1983" />. The
	curvature of the connection, the <dfn>Berry curvature</dfn>, integrates over a closed surface of settings to \(2\pi\) times a Chern
	number. For the spin it is the field of a monopole of strength \(\frac12\), sitting at the setting where the magnetic field vanishes.
	Nobody has ever found Dirac’s monopole in space, but here it is in the space of parameters.
</p>

<h3>The quantum Hall effect and topological matter</h3>

<p>
	In 1980 Klaus von Klitzing sent a current through a thin layer of electrons, in a strong magnetic field and at a very
	low temperature, and measured the <em>Hall resistance</em>: the voltage across the current, divided by the current. Instead of varying
	smoothly it stayed on plateaus, at the values \(h/(\nu e^2)\) <Cite k="klitzing1980" />. Here \(h\) is Planck’s constant, \(e\) is the
	charge of the electron, and \(\nu\) (the Greek letter nu) is a whole number. The plateaus are so precisely reproducible that they
	now serve as the international standard of electrical resistance.
</p>

<p>
	In 1982 David Thouless, Mahito Kohmoto, Peter Nightingale and Marcel den Nijs (TKNN) explained the whole numbers for electrons
	in a crystal <Cite k="tknn1982" />, and the following year Simon recognised their formula as a Chern number. The possible momenta of an electron in a crystal form a torus (the <em>Brillouin zone</em>): the pattern of the crystal repeats, and so does the list of momenta, in two directions, like a square whose opposite sides are glued. The states of the electrons come in bands, and
	each filled band is a complex line bundle over that torus. The Hall conductance, one divided by the Hall resistance, is
	\[ \sigma_{xy} = \frac{e^2}{h}\sum_{\text{filled bands}} C_n, \]
	where \(C_n\) is the Chern number of the \(n\)-th band (signs depend on conventions). In units of \(e^2/h\), a number
	read off a laboratory instrument is a sum of Chern numbers.
</p>

<p>
	In 1988 Duncan Haldane showed that a suitably designed crystal could have bands with nonzero Chern number even without
	an overall magnetic field; such a crystal is now called a <em>Chern insulator</em> <Cite k="haldane1988" />. Since about 2005, related
	invariants have been found and observed in the materials called <dfn>topological insulators</dfn>, which insulate in their interior but
	conduct along their surfaces. (They are not Chern numbers but cousins with values in \(\Z/2\), suited to materials with time-reversal
	symmetry <Cite k="hasan-kane2010" />.) In 2016 the Nobel Prize in Physics went to Thouless, Haldane and J.
	Michael Kosterlitz “for theoretical discoveries of topological phase transitions and topological phases of matter”
	<Cite k="nobel2016" />.
</p>

<p>
	You can watch such a whole number hold its ground. Xiao-Liang Qi, Yong-Shi Wu and Shou-Cheng Zhang wrote down a small model crystal
	with two bands <Cite k="qi-wu-zhang2006" />. In it an electron of momentum \((k_x, k_y)\) behaves like a spin in the field
	\[ d(k_x, k_y) = (\sin k_x,\ \sin k_y,\ m - \cos k_x - \cos k_y), \]
	where \(m\) is a number that describes the crystal. So Berry’s rule applies. The curvature \(F\) of a band over a small patch of
	momenta is, up to sign, half the solid angle that the direction of \(d\) sweeps out there. Add it up over the whole torus and
	divide by \(2\pi\). It is the sum of Figure 4.8.11 once more, with a complex line over every momentum in place of the tangent
	planes.
</p>

<Figure num="4.8.13" title="A whole number in a crystal" hint="Slide m, or let it drift · drag to rotate">
	<MomentumTorus />
	{#snippet caption()}
		The torus of momenta of the model crystal. The colour is the curvature of the lower band: gold where it is positive, teal where it
		is negative. (It says nothing about how the torus itself bends in space.) Let \(m\) drift. The colours wander, the two
		parts swell and shrink, and the total stays exactly \(1\). It can change only at \(m = 0\) and \(m = \pm 2\). There the field \(d\)
		vanishes at one or two momenta, the points of light, and the two bands touch, so no line can be chosen. Between \(-2\) and \(0\)
		the number is \(-1\), and beyond \(\pm 2\) it is \(0\).
	{/snippet}
</Figure>

<KeyIdea title="Why physicists care">
	<p>
		An integer cannot change a little. If a physical quantity is a characteristic number, such as a Chern number or a winding number,
		then impurities, imperfections and noise, as long as they deform the system only slightly, cannot change it at all. This is
		why the quantum Hall plateaus are flat, and why topology has become a design principle for robust physics.
	</p>
</KeyIdea>

<p>
	That is the end of Part IV. It began with a staircase that climbs for ever and gets nowhere, and it ends with a whole number read off an
	instrument in a laboratory. In between we asked one question again and again: when measurements are right in every small place, do they
	fit together into one whole? The answer was always a class in a quotient, and it was zero if they did.
</p>

<p>
	Cochains, forms, sheaves, bundles: they have one more thing in common. Every one of them is carried backwards along maps, and again and
	again in this book it was a map, not a shape, that proved the theorem. We have looked at shapes for a long time. It is time to
	look at the arrows between them. Part V begins there, with <Ref to="big-picture/categories" />.
</p>

<h2 id="exercises">Exercises</h2>

<Exercise level={2} title="Indices by hand">
	<p>
		Write a vector field \((P, Q)\) in the plane as the complex number \(P + iQ\), and \(z = x + iy\). Find the index at
		the origin of: (a) \((x, -y)\); (b) \((-y, x)\); (c) \((x^2 - y^2,\ 2xy)\); (d) \((x^2 - y^2,\ -2xy)\).
	</p>
	{#snippet hint()}
		<p>
			Write each field as \(z\), \(iz\), \(z^2\), \(\bar z\) or \(\bar z^2\) and follow its angle as \(z = e^{it}\) goes around the unit circle. (Open the brackets: \((x+iy)^2 = x^2 - y^2 + 2ixy\). And \(\bar z = x - iy\) is the mirror image of \(z\), so its angle is \(-t\).)
		</p>
	{/snippet}
	{#snippet solution()}
		<p>
			(a) \(x - iy = \bar z\); on the circle \(\bar z = e^{-it}\) turns once clockwise: index \(-1\) (a saddle). (b) \(-y +
			ix = iz = e^{i(t + \pi/2)}\): index \(+1\) (a centre). (c) \(x^2 - y^2 + 2ixy = z^2 = e^{2it}\): index \(+2\) (a
			dipole). (d) \(\bar z^2 = e^{-2it}\): index \(-2\) (a monkey saddle).
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Water running down a double torus">
	<p>
		Stand a torus on its end, with its hole facing you, and let water run down it; then do the same with a double torus. Find the
		zeros of the flow and their indices, and check Poincaré–Hopf.
	</p>
	{#snippet solution()}
		<p>
			The flow runs from the highest point (a source, \(+1\)) to the lowest point (a sink, \(+1\)). Each hole contributes
			two saddles, one at its top edge and one at its bottom edge (\(-1\) each). Torus: \(1 + 1 - 2 = 0 = \chi(T^2)\).
			Double torus: \(1 + 1 - 4 = -2 = \chi(\Sigma_2)\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={1} title="Defects of polyhedra">
	<p>
		In <Ref to="topology/euler-characteristic" /> you added up defects in degrees. Now use radians. (a) Check that the total angle defect of
		a regular icosahedron is \(4\pi\). (b) A plain “picture frame” torus is made by cutting a square hole straight through a thick square slab. Its
		outer box has 8 corners, each with three right angles; at each of the 8 corners of the hole, two faces of the hole meet the top or
		bottom face, which has an angle of \(270^\circ\) there. Find the total defect.
	</p>
	{#snippet solution()}
		<p>
			(a) 12 vertices with five equilateral triangles at each: defect \(2\pi - 5\pi/3 = \pi/3\), total \(4\pi\).
		</p>
		<p>
			(b) Outer corners: defect \(2\pi - 3\cdot\pi/2 = \pi/2\) each, \(8\cdot\pi/2 = 4\pi\). Inner corners: angles
			\(\pi/2 + \pi/2 + 3\pi/2 = 5\pi/2\), defect \(-\pi/2\) each, \(8\cdot(-\pi/2) = -4\pi\). Total \(0 = 2\pi\chi(T^2)\).
			(The faces here are not triangles, and the top face is not even a disk. But cutting the faces into flat triangles
			does not change the angle sums at the corners, and any new vertices inside a face or on an edge have angles adding up
			to \(2\pi\), defect \(0\).)
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Curvature you can measure">
	<p>
		(a) On a sphere of radius \(R\), what is the area of a geodesic triangle with three right angles? (b) The Earth has
		radius about \(6371\) km. By how much does the angle sum of a geodesic triangle enclosing \(1\) million square
		kilometres exceed \(180^\circ\)?
	</p>
	{#snippet solution()}
		<p>
			(a) Excess \(3\cdot\pi/2 - \pi = \pi/2\), so the area is \(\frac{\pi}{2}R^2\), one eighth of the sphere’s area
			\(4\pi R^2\). (b) Excess \(= \text{area}/R^2 = 10^6 / 6371^2 \approx 0.0246\) radians \(\approx 1.41^\circ\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Zeros of sections">
	<p>
		Suppose a section of a line bundle over the circle crosses zero transversally (it changes sign) at each of its zeros.
		Show that it has an even number of zeros on the cylinder and an odd number on the Möbius band.
	</p>
	{#snippet solution()}
		<p>
			Transversal zeros are isolated, so there are finitely many of them. Cut the circle open at a point where the section
			is not zero, and write the section as a function \(s\) on \([0, 2\pi]\) with \(s(0)\ne 0\). Each zero is a change
			of sign, so the number of zeros is even if \(s(2\pi)\) has the same sign as \(s(0)\), and odd if it has the opposite sign.
			On the cylinder \(s(2\pi) = s(0)\): even. On the Möbius band \(s(2\pi) = -s(0)\): odd, so there is always at least one.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Total curvature">
	<p>
		(a) What is the total curvature of a closed orientable surface of genus \(3\)? (b) A dumbbell, two balls joined by a
		thin neck, is a deformed sphere. Where on it is the curvature negative, and why must there be such a place?
	</p>
	{#snippet solution()}
		<p>
			(a) \(\chi = 2 - 2\cdot 3 = -4\), so \(\iint K\,dA = -8\pi\). (b) At the neck the surface is a saddle: it bends one way around
			the neck and the other way along it, so \(K \lt 0\). It has to happen somewhere. The two nearly
			round balls already contribute almost \(4\pi\) each, but the total must be \(4\pi\), so the neck must
			contribute about \(-4\pi\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={3} title="Dirac’s argument">
	<p>
		Suppose a monopole of strength \(g \neq 0\) exists and particles of charges \(q_1\) and \(q_2\) both satisfy Dirac’s condition
		\(2q_k g/\hbar \in \Z\). Show that every charge is a whole multiple of one and the same unit, and find the unit. Why does
		the argument need only <em>one</em> monopole in the whole universe?
	</p>
	{#snippet solution()}
		<p>
			Dirac’s condition says \(q_k = n_k\cdot\frac{\hbar}{2g}\) with \(n_k\in\Z\). So every charge is an integer multiple of
			\(q_0 = \hbar/(2g)\), and the ratio \(q_1/q_2 = n_1/n_2\) of any two nonzero charges is a rational number. (The charges
			that actually occur may all be multiples of a larger unit, but that unit is then itself a multiple of \(q_0\).) The
			condition comes from the requirement that each particle’s wavefunction be single-valued
			around a sphere enclosing the monopole, and such spheres exist wherever the particle is; so the existence of a
			single monopole anywhere constrains every charge everywhere.
		</p>
	{/snippet}
</Exercise>

<Exercise level={1} title="Turning numbers">
	<p>
		(a) Explain why the exterior angles of a convex polygon add up to \(360^\circ\). (b) What is the turning number of a
		figure eight, and why?
	</p>
	{#snippet solution()}
		<p>
			(a) Walking around the polygon anticlockwise, you turn left by the exterior angle at each corner and go straight along
			each side; after one lap you face your original direction, having turned exactly once: \(360^\circ\). (b) \(0\). The
			two lobes are mirror images of each other in the vertical line through the crossing, and the curve runs through the
			second lobe as the mirror image of how it ran through the first. A reflection swaps left turns and right turns, so
			whatever the first lobe turns (\(-270^\circ\) for the curve \((\sin t, \sin t\cos t)\), starting at the crossing),
			the second lobe turns the opposite amount, and the total is \(0\).
		</p>
	{/snippet}
</Exercise>

<h2 id="summary">Summary</h2>

<Recap>
	<ul>
		<li>
			A <strong>vector bundle</strong> is a continuously varying family of vector spaces, locally a product; its transition
			functions form a Čech cocycle. The cylinder is trivial; the Möbius band is twisted.
		</li>
		<li>
			A <strong>section</strong> chooses a vector in every fibre. Every section of the Möbius band vanishes somewhere
			(intermediate value theorem); a line bundle is trivial if and only if it has a nowhere-zero section. Its twist is
			<span class="nw">\(w_1\in H^1(B;\Z/2)\)</span>.
		</li>
		<li>
			Zeros of vector fields have <strong>indices</strong> (winding numbers): source, sink, centre \(+1\), saddle \(-1\).
			<strong>Poincaré–Hopf</strong>: the indices of any field on a closed surface add up to \(\chi(M)\); proof idea: a
			triangulation flow has total <span class="nw">\(V - E + F\)</span>.
		</li>
		<li>
			Zeros of sections of any oriented plane bundle over an oriented surface can be counted in the same way. The count is the
			<strong>Euler class</strong>; \(e(TM) = \chi(M)\).
		</li>
		<li>
			<strong>Curvature</strong>: \(\kappa = d\theta/ds\) for curves, \(K = k_1k_2\) for surfaces (measurable from inside, by the Theorema
			Egregium). Geodesic triangles have angle excess \(\iint_T K\,dA\).
		</li>
		<li>
			<strong>Gauss–Bonnet</strong>: \(\iint_M K\,dA = 2\pi\chi(M)\), and the angle defects of any surface made of flat triangles add up to
			the same number. Curvature represents the Euler class (Chern–Weil).
		</li>
		<li>
			<strong>Chern classes</strong>: complex line bundles over \(S^2\) are classified by the winding number \(n\) of a
			transition function \(e^{in\varphi}\). This is their Chern number, the count of zeros of a section.
		</li>
		<li>
			<strong>Physics</strong>: Dirac’s monopole (one would be enough to make electric charge come in whole units), Berry’s phase, and the
			quantum Hall effect, where the measured conductance, in units of \(e^2/h\), is a sum of Chern numbers.
		</li>
	</ul>
</Recap>

<h2 id="further-reading">Further reading</h2>

<FurtherReading items={reading} />

<style>
	/* keep short formulas on one line */
	.nw {
		white-space: nowrap;
	}
</style>
