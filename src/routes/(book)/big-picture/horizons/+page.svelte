<script lang="ts">
	import Epigraph from '$lib/components/prose/Epigraph.svelte';
	import Figure from '$lib/components/prose/Figure.svelte';
	import Tone from '$lib/components/prose/Tone.svelte';
	import Definition from '$lib/components/prose/Definition.svelte';
	import Theorem from '$lib/components/prose/Theorem.svelte';
	import Example from '$lib/components/prose/Example.svelte';
	import Intuition from '$lib/components/prose/Intuition.svelte';
	import KeyIdea from '$lib/components/prose/KeyIdea.svelte';
	import Warning from '$lib/components/prose/Warning.svelte';
	import Remark from '$lib/components/prose/Remark.svelte';
	import History from '$lib/components/prose/History.svelte';
	import Question from '$lib/components/prose/Question.svelte';
	import Exercise from '$lib/components/prose/Exercise.svelte';
	import Recap from '$lib/components/prose/Recap.svelte';
	import Term from '$lib/components/prose/Term.svelte';
	import Conjecture from '$lib/components/prose/Conjecture.svelte';
	import Ref from '$lib/components/prose/Ref.svelte';
	import FurtherReading from '$lib/components/prose/FurtherReading.svelte';
	import Cite from '$lib/components/prose/Cite.svelte';
	import HodgeDecomp from '$lib/figures/big-picture/horizons/HodgeDecomp.svelte';
	import HodgeRank from '$lib/figures/big-picture/horizons/HodgeRank.svelte';
	import CircularCoords from '$lib/figures/big-picture/horizons/CircularCoords.svelte';
	import Cobordism from '$lib/figures/big-picture/horizons/Cobordism.svelte';
	import HopfFibration from '$lib/figures/big-picture/horizons/HopfFibration.svelte';
	import RoomToPass from '$lib/figures/big-picture/horizons/RoomToPass.svelte';
	import SubjectMap from '$lib/figures/big-picture/horizons/SubjectMap.svelte';
	import HallCrystal from '$lib/figures/big-picture/horizons/HallCrystal.svelte';

	const pure = [
		{
			title: 'Algebraic Topology',
			author: 'Allen Hatcher',
			url: 'https://pi.math.cornell.edu/~hatcher/AT/AT.pdf',
			note: 'The standard first graduate text, free online. After this book you can read its Chapters 2 and 3 straight through. Chapter 4 is homotopy theory, with the Hopf fibration and the Eilenberg–MacLane spaces.',
			kind: 'book',
			free: true
		},
		{
			title: 'Differential Forms in Algebraic Topology',
			author: 'Raoul Bott and Loring W. Tu',
			note: 'Springer GTM 82. De Rham cohomology, Čech cohomology, spectral sequences and characteristic classes, all with differential forms. The natural sequel to Part IV of this book.',
			kind: 'book'
		},
		{
			title: 'Characteristic Classes',
			author: 'John Milnor and James Stasheff',
			note: 'Princeton, 1974. Vector bundles and the cohomology classes that measure their twisting; a model of clear writing.',
			kind: 'book'
		},
		{
			title: 'Vector Bundles and K-Theory',
			author: 'Allen Hatcher',
			url: 'https://pi.math.cornell.edu/~hatcher/VBKT/VBpage.html',
			note: 'An unfinished but very readable introduction to topological K-theory and Bott periodicity, free online.',
			kind: 'book',
			free: true
		},
		{
			title: 'K-Theory',
			author: 'Michael Atiyah',
			note: 'Lecture notes by one of the two founders (1967; reprinted by Addison-Wesley, 1989). Short and direct.',
			kind: 'book'
		},
		{
			title: 'An Introduction to Homological Algebra',
			author: 'Charles A. Weibel',
			note: 'Cambridge University Press, 1994: derived functors, spectral sequences, group cohomology.',
			kind: 'book'
		},
		{
			title: 'The Rising Sea: Foundations of Algebraic Geometry',
			author: 'Ravi Vakil',
			url: 'https://math.stanford.edu/~vakil/216blog/',
			note: 'Algebraic geometry in Grothendieck’s style, with sheaf cohomology as a main character; named after the image in this chapter. Free online, and since 2025 also a book from Princeton University Press.',
			kind: 'book',
			free: true
		},
		{
			title: 'Category Theory in Context',
			author: 'Emily Riehl',
			url: 'https://emilyriehl.github.io/files/context.pdf',
			note: 'For the categorical road: universal properties, adjunctions, limits, and the Yoneda lemma.',
			kind: 'book',
			free: true
		}
	] as const;

	const applied = [
		{
			title: 'Elementary Applied Topology',
			author: 'Robert Ghrist',
			url: 'https://www2.math.upenn.edu/~ghrist/notes.html',
			note: 'Homology, cohomology, sheaves and persistence through their applications (sensor networks, robotics, data, economics), with hundreds of figures. Chapters are available on the author’s page.',
			kind: 'book'
		},
		{
			title: 'Hodge Laplacians on Graphs',
			author: 'Lek-Heng Lim',
			url: 'https://arxiv.org/abs/1507.05379',
			note: 'Cohomology and Hodge theory as “the linear algebra of matrices satisfying AB = 0”, written for readers who know linear algebra and graphs. The best companion to the section on Hodge theory.',
			kind: 'paper',
			free: true
		},
		{
			title: 'Statistical Ranking and Combinatorial Hodge Theory',
			author: 'Xiaoye Jiang, Lek-Heng Lim, Yuan Yao and Yinyu Ye',
			url: 'https://arxiv.org/abs/0811.1067',
			note: 'The paper that introduced HodgeRank (Mathematical Programming, 2011).',
			kind: 'paper',
			free: true
		},
		{
			title: 'Persistent Cohomology and Circular Coordinates',
			author: 'Vin de Silva, Dmitriy Morozov and Mikael Vejdemo-Johansson',
			url: 'https://arxiv.org/abs/0905.4887',
			note: 'The method behind Figure 5.3.3, from the people who found it (Discrete & Computational Geometry, 2011).',
			kind: 'paper',
			free: true
		},
		{
			title: 'A Roadmap for the Computation of Persistent Homology',
			author: 'Nina Otter, Mason A. Porter, Ulrike Tillmann, Peter Grindrod and Heather A. Harrington',
			url: 'https://arxiv.org/abs/1506.08903',
			note: 'A practical tutorial: from data to barcodes, with software comparisons (EPJ Data Science, 2017).',
			kind: 'paper',
			free: true
		},
		{
			title: 'Computational Topology: An Introduction',
			author: 'Herbert Edelsbrunner and John Harer',
			note: 'American Mathematical Society, 2010. Algorithms for homology and persistence, with proofs.',
			kind: 'book'
		},
		{
			title: 'Sheaf Theory through Examples',
			author: 'Daniel Rosiak',
			url: 'https://direct.mit.edu/books/oa-monograph/5460/Sheaf-Theory-through-Examples',
			note: 'An open-access, example-first introduction to sheaves and their cohomology (MIT Press, 2022).',
			kind: 'book',
			free: true
		},
		{
			title: 'Discrete Differential Geometry: An Applied Introduction',
			author: 'Keenan Crane',
			url: 'https://www.cs.cmu.edu/~kmcrane/Projects/DDG/paper.pdf',
			note: 'Discrete differential forms and the Hodge decomposition on meshes, for graphics and geometry processing.',
			kind: 'notes',
			free: true
		}
	] as const;

	// Companion videos, in the order of the chapters they go with. Every link
	// was checked with YouTube's oEmbed endpoint (title and channel).
	const companions = [
		{
			to: 'topology/spaces',
			title: 'You Could Have Invented Homology, Part 1: Topology',
			who: 'Boarbarktree',
			url: 'https://www.youtube.com/watch?v=pSjahcOnJvU',
			note: 'Why classifying spaces by listing them is hopeless, and why that leaves one tool: continuous maps. Hence the plan of the series, and of singular homology: probe a space by mapping simple shapes into it.'
		},
		{
			to: 'topology/homotopy',
			title: 'Algebraic Topology: Algebraic Invariants of Spaces',
			who: 'Oxford Mathematics (André Henriques)',
			url: 'https://www.youtube.com/watch?v=YbjJ2wep8o0',
			note: 'The first hour of a fourth-year Oxford course: the fundamental group as an invariant, and the properties any invariant should have, homotopy invariance above all.'
		},
		{
			to: 'topology/simplicial-complexes',
			title: 'You Could Have Invented Homology, Part 2: Some Simple Spaces',
			who: 'Boarbarktree',
			url: 'https://www.youtube.com/watch?v=JTTDmE_bBtM',
			note: 'Convex combinations, convex hulls and the standard simplices, built up slowly and animated with care.'
		},
		{
			to: 'homology/cycles-and-boundaries',
			title: 'You Could Have Invented Homology, Part 3: Boundaries & The Big Idea',
			who: 'Boarbarktree',
			url: 'https://www.youtube.com/watch?v=j9JJJoTjIpY',
			note: 'Boundaries and interiors of simplices, then the big idea: place the boundary of a triangle in a space and ask whether the whole triangle can fill it. The series pauses there, just before the definition of homology.'
		},
		{
			to: 'homology/cycles-and-boundaries',
			title: 'What is…homology intuitively?',
			who: 'VisualMath (Daniel Tubbenhauer)',
			url: 'https://www.youtube.com/watch?v=QanLUNiqZW0',
			note: 'Slides annotated live. A one-dimensional hole is “the number of necklaces you can put it on”, a two-dimensional one “the number of plugs needed to inflate it”; one slide pushes a big loop across triangles until it hugs a small hole.'
		},
		{
			to: 'homology/homology-groups',
			title: 'What is algebraic topology?',
			who: 'Aleph 0',
			url: 'https://www.youtube.com/watch?v=5xLe77iTHuQ',
			note: 'Under fifteen minutes with marker pens: the first homology of the torus computed by hand from one vertex, three edges and two triangles, then the worry that leads to singular homology: does the answer depend on how you cut the space? The pinned comment fixes one slip: it is cycles, not chains, that are taken modulo boundaries.'
		},
		{
			to: 'homology/homology-groups',
			title: 'Algebraic Topology: Chains, Cycles, and Homology Classes',
			who: 'Oxford Mathematics (André Henriques)',
			url: 'https://www.youtube.com/watch?v=1f9D7cZSm74',
			note: 'The second hour: homology at an intuitive level first, then chains, cycles and homology classes, with many examples drawn on surfaces at the blackboard.'
		},
		{
			to: 'cohomology/cohomology-groups',
			title: 'What, and why, is coHomology',
			who: 'K-Theory',
			url: 'https://www.youtube.com/watch?v=irv1qm_WMRY',
			note: 'Algebra first: the (co)homology of the tiniest complexes (one group, two groups joined by a map, a short exact sequence), read as the failure of exactness, with topology only at the end. A companion to the opening of §5.2 as well.'
		}
	] as const;

	// Daniel Tubbenhauer's playlist “What is…algebraic topology?”: each video
	// comes with the slides it annotates.
	const tubbSlides = 'https://www.dtubbenhauer.com/slides/algebraic-topology/';
	const playlist = [
		{ topic: 'simplicial and singular homology', or: 'Cycles modulo boundaries', to: ['homology/homology-groups', 'homology/invariance'], slides: ['12-simplicial-singular-homology'] },
		{ topic: 'cellular homology', or: 'Winding around', to: ['homology/exact-sequences'], slides: ['13-cellular-homology'] },
		{ topic: 'relative homology; the Mayer–Vietoris sequence', or: 'Calculations modulo subspaces; More than the sum of its parts!?', to: ['homology/exact-sequences'], slides: ['16-relative-homology', '18-mayervietoris'] },
		{ topic: 'persistent homology', or: 'Applications 2 (topology in data analysis)', to: ['homology/persistence'], slides: ['35-applications2'] },
		{ topic: 'cohomology', or: 'Reversing arrows', to: ['cohomology/cochains', 'cohomology/cohomology-groups'], slides: ['15-cohomology'] },
		{ topic: 'the universal coefficient theorem', or: 'Working integrally rocks', to: ['cohomology/cohomology-groups', 'big-picture/homological-algebra'], slides: ['19-universalcoefficients'] },
		{ topic: 'the cohomology ring (two videos)', or: 'Counting intersections; Polynomials, of course', to: ['cohomology/cup-product'], slides: ['20-cohomology-ring-1', '21-cohomology-ring-2'] },
		{ topic: 'Poincaré duality; Alexander duality', or: 'My face is 0-dimensional; Horned spheres!?', to: ['cohomology/poincare-duality'], slides: ['25-poincareduality', '26-alexanderduality'] },
		{ topic: 'a (co)homology theory', or: 'Shut up and calculate', to: ['big-picture/categories', 'big-picture/homological-algebra'], slides: ['17-abstract-homology'] },
		{ topic: 'the Künneth formula', or: 'Multiplication vs. tensor product', to: ['big-picture/homological-algebra'], slides: ['22-kuenneth-formula'] },
		{ topic: 'homotopy groups; Eilenberg–MacLane spaces; the Hurewicz theorem', or: 'Spheres in spaces; They are not spheres; Homotopy and homology', to: ['big-picture/horizons'], slides: ['28-homotopy', '32-eilenbergmaclane', '33-hurewicz'] },
		{ topic: 'homology categorifying', or: 'Modules, polynomials and numbers', to: ['big-picture/horizons'], slides: ['14-categorification'] }
	] as const;

	const physics = [
		{
			title: 'Geometry, Topology and Physics',
			author: 'Mikio Nakahara',
			note: 'The standard bridge text for physicists: homology, cohomology, fibre bundles and characteristic classes with physical applications.',
			kind: 'book'
		},
		{
			title: 'The Geometry of Physics',
			author: 'Theodore Frankel',
			note: 'Differential forms, bundles and gauge theory, from a geometer who writes for physicists (Cambridge University Press).',
			kind: 'book'
		},
		{
			title: 'Gauge Fields, Knots and Gravity',
			author: 'John Baez and Javier P. Muniain',
			note: 'A friendly path from Maxwell’s equations through de Rham cohomology to gauge theory and knot invariants (World Scientific, 1994).',
			kind: 'book'
		},
		{
			title: 'Periodic Table for Topological Insulators and Superconductors',
			author: 'Alexei Kitaev',
			url: 'https://arxiv.org/abs/0901.2686',
			note: 'How K-theory and Bott periodicity organise topological phases of matter (2009). Advanced, but short.',
			kind: 'paper',
			free: true
		},
		{
			title: 'On Khovanov’s Categorification of the Jones Polynomial',
			author: 'Dror Bar-Natan',
			url: 'https://arxiv.org/abs/math/0201043',
			note: 'The most accessible account of Khovanov homology, with computations (Algebraic & Geometric Topology, 2002).',
			kind: 'paper',
			free: true
		}
	] as const;
</script>

<Epigraph author="William P. Thurston" source="On proof and progress in mathematics (1994)"
	>The measure of our success is whether what we do enables people to understand and think more clearly and effectively about
	mathematics.</Epigraph
>

<p class="lead">
	This is the last chapter of the book, and the first chapter of everything that comes after it. You can compute homology and
	cohomology by hand, and in the last two chapters you saw the machine they run on. Now we look outward, at a few of the places that
	machine has been taken. In one of them, a sports league has results that look fine for every team against its neighbours, and yet
	no ranking fits them; the obstruction is a cohomology class. In another, the 3-sphere is made entirely of circles, every two of
	them linked once, and the map that shrinks each circle to a point is one that homology cannot see at all.
</p>

<p>
	The tour has three kinds of stop. First we go deeper into things you already know: the <em>best</em> representative of a
	cohomology class (Hodge theory), and two of its uses, ranking teams and finding angles in data. Then we meet relatives of homology
	that keep some of its rules and break others: generalized cohomology, homotopy groups, sheaf cohomology. Last come a map of the
	subject and a guide for further study. Not everything here is proved. Some of it is only described, and when that happens we say
	so. And if one stop goes by too fast, walk on to the next; you can always come back.
</p>

<h2 id="hodge">Hodge theory: the best representative</h2>

<p>
	A cohomology class is a whole family of cochains. Take one <Term t="cocycle">cocycle</Term>, add any
	<Term t="coboundary">coboundary</Term> to it, and you are still in the same class (<Ref to="cohomology/cohomology-groups" />). The
	staircase of <Ref to="cohomology/cochains" /> was such a family. If you add the gradient of some height function to it, the climb
	moves from one step to another, but the total climb around the loop stays the same. Is one member of the family the
	<em>best</em>? Hodge theory says yes, and you can draw it: it is the one that spreads the climb as evenly as possible.
</p>

<h3 id="hodge-smooth">The smooth version</h3>

<p>
	If the next few lines go by too fast, do not stop: the discrete version after them says the same with matrices you already know,
	and there you can check everything by hand.
</p>

<p>
	Take a closed manifold on which we can measure lengths and angles (with a <em>Riemannian metric</em>). Then every differential
	form has a size, and two \(k\)-forms have an inner product, as two vectors do. This gives the exterior derivative \(d\) of
	<Ref to="cohomology/differential-forms" /> a partner, its <em>adjoint</em> \(d^*\), which goes the other way, from
	\((k+1)\)-forms to \(k\)-forms. It plays the part that the transpose plays for a matrix. Together the two make the
	<dfn>Hodge Laplacian</dfn> \(\Delta = dd^* + d^*d\), which takes \(k\)-forms to \(k\)-forms. A form is called
	<dfn>harmonic</dfn> if \(\Delta\omega = 0\). On a closed manifold this means two things at once: \(\omega\) is closed
	(\(d\omega = 0\)), and it is also <em>co-closed</em> (\(d^*\omega = 0\)).
</p>

<Theorem id="thm-hodge" label="Theorem (Hodge)">
	<p>
		On a closed oriented Riemannian manifold, every de Rham cohomology class contains exactly one harmonic form, and the space of
		\(k\)-forms splits into three mutually perpendicular parts:
		\[ \Omega^k = d\,\Omega^{k-1}\;\oplus\; d^*\Omega^{k+1}\;\oplus\;\mathcal H^k , \]
		where \(\mathcal H^k\) is the space of harmonic \(k\)-forms. In particular \(\dim\mathcal H^k = b_k\).
	</p>
</Theorem>

<p>
	Look at the flat torus, a square whose opposite sides are glued. Its harmonic 1-forms are the combinations \(a\,dx + b\,dy\) with
	constant \(a\) and \(b\), one for each element of \(H^1_{\dR}(T^2)\cong\R^2\). A cohomology class is a family with infinitely many
	members; its harmonic form is one definite member, and you can draw it. W. V. D. Hodge developed the theorem in the 1930s, and in
	1941 he gave it a book of its own. We do not prove it here. The proof needs analysis (elliptic partial differential equations),
	and Warner’s textbook has a complete one <Cite k="warner1983" loc="ch. 6" />. But the discrete version is pure linear algebra, and
	that one you can prove yourself.
</p>

<p>
	A detour, for the curious. Take a smooth shape cut out of complex projective space by polynomial equations. With complex
	coordinates, its harmonic forms split further, into pieces of <dfn>type</dfn> \((p,q)\): those built from \(p\) factors like
	\(dz = dx + i\,dy\) and \(q\) factors like \(d\bar z = dx - i\,dy\). The shape’s subvarieties, the smaller shapes cut out by more
	equations, give classes of type \((p,p)\) with rational coefficients. Is every rational class of that type a combination of
	these? This is one of the most famous open questions about cohomology.
</p>

<Conjecture k="hodge">
	<p>
		The conjecture says that behind a purely topological find there is always some geometry: whoever meets a rational class of the
		right type will find algebraic shapes that it is made of. It would be a bridge between topology and algebra, and nobody knows how
		to build it in general.
	</p>
</Conjecture>

<h3 id="hodge-discrete">The discrete version is least squares</h3>

<p>
	In <Ref to="cohomology/cochains" /> you split a flow into three parts and checked it on one example, a small league of four teams.
	Now we can see why this always works, and why the third part is the cohomology group \(H^1\).
</p>

<p>
	Work on a finite simplicial complex \(K\). As before, a <em>flow</em> \(X\) is a 1-cochain with real values: one number on each
	oriented edge. The gradient \(\delta_0\colon C^0\to C^1\) takes heights on the vertices to their differences along the edges, and
	the curl \(\delta_1\colon C^1\to C^2\) takes a flow to its circulation around each filled triangle. Their transposes go the other
	way, and they have a meaning too. At a vertex, \(\delta_0^{\mathsf T}X\) is the flow in minus the flow out: the divergence, up to
	sign. And \(\delta_1^{\mathsf T}\) takes a number on each triangle and sends that much flow around the triangle’s edges. It makes
	swirls.
</p>

<Definition id="def-hodge-laplacian" title="Hodge Laplacian on edges">
	<p>The <dfn>Hodge 1-Laplacian</dfn> of \(K\) is the square matrix (one row and one column per edge)</p>
	\[ L_1 = \delta_0\,\delta_0^{\mathsf T} + \delta_1^{\mathsf T}\,\delta_1 . \]
	<p>
		A flow \(h\) is <dfn>harmonic</dfn> if \(L_1 h = 0\), which happens exactly when \(h\) is curl-free (\(\delta_1 h = 0\)) and
		divergence-free (\(\delta_0^{\mathsf T}h = 0\)).
	</p>
</Definition>

<p>
	Why does one equation hold two conditions? Here \(x^{\mathsf T}y\) is short for the sum of the products \(x(e)\,y(e)\) over all the edges, the dot product of two long lists. It is \(0\) when the lists are <Ref to="prelude/distance" hash="perpendicular">perpendicular</Ref>, and \(\|x\|^2 = x^{\mathsf T}x\) is the sum of the squares, the <em>energy</em> of <Ref to="cohomology/cochains" hash="hodge-decomposition" />. A matrix may cross from one factor to the other if it is transposed on the way, so \(h^{\mathsf T}\delta_0\delta_0^{\mathsf T}h = (\delta_0^{\mathsf T}h)^{\mathsf T}(\delta_0^{\mathsf T}h) = \|\delta_0^{\mathsf T}h\|^2\). The other half works the same way. Together
	\(h^{\mathsf T}L_1h = \|\delta_0^{\mathsf T}h\|^2 + \|\delta_1h\|^2\), and <Ref to="prelude/remainders" hash="squares-are-not-negative">a sum of squares</Ref> is zero only if every one of them is.
	So a harmonic flow passes every triangle test and is balanced at every vertex, like the third part of the flow in
	<Ref to="cohomology/cochains" />.
</p>

<p>
	Now the splitting. The curl of a gradient is zero, \(\delta_1\delta_0 = 0\), and this makes every gradient perpendicular to every
	swirl: \((\delta_0f)^{\mathsf T}(\delta_1^{\mathsf T}\varphi) = (\delta_1\delta_0f)^{\mathsf T}\varphi = 0\). A flow that is
	perpendicular to all the gradients has no divergence. A flow that is perpendicular to all the swirls has no curl. What is perpendicular to both is therefore harmonic.
</p>

<p>
	Why do the three kinds fill the whole space \(C^1\)? Take any flow \(X\), and among all the sums of a gradient and a swirl pick the one closest to it.
	What is left over is perpendicular to every gradient and to every swirl, for otherwise a small step in that direction would bring us
	closer still. So what is left over is harmonic. And why is there only one way to split \(X\)? If there were two, their difference would write
	\(0\) as a sum of three perpendicular flows, one of each kind. By Pythagoras the three energies then add up to \(0\), so all three flows are \(0\).
</p>

<Theorem id="thm-hodge-discrete" label="Theorem (discrete Hodge decomposition)">
	<p>Let \(K\) be a finite simplicial complex. Every flow \(X\) on its edges splits, in only one way, as a sum of three mutually perpendicular flows:</p>
	\[ X \;=\; \underbrace{\delta_0 f}_{\text{gradient}} \;+\; \underbrace{\delta_1^{\mathsf T}\varphi}_{\text{curl}} \;+\; \underbrace{h}_{\text{harmonic}}, \qquad \|X\|^2 = \|\delta_0f\|^2 + \|\delta_1^{\mathsf T}\varphi\|^2 + \|h\|^2. \]
	<p>The harmonic flows form a space isomorphic to \(H^1(K;\R)\): there are \(b_1\) independent ones, one for each hole.</p>
</Theorem>

<p>
	We have just proved the first half of this <Term t="hodge-decomposition">Hodge decomposition</Term>. And why \(H^1\)? Take a
	cocycle, a flow with no curl. It has no curl part either, because whatever \(\delta_1\) sends to zero is perpendicular to the image
	of \(\delta_1^{\mathsf T}\). So every cocycle is a gradient plus one <Term t="harmonic-flow">harmonic flow</Term>. The gradients
	are the coboundaries, the part that cohomology ignores. Each cohomology class therefore contains exactly one harmonic flow, and
	that flow can stand for the class. Lek-Heng Lim’s survey develops the whole theory in this matrix language, for readers who know
	linear algebra and graphs <Cite k="lim2020" />.
</p>

<Question>
	<p>
		On a complex with no holes (a triangulated disk, say), what can the harmonic part of a flow be? And what does that say about a
		flow that has zero curl around every triangle?
	</p>
</Question>

<p>
	(On a disk \(H^1\) is zero, so there is no harmonic part, and a flow with no curl is a gradient. There the local test is enough.
	It takes a hole to fool it.)
</p>

<p>
	To find the parts, use <strong>least squares</strong>. The gradient part is the gradient closest to \(X\): choose the heights
	\(f\) so that \(\|\delta_0f - X\|^2\) is as small as possible. What is left, \(X - \delta_0f\), then has to be perpendicular to every gradient, that is, balanced at every vertex: \(\delta_0^{\mathsf T}(X - \delta_0f) = 0\). These are the “in minus out” equations of <Ref to="cohomology/cochains" />, \(\delta_0^{\mathsf T}\delta_0\,f = \delta_0^{\mathsf T}X\), with the graph Laplacian on the left. In least squares they are called the <em>normal equations</em>, and “normal” is an old word for perpendicular. The curl part is found the same way, and the harmonic part is what is left. If \(X\) is a cocycle, its harmonic
	part is the <em>smallest</em> cocycle in its class, the one with the least energy \(\|h\|^2\). This is what “best” meant all
	along.
</p>

<Example title="A decomposition with clean numbers">
	<p>
		Here once more is the league of <Ref to="cohomology/cochains" hash="hodge-decomposition" />, now as a case of the theorem. The
		vertices are \(1,2,3,4\) and the edges \(12, 23, 13, 34, 14\). The triangle \(123\) is filled and \(134\) is not, so there is one
		hole, surrounded by \(1\to 3\to 4\to 1\). The flow \(X = (3, 3, 3, 2, -2)\) splits as
	</p>
	<div class="table-wrap">
		<table>
			<thead><tr><th>part</th><th>on \((12, 23, 13, 34, 14)\)</th><th>what it is</th></tr></thead>
			<tbody>
				<tr><td>gradient</td><td>\((1, 1, 2, -1, 1)\)</td><td>differences of the heights \(f = (0, 1, 2, 1)\)</td></tr>
				<tr><td>curl</td><td>\((1, 1, -1, 0, 0)\)</td><td>one unit circulating around the filled triangle \(1\to 2\to 3\to 1\)</td></tr>
				<tr><td>harmonic</td><td>\((1, 1, 2, 3, -3)\)</td><td>a flow around the hole: its total around \(1\to3\to4\to1\) is \(8\)</td></tr>
			</tbody>
		</table>
	</div>
	<p>
		The squares add up as they should: \(\|X\|^2 = 9+9+9+4+4 = 35\), and \(8 + 3 + 24 = 35\). And the theorem tells us something we
		did not know in Part IV. Here \(b_1 = 1\), so every harmonic flow on this complex is a multiple of \((1, 1, 2, 3, -3)\). Change
		the results of the league as you like: the harmonic part will only grow, shrink or turn around.
	</p>
</Example>

<Figure num="5.3.1" title="Gradient + curl + harmonic" hint="Click an edge to change its flow · choose a complex and a starting flow">
	<HodgeDecomp />
	{#snippet caption()}
		A flow on a triangulated annulus (or a rectangle with two holes) and its three Hodge parts. The thicker an arrow, the larger the
		number on its edge. The gradient part (teal) climbs from low to high, from the <Tone night="dark vertices to the bright ones" day="pale vertices to the deep teal ones" />; the curl part
		(violet) circulates around single triangles; the harmonic part (rose) circulates around the holes. Click an edge to change the
		flow, and watch the energy \(\|X\|^2\) split into the three energies. However you edit, the harmonic part stays in a space of
		dimension \(b_1\). On the annulus that is one dimension: the pattern is always the same, only stronger, weaker or reversed.
	{/snippet}
</Figure>

<Intuition title="Spreading the jump evenly">
	<p>
		Think of the staircase of <Ref to="cohomology/cochains" /> once more. All the climbing happens on one “fence” of edges, and this
		cocycle is not a coboundary. Its harmonic representative shares out the same total climb around the hole as evenly as it can. On
		the smallest symmetric annulus, with three vertices on each ring, that is a third on each step of the inner and the outer ring.
		To watch it happen, choose “fence” in Figure 5.3.1: the flow sits on three edges in one corner of the annulus, and its rose part
		goes all the way round. “Evenly” has a precise meaning here, the smallest sum of squares, so on a lopsided annulus the shares are
		not equal.
	</p>
</Intuition>

<h3 id="hodgerank">Ranking with cohomology: HodgeRank</h3>

<p>
	You met HodgeRank in one paragraph of <Ref to="cohomology/cochains" />; now you can try it. Five teams play some games (not every
	pair meets), and we know the score margins. Who is best? Suppose every team \(i\) had a true strength \(f_i\), and team \(j\)
	always beat team \(i\) by the difference \(f_j - f_i\). Then the margins would be a gradient, and we could read off the strengths.
	Real results are never that tidy: Aurora beats Boreal, Boreal beats Cygnus, and then Cygnus beats Aurora.
</p>

<p>
	<Term t="hodgerank">HodgeRank</Term> was introduced by Xiaoye Jiang, Lek-Heng Lim, Yuan Yao and Yinyu Ye. It treats the margins as
	a flow on the graph of games, fills in every triangle of teams that all played one another, and takes the Hodge decomposition <Cite
		k="jiang2011"
	/>. The gradient part is the best global ranking, found by least squares. What is left over is inconsistency, and it comes in two
	kinds. The curl part is “locally cyclic”: rock–paper–scissors among three teams that all played each other. The harmonic part is
	“locally acyclic but globally cyclic”: it runs around longer loops of games, and you will not find it by looking at three teams at
	a time.
</p>

<Figure num="5.3.2" title="HodgeRank: who is best?" hint="Change the score margins · switch what is drawn">
	<HodgeRank />
	{#snippet caption()}
		Each game’s margin is a number on an edge, and the arrow points to the team that did better. Aurora, Boreal and Cygnus all played
		each other, so their triangle is filled. The loop Aurora–Cygnus–Draco–Electra has no diagonals, so it surrounds a hole. In the
		starting season, Cygnus comes first even though it lost to Boreal: a little over half of the “energy” of the results is explained
		by the ranking, about a third is a local cycle in the triangle, and about a tenth circulates around the long loop. Try the presets:
		a consistent season is pure gradient, rock–paper–scissors is pure curl, and “round the houses” is pure harmonic.
	{/snippet}
</Figure>

<p>
	Look at the harmonic part again. It is a cohomology class of the complex of games, the graph with its triangles filled in. When it
	is not zero, no amount of local checking will find what is wrong. Each team’s results look fine against its neighbours; only by
	going all the way around the loop do you discover that there is no consistent ranking. This is the monks’ staircase of
	<Ref to="cohomology/cochains" /> again, this time in a sports league.
</p>

<h2 id="circular-coordinates">Circular coordinates from data</h2>

<p>
	<Term t="persistent-homology">Persistent homology</Term> (<Ref to="homology/persistence" />) can tell you that a cloud of data
	points has a loop in it. It cannot, by itself, tell you <em>where along the loop</em> each point sits. For that you need
	cohomology, and a fact that ties it to circles. (From here on \(X\) is a space again, not a flow.)
</p>

<KeyIdea>
	<p>
		Write \([X, S^1]\) for the set of continuous maps from a space \(X\) to the circle, with homotopic maps counted as one. (These are
		the arrows from \(X\) to \(S^1\) in the homotopy category of <Ref to="big-picture/categories" hash="gallery" />.) For reasonable
		spaces, cell complexes for example, such maps are the same thing as integer cohomology classes of degree 1 <Cite
			k="hatcher2002"
			loc="Thm 4.57"
		/>:
		\[ H^1(X;\Z)\;\cong\;[X, S^1]. \] One direction you can see. Given a map from \(X\) to the circle, walk round any loop of \(X\) and count how many times its image goes round the circle. That is one whole number for every loop; it adds up when loops are added, and it is \(0\) for a loop that bounds. So it is a measurement of cycles, a class in \(H^1(X;\Z)\). That every class comes from a map, and from only one up to homotopy, is the theorem, and we will soon see how to find the map.
		A homology class of degree 1 is something you <em>put into</em> a space: a loop. A cohomology class of degree 1 is a way of
		<em>sending the space to a circle</em>: an angle for every point.
	</p>
</KeyIdea>

<p>
	Vin de Silva, Dmitriy Morozov and Mikael Vejdemo-Johansson turned this into an algorithm <Cite k="desilva2011" />. Build a
	<Term t="vietoris-rips-complex">Vietoris–Rips complex</Term> of the data, at a scale where a persistent loop is alive. Run the computation of <Ref to="homology/persistence" /> with the arrows turned round, on cochains (this is <em>persistent cohomology</em>, and the bars come out the same). It hands you an integer cocycle \(\alpha\) that represents the loop. Typically \(\alpha\) is a “fence” of edges, each counting
	\(\pm1\) for crossing a cut, like the staircase. As an angle, a fence is terrible: it jumps by a whole turn across one set of edges
	and stays constant everywhere else. So we smooth it, with the least squares of the previous section: among all real functions \(f\)
	on the vertices, find the one that makes \(\bar\alpha = \alpha + \delta f\) as small as possible. Then \(\bar\alpha\) is the
	harmonic representative of the class. And the correction \(f\), which we needed only for the smoothing, is the thing we were
	looking for.
</p>

<p>
	Four points show why. Put them in a ring and join neighbours by four edges. Let the fence \(\alpha\) be \(1\) on the edge from the
	last point back to the first, and \(0\) on the other three. One lap climbs by \(1\), so the most even share is \(\tfrac14\) on every
	edge. Which \(f\) does that? Start with \(0\) at the first point and climb by \(\tfrac14\) along each of the first three edges:
	\(f = 0, \tfrac14, \tfrac12, \tfrac34\). On the last edge \(f\) falls back from \(\tfrac34\) to \(0\), the fence adds its \(1\), and
	\(1 - \tfrac34\) is \(\tfrac14\) again. Now read the four values of \(f\) as fractions of a whole turn. The four points stand at
	quarter turns, just where they belong. The correction <em>is</em> the angle.
</p>

<p>
	The same happens in general. The angle of a data point \(v\), as a fraction of a whole turn, is
	\[ \theta(v) = f(v) \bmod 1 , \]
	where “mod 1” says that whole turns do not count. Since \(\alpha\) takes integer values, \(\delta f\) and \(\bar\alpha\) differ
	only by whole turns. So along each edge the angle changes by the small amount \(\bar\alpha\), and along the loop these small
	amounts add up to one full turn.
</p>

<Figure num="5.3.3" title="Angles from cohomology" hint="Slide the smoothing back to 0 and up again · change the scale">
	<CircularCoords />
	{#snippet caption()}
		Forty noisy points near a loop. The figure starts in the middle of the range of scales where the Rips complex has exactly one loop
		(\(b_1 = 1\)). There, linear algebra finds an integer cocycle \(\alpha\), a fence of a few edges, and least squares smooths it into
		an angle for every point, shown as colour. The slider “Smoothing” runs from the raw fence (rose: the edges that carry the jump) to
		the harmonic cocycle \(\alpha + \delta f\), whose jump is spread all the way round. The square plot compares the angle found with
		each point’s true position: a straight band that wraps once. “Pick another cocycle” changes the fence but not the result (apart
		from a rotation or a reflection), because the harmonic representative depends only on the cohomology class.
	{/snippet}
</Figure>

<Remark title="An honest shortcut">
	<p>
		The figure uses persistence only to choose its starting scale. It computes the barcode, finds the longest range of scales at which
		the complex is connected and has a single loop, and starts in the middle of that range. Then it computes \(H^1\) of one Rips
		complex, at the scale you choose. The full algorithm runs persistent cohomology over all scales. It picks out the longest-lived
		class by itself, works with coefficients modulo a prime, and lifts the result to the integers at the end. For one clean loop the
		outcome is the same. For messy data, persistence is what tells you which loops are worth an angle.
	</p>
</Remark>

<h2 id="generalized-cohomology">Generalized cohomology theories</h2>

<p>
	The last chapter ended its list of axioms (<Ref to="big-picture/homological-algebra" hash="dropping-an-axiom" />) with an
	invitation. Drop the dimension axiom, let a point have nonzero groups in degrees other than zero, and you get
	<dfn>generalized (co)homology theories</dfn>: they keep most of the machinery, but they see different things. We visit the two most
	famous ones, and then the idea that holds them all together.
</p>

<h3 id="k-theory">K-theory: counting vector bundles</h3>

<p>
	A vector bundle over a space \(X\) is a family of vector spaces, one for each point, that varies continuously. The tangent planes
	of a surface are one example; the Möbius band, seen as a family of lines over a circle, is another
	(<Ref to="cohomology/characteristic-classes" />). You can add two bundles by putting their fibres side by side, but you cannot
	subtract them. The natural numbers have the same defect, and there we know the cure: allow differences, and you have the integers.
	Topological K-theory applies this cure to bundles. Its elements are formal differences \([E]-[F]\) of complex vector bundles. (For
	compact \(X\), two bundles count as the same if they become isomorphic after the same trivial bundle is added to both.) The result
	is an abelian group \(K^0(X)\) (the \(K\) is Grothendieck’s, from <em>Klasse</em>, the German word for a class), and it extends to a whole cohomology theory \(K^n\) <Cite k="hatcher-vbkt2017" />. Michael Atiyah
	and Friedrich Hirzebruch created it in 1959–61, after an algebraic version by Grothendieck <Cite k="atiyah-hirzebruch1961" />.
</p>

<p>
	Take the simplest space, a single point. A bundle over it is just one vector space, and up to isomorphism a vector space is known by
	its dimension. So formal differences of bundles are differences of natural numbers, and \(K^0(\mathrm{pt})=\Z\). What about the
	other degrees? Bott periodicity, announced by Raoul Bott in 1957 and proved in full in 1959 <Cite k="bott1959" />, says that complex
	K-theory repeats with period two: \(K^n(\mathrm{pt})\) is \(\Z\) for every even \(n\) and \(0\) for every odd \(n\). The dimension
	axiom allows a point only one nonzero group. Here it has infinitely many, in a regular beat.
</p>

<p>
	What can you do with it? Think of multiplication. Real numbers can be multiplied, and so can complex numbers, which are points of
	\(\R^2\); the quaternions do it in \(\R^4\) and the octonions in \(\R^8\). In all four, a product is zero only if one of the factors
	is. Can \(\R^n\) have such a (bilinear) multiplication for any other \(n\)? No: only for \(n = 1, 2, 4\) and \(8\) <Cite
		k="hatcher2002"
		loc="§2.B"
	/>. Raoul Bott and John Milnor, and separately Michel Kervaire, proved this in 1958 with the help of Bott periodicity. It also
	follows from a deeper theorem about the <em>Hopf invariant</em>, an integer you will meet in the next section. Frank Adams’s first
	proof of that theorem, in 1960, ran to eighty-five pages. With K-theory, Adams and Atiyah needed eight <Cite
		k="adams-atiyah1966"
	/>. K-theory is also the language of the Atiyah–Singer index theorem, which answers questions about the solutions of certain
	differential equations with nothing but topology.
</p>

<History title="Lights out at Warwick" people="bott,hirzebruch,atiyah">
	<p>
		Raoul Bott took his doctorate in electrical network theory. When the lights failed during a seminar at Warwick in the late 1960s,
		he leapt up: “I’ll fix them — I’m an electrician!” They came on for a few seconds, twice, and the seminar was held by the headlights
		of cars driven up to the window <Cite k="oconnor-robertson-bott" />. Friedrich Hirzebruch had been drafted at fifteen, with his
		whole school class, to help at an anti-aircraft battery. From 1957 he organised a yearly meeting in Bonn, the Arbeitstagung.
		Grothendieck’s lectures at the first one set Hirzebruch and Michael Atiyah on the road to K-theory, and Atiyah, who grew up in
		Khartoum and Cairo, went on to lecture thirty-two times at the first thirty meetings <Cite
			k="oconnor-robertson-hirzebruch,oconnor-robertson-atiyah"
		/>.
	</p>
</History>

<h3 id="cobordism">Cobordism: homology made of manifolds</h3>

<p>
	When Poincaré invented homology, his cycles were themselves manifolds sitting inside the space, and some of them were “homologous”
	when together they formed the boundary of a manifold one dimension higher (<Ref to="homology/cycles-and-boundaries" />; <Cite k="poincare1895" text />). Cobordism takes that literally. Two closed \(n\)-manifolds \(M\)
	and \(N\) are <dfn>cobordant</dfn> if together they are the boundary of a compact \((n+1)\)-manifold \(W\), so that
	\(\partial W = M\sqcup N\). To add two manifolds, put them side by side. Whatever is a boundary all by itself counts as zero. With
	these rules the cobordism classes form a group in every dimension. René Thom computed the groups in 1954, for unoriented
	manifolds <Cite k="thom1954" />, and in 1958 he received the Fields Medal for this work.
</p>

<p>
	The first few you can work out with your hands. Every closed 1-manifold is a union of circles, and a circle bounds a disk, so in
	dimension 1 everything is cobordant to nothing (Figure 5.3.4). In dimension 2, Thom’s theorem says that a closed surface bounds a
	3-manifold exactly when its Euler characteristic is even. The torus bounds the solid doughnut, and the Klein bottle bounds
	something too, but the projective plane \(\RP^2\), with \(\chi = 1\), does not. So in dimension 2 the group is \(\Z/2\), generated
	by \(\RP^2\).
</p>

<p>
	All this was about manifolds on their own, or, if you like, about manifolds mapped to a single point. In 1961 Atiyah put a space
	\(X\) into the picture. His cycles are manifolds mapped into \(X\), and two of them count as the same if a cobordism between them
	can be mapped into \(X\) as well. This is a generalized homology theory, called <em>bordism</em> <Cite k="atiyah1961" />. Thom’s groups are the groups it
	gives to a point, and the \(\Z/2\) in dimension 2 breaks the dimension axiom.
</p>

<Figure num="5.3.4" title="Cobordisms between circles" hint="Slide the height of the slice, or press play · drag to rotate">
	<Cobordism />
	{#snippet caption()}
		Three surfaces \(W\) whose boundary circles (teal) are shared between a floor \(M\) and a ceiling \(N\). The first, the
		<dfn>pair of pants</dfn>, shows that two circles are cobordant to one. The bent tube and the dome show that two circles, and one,
		are cobordant to nothing. You can read a cobordism as a film: in the first surface the golden slice rises, and its two circles
		approach, touch at a single point and go on as one.
	{/snippet}
</Figure>

<h3 id="spectra">The unifying idea: representability and spectra</h3>

<p>
	This part looks ahead; you can skip it on a first reading. For any abelian group \(G\) and any \(n\ge1\) there is a space
	\(K(G,n)\), an <dfn>Eilenberg–MacLane space</dfn>, with a single nonzero homotopy group, \(\pi_n = G\). (The next section says what
	homotopy groups are.) These spaces hold all of cohomology. For cell complexes \(X\),
	\[ H^n(X;G)\;\cong\;[X, K(G,n)], \]
	where the right-hand side is once more the set of homotopy classes of maps, this time from \(X\) into \(K(G,n)\) <Cite k="hatcher2002" loc="Thm 4.57" />. You
	know the first case already: the circle is \(K(\Z,1)\), and that is the fact behind circular coordinates. Infinite complex
	projective space \(\CP^\infty\) is \(K(\Z,2)\), which is why the first Chern class of <Ref
		to="cohomology/characteristic-classes"
	/> lives in \(H^2(X;\Z)\).
</p>

<p>
	So a cohomology class <em>is</em> a map into a special space. This gives a deeper reason why cohomology reverses arrows. If you have
	a map \(Y\to X\), you can follow it by a map \(X\to K(G,n)\), and a class on \(X\) becomes a class on \(Y\). In
	<Ref to="big-picture/categories" hash="contravariance" /> we met the functor \(\Hom(-,G)\), all arrows into one fixed object.
	Cohomology is \(\Hom(-,G)\) again, one world up, with spaces in place of groups.
</p>

<p>
	Edgar Brown proved in 1962 that every generalized cohomology theory on cell complexes comes from spaces in the same way <Cite
		k="brown1962"
	/>. They form a sequence \(E_0, E_1, E_2, \dots\), in which each one is equivalent to the <em>loop space</em> of the next. (The
	points of a loop space are loops: all the loops that start and end at one chosen point.) Such a sequence is a <dfn>spectrum</dfn>
	<Cite k="hatcher2002" loc="§4.E" />. Ordinary cohomology, K-theory and cobordism each have their own. The study of spectra is called
	stable homotopy theory, and it is one of the most active areas of modern topology. We can only point at the door.
</p>

<h2 id="homotopy-groups">Homotopy groups: the harder cousin</h2>

<p>
	The <Term t="fundamental-group">fundamental group</Term> \(\pi_1\) of <Ref to="topology/homotopy" /> records loops up to deformation. Replace loops by spheres and you get
	the <dfn>homotopy groups</dfn>: \(\pi_n(X)\) is the set of homotopy classes of maps from the \(n\)-sphere into \(X\) (sending a chosen
	point to a chosen point), with a group structure defined much as for loops. If you were
	asked to invent “higher-dimensional holes”, these groups are probably what you would think of first. And they are far harder to
	compute than homology.
</p>

<p>
	In one way they are simpler than \(\pi_1\), though. The loops of the <Ref to="topology/homotopy" hash="figure-eight">figure eight</Ref> taught us that \(\pi_1\) need not be abelian. For \(n\ge 2\) the
	group \(\pi_n(X)\) always is. To see why, think of the \(n\)-sphere as an \(n\)-dimensional box whose whole rim has been sent to the chosen point. To add
	two maps \(f\) and \(g\), put their boxes side by side. A box may be shrunk, and the space it leaves free is sent to the chosen point as well. That
	leaves room to move, and in a square two small boxes can go round each other.
</p>

<Figure num="5.3.5" title="Room to pass" hint="Press play, or drag the bar">
	<RoomToPass />
	{#snippet caption()}
		Above, for \(n = 2\): the boxes of \(f\) (gold) and \(g\) (teal) shrink, go round each other and grow again. Every moment of the film is a map
		from the square, so \(f + g\) and \(g + f\) are homotopic. Below, for \(n = 1\): on a line there is no way round, and the order stays.
	{/snippet}
</Figure>

<History title="Groups that were obviously commutative" people="hurewicz">
	<p>
		Witold Hurewicz, a Polish Jew with a Vienna doctorate, defined the higher homotopy groups in 1935–36, while he was Brouwer’s
		assistant in Amsterdam. Eduard Čech had proposed them in 1932, but until Hurewicz, as Hans Freudenthal put it, nobody had pursued
		the idea as it should have been: “investigators did not expect much new information from groups, which were obviously commutative”.
		To the young Samuel Eilenberg he was “an idol, a Jew from Poland who became a prominent world mathematician”. In 1941 he also
		discovered exact sequences. He was famously absent-minded, and in 1956, on an outing from a topology conference in Mexico, he fell
		from a pyramid and died <Cite k="oconnor-robertson-hurewicz" />.
	</p>
</History>

<p>
	For a first taste, compare spheres. Homology is simple: for \(n\ge1\), \(H_k(S^n)\) is \(\Z\) for \(k = 0, n\) and zero otherwise.
	Homotopy starts the same way: \(\pi_k(S^n) = 0\) for \(k < n\) (a sphere of lower dimension can be pushed off some point of \(S^n\), and \(S^n\) without a point shrinks away), and \(\pi_n(S^n)\cong\Z\), where the integer is the
	<Term t="degree">degree</Term> (<Ref to="homology/invariance" />). For simply connected spaces this is no accident. The
	<Term t="hurewicz-theorem">Hurewicz theorem</Term> says that the first nonzero homotopy group and the first nonzero homology group
	(in positive degree) occur in the same degree and are isomorphic <Cite k="hatcher2002" loc="Thm 4.32" />. But then the two part
	ways completely:
</p>

<div class="table-wrap">
	<table class="spheres">
		<thead>
			<tr><th>\(k\)</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th><th>8</th><th>9</th><th>10</th></tr>
		</thead>
		<tbody>
			<tr><td>\(H_k(S^2)\)</td><td>\(0\)</td><td>\(\Z\)</td><td>\(0\)</td><td>\(0\)</td><td>\(0\)</td><td>\(0\)</td><td>\(0\)</td><td>\(0\)</td><td>\(0\)</td><td>\(0\)</td></tr>
			<tr class="pi"><td>\(\pi_k(S^2)\)</td><td>\(0\)</td><td>\(\Z\)</td><td>\(\Z\)</td><td>\(\Z/2\)</td><td>\(\Z/2\)</td><td>\(\Z/12\)</td><td>\(\Z/2\)</td><td>\(\Z/2\)</td><td>\(\Z/3\)</td><td>\(\Z/15\)</td></tr>
		</tbody>
	</table>
</div>

<p>
	The 2-sphere has no homology above degree 2, but its homotopy never stops. It is not alone in this. In 1953 Jean-Pierre Serre proved,
	using the spectral sequences of <Ref
		to="big-picture/homological-algebra"
		hash="spectral-sequences"
	/>, that every simply connected finite cell complex whose homology mod 2 is not that of a point has nonzero homotopy groups in
	infinitely many degrees <Cite k="serre1953b" />. For the 2-sphere we even know that \(\pi_k(S^2)\) is nonzero for <em>every</em>
	\(k\ge 2\) <Cite k="ivanov2016" />, and still nobody knows what these groups are in every degree. The first surprise in the table is
	\(\pi_3(S^2)\cong\Z\). Its generator is a map from the 3-sphere to the 2-sphere that you can actually see.
</p>

<History title="Hopf’s surprise" people="hopf">
	<p>
		Heinz Hopf was a lieutenant on the Western Front in the First World War. In 1917 he spent a fortnight’s leave at Erhard Schmidt’s
		lectures in Breslau, and came away knowing that he wanted to do research. What fascinated him, he wrote, was “the power of the method
		of the mapping degree”, and the fascination never left him <Cite k="oconnor-robertson-hopf" />. He found his map in 1931, four years
		before Witold Hurewicz defined the higher homotopy groups in general. Homology sees nothing between \(S^3\) and \(S^2\), since
		\(H_3(S^2) = 0\), so it would be reasonable to guess that every map from the 3-sphere to the 2-sphere can be squashed to a point.
		Hopf showed instead that there are infinitely many essentially different such maps, told apart by an integer, his invariant <Cite
			k="hopf1931"
		/>. The tool he used was linking, an idea as old as Gauss.
	</p>
</History>

<h3 id="hopf-fibration">The Hopf fibration</h3>

<p>
	Think of the 3-sphere as the pairs of <Ref to="homology/exact-sequences" hash="complex-numbers">complex numbers</Ref> \((z_1, z_2)\) with \(|z_1|^2 + |z_2|^2 = 1\): two complex numbers are four real ones, so these are the points of \(\R^4\) at distance \(1\) from the origin. Think of the 2-sphere as the
	complex numbers together with one point at infinity, which is how stereographic projection showed it to us in
	<Ref to="topology/manifolds" hash="stereographic" />. The <dfn>Hopf map</dfn> sends \((z_1, z_2)\) to the ratio \(z_1/z_2\) (and to the point at infinity when \(z_2 = 0\)). To divide two complex numbers, divide their sizes and subtract their angles. Multiplying both \(z_1\) and \(z_2\) by the same unit complex number \(e^{it}\) does not change the ratio. And nothing else keeps it: if two points of \(S^3\) have the same ratio, one is the other multiplied by some complex number, and since both have size \(1\), so has that number. So the points of \(S^3\) that map to any one point of \(S^2\) form a whole circle, called a <em>fibre</em>. The
	3-sphere is a union of circles, one over each point of the 2-sphere, none of them intersecting <Cite k="hatcher2002" loc="Example 4.45" />.
</p>

<Figure num="5.3.6" title="The Hopf fibration" hint="Drag the gold and teal points on the little sphere · drag the scene to rotate">
	<HopfFibration />
	{#snippet caption()}
		The fibres of the Hopf map, drawn in ordinary space by stereographic projection from the 3-sphere. Each coloured circle sits over
		the point of the same colour on the little base sphere. The circles over one circle of latitude fill a torus (switch on “Show the
		tori”), and the tori are nested. The two <Tone night="white" day="dark" /> fibres sit over the poles (the <Tone night="white" day="dark" /> dots): over the north pole, the flat circle at
		the core of every torus; over the south pole, the vertical axis, which is a circle through the point at infinity. The gold and teal
		circles are the fibres over the gold and the teal point. Drag either point anywhere on the little sphere: the circles tilt, swell
		and shrink, and stay linked exactly once.
	{/snippet}
</Figure>

<p>
	Why does this show that \(\pi_3(S^2)\neq 0\)? The preimages of any two points of \(S^2\) are two circles that link once. Hopf showed
	that their <Term t="linking-number">linking number</Term>, now called the Hopf invariant of the map, cannot change while the map is
	deformed. For a constant map it is zero, because there is nothing to link. So the Hopf map cannot be deformed to a constant map.
	(The readout under Figure 5.3.6 works out the linking number afresh while you drag, with a double integral that goes back to Gauss.
	Try as you may, it stays 1.) And Hopf’s integer counts the whole group: \(\pi_3(S^2)\cong\Z\). A linked pair of circles, a whole
	space filled with them, and an integer that refuses to change: that is the \(\Z\) in the table.
</p>

<Warning title="Why homotopy is so much harder">
	<p>
		Homology satisfies <Term t="excision">excision</Term>: you can cut a space into pieces, compute each piece, and glue the answers
		with <Term t="mayer-vietoris-sequence">Mayer–Vietoris</Term>. That is what made the computations of Part III possible. Homotopy
		groups have no excision. Build a sphere from two disks glued along their rims. The disks contribute nothing, to homology or to
		homotopy, above degree 0. In homology the one loop of the seam explains the one class of the sphere,
		\(H_2(S^2)\cong H_1(S^1)\), and nothing else can appear. In homotopy the seam has only \(\pi_1(S^1)\cong\Z\), and yet out come
		\(\pi_3(S^2)\), \(\pi_4(S^2)\), \(\pi_5(S^2)\) and so on without end. The pieces do not account for the whole.
	</p>
	<p>
		Even the homotopy groups of spheres are still not known in general. The best explored are the “stable” ones, those that no longer
		change when both dimensions grow by one. Daniel Isaksen, Guozhen Wang and Zhouli Xu, using spectral sequences and computer
		assistance, reached dimension 90 there, and even so a few listed uncertainties remain <Cite k="isaksen-wang-xu2023" />.
	</p>
</Warning>

<h2 id="sheaves">Sheaf cohomology and the rising sea</h2>

<p>
	In <Ref to="cohomology/sheaves" /> you met <Term t="sheaf">sheaves</Term>, data attached to the open sets of a space with rules for
	restricting and gluing, and <Term t="cech-cohomology">Čech cohomology</Term>, which measures how local data fails to glue into
	global data. In the 1950s this became the language of a revolution in algebraic geometry, the study of shapes defined by polynomial
	equations.
</p>

<p>
	The tools were those of the last two chapters. In 1955 Jean-Pierre Serre’s paper “Faisceaux algébriques cohérents” brought sheaf
	cohomology into algebraic geometry <Cite k="serre1955" />. Two years later came Alexander Grothendieck’s Tôhoku paper <Cite
		k="grothendieck1957"
	/>, which you have met twice already: once for its abelian categories (<Ref to="big-picture/categories" hash="abelian-categories" />)
	and once for its derived functors (<Ref to="big-picture/homological-algebra" hash="tor-and-ext" />). The two belong together.
	Taking the global sections of a sheaf is left exact but not exact, just like Hom, and sheaf cohomology is the family of derived
	functors that measures the failure.
</p>

<Example title="Riemann–Roch: topology inside algebra">
	<p>
		This example is here for its flavour, and nothing later needs it. Take a compact Riemann surface of genus \(g\): a doughnut with \(g\) holes on which you can do calculus with complex numbers. Choose
		\(d\) points on it, and allow functions to run off to infinity there, no faster than \(\frac1z\) does at \(0\) (a <em>simple
		pole</em>), and nowhere else. How many independent functions of this kind are there? They are the global sections \(H^0(L)\) of a
		line bundle \(L\) of degree \(d\), and the Riemann–Roch theorem, in its cohomological form, says
		\[ \dim H^0(L) - \dim H^1(L) = d + 1 - g . \]
		The left side counts global solutions and takes away the obstructions to finding more. The right side contains the genus, a purely
		topological number.
	</p>
	<p>
		Try the sphere (\(g = 0\)) with one allowed pole \(p\), so \(d = 1\). The functions are \(a+\frac{b}{z-p}\) with constant \(a\) and \(b\). (Half a unit away from \(p\), \(\frac{1}{z-p}\) has size \(2\); a hundredth away it has size \(100\). That is what running off to infinity means.) That makes two independent ones, and \(d+1-g = 2\). On other surfaces \(H^1(L)\) may take part, but its dimension is never
		negative. So counting holes guarantees functions: at least \(d+1-g\) independent ones, with poles only where they are allowed.
	</p>
</Example>

<p>
	Grothendieck and his school went on to build étale cohomology. It is a cohomology theory for shapes defined by polynomial equations
	over any field, even a finite one, where there is no “near” and “far” and ordinary topology has nothing to work with. With it, Pierre
	Deligne proved the last of the Weil conjectures in 1974 <Cite k="deligne1974" />: the number of solutions of polynomial equations over
	finite fields is governed by “Betti numbers”, just as a <Term t="lefschetz-fixed-point-theorem">Lefschetz fixed-point formula</Term>
	would predict.
</p>

<p>
	Grothendieck had an image for this way of working. You do not crack a hard problem with a hammer. You surround it with theory until it
	dissolves. In Colin McLarty’s translation, his first analogy was “immersing the nut in some softening liquid, and why not simply
	water?”. The second became the epigraph of <Ref to="big-picture/homological-algebra" />: the rising sea <Cite k="mclarty2007" />.
	(Deligne’s last step was less patient. It found a way round the “standard conjectures” with which Grothendieck had hoped to finish the
	proof, and which are still open.)
</p>

<h2 id="applications">Homology at work</h2>

<p>
	Homology was invented to answer questions in pure mathematics. A century later it turns up in laboratories, in robots and in the
	theory of materials. We take a quick tour. The map below collects these fields and more, with references for each.
</p>

<ul>
	<li>
		<strong>Physics.</strong> In the integer quantum Hall effect, the electrical conductance of a two-dimensional material goes up in steps, and in
		the right units every step is a whole number. The whole number is a Chern number (<Ref to="cohomology/characteristic-classes" />), as Thouless, Kohmoto,
		Nightingale and den Nijs showed in 1982 <Cite k="tknn1982" />. K-theory and Bott periodicity arrange the topological insulators and
		superconductors in a periodic table <Cite k="kitaev2009" />. And in 1988 Atiyah wrote down axioms for topological quantum field
		theories: such a theory is, in effect, a functor (<Ref to="big-picture/categories" hash="functors" />) from a category of cobordisms
		to vector spaces <Cite k="atiyah1988" />. A circle goes to a vector space, the pair of pants of Figure 5.3.4 to a multiplication on
		it, and gluing two cobordisms end to end becomes composing two linear maps.
	</li>
	<li>
		<strong>Data.</strong> Persistent homology (<Ref to="homology/persistence" />) finds shape in point clouds: a Klein bottle in the
		space of small patches of natural images <Cite k="carlsson2008" />, rings and cavities in glass <Cite k="hiraoka2016" />, loops in
		the family trees of viruses that swap genes <Cite k="chan2013" />. Sensors that only know which neighbours they can hear can
		certify, with homology, that a region is fully covered <Cite k="desilva-ghrist2007" />.
	</li>
	<li>
		<strong>Neuroscience.</strong> The topology of correlations between neurons can reveal geometric structure in their activity
		<Cite k="giusti2015" />. And the <Term t="nerve-theorem">nerve theorem</Term> of <Ref
			to="cohomology/sheaves"
		/> explains how the overlapping “place fields” of neurons, the regions of a room in which each of them fires, could encode the
		shape of the room.
	</li>
	<li>
		<strong>Robotics.</strong> The positions of a robot form a space, its configuration space. A motion planner is a rule that finds a
		path from any position to any other, and it would be good if nearby tasks got nearby paths. One such continuous rule for all tasks
		exists only when the configuration space is contractible. Michael Farber’s <em>topological complexity</em> asks how many rules are
		needed otherwise, and cohomology (its <Term t="cup-product">cup products</Term>, in fact) gives a lower bound <Cite
			k="farber2003"
		/>.
	</li>
	<li>
		<strong>Knots.</strong> Khovanov homology, built in <Ref to="homology/knots" hash="khovanov" />, has a graded Euler characteristic
		equal to the Jones polynomial: the polynomial is a shadow of the homology, as \(\chi\) is a shadow of the Betti numbers
		<Cite k="khovanov2000" />. Promoting a number or a polynomial to a homology theory in this way is called
		<dfn>categorification</dfn>, and the extra information pays. Khovanov homology recognises the unknot <Cite
			k="kronheimer-mrowka2011"
		/>. Jacob Rasmussen extracted from it a lower bound for the genus of the surfaces a knot can bound in four-dimensional space, enough
		to compute the unknotting numbers of all torus knots <Cite k="rasmussen2010" />. The Alexander polynomial has its own
		categorification, knot Floer homology, found by Peter Ozsváth and Zoltán Szabó and, independently, by Rasmussen. It detects the
		genus of a knot <Cite k="ozsvath-szabo2004,ozsvath-szabo2004genus" />.
	</li>
</ul>

<History title="Whole numbers, twice" people="thouless">
	<p>
		David Thouless, a physicist born in Scotland, found topology in matter twice. In the early 1970s, in Birmingham, he and Michael Kosterlitz explained how a very thin film can change its state through tiny vortices <Cite k="kosterlitz-thouless1973" />. Each vortex carries a winding number (<Ref to="topology/homotopy" />). In the cold, vortices come in tightly bound pairs whose winding numbers cancel; above a certain temperature the pairs come apart. The second time was the paper of 1982 on the Hall conductance, whose whole numbers are Chern numbers <Cite k="tknn1982" />.
	</p>
	<p>
		In the language of this book, the first whole number is a class in \(H^1\) of a circle drawn round the vortex, and the second a class in \(H^2\) of a torus. Half of the Nobel Prize in Physics of 2016 went to Thouless; Kosterlitz and Duncan Haldane shared the other half <Cite k="nobel2016" />.
	</p>
</History>

<Figure num="5.3.7" title="A map of the subject" hint="Select a star to read about that field">
	<SubjectMap />
	{#snippet caption()}
		Some of the fields that grew out of homology and cohomology, grouped as pure mathematics (violet), applications (teal) and physics
		(rose), with lines for strong connections. Each star has a short description and references to start from. The map is a sketch, not
		a census: every field here has neighbours that did not fit.
	{/snippet}
</Figure>

<p>
	Go up to one of these stars, the topological phases of matter. Take a very thin and very cold sheet of electrons, and put it in a
	strong magnetic field. The field pushes every moving electron sideways, so its way bends into a circle, and in the middle of the
	sheet it gets nowhere. At the rim there is no room for the circle. The electron runs into the rim, starts another arc, runs
	into it again, and so it skips along the edge. All of them skip the same way round, and the sheet has a current round its edge.
</p>

<p>
	Now send a current through the sheet and measure the voltage that appears sideways, between the two edges it runs along. Divide
	the current by this voltage. This gives the <em>Hall
	conductance</em> \(\sigma_{xy}\). By the old theory it is proportional to the number \(n\) of electrons on each unit of area, and it grows as
	the field \(B\) gets weaker: \(\sigma_{xy} = \frac{e\,n}{B}\), a straight line. (Here \(e\) is the charge of an electron.) The real one
	climbs in steps.
</p>

<Figure num="5.3.8" title="The staircase in a crystal" hint="Weaken the field · drag to rotate">
	<HallCrystal />
	{#snippet caption()}
		A sheet of crystal in a magnetic field (teal). Inside, the electrons go round in circles (violet). At the rim they skip along
		(gold). When the field gets weaker the circles grow, and beside them the Hall conductance goes up. It is flat at every whole
		multiple of \(\frac{e^2}{h}\), where \(h\) is Planck’s constant, and climbs steeply from one to the next. The dotted line is the old formula. The picture is a sketch and not a
		measurement, but the heights of the steps are the real ones.
	{/snippet}
</Figure>

<p>
	Why whole numbers? They count something that cannot change a little. For a crystal the number is a total curvature, over the torus of all the
	momenta its electrons can have, and Figure 4.8.13 lets you add up one like it. The rim knows the number too. In the model crystal
	of that figure, a sheet whose number is \(\nu\) has \(|\nu|\) one-way lanes along each edge <Cite k="qi-wu-zhang2006" />.
</p>

<h2 id="explorations">Explorations</h2>

<p>
	Instead of exercises, this chapter has three open-ended explorations. Each has a discussion rather than a solution: there is more
	than one good answer, and the point is to think.
</p>

<Exercise level={2} title="Rank something you care about">
	<p>
		Choose a small league or tournament where not every pair has played (or any set of pairwise preferences: films, foods, chess
		openings). Pick five teams and six games that fit the pattern of Figure 5.3.2: three teams A, B, C that all played one another,
		and two more, D and E, with games C–D, D–E and E–A. Enter the score margins, scaled to lie between \(-5\) and \(5\). How much of
		the result is explained by a ranking? Is the inconsistency local (curl) or global (harmonic)? What would it mean, in practice, if the
		harmonic part were large?
	</p>
	{#snippet solution()}
		<p>
			A large gradient share means that the results are close to consistent with a single strength per team. A large curl share means
			that there are real three-way cycles among teams that all played each other; perhaps their styles of play beat each other in a
			circle. A large harmonic share is the most interesting. Every triangle you can check is consistent, and still no ranking explains
			the results, because the cycle runs around a loop of games with no shortcuts.
		</p>
		<p>
			There are two practical lessons. The schedule has a “hole” (some teams never meet), so the league cannot be ranked fairly without
			more games. And the best new games to schedule are those that fill the hole: they turn the harmonic part into curl that you can
			see.
		</p>
	{/snippet}
</Exercise>

<Exercise level={3} title="Linked circles everywhere">
	<p>
		In Figure 5.3.6, switch on the tori and watch a single torus while you rotate. (a) Convince yourself that each fibre on a torus winds
		once around in each direction, and that any two fibres on the same torus are linked once. (b) Why are two fibres on
		<em>different</em> tori also linked? (c) What would it mean for \(\pi_3(S^2)\) if some pair of fibres were unlinked?
	</p>
	{#snippet solution()}
		<p>
			(a) On the torus over a latitude, a fibre is a curve of type \((1,1)\): it goes once around the hole and once around the tube.
			Two disjoint \((1,1)\) curves on a torus in space link once; you can see one of them passing through the other’s disk.
		</p>
		<p>
			(b) The tori are nested, and every fibre on an inner torus passes once through the disk bounded by any fibre on an outer torus.
			There is also an argument without pictures. The linking number is an integer, and it varies continuously with the pair of base
			points, so it cannot jump. The pairs of <em>different</em> points of the sphere form a connected space: you can drag any such pair
			to any other without letting the points meet. So the linking number is the same for all pairs, and by (a) it is 1. The extreme case
			is the easiest to see: the fibre over the north pole is the central unit circle, the fibre over the south pole is the vertical axis
			(a circle through infinity), and one goes straight through the other.
		</p>
		<p>
			(c) Then, by (b), every pair would be unlinked, and the Hopf invariant would be zero. Hopf’s argument would give no obstruction to
			deforming the map to a constant. In fact the invariant is 1, and the Hopf map generates \(\pi_3(S^2)\cong\Z\). If you want to go
			further: the same construction with quaternions gives a map \(S^7\to S^4\) whose fibres are 3-spheres, and it shows that
			\(\pi_7(S^4)\) contains a copy of \(\Z\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={3} title="Design your own homology theory">
	<p>
		The Eilenberg–Steenrod axioms, without the dimension axiom, leave room for theories in which a point has homology in many degrees.
		Suppose you wanted a theory whose “cycles” are closed manifolds mapped into a space, and whose “boundaries” are the manifolds that
		bound. What should the groups of a point be in dimensions 0, 1 and 2? Which of the five axioms would you expect to survive?
	</p>
	{#snippet solution()}
		<p>
			This is (unoriented) bordism. Over a point, a “cycle” of dimension \(n\) is just a closed \(n\)-manifold, and it is zero when it
			bounds. In dimension 0 a closed manifold is a finite set of points. Two points bound an arc, so an even number of points bounds
			and an odd number does not, and the group is \(\Z/2\). In dimension 1 every closed manifold is a union of circles, each bounding a
			disk, so the group is \(0\). In dimension 2 it is \(\Z/2\), generated by \(\RP^2\), since a closed surface bounds exactly when its
			Euler characteristic is even.
		</p>
		<p>
			Homotopy invariance, exactness, excision and additivity all survive, and so this is a generalized homology theory. That step, from
			manifolds on their own to manifolds mapped into a space, is Atiyah’s, of 1961; the groups of a point had been computed by Thom in
			1954. The axiom that fails is the dimension axiom, because the point has a nonzero group in dimension 2.
		</p>
	{/snippet}
</Exercise>

<Recap title="This chapter in brief">
	<ul>
		<li>
			<strong>Hodge theory</strong>: each cohomology class has one harmonic representative, the one with the least energy. On a finite
			complex, every flow splits as gradient + curl + harmonic by least squares, and the harmonic flows, those with \(L_1h = 0\) for
			\(L_1 = \delta_0\delta_0^{\mathsf T} + \delta_1^{\mathsf T}\delta_1\), form a space of dimension \(b_1\).
		</li>
		<li><strong>HodgeRank</strong> ranks from pairwise comparisons and splits inconsistency into local cycles (curl) and global cycles (harmonic).</li>
		<li>
			<strong>Circular coordinates</strong>: \(H^1(X;\Z)\cong[X,S^1]\). An integer cocycle smoothed by least squares gives every data
			point an angle.
		</li>
		<li>
			<strong>Generalized cohomology</strong> drops the dimension axiom: K-theory (vector bundles, Bott periodicity) and cobordism
			(manifolds up to bounding). Cohomology theories are represented by spaces and spectra, \(H^n(X;G)\cong[X,K(G,n)]\).
		</li>
		<li>
			<strong>Homotopy groups</strong> are much harder than homology: \(\pi_3(S^2)\cong\Z\), generated by the Hopf fibration, any two of
			whose circle fibres are linked once.
		</li>
		<li>
			<strong>Sheaf cohomology</strong>, defined by derived functors in abelian categories, became the language of algebraic geometry
			(Riemann–Roch, étale cohomology, the Weil conjectures).
		</li>
		<li>
			Homology is at work in physics (Chern numbers, K-theory of materials, topological quantum field theory), data science,
			neuroscience, robotics and knot theory.
		</li>
	</ul>
</Recap>

<h2 id="study-guide">Where to go next: a study guide</h2>

<p>
	Where you go from here depends on what drew you to this book. Three paths follow, each with a short annotated list. (If you read only
	one thing next, make it Hatcher’s <em>Algebraic Topology</em>: after this book, its Chapters 2 and 3 will feel like coming home.)
</p>

<h3>The pure path: topology, geometry, algebra</h3>
<p>
	Read Hatcher first, to settle what you know. Then read Bott and Tu for differential forms and spectral sequences, and Milnor and
	Stasheff for characteristic classes. K-theory and homological algebra open up from there, and category theory runs alongside
	everything.
</p>
<FurtherReading items={[...pure]} />

<h3>The applied path: data, networks, computation</h3>
<p>
	Start with Ghrist for breadth and Lim for the linear algebra of cohomology and Hodge theory. Go on to the original papers behind this
	chapter’s figures, and to a computational text for the algorithms.
</p>
<FurtherReading items={[...applied]} />

<h3>The physics path: fields, phases, knots</h3>
<p>
	Physicists usually meet cohomology through differential forms and gauge fields. The three books build that bridge, and the two papers
	show how far you can walk on the other side.
</p>
<FurtherReading items={[...physics]} />

<h3 id="companion-videos">Watch alongside: companion videos</h3>
<p>
	Some ideas land better when you watch someone draw them. The videos below make good companions to particular chapters, and they are
	listed in the order of the book. Watch each one after you have read its chapter, not in its place: videos skip steps that a book takes
	slowly, and that is part of their charm.
</p>

<ol class="companions">
	{#each companions as c (c.url)}
		<li>
			<span class="where ui"><Ref to={c.to} /></span>
			<span class="what">
				<a href={c.url} target="_blank" rel="noopener noreferrer">{c.title}</a>
				<span class="who">— {c.who}</span>
			</span>
			<span class="why">{c.note}</span>
		</li>
	{/each}
</ol>

<p>
	For a second pass through the whole subject, Daniel Tubbenhauer’s playlist <a
		href="https://www.youtube.com/playlist?list=PLuFcVFHMIfhJSSX-tlv8XxiAZSAbhv1DA"
		target="_blank"
		rel="noopener noreferrer"><em>What is…algebraic topology?</em></a
	> runs from homotopy to applications in short episodes, each a set of slides annotated live; the slides are free on his
	<a href="https://www.dtubbenhauer.com/youtube.html" target="_blank" rel="noopener noreferrer">website</a>. The episodes that match
	this book:
</p>

<div class="table-wrap">
	<table class="playlist">
		<thead><tr><th>“What is…”</th><th>read with</th><th>slides</th></tr></thead>
		<tbody>
			{#each playlist as p (p.topic)}
				<tr>
					<td><span class="topic">{p.topic}</span><span class="or">Or: {p.or}</span></td>
					<td>
						{#each p.to as t, i (t)}{#if i > 0}<br />{/if}<Ref to={t} />{/each}
					</td>
					<td>
						{#each p.slides as sl, i (sl)}{i > 0 ? ', ' : ''}<a href="{tubbSlides}{sl}.pdf" target="_blank" rel="noopener noreferrer"
								>PDF{p.slides.length > 1 ? `\u00a0${i + 1}` : ''}</a
							>{/each}
					</td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>

<h2 id="closing">The shape of a question, revisited</h2>

<p>
	This book began, in <Ref to="prelude/shape-of-a-question" />, with a lump of clay and a thumb pushed through the middle of it. It
	asked how you could ever be sure that no clever sequence of stretches turns a ball into a ring. And it asked why anyone would count
	holes, admitting that it may sound like a parlour game. You have earned an answer to both.
</p>

<p>
	How can you be sure? By not chasing the stretches at all. “The same shape” has a precise meaning now, homeomorphic or homotopy
	equivalent, and each of these is an isomorphism in a category of its own. Homology and cohomology are functors. They cannot see any
	difference between equivalent shapes, so whenever they report a difference, the difference is real. The ring has a loop that bounds
	nothing, the ball has none, and that settles it for every stretch anyone will ever think of. This is how a computation with matrices
	can prove that a coffee cup is not a ball, that every continuous map of a disk to itself has a fixed point, and that you cannot comb a
	hairy ball.
</p>

<p>
	And why count holes? Because a hole is seldom only a hole. We called it a cycle that bounds nothing, and counted it by computing
	\(\ker\partial/\im\partial\). Then the same calculation gave the answer in places where nobody had been looking for holes: an
	impossible staircase, a vortex, a square root that changes sign on the way round, a twisted bundle, a sensor network with a gap, a
	ranking that cannot be made consistent. In every one of them each small piece is in order, and the trouble shows only when you go all
	the way around. Cohomology measures that trouble. So whoever counts holes is finding out why things that work everywhere locally can
	fail to work everywhere at once. That is a good deal more than a parlour game, and it is still as much fun.
</p>

<p>
	On the first pages we asked you to greet four ideas like old friends whenever they came back. Greet them once more. There are
	<strong>quotients</strong>, declaring different things the same: cycles that differ by a boundary, maps that differ by a homotopy.
	There are <strong>kernels and images</strong>, what gets crushed to zero and what gets reached; a hole is what lies between the two.
	There are <strong>formal sums</strong>, shapes written as lists of pieces that can be added. And there are
	<strong>reversed arrows</strong>, measurements that travel backwards. All four stand together in one short line,
	\[ H^n = \ker\delta/\im\delta . \]
	A cochain measures formal sums; \(\delta\) is the boundary with its arrow reversed; what \(\delta\) crushes is divided by what it
	reaches. If you can look at that line and see a staircase, the book has done what Thurston asks of mathematics at the head of this
	chapter: it has helped you to understand, and to think a little more clearly.
</p>

<p>
	We also promised you that everything in this book was confusing to someone once. If on some evenings that someone was you, welcome to
	the company: it includes the people who discovered it all. Some of the definitions will fade, and you know where to find them. The
	way of looking stays.
</p>

<p>
	Which road you take from here is up to you. On any of them you will keep meeting the clay ring of the first page. The loop that a
	computer finds in a cloud of data is a cycle that bounds nothing. The plateaus of conductance that physicists measure in a cold, thin
	layer of semiconductor count Chern numbers: the global twist of a bundle that is untwisted in every small patch. The league that
	cannot be ranked has a cohomology class where its missing games should be. When Poincaré began counting holes in higher dimensions, in
	1895, he had none of these in view. You can now open a book about any of them and recognise the language on its first page. It is the
	language of a thumb pushed through a lump of clay, made precise. Safe travels.
</p>

<style>
	.spheres td,
	.spheres th {
		text-align: center !important;
		white-space: nowrap;
	}
	/* the k of the head row is mathematics: no capitals */
	.spheres th {
		text-transform: none;
		letter-spacing: normal;
	}
	.spheres tr.pi td {
		color: var(--gold-bright);
	}
	.companions {
		list-style: none;
		padding: 0 !important;
		margin: 1rem 0 1.5rem;
		counter-reset: none;
	}
	.companions li {
		display: grid;
		gap: 0.15rem;
		padding: 0.75rem 0;
		border-bottom: 1px solid var(--line-faint);
	}
	.companions li::before {
		display: none;
	}
	.where {
		font-size: 0.78rem;
		letter-spacing: 0.02em;
	}
	.what a {
		font-style: italic;
	}
	.who {
		color: var(--ink-dim);
		font-size: 0.92em;
	}
	.why {
		color: var(--ink-dim);
		font-size: 0.95em;
	}
	.playlist td {
		vertical-align: top;
	}
	.playlist .topic {
		display: block;
		color: var(--ink-bright);
	}
	.playlist .or {
		display: block;
		font-size: 0.85em;
		color: var(--ink-dim);
		font-style: italic;
	}
</style>