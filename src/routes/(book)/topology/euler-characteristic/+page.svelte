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
	import Cite from '$lib/components/prose/Cite.svelte';
	import Question from '$lib/components/prose/Question.svelte';
	import Recap from '$lib/components/prose/Recap.svelte';
	import Exercise from '$lib/components/prose/Exercise.svelte';
	import Figure from '$lib/components/prose/Figure.svelte';
	import Term from '$lib/components/prose/Term.svelte';
	import Conjecture from '$lib/components/prose/Conjecture.svelte';
	import Ref from '$lib/components/prose/Ref.svelte';
	import Scrub from '$lib/components/prose/Scrub.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import FurtherReading from '$lib/components/prose/FurtherReading.svelte';
	import PolyhedronGallery from '$lib/figures/topology/euler-characteristic/PolyhedronGallery.svelte';
	import CornerStands from '$lib/figures/topology/euler-characteristic/CornerStands.svelte';
	import LostNotebook from '$lib/figures/topology/euler-characteristic/LostNotebook.svelte';
	import DefectSum from '$lib/figures/topology/euler-characteristic/DefectSum.svelte';
	import AngleDefect from '$lib/figures/topology/euler-characteristic/AngleDefect.svelte';
	import CauchyProof from '$lib/figures/topology/euler-characteristic/CauchyProof.svelte';
	import TwoTrees from '$lib/figures/topology/euler-characteristic/TwoTrees.svelte';
	import SubdivisionPlayground from '$lib/figures/topology/euler-characteristic/SubdivisionPlayground.svelte';
	import Tunnels from '$lib/figures/topology/euler-characteristic/Tunnels.svelte';
	import SurfaceChart from '$lib/figures/topology/euler-characteristic/SurfaceChart.svelte';
	import GraphChi from '$lib/figures/topology/euler-characteristic/GraphChi.svelte';

	let n = $state(6);
	let g = $state(3);
	let k = $state(3);

	const reading = [
		{
			title: 'Euler’s Gem: The Polyhedron Formula and the Birth of Topology',
			author: 'David S. Richeson',
			url: 'https://doi.org/10.1515/9781400838561',
			note: 'A whole book about V − E + F, for a general reader: the history from the Greeks to Poincaré, many proofs, the torus and beyond, and Gauss–Bonnet. The best companion to this chapter.',
			kind: 'book' as const
		},
		{
			title: 'Proofs and Refutations',
			author: 'Imre Lakatos',
			url: 'https://doi.org/10.1017/CBO9781139171472',
			note: 'A teacher and a class argue about Euler’s formula, its proofs and its counterexamples (picture frames, cubes within cubes, cubes on cubes). A classic of the philosophy of mathematics, and great fun.',
			kind: 'book' as const
		},
		{
			title: 'Euler’s Formula and Graph Duality',
			author: '3Blue1Brown (Grant Sanderson)',
			url: 'https://www.3blue1brown.com/lessons/eulers-characteristic-formula',
			note: 'An animated version of the “two trees” proof in this chapter.',
			kind: 'video' as const,
			free: true
		},
		{
			title: 'Twenty-one Proofs of Euler’s Formula',
			author: 'David Eppstein',
			url: 'https://ics.uci.edu/~eppstein/junkyard/euler/',
			note: 'It does what it says: twenty-one different proofs, with sketches and references. Browse for the variety of ideas.',
			kind: 'web' as const,
			free: true
		},
		{
			title: 'Graphs, Surfaces and Homology',
			author: 'Peter Giblin',
			url: 'https://doi.org/10.1017/CBO9780511779534',
			note: 'The Euler characteristic of graphs and surfaces, the classification of surfaces, and how it all becomes homology. Written for undergraduates, with many exercises.',
			kind: 'book' as const
		},
		{
			title: 'Computational Topology: An Introduction',
			author: 'Herbert Edelsbrunner and John Harer',
			url: 'https://doi.org/10.1090/mbk/069',
			note: 'Euler characteristic and the classification of surfaces from a computer scientist’s point of view, leading into homology and persistence.',
			kind: 'book' as const
		},
		{
			title: 'How Mathematicians Use Homology to Make Sense of Topology',
			author: 'Kelsey Houston-Edwards, Quanta Magazine',
			url: 'https://www.quantamagazine.org/how-mathematicians-use-homology-to-make-sense-of-topology-20210511/',
			note: 'A short popular article that ends where this chapter ends: the Euler characteristic as an alternating count of holes.',
			kind: 'web' as const,
			free: true
		}
	];
</script>

<Epigraph author="John Stillwell" source="introduction to Poincaré’s Papers on Topology (2010)"
	>Without much exaggeration, it can be said that only one important topological concept came to light before Poincaré. This was
	the Euler characteristic of surfaces…</Epigraph
>

<p class="lead">
	Take any box, die, pyramid or gemstone. Count its corners, its edges and its flat faces. Subtract the second number from the
	first, and add the third. A cube gives \(8 - 12 + 6 = 2\). A pyramid on a square base gives \(5 - 8 + 5 = 2\). A football,
	stitched from 32 panels, gives \(60 - 90 + 32 = 2\). The answer is always 2.
</p>

<p>
	You have met this count before. In <Ref to="prelude/shape-of-a-question">the first chapter</Ref> a picture frame gave 0 instead of 2.
	We counted the corners, edges and faces of <Ref to="topology/gluing">our gluing squares</Ref>, the count helped to sort
	<Ref to="topology/manifolds">the closed surfaces</Ref> into a list, and at the end of the last chapter four very different ways of
	cutting up a torus all gave 0. Each time we asked you to be patient. Now it is the count’s own turn. Why is the answer always 2 for a
	box? What do the other answers mean? And how can a number that begins with cutting up a shape not care how we cut it?
</p>

<Ahead>
	<p>
		The number \(V - E + F\) is the <em>Euler characteristic</em>, one of the first numbers anyone noticed that depend only on the
		shape of a thing and not on how it is cut up. At the end of the chapter we reach the formula \(\chi = b_0 - b_1 + b_2\), which you
		tried on a cube and a picture frame in the first chapter: an alternating count of corners, edges and faces equals an alternating
		count of holes. <Ref to="homology/homology-groups" /> proves it. Much later the same number tells you how much a closed surface
		has to curve in all, and why nobody can comb a hairy ball smooth (<Ref to="cohomology/characteristic-classes" />).
	</p>
</Ahead>

<h2 id="a-curious-count">A curious count</h2>

<p>
	A <dfn>polyhedron</dfn> is a solid whose surface is made of flat polygons (with no holes in them), the <em>faces</em>. The faces are
	joined along straight <em>edges</em>, and the edges meet at the <em>vertices</em>, or corners. The cube is one; so is a pyramid, a
	prism, a cut diamond. For each polyhedron we count three numbers: \(V\), the number of vertices; \(E\), the number of edges; and
	\(F\), the number of faces. Then we compute \(V - E + F\). Try it in the gallery below; the figure does the counting with you.
</p>

<Figure num="2.6.1" title="A gallery of polyhedra" hint="Choose a solid · count it · drag to rotate">
	<PolyhedronGallery />
	{#snippet caption()}
		Pick a solid and let it be counted: its vertices light up one by one, then its edges, then its faces, and the sum writes itself
		behind them. However the numbers change, \(V - E + F\) is always \(2\).
	{/snippet}
</Figure>

<p>
	The five <dfn>Platonic solids</dfn> make a good first test. They have no dents (the word for that is <em>convex</em>), all their faces are copies of one <Ref to="prelude/addresses" hash="polygons">regular polygon</Ref>, and the same number of faces meets at every corner.
</p>

<div class="table-wrap">
	<table>
		<thead>
			<tr><th>Solid</th><th>Faces</th><th>V</th><th>E</th><th>F</th><th>V − E + F</th></tr>
		</thead>
		<tbody>
			<tr><td>Tetrahedron</td><td>4 triangles</td><td>4</td><td>6</td><td>4</td><td>2</td></tr>
			<tr><td>Cube</td><td>6 squares</td><td>8</td><td>12</td><td>6</td><td>2</td></tr>
			<tr><td>Octahedron</td><td>8 triangles</td><td>6</td><td>12</td><td>8</td><td>2</td></tr>
			<tr><td>Dodecahedron</td><td>12 pentagons</td><td>20</td><td>30</td><td>12</td><td>2</td></tr>
			<tr><td>Icosahedron</td><td>20 triangles</td><td>12</td><td>30</td><td>20</td><td>2</td></tr>
		</tbody>
	</table>
</div>

<p>
	The three numbers jump about; the combination \(V - E + F\) stays put. And it is not just the Platonic solids. Take a
	<em>prism</em> over a polygon with \(n\) sides: two copies of the polygon, top and bottom, joined by \(n\) rectangles. Drag the
	number to change it: with \(n =\) <Scrub bind:value={n} min={3} max={40} label="number of sides of the polygon" /> there are
	\(2n\) vertices, \(3n\) edges (\(n\) on top, \(n\) on the bottom, \(n\) upright) and \(n + 2\) faces, and
	<span class="nowrap"><TeX tex={`${2 * n} - ${3 * n} + ${n + 2} = ${2 * n - 3 * n + n + 2}`} />.</span>
</p>

<p>
	A <em>pyramid</em> over the same polygon has \(n+1\) vertices, \(2n\) edges and \(n+1\) faces:
	<span class="nowrap"><TeX tex={`${n + 1} - ${2 * n} + ${n + 1} = 2`} />.</span> A double pyramid, two pyramids glued base to base, has
	\(n+2\) vertices, \(3n\) edges and \(2n\) faces: <span class="nowrap"><TeX tex={`${n + 2} - ${3 * n} + ${2 * n} = 2`} />.</span> In
	each case the algebra shows why: the \(n\)’s cancel, and 2 is left over.
</p>

<Question>
	<p>
		You know one way to break the pattern: drill a tunnel through the solid, as in the picture frame. Before reading on, look for
		another. Can you imagine a solid with flat faces and <em>no</em> tunnel for which \(V - E + F\) is not \(2\)? (There are several kinds,
		and we will meet two of them later in the chapter.)
	</p>
</Question>

<h2 id="eulers-formula">Euler’s polyhedron formula</h2>

<Theorem id="thm-euler" label="Theorem (Euler’s polyhedron formula)">
	<p>
		For every convex polyhedron, and more generally for every polyhedron whose surface can be inflated into a round sphere without
		tearing, the numbers of vertices, edges and faces satisfy
		\[ V - E + F = 2. \]
	</p>
</Theorem>

<p>
	“Convex” means that the solid has no dents: the straight segment between any two of its points stays inside it. Every polyhedron in
	the gallery is convex. The more general condition is a topological one. In the language of <Ref to="topology/spaces" />, the surface
	must be homeomorphic to a sphere. That condition is not decoration: we will see that the whole formula is a fact about the sphere,
	and that other surfaces give other numbers.
</p>

<History title="A letter and a lost notebook" people="euler">
	<p>
		Leonhard Euler announced the formula in a letter to Christian Goldbach in November 1750 and published it in 1758, with an
		attempted proof <Cite k="euler1758,euler1758b" />. For two thousand years people had <em>measured</em> these solids: their
		angles, lengths and volumes. Euler ignored all that and only counted. He even had to supply a word. Nobody before him, it seems,
		had given the edges of a solid a name, so he called them <em>acies</em>, the Latin for the sharp edge of a blade
		<Cite k="richeson2008" />.
	</p>
	<p>
		René Descartes had come close around 1630, in a notebook about polyhedra. After his death in Stockholm the notebook was shipped
		back to Paris, the boat sank in the Seine, and the pages spent three days under water. Leibniz copied them in 1676; then both the
		original and the copy vanished, until the copy turned up in Hanover around 1860 <Cite k="federico1982" />. The whole story is told
		in <Cite k="richeson2008" text />.
	</p>
	<LostNotebook />
</History>

<p>
	Put four square tiles round a point, and they lie flat: four right angles make a full turn. Now take one of them away and close the
	gap. The other three can only do that by standing up, and what stands there is the corner of a cube.
</p>

<Figure num="2.6.2" title="Take one away" hint="Press play, or slide · then choose how much is missing · drag to turn">
	<CornerStands />
	{#snippet caption()}
		A corner is a place where a piece of the full turn is missing. If only a little is missing, it is almost flat; if a lot is missing,
		it is sharp.
	{/snippet}
</Figure>

<p>
	Descartes’s notebook contained a theorem about this. At each corner of a convex polyhedron, the angles of the faces meeting there add
	up to less than a full turn of \(360°\); otherwise the corner would be flat. The shortfall is the <dfn>angle defect</dfn> at that
	corner. You can see it with paper and scissors: cut the corner open along one edge, press its faces flat on the table, and the
	defect is the gap that is left (Figure 2.6.3). A cube has three right angles at each corner, so each defect is \(360° - 270° =
	90°\), and the eight corners together fall short by \(8 \times 90° = 720°\).
</p>

<Figure num="2.6.3" title="A corner laid flat" hint="Drag to turn · tap another corner · slide to fold and unfold">
	<AngleDefect />
	{#snippet caption()}
		The faces at one corner, cut along one edge (gold), taken off the solid and pressed flat. They leave a gap: the angle defect. The sharper the corners
		of a solid, the wider the gaps and the fewer of them there are; in all they always make \(720°\).
	{/snippet}
</Figure>

<p>
	Descartes found that the total defect of every convex polyhedron is \(720°\), two full turns <Cite k="federico1982" />. A
	tetrahedron has only four corners, but at each of them \(180°\) are missing. A dodecahedron has twenty, and at each of them only
	\(36°\). Few sharp corners or many blunt ones, all alike or no two the same: the missing pieces always make two full turns.
</p>

<Figure num="2.6.4" title="Two full turns" hint="Choose a solid · press play, or slide · drag the solid to turn it">
	<DefectSum />
	{#snippet caption()}
		First the faces at one corner are laid flat, and the piece that is missing is marked in rose. Then every corner gives its missing
		piece, and together they fill two dials. It works just as well for a solid with no two corners alike.
	{/snippet}
</Figure>

<p>
	And that two is the same 2 as in Euler’s formula. This should seem odd. Adding up angles is measuring; counting corners, edges and faces
	is not. Why should one know about the other? Keep the question in mind: the last section of the chapter answers it in a few lines.
</p>

<p>
	Euler’s formula is one relation among the numbers of vertices, edges and faces. Finding all such relations, for polytopes (the
	analogues of polyhedra in every dimension), is still an active subject, and some of its simplest questions are open.
</p>

<Conjecture k="kalai-3d">
	<p>
		Count everything: a cube has \(8\) vertices, \(12\) edges, \(6\) faces and \(1\) solid, \(27 = 3^3\) in all, and the octahedron,
		with \(6 + 12 + 8 + 1\), also has \(27\). Among convex polyhedra that are symmetric about their centre, none has fewer. The conjecture
		says that the same happens in every dimension.
	</p>
</Conjecture>

<h2 id="why-it-is-true">Why it is true</h2>

<p>
	A good proof should explain where the 2 comes from. Here are two. The first is Cauchy’s, which changes the polyhedron step by step
	without ever changing \(V - E + F\); the second counts the edges with two trees.
</p>

<h3 id="cauchys-proof">Cauchy’s proof: shrink the problem without changing the answer</h3>

<p>
	The idea is to keep simplifying the picture by moves that never change \(V - E + F\), until what is left can be counted at a glance.
</p>

<ol>
	<li>
		<strong>Remove one face and flatten.</strong> Take out one face, say the front face of the cube, and imagine the rest is made of
		stretchy rubber. Pull the hole wide open and lay the surface flat on a table. You get a flat network of points and lines: for the
		cube, a small square inside a big one, joined at the corners. Vertices and edges are untouched; only one face is gone. So for the
		flat network \(V - E + F\) is one less than for the polyhedron, and what we have to show is that the flat network has
		\(V - E + F = 1\). (The removed face has not really disappeared: it has become the region <em>outside</em> the network.)
	</li>
	<li>
		<strong>Cut every face into triangles.</strong> Draw diagonals across each polygon until only triangles are left. Each diagonal
		adds one edge, and splits one face into two, so it adds one face too. \(E\) and \(F\) both go up by 1, and \(V - E + F\) is
		unchanged.
	</li>
	<li>
		<strong>Remove triangles from the outside, one at a time.</strong> A triangle on the outside of the network touches the outside
		along either one edge or two edges.
		<ul>
			<li>One edge: removing the triangle removes that edge and one face. \(E\) and \(F\) both drop by 1; no change.</li>
			<li>
				Two edges: removing the triangle removes both edges, the corner between them, and one face. \(V\) drops by 1, \(E\) by 2
				and \(F\) by 1; the change in \(V - E + F\) is \(-1 + 2 - 1 = 0\).
			</li>
		</ul>
	</li>
	<li>
		<strong>Stop when one triangle is left.</strong> It has \(3 - 3 + 1 = 1\). Since nothing ever changed, the flat network had \(V -
		E + F = 1\) all along, and the polyhedron, with its face put back, has \(V - E + F = 1 + 1 = 2\).
	</li>
</ol>

<Figure num="2.6.5" title="Cauchy’s proof, on a cube" hint="Drag to turn · tap the front face, or press play · then remove the triangles yourself">
	<CauchyProof />
	{#snippet caption()}
		After the first face is gone, each step changes at least two of \(V\), \(E\) and \(F\), but never \(V - E + F\). The dashed rose outline shows what
		the last step removed. One triangle is left at the end, \(3 - 3 + 1 = 1\), and the face we took out makes it \(2\). Then choose
		“Remove them yourself” and take the triangles away in an order of your own.
	{/snippet}
</Figure>

<Question title="Run the proof yourself on a tetrahedron">
	<p>
		Remove one triangular face of a tetrahedron and flatten the rest: you get a triangle with one extra point inside, joined to its three
		corners. Check that \(V - E + F = 4 - 6 + 3 = 1\). Every face is already a triangle, so step 2 does nothing. Now remove a triangle
		with one outer edge (\(4 - 5 + 2 = 1\)), then one with two outer edges (\(3 - 3 + 1 = 1\)). One triangle is left, and putting the
		missing face back gives \(1 + 1 = 2\).
	</p>
</Question>

<Warning title="The order of removals matters">
	<p>
		Step 3 hides a trap that Cauchy passed over and Lakatos made famous. Suppose a triangle touches the outside along one edge, but
		its third corner <em>also</em> lies on the outside. Removing it does not change the count, but what is left is pinched: two
		parts hanging together at a single corner. Carry on, and you can meet a triangle with two outer edges whose shared corner also
		belongs to the other part. That corner has to stay, so only \(E\) and \(F\) drop, by 2 and 1, and \(V - E + F\) goes
		<em>up</em> by 1: the network has fallen in two.
	</p>
	<p>
		You can make it happen in the figure, under “Remove them yourself”. The repair is to remove only triangles that leave the network in
		one piece with a single outer boundary. Such a triangle always exists, and the step-by-step proof in the figure follows that rule.
	</p>
</Warning>

<p>
	Where did the proof use the shape of the polyhedron? Only in step 1: when we took out a face, what was left could be stretched flat.
	That is true for anything shaped like a sphere, because a sphere with a hole punched in it is a disk. It is also what will fail for
	a polyhedron with a tunnel through it.
</p>

<History title="An engineer’s proof" people="cauchy">
	<p>
		Augustin-Louis Cauchy was twenty-one when his memoir with this proof was read to the Institut in Paris, in February 1811
		<Cite k="cauchy1813" />. (Euler’s own proof had gaps.) He was then an engineer at Cherbourg, working on the harbour for Napoleon’s
		planned invasion of England, and had taken Laplace’s <em>Celestial Mechanics</em> and Lagrange’s <em>Theory of Functions</em> with
		him to read. He went on to write 789 papers.
	</p>
	<p>
		The trap in step 3, and the long argument about what the theorem says and what counts as a polyhedron, are the subject of Imre
		Lakatos’s <em>Proofs and Refutations</em> <Cite k="lakatos1976" />, a dialogue in which a teacher and a class of students argue over
		this very formula.
	</p>
</History>

<h3 id="two-trees">A second proof: two trees</h3>

<p>
	Flatten the polyhedron as in step 1 (or simply draw its edges on a sphere). Now choose a <Term t="spanning-tree">spanning tree</Term>:
	a set of edges that connects all \(V\) vertices without forming any loop. A tree on \(V\) vertices always has \(V - 1\) edges: start
	from one vertex and add the edges one at a time, and each new edge brings in one new vertex. Colour these edges teal. The cube has 8
	corners, so its teal tree has 7 edges. (You may have met this tree already: in <Ref to="prelude/proofs" hash="flood" /> it was made of the walls that stayed closed when we flooded the planet.)
</p>

<p>
	That leaves 5 of the cube’s 12 edges. Put a dot in the middle of each of the 6 faces (the outside face gets one too), and for every
	edge that is left, draw a short path across it, joining the dots on its two sides. That makes five paths and six dots, and
	Figure 2.6.6 shows them in violet: they form a tree as well.
</p>

<p>
	This always happens, for two reasons. First, the paths join up all the faces. If a group of faces were cut off from the rest, the
	teal edges around it would have to form a loop, and a tree has none. Second, the paths contain no loop. A loop of paths would fence
	off some vertices from the others, but the teal tree connects all the vertices, and no path crosses it. (Both reasons lean on a fact we take on trust for now: a loop drawn on a sphere cuts it in two. It is the Jordan curve theorem, which waits in <Ref to="homology/invariance" />. On a torus it is false, and there this proof breaks down.) So the paths form a tree on
	the \(F\) faces, and it has \(F - 1\) edges. Every edge of the polyhedron is either teal or crossed by a path, never both, so
	\[ E = (V - 1) + (F - 1), \qquad\text{that is,}\qquad V - E + F = 2. \]
	The 2 is \(1 + 1\): one for each tree.
</p>

<p>
	(If we draw a path across <em>every</em> edge, teal or not, we get a second network, with the faces as its points. It is called the
	<dfn>dual graph</dfn>; the proof uses the part of it that keeps clear of the teal tree.) The proof goes back to Karl von Staudt’s
	<em>Geometrie der Lage</em> of 1847 <Cite k="vonstaudt1847" />, and it is the favourite of David Eppstein, who has collected
	twenty-one different proofs of the formula (see the reading list).
</p>

<Figure num="2.6.6" title="Two trees" hint="Tap a grey edge, then an edge of the gold loop">
	<TwoTrees />
	{#snippet caption()}
		The flattened cube. Teal: a spanning tree of the 8 corners (7 edges). Violet: paths across the other 5 edges, joining the 6 faces
		(the outside is one of them) into a tree. Each of the 12 edges is used by one of the two trees, and only one. Tap a grey edge to add
		it to the teal tree: a gold loop closes, it fences some faces off, and the violet tree falls in two. Take away any edge of the loop,
		and both are trees again.
	{/snippet}
</Figure>

<Intuition title="A first look at loops">
	<p>
		Add a grey edge to the tree in the figure, and one loop closes. A connected network with \(V\) vertices and \(E\) edges therefore has
		\(E - (V - 1)\) “extra” edges, each closing its own loop. Counting loops this way is the starting point of
		<Ref to="homology/cycles-and-boundaries" />, and we will come back to it at the end of this chapter.
	</p>
</Intuition>

<h2 id="invariance">Cutting finer never changes it</h2>

<p>
	In step 2 of Cauchy’s proof we cut the faces into smaller ones, and the count did not notice. There is a general idea in that. Take
	any surface cut into polygons, a polyhedron or a triangulated torus from <Ref to="topology/simplicial-complexes" />, and cut it finer
	by one of three moves.
</p>

<ul>
	<li>
		<strong>Split an edge</strong> by putting a new vertex in its middle: \(V\) goes up by 1, and the edge becomes two, so \(E\) goes
		up by 1. Change in \(V - E + F\): \(+1 - 1 = 0\).
	</li>
	<li>
		<strong>Cut a face</strong> with a new edge between two of its corners: \(E\) goes up by 1 and \(F\) goes up by 1. Change: \(-1 +
		1 = 0\).
	</li>
	<li>
		<strong>Put a vertex inside a face</strong> with \(k\) corners and join it to all of them: \(V\) goes up by 1, \(E\) by \(k\), and
		the face becomes \(k\) triangles, so \(F\) goes up by \(k - 1\). Change: \(1 - k + (k - 1) = 0\).
	</li>
</ul>

<p>Try to break it.</p>

<Figure num="2.6.7" title="Subdivide it yourself" hint="Pick a move and tap the cube · or watch it become a sphere">
	<SubdivisionPlayground />
	{#snippet caption()}
		One move at a time, the readout shows how much \(V\), \(E\) and \(F\) change; “Ten random moves” lets the computer try. Or go from
		cube to sphere: every triangle is cut into four, again and again, and at last the whole thing swells until it is round. The value
		of \(V - E + F\) never moves from 2.
	{/snippet}
</Figure>

<p>
	The swollen cube at the end of the figure has no flat faces left and no straight edges, and still there is exactly as much to count as
	before. So what do the cube, the icosahedron and the football have in common? The surface of each of them is a sphere, only cut into
	pieces in its own way, and the 2 is the number of the sphere.
</p>

<p>
	So let us define the number in general. From the last chapter we have two kinds of finite list. A simplicial complex has an f-vector
	\((n_0, n_1, n_2, \dots)\), the numbers of its vertices, edges, triangles, tetrahedra and so on; a CW complex has its numbers of cells
	\(c_0, c_1, c_2, \dots\), dimension by dimension.
</p>

<Definition id="def-euler-characteristic">
	{#snippet head()}The Euler characteristic \(\chi\){/snippet}
	<p>
		The <strong>Euler characteristic</strong> of a finite simplicial complex \(K\) is the alternating sum
		\[ \chi(K) = n_0 - n_1 + n_2 - n_3 + \cdots, \]
		and for a finite CW complex, the same alternating sum of its numbers of cells, \(c_0 - c_1 + c_2 - \cdots\). For a polyhedron or a
		surface cut into polygons, \(\chi = V - E + F\). The letter \(\chi\) is the Greek “chi”, pronounced “kai”.
	</p>
</Definition>

<Theorem id="thm-invariance" title="χ depends only on the shape">
	<p>
		If two finite simplicial (or CW) complexes have homeomorphic underlying spaces, they have the same Euler characteristic. So it
		makes sense to write \(\chi(X)\) for a space \(X\) itself.
	</p>
</Theorem>

<p>
	This is what makes \(\chi\) a <Term t="topological-invariant">topological invariant</Term>: a number attached to a space that
	homeomorphisms cannot change. If two spaces have different Euler characteristics, they are not homeomorphic, and no amount of
	stretching will turn one into the other. (If the numbers agree, that proves nothing: the torus and the Klein bottle both have 0.)
</p>

<Remark title="How honest is our evidence?">
	<p>
		The three moves show that cutting <em>finer</em> never changes \(\chi\). That is not yet the theorem. Somebody else may have cut the
		same space along completely different lines, and to compare the two cuttings this way we would have to refine both until they match.
		For surfaces that is always possible, as Tibor Radó proved in 1925 <Cite k="rado1925" />, but the argument is long and fiddly. In
		higher dimensions it is false: John Milnor found two triangulated spaces that are homeomorphic yet have no matching refinements at
		all <Cite k="milnor1961" />.
	</p>
	<p>
		The clean proof, valid in every dimension and for every way of cutting up a space, comes from homology, in two steps:
		<Ref to="homology/homology-groups" /> shows that \(\chi\) is an alternating sum of Betti numbers, the counts of holes, and <Ref to="homology/invariance" />
		shows that Betti numbers belong to the space and not to the cutting <Cite k="hatcher2002" loc="Theorem 2.44" />. (There you can
		<Ref to="homology/invariance" hash="fig-two-cuts">cut one torus in many ways</Ref> and compare.) Until then, treat the theorem as a well-tested promise.
	</p>
</Remark>

<p>
	Some quick checks with complexes from the last chapter. A single point: \(\chi = 1\). A solid triangle: \(3 - 3 + 1 = 1\). A solid
	tetrahedron: \(4 - 6 + 4 - 1 = 1\). The circle, as a hollow triangle: \(3 - 3 = 0\). And when we
	<Ref to="topology/simplicial-complexes" hash="barycentric-subdivision">subdivided a triangle with an edge attached</Ref>, its f-vector
	went from \((4,4,1)\) to \((9,14,6)\) to \((29,64,36)\), and every time \(\chi = 1\).
</p>

<p>
	The point, the triangle and the tetrahedron share their 1, and they share something else: the last two can be squashed down to a
	point, in the sense of <Ref to="topology/homotopy" />. In fact \(\chi\) does not notice squashing either, as homology will explain.
	Take one triangle out of the seven-vertex torus: \(7 - 21 + 13 = -1\). In that chapter we squashed a torus with a hole in it onto a
	figure eight. One point and two loops: \(1 - 2 = -1\).
</p>

<p>
	Near the beginning of Hatcher’s textbook there is a drawing of a stranger example, the “house with two rooms”. It is a box with a
	floor across the middle. The only way into the upper room is a shaft that comes up from below, through the lower room; the only way
	into the lower room is a shaft that comes down from above, through the upper one. Cut along its corners and edges it has \(29\) vertices,
	\(51\) edges and \(23\) faces, and \(29 - 51 + 23 = 1\) <Cite k="hatcher2002" loc="Example 0.2" />. Can this house, too, be squashed to a
	point? Against all appearances, yes. Think of clay. Start with a solid ball, push a finger in from above to hollow out the lower room, push
	another in from below to hollow out the upper room, and go on until the walls are as thin as paper. Nothing was torn on the
	way, so as far as squashing goes the house is still the ball, and a ball can be squashed to a point.
</p>

<h2 id="tunnels">Polyhedra with tunnels</h2>

<p>
	In 1813 Simon Lhuilier pointed out polyhedra for which Euler’s formula fails: polyhedra with tunnels through them
	<Cite k="lhuilier1813" />. You met one in the first chapter, the square <em>picture frame</em>, with a square hole through the middle.
	Let us count it carefully. Its top and bottom are each made of four trapezoids, the outside of four rectangles, and the inside of the
	tunnel of four more: \(16\) faces. There are \(16\) corners (eight around the top, eight around the bottom) and \(32\) edges. So
	\[ V - E + F = 16 - 32 + 16 = 0. \]
	Every face is a flat polygon and every edge is shared by two faces. Nothing is odd about it, except that its surface is not a sphere.
	It is a <Term t="torus">torus</Term>.
</p>

<Figure num="2.6.8" title="Lhuilier’s exceptions" hint="Switch shapes · change the number of tunnels · drag to rotate">
	<Tunnels />
	{#snippet caption()}
		Lhuilier’s picture frame has \(V - E + F = 0\), and so has a round torus, however you cut it into disks. Switch to the slab of cubes
		and add tunnels: each one lowers \(V - E + F\) by 2, so a slab with \(g\) tunnels has \(V - E + F = 2 - 2g\). The box with a cavity and the cube on a cube are the two other kinds of
		exception, explained below.
	{/snippet}
</Figure>

<p>
	Why 2 for every tunnel? Follow the drill. Before it starts, draw a small square on the top of the solid and another on the bottom,
	directly below it, and add edges around them so that every face is a polygon without holes. This only cuts the surface finer, so the
	count stays the same. Now drill from the one square to the other. The two little squares are gone: 2 faces lost. The walls of the
	tunnel are new: 4 rectangles, and the 4 upright edges between them. The corners and sides of the two squares stay where they were, as
	the two rims of the tunnel. So \(V\) stays the same, \(E\) grows by \(4\), and \(F\) grows by \(4 - 2 = 2\). Altogether \(V - E + F\) changes by
	\[ 0 - 4 + 2 = -2. \]
	Lhuilier had already found the general rule: a polyhedron pierced by \(g\) separate tunnels has \(V - E + F = 2 - 2g\).
</p>

<History title="The man who wrote “lim”">
	<p>
		Simon Lhuilier, the son of a Geneva goldsmith, turned down a large fortune from a wealthy relation because it came on condition
		that he enter the church; he had already chosen mathematics. He spent eleven years in Poland as tutor to a prince’s son, and won
		a Berlin Academy prize with an essay on limits, published in 1786, that introduced the notation “lim”. From 1795 to 1823 he held
		the chair of mathematics in Geneva, where people found him whimsical: he put geometric theorems into verse and wrote ballads on the
		number three and on the square root of minus one. His 1813 memoir gathered the exceptions to Euler’s formula met in this section
		<Cite k="lhuilier1813" />.
	</p>
</History>

<p>
	Lhuilier had another “monster”, as Lakatos would later call such examples: a cube with a cube-shaped cavity hidden inside it, like a
	hollow box with thick walls. (The idea came from a friend’s mineral collection, where he had seen one crystal enclosed in another,
	transparent one.) Its surface is made of two separate pieces, the outside of the box and the wall of the cavity, and each is the
	surface of a cube. Counting everything gives \(V = 8 + 8 = 16\), \(E = 12 + 12 = 24\), \(F = 6 + 6 = 12\), and
	\[ V - E + F = 16 - 24 + 12 = 4 = 2 + 2. \]
	This one is easy to explain: each piece is a sphere, topologically speaking, and the count adds up over separate pieces. The Euler
	characteristic of several separate pieces is the sum of their Euler characteristics.
</p>

<Warning title="Faces must be disks">
	<p>
		Lhuilier’s list has a third kind of exception, subtler than the other two: put a small cube on top of a big one, in the middle of
		its top face (Figure 2.6.8, “Cube on a cube”). The big cube’s top face is now a square with a square hole in it: a ring. Counting
		naively, \(V = 16\), \(E = 24\), \(F = 11\), and \(V - E + F = 3\).
	</p>
	<p>
		Nothing is wrong with the surface, which is still a sphere. The trouble is the ring-shaped face. Add one edge across the ring, from an
		inner corner to an outer corner, and the ring becomes a single disk-shaped face: now \(E = 25\), \(F\) is still \(11\), and
		\(V - E + F = 2\) again. The Euler characteristic counts faces that are disks (as the 2-cells of a CW complex always are). For this
		reason our definition of a polyhedron asked for polygons with no holes.
	</p>
</Warning>

<h2 id="every-surface">χ for every closed surface</h2>

<p>
	We can now compute the Euler characteristic of every surface we met in <Ref to="topology/gluing" /> and
	<Ref to="topology/manifolds" />, using any decomposition we like.
</p>

<div class="table-wrap">
	<table>
		<thead>
			<tr><th>Surface</th><th>Cut into</th><th>Count</th><th style="text-transform:none">χ</th></tr>
		</thead>
		<tbody>
			<tr>
				<td rowspan="3">Sphere</td>
				<td>hollow tetrahedron</td>
				<td class="nowrap">4 − 6 + 4</td>
				<td rowspan="3">2</td>
			</tr>
			<tr>
				<td>hollow octahedron</td>
				<td class="nowrap">6 − 12 + 8</td>
			</tr>
			<tr>
				<td>point + disk</td>
				<td class="nowrap">1 − 0 + 1</td>
			</tr>
			<tr>
				<td rowspan="3">Torus</td>
				<td>3 × 3 grid</td>
				<td class="nowrap">9 − 27 + 18</td>
				<td rowspan="3">0</td>
			</tr>
			<tr>
				<td>7-vertex torus</td>
				<td class="nowrap">7 − 21 + 14</td>
			</tr>
			<tr>
				<td>point, 2 loops, disk</td>
				<td class="nowrap">1 − 2 + 1</td>
			</tr>
			<tr>
				<td rowspan="2">Projective plane</td>
				<td>6-vertex</td>
				<td class="nowrap">6 − 15 + 10</td>
				<td rowspan="2">1</td>
			</tr>
			<tr>
				<td>point, 1 loop, disk</td>
				<td class="nowrap">1 − 1 + 1</td>
			</tr>
			<tr>
				<td rowspan="2">Klein bottle</td>
				<td>twisted 3 × 3 grid</td>
				<td class="nowrap">9 − 27 + 18</td>
				<td rowspan="2">0</td>
			</tr>
			<tr>
				<td>point, 2 loops, disk</td>
				<td class="nowrap">1 − 2 + 1</td>
			</tr>
			<tr>
				<td rowspan="2">Genus-2 surface</td>
				<td>two 7-vertex tori, glued</td>
				<td class="nowrap">11 − 39 + 26</td>
				<td rowspan="2">−2</td>
			</tr>
			<tr>
				<td>point, 4 loops, disk</td>
				<td class="nowrap">1 − 4 + 1</td>
			</tr>
		</tbody>
	</table>
</div>

<p>
	Apart from the sphere’s, the last line for each surface comes straight from the gluing words of <Ref to="topology/gluing" />. A
	polygon whose sides are glued in pairs so that all its corners become a single point gives one 0-cell, one 1-cell for each letter,
	and one 2-cell. The surface of genus \(g\), a sphere with \(g\) handles, is glued from a \(4g\)-gon with the word \(a_1 b_1
	a_1^{-1} b_1^{-1} \cdots a_g b_g a_g^{-1} b_g^{-1}\). It has \(2g\) letters, so
	\[ \chi(\Sigma_g) = 1 - 2g + 1 = 2 - 2g. \]
	For \(g =\) <Scrub bind:value={g} min={0} max={12} label="genus" /> handles that is <span class="nowrap"><TeX tex={`2 - 2\\cdot ${g} = ${2 - 2 * g}`} />.</span>
</p>

<p>
	Gluing \(k\) projective planes together (the word \(a_1 a_1 a_2 a_2 \cdots a_k a_k\), with \(k\) letters) gives a non-orientable
	surface \(N_k\) with
	\[ \chi(N_k) = 1 - k + 1 = 2 - k, \]
	since once more all \(2k\) corners become one point (the second \(a_1\) begins where the first one ends, and glued arrows match tail to tail, so each corner is glued to the next). For \(k =\) <Scrub bind:value={k} min={1} max={12} label="number of projective planes" /> it is <span class="nowrap"><TeX tex={`2 - ${k} = ${2 - k}`} />.</span>
</p>

<p>
	There is a second way to the same formulas, through the <Term t="connected-sum">connected sum</Term> of
	<Ref to="topology/manifolds" />, which cuts a small disk out of each of two surfaces and glues them along the two boundary circles.
	Triangulate both surfaces and cut out one triangle from each: each \(\chi\) drops by 1 (one face fewer). Then glue the two
	triangular holes together, rim to rim. Gluing is a quotient, the first of the book’s four ideas, and quotients are easy to count: what
	has been declared the same is counted once. The 3 vertices and 3 edges of one rim are matched with those of the other, so we lose
	\(3\) vertices and \(3\) edges, which changes nothing (\(-3 + 3 = 0\)). Hence
	\[ \chi(A \mathbin{\#} B) = \chi(A) + \chi(B) - 2. \]
	Adding a handle, that is, a connected sum with a torus, lowers \(\chi\) by \(2\); adding a projective plane, that is, a
	<em>cross-cap</em>, lowers it by \(1\). This fits <Ref to="topology/manifolds" hash="thm-dyck">Dyck’s theorem</Ref>: beside a
	cross-cap, a handle is worth two cross-caps.
</p>

<Example title="Surfaces with boundary">
	<p>
		The same counting works for surfaces with a rim. A disk (one triangle) has \(\chi = 1\). A cylinder, the 3 × 3 grid with only one
		pair of sides glued, has \(\chi = 0\), and so does the Möbius band. The smallest triangulated Möbius band has vertices \(0, \dots, 4\) and the five
		triangles \(\set{i, i+1, i+2}\), labels read modulo 5; it has \(5\) vertices, \(10\) edges and \(5\) triangles, and
		\(5 - 10 + 5 = 0\).
	</p>
	<p>
		In general, cutting a hole out of a closed surface lowers \(\chi\) by 1 (one face is removed), so a sphere with \(b\) holes has
		\(\chi = 2 - b\). A disk has 1, the drinking straw 0. The trousers of the first chapter, with three openings, have \(-1\), and the
		T-shirt, with four, has \(-2\): different numbers, different shapes.
	</p>
</Example>

<h3 id="cut-and-paste">Counting by cutting and pasting</h3>

<p>
	Behind the connected sum there is a rule that deserves a name of its own. Suppose a complex \(X\) is the union of two
	subcomplexes \(A\) and \(B\), which overlap in the subcomplex \(A \cap B\). Count the cells of \(X\) by counting those of \(A\) and
	those of \(B\): the cells in the overlap get counted twice, so we subtract them once. Since this works for vertices, edges and faces
	separately, it works for the alternating sum:
	\[ \chi(A \cup B) \;=\; \chi(A) + \chi(B) - \chi(A \cap B). \]
	This is the same <em>inclusion–exclusion</em> you would use to count the people in two overlapping clubs. We already know that a disk has
	\(\chi = 1\), and that a circle, a cylinder and a Möbius band all have \(\chi = 0\). With these few facts we can compute Euler
	characteristics by cutting shapes into simple parts.
</p>

<ul>
	<li>
		<strong>Sphere</strong> = northern hemisphere ∪ southern hemisphere, two disks meeting along the equator, a circle: \(\chi = 1 + 1
		- 0 = 2\).
	</li>
	<li>
		<strong>Torus</strong> = two cylinders (slice the doughnut like a bagel into an upper and a lower half; each half is a cylinder),
		meeting along two circles, the inner and the outer rim: \(\chi = 0 + 0 - (0 + 0) = 0\).
	</li>
	<li>
		<strong>Projective plane</strong> = a Möbius band with a disk sewn onto its single boundary circle: \(\chi = 0 + 1 - 0 = 1\).
	</li>
	<li>
		<strong>Klein bottle</strong> = two Möbius bands sewn together along their boundary circles: \(\chi = 0 + 0 - 0 = 0\).
	</li>
</ul>

<p>
	Each answer agrees with the table. In <Ref to="homology/exact-sequences" /> this cut-and-paste reasoning grows into the
	<em>Mayer–Vietoris sequence</em>, which does the same thing for the holes themselves rather than only for their alternating count.
</p>

<Remark title="Products multiply">
	<p>
		There is a matching rule for products. The torus is a circle times a circle: a point of the torus is a pair (angle around the
		hole, angle around the tube), as in <Ref to="topology/gluing" />. Cut each of the two circles into one point and one arc, and multiply.
		Point times point is a corner. Arc times point and point times arc are the two loops. Arc times arc is the square. That is the
		four-cell torus of the last chapter, and its count factors: \(1 - 2 + 1 = (1 - 1)\cdot(1 - 1) = 0\).
	</p>
	<p>
		The same happens for any two cell complexes \(X\) and \(Y\). The product of an \(i\)-cell of \(X\) and a \(j\)-cell of \(Y\) is an
		\((i+j)\)-cell of \(X \times Y\), and multiplying out the two alternating sums gives \(\chi(X \times Y) = \chi(X)\,\chi(Y)\). (In the smallest case, \((c_0 - c_1)(d_0 - d_1) = c_0d_0 - (c_0d_1 + c_1d_0) + c_1d_1\): corners, minus edges, plus squares.) A
		cylinder, for instance, is a circle times an interval, and has \(\chi = 0 \cdot 1 = 0\).
	</p>
</Remark>

<h2 id="classification">Two facts decide everything</h2>

<p>
	In <Ref to="topology/manifolds" /> you met the classification of closed surfaces: every closed connected surface is a sphere, a
	sphere with handles, or a connected sum of projective planes <Cite k="armstrong1983" loc="ch. 7" />. Combine that with the
	formulas we just found.
</p>

<Theorem id="thm-classification" title="Classification by χ and orientability">
	<p>
		Two closed connected surfaces are homeomorphic if and only if they are both orientable or both non-orientable, and they have the
		same Euler characteristic.
	</p>
</Theorem>

<p>
	Indeed, among orientable surfaces \(\chi = 2 - 2g\) determines the number of handles \(g\), and among non-orientable ones \(\chi = 2
	- k\) determines the number of projective planes \(k\). Neither test is enough alone. The torus and the Klein bottle both have
	\(\chi = 0\), but one is orientable and the other is not; the sphere and the torus are both orientable, but have \(\chi = 2\) and
	\(\chi = 0\).
</p>

<Figure num="2.6.9" title="Every closed surface has its own place" hint="Tap a surface · or build one from the sphere">
	<SurfaceChart />
	{#snippet caption()}
		One direction: the Euler characteristic. The other: orientable or not. Every closed connected surface has a box of its own in the
		chart (which goes on for ever), and no box holds two. Build your own: a handle moves you on by 2, a cross-cap by 1. Orientable
		surfaces only have even \(\chi\), since \(2 - 2g\) is always even.
	{/snippet}
</Figure>

<KeyIdea>
	<p>
		To identify a mystery surface, closed and in one piece, cut it into polygons however you like, count \(V - E + F\), and check whether it can be
		oriented. Those two facts tell you which surface it is: a complete answer to “what shape is this?” from two simple tests.
	</p>
</KeyIdea>

<p>
	Now we can keep a promise from the last chapter: why can no torus be triangulated with fewer than seven vertices? In a triangulated closed surface every triangle has \(3\) edges and every edge lies in \(2\) triangles, so \(3F = 2E\) and \(F = \tfrac23E\). On a torus \(V - E + F = 0\), so \(V = E - \tfrac23E = \tfrac13E\) and \(E = 3V\). But there can be at most one edge for every <Ref to="prelude/remainders" hash="choose">pair of vertices</Ref>, \(\binom{V}{2} = V(V-1)/2\) in all. So \(3V \le V(V-1)/2\). Double both sides and divide by \(V\): \(6 \le V - 1\), and \(V \ge 7\). With seven vertices we need \(21\) edges, and there are \(21\) pairs. The seven-vertex
	torus had no choice: every pair of its vertices had to be joined.
</p>

<p>
	The same argument (it is an exercise) gives \(V \ge 6\) for the projective plane. For the sphere the count alone would allow \(V = 3\), \(E = 3\), \(F = 2\). But that means two triangles with the same three corners, which a simplicial complex forbids, so \(V \ge 4\). Both bounds are reached. For the Klein
	bottle, with the same \(\chi = 0\) as the torus, it gives \(V \ge 7\) again. Here the count is too optimistic: as we mentioned in
	<Ref to="topology/simplicial-complexes" />, Franklin showed that seven points cannot all be joined to each other on a Klein bottle without
	crossings, and it takes eight.
</p>

<h2 id="graphs">χ for graphs: pieces minus loops</h2>

<p>
	A graph has vertices joined by edges, and no faces. It is a one-dimensional complex, and its Euler characteristic is simply
	\[ \chi = V - E. \]
	What does it measure? Build a graph one step at a time. Adding a lone vertex creates a new piece, and raises \(\chi\) by 1. Adding an
	edge lowers \(\chi\) by 1, and it does one of two things. Either it joins two pieces into one, or both its ends are already in the
	same piece and it closes a new loop. So every step changes either the number of pieces or the number of loops, and keeping track
	gives
	\[ V - E \;=\; (\text{number of pieces}) - (\text{number of independent loops}). \]
	A <Term t="tree">tree</Term> has one piece and no loops, so \(V - E = 1\); a hollow triangle has one piece and one loop, so \(3 - 3 = 0\).
</p>

<Example title="The figure eight">
	<p>
		Two hollow triangles sharing one corner make a figure eight: \(5\) vertices and \(6\) edges, so \(\chi = 5 - 6 = -1\). It is one
		piece with two independent loops, and indeed \(1 - 2 = -1\). Draw it differently, as two squares sharing a corner (\(7 - 8 = -1\)) or
		as a single vertex with two loops attached (\(1 - 2 = -1\)), and the answer does not change, just as for surfaces.
	</p>
</Example>

<Figure num="2.6.10" title="Pieces and loops" hint="Tap to add vertices and edges · tap a gold edge to see its loop">
	<GraphChi />
	{#snippet caption()}
		Each colour is one piece. Gold dashed edges are the “extra” edges: each closes one loop (tap it to see which). However you edit the
		graph, \(V - E\) equals the number of pieces minus the number of independent loops.
	{/snippet}
</Figure>

<p>
	For a connected graph this says that the number of independent loops is \(E - V + 1\), a formula found by Gustav Kirchhoff in 1847
	while studying electrical circuits <Cite k="kirchhoff1847" /> (it counts how many independent loop currents a circuit can carry).
</p>

<p>
	The word “independent” matters. Take four dots, each joined to every other: the graph \(K_4\) in the figure. It has \(4\) vertices and
	\(6\) edges, and you can find seven different loops in it, four triangles and three with four sides. But only \(6 - 4 + 1 = 3\) of them
	are independent; the others can be put together from those. <Ref to="homology/cycles-and-boundaries" /> will say precisely what that means.
	It also uses the names you know from the first chapter: the number of pieces is \(b_0\), and the number of independent loops is \(b_1\).
</p>

<h2 id="deeper">A shadow of something deeper</h2>

<p>
	Look at what just happened with graphs. On the left of \(V - E = b_0 - b_1\) is a count of <em>building blocks</em>, vertices and edges,
	which depend on how we drew the graph. On the right is a count of features of the <em>shape</em> itself: how many pieces it has and how
	many independent loops. A loop goes round a hole. And a separate piece can be seen as a hole as well, as the first chapter suggested, if
	you think of the gap between one piece and the next, which no path can cross: a hole of dimension 0. (Strictly speaking there is one gap
	fewer than there are pieces; the custom is to count pieces.) So the equation says that an alternating count of building blocks equals an
	alternating count of holes.
</p>

<p>
	The same is true one dimension up. For a closed orientable surface, let \(b_0\) be the number of pieces, \(b_1\) the number of independent
	loops that do not fence off a part of the surface, and \(b_2\) the number of cavities. For the sphere these are \(1, 0, 1\): one piece;
	no such loop, since every loop on a sphere cuts it in two; one cavity inside. For the torus they are \(1, 2, 1\): one piece; the loop around
	the hole and the loop around the tube, neither of which cuts the torus apart; and the cavity inside the tube. And indeed
	\[ \chi(S^2) = 1 - 0 + 1 = 2, \qquad \chi(T^2) = 1 - 2 + 1 = 0, \qquad \chi(\Sigma_g) = 1 - 2g + 1 = 2 - 2g. \]
</p>

<p>
	This is the <em>Euler–Poincaré formula</em>,
	\[ \chi \;=\; b_0 - b_1 + b_2 - b_3 + \cdots, \]
	where the numbers \(b_k\), the <em>Betti numbers</em>, count “\(k\)-dimensional holes”. The reason is the one you saw with graphs, in
	every dimension: each new cell either creates a new hole or fills an old one, and both sides change by the same amount. To turn that into a
	proof we must first say precisely what a hole is and how to count holes. That is the business of Part III, and the proof stands in
	<Ref to="homology/homology-groups" />. (The formula holds for non-orientable surfaces too, but there the loops must be counted with more
	care: some of them become the edge of a patch of surface only when they are run through twice. <Ref to="homology/computing" /> shows how.)
</p>

<KeyIdea>
	<p>
		The Euler characteristic is a shadow of homology: the alternating count of cells, \(n_0 - n_1 + n_2 - \cdots\), equals the
		alternating count of holes, \(b_0 - b_1 + b_2 - \cdots\). So it cannot depend on how a shape is cut up: the holes do not know about
		the cutting.
	</p>
</KeyIdea>

<p>
	The Euler characteristic turns up far beyond counting. Here is the promised answer to Descartes’s puzzle. A face with \(k\) corners
	has angles adding up to \((k - 2) \times 180°\), as you know from <Ref to="prelude/addresses" hash="polygons">the walk round a polygon</Ref>. Add this up over all the faces. A face
	with \(k\) corners also has \(k\) edges, and every edge borders two faces, so the \(k\)’s add up to \(2E\), and the angles of all the faces
	together come to
	\[ 2E \times 180° - F \times 360° \;=\; 360° \times (E - F). \]
	The total defect is a full turn at every vertex minus all those angles:
	\[ 360° \times V - 360° \times (E - F) \;=\; 360° \times \chi. \]
	Whatever the angles were, only the counting is left. This holds for any closed polyhedral surface: \(720°\) for a sphere, and \(0°\) for
	the picture frame, where each of the eight outer corners falls \(90°\) short of flat while each of the eight corners around the tunnel
	overshoots by \(90°\).
</p>

<Figure num="2.6.11" title="Too little and too much" hint="Drag to turn · tap a corner · slide to fold and unfold">
	<AngleDefect frame />
	{#snippet caption()}
		The two kinds of corner of the picture frame, laid flat. At an outer corner \(90°\) are missing. At a corner of the tunnel the
		angles add up to \(450°\), so the faces overlap: the defect is \(-90°\). The sixteen defects cancel, because \(\chi = 0\).
	{/snippet}
</Figure>

<p>
	On a smooth surface there are no corners, and the defects become <em>curvature</em>, spread out over the whole surface. (You can watch
	twelve corners turn into a ball in <Ref to="cohomology/characteristic-classes" hash="fig-spread-out" />.) The Gauss–Bonnet
	theorem says that the total curvature of a closed surface is \(2\pi\chi\), whatever its shape. (That is \(360° \times \chi\) again: in
	radians, a full turn is \(2\pi\).)
</p>

<p>
	Or let a breeze blow along a closed surface (a <em>vector field</em>) so that only finitely many points are calm. Each calm point gets a whole number
	(it may be negative), its <em>index</em>, which says how the breeze turns around it, and the indices add up to \(\chi\). Since
	\(\chi(S^2) = 2 \neq 0\), every breeze on the Earth has a calm spot somewhere: this is the hairy ball theorem. A torus, with
	\(\chi = 0\), can be combed smooth. These stories are told in <Ref to="cohomology/characteristic-classes" />.
</p>

<p>
	And the alternating sum makes sense in every dimension. The boundary of a 4-simplex, with its five vertices, is a triangulated
	3-dimensional sphere, and \(5 - 10 + 10 - 5 = 0\). In fact every closed manifold of odd dimension has \(\chi = 0\), a consequence of the
	Poincaré duality of <Ref to="cohomology/poincare-duality" />.
</p>

<p>
	Still, a single number is a blunt instrument, and the minus signs are to blame. A circle has \(\chi = 0\); so do two separate
	circles, because the extra piece and the extra loop cancel. A sphere and a pair of points both have \(\chi = 2\). The alternating
	sum balances the books and throws away the entries.
</p>

<p>
	We want the entries back: \(b_0\), \(b_1\), \(b_2\), one at a time. What to count, the first chapter has told us: a hole is a loop that does
	not bound. How to count, nobody has told us yet. How do you find such a loop in a list of simplices, and how do you know when two loops go
	round the same hole? A sentence has to become arithmetic. That is what Part III does, and <Ref to="homology/cycles-and-boundaries" />
	begins with something you can already draw: the pieces and loops of a graph.
</p>

<h2 id="exercises">Exercises</h2>

<Exercise title="Checking the formula" level={1}>
	<p>
		Count \(V\), \(E\) and \(F\) for a triangular prism, a square pyramid, and a “house” (a cube with a square pyramid on top as its
		roof, so the top face of the cube is no longer a face). Check \(V - E + F = 2\).
	</p>
	{#snippet solution()}
		<p>
			Prism: \(6 - 9 + 5 = 2\). Pyramid: \(5 - 8 + 5 = 2\). House: \(9\) vertices (8 of the cube and the roof’s peak), \(16\) edges (12
			of the cube and 4 roof edges), \(9\) faces (5 of the cube and 4 roof triangles): \(9 - 16 + 9 = 2\).
		</p>
	{/snippet}
</Exercise>

<Exercise title="The football" level={1}>
	<p>
		A football is a polyhedron with \(12\) pentagons and \(20\) hexagons, three faces meeting at every corner. Find \(E\) and \(V\)
		from the faces alone, and check Euler’s formula.
	</p>
	{#snippet hint()}
		<p>Each edge borders two faces; each corner touches three.</p>
	{/snippet}
	{#snippet solution()}
		<p>
			Counting edges face by face gives \(12 \cdot 5 + 20 \cdot 6 = 180\), but each edge is counted twice, so \(E = 90\). Counting
			corners face by face also gives \(180\), with each corner counted three times, so \(V = 60\). Then \(V - E + F = 60 - 90 + 32 =
			2\).
		</p>
	{/snippet}
</Exercise>

<Exercise title="Why exactly twelve pentagons?" level={2}>
	<p>
		Suppose a polyhedron shaped like a sphere has only pentagons and hexagons as faces, with three faces at every corner. Show that it
		has 12 pentagons, no more and no fewer, however many hexagons it has. (So every ball stitched from pentagons and hexagons in this way
		has 12 pentagons, and so does every “buckyball” molecule of carbon.)
	</p>
	{#snippet solution()}
		<p>
			Let there be \(p\) pentagons and \(h\) hexagons. As in the exercise “The football”, \(E = (5p + 6h)/2\) and \(V = (5p + 6h)/3\), and \(F
			= p + h\). So
			\[ 2 = V - E + F = (5p + 6h)\Big(\tfrac13 - \tfrac12\Big) + p + h = -\frac{5p + 6h}{6} + p + h = \frac{p}{6}, \]
			since \(-\frac{5p}{6} + p = \frac p6\) and \(-\frac{6h}{6} + h = 0\). So \(p = 12\). The number of hexagons cancels out completely.
		</p>
	{/snippet}
</Exercise>

<Exercise title="Descartes’s defects" level={2}>
	<p>
		(a) A regular pentagon has angles of \(108°\). Find the angle defect at each corner of a regular tetrahedron, octahedron and
		dodecahedron, and check that in each case the defects add up to \(720°\). (b) A corner can also have a negative defect. In
		Lhuilier’s picture frame each outer corner meets two trapezoids, with angles of \(45°\) there, and two rectangles; each corner
		around the tunnel meets two trapezoids, with angles of \(135°\), and two rectangles. Find the total defect, and compare it with
		\(360° \times \chi\).
	</p>
	{#snippet solution()}
		<p>
			(a) Tetrahedron: three \(60°\) angles at each corner, defect \(360° - 180° = 180°\), and \(4 \times 180° = 720°\). Octahedron:
			four \(60°\) angles, defect \(120°\), and \(6 \times 120° = 720°\). Dodecahedron: three \(108°\) angles, defect \(36°\), and
			\(20 \times 36° = 720°\). (b) An outer corner has \(45° + 45° + 90° + 90° = 270°\), a defect of \(90°\); an inner corner has
			\(135° + 135° + 90° + 90° = 450°\), a defect of \(-90°\). The total is \(8 \times 90° - 8 \times 90° = 0°\), which is
			\(360° \times 0\), as it should be for a surface with \(\chi = 0\).
		</p>
	{/snippet}
</Exercise>

<Exercise title="Counting a triangulated surface" level={2}>
	<p>
		A closed surface is triangulated with \(V\) vertices, \(E\) edges and \(F\) triangles. Show that \(E = 3(V - \chi)\) and \(F = 2(V -
		\chi)\). Deduce that a triangulated torus needs at least 7 vertices, a projective plane at least 6, and a sphere at least 4.
	</p>
	{#snippet hint()}
		<p>Every triangle has 3 edges and every edge lies in 2 triangles, so \(3F = 2E\). And there are at most \(\binom{V}{2}\) edges.</p>
	{/snippet}
	{#snippet solution()}
		<p>
			From \(3F = 2E\) we get \(F = \tfrac23 E\), and \(\chi = V - E + \tfrac23 E = V - \tfrac13 E\), so \(E = 3(V - \chi)\) and \(F =
			2(V - \chi)\). Since an edge is determined by its two endpoints, \(E \le \binom{V}{2} = \tfrac{V(V-1)}{2}\). For the torus (\(\chi
			= 0\)): \(3V \le V(V-1)/2\) gives \(V - 1 \ge 6\), so \(V \ge 7\). For the projective plane (\(\chi = 1\)): \(3(V - 1) \le
			V(V-1)/2\) gives \(V \ge 6\). For the sphere (\(\chi = 2\)): \(E = 3(V - 2)\) and \(F = 2(V - 2)\). With \(V = 1\) or \(2\) there would be no triangle at all, and \(V = 3\) would need \(E = 3\) and \(F = 2\), two triangles with the same three corners. So \(V \ge 4\). All three bounds are attained, by the 7-vertex torus, the 6-vertex projective plane and the hollow
			tetrahedron.
		</p>
	{/snippet}
</Exercise>

<Exercise title="Five towns, ten roads" level={2}>
	<p>
		Five towns are each to be joined to each of the others by a road, on flat ground, with no crossings and no bridges. Show that this
		is impossible. (In graph language: the complete graph \(K_5\) cannot be drawn in the plane without crossings.)
	</p>
	{#snippet hint()}
		<p>
			A connected drawing in the plane has \(V - E + F = 2\) (counting the outside region as a face). Each face is bounded by at least 3
			edges.
		</p>
	{/snippet}
	{#snippet solution()}
		<p>
			Suppose it could be drawn. Then \(V = 5\), \(E = 10\), and Euler’s formula gives \(F = 2 - V + E = 7\). Each face is surrounded by
			at least 3 edges and each edge borders at most 2 faces, so \(3F \le 2E\), that is \(21 \le 20\), a contradiction. (In general this
			argument shows \(E \le 3V - 6\) for any crossing-free drawing with \(V \ge 3\), and \(K_5\) has \(10 > 9\).) On a torus the
			corresponding bound is \(E \le 3V\), and the seven-vertex torus shows that even \(K_7\), with \(21 = 3 \cdot 7\) edges, fits.
		</p>
	{/snippet}
</Exercise>

<Exercise title="Two tori, glued" level={2}>
	<p>
		Take two copies of the seven-vertex torus, remove one triangle from each, and glue the two surfaces together along the edges of the
		removed triangles. Compute \(V\), \(E\), \(F\) and \(\chi\) of the result, and say which surface it is.
	</p>
	{#snippet solution()}
		<p>
			Each torus has \((7, 21, 14)\). Removing a triangle from each leaves the vertices and edges, so the faces become \(13 + 13 = 26\).
			Gluing identifies the 3 vertices and 3 edges of one hole with those of the other: \(V = 7 + 7 - 3 = 11\) and \(E = 21 + 21 - 3 =
			39\). So \(\chi = 11 - 39 + 26 = -2\). The result is orientable (a connected sum of orientable surfaces always is), so by the classification it is the genus-2
			surface, in agreement with \(\chi(A \mathbin{\#} B) = 0 + 0 - 2\).
		</p>
	{/snippet}
</Exercise>

<Exercise title="Mystery surfaces" level={3}>
	<p>
		(a) A closed connected surface is triangulated with 10 vertices, 30 edges and 20 triangles, and its triangles cannot be oriented
		coherently. Which surface is it? (b) Another has 12 vertices, 42 edges and 28 triangles and is orientable. Which is it? (c) Could a
		closed surface be triangulated with 10 vertices, 31 edges and 20 triangles?
	</p>
	{#snippet solution()}
		<p>
			(a) \(\chi = 10 - 30 + 20 = 0\), non-orientable: the Klein bottle. (b) \(\chi = 12 - 42 + 28 = -2\), orientable: the genus-2
			surface. (c) No: in a triangulated closed surface \(3F = 2E\), but \(3 \cdot 20 = 60 \neq 62\).
		</p>
	{/snippet}
</Exercise>

<h2 id="summary">Summary</h2>

<Recap>
	<ul>
		<li>
			Euler’s polyhedron formula: \(V - E + F = 2\) for every polyhedron whose surface is homeomorphic to a sphere. For
			these, Descartes’s angle defects add up to \(720°\); for any closed polyhedral surface, to \(360° \times \chi\).
		</li>
		<li>
			Cauchy’s proof: remove a face and flatten (\(-1\)), triangulate (no change), remove triangles from the outside (no change), end
			with one triangle (\(1\)). The two-trees proof: \(E = (V - 1) + (F - 1)\).
		</li>
		<li>
			Splitting an edge, cutting a face, or putting a vertex in a face never changes \(V - E + F\). In general \(\chi = n_0 - n_1 + n_2 -
			\cdots\), and it depends only on the space: it is a topological invariant (proved with homology, in Part III).
		</li>
		<li>
			Tunnels break Euler’s formula: each one lowers \(\chi\) by 2, and the picture frame has \(\chi = 0\). Separate pieces add up, and
			faces must be disks.
		</li>
		<li>
			\(\chi(S^2) = 2\), \(\chi(T^2) = 0\), \(\chi(\RP^2) = 1\), \(\chi(\text{Klein bottle}) = 0\); \(\chi(\Sigma_g) = 2 - 2g\), \(\chi(N_k) = 2 - k\);
			\(\chi(A \mathbin{\#} B) = \chi(A) + \chi(B) - 2\).
		</li>
		<li>Two facts tell you which closed connected surface you have: whether it is orientable, and \(\chi\).</li>
		<li>For a graph, \(\chi = V - E\) = (number of pieces) − (number of independent loops).</li>
		<li>
			Coming in <Ref to="homology/homology-groups" />: \(\chi = b_0 - b_1 + b_2 - \cdots\). The alternating count of cells is an alternating
			count of holes.
		</li>
	</ul>
</Recap>

<h2 id="further-reading">Further reading</h2>

<FurtherReading items={reading} />

<style>
	.nowrap {
		white-space: nowrap;
	}
</style>
