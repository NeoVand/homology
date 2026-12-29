<script lang="ts">
	import Epigraph from '$lib/components/prose/Epigraph.svelte';
	import Ahead from '$lib/components/prose/Ahead.svelte';
	import Definition from '$lib/components/prose/Definition.svelte';
	import Theorem from '$lib/components/prose/Theorem.svelte';
	import Example from '$lib/components/prose/Example.svelte';
	import Intuition from '$lib/components/prose/Intuition.svelte';
	import KeyIdea from '$lib/components/prose/KeyIdea.svelte';
	import Warning from '$lib/components/prose/Warning.svelte';
	import Remark from '$lib/components/prose/Remark.svelte';
	import Conjecture from '$lib/components/prose/Conjecture.svelte';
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
	import SimplexGallery from '$lib/figures/topology/simplicial-complexes/SimplexGallery.svelte';
	import Barycentric from '$lib/figures/topology/simplicial-complexes/Barycentric.svelte';
	import NonExamples from '$lib/figures/topology/simplicial-complexes/NonExamples.svelte';
	import ComplexBuilder from '$lib/figures/topology/simplicial-complexes/ComplexBuilder.svelte';
	import TorusGrid from '$lib/figures/topology/simplicial-complexes/TorusGrid.svelte';
	import MobiusTorus from '$lib/figures/topology/simplicial-complexes/MobiusTorus.svelte';
	import ProjectivePlane6 from '$lib/figures/topology/simplicial-complexes/ProjectivePlane6.svelte';
	import Orientation from '$lib/figures/topology/simplicial-complexes/Orientation.svelte';
	import CoherentBand from '$lib/figures/topology/simplicial-complexes/CoherentBand.svelte';
	import SimplicialMap from '$lib/figures/topology/simplicial-complexes/SimplicialMap.svelte';
	import Subdivision from '$lib/figures/topology/simplicial-complexes/Subdivision.svelte';
	import DeltaComplexes from '$lib/figures/topology/simplicial-complexes/DeltaComplexes.svelte';
	import CWBuild from '$lib/figures/topology/simplicial-complexes/CWBuild.svelte';

	const reading = [
		{
			title: 'Algebraic Topology, §2.1 (Δ-complexes) and Chapter 0 (cell complexes)',
			author: 'Allen Hatcher',
			url: 'https://pi.math.cornell.edu/~hatcher/AT/AT.pdf',
			note: 'The standard graduate text, free online. Its pictures of Δ-complexes (the two-triangle torus) and of cells being attached are the models for the last section of this chapter. Read it after this book, or alongside it once you feel at home.',
			kind: 'book' as const,
			free: true
		},
		{
			title: 'Graphs, Surfaces and Homology',
			author: 'Peter Giblin',
			url: 'https://doi.org/10.1017/CBO9780511779534',
			note: 'The gentlest real textbook on this material: simplicial complexes, surfaces and their homology, with hundreds of exercises. Undergraduate level.',
			kind: 'book' as const
		},
		{
			title: 'Basic Topology, Chapter 6 (Triangulations)',
			author: 'M. A. Armstrong',
			url: 'https://doi.org/10.1007/978-1-4757-1793-8',
			note: 'A classic undergraduate text. Its chapter on triangulations treats simplicial complexes, barycentric subdivision and simplicial approximation with full proofs, and the chapter after it puts them to work on the classification of surfaces.',
			kind: 'book' as const
		},
		{
			title: 'You Could Have Invented Homology, Part 2: Some Simple Spaces',
			author: 'Boarbarktree (video)',
			url: 'https://www.youtube.com/watch?v=JTTDmE_bBtM',
			note: 'An animated walk from segments and triangles to the standard simplices. It arrives at our barycentric coordinates by another road, through convex sets.',
			kind: 'video' as const,
			free: true
		},
		{
			title: 'You Could Have Invented Homology, Part 3: Boundaries & The Big Idea',
			author: 'Boarbarktree (video)',
			url: 'https://www.youtube.com/watch?v=j9JJJoTjIpY',
			note: 'Boundaries and interiors of simplices, why one builds with simplices rather than balls (the answer is ours), and the first question of homology: can a loop be filled in? The series stops before the formal definition, where Part III of this book takes over.',
			kind: 'video' as const,
			free: true
		},
		{
			title: 'Computational Topology: An Introduction',
			author: 'Herbert Edelsbrunner and John Harer',
			url: 'https://doi.org/10.1090/mbk/069',
			note: 'Simplicial complexes as a computer scientist uses them: data structures, subdivisions, and the algorithms of later chapters. Clear and practical.',
			kind: 'book' as const
		},
		{
			title: 'Homology Theory — A Primer',
			author: 'Jeremy Kun',
			url: 'https://www.jeremykun.com/2013/04/03/homology-theory-a-primer/',
			note: 'A blog post for programmers. It starts from simplicial complexes as lists of vertex sets, the point of view of this chapter, and goes straight on to homology.',
			kind: 'web' as const,
			free: true
		},
		{
			title: 'Enumeration and random realization of triangulated surfaces',
			author: 'Frank H. Lutz',
			url: 'https://arxiv.org/abs/math/0506316',
			note: 'The source of the coordinates of Császár’s polyhedron in our figure, and a tour of the smallest triangulations of surfaces and of how a computer finds them. Research level, but anyone can enjoy the pictures and tables.',
			kind: 'paper' as const,
			free: true
		},
		{
			title: 'The Manifold Page',
			author: 'Frank H. Lutz',
			url: 'https://www3.math.tu-berlin.de/IfM/Nachrufe/Frank_Lutz/stellar/',
			note: 'Lists of all small triangulated surfaces and 3-manifolds, each written as a plain list of vertex sets: abstract simplicial complexes in the wild.',
			kind: 'web' as const,
			free: true
		},
		{
			title: 'Császár polyhedron',
			author: 'Wikipedia',
			url: 'https://en.wikipedia.org/wiki/Cs%C3%A1sz%C3%A1r_polyhedron',
			note: 'A short article with rotating pictures of Császár’s polyhedron and its dual, the Szilassi polyhedron.',
			kind: 'web' as const,
			free: true
		}
	];
</script>

<Epigraph author="Hermann Weyl" source="“Invariants”, Duke Mathematical Journal (1939)"
	>In these days the angel of topology and the devil of abstract algebra fight for the soul of each individual mathematical
	domain.</Epigraph
>

<p class="lead">
	A sphere has infinitely many points. So do a doughnut, a coffee cup and the surface of the Earth. Yet we want to <em>count</em>
	things about such shapes: how many separate pieces there are, how many loops, how many cavities. We may even want a computer to do
	the counting for us, and then infinitely many points are far too many. The way out is to build every shape from a few of the
	simplest possible building blocks, namely points, line segments, triangles and their higher-dimensional cousins, glued together by
	two strict rules. The whole shape then becomes a finite list that you could write on a napkin, and questions about holes become
	questions about the list.
</p>

<p>
	You have seen the first step already. In <Ref to="topology/manifolds" /> the proof that classifies all closed surfaces began with one
	word, <em>triangulate</em>: cut the surface into triangles that meet edge to edge. This chapter takes that word seriously.
</p>

<Ahead>
	<p>
		These building blocks are the raw material of homology. In <Ref to="homology/chains" /> each of them becomes a symbol that you can
		add and subtract, and the <em>orientations</em> you will meet here supply the plus and minus signs. The very next chapter,
		<Ref to="topology/euler-characteristic" />, counts the building blocks of a shape and gets a number that refuses to change however
		you cut the shape up; in <Ref to="homology/homology-groups" /> that number turns out to be made of holes. And the cell complexes
		at the end of this chapter keep the big computations of <Ref to="homology/exact-sequences" /> short.
	</p>
</Ahead>

<h2 id="shapes-as-lists">From shapes to lists</h2>

<p>
	The dragon in a video game is made of triangles. So are the hero’s face and the flag on the castle. Each is stored in the computer
	as a <em>mesh</em>, which is a long list of corner points together with a list saying which three corners make up each little triangle.
	The computer does not store a smooth surface. It stores finitely many numbers, and the smooth-looking dragon is something your eye
	assembles from them.
</p>

<p>
	Topology does the same thing, and with a better conscience. For the game, the triangles are only an approximation: the dragon would
	prefer to be round. For topology nothing is lost. A shape may be stretched and bent as much as you like, so long as nothing is torn
	and nothing new is glued (a <Term t="homeomorphism">homeomorphism</Term>, in the language of <Ref to="topology/spaces" />). So a
	round shape cut into triangles is as good as a flat-sided one, and the exact sizes and angles of the triangles cannot matter. What
	survives every stretch is only <em>which blocks touch which</em>. Poincaré said it in the sentence that opens
	<Ref to="prelude/shape-of-a-question" />: a drawing may distort the proportions as much as it likes, as long as the relative positions
	of the parts are right.
</p>

<p>
	This suggests a plan. Suppose we glue simple blocks together under rules so strict that a list describes the gluing completely:
	“these three corners form a triangle, these two corners form an edge”. Then the list <em>is</em> the shape, as far as topology is
	concerned, and everything we want to know about holes must be readable from the list. In <Ref to="topology/gluing" /> you already
	built a torus by <Term t="gluing">gluing</Term> the sides of a square. This chapter makes that kind of gluing systematic and finite.
</p>

<p>
	Here is a puzzle to carry through the chapter: <em>how few building blocks does it take to build a torus?</em> By the end you will
	have three answers, \(42\), \(6\) and \(4\), depending on how strict the gluing rules are, and the strictest answer hides a small
	gem: a torus on which every corner is joined to every other. We begin with the blocks and go on to the rules for gluing them. Then
	comes a surprise that makes everything else possible: once the rules are in force, the geometry can be thrown away, and what remains
	is a list.
</p>

<h2 id="simplices">Simplices: points, edges, triangles and beyond</h2>

<p>
	Let us meet the building blocks one dimension at a time. In each dimension we want the simplest solid shape there is: the one with
	the fewest corners.
</p>

<ul>
	<li>
		In dimension 0, the simplest shape is a single <strong>point</strong>. It has one corner: itself.
	</li>
	<li>
		In dimension 1, it is a <strong>line segment</strong>, an <em>edge</em>, with two corners (its endpoints). One corner is not enough
		to make anything one-dimensional.
	</li>
	<li>
		In dimension 2, it is a filled-in <strong>triangle</strong>, with three corners. Two corners only span a segment; three corners,
		if they are not in a line, span a flat region.
	</li>
	<li>
		In dimension 3, it is a solid <strong>tetrahedron</strong>, a pyramid with a triangular base, with four corners.
	</li>
</ul>

<p>
	The pattern is: <em>a simplest shape of dimension \(n\) has \(n+1\) corners.</em> Each such shape is called a
	<dfn>simplex</dfn> (plural <dfn>simplices</dfn>; the word is Latin for “simple”). A point is a 0-simplex, an edge a 1-simplex, a
	triangle a 2-simplex, a tetrahedron a 3-simplex. The pattern does not stop at three. A 4-simplex has five corners and needs
	four-dimensional space. We cannot see it there, but we can describe it perfectly well, and we can draw its shadow.
</p>

<p>
	There is one catch. Three points in a row do not span a triangle, only a segment, and four points lying in one plane do not span a
	tetrahedron. So we insist that the corners are in <dfn>general position</dfn> (mathematicians also say <em>affinely
	independent</em>): no corner lies on the line, plane or flat space passing through the others. With that proviso, the corners
	determine the simplex completely: it is everything you can reach by “filling in” between them.
</p>

<Definition id="def-simplex">
	{#snippet head()}The \(n\)-simplex{/snippet}
	<p>
		Let \(v_0, v_1, \dots, v_n\) be \(n+1\) points in general position in some \(\R^N\). The <strong>\(n\)-simplex</strong> they
		span is the set of all points you can reach by filling in between them. Precisely, these are the points
		\[ t_0 v_0 + t_1 v_1 + \dots + t_n v_n \]
		with every \(t_i \ge 0\) and \(t_0 + t_1 + \dots + t_n = 1\). The points \(v_i\) are its <strong>vertices</strong> (the
		corners), and \(n\) is its <strong>dimension</strong>. We name the simplex by listing its vertices, \([v_0, v_1, \dots, v_n]\),
		and use Greek letters such as \(\sigma\) (“sigma”) or \(\tau\) (“tau”) for simplices in general. (Sigma is the Greek s, for “simplex”, and tau is the letter after it.)
	</p>
</Definition>

<p>
	Do not worry about the formula with the \(t_i\) yet; the next section is devoted to it. For now, beware of the off-by-one that
	trips everybody up at first: an \(n\)-simplex has \(n+1\) vertices. A triangle is two-dimensional but has three corners.
</p>

<h3 id="faces">Faces, and Pascal’s triangle</h3>

<p>
	Look at a tetrahedron. Its boundary is made of four triangles; the triangles meet along six edges; the edges meet at four corners.
	Each of these smaller parts is itself a simplex, spanned by <em>some</em> of the tetrahedron’s vertices. That is the general
	pattern.
</p>

<Definition id="def-face">
	{#snippet head()}Faces{/snippet}
	<p>
		A <strong>face</strong> of a simplex \(\sigma\) is a simplex spanned by some (at least one) of the vertices of \(\sigma\). A face
		of dimension \(k\) is called a <strong>\(k\)-face</strong>. The simplex counts as a face of itself; the others are its
		<em>proper</em> faces.
	</p>
</Definition>

<p>
	So the faces of a triangle \([v_0, v_1, v_2]\) are its three vertices \([v_0]\), \([v_1]\), \([v_2]\); its three edges \([v_0,
	v_1]\), \([v_0, v_2]\), \([v_1, v_2]\); and the triangle itself.
</p>

<p>
	How many \(k\)-faces does an \(n\)-simplex have? Try the edges of a tetrahedron with corners 0, 1, 2, 3. An edge is a choice of two
	corners: 01, 02, 03, 12, 13 or 23, which makes six. In general a \(k\)-face is determined by choosing which \(k+1\) of the \(n+1\)
	vertices it uses, and every choice works, because any vertices of a simplex are in general position. So the number of \(k\)-faces of
	an \(n\)-simplex is the number of ways to <Ref to="prelude/remainders" hash="choose">choose \(k+1\) things from \(n+1\)</Ref>:
</p>
\[ \binom{n+1}{k+1}, \]
<p>
	read “\(n+1\) choose \(k+1\)”. For the tetrahedron (\(n = 3\)) this gives \(\binom{4}{1} = 4\) vertices, \(\binom{4}{2} = 6\)
	edges, \(\binom{4}{3} = 4\) triangles and \(\binom{4}{4} = 1\) tetrahedron.
</p>

<p>
	These numbers are the entries of <em>Pascal’s triangle</em>, in which every number is the sum of the two above it. (Why a sum of two?
	Give a simplex one corner more. A face of the bigger simplex either ignores the new corner, or consists of the new corner and
	a choice of old ones.) Count the single 1 at the top as row 0. Then row \(n+1\) of Pascal’s triangle lists the faces of the \(n\)-simplex, dimension
	by dimension. Try it in the figure.
</p>

<Figure num="2.5.1" title="The simplices and their faces" hint="Drag to rotate · tap a count or a set">
	<SimplexGallery />
	{#snippet caption()}
		Choose a simplex \(\Delta^0, \dots, \Delta^4\) below, then a kind of face. The faces light up one at a time while they are
		counted, each with its set of vertices, and the count appears in Pascal’s triangle. Tap a set to see that face alone.
		(\(\Delta^4\) does not fit in space: what you see is its shadow, and the edge through the middle does not really meet the triangle
		it passes.)
	{/snippet}
</Figure>

<p>
	Adding up a whole row gives the total number of faces. Every vertex is either used or not used. That is two choices per vertex and
	\(2^{n+1}\) choices in all, but the choice “use nothing” is not a face, so an \(n\)-simplex has \(2^{n+1} - 1\) faces altogether. The
	tetrahedron has \(4 + 6 + 4 + 1 = 15 = 2^4 - 1\).
</p>

<Remark title="The empty face">
	<p>
		Each row of Pascal’s triangle begins with an extra 1, drawn faintly in the figure. It counts the one way of choosing <em>no</em>
		vertices. Some authors include the empty set as a “face of dimension \(-1\)”. That is a useful bookkeeping trick, and it will
		come back under the name of reduced homology in <Ref to="homology/homology-groups" />. In this chapter a face always has at least
		one vertex.
	</p>
</Remark>

<Question>
	<p>
		How many edges does a 5-simplex have? How many triangles? (Answer: \(\binom{6}{2} = 15\) edges and \(\binom{6}{3} = 20\)
		triangles. Row 6 of Pascal’s triangle is 1, 6, 15, 20, 15, 6, 1.)
	</p>
</Question>

<h2 id="barycentric-coordinates">Barycentric coordinates: an address for every point</h2>

<p>
	Now the formula from the definition. For an edge you know it already. If \(t_0 + t_1 = 1\), then \(t_0 v_0 + t_1 v_1\) is the <Ref to="prelude/addresses" hash="from-a-to-b">point on the way</Ref> from \(v_0\) to \(v_1\) where the fraction \(t_1\) of the way is done. A triangle has three corners, so it needs a mixture of three:
	\[ p \;=\; t_0 v_0 + t_1 v_1 + t_2 v_2 \qquad\text{with } t_0 + t_1 + t_2 = 1. \]
	The arithmetic is done coordinate by coordinate. Take the corners \((0,0)\), \((6,0)\) and \((0,6)\), with shares \(\tfrac12\), \(\tfrac13\) and \(\tfrac16\). The first coordinate is \(\tfrac12\cdot 0 + \tfrac13\cdot 6 + \tfrac16\cdot 0 = 2\), the second is \(\tfrac12\cdot 0 + \tfrac13\cdot 0 + \tfrac16\cdot 6 = 1\), and \(p = (2, 1)\).
</p>
<p>
	You can feel this formula in your fingers. Cut the triangle out of card so thin that it weighs nothing, and hang weights \(t_0\), \(t_1\) and \(t_2\) at its corners. There is one place where a pin under the card keeps it in balance, and that place is \(p\). (Physics says so, and we need it only as a picture.) A heavy weight at \(v_0\) pulls the balance point towards \(v_0\); equal weights put it in the middle.
</p>

<p>
	Every point of the triangle comes from some choice of shares, and from only one, because the corners are not in a line. To see why, put \(t_0 = 1 - t_1 - t_2\) into the formula. It becomes \(p = v_0 + t_1(v_1 - v_0) + t_2(v_2 - v_0)\), which describes a walk that starts at \(v_0\). The arrow from there to \(v_1\) and the arrow from there to \(v_2\) point in different directions,
	so there is just one way to reach \(p\) by going a fraction \(t_1\) of the first arrow and a fraction \(t_2\) of the second. And
	\(t_0\) is whatever is then missing to make \(1\).
</p>

<p>
	The three numbers \((t_0, t_1, t_2)\) are called the <dfn>barycentric coordinates</dfn> of \(p\) (from the Greek <em>barys</em>,
	heavy: they describe a centre of weight). You can also see them without any weights. Join \(p\) to the three corners, and the triangle
	is cut into three smaller ones. The small triangle <em>opposite</em> \(v_0\) takes up the fraction \(t_0\) of the whole area, and likewise for the others. (Measure heights above the side \(v_1v_2\). The corners have heights \(h\), \(0\) and \(0\), so \(p\) has height \(t_0h\), and <Ref to="prelude/distance" hash="areas">two triangles on the same base</Ref> have areas in the ratio of their heights.)
</p>

<Figure num="2.5.2" title="Barycentric coordinates" hint="Drag the point · use arrow keys">
	<Barycentric />
	{#snippet caption()}
		Drag \(p\) around. The discs at the corners show the weights \(t_0, t_1, t_2\); the three shaded parts show the same numbers as
		shares of the area, each opposite its own corner. Slide \(p\) onto an edge and the coordinate of the opposite corner becomes
		\(0\); push it outside and a coordinate turns negative.
	{/snippet}
</Figure>

<p>Barycentric coordinates tell you at a glance where a point is.</p>

<ul>
	<li>All three coordinates positive: the point is strictly <em>inside</em> the triangle.</li>
	<li>
		One coordinate zero, say \(t_2 = 0\), and the other two positive: the point lies on the edge \([v_0, v_1]\) opposite \(v_2\). The
		coordinates that are not zero name the face the point lives in.
	</li>
	<li>Two coordinates zero: the point is a corner.</li>
	<li>
		A negative coordinate (picture a balloon tied to that corner instead of a weight): the point is outside the triangle, so it does not
		belong to the simplex.
	</li>
</ul>

<p>
	The same works in any dimension: a point of an \(n\)-simplex has \(n+1\) barycentric coordinates, all at least \(0\) and adding up
	to \(1\), and the coordinates that are not zero name the smallest face containing it. The special point where all coordinates are
	equal, \(t_0 = t_1 = \dots = t_n = \tfrac{1}{n+1}\), is the <dfn>barycentre</dfn> of the simplex: the midpoint of an edge, the
	centre of a triangle. It will do most of the work in the section on subdivision.
</p>

<p>
	Barycentric coordinates also show that all \(n\)-simplices are really the same. To see it, we build a master copy. Take the \(n+1\)
	points of \(\R^{n+1}\) with a single coordinate equal to \(1\) and the rest \(0\): for \(n = 2\), these are \((1,0,0)\), \((0,1,0)\)
	and \((0,0,1)\). For \(n = 2\), picture the corner of a room, with a point marked one step along each of the three edges that meet there. The triangle between the three marks hangs slantwise across the corner. In general, the simplex these points span is the <dfn>standard \(n\)-simplex</dfn>
	\[ \Delta^n = \setb{(t_0, \dots, t_n) \in \R^{n+1}}{\text{all } t_i \ge 0,\ \textstyle\sum_i t_i = 1}, \]
	read “the set of all lists \((t_0, \dots, t_n)\) of real numbers such that every \(t_i\) is at least zero and they add up to one”.
</p>

<p>
	A point of \(\Delta^n\) <em>is</em> its own list of barycentric coordinates. And any other \(n\)-simplex \([v_0, \dots, v_n]\) is a
	copy of \(\Delta^n\): send \((t_0, \dots, t_n)\) to \(t_0 v_0 + \dots + t_n v_n\). This is why the gallery above could call its shapes
	\(\Delta^0\) to \(\Delta^4\).
</p>

<History title="A geometer’s weights" people="mobius">
	<p>
		August Ferdinand Möbius introduced barycentric coordinates in his book <em>Der barycentrische Calcul</em> (“The barycentric
		calculus”) of 1827 <Cite k="mobius1827" />. His idea was the one we just used: describe a point by the weights that, hung at the
		corners of a fixed triangle, would make it the balance point. Möbius, the son of a dancing teacher, was an astronomer by profession.
		He spent his whole career at Leipzig, where he supervised the rebuilding of the observatory. He was, it seems, a poor lecturer, and
		had to advertise his courses as free of charge before students thought them worth taking. You have met his one-sided band in
		<Ref to="topology/gluing" />. In a few pages you will meet another of his finds: he is the first person known to have written down
		the smallest triangulated torus.
	</p>
</History>

<Intuition title="Why simplices, and not balls?">
	<p>
		Up to homeomorphism a simplex is nothing new: it is a ball. Stand at the barycentre and slide every point along its ray from
		there, stretching or shrinking each ray so that the boundary lands on a round sphere; the filled triangle becomes a disk, the
		solid tetrahedron a solid ball. So why build with simplices at all?
	</p>
	<p>
		Look at the boundaries. The boundary of a ball is a sphere, which is not a ball, and nothing about it says how to cut it into parts.
		The boundary of an \(n\)-simplex comes already cut: it is made of \(n+1\) simplices of dimension \(n-1\), one opposite each vertex,
		and their boundaries are cut in the same way, all the way down to points. Take boundaries as often as you like, and you never meet
		anything but simplices. That is what will let a whole shape, boundaries and all, be written down as a list.
	</p>
</Intuition>

<Question>
	<p>
		The boundary of a tetrahedron is made of triangles. Is the hollow tetrahedron, then, just another triangle, homeomorphic to the
		filled triangle \(\Delta^2\)? (No. The hollow tetrahedron is a sphere. A filled triangle has a rim: a point in the middle of
		one of its edges has surface on one side only. A sphere has no rim anywhere. The boundary of a simplex is made of
		<em>several</em> simplices, never of a single one.)
	</p>
</Question>

<h2 id="simplicial-complexes">Gluing simplices: the two rules</h2>

<p>
	A single simplex is a rather boring shape. It can be squashed continuously down to a point (it is
	<Term t="contractible">contractible</Term>, in the language of <Ref to="topology/homotopy" />), so as far as holes are concerned there
	is nothing to see. Interesting shapes come from gluing many simplices together. But we have to glue carefully: we want the result to
	be so tidy that knowing <em>which</em> simplices we used tells us everything. Two rules achieve this.
</p>

<Definition id="def-simplicial-complex">
	{#snippet head()}Simplicial complex{/snippet}
	<p>
		A <strong>simplicial complex</strong> \(K\) is a finite collection of simplices (all in the same \(\R^N\)) such that
	</p>
	<ol>
		<li><strong>Rule 1 (faces).</strong> Every face of a simplex in \(K\) is also in \(K\).</li>
		<li>
			<strong>Rule 2 (clean meetings).</strong> Any two simplices of \(K\) either do not meet at all, or meet in a single face that
			is a face of both.
		</li>
	</ol>
</Definition>

<p>
	Rule 1 says the collection is complete: if a triangle is in it, so are its three edges and three vertices. Rule 2 says that simplices
	may only touch “corner to corner, edge to edge”. Two triangles may share a whole edge, or a single vertex, but they may not overlap,
	cross, or have the corner of one resting in the middle of an edge of the other. Here are the possibilities side by side.
</p>

<Figure num="2.5.3" title="Which gluings are allowed?">
	<NonExamples />
	{#snippet caption()}
		The two pictures with a green tick obey both rules. The others each break one. A missing face breaks rule 1. A corner resting on
		an edge, an overlap or a crossing breaks rule 2, because the two simplices meet in something that is not a face of both.
	{/snippet}
</Figure>

<Warning title="“A common face” means a face of both">
	<p>
		In the picture “A corner on an edge” the two triangles do meet in a single point, and that point is a vertex, but only of one of
		them. Rule 2 asks for more: the meeting must be a face of <em>both</em> simplices. A point in the middle of an edge is not a face
		of that edge (faces are spanned by vertices), so the picture is ruled out. To repair it, make the touching point a vertex of the
		long edge too. The edge then splits into two edges, and the triangle it belongs to splits into two triangles.
	</p>
</Warning>

<p>
	A little vocabulary, which we will use constantly. The <strong>dimension</strong> of a complex is the largest dimension of its
	simplices. A complex made of edges and vertices is 1-dimensional: it is a <Term t="graph">graph</Term>, the main character of
	<Ref to="homology/cycles-and-boundaries" />. A surface made of triangles is 2-dimensional.
</p>

<p>
	To describe a complex in one line, count its simplices. The hollow tetrahedron has 4 vertices, 6 edges and 4 triangles; we write
	\((4, 6, 4)\) and call this list its <dfn>f-vector</dfn> (f for “face”). In general, \(n_k\) stands for the number of \(k\)-simplices
	of \(K\), and the f-vector of \(K\) is the list
	\[ (n_0, n_1, n_2, \dots) \]
	of the numbers of vertices, edges, triangles, and so on.
</p>

<p>
	The union of all the simplices, the actual set of points in space, is the <dfn>underlying space</dfn> of \(K\), written \(\abs{K}\).
	It pays to keep the two apart: \(K\) is a finite collection, and \(\abs{K}\) is a shape, usually with infinitely many points.
</p>

<p>
	A sub-collection that obeys the rules by itself is a <dfn>subcomplex</dfn>. The most useful ones are the <dfn>skeletons</dfn>: the
	<em>\(k\)-skeleton</em> \(K^{(k)}\) consists of all simplices of dimension at most \(k\). The 1-skeleton of a hollow tetrahedron is a
	graph with 4 vertices and 6 edges; its 0-skeleton is just its 4 vertices.
</p>

<p>
	Now build some complexes yourself. The figure checks both rules as you go.
</p>

<Figure num="2.5.4" title="Build a simplicial complex" hint="Pick a tool · tap to add · drag to move">
	<ComplexBuilder />
	{#snippet caption()}
		Add vertices, edges and triangles, or drag vertices around. With “Fill in missing faces” switched on, rule 1 is enforced for you
		(new edges flash teal); switch it off and missing faces show up as dashed amber lines. Anything that breaks rule 2 is circled in
		rose. Try to make a crossing, then drag a vertex until it disappears.
	{/snippet}
</Figure>

<Question>
	<p>
		In the builder, start from “Corner on an edge” and repair it so that it obeys rule 2. (The quick fix is to drag the corner away.
		The fix that keeps the shape makes the corner a vertex <em>of</em> the long edge, as in the warning above. Erase that edge, which
		takes its triangle with it. Then fill the gap with two triangles that both use the corner.)
	</p>
</Question>

<h2 id="abstract-complexes">Abstract simplicial complexes: shapes as lists</h2>

<p>
	Now the two rules pay for themselves. Simplices meet only in common faces, and every simplex is determined by its vertices. So a
	simplicial complex is completely described by saying which sets of vertices span simplices. Where the vertices sit in space adds
	nothing that topology cares about. We can throw the positions away.
</p>

<Definition id="def-abstract">
	{#snippet head()}Abstract simplicial complex{/snippet}
	<p>
		An <strong>abstract simplicial complex</strong> is a finite set \(V\) of <em>vertices</em> together with a collection \(K\) of
		non-empty subsets of \(V\), the <em>simplices</em>, such that
	</p>
	<ul>
		<li>every single vertex \(\set{v}\) is in \(K\), and</li>
		<li>every non-empty subset of a simplex in \(K\) is also in \(K\).</li>
	</ul>
	<p>A simplex with \(k+1\) vertices has dimension \(k\).</p>
</Definition>

<p>
	Rule 1 has become the second bullet (“subsets of simplices are simplices”), and rule 2 has disappeared. There is nothing left that
	could overlap or cross, because there are no positions any more. For example, with vertices \(0, 1, 2\), the hollow triangle is the
	list
	\[ K = \Big\{ \set{0}, \set{1}, \set{2}, \set{0,1}, \set{0,2}, \set{1,2} \Big\}, \]
	and the filled triangle is the same list with \(\set{0,1,2}\) added.
</p>

<p>
	Writing out every last face gets tedious, and there is no need to: rule 1 supplies them. It is enough to list the
	<dfn>facets</dfn>, the simplices that are not faces of any bigger simplex. The hollow triangle has facets
	\(\set{0,1}, \set{0,2}, \set{1,2}\); the filled triangle has the single facet \(\set{0,1,2}\).
</p>

<KeyIdea>
	<p>
		A shape, for the purposes of topology, can be stored as a short list of vertex sets. A computer needs nothing more. For it, the
		hollow triangle is the list <code>[[0,1],[1,2],[0,2]]</code>, and in <Ref to="homology/computing" /> you will type such lists into
		a homology calculator.
	</p>
</KeyIdea>

<p>
	This is the moment when, in Hermann Weyl’s image at the top of the chapter <Cite k="weyl1939" loc="p. 500" />, the devil of
	algebra gets its foot in the door of topology. A list can be counted, sorted, fed to a computer and turned into matrices, and that is
	what Part III will do. The angel need not worry: we will keep checking that every count means something you can see.
</p>

<p>
	Can we also go back, from a list to a shape in space? Choose a point for each vertex, and draw the simplex spanned by the points of
	each set in the list. This is called <dfn>geometric realisation</dfn>. If we choose the points carelessly, some simplices may cross
	and break rule 2. But there is a recipe that always works.
</p>

<Theorem title="Every abstract complex can be realised">
	<p>
		Let \(K\) be an abstract simplicial complex with vertices \(v_1, \dots, v_m\). Put vertex \(v_i\) at the point \(e_i\) of
		\(\R^m\) whose \(i\)-th coordinate is \(1\) and all others \(0\), and draw the simplex spanned by each set in \(K\). The result
		is a simplicial complex (it obeys rules 1 and 2) whose simplices correspond one to one to the sets in \(K\). Any two realisations
		of the same abstract complex are homeomorphic.
	</p>
</Theorem>

<p>
	Why does this recipe never create a bad crossing? Look at a point of the simplex on \(\set{v_1, v_2, v_5}\). In barycentric
	coordinates it is \(t_1 e_1 + t_2 e_2 + t_5 e_5\), and its coordinates in \(\R^m\) are just \((t_1, t_2, 0, 0, t_5, 0, \dots)\). So
	each point of the drawing remembers, in its coordinates, which vertices it uses. Two simplices can only share points that use vertices
	common to both, and those are the points of a common face.
</p>

<p>
	And why are two realisations of the same list homeomorphic? Send each point of the first to the point of the second that lies in the
	same simplex and has the same barycentric coordinates. Neighbouring simplices agree about the face they share, so the map is
	continuous, and it can be undone in the same way.
</p>

<p>
	The price of the recipe is a lot of dimensions, one for every vertex. Far fewer are enough: a complex of dimension \(d\) can always be
	realised in \(\R^{2d+1}\) <Cite k="edelsbrunnerharer2010" loc="ch. III" />. For instance, every graph (\(d = 1\)) can be drawn in
	ordinary space without crossings. In the plane some graphs cannot, a fact you will prove yourself in an exercise of
	<Ref to="topology/euler-characteristic" />.
</p>

<p>
	Finally, relabelling the vertices does not change the shape. Two abstract complexes are <em>isomorphic</em> if there is a
	one-to-one correspondence between their vertices that matches simplices with simplices. The hollow triangle on \(0, 1, 2\) and the
	one on \(a, b, c\) are isomorphic.
</p>

<Question>
	<p>
		Is \(\Big\{ \set{0,1,2},\allowbreak \set{0,1},\allowbreak \set{1,2},\allowbreak \set{0},\allowbreak \set{1},\allowbreak \set{2} \Big\}\) an abstract simplicial complex? (No: the subset
		\(\set{0,2}\) of the simplex \(\set{0,1,2}\) is missing. Add it and you have the filled triangle.)
	</p>
</Question>

<h2 id="triangulations">Triangulations of familiar shapes</h2>

<p>
	So far we have built shapes out of simplices. Now we go the other way: given a shape we care about, find a simplicial complex for it.
</p>

<Definition id="def-triangulation">
	{#snippet head()}Triangulation{/snippet}
	<p>
		A <strong>triangulation</strong> of a space \(X\) is a simplicial complex \(K\) together with a homeomorphism \(\abs{K} \cong
		X\) between its underlying space and \(X\).
	</p>
</Definition>

<p>
	Let us triangulate the shapes that will keep us company for the rest of the book, starting small.
</p>

<p>
	<strong>The circle.</strong> The hollow triangle, with three vertices and three edges, is a circle: inflate it like a balloon, and its
	three straight sides round out without tearing. Could two vertices do? With two vertices there is only one possible
	edge (an edge is determined by its two endpoints), and one edge is a segment, not a circle. So three vertices is the minimum. The
	hollow triangle will reappear in almost every chapter as the simplest shape with a hole.
</p>

<p>
	<strong>The disk and the sphere.</strong> The filled triangle is a disk. The hollow tetrahedron, with 4 vertices, 6 edges, 4 triangles
	and no solid interior, is a sphere: imagine a light at its centre projecting each point outward onto a surrounding globe. The
	hollow octahedron (6 vertices, 12 edges, 8 triangles) is another triangulation of the same sphere. One shape can have many
	triangulations.
</p>

<h3 id="torus-grid">The torus, and why a 2 × 2 grid is not enough</h3>

<p>
	In <Ref to="topology/gluing" /> you made a <Term t="torus">torus</Term> from a square by gluing the left side to the right and the
	bottom to the top (the gluing word \(aba^{-1}b^{-1}\)). To triangulate it, cut the square into a grid of little squares and cut
	each little square along a diagonal. After gluing, points on opposite sides of the big square are the same point of the torus, so
	they get the same label.
</p>

<Figure num="2.5.5" title="The square torus, cut into triangles" hint="Tap a triangle or a vertex · switch grids">
	<TorusGrid />
	{#snippet caption()}
		The square with its sides glued as the arrows show; a label appears twice (or four times, at the corners) when the gluing
		makes those points one. In 3D: the same triangles drawn on a torus, where every label appears once. Tap a triangle to see where it
		goes. With a \(3 \times 3\) grid this is a simplicial complex. Switch to \(2 \times 2\): two <em>different</em> edges (rose and
		violet) join the same two vertices.
	{/snippet}
</Figure>

<p>
	With a \(3 \times 3\) grid we get \(9\) vertices, \(27\) edges (each little square owns its bottom edge, its left edge and its
	diagonal: \(3 \times 9\)) and \(18\) triangles (two per square). Every edge joins its own pair of vertices, and every triangle has
	its own three corners, so the list of vertex sets describes the torus faithfully. We will compute with this grid again in Part III.
</p>

<p>
	A \(2 \times 2\) grid seems simpler, but it fails, and the reason is a counting argument. After gluing it has \(4\) vertices, yet
	it needs \(12\) edges and \(8\) triangles. Four vertices only have \(\binom{4}{2} = 6\) pairs and \(\binom{4}{3} = 4\) triples.
	Twelve edges on six pairs means that some pairs of vertices are joined by two different edges. But in a simplicial complex an edge is
	determined by its endpoints, so the list cannot tell those edges apart. Likewise each triple of vertices would have to carry two
	different triangles. The \(2 \times 2\) grid is a perfectly good way to <em>glue</em> a torus, just not a simplicial complex. (At the
	end of the chapter we will meet a looser framework that allows it, the Δ-complexes.)
</p>

<h3 id="seven-vertex-torus">The smallest torus: seven vertices</h3>

<p>
	Nine vertices is not the record. The torus can be triangulated with just <strong>seven</strong> vertices, \(21\) edges and \(14\)
	triangles. The easiest way to see it is to begin with a tiling. Cover the whole plane with equilateral triangles, and number their
	corners from 0 to 6: with every step to the right the number grows by 1, with every step up and to the right it grows by 3, and after
	6 we begin again at 0. In a formula, the corner reached by \(a\) steps of the first kind and \(b\) of the second gets the label
	\((a + 3b) \bmod 7\). This is arithmetic on a 7-hour clock, as in <Ref to="foundations/equivalence" />.
</p>

<p>
	The labels repeat in a regular pattern. Slide the plane so that one 0 lands on another 0. A slide adds the same number to every label, and here that number is 0, so every label lands on an equal one. We may therefore declare points to be the same whenever such a slide carries one to the other. All these slides can be made from two of them. The parallelogram that the two span has a 0 at each of its four corners, and its opposite sides are glued straight across. This is the square torus of <Ref to="topology/gluing" />, only slanted. And in the plane there are two triangles for every corner, the one to its right standing on its base and the one standing on its tip there. So seven labels own \(14\) triangles. Now stand on any corner. Its six neighbours carry the six other
	labels, so on the torus every vertex is joined to every other.
</p>

<Figure num="2.5.6" title="Seven vertices, every pair joined" hint="Tap a vertex · drag to rotate">
	<MobiusTorus />
	{#snippet caption()}
		The labelled tiling; the 14 shaded triangles form one complete copy of the torus. Tap a vertex: each of its
		copies is joined to the six others. In 3D: the same seven vertices on a torus in space, or Császár’s polyhedron, built from
		14 flat triangles that never cross. (Its coordinates are those listed by Frank Lutz <Cite k="lutz2008" />, pressed a little flatter
		to fit the screen; pressing cannot create a crossing.) The counter shows that all 21 pairs are edges.
	{/snippet}
</Figure>

<p>
	As a list, the seven-vertex torus consists of the triangles
	\[ \set{i,\, i+1,\, i+3} \quad\text{and}\quad \set{i,\, i+2,\, i+3} \qquad\text{for } i = 0, 1, \dots, 6, \]
	where the numbers are again read modulo 7. For \(i = 0\) these are \(\set{0,1,3}\) and \(\set{0,2,3}\); for \(i = 5\) they are
	\(\set{5,6,1}\) and \(\set{5,0,1}\). The count confirms what we saw: seven vertices can be paired up in \(\binom{7}{2} = 21\) ways,
	and there are \(21\) edges, so no pair is left out. The list was found in the notes of August Möbius, published after his death
	<Cite k="lutz2008" />. And seven is the minimum. Counting will prove that too, but we save it for the next chapter.
</p>

<p>
	Can the seven-vertex torus be built in space from <em>flat</em> triangles and straight edges, without crossing itself? Yes: in 1949
	the Hungarian mathematician Ákos Császár found places for its seven vertices that do it <Cite k="csaszar1949" />. The result is
	called <dfn>Császár’s polyhedron</dfn>. It is a polyhedron with a hole through it and no diagonals at all, since every pair of corners
	is already joined by an edge.
</p>

<p>
	It has a twin, in which corners and faces have changed places. Lajos Szilassi found it in 1977: a polyhedron, again with a hole
	through it, whose seven faces are hexagons, each touching all six others. Now paint its faces so that neighbours always differ. You
	need seven colours. So a map drawn on a torus can need seven colours, while on a sphere four always suffice.
</p>

<h3 id="projective-plane">The projective plane in six vertices</h3>

<p>
	The <Term t="real-projective-plane">real projective plane</Term> \(\RP^2\) of <Ref to="topology/gluing" /> is a disk whose opposite
	boundary points are glued. It has a famous small triangulation too: \(6\) vertices, \(15\) edges and \(10\) triangles. Again
	\(\binom{6}{2} = 15\), so every pair of vertices is an edge.
</p>

<p>
	One way to build it is to take a regular icosahedron, with its 12 corners, 30 edges and 20 triangles, and glue each point to the
	diametrically opposite point. That halves everything, and so the result is also called the <em>hemi-icosahedron</em>. The figure shows
	it as a disk too: one vertex in the middle, and the other five each appearing twice on the boundary circle, at opposite points,
	because opposite points are glued.
</p>

<Figure num="2.5.7" title="ℝP² with six vertices" hint="Tap a vertex or a triangle · drag to rotate">
	<ProjectivePlane6 />
	{#snippet caption()}
		The 6-vertex projective plane, twice. The disk: boundary arcs of the same colour are glued along their arrows. The icosahedron:
		opposite points are glued, so opposite corners carry the same number; its shaded half is the disk. Tap a vertex or a triangle to
		light up all its copies.
	{/snippet}
</Figure>

<p>
	For the <Term t="klein-bottle">Klein bottle</Term>, seven vertices are not enough. A seven-vertex triangulation of it would also
	have to join every pair of vertices (the next chapter’s counting shows why), and Philip Franklin proved in 1934 that seven
	points cannot all be joined to each other on a Klein bottle without crossings <Cite k="franklin1934" />. Eight vertices is the
	minimum <Cite k="lutz2008" />, and the \(3 \times 3\) grid with one pair of sides glued with a twist gives a simple nine-vertex
	triangulation.
</p>

<p>
	Can everything be triangulated? Every surface can: this is Tibor Radó’s theorem of 1925 <Cite k="rado1925" />, on which the
	classification in <Ref to="topology/manifolds" /> rests. So can every shape we compute with in this book. Whether every manifold can
	was one of the long-standing questions of topology.
</p>

<Conjecture k="triangulation">
	<p>
		The answer took nearly a century and, in the end, a new kind of homology. Oddly enough, whether manifolds of high dimension can be
		cut into simplices was decided by a question about manifolds of dimension three.
	</p>
</Conjecture>

<p>
	So some manifolds cannot be cut into simplices at all. This is one reason why Part III will not stop at triangulated shapes, but define homology also for spaces that nobody has cut up.
</p>

<h2 id="orientation">Orientation: giving simplices a direction</h2>

<p>
	In <Ref to="homology/chains" /> we will add and subtract simplices like numbers. In other words, we will make <em>formal sums</em> of
	them, the inventories of <Ref to="foundations/abelian-groups" />. To subtract, you need a sense of direction: walking along an edge
	from \(v_0\) to \(v_1\) should be the opposite of walking from \(v_1\) to \(v_0\). An <em>orientation</em> is that sense of direction.
</p>

<p>
	For an edge it is just an arrow. Writing \([v_0, v_1]\) means the edge traversed from \(v_0\) to \(v_1\); writing \([v_1, v_0]\)
	means the same edge traversed backwards, and we will write \([v_1, v_0] = -[v_0, v_1]\).
</p>

<p>
	For a triangle, an orientation is a direction of travel around it. The order \([v_0, v_1, v_2]\) means “go from \(v_0\) to \(v_1\)
	to \(v_2\) and back to \(v_0\)”. If you start the same tour at a different corner, as \([v_1, v_2, v_0]\) or \([v_2, v_0, v_1]\), you
	still go round in the same direction, so these three orders give the same orientation. The other three orders, such as
	\([v_1, v_0, v_2]\), go round the other way. In a picture, one orientation is anticlockwise and the other clockwise.
</p>

<p>
	So this is the turning arrow of <Ref to="topology/manifolds" />, written with letters. There, an ordered pair of arrows \(u\) and
	\(v\) told us which way to turn, from \(u\) towards \(v\), and the sign of a determinant told us whether that was anticlockwise. Here
	the pair hides in the order of the corners: take \(u\) from \(v_0\) to \(v_1\), and \(v\) from \(v_0\) to \(v_2\). Swap any two corners
	in the list, and the determinant changes its sign.
</p>

<p>
	You can tell the two kinds of order apart without drawing anything. Starting from \([v_0, v_1, v_2]\), count how many
	swaps of two neighbouring entries it takes to reach the order you have. Rotating, \([v_0, v_1, v_2] \to [v_1, v_0, v_2] \to [v_1,
	v_2, v_0]\), takes two swaps; reversing a pair takes one. An even number of swaps keeps the orientation, an odd number reverses it.
	Different routes to the same order may use different numbers of swaps, but the parity (even or odd) always comes out the same. The
	hint to the exercise “Same orientation or opposite?” below explains why.
</p>

<p>
	The two entries need not even be neighbours. To exchange the first and the last of \([v_0, v_1, v_2]\), for instance, takes three swaps
	of neighbours, and exchanging any two entries of a longer list always takes an odd number of them. (If the two are \(k\) places apart, \(k\) swaps carry the first one across, and \(k - 1\) more bring the other one back: \(2k - 1\) in all.) So every single swap, near or far,
	reverses the orientation. That gives us a definition that works in every dimension.
</p>

<Definition id="def-orientation">
	{#snippet head()}Orientation of a simplex{/snippet}
	<p>
		Two orderings of the vertices of a simplex are <strong>equivalent</strong> if one can be turned into the other by an even number of
		swaps. An <strong>orientation</strong> of the simplex is a choice of one of the equivalence classes. Every simplex of dimension
		\(\ge 1\) has exactly two orientations; a vertex has only one. An <strong>oriented simplex</strong> is written \([v_0, \dots,
		v_n]\), and the same simplex with the other orientation is written \(-[v_0, \dots, v_n]\).
	</p>
</Definition>

<p>
	Here is the first of our four ideas again: a set, this time of orderings, is sorted into classes. An orientation is an element of a
	quotient, and this quotient has only two elements.
</p>

<Figure num="2.5.8" title="Orientations" hint="Press the buttons">
	<Orientation />
	{#snippet caption()}
		Rearrange the vertices of the edge and the triangle. The arrows show the direction each order describes. The six orders of the
		triangle fall into two groups of three: an even number of swaps (gold) keeps it anticlockwise, an odd number (violet) turns it
		clockwise. A single swap always crosses to the other group; a rotation is two swaps and stays.
	{/snippet}
</Figure>

<p>
	For a tetrahedron \([v_0, v_1, v_2, v_3]\), the two orientations are the two “handednesses” of a screw. Curl the fingers of your
	right hand around the face \([v_1, v_2, v_3]\) in the direction \(v_1 \to v_2 \to v_3\). Your thumb then points either towards
	\(v_0\) or away from it, and swapping any two vertices switches which. You will not need to picture higher orientations; the
	swap-counting rule handles every dimension at once.
</p>

<Notation title="The book’s convention">
	<p>
		We label vertices by whole numbers and, unless we say otherwise, write every simplex with its labels in increasing order:
		\([0,1]\), \([0,2,5]\), \([1,3,4,6]\). In particular every edge points from its lower label to its higher label. The book’s figures
		and calculators do the same.
	</p>
</Notation>

<p>
	An oriented simplex hands a direction down to its edges. Travelling around \([v_0, v_1, v_2]\) runs along \(v_0 \to v_1\), then
	\(v_1 \to v_2\), then \(v_2 \to v_0\). Two of these agree with the default directions \([v_0, v_1]\) and \([v_1, v_2]\), but the
	third goes against \([v_0, v_2]\). Keep track of this kind of agreement and disagreement, and you get the formula
	\[ \partial [v_0, v_1, v_2] \;=\; [v_1, v_2] - [v_0, v_2] + [v_0, v_1] \]
	for the boundary of a triangle. The minus sign marks the edge travelled backwards. We will meet the formula properly in
	<Ref to="homology/chains" />.
</p>

<p>
	Finally, back to the question of <Ref to="topology/manifolds" />: is a surface <Term t="orientable">orientable</Term>? Orient every
	triangle of a triangulated surface. The orientations are <dfn>coherent</dfn> if, wherever two triangles share an edge, they run along
	it in opposite directions. Why opposite? Draw two triangles side by side on paper and orient both anticlockwise: along their shared
	edge one goes up and the other comes down. Coherence asks for the same thing all over a surface that need not lie flat.
</p>

<Figure num="2.5.9" title="Coherent orientation" hint="Tap a triangle to turn it round">
	<CoherentBand />
	{#snippet caption()}
		Six triangles in a row, the last glued to the first along the teal edges. A shared edge is green where its two triangles run along
		it in opposite directions, and rose where they clash. Remove all the clashes from the straight band. Then try the Möbius band.
	{/snippet}
</Figure>

<p>
	On the twisted band you cannot win, and counting shows why. Let all six triangles run anticlockwise on the flat strip: one clash is
	left, at the twisted edge. One is an odd number. Now turn a triangle round. It has two shared edges, one towards each neighbour, and
	turning it makes a clash on an edge that had none and removes it from an edge that had one. So the number of clashes changes by
	\(2\), by \(0\) or by \(-2\). It starts odd, it stays odd, and so it is never \(0\).
</p>

<p>
	The same is true in general: a surface can be coherently oriented if and only if it is orientable. The torus triangulations above can
	be. The projective plane contains a Möbius band, so it cannot: however you orient the ten triangles of \(\RP^2\), somewhere two
	neighbours will run along their shared edge in the same direction.
</p>

<h2 id="maps-and-subdivision">Simplicial maps and subdivision</h2>

<p>
	So far each complex has stood alone. But topology is as much about maps as about spaces: a circle winding twice around another, a
	disk squashed flat onto a segment. Since a simplicial complex is “vertices plus which sets span simplices”, the natural maps
	between complexes send vertices to vertices and respect those sets.
</p>

<Definition id="def-simplicial-map">
	{#snippet head()}Simplicial map{/snippet}
	<p>
		A <strong>simplicial map</strong> \(f\colon K \to L\) is a function from the vertices of \(K\) to the vertices of \(L\) such
		that, whenever \(v_0, \dots, v_k\) span a simplex of \(K\), their images \(f(v_0), \dots, f(v_k)\) span a simplex of \(L\).
		(The images may repeat, so a simplex may be squashed to a smaller one.)
	</p>
</Definition>

<p>
	Such a map only says where the vertices go. But that already decides where every other point goes. Send the point one third of the way
	along an edge to the point one third of the way along the image edge, and do the same in triangles and tetrahedra. In barycentric
	coordinates:
	\[ f\big(t_0 v_0 + \dots + t_k v_k\big) \;=\; t_0\, f(v_0) + \dots + t_k\, f(v_k). \]
	Each simplex is carried straight onto its image, stretched or squashed as needed. Two simplices that share a face agree about it,
	because only the vertices of the face count there, and nearby points go to nearby points. So finitely many choices have given us a
	continuous map \(\abs{K} \to \abs{L}\).
</p>

<Figure num="2.5.10" title="Simplicial maps" hint="Pick an example · play or scrub the map">
	<SimplicialMap />
	{#snippet caption()}
		Carry each vertex to its image and the edges follow. A hexagon wraps twice around a triangle (its second lap is dashed); a
		triangle collapses onto an edge.
	{/snippet}
</Figure>

<p>
	Keep the “wrap twice” map in mind. It winds a circle twice around another, although it is given by a table with six entries. In
	<Ref to="homology/invariance" /> such maps will get a <em>degree</em> (here, 2), and simplicial maps will stand in for continuous ones.
</p>

<h3 id="barycentric-subdivision">Barycentric subdivision</h3>

<p>
	Often we want a finer triangulation of the same shape, with more and smaller simplices. The standard way to get one uses barycentres.
	Put a new vertex at the barycentre of every simplex of \(K\): the old vertices stay, every edge gets its midpoint, every triangle
	its centre, and so on. Then join them up.
</p>

<p>
	How do we join them? Start with one triangle. It now has three old corners, three midpoints and one centre. Draw the lines from the
	centre to the other six points, and you see six small triangles, each with one corner of every kind: a vertex \(v\), the midpoint of
	an edge \(e\) that contains \(v\), and the centre of the triangle \(t\). We write this chain as \(v \subset e \subset t\) and call it a
	<em>flag</em>. The general rule is the same: a set of new vertices spans a new simplex if the old simplices they came from form a
	chain, each a face of the next.
</p>

<Figure num="2.5.11" title="Barycentric subdivision" hint="Step forward · tap a small triangle">
	<Subdivision />
	{#snippet caption()}
		A triangle with an edge attached, subdivided once and twice. Each triangle becomes six and each edge two. Tap a small triangle to
		see the flag it was built from: vertex, edge, triangle. The quantity \(V - E + F\) never changes.
	{/snippet}
</Figure>

<p>
	The result is the <dfn>barycentric subdivision</dfn> \(\operatorname{sd} K\) (“sd” for <em>subdivision</em>). It is a new simplicial
	complex with the same underlying space, so it triangulates the same shape. To count its simplices, count flags. In a triangle a flag is
	a choice of a vertex (3 ways), then of an edge containing it (2 ways), so a triangle splits into \(3 \times 2 = 6\) small triangles; a
	tetrahedron splits into \(4 \times 3 \times 2 = 24\) small tetrahedra, and an \(n\)-simplex into \((n+1)!\) small \(n\)-simplices (the <Ref to="prelude/remainders" hash="factorial">factorial</Ref>: \(4! = 4\cdot3\cdot2\cdot1 = 24\)). The
	subdivided triangle has \(7\) vertices, \(12\) edges and \(6\) triangles.
</p>

<p>Subdivision earns its keep in three ways.</p>

<ul>
	<li>
		It makes the simplices as small as we like. When a triangle is subdivided, no side of a new triangle is longer than \(\tfrac23\) of
		the longest side of the old one (for an \(n\)-simplex the factor is \(\tfrac{n}{n+1}\)), so after enough steps every simplex is tiny.
	</li>
	<li>
		It repairs looser gluings: subdividing a Δ-complex (next section) twice always produces an honest simplicial complex
		<Cite k="hatcher2002" loc="§2.1, Exercise 23" />.
	</li>
	<li>
		It lets simplicial maps imitate any continuous map. The <em>simplicial approximation theorem</em> says that any continuous map
		between triangulated spaces can be deformed into a simplicial map, provided the domain is subdivided finely enough
		<Cite k="hatcher2002" loc="Theorem 2C.1" />.
	</li>
</ul>

<p>
	Did you watch the counter in the figure? The f-vector changes from \((4, 4, 1)\) to \((9, 14, 6)\) to \((29, 64, 36)\), yet
	\(V - E + F\) stays at \(1\). Hold that thought for one chapter.
</p>

<h2 id="delta-and-cw">Looser gluings: Δ-complexes and CW complexes</h2>

<p>
	Simplicial complexes are concrete, but they are expensive. The smallest simplicial torus needs \(7\) vertices, \(21\) edges and
	\(14\) triangles, \(42\) simplices in all, although <Ref to="topology/gluing" /> managed with a single square. Relax the
	rules a little and the numbers collapse. Topologists use two such relaxations all the time.
</p>

<h3 id="delta-complexes">Δ-complexes</h3>

<p>
	A <dfn>Δ-complex</dfn> (“delta complex”) is built from simplices too, but they may be glued more freely: faces of the same simplex may
	be glued to each other, and several simplices may share the same vertices.
</p>

<p>
	One rule remains. Number the corners of every simplex, and draw an arrow on every edge from its earlier corner to its later one.
	Glued edges must have matching arrows (and in the same way, glued triangles must match corner by corner, in order). So the gluing is
	still recorded by a finite list of which face goes where. The \(2 \times 2\) grid torus, illegal before, is a perfectly good
	Δ-complex. So is something much smaller.
</p>

<Figure num="2.5.12" title="Three Δ-complexes" hint="Drag to turn">
	<DeltaComplexes />
	{#snippet caption()}
		Not simplicial complexes, but legitimate Δ-complexes: the parts, and what they glue up to. A circle from one edge whose two ends
		are the same vertex. A sphere from two triangles glued along their whole boundaries, so they have the same three corners. A torus
		from two triangles \(U\) and \(L\): the square cut by one diagonal \(c\), with all four corners glued into one vertex.
	{/snippet}
</Figure>

<p>
	Check the rule on the torus: each of the two triangles has one edge \(a\), one edge \(b\) and one edge \(c\), and the arrows on them
	match. Altogether it has \(1\) vertex, \(3\) edges and \(2\) triangles. Hatcher’s standard textbook computes the homology of the
	torus with these six simplices <Cite k="hatcher2002" loc="§2.1, Example 2.3" />, and everything in Part III works for Δ-complexes as
	well as for simplicial complexes.
</p>

<h3 id="cw-complexes">CW complexes</h3>

<p>
	The second relaxation goes further: drop the triangles altogether and build with <em>cells</em>. An \(n\)-cell is an
	\(n\)-dimensional disk together with its rim: a 0-cell is a point (with no rim at all), a 1-cell an arc with its two ends, a 2-cell a disk with its boundary
	circle, a 3-cell a solid ball with its boundary sphere. The rim is where the glue goes. The inside of the cell stays as it is, and it
	is what the cell adds to the space. (Some books give the name “cell” to this inside alone. Nothing below depends on the choice.)
</p>

<p>We build a space in stages, one dimension at a time.</p>

<ol>
	<li>Start with some points: the 0-cells.</li>
	<li>Attach 1-cells: take arcs, and glue the two ends of each arc to points already there.</li>
	<li>
		Attach 2-cells: take disks, and glue the boundary circle of each disk to the part already built, by a continuous map \(f\) called its <dfn>attaching map</dfn>. That means: each point \(x\) of the rim is declared to be the same point as \(f(x)\), a quotient as in <Ref to="topology/gluing" />. Several points of the rim may go to the same place. That is how a rim can run round a loop twice, or shrink to a point.
	</li>
	<li>And so on in higher dimensions, gluing the boundary sphere of each \(n\)-cell to what has been built so far.</li>
</ol>

<p>
	The result is a <dfn>CW complex</dfn>. (The letters stand for two technical conditions, “closure-finite” and “weak topology”,
	from J. H. C. Whitehead’s original definition of 1949 <Cite k="whitehead1949" />; Hatcher explains them in an appendix
	<Cite k="hatcher2002" loc="Appendix, p. 520" />. For the finite complexes in this book both hold automatically.) What
	you have built once all cells of dimension up to \(k\) are in place is the <em>\(k\)-skeleton</em>, just as for simplicial complexes.
</p>

<p>Let us see how few cells our favourite shapes need.</p>

<ul>
	<li>
		<strong>Circle:</strong> one point and one arc, with both ends of the arc glued to the point.
	</li>
	<li>
		<strong>Sphere:</strong> one point and one disk, with the <em>whole</em> boundary circle of the disk glued to the point, like
		pulling the drawstring of a bag tight. We skip the 1-cells altogether; that is allowed.
	</li>
	<li>
		<strong>Torus:</strong> one point \(v\); two loops \(a\) and \(b\) attached at \(v\); and one disk. Think of the rim of the disk as an
		elastic band and lay it along the loops: around \(a\), then around \(b\), then around \(a\) backwards, then around \(b\) backwards.
		This is the gluing word \(aba^{-1}b^{-1}\) of the square, read as an instruction for the rim. That makes \(1 + 2 + 1 = 4\) cells
		instead of \(42\) simplices.
	</li>
	<li>
		<strong>Projective plane:</strong> one point, one loop \(a\), and one disk attached along \(aa\) (its rim goes round the loop
		twice). <strong>Klein bottle:</strong> one point, two loops, and a disk attached along \(abab^{-1}\).
	</li>
</ul>

<Figure num="2.5.13" title="Building a torus and a sphere from cells" hint="Step through · drag to rotate">
	<CWBuild />
	{#snippet caption()}
		Step through the construction. A single point; a gold loop \(a\) and a teal loop \(b\), both attached at it; then a disk whose rim
		is marked \(a\), \(b\), \(a^{-1}\), \(b^{-1}\). It bends until its rim lies on the two loops: follow the glowing point round it.
		Switch to the sphere to see a disk closing up like a drawstring bag.
	{/snippet}
</Figure>

<Intuition title="Why cells are efficient">
	<p>
		A simplicial complex must spell out every little triangle. A CW complex records only what matters to topology: here a point,
		two independent loops and one sheet of surface. And nothing is lost by switching, because every simplicial complex and every
		Δ-complex is also a CW complex: each simplex is a cell, glued on by its boundary. When you compute homology by hand, cells are
		usually the quickest way, as you will see in <Ref to="homology/exact-sequences" />.
	</p>
</Intuition>

<Warning title="Cells are not glued along faces">
	<p>
		The rim of a cell can be glued on in a very crumpled way. The sphere’s single disk has its entire boundary circle crushed to one
		point, and the projective plane’s disk wraps its rim twice around one loop. This freedom is what makes CW complexes small. It is
		also why they cannot be stored as a plain list of vertex sets. For computations we will need to record, for each cell, how its
		attaching map runs over the cells below it.
	</p>
</Warning>

<p>
	Now we can answer the puzzle from the beginning of the chapter. How few building blocks does it take to build a torus? By the strict
	rules of a simplicial complex, \(42\): seven vertices, 21 edges and 14 triangles. If the corners of one triangle may be glued to each other, as in a Δ-complex, \(6\): one
	vertex, three edges and two triangles. With cells, \(4\): one point, two loops and one disk. (That none of these records can be broken
	takes tools from the chapters ahead.)
</p>

<p>
	And here is something to wonder about. Count the building blocks of each torus we have built, but with alternating signs: plus the
	vertices, minus the edges, plus the triangles or disks.
	\[ 9 - 27 + 18 \;=\; 7 - 21 + 14 \;=\; 1 - 3 + 2 \;=\; 1 - 2 + 1 \;=\; 0. \]
	That is the \(3 \times 3\) grid, Möbius’s seven vertices, the two triangles and the four cells. Even the \(2 \times 2\) grid, which
	broke the rules, gives \(4 - 12 + 8 = 0\). They are very different ways of cutting up a torus, and the answer is the same every time.
	For the sphere it is \(4 - 6 + 4 = 6 - 12 + 8 = 1 - 0 + 1 = 2\): the tetrahedron, the octahedron and the drawstring bag. Coincidence?
	That is the question of the next chapter, <Ref to="topology/euler-characteristic" />.
</p>

<h2 id="exercises">Exercises</h2>

<Exercise title="Faces of the 4-simplex" level={1}>
	<p>
		How many vertices, edges, triangles, tetrahedra and 4-simplices does the 4-simplex \(\Delta^4\) have? Check that the total is
		\(2^5 - 1\).
	</p>
	{#snippet hint()}
		<p>Use row 5 of Pascal’s triangle, or count how to choose \(k+1\) of the 5 vertices.</p>
	{/snippet}
	{#snippet solution()}
		<p>
			\(\binom{5}{1} = 5\) vertices, \(\binom{5}{2} = 10\) edges, \(\binom{5}{3} = 10\) triangles, \(\binom{5}{4} = 5\) tetrahedra and
			\(\binom{5}{5} = 1\) four-simplex. The total is \(5 + 10 + 10 + 5 + 1 = 31 = 2^5 - 1\): each of the 5 vertices is in or out,
			which makes \(2^5\) choices, and the empty choice does not count.
		</p>
	{/snippet}
</Exercise>

<Exercise title="Lists or not?" level={1}>
	<p>Which of these are abstract simplicial complexes? Describe the shape of those that are.</p>
	<ol>
		<li>\(\set{0},\allowbreak \set{1},\allowbreak \set{2},\allowbreak \set{0,1},\allowbreak \set{1,2}\)</li>
		<li>\(\set{0},\allowbreak \set{1},\allowbreak \set{0,1},\allowbreak \set{0,2},\allowbreak \set{1,2},\allowbreak \set{0,1,2}\)</li>
		<li>\(\set{0},\allowbreak \set{1},\allowbreak \set{2},\allowbreak \set{3},\allowbreak \set{0,1},\allowbreak \set{0,2},\allowbreak \set{1,2},\allowbreak \set{0,1,2}\)</li>
	</ol>
	{#snippet solution()}
		<ol>
			<li>Yes: a path of two edges, \(0 - 1 - 2\). (Shape: an interval.)</li>
			<li>No: \(\set{2}\) is a subset of \(\set{0,2}\) (and of \(\set{0,1,2}\)) but is missing.</li>
			<li>Yes: a filled triangle on \(0,1,2\), plus a separate point \(3\). (Shape: a disk and a point, two separate pieces.)</li>
		</ol>
	{/snippet}
</Exercise>

<Exercise title="Reading barycentric coordinates" level={1}>
	<p>
		In the triangle \([v_0, v_1, v_2]\), where are the points with barycentric coordinates \((\tfrac12, \tfrac12, 0)\), \((0, 0, 1)\),
		\((\tfrac13, \tfrac13, \tfrac13)\) and \((\tfrac12, \tfrac14, \tfrac14)\)? Is \((\tfrac12, \tfrac34, -\tfrac14)\) in the
		triangle?
	</p>
	{#snippet solution()}
		<p>
			\((\tfrac12, \tfrac12, 0)\) is the midpoint of the edge \([v_0, v_1]\). \((0,0,1)\) is the vertex \(v_2\). \((\tfrac13, \tfrac13,
			\tfrac13)\) is the barycentre, the centre of the triangle. \((\tfrac12, \tfrac14, \tfrac14)\) is inside the triangle (all
			positive), halfway between \(v_0\) and the midpoint of \([v_1, v_2]\). The
			last point has a negative coordinate, so it lies outside the triangle (beyond the edge \([v_0, v_1]\)), although its coordinates
			still add up to 1.
		</p>
	{/snippet}
</Exercise>

<Exercise title="Grids on the torus" level={2}>
	<p>
		(a) In the \(2 \times 2\) grid on the square torus, find two different edges with the same two endpoints. (b) What goes wrong with a
		\(1 \times 1\) grid (the square cut by one diagonal)? (c) Show that an \(n \times n\) grid has \(n^2\) vertices, \(3n^2\) edges
		and \(2n^2\) triangles after gluing.
	</p>
	{#snippet hint()}
		<p>Use the labels of the figure: the vertex in column \(i\), row \(j\) is \(i + nj\), reading \(i\) and \(j\) modulo \(n\).</p>
	{/snippet}
	{#snippet solution()}
		<p>
			(a) With labels \(0, 1\) on the bottom row (and \(2, 3\) above), the bottom edge of the left square runs from \(0\) to \(1\),
			and the bottom edge of the right square runs from \(1\) to the corner, which is glued to \(0\). Two different edges, both joining
			\(0\) and \(1\). (b) With a \(1 \times 1\) grid all four corners are the same vertex, so every edge, be it side \(a\), side \(b\) or the
			diagonal, starts and ends at that one vertex. No simplex can do that. The two triangles also have the “same” three corners. (What
			we have here is the two-triangle torus, a Δ-complex.) (c) Each of the \(n^2\) small squares contributes its bottom-left corner, three edges
			(bottom, left, diagonal) and two triangles, and after gluing every vertex, edge and triangle is counted exactly once.
		</p>
	{/snippet}
</Exercise>

<Exercise title="Same orientation or opposite?" level={2}>
	<p>
		Which of these orders give the same orientation as \([0,1,2]\): \([2,0,1]\), \([1,0,2]\), \([2,1,0]\)? Which give the same
		orientation as the tetrahedron \([0,1,2,3]\): \([1,0,3,2]\), \([1,2,3,0]\), \([3,2,1,0]\)?
	</p>
	{#snippet hint()}
		<p>
			Count the pairs that are “out of order” (a larger label before a smaller one). Each swap of neighbours changes that count by one,
			so its parity is the parity of the number of swaps.
		</p>
	{/snippet}
	{#snippet solution()}
		<p>
			For the triangle: \([2,0,1]\) has 2 out-of-order pairs (2 before 0, 2 before 1): same orientation. \([1,0,2]\) has 1: opposite.
			\([2,1,0]\) has 3: opposite. For the tetrahedron: \([1,0,3,2]\) has 2: same. \([1,2,3,0]\) has 3 (each of 1, 2, 3 before 0):
			opposite. \([3,2,1,0]\) has all 6 pairs out of order: same. (A “rotation” of four labels such as \([1,2,3,0]\) is three swaps. So it
			reverses the orientation, while a rotation of a triangle does not.)
		</p>
	{/snippet}
</Exercise>

<Exercise title="Subdividing a tetrahedron" level={2}>
	<p>
		Find the f-vector \((n_0, n_1, n_2, n_3)\) of the barycentric subdivision of a solid tetrahedron, and compute \(n_0 - n_1 + n_2 -
		n_3\).
	</p>
	{#snippet hint()}
		<p>
			There is one new vertex for each of the 15 faces of the tetrahedron. A new edge is a pair “face inside a bigger face”; a new tetrahedron is a full
			flag \(v \subset e \subset t \subset T\).
		</p>
	{/snippet}
	{#snippet solution()}
		<p>
			Vertices: one per face, \(4 + 6 + 4 + 1 = 15\). Edges: one per pair \(\sigma \subsetneq \tau\) of faces; a face with \(m\)
			vertices has \(2^m - 2\) proper faces, so the count is \(6 \cdot 2 + 4 \cdot 6 + 1 \cdot 14 = 50\). Tetrahedra: one per full flag
			\(v \subset e \subset t \subset T\), so \(4 \times 3 \times 2 = 24\). Triangles: one per flag with one step missing. Missing
			\(T\): \(v \subset e \subset t\), \(4 \cdot 3 \cdot 2 = 24\). Missing \(t\): \(v \subset e \subset T\), \(4 \cdot 3 = 12\).
			Missing \(e\): \(v \subset t \subset T\), \(4 \cdot 3 = 12\). Missing \(v\): \(e \subset t \subset T\), \(6 \cdot 2 = 12\).
			That is \(60\) in all. So the f-vector is \((15, 50, 60, 24)\), and \(15 - 50 + 60 - 24 = 1\), the same as for the tetrahedron
			itself: \(4 - 6 + 4 - 1 = 1\).
		</p>
	{/snippet}
</Exercise>

<Exercise title="Cell counts" level={3}>
	<p>
		Describe CW structures, with as few cells as you can, for (a) the Klein bottle, (b) the projective plane, and (c) the sphere using
		two points, two arcs and two disks. In each case compute \(c_0 - c_1 + c_2\), where \(c_k\) is the number of \(k\)-cells.
	</p>
	{#snippet solution()}
		<p>
			(a) One point, two loops \(a, b\), one disk attached along \(abab^{-1}\): \(1 - 2 + 1 = 0\). (b) One point, one loop \(a\), one
			disk attached along \(aa\): \(1 - 1 + 1 = 1\). (c) Two points on the equator, the two arcs of the equator between them, and the
			northern and southern hemispheres as two disks, each attached along the whole equator: \(2 - 2 + 2 = 2\). Compare with the
			single-point-and-disk structure, \(1 - 0 + 1 = 2\).
		</p>
	{/snippet}
</Exercise>

<Exercise title="How few vertices?" level={3}>
	<p>
		Show that a simplicial complex homeomorphic to a circle needs at least 3 vertices, and one homeomorphic to a sphere needs at least
		4.
	</p>
	{#snippet hint()}
		<p>
			With 3 vertices, how many different triangles can there be? Can a single triangle, possibly with extra edges, be a sphere?
		</p>
	{/snippet}
	{#snippet solution()}
		<p>
			<em>Circle.</em> With 1 vertex there are no edges at all; with 2 vertices there is at most one edge (an edge is determined by its
			endpoints). So the complex is a point, two points, or a segment, and none of these is a circle. Three vertices suffice: the
			hollow triangle.
		</p>
		<p>
			<em>Sphere.</em> A sphere is two-dimensional, so the complex must contain a triangle. (That a graph, a one-dimensional complex,
			cannot be homeomorphic to a sphere is believable, and it is proved properly in <Ref to="homology/invariance" />.) With only 3
			vertices there is at most one triangle, \(\set{0,1,2}\), and rule 1 forces in its edges and vertices: the complex is a filled
			triangle, which is a disk. But a disk has a rim, where the surface lies on one side only, and a sphere has no rim anywhere. So at
			least 4 vertices are needed, and the hollow tetrahedron shows that 4 suffice.
		</p>
	{/snippet}
</Exercise>

<h2 id="summary">Summary</h2>

<Recap>
	<ul>
		<li>
			An \(n\)-simplex is the filled-in shape spanned by \(n+1\) points in general position: point, edge, triangle, tetrahedron, ….
			Its faces of dimension \(k\) number \(\binom{n+1}{k+1}\), as in row \(n+1\) of Pascal’s triangle.
		</li>
		<li>
			Barycentric coordinates \((t_0, \dots, t_n)\), all \(\ge 0\) and adding to \(1\), locate every point of a simplex; the non-zero
			ones name the face it lies in. The standard simplex \(\Delta^n\) is the set of all such lists.
		</li>
		<li>
			A simplicial complex is a finite collection of simplices that contains all their faces (rule 1) and in which any two meet in a
			common face or not at all (rule 2). Its f-vector \((n_0, n_1, n_2, \dots)\) counts the simplices of each dimension.
		</li>
		<li>
			An abstract simplicial complex is just a list of vertex sets, closed under taking non-empty subsets; every one can be realised in space.
			For topology, the list <em>is</em> the shape.
		</li>
		<li>
			Triangulations: the hollow triangle (circle), the hollow tetrahedron (sphere), the \(3 \times 3\) grid torus (the \(2 \times 2\)
			grid fails), Möbius’s seven-vertex torus with Császár’s polyhedron, and the six-vertex projective plane.
		</li>
		<li>
			An orientation is an ordering of the vertices up to an even number of swaps. Every simplex except a point has two. Unless we say
			otherwise, labels increase.
		</li>
		<li>
			Simplicial maps send simplices to simplices; barycentric subdivision makes a complex finer without changing its shape.
		</li>
		<li>
			Δ-complexes and CW complexes glue more freely and need far fewer building blocks. The torus needs 42 simplices in a simplicial
			complex, 6 in a Δ-complex, and only 4 cells: 1 point, 2 loops and 1 disk attached along \(aba^{-1}b^{-1}\).
		</li>
	</ul>
</Recap>

<h2 id="further-reading">Further reading</h2>

<FurtherReading items={reading} />
