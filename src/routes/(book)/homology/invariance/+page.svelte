<script lang="ts">
	import Epigraph from '$lib/components/prose/Epigraph.svelte';
	import Ahead from '$lib/components/prose/Ahead.svelte';
	import Definition from '$lib/components/prose/Definition.svelte';
	import Theorem from '$lib/components/prose/Theorem.svelte';
	import Lemma from '$lib/components/prose/Lemma.svelte';
	import Corollary from '$lib/components/prose/Corollary.svelte';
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
	import Tone from '$lib/components/prose/Tone.svelte';
	import Term from '$lib/components/prose/Term.svelte';
	import Conjecture from '$lib/components/prose/Conjecture.svelte';
	import Ref from '$lib/components/prose/Ref.svelte';
	import FurtherReading from '$lib/components/prose/FurtherReading.svelte';
	import Cite from '$lib/components/prose/Cite.svelte';
	import HexagonMap from '$lib/figures/homology/invariance/HexagonMap.svelte';
	import ChainLadder from '$lib/figures/homology/invariance/ChainLadder.svelte';
	import SingularTriangle from '$lib/figures/homology/invariance/SingularTriangle.svelte';
	import ChopAndSlide from '$lib/figures/homology/invariance/ChopAndSlide.svelte';
	import MapOnFloor from '$lib/figures/homology/invariance/MapOnFloor.svelte';
	import PrismSweep from '$lib/figures/homology/invariance/PrismSweep.svelte';
	import PrismDiagram from '$lib/figures/homology/invariance/PrismDiagram.svelte';
	import BrouwerStir from '$lib/figures/homology/invariance/BrouwerStir.svelte';
	import GameStir from '$lib/figures/homology/invariance/GameStir.svelte';
	import DimensionPunctures from '$lib/figures/homology/invariance/DimensionPunctures.svelte';
	import DegreeHelix from '$lib/figures/homology/invariance/DegreeHelix.svelte';
	import HairyBall from '$lib/figures/homology/invariance/HairyBall.svelte';
	import CommutatorTorus from '$lib/figures/homology/invariance/CommutatorTorus.svelte';
	import JordanProbe from '$lib/figures/homology/invariance/JordanProbe.svelte';
	import TwoCuts from '$lib/figures/homology/invariance/TwoCuts.svelte';
	import FillTest from '$lib/figures/homology/invariance/FillTest.svelte';
</script>

<Epigraph author="Allen Hatcher" source="Algebraic Topology (2002), Chapter 2"
	>An interesting feature of homology that begins to emerge after one has worked with it for a while is that it is the basic properties of homology that are used most often, and not the actual definition itself.</Epigraph
>

<p class="lead">
	Stir a cup of coffee, gently or wildly, as you like, and let it settle. Is there a drop that ends up exactly where it started? Crumple a map of the room you are sitting in and drop it on the floor. Is there a point of the map lying exactly above the spot it depicts? Try to comb the fuzz of a tennis ball flat all over. Must there be a cowlick somewhere? These sound like questions for a physicist, a surveyor and a hairdresser. They are really questions about <em>continuous maps</em>, and homology answers all three: yes, yes, and yes.
</p>

<p>
	You have met the coffee before. In <Ref to="prelude/shape-of-a-question" /> we laid a rubber band along the rim of a flat disk of coffee, saw that on the bare rim it would have nowhere to go, and left it to homology to turn “nowhere to go” into a proof. This is the chapter that does it.
</p>

<p>
	It takes one new idea. Until now we have used homology like a census: take one space, count its holes, write down the groups. Now one space acts on another, through a map. A continuous map pushes cycles forward, so it carries holes to holes, and it does so by a <em>homomorphism</em> of homology groups. The rules for this are so rigid that fixed points must exist, certain combings cannot, and a line, a plane and space turn out to be different shapes.
</p>

<p>
	The same rules pay the debt of the last chapter. Two people may cut one doughnut into triangles in two different ways and feed our machine two different lists. We shall see that they get the same answer, because the answer belongs to the doughnut and not to the cutting. From then on we may say “the homology of the torus” without adding “as computed from this particular triangulation”.
</p>

<Ahead>
	<p>
		Maps are where homology starts paying its way. The next chapter, <Ref to="homology/exact-sequences" />, takes a space apart and uses the maps built here to keep track of the pieces. In Part IV the arrows turn round: the measurements of cohomology travel backwards along a map, from its target to its source. And a consistent translation of shapes and maps into groups and homomorphisms is what mathematicians call a <em>functor</em>; <Ref to="big-picture/categories" /> shows how far that one word reaches.
	</p>
</Ahead>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="maps-push-cycles">Maps push cycles forward</h2>

<p>
	Start with a post and two rubber bands. Loop the first once around the post. Pull the second, longer one twice around it, the way you double a rubber band round a bunch of pencils. Both bands are circles, so as spaces they are identical. What differs is the <em>way</em> each circle sits around the post: a map from the band to the circle around the post. The number “twice” is something that map does to a hole. This section makes that precise for the simplest kind of map there is, one that sends vertices to vertices.
</p>

<h3>Simplicial maps, remembered</h3>

<p>
	Recall from <Ref to="topology/simplicial-complexes" /> that a <Term t="simplicial-map">simplicial map</Term> \(f\colon K \to L\) between simplicial complexes is determined by what it does to vertices. Each vertex of \(K\) goes to a vertex of \(L\), subject to one rule: whenever \(v_0, \dots, v_k\) span a simplex of \(K\), their images \(f(v_0), \dots, f(v_k)\) must span a simplex of \(L\). The images are allowed to coincide.
</p>

<p>
	The points inside a simplex follow its corners: each one goes to the matching weighted average of the image vertices. So a simplicial map is continuous. It can squash a triangle onto an edge, or an edge onto a single vertex, but it never tears anything.
</p>

<p>
	Here is the example we will live with for a while. Let \(K\) be a <strong>hexagon</strong>: six vertices \(v_0, \dots, v_5\) joined in a ring by six edges. It is a triangulated circle. Let \(L\) be the <strong>hollow triangle</strong> from <Ref to="homology/homology-groups" />, with vertices \(0, 1, 2\) and three edges: another triangulated circle. Every pair of vertices of \(L\) spans an edge, so <em>any</em> way of labelling the hexagon’s vertices with \(0, 1, 2\) is a simplicial map. An edge whose ends get different labels lands on an edge of the triangle. An edge whose ends get the same label is squashed onto a single vertex.
</p>

<p>
	Label the hexagon \(0, 1, 2, 0, 1, 2\) as you go around. Walk once around the hexagon, and your image walks \(0 \to 1 \to 2 \to 0 \to 1 \to 2 \to 0\): twice around the triangle. This is the “wrap twice” map of Figure 2.5.10, and it is the rubber band wound twice. Now we teach algebra to see it.
</p>

<h3>What a simplicial map does to chains</h3>

<p>
	A chain is a formal sum of oriented simplices (<Ref to="homology/chains" />). Since \(f\) sends simplices to simplices, it should send chains to chains. On a single oriented simplex, apply \(f\) to its vertices:
</p>
\[ f_\#[v_0,\dots,v_k] \;=\; \begin{cases} [f(v_0),\dots,f(v_k)] & \text{if the } f(v_i) \text{ are distinct,}\\[2pt] 0 & \text{if two of them coincide.} \end{cases} \]
<p>
	A sum goes term by term: \(f_\#\bigl(\sum n_i \sigma_i\bigr) = \sum n_i\, f_\#(\sigma_i)\). The symbol \(f_\#\) is read “\(f\) sharp”. The sharp sign marks a map on <em>chains</em>, as opposed to the map \(f_*\) (“\(f\) lower star”) on homology that we are about to build.
</p>

<p>
	The second line is the real decision. When two vertices of a \(k\)-simplex land on the same point, the simplex is flattened into something of lower dimension, a <dfn>degenerate</dfn> simplex. A flattened triangle has no area left, so as a \(2\)-chain it should count for nothing. We send it to \(0\).
</p>

<p>
	The first line hides a little bookkeeping. The list \([f(v_0),\dots,f(v_k)]\) might not have its vertices in increasing order, which our convention for writing simplices demands. We put them in order with the rule from <Ref to="homology/chains" />: swapping two vertices of an oriented simplex changes its sign. For instance \([2,0] = -[0,2]\): an edge walked from \(2\) to \(0\) is the edge \([0,2]\) walked backwards.
</p>

<Example title="Wrapping the hexagon twice">
	<p>The \(1\)-cycle that walks once around the hexagon is</p>
	\[ z = [v_0v_1] + [v_1v_2] + [v_2v_3] + [v_3v_4] + [v_4v_5] - [v_0v_5]. \]
	<p>
		(The last edge is walked from \(v_5\) back to \(v_0\), against its orientation, hence the minus sign.) With the labels \(0,1,2,0,1,2\), the six edges go to
	</p>
	\[ [01],\quad [12],\quad [20] = -[02],\quad [01],\quad [12],\quad [02]. \]
	<p>Adding up, with the minus sign on the last term,</p>
	\[ f_\#(z) = [01] + [12] - [02] + [01] + [12] - [02] = 2\bigl([01] + [12] - [02]\bigr) = 2\,z', \]
	<p>where \(z' = [01] + [12] - [02]\) is the loop once around the triangle. The algebra has counted the winding for us.</p>
</Example>

<Figure num="3.5.1" title="Wrapping a hexagon around a triangle" hint="Click a vertex to change its image · hover an edge">
	<HexagonMap />
	{#snippet caption()}
		A simplicial map from the hexagon \(K\) to the hollow triangle \(L\). Each hexagon vertex is labelled with the triangle vertex it goes to. Gold edges step forwards around the triangle, rose edges step backwards, and dashed edges are squashed to a point (so \(f_\#\) sends them to \(0\)). The bead shows the map in motion. On homology, as we are about to see, \(f_*\) is multiplication by the net number of turns. A number like \(1 - 1 = 0\) beside an edge says that the image runs along it once each way. Try “There and back”: every step forwards is undone by a step backwards, and the image cycle is zero.
	{/snippet}
</Figure>

<Question>
	<p>
		Can you label the hexagon so that \(f_\#(z) = 3z'\)? And can you make \(f_\#(z) = 0\) while squashing <em>no</em> edge? Try both in the figure before reading on.
	</p>
	<p>
		<em>Answers.</em> Going three times around the triangle takes nine forward steps, but the hexagon has only six edges, so with this \(K\) the winding number lies between \(-2\) and \(2\). The labels \(0,1,0,1,0,1\) squash nothing and give \(f_\#(z) = 3[01] - 3[01] = 0\): the band just slides back and forth along one edge.
	</p>
</Question>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="induced-maps">Chain maps and induced maps</h2>

<p>
	So \(f_\#\) moves chains. Homology, however, is built from <em>cycles</em> modulo <em>boundaries</em>. For \(f_\#\) to move homology classes too, it must send cycles to cycles and boundaries to boundaries. Both facts follow from one identity: <strong>\(f_\#\) commutes with \(\partial\)</strong>. Taking the boundary and then applying \(f\) gives the same chain as applying \(f\) and then taking the boundary.
</p>

<p>
	Check it on one edge \(e = [v_0 v_1]\). Boundary first: \(\partial e = v_1 - v_0\), and then \(f_\#(v_1 - v_0) = f(v_1) - f(v_0)\). Map first: if \(f(v_0)\) comes before \(f(v_1)\), then \(f_\#e = [f(v_0) f(v_1)]\), whose boundary is \(f(v_1) - f(v_0)\). If they come the other way round, \(f_\# e = -[f(v_1) f(v_0)]\), whose boundary is \(-(f(v_0) - f(v_1)) = f(v_1) - f(v_0)\). Same answer either way.
</p>

<p>
	Now suppose the edge is squashed, so that \(f(v_0) = f(v_1)\). Then \(f_\#e = 0\) has boundary \(0\), and \(f_\#(\partial e) = f(v_1) - f(v_0) = 0\) as well. So sending a squashed edge to \(0\) fits. (Send it to a real edge instead, and that edge’s two ends would be left over.)
</p>

<Lemma id="lemma-commutes">
	{#snippet head()}Simplicial maps commute with \(\partial\){/snippet}
	<p>For a simplicial map \(f\colon K\to L\) and every \(k\): \(\;\partial_k \circ f_\# = f_\# \circ \partial_k\) as maps \(C_k(K) \to C_{k-1}(L)\).</p>
</Lemma>

<Proof>
	<p>
		It suffices to check one oriented simplex \(\sigma = [v_0,\dots,v_k]\). If the images \(f(v_i)\) are all different, \(f\) just renames the vertices, and the boundary formula \(\partial\sigma = \sum_i (-1)^i [v_0,\dots,\widehat{v_i},\dots,v_k]\) is renamed with it. The new vertices may no longer be in increasing order, but the formula does not need them to be: swapping two vertices changes the sign of \([v_0,\dots,v_k]\) and of the whole sum on the right alike (the second half of this was <Ref to="homology/chains" hash="exercises">an exercise</Ref>, “The boundary formula respects orientation”), so it holds for the vertices listed in any order.
	</p>
	<p>
		Now suppose two images coincide, \(f(v_i) = f(v_j)\) with \(i \lt j\). Then \(f_\#\sigma = 0\), so we must show \(f_\#(\partial\sigma) = 0\). Every face that keeps both \(v_i\) and \(v_j\) is squashed too, so it goes to \(0\). Only the two faces that drop \(v_i\) or drop \(v_j\) survive. They have the same image vertices, listed in two orders that differ by moving one vertex across \(j-1-i\) others. That move costs \(j-1-i\) swaps, so the images are equal up to the sign \((-1)^{j-1-i}\). Call the image of the face that drops \(v_j\) by the name \(\tau\); the other image is \((-1)^{j-1-i}\tau\). Signs multiply by <Ref to="prelude/remainders" hash="powers-of-minus-one">adding the exponents</Ref>. Together with their boundary signs \((-1)^i\) and \((-1)^j\), the two terms are \((-1)^i(-1)^{j-1-i}\tau + (-1)^j\tau = \bigl((-1)^{j-1} + (-1)^j\bigr)\tau = 0\). (If even more vertices coincide, both of those faces are squashed as well, and everything is \(0\).)
	</p>
</Proof>

<p>This property is all that homology ever needs from a map between chain groups, so it gets a name.</p>

<Definition id="def-chain-map">
	{#snippet head()}Chain map{/snippet}
	<p>
		Let \(C_\bullet\) and \(C'_\bullet\) be <Term t="chain-complex">chain complexes</Term>. A <dfn>chain map</dfn> \(\varphi\colon C_\bullet \to C'_\bullet\) is a homomorphism \(\varphi_k\colon C_k \to C'_k\) for every \(k\), such that
	</p>
	\[ \partial'_k \circ \varphi_k = \varphi_{k-1} \circ \partial_k \quad\text{for every } k. \]
</Definition>

<p>
	The bullet in \(C_\bullet\) is a placeholder meaning “the whole sequence of groups \(C_0, C_1, C_2, \dots\) together with its boundary maps”.
</p>

<p>
	The easiest way to <em>see</em> a chain map is as a ladder. The two chain complexes are the rails, the maps \(\varphi_k\) are the rungs, and the condition says that in every square of the ladder the two routes from the top-left corner to the bottom-right corner agree. It is a <em>commutative</em> diagram, like those of <Ref to="foundations/sets-and-functions" hash="diagrams" />: all roads lead to the same place. (There is no \(ab = ba\) in this use of the word.)
</p>

<Figure num="3.5.2" title="A chain map is a ladder" hint="Choose an example · tap a square">
	<ChainLadder />
	{#snippet caption()}
		The chain map \(f_\#\) joins the chain complex of \(K\) (top) to that of \(L\) (bottom). In each square, going across and then down (gold, \(f_\#\circ\partial\)) gives the same as going down and then across (teal, \(\partial\circ f_\#\)). Below, a single simplex is sent along both routes; its corners carry the labels of the vertices they go to. Watch the squashed simplices: the teal route gives \(0\) at once, the gold one only after a cancellation.
	{/snippet}
</Figure>

<Lemma id="lemma-cycles-to-cycles">
	{#snippet head()}Chain maps respect cycles and boundaries{/snippet}
	<p>A chain map sends cycles to cycles and boundaries to boundaries.</p>
</Lemma>

<Proof>
	<p>
		If \(z\) is a cycle, \(\partial z = 0\), then \(\partial(\varphi z) = \varphi(\partial z) = \varphi(0) = 0\), so \(\varphi z\) is a cycle. If \(b\) is a boundary, \(b = \partial c\), then \(\varphi b = \varphi(\partial c) = \partial(\varphi c)\) is the boundary of the chain \(\varphi c\).
	</p>
</Proof>

<Definition id="def-induced-map">
	{#snippet head()}The induced homomorphism \(f_*\){/snippet}
	<p>For a chain map \(\varphi\) (for instance \(\varphi = f_\#\)), define \(\varphi_*\colon H_k(C) \to H_k(C')\) by</p>
	\[ \varphi_*[z] = [\varphi z]. \]
	<p>For a map of spaces \(f\) we write \(f_*\) for \((f_\#)_*\) and call it the homomorphism <dfn>induced</dfn> by \(f\).</p>
</Definition>

<p>
	We defined \(\varphi_*\) by picking a cycle from a class, so we owe the check of <Ref to="foundations/equivalence" />: is it <Term t="well-defined">well defined</Term>? A homology class \([z]\) has many representatives, and the answer must not depend on which one we use. If \([z] = [z']\), then \(z - z' = \partial c\) for some chain \(c\). Applying \(\varphi\) gives \(\varphi z - \varphi z' = \varphi(\partial c) = \partial(\varphi c)\), a boundary, so \([\varphi z] = [\varphi z']\). And \(\varphi_*\) is a homomorphism because \(\varphi\) is one.
</p>

<p>In this language, the hexagon example says:</p>
\[ f_*\colon H_1(K) \cong \Z \;\longrightarrow\; H_1(L) \cong \Z, \qquad [z] \longmapsto 2[z'], \]
<p>
	that is, <strong>multiplication by \(2\)</strong>. The rubber band wound twice has become the number \(2\). In degree \(0\) the same map sends the class of a vertex \([v]\) to \([f(v)]\). Both complexes are connected, so that is the identity \(\Z \to \Z\).
</p>

<h3>Functoriality</h3>

<p>Two more facts take only a few lines to prove, and it is easy to miss how much they say.</p>

<Theorem id="thm-functoriality" label="Theorem (functoriality)">
	<p>For maps \(f\colon K \to L\) and \(g\colon L \to M\),</p>
	\[ (g\circ f)_* = g_* \circ f_* \qquad\text{and}\qquad (\id_K)_* = \id_{H_k(K)}. \]
</Theorem>

<Proof>
	<p>
		On chains, \((g\circ f)_\# = g_\# \circ f_\#\): both apply \(f\) and then \(g\) to the vertices of a simplex. If either step squashes the simplex, both sides give \(0\). Otherwise the sorting signs multiply, because sorting in two stages is the same as sorting once. The identity map renames nothing, so \((\id)_\# = \id\). Now pass to homology classes: \((g\circ f)_*[z] = [g_\# f_\# z] = g_*\bigl(f_*[z]\bigr)\).
	</p>
</Proof>

<KeyIdea>
	<p>
		Homology turns <strong>spaces into groups</strong> and <strong>maps into homomorphisms</strong>, and it respects composition and identities. A translation with these properties is called a <dfn>functor</dfn>. Think of a camera that photographs movements as well as objects, and never garbles the order of the movements. A question about continuous maps becomes a question about homomorphisms of abelian groups, and there it can often be settled by arithmetic.
	</p>
</KeyIdea>

<Corollary id="cor-iso">
	{#snippet head()}Isomorphic shapes, isomorphic homology{/snippet}
	<p>If \(f\colon K \to L\) has an inverse simplicial map \(g\), then \(f_*\colon H_k(K)\to H_k(L)\) is an isomorphism for every \(k\).</p>
</Corollary>

<Proof>
	<p>\(g_*\circ f_* = (g\circ f)_* = (\id_K)_* = \id\), and in the same way \(f_*\circ g_* = \id\). So \(g_*\) is an inverse for \(f_*\).</p>
</Proof>

<Warning>
	<p>
		The induced map remembers a lot, but not everything. Different maps can induce the same homomorphism: “there and back” and the constant map both induce \(0\) on \(H_1\). And \(f_*\) can be an isomorphism without \(f\) being anything like a homeomorphism: the inclusion of the core circle into an annulus, as Section 4 will show, induces isomorphisms on all homology groups.
	</p>
</Warning>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="singular-homology">Singular homology: any space, any map</h2>

<p>
	Two weaknesses have been hiding in everything so far. The first: simplicial maps are rare. A typical continuous map between two triangulated spaces sends vertices to points that are not vertices, and edges to wiggly curves that cross many triangles.
</p>

<p>
	The second is the debt of the last chapter: our homology groups were computed from a <em>chosen</em> triangulation. We have computed the torus twice, once from \(54\) simplices and once from six cells, and the circle from three edges and from six, and the answers agreed every time. But a few agreeing examples are not a proof. Nothing we have said rules out some perverse triangulation of the torus, with a million triangles, that grows a third independent loop. What we want is a version of homology that
</p>
<ol>
	<li>is defined for <em>every</em> space, with no triangulation chosen;</li>
	<li>lets <em>every</em> continuous map induce homomorphisms, functorially;</li>
	<li>agrees with everything we have already computed.</li>
</ol>
<p>
	You could have invented it yourself. What can we do with an arbitrary space, when there are no triangles in sight? We can map things into it. So probe the space with test shapes. The simplest are simplices, and a simplex comes with its faces built in. Let an \(n\)-chain be a formal sum once more, this time of continuous maps \(\Delta^n\to X\): crumpled simplices, as many as you like. And let the boundary be “restrict to the faces, with alternating signs”. That is the whole definition. (David Farrell’s video series <em>You Could Have Invented Homology</em> puts the programme on one slide: “Have: continuous functions. Study: continuous functions.”)
</p>

<p>This recipe is called singular homology, and it grants all three wishes, the third with the help of a theorem. The price is size.</p>

<p>
	Recall the standard \(n\)-simplex \(\Delta^n\): the point for \(n = 0\), a segment for \(n = 1\), a filled triangle for \(n = 2\), a solid tetrahedron for \(n = 3\), with vertices labelled \(e_0, \dots, e_n\).
</p>

<Definition id="def-singular">
	{#snippet head()}Singular simplices and singular homology{/snippet}
	<p>
		A <dfn>singular \(n\)-simplex</dfn> in a space \(X\) is any continuous map \(\sigma\colon \Delta^n \to X\). The group of <dfn>singular \(n\)-chains</dfn> \(C_n(X)\) consists of finite formal sums \(\sum_i n_i\sigma_i\) with integer coefficients. The boundary of a singular simplex is the alternating sum of its restrictions to the faces of \(\Delta^n\):
	</p>
	\[ \partial\sigma = \sum_{i=0}^{n} (-1)^i\, \sigma\big|_{[e_0,\dots,\widehat{e_i},\dots,e_n]}. \]
	<p>
		Here each face is identified with \(\Delta^{n-1}\) by keeping its vertices in order. The same cancellation as in <Ref to="homology/chains" /> gives \(\partial\circ\partial = 0\), and the <dfn>singular homology</dfn> of \(X\) is \(H_n(X) = \ker\partial_n / \im\partial_{n+1}\).
	</p>
</Definition>

<p>
	Why “singular”? In Hatcher’s words, the word is “used here to express the idea that σ need not be a nice embedding but can have ‘singularities’ where its image does not look at all like a simplex” <Cite k="hatcher2002" loc="§2.1" />. A singular triangle can be bent, folded over itself, squashed onto a curve, or collapsed to a single point. All that is required is continuity.
</p>

<Figure num="3.5.3" title="A singular triangle" hint="Drag the corners and the sides · try the presets">
	<SingularTriangle />
	{#snippet caption()}
		One singular \(2\)-simplex \(\sigma\colon\Delta^2\to X\). The small triangles drawn on \(\Delta^2\) show where each piece of it goes. However badly \(\sigma\) behaves, its boundary is the same three terms: the images of the three sides, with the signs \(+,-,+\). When \(\sigma\) is squashed onto a curve the sides lie on top of each other, but they are still three singular \(1\)-simplices.
	{/snippet}
</Figure>

<p>
	The definition is enormous. A singular \(1\)-simplex in the circle is <em>any</em> continuous path \([0,1] \to S^1\), and there are uncountably many of them, so \(C_1(S^1)\) is a free abelian group with uncountably many generators. Nobody computes the singular homology of a circle straight from the definition.
</p>

<p>
	What the size buys us is easy proofs. Functoriality is now automatic: a map \(f\colon X\to Y\) acts on singular simplices by composition, \(f_\#(\sigma) = f\circ\sigma\). No exceptions are needed for squashed simplices, because a squashed singular simplex is still a singular simplex. And \(f_\#\) commutes with \(\partial\) because restricting to a face commutes with composing with \(f\).
</p>

<Theorem id="thm-singular-simplicial" label="Theorem (simplicial = singular)">
	<p>
		If \(X\) is the geometric realisation of a simplicial complex \(K\), then the simplicial homology of \(K\) is isomorphic to the singular homology of \(X\): \(H_n^{\Delta}(K) \cong H_n(X)\) for all \(n\). In particular, any two triangulations of the same space have isomorphic homology.
	</p>
</Theorem>

<p>
	Why should you believe it? One direction is free. Each simplex of \(K\) <em>is</em> a continuous map \(\Delta^n \to X\), the one that lays the standard simplex onto it. So every simplicial chain is already a singular chain, and every simplicial cycle a singular cycle.
</p>

<p>
	The danger lies the other way. Singular homology has uncountably many extra cycles, wiggly loops and crumpled triangles that cross the triangulation any old way, and one of them might be a hole the triangulation cannot see. None is. Chop a singular cycle into small enough pieces, and each piece lies close to a single simplex. Slide each piece onto that simplex by a small homotopy, and you are left with a simplicial cycle in the same class. This is the simplicial approximation theorem of <Ref to="topology/simplicial-complexes" hash="barycentric-subdivision" />, put to work on cycles. The same trick, applied to a filling, shows that a simplicial cycle which bounds some crumpled chain also bounds a simplicial one. No hole is gained and none is lost.
</p>

<p>
	Making this precise is long rather than deep <Cite k="hatcher2002" loc="Thm 2.27" />. For now we borrow the theorem; <Ref to="homology/exact-sequences" hash="cellular-homology" /> repays the loan with a proof by another road. In the simplest case, though, you can watch the chopping and sliding happen.
</p>

<Figure num="3.5.4" title="Chop and slide" hint="Play or scrub · take another loop">
	<ChopAndSlide />
	{#snippet caption()}
		A singular \(1\)-cycle, a wiggly loop, in a ring that has been cut into triangles. The hollow dots chop it into pieces, each with its own nearest corner. Then every point slides towards the nearest corner of the triangle it is in. This is a homotopy, and no point ever leaves its triangle. In the end the loop lies along the edges (a last tiny nudge puts it exactly on them): it has become a simplicial cycle. Its homology class is the old one, because a homotopy, as the next section shows, cannot change the class. A loop round the hole ends as a cycle round the hole; one that does not go round it ends as a boundary.
	{/snippet}
</Figure>

<p>
	Now look at what the theorem buys. The definition of singular homology mentions nothing but the space \(X\) and continuous maps into it. No choices are made, so there is nothing to depend on: it is a property of \(X\) alone. (And a homeomorphism, which has a continuous inverse, induces isomorphisms on it, by the argument of Section 2 word for word.) The theorem says that every triangulation of \(X\) computes this one choice-free answer. Two triangulations of the torus agree, not because anyone compared them, but because both are computing the same thing.
</p>

<Figure id="fig-two-cuts" num="3.5.5" title="One torus, two cuttings" hint="Cut either of them another way · drag to turn both">
	<TwoCuts />
	{#snippet caption()}
		Two people cut the same torus into triangles, and neither asks the other. Below each torus stand its numbers of vertices, edges and triangles, and the homology that the matrices of <Ref to="homology/computing" /> give for exactly that list. Cut as often as you like: the first three numbers change every time, the groups never do.
	{/snippet}
</Figure>

<p>
	So the debt of the last chapter is paid, if with money borrowed from the next one. From now on \(H_n(X)\) means singular homology, and we may <em>compute</em> it from any triangulation we like, as in <Ref to="homology/computing" />, or from a cell structure, as in <Ref to="homology/exact-sequences" />.
</p>

<Example title="Two computations straight from the definition">
	<p>
		<strong>\(H_0\) counts path components.</strong> A singular \(0\)-simplex is just a point of \(X\). A singular \(1\)-simplex is a path \(\gamma\), and \(\partial\gamma = \gamma(1) - \gamma(0)\). So two points joined by a path are homologous. Points in different path components are not: \(\partial\gamma\) takes away one point and adds another in the same component, so no boundary can change the total of the coefficients in any component. Hence \(H_0(X)\) is the free abelian group with one generator for each path component of \(X\).
	</p>
	<p>
		<strong>The homology of a point.</strong> If \(X\) is a single point, there is exactly one singular \(n\)-simplex \(\sigma_n\) in every dimension: the constant map. Its boundary has \(n+1\) terms, all equal to \(\sigma_{n-1}\), with alternating signs. They cancel completely when \(n\) is odd and leave one copy when \(n\) is even (and \(n \gt 0\)). So the chain complex is
	</p>
	\[ \cdots \xrightarrow{\ \cong\ } \Z \xrightarrow{\ 0\ } \Z \xrightarrow{\ \cong\ } \Z \xrightarrow{\ 0\ } \Z \to 0, \]
	<p>
		with \(\Z\) in every degree and the maps alternating between “isomorphism” and “zero”. Every group except the last is killed: \(H_0(\text{point}) = \Z\) and \(H_n(\text{point}) = 0\) for \(n \gt 0\). In reduced homology (<Ref to="homology/homology-groups" />) a point has nothing at all: \(\tilde H_n(\text{point}) = 0\) for every \(n\).
	</p>
</Example>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="homotopy-invariance">Homotopy invariance</h2>

<p>
	Recall from <Ref to="topology/homotopy" /> that two maps \(f, g\colon X \to Y\) are <Term t="homotopy">homotopic</Term>, written \(f\simeq g\), if one can be continuously deformed into the other: there is a continuous \(H\colon X \times [0,1] \to Y\) with \(H(x,0) = f(x)\) and \(H(x,1) = g(x)\). It is the <em>film</em> of that chapter: frame \(t\) is the map \(x \mapsto H(x,t)\), and the film starts at \(f\) and ends at \(g\).
</p>

<Theorem id="thm-homotopy-invariance" label="Theorem (homotopy invariance)">
	<p>If \(f \simeq g\colon X\to Y\), then \(f_* = g_*\colon H_n(X) \to H_n(Y)\) for every \(n\).</p>
</Theorem>

<p>
	Here is the idea. Take a cycle \(z\) in \(X\), and picture a loop. Under \(f\) it becomes the loop \(f_\#(z)\), and under \(g\) the loop \(g_\#(z)\). As the film plays, the loop slides from one to the other and sweeps out a tube. That tube is a \(2\)-chain; call it \(P(z)\). The boundary of a tube is its two ends, so
</p>
\[ \partial P(z) = g_\#(z) - f_\#(z). \]
<p>The two image cycles differ by a boundary. They are homologous, so \(f_*[z] = g_*[z]\).</p>

<Figure num="3.5.6" title="A homotopy sweeps out a prism" hint="Play or scrub the homotopy · drag to rotate">
	<PrismSweep />
	{#snippet caption()}
		A loop on a torus slides and ripples along a homotopy. The swept band (violet) is the chain \(P(z)\). Its boundary is the final loop \(g_\#(z)\) (teal) minus the initial loop \(f_\#(z)\) (gold), so the two loops are homologous.
	{/snippet}
</Figure>

<p>
	To turn this into a proof we must say which chain the tube is. We must also handle chains that are not cycles, whose tubes have <em>sides</em>. Start with a single edge \(\sigma\) in \(X\). As the film plays, the edge sweeps out a square. Call the bottom corners \(v_0, v_1\), where \(f\) puts the two ends of the edge, and the corners above them \(w_0, w_1\), where \(g\) puts them. A square is not a simplex, but a diagonal cuts it into two triangles. Take one minus the other:
</p>
\[ P(\sigma) = [v_0,w_0,w_1] - [v_0,v_1,w_1]. \]
<p>
	Now work out the boundary with the usual rule. The diagonal \([v_0,w_1]\) turns up twice, with opposite signs, and cancels. What remains is
</p>
\[ \partial P(\sigma) = [w_0,w_1] - [v_0,v_1] - \bigl([v_1,w_1] - [v_0,w_0]\bigr), \]
<p>
	the top, minus the bottom, minus the sides. And each side is a prism too, over an end of the edge: a point sweeps out nothing but the upright segment above it.
</p>

<Figure num="3.5.7" title="The prism operator, step by step" hint="Use the arrows or press play">
	<PrismDiagram />
	{#snippet caption()}
		Above an edge \(\sigma\), the prism is a square cut into two triangles. With their signs, both circulate the same way, so the diagonal they share cancels. What is left is top \(-\) bottom \(-\) sides. Above a cycle \(z\) the prisms form an annulus, and each side is shared by two neighbouring prisms with opposite signs. Only the two rims survive: \(\partial P(z) = g_\#z - f_\#z\).
	{/snippet}
</Figure>

<p>
	In every dimension it goes the same way. The film sweeps a singular \(n\)-simplex \(\sigma\) into a <dfn>prism</dfn>, the map \(\Delta^n \times [0,1] \to Y\), \((p,t)\mapsto H(\sigma(p),t)\). Call the bottom vertices \(v_0,\dots,v_n\) and the top ones \(w_0,\dots,w_n\). The prism can be cut into \(n+1\) simplices of dimension \(n+1\), and we set
</p>
\[ P(\sigma) = \sum_{i=0}^{n} (-1)^i\, \bigl[v_0,\dots,v_i,\,w_i,\dots,w_n\bigr] \]
<p>
	(each bracket stands for the restriction of the prism map to that simplex). For \(n = 1\) these are the two triangles we have just met. The walls between neighbouring simplices cancel, as the diagonal did, and a careful count of signs leaves <Cite k="hatcher2002" loc="Thm 2.10" />
</p>
\[ \partial P(\sigma) \;=\; g_\#\sigma \;-\; f_\#\sigma \;-\; P(\partial\sigma). \]
<p>In words: the boundary of a prism is its top, minus its bottom, minus its sides, and the sides are the prisms over the boundary of \(\sigma\).</p>

<p>Rearranged, this formula says \(\partial P + P\partial = g_\# - f_\#\). Relations of this shape come up again and again, so they have a name.</p>

<Definition id="def-chain-homotopy">
	{#snippet head()}Chain homotopy{/snippet}
	<p>
		Two chain maps \(\varphi, \psi\colon C_\bullet \to C'_\bullet\) are <dfn>chain homotopic</dfn> if there are homomorphisms \(P\colon C_n \to C'_{n+1}\) (one for each \(n\)) with
	</p>
	\[ \partial P + P\partial = \psi - \varphi. \]
	<p>The maps \(P\) together are a <dfn>chain homotopy</dfn>. The prism is the example that gave it its name.</p>
</Definition>

<Lemma id="lemma-chain-homotopic">
	{#snippet head()}Chain homotopic maps agree on homology{/snippet}
	<p>If \(\varphi\) and \(\psi\) are chain homotopic, then \(\varphi_* = \psi_*\).</p>
</Lemma>

<Proof>
	<p>
		Let \(z\) be a cycle. Then \(\psi z - \varphi z = \partial(Pz) + P(\partial z) = \partial(Pz) + P(0) = \partial(Pz)\). The two images differ by a boundary, so \([\psi z] = [\varphi z]\). With \(\varphi = f_\#\), \(\psi = g_\#\) and the prisms for \(P\), this proves the theorem on homotopy invariance.
	</p>
</Proof>

<p>The theorem speaks of maps. For what it says about spaces, recall one more idea from <Ref to="topology/homotopy" />: a homotopy equivalence is a map that another map undoes, up to homotopy.</p>

<Corollary id="cor-he">
	{#snippet head()}Homotopy equivalent spaces have isomorphic homology{/snippet}
	<p>If \(f\colon X \to Y\) is a <Term t="homotopy-equivalence">homotopy equivalence</Term>, then \(f_*\colon H_n(X) \to H_n(Y)\) is an isomorphism for every \(n\).</p>
</Corollary>

<Proof>
	<p>
		By definition there is a map \(g\colon Y\to X\) with \(g\circ f\simeq \id_X\) and \(f\circ g \simeq \id_Y\). By functoriality and homotopy invariance, \(g_*\circ f_* = (g\circ f)_* = (\id_X)_* = \id\), and likewise \(f_*\circ g_* = \id\). So \(f_*\) has an inverse.
	</p>
</Proof>

<Example title="Homology for free">
	<ul>
		<li><strong>Contractible spaces</strong> (a disk, a solid ball, all of \(\R^n\), a tree, a cone) are homotopy equivalent to a point, so their homology is \(\Z\) in degree \(0\) and \(0\) elsewhere. Every reduced group vanishes.</li>
		<li>The <strong>annulus</strong> and the <strong>Möbius band</strong> deformation retract onto their core circles, so both have \(H_0 \cong H_1 \cong \Z\) and nothing else. (A drinking straw is an annulus too. That is the last word in the argument of the Prelude: one hole, whichever way you cut it up.)</li>
		<li>The <strong>punctured torus</strong> (a torus with a small disk removed) deformation retracts onto the wedge of two circles \(a\vee b\), so \(H_1 \cong \Z^2\) and \(H_2 = 0\). The torus itself had \(H_2\cong\Z\); punching the hole destroyed it.</li>
		<li>\(\R^n\setminus\{0\}\) deformation retracts onto the unit sphere \(S^{n-1}\) (slide each point along its ray), so it has the homology of \(S^{n-1}\). We will use this in Section 6.</li>
	</ul>
</Example>

<KeyIdea>
	<p>
		Put the two halves together. “Simplicial = singular” says that the triangulation does not matter. Homotopy invariance says more: squash the space, thicken it or shrink it, anything up to homotopy equivalence, and homology will not notice. A <Term t="homeomorphism">homeomorphism</Term> is in particular a homotopy equivalence. So <strong>homeomorphic spaces have isomorphic homology groups</strong>. Betti numbers and torsion belong to the space itself, not to the way we cut it into triangles.
	</p>
	<p>
		That is the promise made in <Ref to="homology/cycles-and-boundaries" />, now kept. It also explains at last why \(V - E + F\) refused to change in <Ref to="topology/euler-characteristic" />: it is an alternating sum of Betti numbers, and they belong to the shape.
	</p>
</KeyIdea>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="brouwer">First triumph: Brouwer’s fixed point theorem</h2>

<p>
	Watch how little of the definition the next two sections need. Brouwer’s theorem and the invariance of dimension use nothing but functoriality, homotopy invariance and the homology of spheres. That is what Hatcher meant, in the remark at the top of this chapter, by the basic properties being used more often than the definition itself.
</p>

<h3>Spheres are not contractible</h3>

<p>
	In <Ref to="homology/homology-groups" /> we computed that the hollow tetrahedron, a triangulated \(2\)-sphere, has \(H_2 \cong \Z\). Now we can do every sphere at once. The sphere \(S^n\) is a hollow \((n+1)\)-simplex, a solid one without its inside.
</p>

<p>
	The solid simplex is contractible, so all its reduced homology groups are zero. The hollow one has the same simplices except for the solid one itself, whose dimension is \(n+1\), so below degree \(n\) nothing changes and every group is still zero. In degree \(n\) the cycles are the same too. In the solid simplex every one of them is filled, and the only thing there to fill it is the solid itself; so the cycles are the multiples of a single one, the boundary of the solid. In the hollow simplex that filling is gone.
</p>

<p>
	So \(\tilde H_n(S^n) \cong \Z\), generated by the boundary of the missing solid, and \(\tilde H_k(S^n) = 0\) for \(k \ne n\). This holds for every \(n \ge 0\). (The next chapter finds the same answer in a second way.) The closed disk \(D^n\), on the other hand, is contractible, so all its reduced homology groups vanish. Homotopy invariance now gives:
</p>

<Corollary id="cor-spheres">
	{#snippet head()}Spheres are genuinely different{/snippet}
	<p>\(S^n\) is not contractible, and \(S^n\) is not homotopy equivalent to \(S^m\) when \(m\neq n\).</p>
</Corollary>

<p>
	These sound obvious. But try proving even the first one for \(S^2\) with bare hands: you would have to rule out every conceivable continuous way of shrinking the sphere to a point. Homology turns “every conceivable deformation” into one algebraic fact, \(\Z \neq 0\). (And the obvious-sounding \(S^2\) case is genuinely subtle: every <em>loop</em> on \(S^2\) can be shrunk, so the fundamental group cannot tell \(S^2\) from a point. We need \(H_2\).)
</p>

<p>
	A small debt of <Ref to="topology/simplicial-complexes" /> is paid on the way. No graph is homeomorphic to a sphere, because a graph has no triangles, and so it has no \(H_2\).
</p>

<h3>You cannot pull a drumskin onto its rim</h3>

<p>
	Back to the coffee. If no drop stayed put, said the Prelude, then the whole disk could be pushed out onto its rim while the rim itself stayed still. Such a push has a name. In a moment we shall see that for a disk there is none.
</p>

<Definition id="def-retraction">
	{#snippet head()}Retraction{/snippet}
	<p>
		If \(A\) is a subspace of \(X\), a <dfn>retraction</dfn> of \(X\) onto \(A\) is a continuous map \(r\colon X\to A\) that fixes every point of \(A\): \(r(a) = a\) for all \(a\in A\). Equivalently \(r\circ i = \id_A\), where \(i\colon A \to X\) is the inclusion.
	</p>
</Definition>

<Theorem id="thm-no-retraction" label="Theorem (no retraction)">
	<p>For \(n \ge 1\), there is no retraction of the disk \(D^n\) onto its boundary sphere \(S^{n-1}\).</p>
</Theorem>

<Proof>
	<p>Suppose \(r\colon D^n\to S^{n-1}\) were a retraction. Then the composite</p>
	\[ S^{n-1} \xrightarrow{\;i\;} D^n \xrightarrow{\;r\;} S^{n-1} \]
	<p>is the identity. Apply reduced homology in degree \(n-1\). (A map does not change the total of the coefficients of a \(0\)-chain, so it acts on reduced homology too.) By functoriality we get</p>
	\[ \underbrace{\tilde H_{n-1}(S^{n-1})}_{\cong\,\Z} \xrightarrow{\;i_*\;} \underbrace{\tilde H_{n-1}(D^n)}_{=\,0} \xrightarrow{\;r_*\;} \underbrace{\tilde H_{n-1}(S^{n-1})}_{\cong\,\Z}, \]
	<p>
		and the composite \(r_*\circ i_* = (r\circ i)_* = \id\) must be the identity of \(\Z\). But it passes through the zero group, so it sends everything to \(0\). The identity of \(\Z\) is not the zero map. So \(r\) cannot exist.
	</p>
</Proof>

<Intuition>
	<p>
		For \(n = 2\) this is the rubber band of the Prelude, told in algebra. The band on the rim is the generator of \(H_1(S^1)\). In the disk it shrinks to nothing, so \(i_*\) sends it to \(0\). Then \(r_*\) would have to bring it back from \(0\), and a homomorphism cannot do that.
	</p>
	<p>
		Or think of a drumskin stretched over its rim. A retraction would have to keep the rim fixed and move every point of the skin out onto the rim, continuously. Somewhere the skin would have to tear. For \(n = 1\) this is something you already believe: \(D^1\) is the interval \([-1,1]\), its “boundary sphere” \(S^0\) is the two endpoints, and a continuous map from an interval onto two points that fixes both ends would have to jump. Homology makes the argument work in every dimension.
	</p>
</Intuition>

<h3>Brouwer’s theorem</h3>

<Theorem id="thm-brouwer" label="Theorem (Brouwer’s fixed point theorem)">
	<p>Every continuous map \(f\colon D^n \to D^n\) has a <dfn>fixed point</dfn>: a point \(x\) with \(f(x) = x\).</p>
</Theorem>

<Proof>
	<p>
		Suppose, for contradiction, that \(f(x)\neq x\) for every \(x\). Here is the push. For each \(x\), draw the ray that starts at \(f(x)\) and passes through \(x\). Follow it until it leaves the disk, and call the exit point \(r(x)\). Three facts:
	</p>
	<ul>
		<li><strong>\(r(x)\) lies on the boundary sphere</strong>, by construction.</li>
		<li>
			<strong>\(r\) is continuous.</strong> Write \(u(x) = \dfrac{x - f(x)}{\abs{x - f(x)}}\) for the unit direction of the ray. It is continuous because \(f\) is and the denominator is never \(0\). So if \(x\) moves a little, the ray moves a little, and so does the point where it leaves the round ball. The only danger would be a ray without a direction, and that would need \(f(x) = x\), which we have excluded. (There is a formula too, if you like formulas: \(r(x) = x + t(x)\,u(x)\) with \(t(x) = -x\cdot u + \sqrt{(x\cdot u)^2 + 1 - \abs{x}^2}\). We shall not need it.)
		</li>
		<li><strong>\(r\) fixes the boundary.</strong> If \(x\) is already on the sphere, the ray from \(f(x)\), which lies in the disk, leaves the disk right there, at \(x\). So \(r(x) = x\).</li>
	</ul>
	<p>So \(r\) is a retraction of \(D^n\) onto \(S^{n-1}\), which the previous theorem says cannot exist. Therefore \(f\) has a fixed point.</p>
</Proof>

<Figure num="3.5.8" title="Stirring a disk" hint="Drag the gold handle · play the stirring · try the retraction view">
	<BrouwerStir />
	{#snippet caption()}
		A “stirring” map of the disk: swirl it, squeeze it, and slide its centre to the gold handle. Each point is coloured by the <em>direction</em> it moves (arrows), and darkened where it barely moves. Going once around the rim, the colours run once through the whole wheel, so somewhere inside they must all meet, at a fixed point (glowing). With strong stirring several fixed points appear. Each has a number, its <em>index</em>: how many times the colours run through the wheel as you walk once around it, with a sign for the direction. The indices always add up to \(1\). Turn on the retraction view: the rays from \(f(x)\) through \(x\) push the disk onto its rim, and near a fixed point they spin in every direction. That is where the would-be retraction tears.
	{/snippet}
</Figure>

<p>
	The colours in Figure 3.5.8 hold a second proof, for the flat disk, and all it needs is the <Term t="winding-number">winding number</Term> of <Ref to="topology/homotopy" />. Suppose \(f\) had no fixed point. Then at every point \(x\) of the disk there is a definite direction, the one from \(x\) to \(f(x)\), and it varies continuously. Walk once around the rim and watch it. It always points into the disk, never straight out. So we can swing it, at every point of the rim at once, round to the direction of the centre, without ever passing through “straight out”. The number of turns cannot jump on the way, and an arrow that always points to the centre turns once as you walk round. So your arrow has turned once too.
</p>

<p>
	Now shrink the walk. The number of turns is a whole number that varies continuously, so it stays \(1\). But around a tiny loop deep inside the disk the direction hardly changes at all, and the number of turns is \(0\). That is a contradiction, so \(f\) has a fixed point.
</p>

<Example title="Coffee, and a crumpled map">
	<p>
		<strong>Coffee.</strong> Idealise the coffee in your cup as a solid ball of liquid that moves continuously and stays in the cup. Compare where each drop started with where it ends up after any amount of stirring, and you have a continuous map \(D^3 \to D^3\). By Brouwer, some drop is exactly where it began. (Real coffee is made of molecules and can splash, so this is a theorem about the idealisation.)
	</p>
	<p>
		<strong>The crumpled map.</strong> Take a map of the room you are in, crumple it, and drop it on the floor. For each point \(p\) of the paper, look straight down to find the spot of the floor it lies above. Then find the point of the map that <em>depicts</em> that spot. This is a continuous function from the sheet of paper to itself. The paper is a rectangle, which is homeomorphic to a disk, so Brouwer applies: some point of the map lies exactly above the spot it depicts.
	</p>
</Example>

<p>
	If the map is not crumpled but lies flat, we can even see where that point is. The map shows the room; the room now has a map on its floor; so the map shows a smaller map, on which there is a smaller one still. All these copies close in on a single point, and that is the one.
</p>

<Figure num="3.5.9" title="A map of the room, on the floor of the room" hint="Drag the map · turn it · play to go closer">
	<MapOnFloor />
	{#snippet caption()}
		The paper map shows the room it lies in, itself included. Wherever you drop it, one point of the map lies exactly on the place it shows (the ring). For a flat map, smaller than the room, there is just one such point, and going from copy to copy finds it: this is the <em>contraction principle</em> at work. Brouwer’s theorem goes further. It also covers maps that are crumpled, folded or stretched, where nothing need close in on anything; it still promises a point, but gives no way to find it.
	{/snippet}
</Figure>

<Warning title="What Brouwer does not say">
	<ul>
		<li>It does not tell you <em>where</em> the fixed point is, or how to find it. The proof is by contradiction.</li>
		<li>It needs <strong>continuity</strong>. Cut a square down the middle and slide the two halves past each other, so that they trade places. No point stays put, but the map tears along the cut.</li>
		<li>It needs the <strong>disk</strong>, or a space homeomorphic to it (a square, a triangle, a solid cube). Rotating an annulus or a circle fixes nothing. On the <em>open</em> disk, the map \(x \mapsto \tfrac12(x + e_1)\) pulls everything halfway towards the boundary point \(e_1 = (1,0,\dots,0)\); its only candidate fixed point is \(e_1\) itself, which is not in the open disk.</li>
	</ul>
</Warning>

<History title="The topologist who disowned topology" people="brouwer">
	<p>
		L. E. J. Brouwer proved the fixed point theorem in every dimension in a burst of papers around 1910–1912, together with the invariance of dimension and the theory of degree we meet below <Cite k="brouwer1911,brouwer1911dim" />. The proof above is a later one, streamlined by homology <Cite k="hatcher2002" loc="Cor. 2.15" />.
	</p>
	<p>
		There is an irony here. Brouwer spent the rest of his career championing <em>intuitionism</em>, a philosophy of mathematics that rejects any proof of existence that does not show how to find the object. The proof above is of just that kind. Bartel van der Waerden, who heard him lecture in Amsterdam in the early 1920s, recalled that Brouwer never taught topology at all, only intuitionism, and seemed to judge his own greatest work false <Cite k="oconnor-robertson-brouwer" />. Dirk van Dalen’s biography tells the story of the topologist and the philosopher who shared one head <Cite k="vandalen2013" />.
	</p>
</History>

<h3 id="games">Every game has an equilibrium</h3>

<p>
	Brouwer’s theorem also settles a question about games. Two players have a few moves each, and both choose at the same moment. The rules say how much each of them wins for every pair of moves. A player may also <em>mix</em>: play one move with probability \(0.3\), say, and another with probability \(0.7\). One mixture for each player makes a <dfn>Nash equilibrium</dfn> if neither player can win more on average by changing only their own. In rock, paper, scissors no two definite moves are an equilibrium, because whoever did not win would rather have played something else. But if both play each of the three moves one time in three, neither can do better.
</p>

<p>
	Does every game have an equilibrium? Suppose, to keep things simple, that each player has two moves. Then a mixture is a number between \(0\) and \(1\), the probability of the first move, and a pair of mixtures is a point of a square. Now stir the square, as follows. At each point, work out for every move how much more its player would win by playing only that move than by playing the present mixture. Add that amount to the weight of the move (add nothing if the player would win less), and then shrink the two weights of each player in proportion until they add up to \(1\) again. The new weights depend continuously on the old ones. So this is a continuous map from the square to itself, and by Brouwer some point stays put.
</p>

<p>
	That point is an equilibrium. Look at one of the players. What a mixture wins is an average of what its moves win, so at least one of the moves it uses wins no more than the mixture does, and nothing was added to the weight of that one. If anything had been added to the other move, the shrinking would have made this weight smaller, and the point would have moved. So nothing was added at all: no move wins more than the present mixture, and then no other mixture does either, since it wins an average too. With more players or more moves the square becomes a solid of higher dimension. It is still homeomorphic to a closed disk, and the argument does not change <Cite k="nash1951" />.
</p>

<Figure num="3.5.10" title="A game stirs a square" hint="Drag the point with the arrow · choose a game · play the stirring">
	<GameStir />
	{#snippet caption()}
		Every point of the square is a pair of mixtures: \(p\) is how often the first player chooses their first move, and \(q\) is the same for the second player. The small table says what each of them wins, the first player in gold and the second in teal. The large point is yours, and the arrow shows where Nash’s map takes it, with the sums beside it. Play, and hundreds of points are stirred, again and again. The golden points are the equilibria. They are the only ones that stay put. A game can have more than one, as the meeting does, and an equilibrium need not be good for anybody: the two suspects would both win more if both stayed silent.
	{/snippet}
</Figure>

<History title="A proof at twenty-one" people="nash">
	<p>
		John Nash was twenty-one and a graduate student at Princeton when he wrote a two-page note with this theorem. Solomon Lefschetz, whose own fixed point theorem comes later in this chapter, passed it on to the National Academy of Sciences, which printed it <Cite k="nash1950" />. The proof in the note used a generalisation of Brouwer’s theorem by Shizuo Kakutani. A year later Nash published the argument above. He called it “a considerable improvement”, because it is based directly on Brouwer <Cite k="nash1951" />.
	</p>
	<p>
		In 1994 the theorem brought him the Nobel memorial prize in economics, together with John Harsanyi and Reinhard Selten. In 2015 he shared the Abel Prize with Louis Nirenberg, for his work on differential equations and geometry.
	</p>
</History>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="dimension-and-jordan">The shape of \(\R^n\): dimension and the Jordan curve</h2>

<h3>Is dimension a topological property?</h3>

<p>
	Surely a line, a plane and space are different shapes? As <em>sets</em> they are not. In 1877 Georg Cantor found a one-to-one correspondence between the points of a segment and the points of a square <Cite k="cantor1878" />. He wrote to his friend Richard Dedekind: “Je le vois, mais je ne le crois pas!” (I see it, but I don’t believe it.)
</p>

<p>
	Does continuity save us? Not in any obvious way. In 1890 Giuseppe Peano constructed a continuous curve that passes through every point of a filled square <Cite k="peano1890" />. Could some cleverer map be one-to-one, and continuous in both directions? Then counting coordinates would tell us nothing about shape. Brouwer settled the question in 1911 <Cite k="brouwer1911dim" />: there is no such map. With homology the proof takes one paragraph.
</p>

<Theorem id="thm-invariance-dimension" label="Theorem (invariance of dimension)">
	<p>If \(\R^m\) and \(\R^n\) are homeomorphic, then \(m = n\).</p>
</Theorem>

<Proof>
	<p>
		If one of \(m, n\) is \(0\), then that space is a single point, and the other must be too. So suppose \(m,n\geq 1\) and let \(h\colon \R^m \to \R^n\) be a homeomorphism. Remove a point: \(h\) restricts to a homeomorphism \(\R^m\setminus\{0\} \to \R^n\setminus\{h(0)\}\). By the examples of Section 4 these spaces are homotopy equivalent to \(S^{m-1}\) and \(S^{n-1}\). So \(S^{m-1}\) and \(S^{n-1}\) are homotopy equivalent, and their reduced homology groups agree in every degree. In degree \(m-1\) the first is \(\Z\), and the second is nonzero only in degree \(n-1\). Hence \(m-1 = n-1\), and \(m = n\).
	</p>
</Proof>

<Figure num="3.5.11" title="Puncture a line, a plane, a space" hint="Play or scrub · drag to turn">
	<DimensionPunctures />
	{#snippet caption()}
		Remove a point from \(\R^n\) and let every other point slide along its ray until its distance from the puncture is \(1\). What is left is a sphere \(S^{n-1}\) around the puncture: two points for a line, a circle for a plane, a \(2\)-sphere for space. Homology sees the dimension of that sphere, and hence the dimension of the space.
	{/snippet}
</Figure>

<History title="Dedekind’s conjecture" people="dedekind">
	<p>
		Richard Dedekind, the last doctoral student of Gauss, taught for over thirty years at the technical college of his home town, Brunswick. He lived there with his sister, who, like him, never married <Cite k="oconnor-robertson-dedekind" />.
	</p>
	<p>
		Cantor’s “I don’t believe it” was less a doubt about the result than a request to check the proof <Cite k="gouvea2011" />. Dedekind did more than check it. He found a gap in Cantor’s first version, which missed some points of the segment, and on 2 July he answered the paradox with a conjecture: a one-to-one correspondence between manifolds of different dimensions must be discontinuous throughout <Cite k="johnson1979" loc="pp. 134–142" />. That is, in essence, the theorem just proved. It waited thirty-four years for Brouwer.
	</p>
</History>

<Remark title="Local versions">
	<p>
		The same idea, applied near a single point, shows that a nonempty open subset of \(\R^m\) can only be homeomorphic to an open subset of \(\R^n\) if \(m = n\) <Cite k="hatcher2002" loc="Thm 2.26" />. This uses the <em>local homology</em> groups \(H_k(U, U\setminus\{x\})\), defined in <Ref to="homology/exact-sequences" hash="local-homology" />, which are \(\Z\) for \(k = m\) and \(0\) otherwise. It is what makes the <em>dimension of a manifold</em> (<Ref to="topology/manifolds" />) well defined. A deeper cousin is Brouwer’s <dfn>invariance of domain</dfn>: a continuous one-to-one map from an open subset of \(\R^n\) to \(\R^n\) has open image <Cite k="hatcher2002" loc="Thm 2B.3" />. One consequence: a continuous bijection \(\R^n \to \R^n\) automatically has a continuous inverse.
	</p>
</Remark>

<h3>The Jordan curve theorem</h3>

<Theorem id="thm-jordan" label="Theorem (Jordan curve theorem)">
	<p>
		Every simple closed curve \(C\) in the plane (a subset homeomorphic to a circle) separates the plane into exactly two connected pieces: a bounded “inside” and an unbounded “outside”. The curve is the boundary of each piece.
	</p>
</Theorem>

<p>
	For a circle or a triangle this is obvious. But a simple closed curve can be crinkled at every scale, like the outline of a snowflake that never stops branching. It can even be so wiggly that the curve itself, not its inside, takes up area. For such curves the statement is easy to believe and slippery to prove.
</p>

<p>
	Camille Jordan stated and proved it in 1887. For a century his proof was dismissed as incomplete, and Oswald Veblen’s proof of 1905 <Cite k="veblen1905" /> was credited as the first rigorous one. Then the story took a twist. In 2005 Thomas Hales had a computer check every step of a formal proof, and went back to Jordan to locate the famous error for his introduction. He was “surprised … to find nothing objectionable about it” <Cite k="hales2007" />.
</p>

<p>
	Homology gives a clean proof. Close the plane up into a sphere by adding one point at infinity. Then for any embedded circle \(C\) in \(S^2\)
</p>
\[ \tilde H_0\bigl(S^2\setminus C\bigr) \cong \Z, \]
<p>
	and that is how reduced homology says “two pieces”. The proof chops the curve into smaller and smaller arcs <Cite k="hatcher2002" loc="Prop. 2B.1" />, and it needs a tool for putting the pieces back together. The next chapter builds that tool and gives the whole proof in <Ref to="homology/exact-sequences" hash="jordan-curve" />.
</p>

<Figure num="3.5.12" title="Inside or outside?" hint="Drag the probe (or use arrow keys)">
	<JordanProbe />
	{#snippet caption()}
		A Jordan curve shaped like a serpent. Is the probe inside? Count where the dashed ray to the right crosses the curve: odd means inside, even means outside. The <Term t="winding-number">winding number</Term> of the curve around the probe, the number of times the curve turns around it, is \(\pm 1\) inside and \(0\) outside. A whole number cannot change little by little, so it stays the same as long as the probe moves without touching the curve.
	{/snippet}
</Figure>

<p>
	In the plane even more is true: a Jordan curve together with its inside is always a deformed closed disk (the Schoenflies theorem).
</p>

<p>
	In higher dimensions this last fact fails, but the separation survives. An embedded \((n-1)\)-sphere in \(S^n\) splits it into exactly two pieces (the Jordan–Brouwer separation theorem, proved the same way), but the pieces can be strange. In 1924 J. W. Alexander built a wildly tangled “horned sphere” in \(\R^3\) whose outside is not simply connected <Cite k="alexander1924" />: a loop there can be caught on the horns and never pulled free, so the outside looks nothing like the outside of a round ball.
</p>

<p>
	The Jordan curve theorem promises every such curve an inside. A question from 1911 asks for far more structure, and it is still open
	for just the wild curves that made Jordan’s theorem hard to prove.
</p>

<Conjecture k="inscribed-square">
	<p>
		The square must have its four corners on the curve, in any position and of any size. For a circle there are infinitely many such
		squares; for a triangle whose angles are all acute, that is, <Ref to="prelude/addresses" hash="angles">smaller than a right angle</Ref>, there are three, one standing on each side. The difficulty is entirely in curves with no smoothness at all.
	</p>
</Conjecture>

<History title="An engineer’s theorems" people="jordan">
	<p>
		Camille Jordan trained at the École Polytechnique and worked as an engineer for many years, officially until 1885; most of his original research dates from that time. In 1866 he studied how one path on a surface can be deformed into another, an early glimpse of homotopy. In 1870 he wrote the first book on group theory, which contains the normal form for matrices that carries his name. The curve theorem is in his <em>Cours d’analyse de l’École polytechnique</em>, a title he told Henri Lebesgue was put on the cover to please the publisher.
	</p>
	<p>
		His last years were darkened by the First World War: between 1914 and 1916, three of his six sons were killed <Cite k="oconnor-robertson-jordan" />.
	</p>
</History>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="degree">Degree: how many times does a sphere wrap?</h2>

<p>
	The hexagon map multiplied \(H_1\) by \(2\) because it wrapped one circle twice around another. Every map from a sphere to itself has such a number.
</p>

<Definition id="def-degree">
	{#snippet head()}Degree{/snippet}
	<p>
		Let \(f\colon S^n\to S^n\) be continuous, with \(n\ge 1\). The induced map \(f_*\colon H_n(S^n)\to H_n(S^n)\) is a homomorphism \(\Z \to \Z\), so it is multiplication by a single integer \(d\). This integer is the <dfn>degree</dfn> of \(f\), written \(\deg f\). (Use the same generator on both sides. The other generator gives the same \(d\), because both signs change.)
	</p>
</Definition>

<p>
	Why must a homomorphism \(\varphi\colon\Z\to\Z\) be “multiplication by \(d\)”? Because \(\varphi(k) = \varphi({1 + 1 + \dots + 1}) = \varphi(1) + \dots + \varphi(1) = k\,\varphi(1)\) for \(k\) positive (and similarly for negative \(k\)). So \(d = \varphi(1)\). The degree is just “where the generator goes”.
</p>

<p>
	For \(n = 1\), the degree is the <strong>winding number</strong> of <Ref to="topology/homotopy" />. Describe a point of the circle by its angle \(\theta\). The map \(\theta\mapsto k\theta\) wraps the circle \(k\) times around itself, so it has degree \(k\); for \(k = -1\) it runs once around backwards. The hexagon map with labels \(0,1,2,0,1,2\) is a combinatorial version of \(\theta\mapsto 2\theta\). (If you know complex numbers, \(\theta\mapsto k\theta\) is the map \(z\mapsto z^k\) of the unit circle.)
</p>

<p>
	There is also a way to <em>count</em> the degree. Pick a point \(y\) of the target sphere and look at all the points \(x\) that land on it, the preimages \(f^{-1}(y)\). For a reasonably nice (smooth) map and a typical \(y\), there are finitely many. Near each one, \(f\) either preserves orientation (\(+1\)) or reverses it (\(-1\)). On the circle this means: \(+1\) if the image runs forwards there, \(-1\) if it runs backwards. On the sphere, draw a small anticlockwise arrow about \(x\) and look whether its image still turns anticlockwise. The signs then add up to the degree, a fact we take on trust <Cite k="hatcher2002" loc="Prop 2.30" />:
</p>
\[ \deg f = \sum_{x\in f^{-1}(y)} \pm 1. \]
<p>
	The individual preimages come and go as \(y\) moves, but the signed count never changes. Milnor’s little book <em>Topology from the Differentiable Viewpoint</em> builds the whole theory from this formula <Cite k="milnor1965" />. Figure 3.5.13 lets you watch it happen.
</p>

<Figure num="3.5.13" title="Counting preimages with signs" hint="Drag the point y · change n and a">
	<DegreeHelix />
	{#snippet caption()}
		A map \(f\) from the circle to the circle, drawn as a graph on a glass cylinder: \(n\) steady turns with a wobble of size \(a\) added, such as \(f(\theta) = n\theta + a\sin\theta\). Height is the position \(\theta\) on the domain circle; the direction from the axis is where \(f\) sends it. The graph’s shadow on the blue target circle winds \(n\) times. The <Tone night="white" day="dark" /> line rises from a target point \(y\) and meets the graph at every preimage of \(y\): green where \(f\) turns forwards, rose where it turns backwards. Once the wobble is large enough the graph folds back on itself, and preimages appear or vanish in pairs, one of each sign, so the count \(\#(+) - \#(-)\) stays \(n\).
	{/snippet}
</Figure>

<Proposition id="prop-degree">
	{#snippet head()}Properties of degree{/snippet}
	<ol>
		<li>\(\deg(\id) = 1\).</li>
		<li>\(\deg(f\circ g) = \deg f\cdot\deg g\).</li>
		<li>Homotopic maps have the same degree.</li>
		<li>If \(f\) is not surjective, then \(\deg f = 0\).</li>
		<li>A reflection, such as \((x_1,x_2,\dots,x_{n+1})\mapsto(-x_1,x_2,\dots,x_{n+1})\), has degree \(-1\).</li>
		<li>The antipodal map \(a(x) = -x\) has degree \((-1)^{n+1}\).</li>
		<li>If \(f\) has no fixed point, then \(\deg f = (-1)^{n+1}\).</li>
	</ol>
</Proposition>

<Proof>
	<p>
		(1)–(3) are functoriality and homotopy invariance. (4): if \(f\) misses a point \(p\), it factors as \(S^n \to S^n\setminus\{p\}\hookrightarrow S^n\). The middle space is homeomorphic to \(\R^n\) (stereographic projection), which is contractible, so \(f_*\) factors through \(H_n(\R^n) = 0\).
	</p>
	<p>
		(5): build \(S^n\) from two \(n\)-simplices \(\Delta_1, \Delta_2\), the northern and southern hemispheres, glued along their common boundary. The two have the same boundary, so \(\partial(p\Delta_1+q\Delta_2)=(p+q)\,\partial\Delta_1\), which is zero only for \(q=-p\), as with the two triangles of the torus. So \(\Delta_1-\Delta_2\) is a cycle, and it generates \(H_n(S^n)\). A reflection across the equator swaps the hemispheres and sends \(\Delta_1-\Delta_2\) to \(\Delta_2 - \Delta_1\), its negative. For any other reflection, rotate the sphere until the mirror becomes the equator, reflect there, and rotate back. A rotation is homotopic to the identity (turn by less and less), so it has degree \(1\), and by (2) the whole composite has degree \(-1\).
	</p>
	<p>
		(6): the antipodal map flips all \(n+1\) coordinates, so it is a composite of \(n+1\) reflections. By (2) its degree is \((-1)^{n+1}\).
	</p>
	<p>
		(7): suppose \(f(x)\neq x\) for all \(x\). Walk <Ref to="prelude/addresses" hash="from-a-to-b">in a straight line</Ref> from \(f(x)\) to \(-x\). At time \(t\) you are at \((1-t)f(x) - t\,x\). The walk cuts through the inside of the ball, so push each of its points out to the sphere, by dividing by its length. This fails only if the line runs through the centre. The result, \(H(x,t) = \dfrac{(1-t)f(x) - t\,x}{\abs{(1-t)f(x) - t\,x}}\), is a homotopy from \(f\) to the antipodal map. The denominator could only vanish if \((1-t)f(x) = t\,x\); comparing lengths forces \(t = \tfrac12\), and then \(f(x) = x\), which we excluded. Now apply (3) and (6).
	</p>
</Proof>

<Remark title="A check on the octahedron">
	<p>
		For \(S^2\), property (6) says that the antipodal map has degree \(-1\). You can check it with the recipe of Section 1. Triangulate \(S^2\) as an octahedron, with vertices \(\pm e_1,\pm e_2,\pm e_3\). The antipodal map \(a\) swaps each vertex with its opposite, so it is simplicial. The cycle that generates \(H_2\) is the sum of the eight triangles, each written anticlockwise as seen from outside.
	</p>
	<p>
		Now look at one of them. The map sends \([e_1,e_2,e_3]\) to \([-e_1,-e_2,-e_3]\), the triangle on the opposite side, but there the three corners run clockwise. The same happens to all eight, so \(a_\#\) turns the cycle into its negative.
	</p>
</Remark>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="hairy-ball">You can’t comb a hairy ball</h2>

<p>
	Now for the tennis ball. To comb it is to choose, at every point \(x\), a direction \(v(x)\) for the hair there. The hair must lie flat, and neighbouring hairs must point in nearly the same direction. In general, a <dfn>tangent vector field</dfn> on the sphere \(S^n\subset\R^{n+1}\) assigns to each point \(x\) a vector \(v(x)\) that is tangent to the sphere there (perpendicular to \(x\), so that the <Ref to="prelude/distance" hash="dot-product">dot product</Ref> \(x\cdot v(x)\) is \(0\)) and varies continuously with \(x\). A <em>zero</em> of the field, a point where \(v(x) = 0\), is a cowlick or a bald spot.
</p>

<Theorem id="thm-hairy-ball" label="Theorem (the hairy ball theorem)">
	<p>\(S^n\) has a continuous tangent vector field that is nowhere zero if and only if \(n\) is odd. In particular, every continuous tangent vector field on the ordinary sphere \(S^2\) vanishes somewhere.</p>
</Theorem>

<p>The proof needs nothing but the degree of the antipodal map <Cite k="hatcher2002" loc="Thm 2.28" />.</p>

<Proof>
	<p>
		<strong>Even \(n\): no such field.</strong> Suppose \(v\) is a tangent field with no zeros. Dividing by its length, we may assume \(\abs{v(x)} = 1\) for all \(x\). Define
	</p>
	\[ H(x,t) = \cos(\pi t)\,x + \sin(\pi t)\,v(x). \]
	<p>
		The arrows \(x\) and \(v(x)\) have length \(1\) and are perpendicular. So \(\cos(\pi t)\,x\) and \(\sin(\pi t)\,v(x)\) are the two legs of a right-angled triangle, and <Ref to="prelude/distance" hash="pythagoras">Pythagoras</Ref> gives \(\abs{H(x,t)}^2 = \cos^2(\pi t) + \sin^2(\pi t)\). That is \(1\), because \((\cos, \sin)\) is <Ref to="prelude/circle" hash="cos-and-sin">a point of the unit circle</Ref>. So \(H(x,t)\) stays on the sphere. At \(t = 0\) it is \(x\), and at \(t = 1\) it is \(-x\). Each point walks half way around a great circle, in the direction its hair points, to its antipode. So the identity is homotopic to the antipodal map, and their degrees agree: \(1 = (-1)^{n+1}\). That forces \(n+1\) to be even, so \(n\) is odd.
	</p>
	<p>
		<strong>Odd \(n\): here is one.</strong> In the plane, <Ref to="prelude/distance" hash="dot-product">a quarter turn anticlockwise</Ref> takes \((x, y)\) to \((-y, x)\). Do this in each pair of coordinates. In a formula: write \(n + 1 = 2m\) and set \(v(x_1,x_2,\dots,x_{2m-1},x_{2m}) = (-x_2,\,x_1,\,\dots,\,-x_{2m},\,x_{2m-1})\). Then \(x\cdot v(x) = -x_1x_2 + x_2x_1 + \dots = 0\) and \(\abs{v(x)} = \abs{x} = 1\). On \(S^1\) this is the field that pushes every point anticlockwise.
	</p>
</Proof>

<Figure num="3.5.14" title="A hairy ball and a combed doughnut" hint="Drag to rotate · choose a combing">
	<HairyBall />
	{#snippet caption()}
		Tangent vector fields made visible as flowing streaks. However you comb the sphere, a calm spot appears where the field is zero (rose): two for a whirl, two for a north-flowing field, and one for the cleverest combing, but that one counts double. Each zero has a number, its <em>index</em>, which says how many times the hair turns as you walk once around it. The indices always add up to \(2 = \chi(S^2)\), a fact explained in <Ref to="cohomology/characteristic-classes" />. The torus, whose Euler characteristic is \(0\), can be combed with no calm spot at all.
	{/snippet}
</Figure>

<p>
	So a coconut cannot be combed, and at every moment there is somewhere on Earth where the horizontal wind is calm (assuming the wind is a continuous tangent field on a round Earth). A doughnut can be combed perfectly. Brush every hair around the hole, all in the same direction, as in the last option of Figure 3.5.14.
</p>

<h3>A glimpse of Lefschetz’s fixed point theorem</h3>

<p>
	Brouwer’s theorem and the hairy ball theorem look like cousins: one is about points that do not move, the other about directions that cannot be chosen. They are both shadows of one theorem. It is stated with traces. The <dfn>trace</dfn> \(\operatorname{tr}\) of a linear map from a vector space to itself is the sum of the diagonal entries of its matrix, and every basis gives the same sum.
</p>

<Theorem id="thm-lefschetz" label="Theorem (Lefschetz fixed point theorem)">
	<p>
		Let \(X\) be a finite simplicial complex or, more generally, a space onto which some finite complex retracts (every compact manifold and every finite cell complex is one). Let \(f\colon X\to X\) be continuous. Its <dfn>Lefschetz number</dfn> is
	</p>
	\[ \tau(f) = \sum_{n} (-1)^n \operatorname{tr}\bigl(f_*\colon H_n(X;\Q)\to H_n(X;\Q)\bigr). \]
	<p>If \(\tau(f)\neq 0\), then \(f\) has a fixed point.</p>
</Theorem>

<p>
	(We use rational coefficients so that the groups are vector spaces and traces make sense.) Finiteness matters: slide the whole line \(\R\) along by one step, and you have \(\tau = 1\) and no fixed point. We will not prove the theorem <Cite k="hatcher2002" loc="Thm 2C.3" />, but look at what it gives:
</p>
<ul>
	<li><strong>Contractible \(X\):</strong> only \(H_0 = \Q\) survives, and \(f_*\) is the identity there, so \(\tau(f) = 1 \neq 0\). Every self-map of a contractible finite complex has a fixed point. That is Brouwer’s theorem, and more.</li>
	<li><strong>Spheres:</strong> \(\tau(f) = 1 + (-1)^n\deg f\). So a map of \(S^2\) with no fixed point must have degree \(-1\), matching property (7) above.</li>
	<li><strong>Maps homotopic to the identity:</strong> then \(\tau(f) = \tau(\id) = \sum(-1)^n b_n = \chi(X)\), the Euler characteristic. So if \(\chi(X)\neq 0\), every map \(X \to X\) that can be deformed to the identity has a fixed point.</li>
</ul>

<p>
	The last item gives a second proof of the hairy ball theorem on \(S^2\). Suppose \(v\) were a nowhere-zero tangent field, and nudge each point a little along its hair: \(x\mapsto (x + \varepsilon v(x))/\abs{x + \varepsilon v(x)}\). This map is homotopic to the identity (let \(\varepsilon\) shrink to \(0\)). It has no fixed point, because \(x + \varepsilon v(x)\) is never a multiple of \(x\). But \(\chi(S^2) = 2\neq 0\). On the torus \(\chi = 0\), and there is no contradiction: spin a doughnut about its axis, and every point moves.
</p>

<Example title="Fixed points of a cat">
	<p>
		Let \(A\) be a \(2\times 2\) matrix of integers. It moves the points of the plane by \(x\mapsto Ax\), and points that differ by whole numbers go to points that differ by whole numbers. So it defines a map of the torus \(\R^2/\Z^2\). On \(H_1(T^2;\Q) = \Q^2\) this map acts by \(A\) itself: the two basic loops go to the loops described by the two columns. On \(H_0\) it acts by \(1\). On \(H_2\) it acts by \(\det A\): the unit square goes to a parallelogram of area \(\det A\), counted with sign (<Ref to="foundations/linear-algebra" />), which is enough to cover the torus that many times. So \(\tau = 1 - \operatorname{tr}A + \det A = \det(I - A)\). (For the last step, multiply out \((1-a)(1-d) - bc = 1 - (a+d) + (ad - bc)\).)
	</p>
	<p>
		Take \(A = \left(\begin{smallmatrix}2&1\\1&1\end{smallmatrix}\right)\). Then \(\tau = 1 - 3 + 1 = -1\), so there must be a fixed point. In fact there is just one, the corner \((0,0)\). This is the “cat map” of Vladimir Arnold, who drew a cat’s head on the torus to show how thoroughly the map smears it. The map \(x\mapsto -x\) has more fixed points; the exercise “Combing the 3-sphere, and four fixed points” asks you to find them.
	</p>
</Example>

<History title="Chalk in a gloved hand" people="lefschetz">
	<p>
		Solomon Lefschetz was an engineer at the Westinghouse company in Pittsburgh. In November 1907 a transformer explosion burned off both his hands. He turned to mathematics. He wore artificial hands in shiny black gloves, and each morning a graduate student pushed a piece of chalk into one of them <Cite k="oconnor-robertson-lefschetz" />. He found his fixed point theorem in the 1920s, and in 1927 recast it with the traces of matrices, making Brouwer’s theorem a special case.
	</p>
	<p>
		Noether’s groups took him longer. In 1930 he wrote that translating everything into the theory of groups “is of course a mere question of a different terminology” <Cite k="lefschetz1930" loc="p. 29" />; in 1935, closing the first international conference on topology in Moscow, he stressed “the great value that Emmy Noether’s ideas had for the development of modern topology” <Cite k="hirzebruch1999" />.
	</p>
</History>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="hurewicz">Homology versus homotopy</h2>

<p>
	Both the <Term t="fundamental-group">fundamental group</Term> \(\pi_1\) of <Ref to="topology/homotopy" /> and the first homology group \(H_1\) study loops. That chapter ended with a preview of how they are related: homology keeps the net count of how often a loop goes round each hole, and forgets the order. Now we can say it properly.
</p>

<p>
	<strong>Every loop is a cycle.</strong> A loop \(\gamma\colon[0,1]\to X\) with \(\gamma(0) = \gamma(1)\) is a singular \(1\)-simplex (identify \([0,1]\) with \(\Delta^1\)), and its boundary is \(\gamma(1) - \gamma(0) = 0\). Homotopic loops are homologous, because the homotopy sweeps out a tube, as in Section 4. And composing loops corresponds to adding cycles: the loop “\(\gamma\) then \(\delta\)” differs from \(\gamma + \delta\) by the boundary of a singular triangle whose three sides are \(\gamma\), \(\delta\) and \(\gamma\cdot\delta\). So there is a homomorphism
</p>
\[ h\colon \pi_1(X,x_0)\to H_1(X),\qquad [\gamma]\mapsto[\gamma]. \]

<p>
	But \(H_1\) is abelian and \(\pi_1\) need not be. In \(H_1\), \([\gamma] + [\delta] = [\delta] + [\gamma]\). So the loops \(\gamma\delta\) and \(\delta\gamma\) have the same image, and the loop \(\gamma\delta\gamma^{-1}\delta^{-1}\) goes to \([\gamma] + [\delta] - [\gamma] - [\delta] = 0\). Such loops, and the recipe that kills them, have names. You met both in <Ref to="topology/homotopy" hash="figure-eight" />; here they are in full.
</p>

<Definition id="def-abelianization">
	{#snippet head()}Commutators and abelianization{/snippet}
	<p>
		In a group \(G\), the <dfn>commutator</dfn> of \(g\) and \(h\) is \([g,h] = ghg^{-1}h^{-1}\). It equals the identity exactly when \(g\) and \(h\) commute. The <dfn>commutator subgroup</dfn> \([G,G]\) is the subgroup generated by all commutators. The <dfn>abelianization</dfn> of \(G\) is the quotient group
	</p>
	\[ G^{\mathrm{ab}} = G/[G,G]. \]
	<p>
		It is “\(G\) with every pair of elements forced to commute”, the largest abelian group that \(G\) maps onto. (For the quotient to be a group, \([G,G]\) must be a <em>normal</em> subgroup, which it always is. You may take this fine print on trust; the <Term t="quotient-group">quotient groups</Term> of <Ref to="foundations/abelian-groups" /> are the abelian special case.)
	</p>
</Definition>

<Theorem id="thm-hurewicz" label="Theorem (Hurewicz, in dimension 1)">
	<p>If \(X\) is path-connected, then \(h\colon\pi_1(X,x_0)\to H_1(X)\) is surjective and its kernel is the commutator subgroup. Hence</p>
	\[ H_1(X)\cong \pi_1(X,x_0)^{\mathrm{ab}}. \]
</Theorem>

<p>
	We will not prove it <Cite k="hatcher2002" loc="Thm 2A.1" />, but its geometric meaning is easy to say: loops become cycles, without a chosen basepoint. Take a loop whose word is \(abc\), and start the same trip a little later, after \(a\). Now the word is \(bca\). In \(\pi_1\) these may be two different elements. Once the letters commute they are one, and it no longer matters where the trip began <Cite k="hatcher2002" loc="Ch. 2 introduction" />.
</p>

<Example title="Abelianizing some fundamental groups">
	<ul>
		<li>
			<strong>Figure eight.</strong> \(\pi_1(S^1\vee S^1)\) is the free group on \(a, b\), where \(ab\neq ba\). Abelianizing remembers only the exponent sums, the net number of \(a\)’s and of \(b\)’s in a word: \(\Z^2 = H_1\).
		</li>
		<li><strong>Torus.</strong> \(\pi_1(T^2) = \Z^2\) is already abelian, so \(H_1(T^2) = \Z^2\).</li>
		<li>
			<strong>Knot complements.</strong> The loops around the trefoil in <Ref to="topology/homotopy" /> do not commute, but forcing them to commute identifies all of them: the abelianization is \(\Z\). <Ref to="homology/knots" /> shows that every knot complement has \(H_1\cong\Z\), which is why homology alone cannot tell knots apart.
		</li>
		<li>
			<strong>Klein bottle.</strong> \(\pi_1(K)\) is generated by \(a, b\) with the single relation \(abab^{-1} = 1\). Abelianizing turns the relation into \(a + b + a - b = 2a = 0\), so \(\pi_1(K)^{\mathrm{ab}} = \Z\oplus\Z/2\). That is the \(H_1(K)\) that the Smith normal form found in <Ref to="homology/computing" />.
		</li>
	</ul>
</Example>

<p>
	Which loops does \(h\) send to zero? The Prelude put two tests to a loop: can it be shrunk to a point, and is it the edge of a piece of the shape? Call them the <em>shrinking test</em> and the <em>bounding test</em>. Now we can say precisely how they differ.
</p>

<KeyIdea title="Shrink versus fill">
	<p>
		A loop can be <strong>shrunk</strong> to a point exactly when it can be filled by a <strong>disk</strong>: a map of a whole triangle into the space whose edge is the loop. It is <strong>zero in \(H_1\)</strong> exactly when it can be filled by <strong>some surface</strong>: a compact, orientable surface, perhaps with handles, whose only edge is the loop. (Where does a surface come from? Take the triangles of the chain that fills the loop. Every edge except those of the loop cancels against another. Glue the triangles along these cancelling pairs, and there it is. A loop that is a product of \(g\) commutators can be filled by a surface with \(g\) handles.) Homotopy asks for a disk; homology accepts any orientable surface.
	</p>
</KeyIdea>

<Figure num="3.5.15" title="Fill it if you can" hint="Choose a space and a test · play or scrub the filling · drag to rotate">
	<FillTest />
	{#snippet caption()}
		The loop is drawn as the edge of a triangle: three sides and three corners. On the plane it bounds a disk, so it passes both tests. Around the cylinder it bounds nothing at all: a disk has to leave the surface, and a band along the surface ends in a second edge. Around the waist of a two-holed surface, the loop from the Prelude, it bounds no disk, but it bounds a whole half of the surface, a piece with one handle. The idea of testing a space by trying to fill the edge of a triangle is the “big idea” of David Farrell’s video series <em>You Could Have Invented Homology</em>; the two-holed surface with its waist is a picture André Henriques draws in his Oxford lectures.
	{/snippet}
</Figure>

<p>
	The Prelude chose the bounding test for homology and promised a reason. Here it is: the bounding test is the one we can compute. To find out whether a loop shrinks, we must search among infinitely many films, and no computer program can do that for every space (<Ref to="topology/homotopy" />). To find out whether it bounds, we ask whether a cycle \(z\) lies in the image of \(\partial_2\). That is a system of linear equations, and <Ref to="homology/computing" /> solves such systems by machine.
</p>

<p>
	So homology sees less than homotopy, and gives answers more often. On the sphere \(S^2\), for instance, \(H_i(S^2) = 0\) for every \(i \gt 2\), while nobody knows all the higher homotopy groups \(\pi_i(S^2)\).
</p>

<p>
	A punctured torus shows the difference with a loop you can move by hand. It deformation retracts onto the figure eight \(a\vee b\), so its \(\pi_1\) is the free group on \(a\) and \(b\). The loop \(aba^{-1}b^{-1}\), which runs around the edge of the gluing square, is a commutator. Slide it onto the rim of the hole. There it is the <em>boundary of the whole punctured torus</em>, a surface with one handle, so in \(H_1\) it is zero. But in \(\pi_1\) it is not the identity: the hole is in the way, and no amount of sliding will shrink it to a point.
</p>

<Figure num="3.5.16" title="A loop that bounds but cannot shrink" hint="Drag the teal loop, on the torus or on the square">
	<CommutatorTorus />
	{#snippet caption()}
		A torus with a hole (rim in rose), and beside it the same torus cut open along \(a\) and \(b\). The teal loop runs along \(a\), then \(b\), then \(a\) backwards, then \(b\) backwards; follow the <Tone night="white" day="dark" /> bead. Drag it towards the hole. At every stage it is the boundary of the shaded teal surface, so it is \(0\) in \(H_1\). Yet it is the commutator \(aba^{-1}b^{-1}\neq 1\) in \(\pi_1\): it hugs the hole and cannot be shrunk.
	{/snippet}
</Figure>

<Warning>
	<p>
		Homology is a powerful invariant, but not a complete one: spaces can have identical homology and still be different. Poincaré’s <em>homology sphere</em> has the same homology as \(S^3\), but its fundamental group has \(120\) elements. He built it in 1904 to refute a claim he had made four years earlier, that homology alone recognises the \(3\)-sphere <Cite k="poincare1904" />. The corrected question, with \(\pi_1\) in place of \(H_1\), became the Poincaré conjecture.
	</p>
	<p>
		A second pair: the complex projective plane \(\CP^2\), a four-dimensional space that the next chapter builds from three cells, and \(S^2\vee S^4\), a \(2\)-sphere and a \(4\)-sphere joined at a point. Both have the homology groups \(\Z, 0, \Z, 0, \Z\), but they are not homotopy equivalent. The cup product of <Ref to="cohomology/cup-product" /> tells them apart.
	</p>
</Warning>

<p>
	This chapter has borrowed twice: the theorem that simplicial and singular homology agree, and the proof of the Jordan curve theorem. It has also left us one chore. To compute the homology of a new space we still need a triangulation and a large matrix. One tool settles all three accounts. It cuts a space in two, computes the pieces, and keeps track of the seam. It is the subject of <Ref to="homology/exact-sequences" />.
</p>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="exercises">Exercises</h2>

<Exercise level={1} title="Reading off a winding number">
	<p>
		Label the hexagon of Section 1 by \(0,2,1,0,2,1\). Compute \(f_\#(z)\) edge by edge, and say what \(f_*\) does to \(H_1\). Then do the same for \(0,1,1,2,2,0\).
	</p>
	{#snippet hint()}
		<p>Write each image edge as \(\pm\) one of \([01],[02],[12]\), remembering that \([ba] = -[ab]\) and that the last edge of \(z\) carries a minus sign.</p>
	{/snippet}
	{#snippet solution()}
		<p>
			For \(0,2,1,0,2,1\) the six edges go to \([02]\), \([21] = -[12]\), \([10] = -[01]\), \([02]\), \(-[12]\) and \([01]\), and the last of these enters \(z\) with a minus sign. So \(f_\#(z) = 2[02] - 2[12] - 2[01] = -2\bigl([01]+[12]-[02]\bigr) = -2z'\), and \(f_*\) is multiplication by \(-2\): twice around, backwards.
		</p>
		<p>
			For \(0,1,1,2,2,0\): the edges go to \([01]\), \(0\) (squashed), \([12]\), \(0\), \([20] = -[02]\), and \(f_\#[v_0v_5] = [00] = 0\). So \(f_\#(z) = [01] + [12] - [02] = z'\), and \(f_*\) is the identity \(\Z\to\Z\): once around.
		</p>
	{/snippet}
</Exercise>

<Exercise level={1} title="The identity is not null-homotopic">
	<p>Use homology to prove that the identity map of \(S^1\) is not homotopic to a constant map. (A map that is homotopic to a constant one is called <em>null-homotopic</em>.) What does this say about a rubber band looped once around a post?</p>
	{#snippet solution()}
		<p>
			The identity induces the identity on \(H_1(S^1)\cong\Z\), which is multiplication by \(1\). A constant map factors through a point, and \(H_1(\text{point}) = 0\), so it induces \(0\). Homotopic maps induce the same homomorphism (Section 4), and \(1\neq 0\). So the two maps are not homotopic. A rubber band wound once around a post cannot be slid off the post, however you wiggle it, without cutting it or lifting it over the top.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Brouwer in dimension one">
	<p>
		(a) Prove directly that every continuous \(f\colon[0,1]\to[0,1]\) has a fixed point, using the function \(g(x) = f(x) - x\) and the <em>intermediate value theorem</em>: a continuous function on an interval that starts at or above \(0\) and ends at or below \(0\) is equal to \(0\) somewhere. (Otherwise the places where it is positive and those where it is negative would split the interval into two open pieces.) (b) What does the homological proof in the text say in this case: what are \(D^1\), \(S^0\) and \(\tilde H_0\) here?
	</p>
	{#snippet solution()}
		<p>
			(a) \(g(0) = f(0)\ge 0\) and \(g(1) = f(1) - 1\le 0\). A continuous function that changes sign (or vanishes at an end) has a zero in between, and a zero of \(g\) is a fixed point of \(f\).
		</p>
		<p>
			(b) Here \(D^1\) is an interval, \(S^0\) is its two endpoints, and \(\tilde H_0\) counts path components minus one. So \(\tilde H_0(S^0) = \Z\) and \(\tilde H_0(D^1) = 0\). A retraction \(D^1\to S^0\) would make the identity of \(\Z\) factor through \(0\). Concretely: a continuous map from the connected interval onto the two-point set fixing both endpoints would have to jump. If \(f\) had no fixed point, the “ray” from \(f(x)\) through \(x\) would point left or right, and following it would give exactly such a jump.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Where Brouwer fails">
	<p>
		For each space, find a continuous map of it to itself with no fixed point, and say which hypothesis of Brouwer’s theorem is missing: (a) the circle \(S^1\); (b) the annulus \(1\le\abs{x}\le 2\) in the plane; (c) the open interval \((0,1)\); (d) the plane \(\R^2\).
	</p>
	{#snippet solution()}
		<p>
			(a) Rotation by any angle that is not a whole turn. (b) The same rotation, applied to the annulus. Neither space is homeomorphic to a disk. Both have \(H_1\cong\Z\neq 0\), so they are not even contractible. (c) \(x\mapsto x/2\): its would-be fixed point \(0\) is missing, because the interval is not closed (not compact). (d) A translation \(x\mapsto x + (1,0)\): the plane is contractible but not bounded (not compact). Brouwer needs a space homeomorphic to the <em>closed</em> disk.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Degrees, and a dichotomy for the sphere">
	<p>
		(a) Find the degrees of the maps \(\theta\mapsto-\theta\) and \(\theta\mapsto-3\theta\) of the unit circle, where \(\theta\) is the angle. (If you know complex numbers: they are \(z\mapsto\bar z\) and \(z\mapsto\bar z^3\).) (b) Show that every continuous map \(f\colon S^2\to S^2\) has a point \(x\) with \(f(x) = x\) or \(f(x) = -x\).
	</p>
	{#snippet hint()}
		<p>For (b), apply property (7) of degree to \(f\) and to \(a\circ f\), where \(a\) is the antipodal map.</p>
	{/snippet}
	{#snippet solution()}
		<p>
			(a) The map \(\theta\mapsto-\theta\) is the reflection \((x,y)\mapsto(x,-y)\), so it has degree \(-1\). The map \(\theta\mapsto-3\theta\) is “triple the angle, then reflect”, so its degree is \(3\cdot(-1) = -3\).
		</p>
		<p>
			(b) Suppose \(f(x)\neq x\) for all \(x\). By (7), \(\deg f = (-1)^3 = -1\). Suppose also \(f(x)\neq -x\) for all \(x\). Then \(a\circ f\) has no fixed point, so \(\deg(a\circ f) = -1\). But \(\deg(a\circ f) = \deg a\cdot\deg f = (-1)(-1) = 1\). Contradiction.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Abelianize">
	<p>
		The fundamental group of the projective plane \(\RP^2\) is generated by one loop \(a\) with the relation \(a^2 = 1\). The fundamental group of the genus-\(2\) surface is generated by \(a_1,b_1,a_2,b_2\) with the single relation \(a_1b_1a_1^{-1}b_1^{-1}a_2b_2a_2^{-1}b_2^{-1} = 1\). Abelianize both, and compare with the homology computed in <Ref to="homology/computing" />.
	</p>
	{#snippet solution()}
		<p>
			For \(\RP^2\): \(\pi_1\) is already abelian (it is \(\Z/2\)), so \(H_1(\RP^2) \cong \Z/2\), as computed before. For the genus-\(2\) surface, abelianizing turns the relation into \(a_1 + b_1 - a_1 - b_1 + a_2 + b_2 - a_2 - b_2 = 0\), which holds automatically. So no relation survives and \(H_1\cong\Z^4\), matching \(b_1 = 2g = 4\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={3} title="Combing the 3-sphere, and four fixed points">
	<p>
		(a) Check that \(v(x_1,x_2,x_3,x_4) = (-x_2,x_1,-x_4,x_3)\) is a nowhere-zero tangent vector field on \(S^3\subset\R^4\), and describe its flow lines, the paths of points that drift along the arrows. (b) For the torus map \(x\mapsto -x\) (mod \(1\)), compute the Lefschetz number from the action on homology, and list the fixed points.
	</p>
	{#snippet solution()}
		<p>
			(a) \(x\cdot v(x) = -x_1x_2 + x_2x_1 - x_3x_4 + x_4x_3 = 0\), so \(v\) is tangent, and \(\abs{v(x)}^2 = x_2^2+x_1^2+x_4^2+x_3^2 = 1\), so it never vanishes. The pair \((x_1,x_2)\) is turned anticlockwise in its own plane, as on \(S^1\), and the pair \((x_3,x_4)\) in its plane at the same speed. So a drifting point turns both pairs by the same angle. It travels around a great circle, and these circles fill \(S^3\) without crossing. This is the famous <em>Hopf fibration</em>. (In complex notation, with \(z = x_1 + ix_2\) and \(w = x_3 + ix_4\), the flow is \((z,w)\mapsto(e^{it}z, e^{it}w)\).)
		</p>
		<p>
			(b) On \(H_0\) the map acts by \(1\); on \(H_1 = \Q^2\) by \(-I\), with trace \(-2\); on \(H_2\) by \(\det(-I) = 1\). So \(\tau = 1 - (-2) + 1 = 4\). Fixed points solve \(-x\equiv x\), that is \(2x\equiv 0\) mod \(1\): the four points \((0,0)\), \((\tfrac12,0)\), \((0,\tfrac12)\), \((\tfrac12,\tfrac12)\).
		</p>
	{/snippet}
</Exercise>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="summary">Summary</h2>

<Recap>
	<ul>
		<li>A simplicial map \(f\) induces a <strong>chain map</strong> \(f_\#\): apply \(f\) to vertices, re-sort with signs, and send squashed simplices to \(0\). It commutes with \(\partial\).</li>
		<li>Chain maps send cycles to cycles and boundaries to boundaries, so they induce homomorphisms \(f_*[z] = [f_\#z]\) on homology. Wrapping a circle twice induces multiplication by \(2\).</li>
		<li><strong>Functoriality:</strong> \((g\circ f)_* = g_*\circ f_*\) and \(\id_* = \id\). Homology is a functor.</li>
		<li><strong>Singular homology</strong> uses all continuous maps \(\Delta^n\to X\). It is defined for every space, every map induces homomorphisms, and it agrees with simplicial homology on triangulated spaces.</li>
		<li><strong>Homotopy invariance:</strong> homotopic maps induce the same homomorphism (a homotopy sweeps out a prism, \(\partial P + P\partial = g_\# - f_\#\)). Homotopy equivalent, and in particular homeomorphic, spaces have isomorphic homology.</li>
		<li>Payoffs: \(S^n\) is not contractible; there is <strong>no retraction</strong> \(D^n\to S^{n-1}\); <strong>Brouwer:</strong> every map \(D^n\to D^n\) has a fixed point; <strong>invariance of dimension:</strong> \(\R^m\cong\R^n\Rightarrow m = n\).</li>
		<li>The <strong>degree</strong> of \(f\colon S^n\to S^n\) is the integer by which \(f_*\) multiplies; it counts preimages with signs. The antipodal map has degree \((-1)^{n+1}\).</li>
		<li><strong>Hairy ball:</strong> \(S^n\) has a nowhere-zero tangent field if and only if \(n\) is odd. <strong>Lefschetz:</strong> \(\tau(f)\neq 0\) forces a fixed point.</li>
		<li><strong>Hurewicz:</strong> \(H_1 \cong \pi_1^{\mathrm{ab}}\). A loop is zero in \(H_1\) when it bounds an orientable surface; to shrink, it must bound a disk. The commutator loop on a punctured torus does the first and not the second. <strong>Jordan:</strong> a simple closed curve splits the plane in two.</li>
	</ul>
</Recap>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="further-reading">Further reading</h2>

<FurtherReading
	items={[
		{
			title: 'Algebraic Topology, Chapter 2',
			author: 'Allen Hatcher',
			url: 'https://pi.math.cornell.edu/~hatcher/AT/AT.pdf',
			note: 'The standard reference for everything here: singular homology and homotopy invariance (§2.1, with Brouwer and invariance of dimension), degree and the hairy ball (§2.2), Hurewicz (§2.A), Jordan and invariance of domain (§2.B), Lefschetz (§2.C). Rigorous, and full of pictures.',
			kind: 'book',
			free: true
		},
		{
			title: 'Topology from the Differentiable Viewpoint',
			author: 'John Milnor',
			url: 'https://press.princeton.edu/books/paperback/9780691048338/topology-from-the-differentiable-viewpoint',
			note: 'Sixty-odd pages that define degree by counting preimages with signs, then prove Brouwer, the hairy ball theorem and the Poincaré–Hopf theorem with calculus instead of homology. A model of mathematical writing; it needs only multivariable calculus.',
			kind: 'book'
		},
		{
			title: 'Rental Harmony: Sperner’s Lemma in Fair Division',
			author: 'Francis Edward Su, American Mathematical Monthly 106 (1999)',
			url: 'https://doi.org/10.1080/00029890.1999.12005142',
			note: 'Sperner’s lemma, a combinatorial cousin of Brouwer’s theorem, used to split the rent fairly among housemates who want different rooms. A delight to read, and it needs no topology.',
			kind: 'paper'
		},
		{
			title: 'Algebraic Topology: A First Course',
			author: 'William Fulton',
			url: 'https://link.springer.com/book/10.1007/978-1-4612-4180-5',
			note: 'Builds topology up from winding numbers of plane curves, proving the Jordan curve theorem and the plane case of Brouwer’s theorem along the way. A gentle route for readers who like calculus.',
			kind: 'book'
		},
		{
			title: 'Homology Theory: An Introduction to Algebraic Topology',
			author: 'James W. Vick',
			url: 'https://link.springer.com/book/10.1007/978-1-4612-0881-5',
			note: 'A friendly, efficient account of singular homology and its applications (fixed points, degree, Lefschetz), at the level of a first graduate course.',
			kind: 'book'
		},
		{
			title: 'Topology and Geometry',
			author: 'Glen E. Bredon',
			url: 'https://link.springer.com/book/10.1007/978-1-4757-6848-0',
			note: 'Chapter IV develops singular homology with many applications, including a careful treatment of degree and the Lefschetz theorem.',
			kind: 'book'
		},
		{
			title: 'Algebraic Topology (recorded lectures)',
			author: 'Pierre Albin, University of Illinois',
			url: 'https://www.youtube.com/playlist?list=PLpRLWqLFLVTCL15U6N3o35g4uhMSBVA2b',
			note: 'A graduate course that follows Hatcher closely. Lectures 12–13 do singular homology and homotopy invariance, 17–18 degree, and 25–26 Hurewicz, the Jordan curve theorem, invariance of domain and Lefschetz.',
			kind: 'video',
			free: true
		},
		{
			title: 'You Could Have Invented Homology, Parts 1–3',
			author: 'David Farrell (Boarbarktree)',
			url: 'https://www.youtube.com/watch?v=pSjahcOnJvU',
			note: 'An animated series that motivates homology from scratch: study a space by mapping simple shapes into it, and ask whether the edge of a triangle can be filled. It stops at that “big idea” (Part 3), which is the test of Figure 3.5.15.',
			kind: 'video',
			free: true
		},
		{
			title: 'Algebraic Topology: a beginner’s course',
			author: 'N. J. Wildberger, UNSW',
			url: 'https://www.youtube.com/playlist?list=PL41FDABC6AA085E78',
			note: 'Unhurried lectures with plenty of pictures and little machinery. AlgTop11–13 are about winding numbers and what they prove (the fundamental theorem of algebra among them), a gentle companion to Sections 1 and 7. The course stops at simplicial homology.',
			kind: 'video',
			free: true
		}
	]}
/>
