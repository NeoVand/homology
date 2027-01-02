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
	import Notation from '$lib/components/prose/Notation.svelte';
	import Recap from '$lib/components/prose/Recap.svelte';
	import Exercise from '$lib/components/prose/Exercise.svelte';
	import Figure from '$lib/components/prose/Figure.svelte';
	import Term from '$lib/components/prose/Term.svelte';
	import Conjecture from '$lib/components/prose/Conjecture.svelte';
	import Ref from '$lib/components/prose/Ref.svelte';
	import FurtherReading from '$lib/components/prose/FurtherReading.svelte';
	import Cite from '$lib/components/prose/Cite.svelte';
	import CycleExplorer from '$lib/figures/homology/cycles-and-boundaries/CycleExplorer.svelte';
	import SpanningTree from '$lib/figures/homology/cycles-and-boundaries/SpanningTree.svelte';
	import FillIn from '$lib/figures/homology/cycles-and-boundaries/FillIn.svelte';
	import CutLoops from '$lib/figures/homology/cycles-and-boundaries/CutLoops.svelte';
	import TorusLoops from '$lib/figures/homology/cycles-and-boundaries/TorusLoops.svelte';
	import HomologousBand from '$lib/figures/homology/cycles-and-boundaries/HomologousBand.svelte';
	import SphereVoid from '$lib/figures/homology/cycles-and-boundaries/SphereVoid.svelte';
	import HoleGallery from '$lib/figures/homology/cycles-and-boundaries/HoleGallery.svelte';
	import LayFlat from '$lib/figures/homology/cycles-and-boundaries/LayFlat.svelte';
	import HolesByDimension from '$lib/figures/homology/cycles-and-boundaries/HolesByDimension.svelte';
</script>

<Epigraph author="Robert Ghrist" source="Barcodes: The Persistent Topology of Data (2008)">…a hole is a hole no matter how fragile or fine.</Epigraph>

<p class="lead">
	The Prelude gave you a slogan: <em>a hole is a loop that does not bound</em>. A slogan is easy to nod at. Now try to use it. How many holes does a T-shirt
	have? It has four openings, and the answer is not four. To count holes, and to be sure of the count, we need to know what may be called a loop, what it
	means for a loop to bound, and when two different loops have found the same hole. This chapter answers all three questions with pictures and a pencil.
</p>

<p>
	A hole is a strange kind of object: it is made of nothing. You cannot pick one up or weigh it. You know it is there only because of what surrounds it. So
	instead of pointing at holes, we will look at the <em>loops</em> that go around them, and ask one question of every loop: <em>is it the edge of
		something?</em> Draw a loop in pencil on a sheet of paper, and it is the edge of the patch of paper inside it. Now draw a loop on a flat metal washer,
	running once around the middle. The patch it ought to enclose has a piece missing, the hole itself, so the loop is the edge of no piece of the washer. A
	loop that is the edge of nothing is our witness that a hole is there.
</p>

<Ahead>
	<p>
		This chapter draws the central picture of homology: <strong>cycles</strong> (closed loops), <strong>boundaries</strong> (loops that are the edge of
		something filled in), and <strong>holes</strong> (cycles that are not boundaries). The next two chapters turn the picture into algebra.
		<Ref to="homology/chains" /> makes “the edge of” into an operation you can calculate with, the boundary operator \(\partial\), and
		<Ref to="homology/homology-groups" /> uses it to define the homology groups \(H_k\). Every definition there restates, in symbols, something you will see
		and play with here.
	</p>
</Ahead>

<h2 id="what-is-a-hole">What is a hole, really?</h2>

<p>
	Back in <Ref to="prelude/shape-of-a-question" /> we asked a question that sounds childish and is not: how many holes does a drinking straw have? The
	mathematician David Richeson opened a 2021 article in <em>Quanta Magazine</em> with it, alongside two other famous argument-starters: is Pluto a planet,
	and is a hot dog a sandwich? Those two, he noted, have people arguing yes or no. The straw question is worse: it produces confident answers of two, one,
	and even zero. The Prelude gave the verdict, one, by threading a necklace. In this chapter we find the reason, and the reason will work for shapes that no
	necklace can reach.
</p>

<p>Each answer has a reasonable story behind it.</p>
<ul>
	<li>
		<strong>Zero.</strong> Roll up a rectangle of paper and tape it: you have made a straw without punching anything. A hole, on this view, is something you
		cut out of a solid object, and nothing was cut.
	</li>
	<li><strong>Two.</strong> Look at the straw: there is an opening at the top and an opening at the bottom.</li>
	<li>
		<strong>One.</strong> There is one tunnel. The top and the bottom are two ends of the <em>same</em> hole, just as a road tunnel has two entrances but is
		one tunnel.
	</li>
</ul>

<p>
	Nobody here is confused about the straw. They are disagreeing about the <em>word</em>. Everyday English uses “hole” for several different things: a dent
	(a hole in the road), a tunnel (through a bead), an opening (the neck of a shirt), a puncture (in a tyre), a cavity (a bubble in bread). You cannot count
	with a word that means five things.
</p>

<p>
	Topologists side with the “one” camp, and they can say why. Bernhard Riemann, in the 1850s, counted holes by <em>cutting</em>: how many cuts can you make,
	each running from an edge to an edge, without the object falling into two pieces? <Cite k="riemann1857" /> Slit a straw from end to end and it opens into
	a flat sheet, still in one piece; any second cut across the sheet splits it. One cut, so one hole. Richeson’s article puts the payoff memorably:
</p>

<blockquote>
	“If you want a mathematical justification that a T-shirt and a pair of pants are different, you should turn to a topologist, not a geometer. The
	explanation: They have different numbers of holes.” <Cite k="richeson2021" />
</blockquote>

<p>
	By the end of this chapter you will be able to say how many each has (three for the shirt, two for the trousers) and, more interestingly, why the
	shirt’s <em>four</em> openings make only three holes. Figures 3.1.9 and 3.1.10 let you check it by hand.
</p>

<KeyIdea>
	<p>
		“Hole” is the word we want to explain; “loop” and “edge of” are words we can make exact. So we will never point at a hole. We will point at
		<strong>loops</strong> (and, in higher dimensions, at closed surfaces) and ask of each one whether it is the edge of something. The holes will reveal
		themselves as the loops that are the edge of nothing.
	</p>
</KeyIdea>

<p>
	To make “is it the edge of something?” into a question with a definite answer, we need shapes made of definite pieces. So we start where everything is as
	simple as possible: with graphs, which are built from dots and lines and nothing else.
</p>

<h2 id="loops-in-a-graph">Loops in a graph</h2>

<p>
	You met graphs at the end of the last chapter. A <dfn>graph</dfn> is a collection of dots, called <dfn>vertices</dfn>, together with lines, called
	<dfn>edges</dfn>, each joining two different vertices. In the language of <Ref to="topology/simplicial-complexes" />, it is a
	<Term t="simplicial-complex">simplicial complex</Term> with only vertices and edges, and nothing filled in. The graph we will play with is a little
	bow-tie with an arch on top, with eight vertices \(a, b, \dots, h\) and twelve edges. We name an edge by its two ends, so \(bc\) is the edge joining \(b\) and
	\(c\).
</p>

<p>
	What should a loop in a graph be? Put a pencil on a vertex, move along edges, and stop back where you started: that is a <dfn>closed walk</dfn>. For
	instance, \(a \to b \to c \to a\) runs around one of the triangles. But a walk carries baggage we do not want: a starting point, a direction, and the
	freedom to wander back and forth along the same edge. The walks \(a \to b \to c \to a\) and \(b \to c \to a \to b\) trace the same loop and only start at
	different places. A hole does not care where you begin to walk round it.
</p>

<p>
	So let us throw away the baggage and remember only <em>which edges a loop uses</em>. We will even forget how many times an edge is used, and in which
	direction: each edge is simply <em>in</em> or <em>out</em>. That is a deliberate simplification, and it has its price; the box “What counting mod 2
	forgets”, further on, is honest about it. For counting the holes of every shape in this chapter it is enough.
</p>

<h3>The parity test</h3>

<p>
	How can you tell from a mere set of edges that it closes up? Follow a closed walk that never reuses an edge, and watch any one vertex \(v\). Every time the
	walk arrives at \(v\) along one edge, it leaves along another. Arrivals and departures come in pairs, so the walk uses an <em>even</em> number of the edges
	at \(v\): zero if it never visits, two if it passes through once, four if it passes through twice, and so on. The starting vertex is no exception, because
	the first departure pairs up with the final arrival.
</p>

<Definition id="def-cycle" title="Degree, and cycles in a graph">
	<p>
		Let \(S\) be a set of edges of a graph. The <dfn>degree</dfn> of a vertex \(v\) in \(S\) is the number of edges of \(S\) that touch \(v\). A vertex of odd
		degree is a <dfn>loose end</dfn> of \(S\).
	</p>
	<p>
		A set of edges \(S\) is a <dfn>cycle</dfn> (more fully, a <em>1-cycle with coefficients mod 2</em>) if it has no loose ends: every vertex has even degree
		in \(S\).
	</p>
</Definition>

<p>
	Notice what this definition does <em>not</em> say. It does not ask for a walk, a starting point or a direction. It is a <strong>local</strong> test: you
	can check it one vertex at a time, without ever looking at the whole loop. And yet it captures a <strong>global</strong> property, that the loop closes. (You were promised this word on <Ref to="prelude/circle" hash="once-round">the pond</Ref>: the path
	that comes back to its beginning is a cycle.) Try it.
</p>

<Figure num="3.1.1" title="The parity test" hint="Tap edges to select · add face rims">
	<CycleExplorer />
	{#snippet caption()}
		Tap edges to choose a set \(S\). Vertices of odd degree, the loose ends, glow red. When nothing glows, \(S\) is a cycle. Can you find a cycle that is
		<em>not</em> a single circle? The “add a face rim” chips add the three or four edges around a face \(f_i\): watch what happens to an edge that is added
		twice.
	{/snippet}
</Figure>

<p>
	A few things you may have discovered. A single edge is not a cycle: it has two loose ends, one at each end. A path \(a \to b \to d\) has loose ends at its
	two endpoints, \(a\) and \(d\), and nowhere else, because the middle vertex \(b\) has degree 2. Close the path up with the edges \(dc\) and \(ca\) and the
	loose ends vanish. And there are cycles that are not single circles: choose the rims of both diamonds (\(ab, bd, dc, ca\) and \(de, eg, gf, fd\)) together.
	Every vertex on them has degree 2, except \(d\), which has degree 4. Four is even, so this “figure eight” passes the test.
</p>

<Question>
	<p>Is the empty set of edges a cycle?</p>
	<p>
		Yes. In the empty set every vertex has degree \(0\), which is even. It is a perfectly good cycle, the <em>zero cycle</em>, and we will need it just as
		arithmetic needs the number \(0\).
	</p>
</Question>

<History title="The bridges of Königsberg">
	<p>
		Leonhard Euler used the parity test before topology had a name. In 1736 he took up a puzzle from Königsberg: could anyone take a walk through the city
		crossing each of its seven bridges once and only once? He replaced the city by four land masses joined by seven bridges and noticed that a walker who
		passes through a land mass uses two of its bridges, one in and one out. So every land mass except the start and the finish must touch an even number of
		bridges, and a round trip needs all of them even. In Königsberg the counts were \(5, 3, 3, 3\): all odd. No such walk exists, round trip or not
		<Cite k="euler1741" />. Euler’s paper is often called the first paper of graph theory, and its central idea is our test for being a cycle. (You can take the walk yourself, in the city of 1735 and in the city of today: <Ref to="prelude/proofs" hash="bridges" />.)
	</p>
</History>

<p>
	Is the parity test too lax? Could some set of edges pass it without being made of closed loops? No. Euler claimed, and Carl Hierholzer proved (in a paper
	published in 1873, two years after his death), that every connected set of edges in which all degrees are even can be traced as a single closed walk using
	each edge once <Cite k="hierholzer1873" />; a modern proof takes half a page <Cite k="diestel2025" loc="Thm 1.8.1" />. So a nonempty cycle in our sense is
	always a union of one or more closed walks with no edge repeated. The parity definition loses nothing.
</p>

<h2 id="adding-cycles">Adding cycles: the cycle space</h2>

<p>
	Cycles can be combined. Lay two cycles \(A\) and \(B\) on top of each other. An edge used by only one of them is used once. An edge used by both is used
	twice, and since we only record whether an edge is used an odd or an even number of times, an edge used twice drops out. The result is the set of edges
	that lie in one of \(A\) and \(B\) but not in both.
</p>

<Definition id="def-symmetric-difference" title="Sum of edge sets (symmetric difference)">
	<p>
		For sets of edges \(A\) and \(B\), their <dfn>sum</dfn> \(A + B\) is the set of edges that belong to exactly one of them. This is the
		<Term t="symmetric-difference">symmetric difference</Term> of the two sets, also written \(A \mathbin{\triangle} B\). You have added sets like this before:
		it is the addition of vectors over \(\Z/2\) from <Ref to="foundations/linear-algebra" hash="vectors" />, with one switch for each edge.
	</p>
</Definition>

<Example title="Two triangles make a diamond">
	<p>
		In the bow-tie, \(f_1\) is the rim of one triangle, \(f_1 = \set{ab, bc, ca}\), and \(f_2 = \set{bc, cd, db}\) is the rim of the triangle next to it.
		They share the edge \(bc\). So
	</p>
	\[ f_1 + f_2 = \set{ab, ca, cd, db}, \]
	<p>
		the rim of the whole diamond. The shared edge cancelled. Press the chips \(+f_1\) and then \(+f_2\) in Figure 3.1.1 to watch it happen: the edge \(bc\)
		flashes and disappears.
	</p>
</Example>

<p>
	The diamond’s rim is again a cycle, and that was no luck: <strong>the sum of two cycles is always a cycle.</strong> To see why, watch one vertex \(v\).
	Suppose \(v\) has degree \(\alpha\) in \(A\) and degree \(\beta\) in \(B\), and that \(\gamma\) of the edges at \(v\) belong to both. In \(A + B\) the shared
	edges disappear from both counts, so the degree of \(v\) is
</p>
\[ \alpha + \beta - 2\gamma. \]
<p>
	If \(\alpha\) and \(\beta\) are even, so is this number. No loose ends are created. (Try it in the figure: add face rims in any combination, and you will
	never see a red vertex.)
</p>

<p>This addition obeys the rules you learnt at school, plus one that would get you marked wrong there:</p>
<ul>
	<li>\(A + B = B + A\) and \((A + B) + C = A + (B + C)\): the order and grouping do not matter;</li>
	<li>\(A + \varnothing = A\): adding the zero cycle changes nothing;</li>
	<li>\(A + A = \varnothing\): every cycle is its own opposite, because every edge of \(A\) is used twice.</li>
</ul>

<p>
	The strange last rule is ordinary arithmetic in the two-element number system \(\Z/2 = \set{0, 1}\), where \(1 + 1 = 0\): each edge is a switch, and
	flipping a switch twice leaves it where it was. All the rules together are those of a <Term t="vector-space">vector space</Term> over \(\Z/2\) (see
	<Ref to="foundations/linear-algebra" />; \(\Z/2\) is also written \(\F_2\)). Multiplying by a “scalar” is the simplest possible operation: \(0 \cdot A =
	\varnothing\) and \(1 \cdot A = A\). So the cycles of a graph form a vector space.
</p>

<Definition id="def-cycle-space" title="The cycle space">
	<p>
		The <dfn>cycle space</dfn> of a graph is the set of all its cycles, with the addition \(A + B\) above. It is a vector space over \(\Z/2\).
	</p>
</Definition>

<p>
	Every vector space has a dimension: the size of a <em>basis</em>, a list of elements from which everything can be built by adding, with no element of the
	list buildable from the others. In the bow-tie, the five face rims \(f_1, \dots, f_5\) form a basis. Every cycle is a sum of some of them, namely of the
	rims of the faces it encloses. The outer rim, for instance, is \(f_1 + f_2 + f_3 + f_4 + f_5\), because every inner edge lies on two faces and cancels. And
	no face rim can be built from the others, since each one has an edge on the outside that belongs to no other: \(ab\) for \(f_1\), \(cd\) for \(f_2\), and
	so on. (That five are enough to build <em>every</em> cycle is confirmed by a count further down: Kirchhoff’s formula gives \(12 - 8 + 1 = 5\).) So the cycle space of the bow-tie has dimension \(5\), and it contains \(2^5 = 32\) cycles, the empty one included: for each of the five faces,
	take its rim or leave it.
</p>

<p>
	A short detour, which you may skip; nothing later depends on it. Look at what the face rims do together with the outer rim: they use every edge exactly
	twice. An inner edge borders two faces, and an edge on the outside borders one face and the outside. Does every network in which each edge lies on
	some loop have a list of cycles with this property, even a network that cannot be drawn flat? For half a century this was one of the best-known open problems of graph theory, until the summer of 2026.
</p>

<Conjecture k="cycle-double-cover">
	<p>
		A cycle here can be read in this chapter’s sense, any set of edges with even degrees, since such a set always splits into simple loops. And a bridge here
		is an edge, not one of Königsberg’s. It must be excluded because no cycle can use it: removing it would leave its two ends in different pieces, so there
		is no way round from one end to the other.
	</p>
</Conjecture>

<Intuition>
	<p>
		Push the switch picture further: a set of edges is a pattern of switches turned on, and adding a cycle means <em>flipping</em> its switches. The
		cycles are the patterns with no loose ends, and they are closed under flipping: flip the switches of one cycle while another cycle is showing, and what
		you see is again a cycle.
	</p>
</Intuition>

<Warning title="What counting mod 2 forgets">
	<p>
		Recording each edge as merely “in” or “out” throws information away. Going twice around a loop gives \(A + A = \varnothing\), the same as not going at
		all; and our cycles cannot tell clockwise from anticlockwise. For counting the holes of this chapter’s shapes that loss is harmless, but it is a real
		loss. Some shapes (the Klein bottle and the projective plane among them) have a kind of twisting that only shows up when you remember directions and
		multiplicities. <Ref to="homology/chains" /> brings both back, with whole numbers as coefficients.
	</p>
</Warning>

<h2 id="counting-cycles">Trees, and how many cycles there are</h2>

<p>
	For the bow-tie we found a basis by looking at faces. But a graph need not be drawn in the plane, and then it has no faces to look at. You already know a
	count that works for every graph, from <Ref to="topology/euler-characteristic" />: choose a spanning tree, and count the edges it leaves out, because each
	of them closes one loop. What that chapter left open was the word <em>independent</em>. Now we have a meaning for it: no cycle on the list can be built
	from the others. With it, Kirchhoff’s formula becomes a theorem that we can prove.
</p>

<Definition id="def-tree" title="Trees and spanning trees">
	<p>
		A <dfn>tree</dfn> is a connected graph with no cycles other than the empty one. A <dfn>spanning tree</dfn> of a connected graph is a tree made of some
		of its edges that reaches every vertex.
	</p>
</Definition>

<p>Trees are the graphs with no holes at all. We need two facts about them.</p>

<p>
	First, <strong>a tree with \(V\) vertices has \(V - 1\) edges.</strong> This is the fact you met in the proof with two trees. Regrow the tree from a single
	vertex, one edge at a time; each new edge brings in one new vertex, so when all the vertices are there you have used \(V - 1\) edges. Could an edge of the
	tree have been missed? No: together with the path you grew between its two ends it would make a cycle, and a tree has none.
</p>

<p>
	Second, <strong>between any two vertices of a tree there is exactly one path.</strong> There is at least one because the tree is connected. There cannot
	be two. Two paths between the same vertices have the same two loose ends, so in their sum the loose ends cancel; if the paths were different, the sum would
	be a nonempty cycle.
</p>

<p>
	Every connected graph has a spanning tree, and a greedy recipe finds one: go through the edges one by one, keeping an edge whenever it joins two vertices
	not yet connected by kept edges. The kept edges reach everything, because an edge was refused only when its two ends were already joined. (Why the kept
	edges contain no cycle is a nice puzzle; the box after the proof below solves it.) Now look at an edge \(e\) that the tree leaves out. Its two ends are
	joined by one path in the tree, and that path together with \(e\) is a cycle.
</p>

<Definition id="def-fundamental-cycle" title="Fundamental cycles">
	<p>
		Fix a spanning tree of a connected graph. For each edge \(e\) not in the tree, the <dfn>fundamental cycle</dfn> \(C_e\) consists of \(e\) together with
		the tree path joining the two ends of \(e\).
	</p>
</Definition>

<Figure num="3.1.2" title="Trees and fundamental cycles" hint="Tap a numbered edge · switch to “Cut edges”">
	<SpanningTree />
	{#snippet caption()}
		A spanning tree (blue) reaches every vertex using \(V - 1 = 7\) edges. Each of the \(5\) edges it leaves out (dashed, numbered) closes up one fundamental
		cycle; tap one to see it. “Another spanning tree” changes which cycles you get, but never how many. In “Cut edges” mode, delete edges and watch the count
		\(E - V + c\), where \(c\) is the number of pieces: cutting an edge that lies on a loop removes a hole; cutting an edge that lies on no loop (a bridge) splits the graph instead.
	{/snippet}
</Figure>

<Theorem id="thm-kirchhoff" label="Theorem (Kirchhoff)">
	<p>
		The fundamental cycles of a spanning tree form a basis of the cycle space. Consequently a connected graph with \(V\) vertices and \(E\) edges has
		\(E - V + 1\) independent cycles, and a graph with \(c\) connected pieces has
	</p>
	\[ b_1 = E - V + c. \]
</Theorem>

<Proof>
	<p>
		<em>Independent.</em> Each fundamental cycle \(C_e\) contains only one edge outside the tree, namely \(e\) itself. If we add up several different
		fundamental cycles, their outside edges are all different, so none of them can cancel: the sum is not empty.
	</p>
	<p>
		<em>Spanning.</em> Take any cycle \(Z\), and add to it the fundamental cycle \(C_e\) of each outside edge \(e\) that \(Z\) contains. Call the result
		\(D\). Every outside edge of \(Z\) now appears twice and cancels, and the \(C_e\) bring in no other outside edges, so \(D\) uses only tree edges. But \(D\)
		is a sum of cycles, hence a cycle, and a tree has no nonempty cycles. So \(D = \varnothing\), which says that \(Z\) is the sum of those fundamental
		cycles.
	</p>
	<p>
		<em>Counting.</em> There is one fundamental cycle for each edge outside the tree, and the tree has \(V - 1\) edges, so there are \(E - (V - 1)\) of them.
		A graph with \(c\) pieces has a spanning tree in each piece, with \(V - c\) edges in total, which gives \(E - V + c\). (For the same theorem in a graph
		theory textbook, see <Cite k="diestel2025" loc="Thm 1.9.5" text />.)
	</p>
</Proof>

<Remark title="The step we took on trust">
	<p>
		Why do the edges kept by the greedy recipe contain no nonempty cycle? Take a nonempty set of edges in which every degree is even, and walk along it
		without reusing an edge. Whenever you enter a vertex other than your starting point, you have used an odd number of its edges, so at least one unused
		edge remains to leave by. You can only get stuck back where you started: the walk closes up into a loop. Now suppose all the loop’s edges were kept by
		the recipe, and look at the one it kept last. When that edge was considered, the rest of the loop already joined its two ends, so the recipe would have
		thrown it away. That is a contradiction, so the kept edges contain no nonempty cycle.
	</p>
</Remark>

<p>
	The number \(b_1\) is called the <dfn>first Betti number</dfn> of the graph (it also goes by the cycle rank or cyclomatic number); it is the number of
	independent holes. Its partner \(b_0 = c\), the number of connected pieces, is the zeroth Betti number. We will see in <a href="#every-dimension"
		>a later section</a
	> why the number of pieces deserves to sit in the same family as the number of holes. The complete definition of Betti numbers comes in <Ref
		to="homology/homology-groups"
	/>.
</p>

<History title="Kirchhoff’s loops" people="kirchhoff">
	<p>
		Gustav Kirchhoff was born in Königsberg, the city of Euler’s bridges, and was still a student there when, in 1845, he announced his laws for the currents
		in an electrical network. His voltage law gives one equation for every loop of wires. But a loop that is a sum of other loops gives an equation that is a
		sum of other equations, and so carries no new information. In 1847 he showed how to choose independent loops, just as we did: remove wires until no closed
		loop is left (what remains is a spanning tree), and let each removed wire close up its own loop <Cite k="kirchhoff1847" />. He never counted trees,
		although the theorem that counts them is often given his name <Cite k="kirby2016" />. Later, working with Robert Bunsen in Heidelberg, he read the
		chemistry of the sun’s atmosphere from the dark lines in its spectrum <Cite k="oconnor-robertson-kirchhoff" />.
	</p>
</History>

<p>
	Rearrange Kirchhoff’s formula and an old friend appears. Since \(b_1 = E - V + b_0\),
</p>
\[ V - E = b_0 - b_1. \]
<p>
	The left side is the <Term t="euler-characteristic">Euler characteristic</Term> of the graph: it counts the building blocks. The right side counts pieces
	and holes, features of the shape that do not depend on how it was built. You saw this equation in <Ref to="topology/euler-characteristic" />, where we
	reached it by adding one edge at a time. It is the Euler–Poincaré formula in the case of graphs. <Ref to="homology/homology-groups" />
	will prove the formula in every dimension. And once <Ref to="homology/invariance" /> has shown that holes belong to the shape and not to the way it was cut
	up, we shall know at last why \(V - E + F\) refuses to change.
</p>

<h2 id="filling-in">Filling in: cycles that bound</h2>

<p>
	In a graph every nonempty cycle goes round a hole, because nothing is filled in: there is only wire. Now we add the second ingredient of homology. Let us
	allow some triangles to be <em>filled</em>, like a membrane stretched across a frame. In the language of <Ref to="topology/simplicial-complexes" />, we are
	adding 2-simplices to the graph.
</p>

<p>
	Fill a triangle, and its three sides become the edge of something: the triangle itself. Fill several neighbouring triangles, and they form a region whose
	edge is its outer rim. Where two filled triangles meet, their shared side is <em>inside</em> the region and not on its rim. It is a side of two triangles,
	so it is used twice, and it cancels. So the rim of a region is the sum of the rims of its triangles, with the same addition as before.
</p>

<Definition id="def-boundary" title="Boundaries">
	<p>
		The <dfn>rim</dfn> of a set \(R\) of filled triangles is the set of edges that are sides of an odd number of triangles in \(R\). In other words, it is the
		sum of the rims of the triangles in \(R\). A cycle is a <dfn>boundary</dfn> if it is the rim of some set of filled triangles.
	</p>
</Definition>

<p>
	Every boundary is a cycle: the rim of a single triangle has no loose ends, and a sum of cycles is a cycle. (A rim is never ragged.) But the converse is
	false, and that is the whole point. Some cycles are the rim of nothing that is filled in.
</p>

<KeyIdea title="The definition of a hole">
	<p>
		<strong>A hole is a cycle that is not a boundary.</strong> In Jeremy Kun’s words: “The holes are all those cycles (loops) which don’t arise as the
		boundaries of higher-dimensional things.” <Cite k="kun2013" />
	</p>
</KeyIdea>

<p>
	This is the Prelude’s slogan, and now both of its words mean something you can check with a pencil. One question is still open: when do two such cycles
	count as <em>the same</em> hole? First, try the definition out.
</p>

<Figure num="3.1.3" title="Fill it in" hint="Tap edges to draw a loop · switch mode to fill triangles">
	<FillIn />
	{#snippet caption()}
		A patch of ten triangles, two of them empty (\(\hole{h_1}\) and \(\hole{h_2}\)). Draw a loop, or pick one. If every triangle inside the loop is filled,
		the loop is the rim of that teal region: a boundary. If it surrounds an empty triangle, it bounds nothing. Then switch mode, fill \(h_1\), and look at the
		same loop again.
	{/snippet}
</Figure>

<p>
	Spend a minute with Figure 3.1.3. The “small loop” runs around one filled triangle, and it glows teal: it is the boundary of that triangle. The “tight
	loop” runs around the empty triangle \(h_1\). No set of filled triangles has it as a rim, so it marks a hole. Now switch to filling mode, tap \(h_1\) to
	fill it, and look again. Same loop, new verdict: it has become a boundary. <strong>In a flat patch, filling in a triangle removes a hole,</strong> and
	emptying a triangle creates one. (On a closed surface the last triangle does something else, as we shall see with the sphere.)
</p>

<p>
	The figure also keeps count. With all its edges present, the patch has \(E - V + 1 = 19 - 10 + 1 = 10\) independent cycles, by Kirchhoff. Each filled
	triangle turns one of them into a boundary, and different triangles never conspire to make a rim vanish, because a nonempty region of a flat patch always
	has an edge. So with \(F\) triangles filled,
</p>
\[ \text{number of holes} = \underbrace{(E - V + 1)}_{\text{independent cycles}} - \underbrace{F}_{\text{independent boundaries}}. \]
<p>
	With eight triangles filled that makes \(10 - 8 = 2\), one hole for each empty triangle. And this is the shape of the general formula: <strong>holes =
		cycles minus boundaries</strong>, counted as dimensions. In <Ref to="homology/homology-groups" /> it becomes a precise statement about vector spaces.
</p>

<Warning title="Bounding depends on the space">
	<p>
		“Does this loop bound?” only makes sense once we say <em>bound what, inside which space</em>. The tight loop around \(h_1\) bounds nothing in the patch
		with \(h_1\) empty, but it bounds the triangle \(h_1\) once that is filled. The loop has not changed; the space around it has. When we say a cycle is a
		boundary, we always mean the rim of something that is part of the space.
	</p>
</Warning>

<h2 id="homologous">Homologous cycles: the same hole, seen twice</h2>

<p>
	In Figure 3.1.3, choose the “wider loop”. It also surrounds \(h_1\), but it encloses three filled triangles as well. Is it a different hole from the tight
	loop, or the same hole seen from further away? Intuition says the same hole, and the mathematics agrees. Add the two loops. Each edge they share cancels,
	and what is left is the rim of the three filled triangles between them. The two loops <em>together</em> bound a region, even though neither bounds alone.
</p>

<Definition id="def-homologous" title="Homologous cycles">
	<p>
		Two cycles \(z\) and \(z'\) are <dfn>homologous</dfn>, written \(z \sim z'\), if \(z + z'\) is a boundary. Picture it this way: together, the two cycles
		are the rim of a filled region. They sweep out a surface between them.
	</p>
</Definition>

<p>
	A cycle that is itself a boundary is homologous to the empty cycle, since \(z + \varnothing = z\); it is called <dfn>null-homologous</dfn>. (Later, when we
	calculate with whole numbers, the definition will read “\(z - z'\) is a boundary”. Mod 2 the sign makes no difference, because \(1 = -1\) in \(\Z/2\).)
</p>

<p>
	Being homologous is an <Term t="equivalence-relation">equivalence relation</Term> (see <Ref to="foundations/equivalence" />), and checking this is a pleasant
	exercise in the arithmetic of rims:
</p>
<ul>
	<li><em>Reflexive:</em> \(z + z = \varnothing\), the rim of the empty region. So \(z \sim z\).</li>
	<li><em>Symmetric:</em> \(z + z' = z' + z\). So \(z \sim z'\) implies \(z' \sim z\).</li>
	<li>
		<em>Transitive:</em> if \(z + z'\) is the rim of a region \(R\) and \(z' + z''\) is the rim of a region \(R'\), then adding gives \(z + z'' = (z + z') +
		(z' + z'')\), the rim of \(R + R'\). Rims add!
	</li>
</ul>

<History title="Riemann’s lemma">
	<p>
		Bernhard Riemann used that last argument long before anyone spoke of homology. In 1857 he was studying integrals along closed curves on a surface: such an
		integral vanishes when the curves form the complete boundary of a region. To show that his count of independent curves did not depend on which curves he
		chose, he needed a lemma. If curves \(A\) and \(B\) together bound one region, and \(A\) and \(C\) together bound another, then \(B\) and \(C\) together
		bound a third: the two regions added, with their overlap thrown away <Cite k="riemann1857" />. In modern terms, says Charles Weibel’s history of
		homological algebra, this is addition of cycles mod 2 <Cite k="weibel1999" />. In 1895 Henri Poincaré built a theory on the same idea, in every
		dimension, and called such a relation a <em>homology</em>. His cycles were not sets of edges but whole manifolds sitting inside a space, and a homology
		between them says that together they are the boundary of a manifold one dimension higher
		<Cite k="poincare1895" />.
	</p>
</History>

<p>
	So the cycles fall into classes, and two loops around the same hole lie in the same class. Declaring things equal when they differ by something we have
	decided to ignore: that is the <em>quotient</em> of <Ref to="foundations/equivalence" />, the first of the four ideas that run through this book. Here the
	thing we ignore is a boundary, and what <Ref to="homology/homology-groups" /> will call “cycles modulo boundaries” is nothing more than this.
</p>

<p>
	How many holes are there, then? Not one for each class. The patch of Figure 3.1.3 has two empty triangles, and besides the class of the loops that bound it
	has three more: round \(h_1\), round \(h_2\), and round both. (The “outer rim” is a loop of this last kind.) But a loop around two holes is not a third hole.
	It is homologous to the sum of a loop around the one and a loop around the other. What we count, therefore, is <em>independent</em> classes: <strong>the
		number of holes, \(b_1\), is the size of the largest list of cycles in which no sum of one or more of them is a boundary.</strong> For the patch that number is two, the count we found above.
</p>
<p>
	The two ways of counting always agree. To call boundaries nothing is to pass to a <Ref to="foundations/linear-algebra" hash="quotient-spaces">quotient space</Ref>: the space of cycles, with the space of boundaries blurred out. And in a quotient the dimensions subtract. So \(b_1\) is the number of independent cycles minus the number of independent boundaries.
</p>

<p>Here is the same idea in three dimensions, on the most famous object in the hole debate.</p>

<Figure num="3.1.4" title="Homologous loops on a straw" hint="Drag to rotate · play or scrub loop B · wiggle it">
	<HomologousBand />
	{#snippet caption()}
		Loops \(\cyc{A}\) and \(\cyc{B}\) both go once around a straw. Neither is the rim of anything on the straw, but together they are the rim of the teal band
		between them, so \(A \sim B\). Wiggle \(B\) or slide it: the band follows. Straighten it and slide it all the way to the top, and the two
		<em>ends</em> of the straw turn out to be homologous: one hole, seen from two ends.
	{/snippet}
</Figure>

<Intuition title="Sweeping">
	<p>
		If you can slide a loop across a surface into another loop, the slide sweeps out a band whose rim is the two loops, so they are homologous. That is a
		good first picture. But homology allows more than sliding: loops may also merge and split along the way. On a pair of trousers the waistband is
		homologous to the sum of the two cuffs, because the fabric of the trousers is a region whose rim is all three. And yet no single loop slides onto two.
	</p>
	<p>
		The same freedom separates <em>bounding</em> from <em>shrinking</em>. Sliding a loop sweeps out a band; shrinking it to a point sweeps out a disk;
		bounding allows any surface at all. So a loop that shrinks always bounds, but a loop that bounds need not shrink. Remember the band round the waist of the
		surface with two handles, in the Prelude: it is the edge of either half, so homology counts it as zero, and yet no pulling will shrink it, because
		whichever way it slides a handle is in the way. In <Ref to="homology/invariance" hash="hurewicz" /> you can try both kinds of filling on it.
	</p>
</Intuition>

<h2 id="sphere-and-torus">Loops on the sphere and on the torus</h2>

<p>
	Graphs and flat patches were our training ground. Now for surfaces. Imagine a surface finely <Term t="triangulation">triangulated</Term>, with every triangle
	filled: it is a surface, after all, not a skeleton of wires. Which loops bound?
</p>

<p>
	On the <strong>sphere</strong>, all of them. A loop of latitude is the rim of the cap above it, and also of the cap below it. (Mod 2 the two caps add up to
	the whole sphere, and the sphere has no rim at all: that will matter in a moment.) Wiggly loops, loops that cross themselves, sums of several loops: on the
	sphere, every cycle is a boundary. The sphere has no 1-dimensional holes: \(b_1 = 0\). (If you would like a proof, one is coming, as soon as
	we have looked at the torus.)
</p>

<Figure num="3.1.5" title="The sphere: every loop bounds" hint="Drag to rotate · choose what to look at">
	<SphereVoid />
	{#snippet caption()}
		A loop on the sphere bounds the cap on either side of it. Switch to “the whole sphere”: the surface itself has no rim, so it is a cycle of a new kind, and
		nothing in the sphere fills its inside. “Fill the inside” adds the solid ball, and the sphere becomes a boundary.
	{/snippet}
</Figure>

<p>
	The <strong>torus</strong>, the surface of a doughnut, is different. A small loop drawn on it bounds a little disk, just as on the sphere. But a
	<dfn>meridian</dfn>, a loop going once around the tube, bounds nothing: there is no region of the torus whose whole rim is that loop. Scissors will convince
	you. If a cycle is the rim of a region, then cutting along the cycle cuts the region off, and the surface falls apart. Cut a torus along a
	meridian, though, and it stays in one piece; it opens into a tube. Cut it along a <dfn>longitude</dfn>, a loop going once around the central hole, and again
	it stays in one piece.
</p>

<p>Try it out. Take the sphere first, where a piece always comes off, and then the torus. Count the pieces.</p>

<Figure num="3.1.6" title="Cut along the loop" hint="Choose a surface and a loop · cut · drag to rotate">
	<CutLoops />
	{#snippet caption()}
		On the sphere a piece always comes off, so every loop is the rim of something. On the torus the loop around the tube and the loop around the hole cut nothing off, not even both together. What is left is a flat sheet, and from that any further loop does cut a piece off.
	{/snippet}
</Figure>

<p>And these are loops that go around in both ways at once.</p>

<Figure num="3.1.7" title="Loops on a torus" hint="Drag to rotate · choose a loop · draw it, cut along it">
	<TorusLoops />
	{#snippet caption()}
		A small loop is the rim of a teal disk; it can shrink away. The meridian and the longitude bound nothing, and neither does any \((p, q)\) loop (going
		\(p\) times around the hole and \(q\) times around the tube) as long as \(p\) and \(q\) have no common factor. Turn on “cut along it”: for the small
		loop the disk lifts off, which makes two pieces, while along the others the torus stays in one piece and only opens. “Draw it” sends a single line
		on its way: it may stop, go back and try again, but it closes up only when all its turns are done. What happens for \((2, 2)\), and for \((3, 3)\)?
	{/snippet}
</Figure>

<p>
	What about the meridian and the longitude <em>together</em>? Are they homologous, two views of one hole like the two ends of the straw? The scissors answer
	this too. Cut along both at once (“Both” in Figure 3.1.6), and the torus opens into a single square, the very square it was glued from in <Ref to="topology/gluing" />. It is still
	one piece, so no region has been cut off, and the sum of the two loops is not a boundary. Neither is the diagonal \((1, 1)\) loop, which goes around the
	tube and around the hole at once and is homologous to that sum. So the meridian and the longitude are two independent holes.
</p>

<p>
	Could there be a third? The scissors say no: on the flat sheet that is left, every further loop cuts something off. And the last chapter lets us settle that by counting. Cut the torus into triangles, with \(V\) vertices, \(E\) edges and \(F\)
	triangles. By Kirchhoff there are \(E - V + 1\) independent cycles. The boundaries are built from the \(F\) rims of the triangles, and on a closed surface
	these rims are not quite independent: all of them together add up to nothing, because every edge is a side of two triangles. No smaller collection does that, because
	wherever a set of triangles stops, it has a rim. So the last rim is the sum of all the others and can be left out, while the \(F - 1\) that remain are independent. That makes \(F - 1\) independent boundaries, and
</p>
\[ b_1 = (E - V + 1) - (F - 1) = 2 - (V - E + F) = 2 - \chi. \]
<p>
	The torus has \(\chi(T^2) = 0\), so \(b_1(T^2) = 2\): two holes and no third. Nothing in this count was special to the torus. The sphere has
	\(\chi(S^2) = 2\), so \(b_1(S^2) = 0\), and that is the proof we owed you: on a sphere, however wild the loop, it bounds.
</p>

<p>
	Ask anyone how many holes a doughnut has and they will say one. Yet the swimming ring of the Prelude took two necklaces, and here they are again, as loops:
	one goes around the hole in the middle, the other around the tube. Because the surface is hollow, the loop round the tube has nothing to bound. In a solid
	doughnut a slice of dough would fill it. (The hollow itself is a different kind of hole, and we shall count it separately in a moment.)
</p>

<Warning title="b₁ is not the everyday number of holes">
	<p>
		A surface with \(g\) handles, that is, a surface of <Term t="genus-g-surface">genus</Term> \(g\) (see <Ref to="topology/manifolds" />), has
		\(\chi = 2 - 2g\), so our count gives \(b_1 = 2g\), not \(g\). Each handle carries two independent loops: one going around the handle, the way your fingers
		wrap around the handle of a mug, and one running along the handle and back through the body of the mug. A pretzel surface with three handles has
		\(b_1 = 6\). So is \(b_1\) “the number of holes”? Only if a hole means what we have made it mean: \(b_1\) is the number of cycles that are
		<em>independent once boundaries count as nothing</em>.
	</p>
</Warning>

<p>
	The torus loops in Figure 3.1.7 are drawn as smooth curves on a smooth surface, while our definitions are about edges and triangles. The two pictures agree:
	draw a fine triangulation on the torus, and any smooth loop can be nudged onto a nearby path of edges without changing which loops it is homologous to. And
	the answer does not depend on which triangulation you draw. That is one of the main theorems of <Ref to="homology/invariance" />.
</p>

<h2 id="every-dimension">Holes in every dimension</h2>

<p>
	Look again at the whole sphere in Figure 3.1.5. A loop on it always bounds. But the surface itself is a closed thing with no rim, and it surrounds an empty
	space. That empty space is a hole too, a hole of a different dimension, which no loop can detect: a loop is too thin to notice a cavity. To detect a cavity
	you need a surface that wraps around it.
</p>

<p>
	Everything we have done generalises by raising the dimension of the pieces by one. A set of triangles can have <em>loose edges</em>: edges that are sides
	of an odd number of its triangles. A single triangle has three loose edges; two triangles sharing a side have four. A set of triangles with no loose edges
	closes up like a surface without an edge. The four faces of a hollow tetrahedron do this, for example, and so do the eight faces of an octahedron.
</p>

<Definition id="def-k-cycle" title="Cycles, boundaries and holes in each dimension">
	<p>
		A <dfn>2-cycle</dfn> is a set of triangles in which every edge is a side of an even number of them: no loose edges. A <dfn>2-boundary</dfn> is the
		outer skin of a set of filled solid tetrahedra: the triangles that are faces of an odd number of them. A <dfn>void</dfn>, or 2-dimensional hole, is a
		2-cycle that is not a 2-boundary.
	</p>
	<p>
		In general, a <dfn>\(k\)-cycle</dfn> is a collection of \(k\)-dimensional pieces with no loose \((k-1)\)-dimensional pieces, a \(k\)-boundary is the rim of a
		collection of filled \((k+1)\)-dimensional pieces, and a \(k\)-dimensional hole is a \(k\)-cycle that is not a \(k\)-boundary.
	</p>
</Definition>

<p>
	The hollow sphere is a 2-cycle that is not a boundary, because the solid ball inside is not part of it: the sphere has one void, \(b_2 = 1\). Fill in the
	ball and the void disappears, just as filling the triangle \(h_1\) removed a hole of the patch. The surface of a torus also encloses a void, the air in an
	inner tube, so \(b_2(T^2) = 1\) as well. An answer on Math StackExchange puts it memorably: \(b_2\) counts the separate plugs you would need to inflate the
	object <Cite k="mse40151" />. That is one half of Daniel Tubbenhauer’s “necklaces and plugs” test from <Ref to="prelude/shape-of-a-question" />
	<Cite k="tubbenhauer2021" />, and the necklaces were the other half. The swimming ring’s \(1, 2, 1\) is now complete, apart from its first number.
</p>

<p>
	What about dimension zero? The pieces are now single points, and a single point has no edge at all, so every set of points counts as a 0-cycle. A set of
	points is a 0-boundary if it is the set of loose ends of some set of edges. The two ends of a path from \(p\) to \(q\) form the pair \(\set{p, q}\), so
	<strong>two points bound exactly when a path joins them</strong>. Two points in different pieces of a space bound nothing: in that sense the gap between the
	pieces is a 0-dimensional hole.
</p>

<p>
	But careful with the count, as the last chapter warned. A single point bounds nothing either, since loose ends never come alone. So even a space in one piece has \(b_0 = 1\), without
	any gap. What \(b_0\) counts is the pieces, \(b_0 = c\), one more than the number of gaps between them. (The last exercise of this chapter proves it, and
	<Ref to="homology/homology-groups" /> shows how to trim the extra 1.) So the number of pieces belongs to the same family as the number of holes: it is the
	same question, asked of points instead of loops.
</p>

<Figure num="3.1.8" title="Holes in dimensions 0, 1 and 2" hint="Drag to turn">
	<HolesByDimension />
	{#snippet caption()}
		Dimension 0: \(p\) and \(q\) lie in different pieces, so no path has them as its ends; \(b_0\) counts the pieces. Dimension 1: a loop around an empty
		disk. Dimension 2: a closed surface around an empty ball. In each dimension a hole is detected by a cycle (gold) that is not the rim of anything in the
		space.
	{/snippet}
</Figure>

<p>
	Here are the Betti numbers of the shapes we have met. You can check almost every entry with the reasoning of this chapter; the straw, the trousers and the
	T-shirt have their turn in the next section. One thing we take on sight for now: nothing in the dough of a solid doughnut fills the loop around its hole.
</p>

<div class="table-wrap">
	<table>
		<thead>
			<tr><th>Shape</th><th class="m">\(b_0\)</th><th class="m">\(b_1\)</th><th class="m">\(b_2\)</th><th>In words</th></tr>
		</thead>
		<tbody>
			<tr><td>two points</td><td>2</td><td>0</td><td>0</td><td>two pieces</td></tr>
			<tr><td>circle (hollow triangle)</td><td>1</td><td>1</td><td>0</td><td>one loop that bounds nothing</td></tr>
			<tr><td>disk (filled triangle)</td><td>1</td><td>0</td><td>0</td><td>the loop is filled in</td></tr>
			<tr><td>the bow-tie graph</td><td>1</td><td>5</td><td>0</td><td>five face rims, a basis of the cycles</td></tr>
			<tr><td>straw (cylinder)</td><td>1</td><td>1</td><td>0</td><td>one hole, seen from both ends</td></tr>
			<tr><td>trousers</td><td>1</td><td>2</td><td>0</td><td>three rims; the waist is the sum of the cuffs</td></tr>
			<tr><td>T-shirt</td><td>1</td><td>3</td><td>0</td><td>four rims, any three independent</td></tr>
			<tr><td>sphere</td><td>1</td><td>0</td><td>1</td><td>every loop bounds; one void</td></tr>
			<tr><td>torus (surface)</td><td>1</td><td>2</td><td>1</td><td>meridian, longitude; one void</td></tr>
			<tr><td>solid torus (doughnut)</td><td>1</td><td>1</td><td>0</td><td>the meridian now bounds a slice</td></tr>
			<tr><td>surface of genus \(g\)</td><td>1</td><td>\(2g\)</td><td>1</td><td>two loops per handle</td></tr>
		</tbody>
	</table>
</div>

<h2 id="back-to-the-straw">Back to the straw</h2>

<p>
	Now we can finish the argument we began with. Figure 3.1.9 shows some everyday objects with their rims and loops. Select rims and ask the figure whether
	they bound.
</p>

<Figure num="3.1.9" title="How many holes?" hint="Choose an object · tap rims and loops · drag to turn">
	<HoleGallery />
	{#snippet caption()}
		Each opening of a straw, trousers or T-shirt has a rim, and every rim is a cycle that bounds nothing on its own. But all the rims of an object together
		are the whole edge of the fabric, so one rim is always the sum of the others. That single relation is why there is one fewer independent hole than
		openings.
	{/snippet}
</Figure>

<p>
	<strong>The straw.</strong> Here is the reason the Prelude left out. Take any region of the straw’s wall. Wherever the region stops in the middle of the
	wall, it has a piece of rim there. So if its rim is to lie on the two ends of the straw and nowhere else, the region may not stop anywhere: it is the whole
	wall, and then its rim is both ends. Hence neither end bounds alone, and the two together do. They are homologous, one hole seen from two ends, and
	\(b_1 = 1\). The “two” camp was counting rims; the “one” camp was counting homology classes. And the “zero” camp was answering a different question, how the
	straw was <em>made</em>. Homology looks only at the finished shape, and gives the same answer for a sheet of paper rolled into a tube and for a rod with a
	tunnel drilled through it.
</p>

<p>
	<strong>Trousers and T-shirts.</strong> Trousers have three openings, the waist and two cuffs, and the three rims together bound the fabric. So any one rim
	is homologous to the sum of the other two, and only two are independent: \(b_1 = 2\). A T-shirt has four openings, for the neck, the waist and two sleeves,
	and \(b_1 = 3\). So the numbers of holes are different, and there is Richeson’s justification that a shirt is not a pair of trousers. (It fits with
	the last chapter, which found \(\chi = -1\) for the trousers and \(\chi = -2\) for the T-shirt: both times that is \(b_0 - b_1\), with \(b_0 = 1\).)
	In general, a sphere with \(k\) disks removed has \(b_1 = k - 1\); an exercise in <Ref to="homology/exact-sequences" hash="exercises" /> proves it.
</p>

<p>
	If “one fewer” still feels like a bookkeeping trick, do it with your hands. Take hold of the waistband, imagine that the cloth stretches as far as you
	like, and pull it wide until the trousers lie flat on the table. Nothing has been cut and nothing glued. But where is the third opening now?
</p>

<Figure num="3.1.10" title="Lay it flat" hint="Choose an object · play or drag the slider · drag to rotate">
	<LayFlat />
	{#snippet caption()}
		One rim is pulled wide until the cloth is a flat disk. That rim has become the outer edge of the disk; the other openings are left as the holes in it. So
		a straw is a disk with one hole, trousers a disk with two and a T-shirt a disk with three.
	{/snippet}
</Figure>

<p>
	The waist was an opening like the others until we decided to stretch it. We could just as well have pulled a cuff wide, and then the waist would be one of
	the two holes. Which rim plays the outer edge is up to you; that one of them must is not. The relation \(\text{waist} \sim \text{left cuff} +
	\text{right cuff}\) says the same thing without having to choose. And a flat disk with two holes in it is an old acquaintance: it is the patch of Figure
	3.1.3 with its two empty triangles, where Kirchhoff’s count gave two holes. In the same way the straw, laid flat, is a patch with one empty triangle, and
	whatever loops you draw on it, the count says one.
</p>

<p>
	<strong>The mug.</strong> The rim of the cup bounds the inside surface of the cup, so the cavity you pour coffee into is a dent, not a hole. A ring drawn
	around the handle’s arm bounds a slice of solid ceramic. Only a loop going around the handle’s opening bounds nothing. One hole, then, like a solid
	doughnut, whose meridian bounds a slice of dough while its longitude bounds nothing. That is one half of the old joke that a topologist cannot tell a coffee
	mug from a doughnut. (The joke claims more: that one can be squashed into the other. Equal numbers of holes are evidence of that, not proof.)
</p>

<p>
	Homology does not declare the “two” camp wrong. They are counting something real: openings. What homology offers is a family of numbers \(b_0, b_1, b_2,
	\dots\), each with an exact definition, which do not change when the object is stretched or bent. That last claim, that Betti numbers are
	<em>invariants</em>, is not obvious at all, and it takes up much of <Ref to="homology/invariance" />.
</p>

<h2 id="what-comes-next">From pictures to algebra</h2>

<p>
	Most of this chapter was done by looking. Some shapes are too complicated to look at: a 7-vertex torus with every pair of vertices joined, a Klein
	bottle, a cloud of ten thousand data points. For these we need to turn the looking into algebra, and the next two chapters do it, item by item.
</p>

<div class="table-wrap">
	<table>
		<thead>
			<tr><th>In this chapter</th><th>Formalised as</th><th>Where</th></tr>
		</thead>
		<tbody>
			<tr><td>a set of edges or triangles</td><td>a chain; the chain group \(C_k\)</td><td>§3.2</td></tr>
			<tr><td>adding sets (shared pieces cancel)</td><td>addition in \(C_k(K;\Z/2)\)</td><td>§3.2</td></tr>
			<tr><td>loose ends; the rim of a region</td><td>the boundary operator \(\partial_k\colon C_k \to C_{k-1}\)</td><td>§3.2</td></tr>
			<tr><td>“a rim is never ragged”</td><td>\(\partial_{k-1} \circ \partial_k = 0\)</td><td>§3.2</td></tr>
			<tr><td>cycles; boundaries</td><td>\(Z_k = \ker \partial_k\); \(B_k = \im \partial_{k+1}\)</td><td>§3.2</td></tr>
			<tr><td>homologous cycles; holes</td><td>the homology group \(H_k = Z_k / B_k\)</td><td>§3.3</td></tr>
			<tr><td>holes = cycles minus boundaries</td><td>\(b_k = \dim Z_k - \dim B_k\)</td><td>§3.3</td></tr>
			<tr><td>directions and multiplicities</td><td>integer chains, orientation, signs, torsion</td><td>§3.2–3.4</td></tr>
		</tbody>
	</table>
</div>

<p>
	The line to remember is the fourth: the rim of a region never has loose ends. It is the reason every boundary is a cycle, the reason the quotient in
	\(H_k = Z_k / B_k\) makes sense, and, in Part IV, the reason the whole of cohomology works. The next chapter proves it, first by counting mod 2, then with
	signs.
</p>

<h2 id="exercises">Exercises</h2>

<Exercise level={1} title="Which sets are cycles?">
	<p>
		A square has vertices \(a, b, c, d\) and edges \(ab, bc, cd, da\), plus the diagonal \(ac\). Which of these edge sets are cycles? (i) \(\set{ab, bc,
		ca}\); (ii) \(\set{ab, bc, cd, da}\); (iii) \(\set{ab, bc, cd, da, ac}\); (iv) \(\set{ab, ac}\); (v) \(\varnothing\).
	</p>
	{#snippet hint()}
		<p>For each set, write down the degree of each of the four vertices.</p>
	{/snippet}
	{#snippet solution()}
		<p>
			(i) Degrees \(a{:}\,2, b{:}\,2, c{:}\,2, d{:}\,0\): a cycle (a triangle). (ii) All degrees \(2\): a cycle (the square). (iii) \(a\) and \(c\) have degree
			\(3\), so they are loose ends: not a cycle. (iv) \(a\) has degree \(2\), but \(b\) and \(c\) have degree \(1\): not a cycle. (v) All degrees \(0\): the
			zero cycle. Notice that (ii) \(=\) (i) \(+\) \(\set{ac, cd, da}\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={1} title="Counting with Kirchhoff">
	<p>
		Compute \(b_1 = E - V + c\) for: (a) the complete graph \(K_4\) (four vertices, every pair joined); (b) the edges of a cube; (c) two separate triangles;
		(d) a tree with \(10\) vertices; (e) the Königsberg bridge graph (four land masses, seven bridges; Kirchhoff’s count works for graphs with repeated edges
		too).
	</p>
	{#snippet solution()}
		<p>
			(a) \(6 - 4 + 1 = 3\). (b) \(12 - 8 + 1 = 5\). The rims of five of the six faces will do as a basis; the sixth rim is the sum of the other five, because
			the six rims of a cube add up to \(\varnothing\). (c) \(6 - 6 + 2 = 2\). (d) \(9 - 10 + 1 = 0\): trees have no holes. (e) \(7 - 4 + 1 = 4\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="All the cycles of K₄">
	<p>
		In <Ref to="topology/euler-characteristic" /> we said that \(K_4\) has seven different loops, but only three independent ones. Now you can see how these
		numbers fit together. By the previous exercise the cycle space of \(K_4\) has dimension \(3\), so it should contain \(2^3 = 8\) cycles. List them all, and
		check that the sum of any two is in your list.
	</p>
	{#snippet hint()}
		<p>Draw \(K_4\) as a triangle with a vertex in the middle joined to all three corners. Count triangles and squares.</p>
	{/snippet}
	{#snippet solution()}
		<p>
			With vertices \(1, 2, 3, 4\): the empty cycle; the four triangles \(\set{12, 23, 13}\), \(\set{12, 24, 14}\), \(\set{13, 34, 14}\), \(\set{23, 34, 24}\);
			and the three squares \(\set{12, 23, 34, 14}\), \(\set{12, 24, 34, 13}\), \(\set{13, 23, 24, 14}\). That is \(1 + 4 + 3 = 8\): the seven loops, and the
			empty cycle. For example, the first two triangles share the edge \(12\), and their sum is the square \(\set{23, 13, 24, 14}\). The sum of all four
			triangles is empty, because every edge lies on two of them.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Filling the square">
	<p>
		Return to the square with a diagonal from the first exercise, and fill the triangle \(abc\) but not \(acd\). Which of the cycles \(\set{ab, bc, ca}\), \(\set{ac,
		cd, da}\) and \(\set{ab, bc, cd, da}\) are boundaries? How many holes are there? Are the last two homologous?
	</p>
	{#snippet solution()}
		<p>
			\(\set{ab, bc, ca}\) is the rim of the filled triangle: a boundary. \(\set{ac, cd, da}\) is the rim of an empty triangle, and no set of filled triangles
			has it as a rim, so it is not a boundary. The square \(\set{ab, bc, cd, da}\) is not one either (the only filled triangle has a different rim). There is
			one hole: \(E - V + 1 - F = 5 - 4 + 1 - 1 = 1\). And yes, the square and \(\set{ac, cd, da}\) are homologous: their sum is \(\set{ab, bc, ca}\), the rim
			of the filled triangle between them.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Two equators of a torus">
	<p>
		On a torus, the <em>outer equator</em> is the longitude running around the outside, farthest from the central hole, and the <em>inner equator</em> runs
		around the inside, nearest the hole. Explain why they are homologous. Is either of them a boundary?
	</p>
	{#snippet solution()}
		<p>
			Together they are the rim of the upper half of the torus, the band of surface running over the top from the outer equator to the inner one. (They are
			also the rim of the lower half.) So they are homologous. Neither is a boundary: each is a longitude, and cutting along a single longitude leaves the
			torus in one piece.
		</p>
	{/snippet}
</Exercise>

<Exercise level={3} title="Openings and holes">
	<p>
		A sphere with \(k \geq 1\) small disks removed has \(k\) rims \(r_1, \dots, r_k\). Explain why \(r_1 + r_2 + \dots + r_k\) is a boundary, and why no
		smaller nonempty set of rims bounds. Conclude that the surface has \(b_1 = k - 1\). (You may take for granted that every cycle on it is homologous to a sum
		of rims.) What does this say about a disk (\(k = 1\))?
	</p>
	{#snippet hint()}
		<p>Which region of the surface has all the rims together as its edge? For the smaller sets, use the argument for the straw: where may a region stop? For the count, show that \(r_1, \dots, r_{k-1}\) are independent and that \(r_k\) is homologous to their sum.</p>
	{/snippet}
	{#snippet solution()}
		<p>
			The whole surface is a region, and its rim is the set of all its edge-circles: \(r_1 + \dots + r_k\). So that sum bounds. Now take any nonempty region
			whose rim is made of some of the \(r_i\). It stops nowhere in the middle of the surface, so it is the whole surface, and then its rim is all of them. So
			no smaller set of rims bounds.
		</p>
		<p>
			Since the sum of all the rims bounds, \(r_k \sim r_1 + \dots + r_{k-1}\): the last rim is homologous to the sum of the others, and
			\(r_1, \dots, r_{k-1}\) already account for all the rims, hence for all the cycles. They are independent, because no nonempty set of fewer than \(k\) rims
			bounds. So \(b_1 = k - 1\). For a disk, \(k = 1\): its single rim bounds the disk itself, and \(b_1 = 0\). (That every cycle is homologous to a sum of
			rims looks plausible in the pictures; <Ref to="homology/exact-sequences" /> supplies the proof.)
		</p>
	{/snippet}
</Exercise>

<Exercise level={3} title="Why b₀ counts pieces">
	<p>
		Call a set of vertices a 0-boundary if it is the set of loose ends of some set of edges. (a) Show that every 0-boundary has an even number of vertices in
		each connected piece. (b) Show that, conversely, any set of vertices with an even number in each piece is a 0-boundary. (c) Conclude that two sets of
		vertices are homologous exactly when they have the same parity in every piece, so that the classes are described by one bit per piece: \(b_0 = c\).
	</p>
	{#snippet hint()}
		<p>For (a), add up the degrees of all vertices of one piece. For (b), pair the chosen vertices up within each piece and join each pair by a path.</p>
	{/snippet}
	{#snippet solution()}
		<p>
			(a) Fix a set \(S\) of edges and a piece \(P\). The sum of the degrees in \(S\) of the vertices of \(P\) counts each edge of \(S\) inside \(P\) twice, so
			it is even. A sum of whole numbers is even only if an even number of them are odd: \(P\) contains an even number of loose ends.
		</p>
		<p>
			(b) Within each piece, pair the chosen vertices up and pick a path joining each pair. The sum of these paths (shared edges cancel) has its loose ends at
			the chosen vertices and nowhere else, because each path contributes loose ends at its two endpoints only.
		</p>
		<p>
			(c) Two sets \(X\) and \(Y\) are homologous when \(X + Y\) is a 0-boundary. By (a) and (b) that happens when \(X + Y\) has an even number of vertices in
			each piece, which means that \(X\) and \(Y\) have the same parity in each piece. So a class is determined by \(c\) independent bits, one for each piece,
			and \(b_0 = c\).
		</p>
	{/snippet}
</Exercise>

<h2 id="summary">Summary</h2>

<Recap>
	<ul>
		<li>“Hole” is an everyday word with many meanings. Homology does not define holes directly: it detects them by cycles that bound nothing.</li>
		<li>In a graph, a <strong>cycle</strong> (mod 2) is a set of edges with no loose ends: every vertex has even degree. A closed walk that repeats no edge gives a cycle, and every cycle is made of such walks (Euler, Hierholzer).</li>
		<li>Cycles add by <strong>symmetric difference</strong>: shared edges cancel. They form a vector space over \(\Z/2\), the cycle space.</li>
		<li>A spanning tree has \(V - 1\) edges; each edge it leaves out closes one <strong>fundamental cycle</strong>, and these form a basis. So \(b_1 = E - V + c\) (Kirchhoff), and \(V - E = b_0 - b_1\).</li>
		<li>Filling triangles creates <strong>boundaries</strong>: rims of filled regions. Every boundary is a cycle. <strong>A hole is a cycle that is not a boundary.</strong></li>
		<li>Two cycles are <strong>homologous</strong> if together they bound: their sum is a boundary. Homologous cycles count as the same hole, and \(b_1\) counts the cycles that are independent once boundaries count as nothing.</li>
		<li>On the sphere every loop bounds; on the torus the meridian, the longitude and their sum do not, and \(b_1(T^2) = 2\). A genus-\(g\) surface has \(b_1 = 2g\).</li>
		<li>The same story runs in every dimension: \(b_0\) counts pieces, \(b_1\) independent loops that bound nothing, \(b_2\) voids (closed surfaces around cavities).</li>
	</ul>
</Recap>

<h2 id="further-reading">Further reading</h2>

<FurtherReading
	items={[
		{
			title: 'Topology 101: The Hole Truth',
			author: 'David S. Richeson (Quanta Magazine, 2021)',
			url: 'https://www.quantamagazine.org/topology-101-how-mathematicians-study-holes-20210126/',
			note: 'The straw debate, Riemann’s cuts and Betti numbers, for a general audience. A perfect companion to the opening of this chapter.',
			kind: 'web',
			free: true
		},
		{
			title: 'How Mathematicians Use Homology to Make Sense of Topology',
			author: 'Kelsey Houston-Edwards (Quanta Magazine, 2021)',
			url: 'https://www.quantamagazine.org/how-mathematicians-use-homology-to-make-sense-of-topology-20210511/',
			note: 'Holes of different dimensions, with rubber bands and hollow balls, explained in pictures and no formulas.',
			kind: 'web',
			free: true
		},
		{
			title: 'Homology Theory — A Primer',
			author: 'Jeremy Kun (2013)',
			url: 'https://jeremykun.com/2013/04/03/homology-theory-a-primer/',
			note: 'A programmer’s introduction to cycles, boundaries and homology, with pictures; the source of the quotation in our key-idea box.',
			kind: 'web',
			free: true
		},
		{
			title: 'Algebraic Topology, Chapter 2: “The Idea of Homology”',
			author: 'Allen Hatcher (Cambridge, 2002)',
			url: 'https://pi.math.cornell.edu/~hatcher/AT/AT.pdf',
			note: 'Pages 98–102 tell this chapter’s story for a graph with two vertices and four edges, then glue in 2-cells and a 3-cell one at a time. Graduate level, but this opening is readable now.',
			kind: 'book',
			free: true
		},
		{
			title: 'What is…homology intuitively? Or: What is a hole?',
			author: 'Daniel Tubbenhauer (VisualMath, YouTube, 2021)',
			url: 'https://www.youtube.com/watch?v=QanLUNiqZW0',
			note: 'A short lecture over slides annotated live (the slides are free at dtubbenhauer.com/youtube.html): necklaces and plugs, chains on one triangle, and a loop around a hole in a subdivided triangle shrunk onto the hole one small triangle at a time. Pause on that slide.',
			kind: 'video',
			free: true
		},
		{
			title: 'You Could Have Invented Homology, Part 3: Boundaries & The Big Idea',
			author: 'Boarbarktree (David Farrell), YouTube, 2021',
			url: 'https://www.youtube.com/watch?v=j9JJJoTjIpY',
			note: 'Hand-animated and unhurried. The series stops before the formal definition, but this episode ends on the question this whole chapter asks: put the edge of a triangle into a space; can it be filled?',
			kind: 'video',
			free: true
		},
		{
			title: 'Graphs, Surfaces and Homology (3rd edition)',
			author: 'Peter Giblin (Cambridge, 2010)',
			url: 'https://doi.org/10.1017/CBO9780511779534',
			note: 'The classic undergraduate route from graphs (Chapter 1) to surfaces to homology, with a chapter on homology mod 2 and exercises throughout.',
			kind: 'book'
		},
		{
			title: 'Euler’s Formula and Graph Duality',
			author: '3Blue1Brown (Grant Sanderson)',
			url: 'https://www.3blue1brown.com/lessons/eulers-characteristic-formula',
			note: 'An animated proof of V − E + F = 2 for drawings in the plane, built from a spanning tree and a second tree in the dual graph: the same trees that gave us Kirchhoff’s count.',
			kind: 'video',
			free: true
		},
		{
			title: 'Hodge Laplacians on Graphs',
			author: 'Lek-Heng Lim (SIAM Review, 2020)',
			url: 'https://arxiv.org/abs/1507.05379',
			note: 'Cycles, boundaries and much more done “entirely in terms of graphs” with linear algebra. For later, after §3.4.',
			kind: 'paper',
			free: true
		},
		{
			title: 'Euler’s Gem',
			author: 'David S. Richeson (Princeton, 2008)',
			note: 'A popular history of V − E + F, from Euler and Königsberg to modern topology.',
			kind: 'book'
		}
	]}
/>

<style>
	/* table headers are upper-cased by the house style; keep math letters as written */
	th.m {
		text-transform: none;
		font-size: 0.95rem;
		letter-spacing: 0;
	}
</style>
