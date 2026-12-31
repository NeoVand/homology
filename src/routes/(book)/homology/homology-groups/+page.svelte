<script lang="ts">
	import Epigraph from '$lib/components/prose/Epigraph.svelte';
	import Ahead from '$lib/components/prose/Ahead.svelte';
	import Definition from '$lib/components/prose/Definition.svelte';
	import Theorem from '$lib/components/prose/Theorem.svelte';
	import Lemma from '$lib/components/prose/Lemma.svelte';
	import Proposition from '$lib/components/prose/Proposition.svelte';
	import Proof from '$lib/components/prose/Proof.svelte';
	import Example from '$lib/components/prose/Example.svelte';
	import Intuition from '$lib/components/prose/Intuition.svelte';
	import KeyIdea from '$lib/components/prose/KeyIdea.svelte';
	import Warning from '$lib/components/prose/Warning.svelte';
	import Remark from '$lib/components/prose/Remark.svelte';
	import History from '$lib/components/prose/History.svelte';
	import Recap from '$lib/components/prose/Recap.svelte';
	import Question from '$lib/components/prose/Question.svelte';
	import Notation from '$lib/components/prose/Notation.svelte';
	import Exercise from '$lib/components/prose/Exercise.svelte';
	import Figure from '$lib/components/prose/Figure.svelte';
	import Term from '$lib/components/prose/Term.svelte';
	import Conjecture from '$lib/components/prose/Conjecture.svelte';
	import Ref from '$lib/components/prose/Ref.svelte';
	import MatrixView from '$lib/components/prose/MatrixView.svelte';
	import FurtherReading from '$lib/components/prose/FurtherReading.svelte';
	import Cite from '$lib/components/prose/Cite.svelte';
	import Svg from '$lib/components/svg/Svg.svelte';
	import ChainComplexDiagram from '$lib/figures/homology/homology-groups/ChainComplexDiagram.svelte';
	import HomologousCycles from '$lib/figures/homology/homology-groups/HomologousCycles.svelte';
	import ComputationPlayer from '$lib/figures/homology/homology-groups/ComputationPlayer.svelte';
	import TwoCounters from '$lib/figures/homology/homology-groups/TwoCounters.svelte';
	import TorusGenerators3D from '$lib/figures/homology/homology-groups/TorusGenerators3D.svelte';
	import TorusSixCells from '$lib/figures/homology/homology-groups/TorusSixCells.svelte';
	import ComponentCounter from '$lib/figures/homology/homology-groups/ComponentCounter.svelte';
	import EulerPoincare from '$lib/figures/homology/homology-groups/EulerPoincare.svelte';
	import TorusKleinPair from '$lib/figures/homology/homology-groups/TorusKleinPair.svelte';
	import RankBudget from '$lib/figures/homology/homology-groups/RankBudget.svelte';
	import Gallery from '$lib/figures/homology/homology-groups/Gallery.svelte';
	import Machine from '$lib/figures/homology/homology-groups/Machine.svelte';
	import FlatComplex from '$lib/figures/homology/homology-groups/FlatComplex.svelte';
	import { hollowTriangle, filledTriangle, hollowTetrahedron, torusGrid, kleinGrid } from '$lib/figures/homology/homology-groups/complexes';

	const tri = hollowTriangle();
	const disk = filledTriangle();
	const tet = hollowTetrahedron();
	const torus = torusGrid();
	const klein = kleinGrid();
	const lab = (s: number[]) => `[${s.join(',')}]`;
	const d1tri = tri.K.boundaryMatrix(1);
	const d2disk = disk.K.boundaryMatrix(2);
	const d2tet = tet.K.boundaryMatrix(2);
	const [ta, tb] = torus.cycles!.map((c) => c.chain);
	const [ka, kb] = klein.cycles!.map((c) => c.chain);
</script>

<Epigraph author="Pavel Alexandroff and Heinz Hopf" source="Topologie I (1935), preface; translated from the German">The tendency toward a strong algebraisation of topology on a group-theoretic basis, which we follow in our presentation, goes back entirely to Emmy Noether.</Epigraph>

<p class="lead">Draw a loop once around the hole of a washer. Draw another a little further out, then a wiggly one, then one that goes round twice. Four loops, and still only one hole. The first three are the drinking-straw puzzle of <Ref to="homology/cycles-and-boundaries" /> again, and that chapter settled it with a word: they are <em>homologous</em>, because any two of them together are the edge of something, the strip of washer between them. The fourth is a new wrinkle. Mod 2 it would simply vanish. With the whole-number chains of <Ref to="homology/chains" /> it stays. It is not the same loop as the first, yet it is no new hole either: it is the old hole, counted twice.</p>

<p class="lead">This chapter turns both observations into arithmetic. The machine is already assembled: we have chains, the boundary operator \(\partial\), and the one law that makes everything work, \(\partial\partial = 0\). What we have not yet done is turn the crank. What comes out is the <em>homology group</em>, and its definition fits on one line: \(H_k = Z_k / B_k\), “cycles modulo boundaries”.</p>

<p>Once that line makes sense in pictures, the hard part is over. The holes of a space become the elements of a group, and counting them, twice-round loops and all, becomes computing the ranks of matrices. We do it by hand for seven spaces, from a single point to a torus. The Euler characteristic gets the proof that <Ref to="topology/euler-characteristic" /> promised. And the last surface we try sets a puzzle that arithmetic mod 2 cannot solve.</p>

<Ahead>
	<p>This is the central definition of the book, and every later chapter leans on it. A continuous map carries the holes of one space to those of another, and that is enough to prove that something in a stirred cup of coffee stays where it was (<Ref to="homology/invariance" />). A complicated space can be cut in two, and its holes worked out from those of the parts (<Ref to="homology/exact-sequences" />). In a cloud of data we can watch holes being born and dying (<Ref to="homology/persistence" />). And all of cohomology, Part IV, is this same construction with the arrows reversed. If you read one chapter of the book slowly, make it this one.</p>
</Ahead>

<h2 id="cycles-and-boundaries">Two subgroups of chains</h2>

<p>First, a quick reminder of where we are. Fix a simplicial complex \(K\) (<Ref to="topology/simplicial-complexes" />), with its vertices labelled by whole numbers. Its \(k\)-chains, the elements of the <Term t="chain-group">chain group</Term> \(C_k(K)\), are formal sums of oriented \(k\)-simplices with integer coefficients, such as \(3[0,1] - [1,2]\). Each simplex is written with its vertices in increasing order, and that order is its orientation. The boundary operator</p>

\[ \partial_k[v_0, v_1, \dots, v_k] \;=\; \sum_{i=0}^{k} (-1)^i\, [v_0, \dots, \hat v_i, \dots, v_k] \]

<p>(the hat means “leave this vertex out”) lowers the dimension by one, and the chain groups and boundary maps line up into the <Term t="chain-complex">chain complex</Term> of <Ref to="homology/chains" />,</p>

\[ \cdots \xrightarrow{\;\partial_3\;} C_2(K) \xrightarrow{\;\partial_2\;} C_1(K) \xrightarrow{\;\partial_1\;} C_0(K) \xrightarrow{\;\partial_0\;} 0, \]

<p>with \(\partial_0 = 0\) (a vertex has no boundary) and \(\partial_{k-1} \circ \partial_k = 0\) at every step. Inside each chain group sit the two collections this whole chapter is about. You have met them twice already, first in pictures and then in symbols; here they are once more, for reference.</p>

<Definition id="def-cycles-boundaries">
	{#snippet head()}Cycles \(Z_k\) and boundaries \(B_k\){/snippet}
	<p>Let \(K\) be a simplicial complex and \(k \ge 0\).</p>
	<ul>
		<li>A <dfn>\(k\)-cycle</dfn> is a \(k\)-chain whose boundary is zero. The \(k\)-cycles form the <dfn>cycle group</dfn> \[ Z_k(K) = \ker \partial_k = \setb{z \in C_k(K)}{\partial_k z = 0}. \]</li>
		<li>A <dfn>\(k\)-boundary</dfn> is a \(k\)-chain that is the boundary of some \((k+1)\)-chain. The \(k\)-boundaries form the <dfn>boundary group</dfn> \[ B_k(K) = \im \partial_{k+1} = \setb{\partial_{k+1} c}{c \in C_{k+1}(K)}. \]</li>
	</ul>
</Definition>

<p>Mind the shift in the indices: cycles in dimension \(k\) are tested by \(\partial_k\), the map going <em>out</em> of \(C_k\), while boundaries in dimension \(k\) are produced by \(\partial_{k+1}\), the map coming <em>in</em> from one dimension up. Both are subgroups of \(C_k\), since kernels and images of homomorphisms always are (<Ref to="foundations/groups" />). At the two ends of the complex they are extreme: every 0-chain is a cycle (\(Z_0 = C_0\), since \(\partial_0 = 0\)), and in the top dimension \(n\) of \(K\) nothing is a boundary (\(B_n = 0\), since there are no \((n+1)\)-simplices to fill anything).</p>

<Example title="The hollow and the filled triangle">
	<p>Our running example is the walk \(0 \to 1 \to 2 \to 0\) around a triangle. As a chain it is \(z = [0,1] + [1,2] - [0,2]\), with a minus sign because the edge \([0,2]\) is walked from \(2\) back to \(0\), against its orientation. Its boundary is</p>
	\[ \partial z = ([1]-[0]) + ([2]-[1]) - ([2]-[0]) = 0, \]
	<p>so \(z\) is a 1-cycle. On the hollow triangle there are no triangles to fill it, so \(B_1 = \set{0}\) and \(z\) is a cycle that is not a boundary: the hole. Fill the triangle in, and \(z = \partial[0,1,2]\) becomes a boundary: no hole.</p>
</Example>

<p>And here is the fact that all of homology rests on. It, too, comes from the last chapter.</p>

<Lemma id="lem-boundaries-are-cycles">
	{#snippet head()}Every boundary is a cycle: \(B_k \subseteq Z_k\){/snippet}
	<p>For every \(k\), each \(k\)-boundary is a \(k\)-cycle.</p>
</Lemma>

<Proof>
	<p>This is \(\partial\partial = 0\), read the other way: if \(b = \partial_{k+1} c\), then \(\partial_k b = \partial_k \partial_{k+1} c = 0\).</p>
</Proof>

<p>The converse is false, and the hollow triangle’s \(z\) is the witness: a cycle that is the rim of nothing. Homology measures the gap between “cycle” and “boundary”. Figure 3.3.1 draws the whole situation at once.</p>

<Figure num="3.3.1" title="The anatomy of a chain complex">
	<ChainComplexDiagram />
	{#snippet caption()}Each chain group \(C_k\) (violet) contains the cycles \(Z_k\) (gold, dashed), which in turn contain the boundaries \(B_k\) (teal). The map \(\partial_{k+1}\) sends all of \(C_{k+1}\) into \(B_k\) (the teal funnel) and crushes the cycles \(Z_{k+1}\) to \(0\) (the gold arrows). The rose ring between \(Z_k\) and \(B_k\) holds the cycles that are not boundaries: the holes.{/snippet}
</Figure>

<h2 id="cycles-modulo-boundaries">Cycles modulo boundaries</h2>

<p>We want to measure the cycles that are not boundaries. The obvious first attempt is to collect them into a set, \(Z_k\) with \(B_k\) removed. That attempt fails in three different ways, and each failure teaches us something.</p>

<ol>
	<li><strong>It is not a group.</strong> It does not contain \(0\). Worse, on an annulus (a ring-shaped region) the inner rim and the outer rim, run in opposite directions, are both cycles that bound nothing on their own; but their sum is the full edge of the annulus, and that does bound. We added two “holes” and got no hole at all.</li>
	<li><strong>It is far too big.</strong> On the hollow triangle, \(z, 2z, -z, 3z, \dots\) are all cycles that are not boundaries: infinitely many, although there is only one hole.</li>
	<li><strong>It over-counts.</strong> On the straw of <Ref to="homology/cycles-and-boundaries" />, the circles at the two ends are different cycles. Neither bounds, yet both go around the same hole, and the tube between them says so.</li>
</ol>

<p>All three failures have one cure, and <Ref to="homology/cycles-and-boundaries" /> has already found it with pictures: two loops are the same hole when together they are the edge of something. A loop that is filled in goes round no hole, so let every boundary count as <em>nothing</em>. Then two cycles that differ only by a boundary must count as <em>the same</em>. That is the whole idea.</p>

<p>You have seen this move before. On a clock, 13 o’clock and 1 o’clock are the same hour because they differ by 12: clock arithmetic lets every multiple of 12 count as nothing (<Ref to="foundations/equivalence" />). In <Ref to="foundations/abelian-groups" /> this became the <Term t="quotient-group">quotient group</Term> \(G/H\): the elements of \(G\), where two of them count as equal when their difference lies in the subgroup \(H\). Take \(G = Z_k\) and \(H = B_k\), and you have homology.</p>

<Definition id="def-homology">
	{#snippet head()}The homology group \(H_k(K)\){/snippet}
	<p>Let \(K\) be a simplicial complex and \(k \ge 0\). The <dfn>\(k\)-th homology group</dfn> of \(K\) is the quotient group</p>
	\[ H_k(K) \;=\; \frac{Z_k(K)}{B_k(K)} \;=\; \frac{\ker \partial_k}{\im \partial_{k+1}}. \]
	<p>Its elements are the cosets \([z] = z + B_k\) of \(k\)-cycles \(z\), called <dfn>homology classes</dfn>. Two cycles \(z\) and \(z'\) are <dfn>homologous</dfn>, written \(z \sim z'\), if their difference is a boundary: \(z - z' = \partial c\) for some \((k+1)\)-chain \(c\). Homologous cycles have the same class: \([z] = [z']\).</p>
</Definition>

<p>You have stood in front of this line before, when it was <Ref to="prelude/reading-math" hash="destination">a house with nine windows</Ref> and the light behind two of them was still weak. Look who has come together in it. The chains are <strong>formal sums</strong>: lists of pieces that can be added. Above the bar stands a <strong>kernel</strong>, everything that \(\partial_k\) sends to zero. Below it stands an <strong>image</strong>, everything that \(\partial_{k+1}\) can reach. And the bar itself is a <strong>quotient</strong>: different things, counted as one. Part I prepared these ideas one at a time; this is what they were for. Of the four ideas that run through the book, only the reversed arrows are missing, and they are waiting in Part IV.</p>

<p>Read \(H_k(K)\) aloud as “H \(k\) of \(K\)”, and \(Z_k/B_k\) as “Z \(k\) modulo B \(k\)”. Over the integers, “together they are the edge of something” needs a direction, and the minus sign supplies it: \(z - z'\) is \(z\) run forwards and \(z'\) run backwards. Take the annulus again, with its outer rim \(z\) and its inner rim \(z'\) both running anticlockwise. Reverse the inner one, and the pair is the rim of the ring between them: \(z - z' = \partial(\text{ring})\). So the two rims are homologous, and \([z] = [z']\). One hole, seen twice.</p>

<KeyIdea>
	<p>Two \(k\)-cycles are the same element of \(H_k\) when, with one of them reversed, together they are the rim of something: \(z - z' = \partial c\). A cycle that is a rim all by itself is the zero class. Each non-zero class is a hole, or a combination of holes. It is usually not a single cycle but a whole family of them, and any two members differ by a rim.</p>
</KeyIdea>

<History title="Every road to analysis situs" people="poincare">
	<p>Henri Poincaré, born in Nancy, was so short-sighted that as a student he could not make out what his lecturers wrote on the blackboard; he listened instead, and pictured what he heard. He did mathematics for four hours a day, from ten until noon and from five until seven, and did no important work in the evening, so as not to disturb his sleep <Cite k="oconnor-robertson-poincare" />. Looking back in 1901, he said that differential equations, multiple integrals and much else had all led him to the same place: topology, then called <em>analysis situs</em>. His memoir of that name, in 1895, and its five supplements created the subject of this book <Cite k="poincare1895" />. At its centre is his “homology”, the relation between cycles that together form the boundary of something: the definition above.</p>
</History>

<Warning title="Cycles first, then divide">
	<p>A tempting shortcut is to divide all the chains by the boundaries, \(C_k/B_k\). Try it on the filled triangle. There \(C_1 \cong \Z^3\) and \(B_1 = \Z z\). (By \(\Z z\) we mean all the whole-number multiples of \(z\). In the same way \(\Z[a]\), further down, is made of the multiples of the class \([a]\).) Now \(z\), \([0,1]\) and \([0,2]\) are a basis of \(C_1\) too, since \([1,2] = z - [0,1] + [0,2]\), and dividing by \(z\) deletes one of the three. So \(C_1/B_1 \cong \Z^2\): two “holes” in a disk. The impostors are open paths such as the single edge \([0,1]\). It is not zero modulo \(B_1\), but it is not a cycle either, so it was never a candidate for a hole. Homology first keeps only the cycles, and then divides. The slip is a natural one: a popular video on the subject makes it, and corrects it in its description <Cite k="aleph0-2025" />.</p>
</Warning>

<p>The group operation is inherited from chains: \([z] + [z'] = [z + z']\). This is <em>well defined</em> (<Ref to="prelude/proofs" hash="well-defined" />): if we replace \(z\) by a homologous cycle \(z + \partial c\) and \(z'\) by \(z' + \partial c'\), the sum changes by \(\partial(c + c')\), another boundary, so its class does not change. That works because \(B_k\) is a subgroup: the sum of two boundaries is a boundary. The zero element is \(B_k\) itself, the class of all boundaries, and the negative of \([z]\) is \([-z]\), the same cycle run backwards.</p>

<p>Figure 3.3.2 lets you feel the definition with your hands. The gold cycle runs around a triangulated annulus. Click or tap a triangle \(t\), and you <em>push</em> the cycle across it: the figure adds \(+\partial t\) or \(-\partial t\), whichever cancels the edges the cycle shares with \(t\). The edges you crossed disappear, and the triangle’s other edges take their place. This is the elementary move of homology. If a filled triangle has rim \(a + b + c\), then \(a + b\) and \(-c\) differ by that rim. So whenever \(a + b\) occurs inside a cycle, we may put \(-c\) in its place: two sides of the triangle are swapped for the third, walked the other way. The new cycle is homologous to the old one. It has changed its shape, but not its class.</p>

<Figure num="3.3.2" title="Cycles modulo boundaries" hint="Click or tap triangles · switch spaces">
	<HomologousCycles />
	{#snippet caption()}Pushing a cycle \(z\) across triangles. After any number of pushes the new cycle is \(z' = z + \partial c\), where the violet 2-chain \(c\) records every triangle you crossed (a stronger shade, with a number, marks a triangle crossed several times in the same direction). Since \(z' - z = \partial c\) is a boundary, \([z'] = [z]\), and the badge never changes. On the annulus, start from “Inner − outer” to meet two loops that together bound. On the triangle with a hole, shrink-wrap the rim \(\rho\) onto the three-edge loop \(\eta\) around the hole; when you arrive, \(c\) is all fifteen triangles, and \(\rho - \eta\) is the boundary of the whole region.{/snippet}
</Figure>

<p>Play with it for a minute. Three things stand out. However wildly you push, the badge stays the same, because every push adds a boundary. The violet region \(c\) is the surface swept out between the old cycle and the new one: \(z' - z = \partial c\) says that \(z\) and \(z'\) together form the rim of \(c\). And no amount of pushing makes “once around” zero. To collapse the loop you would have to push it across the hole, and the hole contains no triangles.</p>

<p>Now switch to the triangle with a hole, a picture borrowed from Daniel Tubbenhauer’s short video lecture <em>What is…homology intuitively?</em> <Cite k="tubbenhauer2021" />. Start from the rim, twelve edges long, and shrink-wrap it onto the hole one push at a time, until it is a loop of three edges. It takes at least fifteen pushes, one for each triangle: when you arrive, the violet chain covers every triangle once, so the rim minus the little loop is the boundary of everything in between. Then try to make the little loop vanish. You cannot, and the hole is the reason.</p>

<p>So there are three ways to hold a homology class in your head, and each is useful at different moments.</p>

<ul>
	<li><strong>Algebra:</strong> a coset \(z + B_k\), one cycle together with everything obtained from it by adding boundaries.</li>
	<li><strong>Geometry:</strong> homologous cycles <em>cobound</em>. If \(z' - z = \partial c\), the chain \(c\) fills the space between them, like the tube of the straw between its two end circles.</li>
	<li><strong>Bookkeeping:</strong> boundaries are noise. Anything that is the rim of a filled-in region becomes invisible, and the class is what survives.</li>
</ul>

<Warning title="Homologous is not the same as deformable">
	<p>It is tempting to think of homologous cycles as “loops that can be slid into each other”. Sliding is one way to be homologous, but not the only one. Homology lets cycles split and merge: the inner rim minus the outer rim of an annulus is homologous to zero, although neither of the two loops can shrink to nothing. And even a single loop can bound without being shrinkable: cut a small disk out of a torus, and the rim of the cut bounds all the rest of the torus, yet on what is left of the torus it cannot be pulled together to a point. To shrink, a loop must be filled by a disk; to bound, it may be filled by any 2-chain, such as a surface with a handle. So homology is coarser than homotopy (<Ref to="topology/homotopy" />), and that is the price of being computable. <Ref to="homology/invariance" hash="hurewicz">Chapter 3.5</Ref> works out what it costs.</p>
</Warning>

<Notation title="Coefficients">
	<p>Everything above works word for word if the coefficients are taken in \(\Z/2\) (also written \(\F_2\)) instead of \(\Z\). Then a chain is a set of simplices and \(\partial\) keeps the faces that appear an odd number of times (<Ref to="homology/chains" />). It works equally well with rational coefficients \(\Q\). We write \(H_k(K;\Z/2)\), \(H_k(K;\Q)\), and in general \(H_k(K;G)\) for “homology with coefficients in \(G\)”. Plain \(H_k(K)\) always means integer coefficients. Over \(\Z/2\) and \(\Q\) the chain groups are vector spaces and the quotient is a quotient vector space (<Ref to="foundations/linear-algebra" />), which, as we are about to see, makes counting easy.</p>
</Notation>

<Question>
	<p>On the hollow triangle, is \(2z\) homologous to \(z\)? What about on the filled triangle? (On the hollow triangle, \(2z - z = z\) is not a boundary, so \([2z] = 2[z] \ne [z]\). On the filled triangle every 1-cycle is a boundary, so \([2z] = [z] = 0\).)</p>
</Question>

<History title="Numbers become groups" people="noether">
	<p>Emmy Noether studied in her home town of Erlangen at a time when a woman could attend lectures only with each professor’s permission, and her first Göttingen courses were advertised under Hilbert’s name <Cite k="oconnor-robertson-noether" />. For thirty years after Poincaré’s <em>Analysis Situs</em> <Cite k="poincare1895" />, topologists had counted holes with bare numbers, read off from matrices. In 1925, in her lectures and in a report fourteen lines long, she pointed out that the numbers are shadows of something better: abelian <em>groups</em> <Cite k="weibel1999" />. Leopold Vietoris saw the same in Vienna (<Ref to="homology/exact-sequences" hash="mayer-vietoris">Chapter 3.6</Ref>). Noether never wrote a paper about it. Her ideas spread on the “algebraic-topological” walks she led, which Pavel Alexandroff remembered fondly, and from the audience at the lectures that he and Heinz Hopf gave in Göttingen. Friedrich Hirzebruch summed it up: “She published half a sentence and has an everlasting effect” <Cite k="hirzebruch1999" />.</p>
</History>

<h2 id="betti-numbers">Betti numbers and the rank formula</h2>

<p>Now back to the washer’s twice-round loop. How many holes does a space have? Not the number of classes: even the hollow triangle has infinitely many, \([z], 2[z], -[z], \dots\), all made from the single class \([z]\). \(2[z]\) is the old hole walked twice, \(-[z]\) the old hole walked backwards. On a figure eight, the loop that goes around both lobes is not a third hole either: it is the sum of the loops around each, as <Ref to="homology/cycles-and-boundaries" /> found for the diagonal loop on the torus. Classes add up, and so the honest count of holes is the number of classes you need to build all the others: the size of a basis. For each of the seven test spaces below, every homology group will be a <Term t="free-abelian-group">free abelian group</Term> \(\Z^b\): a lattice of \(b\) independent directions (<Ref to="foundations/abelian-groups" />), one for each independent hole.</p>

<Definition id="def-betti">
	{#snippet head()}Betti numbers \(b_k\){/snippet}
	<p>The <dfn>\(k\)-th Betti number</dfn> of \(K\) is \(b_k(K) = \rank H_k(K)\), the number of independent copies of \(\Z\) in \(H_k(K)\). With coefficients in a field \(F\) (such as \(\Q\) or \(\Z/2\)), \(b_k(K;F) = \dim_F H_k(K;F)\).</p>
</Definition>

<p>In data science the Betti numbers are often written \(\beta_k\). Roughly: \(b_0\) counts pieces, \(b_1\) counts independent loops that bound nothing, \(b_2\) counts enclosed cavities, and so on up the dimensions.</p>

<Warning title="Groups are not always lattices">
	<p>In general \(H_k(K) \cong \Z^{b_k} \oplus T\), where \(T\) is a finite group called the <em>torsion</em> (recall the classification of finitely generated abelian groups in <Ref to="foundations/abelian-groups" />). The rank \(b_k\) ignores \(T\). None of the seven test spaces below has any torsion; the next chapter is largely about it.</p>
</Warning>

<p>Over a field, computing Betti numbers needs nothing but the ranks of the boundary matrices. Write \(n_k\) for the number of \(k\)-simplices of \(K\).</p>

<Theorem id="thm-rank-formula" label="Theorem (rank formula)">
	<p>With coefficients in a field \(F\),</p>
	\[ b_k \;=\; n_k \;-\; \rank \partial_k \;-\; \rank \partial_{k+1}, \]
	<p>where the ranks are computed over \(F\), with the conventions \(\partial_0 = 0\) and \(\partial_{k} = 0\) above the top dimension. With ranks computed over \(\Q\), the same formula gives the rank of the integer homology group \(H_k(K)\).</p>
</Theorem>

<Proof>
	<p>Over a field, \(C_k\) is a vector space whose basis is the set of \(k\)-simplices, so \(\dim C_k = n_k\). The rank–nullity theorem of <Ref to="foundations/linear-algebra" />, applied to \(\partial_k\colon C_k \to C_{k-1}\), says \(\dim \ker\partial_k + \rank \partial_k = n_k\); hence \(\dim Z_k = n_k - \rank\partial_k\). By definition \(\dim B_k = \dim \im \partial_{k+1} = \rank \partial_{k+1}\). Finally, the dimension of a quotient space is the difference of the dimensions: \(\dim (Z_k/B_k) = \dim Z_k - \dim B_k\). Putting the three facts together gives the formula. (The statement about \(\Z\) is proved in <Ref to="homology/computing" />.)</p>
</Proof>

<Intuition title="A budget">
	<p>Read the formula as a budget. You have \(n_k\) independent directions in \(C_k\), one per \(k\)-simplex. Of these, \(\rank\partial_k\) are “spent going down”: they have a non-zero boundary, so they are not cycles. Of the \(\dim Z_k\) directions that remain, \(\rank \partial_{k+1}\) are “filled in from above”: they are boundaries. What is left over, \(b_k\) directions, are the holes.</p>
</Intuition>

<p>Figure 3.3.3 draws the budget. Each chain group is a column of \(n_k\) unit squares, one for each independent direction (not for one particular simplex). What \(\partial_k\) takes out of the column \(C_k\), it delivers to the next column as boundaries: a ribbon joins the violet squares of \(C_k\) to just as many teal squares of \(C_{k-1}\). Rose squares are what no ribbon touches.</p>

<Figure num="3.3.3" title="The budget, drawn" hint="Choose a space · point at a ribbon · take the ribbons away">
	<RankBudget />
	{#snippet caption()}Where the directions of each chain group go. The gold bracket marks the cycles \(Z_k\): the boundaries (teal) and the holes (rose). The violet squares are what is not a cycle, and the ribbon \(\partial_k\) carries them to the boundaries of the next column; its height is \(\rank\partial_k\) at both ends. The rose squares are counted by \(b_k\).{/snippet}
</Figure>

<p>The formula is older than the groups. Poincaré wrote it down in 1899 in terms of the ranks of his incidence matrices, which are our boundary matrices; his Betti number \(P_k\) is our \(b_k + 1\) <Cite k="poincare1899" />.</p>

<p>For the hollow triangle, \(n_0 = 3\), \(n_1 = 3\), and the boundary matrix \(\partial_1\) has rank \(2\), so \(b_0 = 3 - 0 - 2 = 1\) and \(b_1 = 3 - 2 - 0 = 1\). Fill the triangle in and \(\partial_2\) has rank \(1\), so \(b_1 = 3 - 2 - 1 = 0\) and \(b_2 = 1 - 1 - 0 = 0\). Computing Betti numbers is nothing more than computing ranks of matrices, something you practised in <Ref to="foundations/linear-algebra" /> and something a computer does in a blink. Next, we do it by hand.</p>

<History title="Riemann in Pisa" people="betti">
	<p>Enrico Betti, as a young assistant at the University of Pisa, fought as a corporal with the Tuscan university battalion against the Austrians at Curtatone and Montanara in 1848, and later sat in the parliament of the new Kingdom of Italy. In 1858 he met Bernhard Riemann in Göttingen, and in the autumn of 1863 Riemann came to Italy, hoping to improve his health. “I have newly talked with Riemann about the connectivity of spaces,” Betti wrote that October, “and have formed an accurate idea of the matter” <Cite k="oconnor-robertson-betti" />. In 1871 he published a paper that carried Riemann’s count of connectivity to spaces of any dimension, with one number for each dimension. Poincaré, who came to topology partly through that paper, named the numbers after him.</p>
</History>

<h2 id="computations">Seven complete computations</h2>

<p>Here are seven test spaces, from a single point to a torus. For each one we write down the chain groups and the boundary matrices, find the cycles and the boundaries, and take the quotient. Read the first three slowly; after that the pattern repeats.</p>

<Figure num="3.3.4" title="Seven test complexes">
	<Gallery />
	{#snippet caption()}The complexes computed in this section, with their homology. Labels on the torus repeat because the square’s opposite sides are glued: the four corners are all vertex \(0\). The hollow tetrahedron is drawn as its net; fold the three flaps up and their tips meet at vertex \(3\).{/snippet}
</Figure>

<h3>A point</h3>

<p>The complex has one vertex \([0]\) and nothing else. So \(C_0 \cong \Z\), whose elements are the multiples \(n[0]\), and every other chain group is \(0\). Since \(\partial_0 = 0\), every 0-chain is a cycle: \(Z_0 = C_0 \cong \Z\). There are no edges, so nothing is a boundary: \(B_0 = \im\partial_1 = 0\). Therefore</p>

\[ H_0(\text{point}) = \Z / 0 \cong \Z, \qquad H_k(\text{point}) = 0 \text{ for } k \ge 1. \]

<p>The generator of \(H_0\) is the class \([[0]]\) of the vertex itself. (The inner brackets make the vertex a simplex, the outer ones take its class. From now on we write \([0]\) for both and let the context decide.) The Betti numbers are \(1, 0, 0, \dots\). A point has one piece and no holes, yet \(H_0\) is \(\Z\) rather than \(0\). Keep that in mind; we will tidy it up with reduced homology.</p>

<h3>Two points</h3>

<p>Now take two vertices \([0]\) and \([1]\) and no edge. Then \(C_0 \cong \Z^2\), with elements \(a[0] + b[1]\). Again every 0-chain is a cycle, and again there are no edges, so \(B_0 = 0\). Hence \(H_0 \cong \Z^2\), with basis \([0]\) and \([1]\), and \(b_0 = 2\). Without an edge between them, nothing can make the two vertices homologous: there is no 1-chain whose boundary is \([1] - [0]\). Two pieces, two independent classes.</p>

<h3>The circle: a hollow triangle</h3>

<p>Vertices \(0, 1, 2\), edges \([0,1], [0,2], [1,2]\), no triangle. The chain groups are</p>

\[ C_0 \cong \Z^3 \;(\text{basis } [0],[1],[2]), \qquad C_1 \cong \Z^3 \;(\text{basis } [0,1],[0,2],[1,2]), \qquad C_2 = 0. \]

<p>The boundary of an edge is \(\partial[i,j] = [j] - [i]\). Writing each edge’s boundary as a column, in the vertex basis, gives the boundary matrix:</p>

<MatrixView M={d1tri} rowLabels={tri.K.simplices[0].map(lab)} colLabels={tri.K.simplices[1].map(lab)} caption={'\\partial_1 ='} />

<p><strong>Cycles.</strong> A 1-chain \(x = x_{01}[0,1] + x_{02}[0,2] + x_{12}[1,2]\) is a cycle when \(\partial_1 x = 0\). Reading the matrix row by row, that means three equations, one per vertex:</p>

\[ -x_{01} - x_{02} = 0, \qquad x_{01} - x_{12} = 0, \qquad x_{02} + x_{12} = 0. \]

<p>Each equation says that the cycle arrives at a vertex as often as it leaves. The second gives \(x_{12} = x_{01}\), the first gives \(x_{02} = -x_{01}\), and then the third holds by itself. So the solutions are \(x_{01} = x_{12} = t\) and \(x_{02} = -t\) for any integer \(t\). So \(Z_1 \cong \Z\), generated by \(z = [0,1] - [0,2] + [1,2]\), the walk \(0 \to 1 \to 2 \to 0\).</p>

<p><strong>Boundaries.</strong> There are no triangles, so \(B_1 = \im\partial_2 = 0\), and</p>

\[ H_1 = Z_1 / B_1 = Z_1 \cong \Z, \quad \text{generated by } [z]. \]

<p><strong>Dimension 0.</strong> Every 0-chain is a cycle, so \(Z_0 = C_0 \cong \Z^3\). The boundaries \(B_0 = \im\partial_1\) are the integer combinations of the columns \([1]-[0]\), \([2]-[0]\), \([2]-[1]\). They are the 0-chains \(a[0] + b[1] + c[2]\) whose coefficients add up to zero, and no others. Each column has coefficient sum \(0\), so all their combinations do; conversely, if \(a + b + c = 0\) then \(a[0]+b[1]+c[2] = b([1]-[0]) + c([2]-[0])\). Now consider the homomorphism</p>

\[ \varepsilon\colon \Z^3 \to \Z, \qquad \varepsilon(a[0] + b[1] + c[2]) = a + b + c. \]

<p>It is onto, and we have just seen that its kernel is \(B_0\). By the first isomorphism theorem (<Ref to="foundations/abelian-groups" />), \(H_0 = \Z^3/B_0 \cong \Z\). Concretely, \([0] = [1] = [2]\) in \(H_0\), because \([1] - [0] = \partial[0,1]\) is a boundary, and the class of a 0-chain remembers only the sum of its coefficients.</p>

<p><strong>Result:</strong> \(H_0 \cong \Z\) and \(H_1 \cong \Z\). One piece, one hole.</p>

<h3>The disk: a filled triangle</h3>

<p>Add the triangle \([0,1,2]\). Now \(C_2 \cong \Z\), and its single basis element has boundary</p>

\[ \partial_2[0,1,2] = [1,2] - [0,2] + [0,1] = z. \]

<MatrixView M={d2disk} rowLabels={disk.K.simplices[1].map(lab)} colLabels={disk.K.simplices[2].map(lab)} caption={'\\partial_2 ='} />

<p>The single column of \(\partial_2\) is the cycle we found before. So now \(B_1 = \im\partial_2 = \set{nz : n \in \Z} = Z_1\), and</p>

\[ H_1 = Z_1 / B_1 = 0. \]

<p>Filling the triangle killed the hole: the loop \(z\) is now the rim of something. In dimension 2, \(\partial_2(n[0,1,2]) = nz\), which is zero only for \(n = 0\); so \(Z_2 = 0\) and \(H_2 = 0\). Dimension 0 is unchanged, because \(\partial_1\) did not change. <strong>Result:</strong> \(H_0 \cong \Z\), \(H_1 = 0\), \(H_2 = 0\), the same as a point. There is a reason. A disk can be shrunk continuously to a point (<Ref to="topology/homotopy" />), and in <Ref to="homology/invariance" /> we will prove that homology cannot tell such spaces apart.</p>

<p>Before the bigger examples, step through the computations in Figure 3.3.5. Point at a column of a boundary matrix, or tap it, and its simplex lights up in the picture; point at an entry, and the face it records lights up.</p>

<Figure num="3.3.5" title="Computing homology, step by step" hint="Step through · hover or tap the matrix">
	<ComputationPlayer />
	{#snippet caption()}The computation of all the \(H_k\) (written \(H_*\) for short) for the circle, the disk, the sphere and the torus, one idea per step. The matrices are the boundary matrices \(\partial_k\), with rows indexed by \((k-1)\)-simplices and columns by \(k\)-simplices; each column lists the boundary of one simplex.{/snippet}
</Figure>

<h3>The sphere: a hollow tetrahedron</h3>

<p>Take all the vertices, edges and triangles of a tetrahedron with vertices \(0, 1, 2, 3\), but not the solid inside. There are \(4\) vertices, \(6\) edges and \(4\) triangles, so \(C_0 \cong \Z^4\), \(C_1 \cong \Z^6\), \(C_2 \cong \Z^4\). The second boundary matrix is</p>

<MatrixView M={d2tet} rowLabels={tet.K.simplices[1].map(lab)} colLabels={tet.K.simplices[2].map(lab)} caption={'\\partial_2 ='} />

<p>For instance the first column says \(\partial[0,1,2] = [0,1] - [0,2] + [1,2]\). Row reduction (or the player above) shows that \(\rank\partial_1 = 3\) and \(\rank\partial_2 = 3\). The rank formula then gives</p>

\[ b_0 = 4 - 0 - 3 = 1, \qquad b_1 = 6 - 3 - 3 = 0, \qquad b_2 = 4 - 3 - 0 = 1. \]

<p><strong>The 2-cycle.</strong> Four columns of rank three must satisfy one relation, and here it is: the first column minus the second plus the third minus the fourth is zero. In chain language,</p>

\[ S = [0,1,2] - [0,1,3] + [0,2,3] - [1,2,3] \quad\text{satisfies}\quad \partial S = 0. \]

<p>Any other relation is a multiple of this one, since the rank leaves room for only one; and an integer multiple, since the coefficients of \(S\) are \(\pm 1\). Check one edge to see why \(\partial S = 0\): \([0,1]\) appears in \(\partial[0,1,2]\) with coefficient \(+1\) and in \(\partial[0,1,3]\) with coefficient \(+1\), and \(S\) takes these two triangles with opposite signs, so \([0,1]\) cancels. Geometrically, \(S\) is the whole shell with every face oriented consistently (all anticlockwise in the net of Figure 3.3.4), so every edge is walked twice, once in each direction. Since there are no 3-simplices, \(B_2 = 0\) and</p>

\[ H_2 = Z_2 = \Z S \cong \Z. \]

<p>The hollow tetrahedron encloses a cavity, and \(H_2\) detects it. If we added the solid tetrahedron \([0,1,2,3]\), its boundary \(\partial[0,1,2,3] = -S\) would make \(S\) a boundary and the cavity would disappear from \(H_2\).</p>

<p><strong>Loops on a sphere.</strong> We found \(b_1 = 0\). In fact \(H_1\) itself is \(0\): every 1-cycle on the sphere is the boundary of some collection of faces. The square \(0 \to 1 \to 3 \to 2 \to 0\), for example, is \(\partial([0,1,3] - [0,2,3])\). To see it for every cycle at once, pull everything to the vertex \(0\). For \(1 \le i \lt j\) the face \([0,i,j]\) has boundary \([i,j] - [0,j] + [0,i]\). So, up to a boundary, we may replace the edge \([i,j]\) by \([0,j] - [0,i]\): instead of walking straight from \(i\) to \(j\), go by way of \(0\). Do this with every edge of the cycle that misses the vertex \(0\). What remains is a cycle homologous to the first one, made only of \([0,1]\), \([0,2]\) and \([0,3]\). But each of these three edges is now the only one at its outer end, where nothing can cancel it, so its coefficient must be \(0\). What remains is nothing at all, and the cycle we began with was a boundary.</p>

<p>So \(H_1 = 0\): there is no way to lasso a sphere. (The same trick shows that a complex in which every simplex can be pulled to one vertex, a <em>cone</em>, has no holes of any kind.) <strong>Result:</strong> \(H_0 \cong \Z\), \(H_1 = 0\), \(H_2 \cong \Z\).</p>

<Warning title="Equal ranks do not quite mean equal groups">
	<p>Why did we not stop at \(b_1 = 0\)? Over a field we could have: a subspace with the same dimension as the whole space is the whole space, so equal ranks would settle \(B_1 = Z_1\) at once. Over \(\Z\) they do not. The even integers \(2\Z\) have the same rank as \(\Z\) but are smaller, and the quotient \(\Z/2\Z\) is not zero. On the sphere nothing like that happens; in <Ref to="homology/computing" /> it will.</p>
</Warning>

<h3>A wedge of two circles</h3>

<p>Two hollow triangles that share one vertex form a figure eight, the wedge \(S^1 \vee S^1\) of <Ref to="topology/gluing" />. Take vertices \(0, \dots, 4\) and edges \([0,1], [1,2], [0,2], [0,3], [3,4], [0,4]\). There are no triangles, so \(B_1 = 0\) and \(H_1 = Z_1\). The graph has five vertices and is in one piece, so \(\rank\partial_1 = 5 - 1 = 4\) (we will see <a href="#h0-counts-pieces">below</a> why pieces and ranks are tied like this). That gives \(b_0 = 1\) and \(b_1 = 6 - 4 = 2\). Two independent cycles are</p>

\[ z_1 = [0,1] + [1,2] - [0,2], \qquad z_2 = [0,3] + [3,4] - [0,4], \]

<p>and every 1-cycle is uniquely \(m z_1 + n z_2\) for integers \(m, n\). (At each of the outer vertices only two edges meet, so a cycle that runs \(m\) times along \([0,1]\) must also run \(m\) times along \([1,2]\) and \(m\) times back along \([0,2]\); and similarly in the second lobe.) So \(H_1 \cong \Z^2\), with basis \([z_1], [z_2]\).</p>

<Remark title="Homology forgets the order">
	<p>The fundamental group of the figure eight (<Ref to="topology/homotopy" />) is not abelian: going around the first lobe and then the second is a different loop from going around the second and then the first. Homology cannot see the difference, because chains add commutatively: both loops give \(z_1 + z_2\). Homology keeps only the net number of times each lobe is traversed. In <Ref to="homology/invariance" /> we will see that nothing else is lost: \(H_1\) is \(\pi_1\) made abelian.</p>
</Remark>

<h3>The torus</h3>

<p>Finally the 3×3 torus of <Ref to="topology/simplicial-complexes" />: a square divided into nine small squares, each cut into two triangles, with opposite sides glued. The vertex at grid position \((i, j)\) has label \(i + 3j\) (\(i\) counts columns, \(j\) counts rows from the bottom), and labels repeat around the rim because those points are glued. There are \(9\) vertices, \(27\) edges and \(18\) triangles. The boundary matrices are \(9 \times 27\) and \(27 \times 18\), too big to row-reduce comfortably by hand. A computer (or the player in Figure 3.3.5) finds the ranks; a cleverer cutting, just after this, will let us do without one.</p>

\[ \rank\partial_1 = 8, \qquad \rank\partial_2 = 17, \]

\[ b_0 = 9 - 0 - 8 = 1, \qquad b_1 = 27 - 8 - 17 = 2, \qquad b_2 = 18 - 17 - 0 = 1. \]

<p><strong>Two loops.</strong> Let \(a = [0,1] + [1,2] - [0,2]\) be the bottom row, walked left to right (it runs once around the tube of the doughnut), and \(b = [0,3] + [3,6] - [0,6]\) the left column, walked upward (once around the hole). Both are cycles. They are not boundaries, and no combination \(ma + nb\) other than \(0\) is a boundary either. Here is a pleasant way to see it.</p>

<Proof title="Why a and b are independent">
	<p>For a 1-chain \(x\), let \(\varphi(x)\) be the signed number of times \(x\) crosses the right-hand seam of the square: each edge leaving column \(2\) to the right counts \(+1\) for each time \(x\) runs along it rightward and \(-1\) for each time leftward. Define \(\psi(x)\) the same way for the top seam, counting upward crossings. Both are homomorphisms to \(\Z\). The boundary of any triangle crosses each seam either not at all or once in each direction. (Take the triangle \(2, 0, 3\) at the bottom right. Its rim \(2 \to 0 \to 3 \to 2\) crosses to the right along \(2 \to 0\) and comes back along \(3 \to 2\): \(1 - 1 = 0\).) So \(\varphi(\partial t) = \psi(\partial t) = 0\) for every triangle \(t\), and therefore \(\varphi\) and \(\psi\) vanish on every boundary. But \(\varphi(a) = 1\), \(\psi(a) = 0\), \(\varphi(b) = 0\), \(\psi(b) = 1\). If \(ma + nb = \partial c\), applying \(\varphi\) gives \(m = 0\) and applying \(\psi\) gives \(n = 0\).</p>
</Proof>

<p>In Figure 3.3.6 you can try to cheat the two counters. Push the walk across as many triangles as you like: it wanders all over the torus, and the two totals never move.</p>

<Figure num="3.3.6" title="Two counters that no triangle can move" hint="Tap triangles · choose another walk">
	<TwoCounters />
	{#snippet caption()}The gold cycle \(z\) starts as the bottom row \(a\). A tap on a triangle adds its rim to \(z\), so the cycle changes, but its class does not. Two gates stand on the grid, one in the last column of small squares and one in the last row, and every passage is written down with its sign. The totals are \(\varphi(z)\) and \(\psi(z)\). (Opposite sides of the square are glued, so an edge on the rim is drawn twice. Its second picture carries a pale number, which is not counted again.){/snippet}
</Figure>

<p>Since \(\varphi\) and \(\psi\) send every boundary to \(0\), they make sense on classes (<Ref to="foundations/abelian-groups" hash="prop-out-of-quotient">homomorphisms out of a quotient</Ref> work like this). So \([z] \mapsto (\varphi(z), \psi(z))\) is a homomorphism \(H_1 \to \Z^2\) that sends \([a]\) and \([b]\) to the two basis vectors, and it is onto. Is it one-to-one as well? The group \(\Z^2\) is free, so <Ref to="foundations/abelian-groups" hash="short-exact">the sequence splits</Ref>: \(H_1\) is its kernel plus a copy of \(\Z^2\). But \(H_1\) has rank \(2\), and the copy of \(\Z^2\) has used it up. So the kernel has rank \(0\): it can only be torsion. And \(H_1\) has no torsion. (That is the one step we leave to a machine, in <Ref to="homology/computing" />.) So the kernel is \(0\), and we have an isomorphism:</p>

\[ H_1(T^2) \;=\; \Z[a] \oplus \Z[b] \;\cong\; \Z^2. \]

<p>The seam-crossing counts \(\varphi\) and \(\psi\) deserve a second look. A chain is something you walk on; \(\varphi\) and \(\psi\) are something that counts you as you pass. A function on edges that gives \(0\) on every boundary is called a <em>cocycle</em>, and these two are our first. With them the fourth recurring idea, the reversed arrows, has slipped into the chapter after all: Part IV is built on them.</p>

<p><strong>The whole surface.</strong> Orient all 18 triangles anticlockwise in the picture and add them up: \(T = \sum \pm t\), with the signs that make each triangle anticlockwise. Every interior edge is shared by two triangles that run along it in opposite directions, so it cancels. The rim edges cancel too, because the glued sides of the square are traversed in opposite directions (the bottom left to right, the top right to left). So \(\partial T = 0\). The 2-cycles form a group of rank \(18 - 17 = 1\), generated by \(T\) (as for the sphere: the coefficients of \(T\) are \(\pm 1\)), and \(B_2 = 0\), so</p>

\[ H_0(T^2) \cong \Z, \qquad H_1(T^2) \cong \Z^2, \qquad H_2(T^2) \cong \Z. \]

<Figure num="3.3.7" title="The torus and its generators" hint="Drag to rotate · pick a view">
	<TorusGenerators3D />
	{#snippet caption()}The 3×3 torus wrapped onto a doughnut. The gold loop \(a\) runs once around the tube and the rose loop \(b\) once around the hole; their classes generate \(H_1 \cong \Z^2\). “Slide \(a\) to \(a'\)” pushes the gold loop from the bottom row to the middle row \(a'\) of the grid. The strip that it sweeps, six triangles painted violet, has the two loops as its rim: \(a - a' = \partial(\text{strip})\), so \([a'] = [a]\). “The 2-cycle” orients all 18 triangles coherently; their sum \(T\) has no boundary and generates \(H_2 \cong \Z\).{/snippet}
</Figure>

<h3 id="six-cells">The torus again, from six cells</h3>

<p>Fifty-four simplices is a lot of bookkeeping for one doughnut, and “a computer finds” is an unsatisfying end to a computation. So cut the same torus more cleverly. Glue the square’s opposite sides as before, but cut it along one diagonal only. All four corners become a single vertex \(v\). The sides become two edges, \(a\) along the bottom and top and \(b\) up the left and right, and the diagonal is a third edge \(c\). There are two triangles, \(L\) below the diagonal and \(U\) above it: six cells in all. This is not a simplicial complex, since all three corners of each triangle are the same point, but it is a Δ-complex (<Ref to="topology/simplicial-complexes" hash="delta-complexes" />), and chains, boundaries and homology work exactly as before <Cite k="hatcher2002" loc="Example 2.3" />. Here is the whole computation; Figure 3.3.8 takes it one step at a time.</p>

<p><strong>Degree 0.</strong> Every edge starts and ends at \(v\), so \(\partial a = v - v = 0\), and the same goes for \(b\) and \(c\). So \(\partial_1 = 0\): every 1-chain is a cycle, \(Z_1 = C_1 \cong \Z^3\), and \(H_0 = C_0 \cong \Z\).</p>

<p><strong>Degree 1.</strong> Walk around \(L\): along \(a\), up \(b\), back down the diagonal. Walk around \(U\): up \(b\), along \(a\), back down the diagonal. The two triangles have the same rim,</p>

\[ \partial L \;=\; a + b - c \;=\; \partial U, \]

<p>so the boundaries are the multiples of a single chain, \(B_1 = \Z\,(a + b - c)\), and \(H_1 = \Z^3 / \Z\,(a + b - c)\). To recognise this group, send \(xa + yb + wc\) to \((x + w,\, y + w)\). This homomorphism \(C_1 \to \Z^2\) is onto, and its kernel consists of the multiples of \(a + b - c\), because \(x + w = y + w = 0\) forces \(x = y = -w\). By the first isomorphism theorem, \(H_1 \cong \Z^2\), with basis \([a]\) and \([b]\).</p>

<p><strong>Degree 2.</strong> \(\partial(pL + qU) = (p + q)(a + b - c)\), which vanishes only when \(q = -p\). There are no 3-cells, so \(H_2 = Z_2 = \Z\,(L - U) \cong \Z\). In \(L - U\) both triangles turn the same way round; the diagonal is walked once in each direction and cancels, each pair of glued sides cancels, and what is left is the whole torus.</p>

<Figure num="3.3.8" title="The torus by hand" hint="Step through · drag the diagonal">
	<TorusSixCells />
	{#snippet caption()}Hatcher’s two-triangle torus, labelled as in Figures 2.5.12 and 4.2.3. One vertex makes \(\partial_1\) zero; the two triangles share one rim, so \(\partial_2\) has two equal columns; one relation turns \(\Z^3\) into \(\Z^2\). In step 4, push the diagonal \(c\) across \(L\) and it becomes \(a\) followed by \(b\): \([c] = [a] + [b]\).{/snippet}
</Figure>

<p>Six cells, a few lines, and the same answer as fifty-four simplices: \(\Z, \Z^2, \Z\). The single relation deserves a picture of its own. In \(H_1\) it says \([c] = [a] + [b]\). The diagonal loop, which goes once around the tube and once around the hole, is homologous to “once around \(a\), then once around \(b\)”, because \(c - (a + b) = -\partial L\): push \(c\) across \(L\) and it becomes \(a\) followed by \(b\). That settles the claim about the \((1, 1)\) loop in <Ref to="homology/cycles-and-boundaries" />.</p>

<p>Two different cuttings of one torus gave the same groups. Luck? No: in <Ref to="homology/invariance" /> we will see that homology depends only on the space, never on how it was cut, and that is what licenses shortcuts like this one. Aleph 0’s video <em>What is algebraic topology?</em>, a hand-drawn quarter of an hour, does this computation on a single notebook page and then turns to that very worry <Cite k="aleph0-2025" />.</p>

<p>Look at the seven results side by side (they are under the pictures in Figure 3.3.4). A point and a disk: \(\Z, 0, 0\). Two points: \(\Z^2\). A circle: \(\Z, \Z\). A figure eight: \(\Z, \Z^2\). A sphere: \(\Z, 0, \Z\). A torus: \(\Z, \Z^2, \Z\). In every case the numbers match what the eye sees: pieces, loops, cavities. The difference is that now they are theorems, computed by a procedure that works for any complex whatsoever.</p>

<p>
	One more look at the seven answers before we go on; this is a side road. Add up the Betti numbers of each. A point has total \(1\), a circle \(1 + 1 = 2\), a torus, which is a circle times a circle, \(1 + 2 + 1 = 4\). The doubling goes on: multiply by one more
	circle and the total doubles again (<Ref to="big-picture/homological-algebra" hash="kunneth" /> will show why), so a
	product of \(r\) circles, an \(r\)-dimensional torus, has total \(2^r\). That number appears
	in an open conjecture, which says that a space with few holes cannot have too much symmetry.
</p>

<Conjecture k="toral-rank">
	<p>
		A torus can rotate itself: turn each circle factor by its own angle, and every point moves unless all the angles are whole turns.
		The conjecture says that a space admitting such an \(r\)-fold rotation, in which no point is held in place by more than finitely many of the rotations, needs at least as many holes as the
		torus itself has, counted by the total of its Betti numbers.
	</p>
</Conjecture>

<h2 id="h0-counts-pieces">\(H_0\) counts the pieces</h2>

<p>Back to the main road. In every example, \(H_0\) was \(\Z^c\), with \(c\) the number of pieces. That is a theorem <Cite k="munkres1984" loc="Thm 7.1" />, and its proof shows in miniature how homology arguments go.</p>

<p>Recall from <Ref to="topology/spaces" /> that two points of a space lie in the same <Term t="path-component">path component</Term> when some path joins them. In a simplicial complex, every point lies in some simplex and can be joined to a vertex by a straight segment inside it; and two vertices lie in the same path component if and only if they are joined by an <em>edge path</em>, a sequence of edges each sharing an endpoint with the next. So the path components of \(K\) are the pieces of its edge graph.</p>

<Theorem id="thm-h0">
	{#snippet head()}\(H_0\) is free on the pieces{/snippet}
	<p>If \(K\) has \(c\) path components, then \(H_0(K) \cong \Z^c\). A basis is given by the classes of \(c\) vertices, one chosen in each component.</p>
</Theorem>

<Proof>
	<p><em>Step 1: vertices in the same piece are homologous.</em> If \([u,v]\) is an edge, then \([v] - [u] = \partial[u,v]\) is a boundary, so \([u] = [v]\) in \(H_0\). Along an edge path \(u = v_0, v_1, \dots, v_m = w\) we get \([u] = [v_1] = \cdots = [w]\). Choose a vertex \(p_i\) in each component \(K_i\). Every vertex is then homologous to the chosen vertex of its component, so every 0-chain is homologous to some combination \(n_1[p_1] + \cdots + n_c[p_c]\).</p>
	<p><em>Step 2: different pieces are independent.</em> For each component \(K_i\) let \(\varepsilon_i\) be “the sum of the coefficients on \(K_i\)”: \(\varepsilon_i\big(\sum_v a_v [v]\big) = \sum_{v \in K_i} a_v\). Each edge lies inside a single component, and \(\partial[u,v] = [v] - [u]\) has coefficient sum \(0\) there, so every \(\varepsilon_i\) vanishes on \(B_0\). Hence \(\varepsilon = (\varepsilon_1, \dots, \varepsilon_c)\) gives a well-defined homomorphism \(H_0(K) \to \Z^c\). It sends \([p_i]\) to the \(i\)-th basis vector, so it is onto. And it is one-to-one: by Step 1 every class is \(\sum n_i [p_i]\), whose image is \((n_1, \dots, n_c)\), which is zero only if every \(n_i = 0\).</p>
</Proof>

<Figure num="3.3.9" title="H₀ counts pieces" hint="Click or tap edges · then two vertices">
	<ComponentCounter />
	{#snippet caption()}Each piece of the graph gets its own colour, and \(H_0 \cong \Z^c\). The rank formula agrees: \(b_0 = n_0 - \rank\partial_1\). Choose two vertices in the same piece and the figure shows an edge path between them, a 1-chain whose boundary is their difference; in different pieces no such chain exists.{/snippet}
</Figure>

<p>As you add and remove edges, watch the second line of the readout too. The rank formula turns the theorem into \(\rank\partial_1 = n_0 - c\). For a graph \(b_1 = n_1 - \rank\partial_1\), so \(b_1 = E - V + c\), Kirchhoff’s count of independent loops from <Ref to="homology/cycles-and-boundaries" />. Every edge you add either joins two pieces (and \(b_0\) drops by one) or closes a loop (and \(b_1\) rises by one). Never both, never neither. Hold on to that observation: the Euler–Poincaré formula below is the same remark, made in every dimension.</p>

<h2 id="reduced-homology">Reduced homology</h2>

<p>A point has \(H_0 \cong \Z\). Nothing is wrong with that, since the \(\Z\) counts the single piece, but it means that “a space with no holes at all” does not have all its homology groups equal to zero. In <Ref to="homology/cycles-and-boundaries" /> we met the same nuisance from the other side: a 0-dimensional hole is a <em>gap</em> between pieces, and \(c\) pieces have only \(c - 1\) gaps between them. Many statements become cleaner if we take one copy of \(\Z\) out of \(H_0\). The tool is the map \(\varepsilon\) we already used for the triangle.</p>

<Definition id="def-reduced">
	{#snippet head()}Reduced homology \(\tilde H_k\){/snippet}
	<p>The <dfn>augmentation</dfn> of a non-empty complex \(K\) is the homomorphism \(\varepsilon\colon C_0(K) \to \Z\), \(\varepsilon\big(\sum_v a_v[v]\big) = \sum_v a_v\). Attaching it to the end of the chain complex gives the <dfn>augmented chain complex</dfn></p>
	\[ \cdots \xrightarrow{\;\partial_2\;} C_1(K) \xrightarrow{\;\partial_1\;} C_0(K) \xrightarrow{\;\varepsilon\;} \Z \to 0, \]
	<p>and its homology is the <dfn>reduced homology</dfn>: \(\tilde H_0(K) = \ker\varepsilon / \im\partial_1\), and \(\tilde H_k(K) = H_k(K)\) for \(k \ge 1\).</p>
</Definition>

<p>Read \(\tilde H_k\) as “H tilde \(k\)”. For this to be a chain complex we need \(\varepsilon \circ \partial_1 = 0\), and indeed \(\varepsilon(\partial[u,v]) = \varepsilon([v] - [u]) = 1 - 1 = 0\). The only change from ordinary homology is in degree 0, where only the 0-chains whose coefficients add up to zero are now cycles: one point minus another, for instance, but no longer a single point.</p>

<p>There is a picture behind that extra \(\Z\). Some authors, as <Ref to="topology/simplicial-complexes" /> mentioned, count the empty set as a face of dimension \(-1\). The boundary formula agrees with them: leave out the only vertex of \([v]\), and what remains is the empty set. So give the empty face a chain group of its own, \(\Z\), and let it be the boundary of every vertex. That is \(\varepsilon\).</p>

<Proposition id="prop-reduced">
	<p>\(H_0(K) \cong \tilde H_0(K) \oplus \Z\). In particular, if \(K\) has \(c\) pieces then \(\tilde H_0(K) \cong \Z^{c-1}\): one \(\Z\) for each gap.</p>
</Proposition>

<Proof>
	<p>The augmentation induces an onto homomorphism \(\varepsilon\colon H_0(K) \to \Z\) (it vanishes on boundaries), whose kernel is \(\tilde H_0(K)\). Pick any vertex \(v\). The map \(\Z \to H_0(K)\), \(n \mapsto n[v]\), undoes \(\varepsilon\) on the \(\Z\) side, and that <Ref to="foundations/abelian-groups" hash="short-exact">splits</Ref> \(H_0(K)\) as \(\tilde H_0(K) \oplus \Z\): every class \(x\) is \(\varepsilon(x)[v]\) plus a class that \(\varepsilon\) sends to \(0\). The count follows from the theorem on components <Cite k="munkres1984" loc="Thm 7.2" />.</p>
</Proof>

<p>Now the examples read more naturally.</p>

<div class="table-wrap">
	<table>
		<thead>
			<tr><th>space</th><th>\(\tilde H_0\)</th><th>\(\tilde H_1\)</th><th>\(\tilde H_2\)</th><th>in words</th></tr>
		</thead>
		<tbody>
			<tr><td>point, disk</td><td>\(0\)</td><td>\(0\)</td><td>\(0\)</td><td>no holes at all</td></tr>
			<tr><td>two points \(S^0\)</td><td>\(\Z\)</td><td>\(0\)</td><td>\(0\)</td><td>one gap between pieces</td></tr>
			<tr><td>circle \(S^1\)</td><td>\(0\)</td><td>\(\Z\)</td><td>\(0\)</td><td>one loop</td></tr>
			<tr><td>sphere \(S^2\)</td><td>\(0\)</td><td>\(0\)</td><td>\(\Z\)</td><td>one cavity</td></tr>
			<tr><td>figure eight \(S^1 \vee S^1\)</td><td>\(0\)</td><td>\(\Z^2\)</td><td>\(0\)</td><td>two loops</td></tr>
			<tr><td>torus \(T^2\)</td><td>\(0\)</td><td>\(\Z^2\)</td><td>\(\Z\)</td><td>two loops, one cavity</td></tr>
		</tbody>
	</table>
</div>

<p>Two patterns stand out. Every sphere has a single hole, in its own dimension: \(\tilde H_k(S^n) \cong \Z\) when \(k = n\) and \(0\) otherwise. We have checked it for \(n = 0, 1, 2\), using the hollow \((n+1)\)-simplex as a model of \(S^n\); the general case is proved in <Ref to="homology/exact-sequences" />. And wedging adds reduced homology: the figure eight is two circles joined at a point, and its \(\tilde H_1 = \Z \oplus \Z\) is the sum of theirs. Reduced homology is mostly a convenience for stating results like these cleanly. Nothing is lost by using it, since ordinary homology is recovered by adding back one \(\Z\) in degree 0.</p>

<h2 id="euler-poincare">The Euler–Poincaré formula</h2>

<p>In <Ref to="topology/euler-characteristic" /> you met the Euler characteristic</p>

\[ \chi(K) = n_0 - n_1 + n_2 - n_3 + \cdots, \]

<p>vertices minus edges plus triangles, and so on. Subdividing a triangulation changes every \(n_k\), yet the alternating sum stays put. That chapter told you why, and asked you to wait for the proof: the alternating count of pieces equals the alternating count of holes. Here is the proof <Cite k="hatcher2002" loc="Thm 2.44" />.</p>

<Theorem id="thm-euler-poincare" label="Theorem (Euler–Poincaré)">
	<p>For a finite simplicial complex \(K\) and Betti numbers taken over any field (for instance \(\Q\) or \(\Z/2\)),</p>
	\[ \chi(K) \;=\; \sum_k (-1)^k\, n_k \;=\; \sum_k (-1)^k\, b_k. \]
</Theorem>

<Proof>
	<p>Write \(r_k = \rank\partial_k\). The rank formula says \(b_k = n_k - r_k - r_{k+1}\), that is, \(n_k = b_k + r_k + r_{k+1}\) for every \(k\). For a surface this says \(n_0 = b_0 + r_1\), \(n_1 = b_1 + r_1 + r_2\) and \(n_2 = b_2 + r_2\), so
	\(n_0 - n_1 + n_2 = (b_0 + r_1) - (b_1 + r_1 + r_2) + (b_2 + r_2) = b_0 - b_1 + b_2\): each rank occurs twice, with opposite signs. In general, multiply by \((-1)^k\) and add over all \(k\):</p>
	\[ \sum_k (-1)^k n_k = \sum_k (-1)^k b_k + \sum_k (-1)^k (r_k + r_{k+1}). \]
	<p>In the last sum each \(r_j\) appears twice: once as \(r_k\) with \(k = j\), with sign \((-1)^j\), and once as \(r_{k+1}\) with \(k = j - 1\), with sign \((-1)^{j-1}\). The two cancel. The end terms vanish too, since \(r_0 = 0\) and \(r_{N+1} = 0\) beyond the top dimension \(N\). So the last sum is \(0\).</p>
</Proof>

<p>You can watch the cancellation in Figure 3.3.3. Every ribbon joins squares of one column to equally many squares of the next, and neighbouring columns count with opposite signs. So take all the ribbons away, together with the squares they join (the figure has a switch for it): the alternating sum does not change, and only the holes are left.</p>

<p>Figure 3.3.10 tells the same story as a film. Build a complex one simplex at a time, always adding faces before the simplices they bound. With coefficients in a field, each new \(k\)-simplex does exactly one of two things. Either its boundary was already a boundary, and then it creates a new \(k\)-cycle (\(b_k\) goes up by one), or its boundary was a cycle that did not yet bound, and then it fills that cycle in (\(b_{k-1}\) goes down by one). In both cases \(\chi\) changes by \((-1)^k\), and so does \(b_0 - b_1 + b_2 - \cdots\). The two alternating sums start equal (both \(0\) for the empty complex) and change in lockstep, so they are always equal.</p>

<p>The ledger is also an algorithm. Cecil Delfinado and Herbert Edelsbrunner used it to compute Betti numbers one simplex at a time <Cite k="delfinado-edelsbrunner1995" />, and pairing each killer with the class it kills is where persistent homology begins (<Ref to="homology/persistence" />).</p>

<Figure num="3.3.10" title="Euler–Poincaré as a ledger" hint="Play or drag · hover or tap the squares">
	<EulerPoincare />
	{#snippet caption()}Building a complex one simplex at a time. Each square in row \(C_k\) is one \(k\)-simplex. A gold square created a new class; a teal square killed a class one dimension lower. A creator that was later killed is drawn hollow; point at it, and you see the teal simplex that killed it. Each such pair cancels in the alternating sum, and the solid gold squares that remain are counted by the Betti numbers. When the building is finished, row \(C_k\) is the column \(C_k\) of Figure 3.3.3 again: \(\rank\partial_k\) teal squares, \(\rank\partial_{k+1}\) hollow ones, and \(b_k\) solid ones.{/snippet}
</Figure>

<p>Three things follow at once.</p>

<ul>
	<li><strong>The numbers agree.</strong> Sphere: \(4 - 6 + 4 = 2 = 1 - 0 + 1\). Torus: \(9 - 27 + 18 = 0 = 1 - 2 + 1\). Figure eight: \(5 - 6 = -1 = 1 - 2\).</li>
	<li><strong>\(\chi\) belongs to the shape, not to the cutting.</strong> In <Ref to="homology/invariance" /> we will see that the Betti numbers of a space do not depend on how it is triangulated. Then their alternating sum does not depend on it either, and that sum is \(\chi\). Subdividing changes \(n_0, n_1, n_2\) wildly but cannot change a single Betti number.</li>
	<li><strong>Why Lhuilier’s picture frame gave 0.</strong> The frame of <Ref to="topology/euler-characteristic" /> is a torus, and \(1 - 2 + 1 = 0\) is why its \(V - E + F\) is \(0\) rather than \(2\). More generally, a closed orientable surface of genus \(g\) has \(b_0 = 1\), \(b_1 = 2g\), \(b_2 = 1\) (we computed \(g = 1\); the general case is in <Ref to="homology/exact-sequences" />), so \(\chi = 2 - 2g\). A doughnut “has one hole” but two independent loops; that is why \(\chi\) drops by \(2\) per handle.</li>
</ul>

<History title="A proof made simpler">
	<p>Poincaré proved the formula \(\sum (-1)^k n_k = \sum (-1)^k b_k\) in 1899, working with his incidence matrices <Cite k="poincare1899" />. In the summer of 1928 Heinz Hopf lectured in Göttingen on a generalisation of it, a first step towards counting the fixed points of a map, and Emmy Noether sat in. Under her influence, he wrote, his proof became “wesentlich durchsichtiger und einfacher”, considerably more transparent and simpler, once it was phrased with groups: the bookkeeping above, with the traces of a map in place of ranks. Decades later Hopf recalled how new this basis-free view had been. He was not even sure, he wrote, whether the concept of a “homology group” had yet appeared anywhere “schwarz auf weiß”, in black and white <Cite k="hirzebruch1999" />.</p>
</History>

<h2 id="cliffhanger">A cliffhanger: two surfaces, one set of numbers</h2>

<p>Let us compute one more surface, and to keep the work light, let us do it over \(\Z/2\), as in <Ref to="homology/cycles-and-boundaries" />. There a chain is a set of simplices, the boundary keeps the faces that appear an odd number of times, and orientations never matter.</p>

<p>Take the 3×3 grid again, but this time glue the top of the square to the bottom <em>with a flip</em>: the top row reads \(0, 2, 1, 0\) instead of \(0, 1, 2, 0\). The left and right sides are still glued straight. The result is the <Term t="klein-bottle">Klein bottle</Term> \(K\) of <Ref to="topology/gluing" />, the surface that cannot be built in ordinary space without passing through itself.</p>

<Figure num="3.3.11" title="The Klein bottle grid">
	<div class="kgrid">
		<div>
			<Svg viewBox={torus.L.viewBox} maxHeight={250} label="The 3 by 3 torus grid, with the bottom row in gold and the left column in rose">
				<FlatComplex L={torus.L} edgeCoef={(e) => ta[e] || tb[e]} coefColor={(e) => (ta[e] ? 'var(--gold-bright)' : 'var(--rose)')} labelSize={1.1} />
			</Svg>
			<p class="kcap ui">torus: top row \(0, 1, 2, 0\)</p>
		</div>
		<div>
			<Svg viewBox={klein.L.viewBox} maxHeight={250} label="The 3 by 3 Klein bottle grid, with the bottom row in gold and the left column in rose; the top row is the bottom row reversed">
				<FlatComplex L={klein.L} edgeCoef={(e) => ka[e] || kb[e]} coefColor={(e) => (ka[e] ? 'var(--gold-bright)' : 'var(--rose)')} labelSize={1.1} />
			</Svg>
			<p class="kcap ui">Klein bottle: top row \(0, 2, 1, 0\)</p>
		</div>
	</div>
	{#snippet caption()}Two gluings of the same grid. In the first the top row repeats the bottom row, giving the torus; in the second it repeats it backwards, giving the Klein bottle. Gold: the bottom row \(a\). Rose: the left column \(b\).{/snippet}
</Figure>

<p>The counts are the same as for the torus: \(9\) vertices, \(27\) edges, \(18\) triangles, and you can check that every edge still lies in exactly two triangles. Over \(\Z/2\) the ranks are the same too, and we can find them without a computer. The grid is in one piece, so \(\rank\partial_1 = 9 - 1 = 8\). Now take a 2-cycle that contains some triangle. It must also contain the neighbour across each side, or that side would be left as a loose edge; and then the neighbours of the neighbours, and so on. So a 2-cycle is all 18 triangles or none, \(\ker\partial_2\) has dimension \(1\), and \(\rank\partial_2 = 18 - 1 = 17\). The mod-2 Betti numbers are</p>

\[ b_0 = 9 - 8 = 1, \qquad b_1 = 27 - 8 - 17 = 2, \qquad b_2 = 18 - 17 = 1, \]

<p>the same \(1, 2, 1\) as for the torus. The bottom row \(a\) and the left column \(b\) generate \(H_1(K;\Z/2) \cong (\Z/2)^2\), and we can show it as we did for the torus, by counting crossings; only now we count mod 2, and directions do not matter. Count how often a chain runs across the <em>middle</em> column of small squares: once for \(a\), not at all for \(b\), and for the rim of any triangle either not at all or twice, which is \(0\) mod 2. Then count how often it runs across the top row of squares: not at all for \(a\), once for \(b\), and again \(0\) for every rim. So none of \(a\), \(b\) and \(a + b\) is a boundary, and since \(b_1 = 2\), the classes \([a]\) and \([b]\) generate everything. (Why the middle column? The flip exchanges the other two: the seam edge drawn in the left column at the top is drawn in the right column at the bottom, so counting across one of them would make no sense. The middle column is glued to itself.) The Euler characteristic is no help either: it is \(9 - 27 + 18 = 0\) for both.</p>

<Figure num="3.3.12" title="Same numbers, different surfaces" hint="Drag to rotate">
	<TorusKleinPair lens="Z2" />
	{#snippet caption()}The torus and the Klein bottle, each built from the 3×3 grid. Through the \(\Z/2\) lens they look identical: one piece, two independent loops \(a\) and \(b\), and the sum of all triangles (violet) as a 2-cycle. Yet one surface is orientable and the other is not.{/snippet}
</Figure>

<p>Now the whole chapter as a single machine. A shape goes in, and while it is still half outside, its homology begins to come out on the other side. It is written as a list, always in the order \(H_0\), \(H_1\), \(H_2\). Send the shapes through with whole numbers first. Then switch to \(\Z/2\) and watch the last two.</p>

<Figure num="3.3.13" title="The machine" hint="Press play · or push the shapes through by hand">
	<Machine />
	{#snippet caption()}Shapes on the left of the line, algebra on the right. The question marks stand for what we have not computed yet: over the integers we only know \(H_0\) of the Klein bottle. Mod 2 we know all three, and what comes out for it is what came out for the torus.{/snippet}
</Figure>

<p>So here are two surfaces that <Ref to="topology/manifolds" /> showed to be different. One is orientable and the other is not; one sits happily in space and the other cannot. And yet they have the same Euler characteristic and the same mod-2 Betti numbers. Has homology failed us?</p>

<p>Not quite. Working mod 2, we threw away the signs, and the signs are where orientation lives. In the next chapter we redo the Klein bottle over the integers, and something new appears: a class that is not zero, but whose double is. (If you remember the table in <Ref to="foundations/abelian-groups" />, you have a suspicion already.) Homology will tell the torus and the Klein bottle apart after all.</p>

<h2 id="exercises">Exercises</h2>

<Exercise level={1} title="A single edge">
	<p>Let \(K\) consist of one edge \([0,1]\) and its two vertices. Write down \(\partial_1\) as a matrix, and compute \(H_0(K)\) and \(H_1(K)\). Which vertices are homologous?</p>
	{#snippet solution()}
		<p>\(C_0 \cong \Z^2\), \(C_1 \cong \Z\), and \(\partial[0,1] = [1] - [0]\), so \(\partial_1\) is the column \((-1, 1)\) of rank \(1\). Since \(\partial_1(n[0,1]) = n([1]-[0])\) is zero only for \(n = 0\), \(Z_1 = 0\) and \(H_1 = 0\). In degree 0, \(B_0 = \Z\,([1]-[0])\), and \(a[0] + b[1] \mapsto a + b\) identifies \(H_0 = \Z^2/B_0\) with \(\Z\). The two vertices are homologous because their difference is the boundary of the edge. Betti numbers: \(b_0 = 2 - 0 - 1 = 1\), \(b_1 = 1 - 1 - 0 = 0\).</p>
	{/snippet}
</Exercise>

<Exercise level={1} title="Filling one triangle at a time">
	<p>Take a square with vertices \(0, 1, 2, 3\) (in order around it), its four sides \([0,1], [1,2], [2,3], [0,3]\), and the diagonal \([0,2]\). Compute \(b_1\) in three cases: (a) no triangles; (b) only the triangle \([0,1,2]\); (c) both triangles \([0,1,2]\) and \([0,2,3]\). Describe a generator of \(H_1\) in case (b).</p>
	{#snippet hint()}
		<p>The graph is connected, so \(\rank\partial_1 = 4 - 1 = 3\). Each added triangle raises \(\rank\partial_2\) by one, because the triangles’ boundaries are independent.</p>
	{/snippet}
	{#snippet solution()}
		<p>Here \(n_0 = 4\), \(n_1 = 5\) and \(\rank\partial_1 = 3\). (a) No triangles: \(b_1 = 5 - 3 - 0 = 2\), the two triangular loops. (b) \(\rank\partial_2 = 1\): \(b_1 = 5 - 3 - 1 = 1\). The surviving hole is the loop \(0 \to 2 \to 3 \to 0\), that is \([0,2] + [2,3] - [0,3]\); the other loop, around \([0,1,2]\), is now a boundary. (c) \(\rank\partial_2 = 2\): \(b_1 = 5 - 3 - 2 = 0\), and \(b_2 = 2 - 2 = 0\). The filled square is a disk.</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Homologous or not?">
	<p>On the 3×3 torus, let \(a\) be the bottom row and \(b\) the left column, as in the text. (a) Is the middle row \(a' = [3,4] + [4,5] - [3,5]\) homologous to \(a\)? (b) Is \(a + b\) homologous to \(a - b\)? (c) Is the loop \(0 \to 1 \to 4 \to 0\) homologous to zero?</p>
	{#snippet solution()}
		<p>(a) Yes. The six triangles of the bottom strip, each oriented anticlockwise in the picture, form a 2-chain whose boundary is \(a - a'\): the vertical and diagonal edges inside the strip cancel in pairs, the strip’s two short sides are glued and cancel, and what is left is the bottom row run rightward and the middle row run leftward. (Figure 3.3.7 shows this strip.) (b) No. Their difference is \(2b\), and the seam-crossing count \(\psi\) gives \(\psi(2b) = 2\), while \(\psi\) of every boundary is \(0\). (c) Yes. As a chain it is \([0,1] + [1,4] - [0,4]\), and that is \(\partial[0,1,4]\), the boundary of a single triangle.</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="The 3-sphere">
	<p>The boundary of a 4-simplex, \(\partial\Delta^4\), has vertices \(0, \dots, 4\) and every simplex on at most four of them; it is a triangulated 3-sphere. (a) Check that its f-vector, the number of simplices in each dimension, is \((5, 10, 10, 5)\). (b) Explain why \(\rank\partial_1 = 4\). (c) Given that \(\rank\partial_2 = 6\) and \(\rank\partial_3 = 4\), find all its Betti numbers and check the Euler–Poincaré formula.</p>
	{#snippet solution()}
		<p>(a) The number of \((k+1)\)-element subsets of a 5-element set is \(\binom{5}{k+1}\): \(5, 10, 10, 5\) for \(k = 0, 1, 2, 3\). (b) The complex is connected, so \(b_0 = 1\), and \(b_0 = n_0 - \rank\partial_1\) forces \(\rank\partial_1 = 5 - 1 = 4\). (c) \(b_1 = 10 - 4 - 6 = 0\), \(b_2 = 10 - 6 - 4 = 0\), \(b_3 = 5 - 4 - 0 = 1\). Euler–Poincaré: \(5 - 10 + 10 - 5 = 0 = 1 - 0 + 0 - 1\). One 3-dimensional cavity, as a 3-sphere should have. (The relation among the five tetrahedra is \(\partial[0,1,2,3,4]\), the boundary of the missing solid 4-simplex, which is why \(\rank\partial_3 = 5 - 1\).)</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Kirchhoff from Euler–Poincaré">
	<p>Let \(G\) be a graph with \(V\) vertices, \(E\) edges and \(c\) connected pieces. Use the Euler–Poincaré formula, with no further computation, to show that \(b_1(G) = E - V + c\).</p>
	{#snippet solution()}
		<p>A graph has no simplices of dimension \(2\) or more, so \(b_k = 0\) for \(k \ge 2\), and \(b_0 = c\) by the theorem on components. Euler–Poincaré reads \(V - E = b_0 - b_1 = c - b_1\), so \(b_1 = E - V + c\).</p>
	{/snippet}
</Exercise>

<Exercise level={3} title="Reduced Euler–Poincaré">
	<p>Write \(\tilde b_k = \rank\tilde H_k(K)\). Show that \(\sum_k (-1)^k \tilde b_k = \chi(K) - 1\). Deduce that every complex with all reduced homology zero, such as a point, a disk or a solid tetrahedron, has \(\chi = 1\).</p>
	{#snippet solution()}
		<p>By the proposition on reduced homology, \(\tilde b_0 = b_0 - 1\), while \(\tilde b_k = b_k\) for \(k \ge 1\). So \(\sum (-1)^k \tilde b_k = \sum (-1)^k b_k - 1 = \chi(K) - 1\) by Euler–Poincaré. If all \(\tilde b_k = 0\), then \(\chi(K) = 1\). Check: the solid tetrahedron has \(4 - 6 + 4 - 1 = 1\).</p>
	{/snippet}
</Exercise>

<Exercise level={3} title="Why the signs matter">
	<p><Ref to="homology/chains" /> tried out a boundary with no minus signs, over the integers: \(\partial^+[i,j] = [i] + [j]\) and \(\partial^+[i,j,k] = [j,k] + [i,k] + [i,j]\). It gave \(\partial^+\partial^+[0,1,2] = 2[0] + 2[1] + 2[2]\), which is not zero. (a) Explain why “\(\ker\partial^+ / \im\partial^+\)” then makes no sense on the filled triangle. (b) On the hollow triangle nothing goes wrong in this way, since there are no triangles. Compute \(\ker\partial^+ / \im\partial^+\) there in degree 1. Does it find the hole? (c) What changes over \(\Z/2\)?</p>
	{#snippet hint()}
		<p>For (b), write out \(\partial^+(x[0,1] + y[0,2] + w[1,2]) = 0\) as three equations, one for each vertex.</p>
	{/snippet}
	{#snippet solution()}
		<p>(a) The 1-chain \(\partial^+[0,1,2]\) lies in the image of \(\partial^+\) but not in its kernel. The “boundaries” are not all “cycles”, and we can divide a group only by something that sits inside it. (b) The equations are \(x + y = 0\), \(x + w = 0\) and \(y + w = 0\). The first two give \(y = w = -x\), and then the third says \(-2x = 0\), so \(x = 0\). The kernel is \(0\), and so is the quotient: the one hole there is has been missed. (c) Mod 2 we have \(-1 = 1\), so \(\partial^+ = \partial\) and both troubles disappear; in (b), \(-2x = 0\) no longer forces \(x = 0\), and the loop \([0,1] + [0,2] + [1,2]\) is found. That is why mod-2 homology can ignore orientations, while integer homology needs the alternating signs.</p>
	{/snippet}
</Exercise>

<h2 id="summary">Summary</h2>

<Recap>
	<ul>
		<li>Inside the chain group \(C_k\) sit the cycles \(Z_k = \ker\partial_k\) and the boundaries \(B_k = \im\partial_{k+1}\). Because \(\partial\partial = 0\), every boundary is a cycle: \(B_k \subseteq Z_k\).</li>
		<li>The homology group is the quotient \(H_k = Z_k/B_k\): cycles, where two cycles count as the same when they differ by a boundary. Its elements are the homology classes \([z]\).</li>
		<li>The Betti number \(b_k\) is the rank of \(H_k\). Over a field it is computed by the rank formula \(b_k = n_k - \rank\partial_k - \rank\partial_{k+1}\), a consequence of rank–nullity.</li>
		<li>Point \(\Z\); two points \(\Z^2\); circle \(\Z, \Z\); disk \(\Z, 0, 0\); sphere \(\Z, 0, \Z\); figure eight \(\Z, \Z^2\); torus \(\Z, \Z^2, \Z\).</li>
		<li>\(H_0 \cong \Z^c\), where \(c\) is the number of pieces. Reduced homology removes one \(\Z\) from \(H_0\), so that a point has no homology at all and the only non-zero \(\tilde H_k(S^n)\) is a \(\Z\) in degree \(n\).</li>
		<li>Euler–Poincaré: \(\chi = \sum (-1)^k n_k = \sum (-1)^k b_k\). Every simplex either creates or kills one class.</li>
		<li>Mod 2, the torus and the Klein bottle both have Betti numbers \(1, 2, 1\). Integer coefficients tell them apart, and the difference comes from torsion, the subject of the next chapter.</li>
	</ul>
</Recap>

<h2 id="further-reading">Further reading</h2>

<FurtherReading
	items={[
		{
			title: 'Algebraic Topology, Chapter 2',
			author: 'Allen Hatcher',
			url: 'https://pi.math.cornell.edu/~hatcher/AT/AT.pdf',
			note: 'The standard graduate text, free online. Section 2.1 motivates homology with graphs and then defines simplicial and singular homology; Theorem 2.44 is Euler–Poincaré.',
			kind: 'book',
			free: true
		},
		{
			title: 'Graphs, Surfaces and Homology',
			author: 'Peter Giblin',
			url: 'https://doi.org/10.1017/CBO9780511779534',
			note: 'The gentlest complete textbook: graphs, then surfaces, then homology, with hundreds of exercises. Third edition, Cambridge 2010.',
			kind: 'book'
		},
		{
			title: 'Elements of Algebraic Topology',
			author: 'James R. Munkres',
			url: 'https://doi.org/10.1201/9780429493911',
			note: 'A careful, classic treatment of simplicial homology with oriented simplices, reduced homology and many worked computations (chapter 1).',
			kind: 'book'
		},
		{
			title: 'Homology Theory — A Primer',
			author: 'Jeremy Kun',
			url: 'https://jeremykun.com/2013/04/03/homology-theory-a-primer/',
			note: 'A programmer-friendly introduction: cycles, boundaries and Betti numbers by row reduction, with code.',
			kind: 'web',
			free: true
		},
		{
			title: 'Computational Topology: An Introduction',
			author: 'Herbert Edelsbrunner and John Harer',
			url: 'https://doi.org/10.1090/mbk/069',
			note: 'Homology from the algorithmic side (chapters IV–V), leading into persistence; includes the incremental “creator or killer” view of Figure 3.3.10.',
			kind: 'book'
		},
		{
			title: 'Emmy Noether and Topology',
			author: 'Friedrich Hirzebruch',
			url: 'https://hirzebruch.mpim-bonn.mpg.de/98/6/preprint_1997_34.pdf',
			note: 'A short, charming lecture on how Betti numbers became homology groups in Göttingen in the 1920s, with letters from Hopf and Vietoris.',
			kind: 'paper',
			free: true
		},
		{
			title: 'An introduction to homology (Algebraic Topology 30)',
			author: 'N. J. Wildberger',
			url: 'https://www.youtube.com/watch?v=ShWdSNJeuOg',
			note: 'A visual, example-first video lecture at a beginner pace.',
			kind: 'video',
			free: true
		}
	]}
/>

<style>
	.kgrid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.5rem 1rem;
		padding: 1rem 1.1rem 0.6rem;
	}
	@media (max-width: 520px) {
		.kgrid {
			grid-template-columns: 1fr;
		}
	}
	.kcap {
		text-align: center;
		font-size: 0.78rem;
		color: var(--ink-faint);
		margin: 0.3rem 0 0 !important;
		letter-spacing: 0.06em;
	}
</style>
