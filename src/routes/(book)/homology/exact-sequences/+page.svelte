<script lang="ts">
	import Epigraph from '$lib/components/prose/Epigraph.svelte';
	import Ahead from '$lib/components/prose/Ahead.svelte';
	import Definition from '$lib/components/prose/Definition.svelte';
	import Theorem from '$lib/components/prose/Theorem.svelte';
	import Lemma from '$lib/components/prose/Lemma.svelte';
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
	import Ref from '$lib/components/prose/Ref.svelte';
	import FurtherReading from '$lib/components/prose/FurtherReading.svelte';
	import Cite from '$lib/components/prose/Cite.svelte';
	import ExactBeads from '$lib/figures/homology/exact-sequences/ExactBeads.svelte';
	import ZigZag from '$lib/figures/homology/exact-sequences/ZigZag.svelte';
	import CrushDisk from '$lib/figures/homology/exact-sequences/CrushDisk.svelte';
	import ExcisionPicture from '$lib/figures/homology/exact-sequences/ExcisionPicture.svelte';
	import CircleArcs from '$lib/figures/homology/exact-sequences/CircleArcs.svelte';
	import MVSphere from '$lib/figures/homology/exact-sequences/MVSphere.svelte';
	import SliceSurfaces from '$lib/figures/homology/exact-sequences/SliceSurfaces.svelte';
	import MVSquares from '$lib/figures/homology/exact-sequences/MVSquares.svelte';
	import MobiusDouble from '$lib/figures/homology/exact-sequences/MobiusDouble.svelte';
	import RimWalk from '$lib/figures/homology/exact-sequences/RimWalk.svelte';
	import CellularCalc from '$lib/figures/homology/exact-sequences/CellularCalc.svelte';
</script>

<Epigraph author="Allen Hatcher" source="Algebraic Topology (2002), Chapter 2"
	>The maximally efficient method is known as cellular homology, whose power comes perhaps from the fact that it is ‘homology squared’ — homology defined in terms of homology.</Epigraph
>

<p class="lead">
	Nobody computes the homology of a space by writing down every simplex. A torus triangulated finely enough to look smooth has thousands of triangles, and singular homology has uncountably many singular simplices. Instead, mathematicians compute the way cartographers map a large country: one region at a time, keeping careful track of where neighbouring maps overlap.
</p>

<p>
	You already know the simplest version of this idea. If a space \(X\) is the union of two pieces \(U\) and \(V\), its Euler characteristic obeys an inclusion–exclusion rule, \(\chi(X) = \chi(U) + \chi(V) - \chi(U\cap V)\), the rule for counting the people in two overlapping clubs. Try it on a circle cut into two overlapping arcs, an upper one and a lower one. Each arc is a bent segment, with \(\chi = 1\). They overlap in two short arcs, one at each end, so \(\chi(U\cap V) = 2\). And indeed \(\chi(S^1) = 1 + 1 - 2 = 0\). But look for the hole. Neither arc has one, and neither piece of the overlap has one. The circle’s hole is in none of the pieces: it lives in the <em>way they are joined</em>, the two bits of overlap connected once through the upper arc and again through the lower. A count cannot point at that. A group can.
</p>

<p>
	This chapter upgrades inclusion–exclusion from <em>numbers</em> to <em>groups</em>. The upgrade is called the Mayer–Vietoris sequence, and in Section 4 it finds the circle’s hole and hands it over as a generator. To state it we first need the language it is written in, exact sequences, and two companions: relative homology, which ignores part of a space, and excision, which says that ignoring is harmless. We finish with cellular homology, the workhorse that turns a picture of a space into its homology in a few lines.
</p>

<Ahead>
	<p>
		These are the tools homology is actually computed with, in research and in the rest of this book. Long exact sequences reappear in cohomology (<Ref to="cohomology/cohomology-groups" />) and in the Ext and Tor of <Ref to="big-picture/homological-algebra" />, where the zig-zag of Section 2 becomes the snake lemma. Relative homology and excision underlie Poincaré duality (<Ref to="cohomology/poincare-duality" />). Mayer–Vietoris has twins for de Rham cohomology (<Ref to="cohomology/de-rham" />) and for Čech cohomology (<Ref to="cohomology/sheaves" />). And the cell structures of this chapter are the scaffolding for cup products (<Ref to="cohomology/cup-product" />).
	</p>
</Ahead>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="exactness">Exactness: nothing lost, nothing extra</h2>

<p>
	The circle has already told us that cutting does not split homology into a sum: the whole has a hole that none of its parts has. What we get instead is a chain of groups and maps in which each group is pinned in place by its neighbours. The property that does the pinning is exactness.
</p>

<p>
	Recall from <Ref to="foundations/abelian-groups" /> that a sequence of homomorphisms \(A\xrightarrow{\,f\,}B\xrightarrow{\,g\,}C\) is <Term t="exact-sequence">exact</Term> at \(B\) if
</p>
\[ \im f = \ker g. \]
<p>
	Read the two halves separately. \(\im f\subseteq\ker g\) says that \(g\) kills everything \(f\) produces: \(g\circ f = 0\). And \(\ker g\subseteq\im f\) says that everything \(g\) kills was produced by \(f\). <strong>Nothing lost, nothing extra:</strong> what one map hands forward is exactly what the next map throws away. A longer sequence \(\cdots\to A_{k+1}\to A_k\to A_{k-1}\to\cdots\) is exact if it is exact at every inner group.
</p>

<p>Short sequences carry familiar facts in this new language. Here \(0\) is the group with one element, and the maps to and from it are the only ones possible.</p>
<ul>
	<li>\(0\to A\xrightarrow{f} B\) is exact exactly when \(f\) is <strong>injective</strong>: the kernel of \(f\) must equal the image of the zero group, which is \(\{0\}\).</li>
	<li>\(A\xrightarrow{f} B\to 0\) is exact exactly when \(f\) is <strong>surjective</strong>: the kernel of the map to \(0\) is all of \(B\), and it must equal the image of \(f\).</li>
	<li>\(0\to A\xrightarrow{f}B\to 0\) is exact exactly when \(f\) is an <strong>isomorphism</strong>.</li>
	<li>
		\(0\to A\xrightarrow{f}B\xrightarrow{g}C\to 0\) is a <Term t="short-exact-sequence">short exact sequence</Term>: \(f\) is injective, \(g\) is surjective, and \(\im f = \ker g\). Then \(A\) sits inside \(B\) as a subgroup and \(C\cong B/A\), by the first isomorphism theorem. You can think of \(B\) as “built from” \(A\) and \(C\).
	</li>
</ul>

<Example title="Two short exact sequences">
	<p>
		\(0\to\Z\xrightarrow{\ \times2\ }\Z\xrightarrow{\ \bmod 2\ }\Z/2\to 0\): doubling is injective, reducing mod \(2\) is surjective, and the even numbers are both the image of doubling and the kernel of reduction.
	</p>
	<p>
		\(0\to\Z\xrightarrow{\ x\mapsto(x,0)\ }\Z\oplus\Z/2\xrightarrow{\ (x,y)\mapsto y\ }\Z/2\to0\): the first factor goes in, and the second factor comes out. This sequence has the same two ends as the first one, \(\Z\) and \(\Z/2\), but a different middle: \(\Z\oplus\Z/2\) has an element of order two, and \(\Z\) does not. So the ends of a short exact sequence do not always determine the middle. That subtlety will matter in Section 6.
	</p>
</Example>

<Question>
	<p>
		Suppose \(0\to\Z\to G\to\Z/2\to0\) is an exact sequence of abelian groups. What can \(G\) be? Since \(G/\Z\cong\Z/2\), the group \(G\) is built from one copy of \(\Z\) and one “half step”. The two examples above show both possibilities. Either \(G\cong\Z\), and the half step is a new element whose double is the generator of the old \(\Z\) (the old \(\Z\) sits inside the new one as the even numbers); or \(G\cong\Z\oplus\Z/2\), and the half step is an element of order two. These are the only two. Exactness narrows things down; it does not always decide.
	</p>
</Question>

<p>
	A chain complex \(\cdots\xrightarrow{\partial}C_{n+1}\xrightarrow{\partial}C_n\xrightarrow{\partial}C_{n-1}\to\cdots\) is a sequence with \(\im\partial\subseteq\ker\partial\) everywhere, because \(\partial\circ\partial = 0\). It is exact when the reverse inclusion holds too. The difference between the two is precisely the homology group \(\ker\partial/\im\partial\).
</p>

<KeyIdea>
	<p>
		A chain complex is exact exactly when all its homology groups are zero. <strong>Homology measures the failure of exactness</strong>: the gap between “killed by the next map” and “produced by the previous one”. In Figure 3.6.1 a coloured bead is killed by the next map, and a gold ring marks what the previous map produced. Exactness means that every coloured bead wears a ring and every ring sits on a coloured bead. A coloured bead without a ring is a gap, and the figure paints it rose.
	</p>
</KeyIdea>

<p>
	Four tiny complexes make the slogan concrete; the video <em>What, and why, is coHomology</em> on the K-Theory channel builds the whole subject up from examples this small. In each, compute “killed by the next map” modulo “produced by the previous one” at every spot.
</p>
<ul>
	<li>\(0\to G\to 0\). Nothing is produced and everything is killed, so the homology at \(G\) is all of \(G\).</li>
	<li>\(0\to G\xrightarrow{\ \id\ }G\to 0\). Exact everywhere: the homology is \(0\) at both spots.</li>
	<li>
		\(0\to G\xrightarrow{\ f\ }H\to 0\). The homology is \(\ker f\) at \(G\) and \(H/\im f\) at \(H\): exactly how far \(f\) fails to be injective, and how far it fails to be surjective.
	</li>
	<li>\(G\xrightarrow{\ g\ }H\xrightarrow{\ h\ }K\) with \(h\circ g = 0\). The homology at \(H\) is \(\ker h/\im g\), which vanishes exactly when every element that \(h\) kills comes from \(G\).</li>
</ul>

<Figure num="3.6.1" title="Exactness, bead by bead" hint="Change m and k · touch a bead to follow it">
	<ExactBeads />
	{#snippet caption()}
		The sequence \(0\to\Z\xrightarrow{\times m}\Z\xrightarrow{\bmod k}\Z/k\to0\), with each group drawn as beads. Coloured beads lie in the <em>kernel</em> of the next map, and gold rings mark the <em>image</em> of the previous one. With \(m = k\) the sequence is exact. With \(m = 4\), \(k = 2\) the beads \(\pm2,\pm6\) are in the kernel but wear no ring, so they turn rose: the gap \(2\Z/4\Z\cong\Z/2\) is a homology group. With \(m = 2\), \(k = 4\) the ringed bead \(2\) is not even in the kernel, so this is not a chain complex at all.
	{/snippet}
</Figure>

<p>
	One numerical consequence is used constantly. If \(0\to A_m\to\cdots\to A_1\to A_0\to0\) is an exact sequence of finitely generated abelian groups, then
</p>
\[ \sum_i (-1)^i\,\rank A_i = 0. \]
<p>
	The reason is rank–nullity (<Ref to="foundations/linear-algebra" />) applied at each spot: each group’s rank splits into the part killed by the next map and the part that survives, and exactness makes these pieces cancel in the alternating sum. For example, \(0\to\Z\to\Z^3\to\Z^2\to0\) is consistent, \(1 - 3 + 2 = 0\), while no exact sequence \(0\to\Z\to\Z^3\to\Z\to0\) can exist.
</p>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="long-exact-sequence">From short to long: the zig-zag</h2>

<p>
	The engine of this chapter turns <em>short</em> exact sequences of chain complexes into <em>long</em> exact sequences of homology groups. Here is the input it needs.
</p>

<Definition id="def-ses">
	{#snippet head()}Short exact sequence of chain complexes{/snippet}
	<p>
		Three chain complexes and two <Term t="chain-map">chain maps</Term> between them (<Ref to="homology/invariance" />),
	</p>
	\[ 0 \to A_\bullet \xrightarrow{\ i\ } B_\bullet \xrightarrow{\ j\ } C_\bullet \to 0, \]
	<p>such that in every degree \(n\) the sequence of groups \(0\to A_n\xrightarrow{i} B_n\xrightarrow{j} C_n\to 0\) is short exact.</p>
</Definition>

<p>
	Picture three columns of groups, \(A\), \(B\) and \(C\), with the boundary maps running down each column and the maps \(i\) and \(j\) running across. Every square commutes, because \(i\) and \(j\) are chain maps, and every row is short exact. The basic example is a space and a subspace: \(A_\bullet\) the chains of the subspace, \(B_\bullet\) the chains of the whole space, and \(C_\bullet\) the quotient (Section 3).
</p>

<Theorem id="thm-zigzag" label="Theorem (the zig-zag lemma)">
	<p>
		A short exact sequence of chain complexes \(0\to A_\bullet\to B_\bullet\to C_\bullet\to 0\) gives a long exact sequence of homology groups
	</p>
	\[ \cdots \to H_n(A)\xrightarrow{\ i_*\ } H_n(B)\xrightarrow{\ j_*\ } H_n(C)\xrightarrow{\ \partial_*\ } H_{n-1}(A)\xrightarrow{\ i_*\ } H_{n-1}(B)\to\cdots \]
	<p>The maps \(\partial_*\colon H_n(C)\to H_{n-1}(A)\) are called <dfn>connecting homomorphisms</dfn>.</p>
</Theorem>

<p>
	The maps \(i_*\) and \(j_*\) are the induced maps of the last chapter. The surprise is \(\partial_*\), which <em>lowers</em> the degree by one and jumps from the right-hand column back to the left. It is built by a four-step chase through the diagram, the <dfn>zig-zag</dfn>. Start with a homology class in \(H_n(C)\), represented by a cycle \(c\in C_n\).
</p>
<ol>
	<li><strong>Lift.</strong> \(j\) is surjective, so choose \(b\in B_n\) with \(j(b) = c\).</li>
	<li><strong>Take the boundary.</strong> Form \(\partial b\in B_{n-1}\).</li>
	<li>
		<strong>Notice it dies.</strong> \(j(\partial b) = \partial(j b) = \partial c = 0\), because \(j\) is a chain map and \(c\) is a cycle. So \(\partial b\) lies in the kernel of \(j\), which by exactness is the image of \(i\).
	</li>
	<li><strong>Pull back.</strong> So \(\partial b = i(a)\) for some \(a\in A_{n-1}\), and \(a\) is unique because \(i\) is injective.</li>
</ol>
<p>
	Then \(a\) is a cycle: \(i(\partial a) = \partial(i a) = \partial\partial b = 0\), and \(i\) is injective, so \(\partial a = 0\). Define \(\partial_*[c] = [a]\).
</p>

<Proof>
	{#snippet head()}The connecting map is well defined{/snippet}
	<p>
		We made two choices: the lift \(b\), and the cycle \(c\) representing the class. <em>Another lift</em> \(b'\) differs from \(b\) by something that \(j\) kills, so \(b' - b = i(a'')\) for some \(a''\in A_n\). Then \(\partial b' = \partial b + \partial i(a'') = i(a + \partial a'')\), so \(a\) is replaced by \(a + \partial a''\): the same homology class. <em>Another representative</em> \(c + \partial c''\) can be lifted by \(b + \partial b''\), where \(b''\) lifts \(c''\). Its boundary is still \(\partial b\), since \(\partial\partial b'' = 0\), so \(a\) does not change at all. Finally, \(\partial_*\) is a homomorphism because every step — lifting, taking boundaries, pulling back — can be done additively.
	</p>
</Proof>

<Figure num="3.6.2" title="The zig-zag, with real chains" hint="Step through, or press play">
	<ZigZag />
	{#snippet caption()}
		The connecting map for \(X\) = a filled triangle and \(A\) = its boundary circle, where \(C_n(X,A) = C_n(X)/C_n(A)\) (Section 3). Start with the whole triangle, a relative cycle in the top-right cell. Lift it, take its boundary, and pull back to \(A\). The answer is the loop around the triangle. In \(X\) it is a boundary (teal), but in \(A\) it is a cycle that bounds nothing (gold). So \(\partial_*\) sends “the disk” to “its rim”, giving \(H_2(X,A)\cong H_1(A)\cong\Z\).
	{/snippet}
</Figure>

<Proof>
	{#snippet head()}Exactness at \(H_n(B)\), as a sample{/snippet}
	<p>
		<em>Image inside kernel:</em> \(j_*\circ i_* = (j\circ i)_* = 0\), because \(j\circ i = 0\) already on chains. <em>Kernel inside image:</em> suppose \(j_*[b] = 0\), so \(j(b) = \partial c'\) for some \(c'\in C_{n+1}\). Lift \(c' = j(b')\) and look at \(b - \partial b'\). Then \(j(b - \partial b') = \partial c' - \partial j(b') = 0\), so \(b-\partial b' = i(a)\) for some \(a\). This \(a\) is a cycle, and \(i_*[a] = [b - \partial b'] = [b]\). Exactness at the other two spots is proved by similar chases, all written out by Hatcher <Cite k="hatcher2002" loc="Thm 2.16" />, and <Ref to="big-picture/homological-algebra" /> revisits the argument as the snake lemma.
	</p>
</Proof>

<Intuition>
	<p>
		A long exact sequence is a conveyor belt in which every group is squeezed between its neighbours. If you know most of the groups and maps along the belt, exactness lets you solve for the rest — the way you solve for one unknown in a chain of equations. Two patterns do most of the work:
	</p>
	<ul>
		<li>\(0\to G\to H\to0\) exact forces \(G\cong H\).</li>
		<li>\(0\to G\to 0\) exact forces \(G = 0\).</li>
	</ul>
</Intuition>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="relative-homology">Relative homology: homology after crushing</h2>

<p>
	Sometimes we want homology to ignore part of a space: to focus on what happens near one point, or to study \(X\) with a subspace \(A\) squashed flat. The algebra for this is a quotient — the first of the book’s four recurring ideas, back again.
</p>

<Definition id="def-relative">
	{#snippet head()}Relative homology \(H_n(X,A)\){/snippet}
	<p>
		Let \(A\) be a subspace of \(X\). The <dfn>relative chains</dfn> are the quotient groups \(C_n(X,A) = C_n(X)/C_n(A)\): chains in \(X\), where any chain lying entirely in \(A\) counts as zero. The boundary map passes to the quotient, because \(\partial\) sends chains in \(A\) to chains in \(A\). The <dfn>relative homology</dfn> groups \(H_n(X,A)\) are the homology of this chain complex.
	</p>
</Definition>

<p>Unwinding the quotient gives two concrete descriptions:</p>
<ul>
	<li>a <dfn>relative cycle</dfn> is a chain in \(X\) whose boundary lies in \(A\) (it need not be zero; it only has to vanish once \(A\) is ignored);</li>
	<li>a <dfn>relative boundary</dfn> is a chain of the form \(\partial d + a\), with \(a\) a chain in \(A\).</li>
</ul>

<Example title="A disk relative to its rim">
	<p>
		Let \(X\) be a filled triangle and \(A\) its boundary, the hollow triangle. Every vertex and every edge lies in \(A\), so \(C_0(X,A) = C_1(X,A) = 0\). Only the triangle survives: \(C_2(X,A)\cong\Z\), generated by \([012]\). Its boundary lies in \(A\), so it is a relative cycle, and there is nothing in degree \(3\) for it to be the boundary of. Hence
	</p>
	\[ H_0(X,A) = 0,\qquad H_1(X,A) = 0,\qquad H_2(X,A)\cong\Z. \]
	<p>
		These are exactly the reduced homology groups of the sphere. That is no accident: crush the rim of a disk to a single point and the disk closes up into a sphere.
	</p>
</Example>

<Figure num="3.6.3" title="Crushing the rim" hint="Play or scrub the crush · drag to rotate">
	<CrushDisk />
	{#snippet caption()}
		A disk \(D^2\) whose gold boundary circle \(A = S^1\) is squeezed to a single point. The disk curls up into a sphere, \(D^2/S^1\cong S^2\). The whole disk, a relative \(2\)-cycle of \((D^2,S^1)\), becomes a \(2\)-cycle that covers the whole sphere once. Relative homology is homology after crushing: \(H_n(D^2,S^1)\cong\tilde H_n(S^2)\).
	{/snippet}
</Figure>

<Definition id="def-good-pair">
	{#snippet head()}Good pair{/snippet}
	<p>
		A pair \((X,A)\) is <dfn>good</dfn> if \(A\) is a nonempty closed subspace of \(X\) that is a <Term t="deformation-retraction">deformation retract</Term> of some neighbourhood of itself in \(X\). Every nonempty subcomplex of a simplicial or cell complex qualifies: it can be thickened slightly, and the thickening shrinks back onto it.
	</p>
</Definition>

<Theorem id="thm-good-pairs" label="Theorem (good pairs)">
	<p>For a good pair \((X,A)\), crushing \(A\) to a point induces isomorphisms</p>
	\[ H_n(X,A)\;\cong\;\tilde H_n(X/A)\quad\text{for all $n$.} \]
</Theorem>

<p>
	The neighbourhood condition is a technicality that rules out pathological subspaces. The relative groups behave as if \(A\) had been crushed <Cite k="hatcher2002" loc="Prop. 2.22" />, and the proof rests on excision, which we meet in a moment.
</p>

<h3>The long exact sequence of a pair</h3>

<p>
	The relative chains fit into a short exact sequence of chain complexes, \(0\to C_\bullet(A)\to C_\bullet(X)\to C_\bullet(X,A)\to0\): include, then divide out. The zig-zag lemma turns it into the <dfn>long exact sequence of the pair</dfn>,
</p>
\[ \cdots\to H_n(A)\to H_n(X)\to H_n(X,A)\xrightarrow{\ \partial_*\ }H_{n-1}(A)\to H_{n-1}(X)\to\cdots\to H_0(X,A)\to0. \]
<p>
	Here the connecting map is as concrete as it could be. A relative cycle has its boundary in \(A\), and \(\partial_*\) <em>takes that boundary</em>, which is a cycle in \(A\). When \(A\) is nonempty, the same sequence holds with reduced homology in place of \(H_n(A)\) and \(H_n(X)\), which is often tidier.
</p>

<Example title="Disks relative to their boundary spheres">
	<p>
		Take \(X = D^n\) and \(A = S^{n-1}\). The disk is contractible, so \(\tilde H_k(D^n) = 0\) for all \(k\), and the reduced long exact sequence breaks into pieces
	</p>
	\[ 0 = \tilde H_k(D^n)\to H_k(D^n,S^{n-1})\xrightarrow{\ \partial_*\ }\tilde H_{k-1}(S^{n-1})\to\tilde H_{k-1}(D^n) = 0. \]
	<p>
		By the first pattern in the conveyor-belt box, \(\partial_*\) is an isomorphism: \(H_k(D^n,S^{n-1})\cong\tilde H_{k-1}(S^{n-1})\). In particular \(H_n(D^n,S^{n-1})\cong\tilde H_{n-1}(S^{n-1})\cong\Z\), generated by the whole disk, whose boundary is the whole sphere. (That \(\tilde H_{n-1}(S^{n-1})\cong\Z\) for every \(n\) is proved in Section 5; you have already computed the first few cases.)
	</p>
</Example>

<h3>Excision</h3>

<p>
	Relative chains count anything lying inside \(A\) as zero. So cutting away a piece \(Z\) buried deep inside \(A\) ought to be harmless: nothing in \(Z\) was being counted anyway. Excision says the hope is right.
</p>

<Theorem id="thm-excision" label="Theorem (excision)">
	<p>
		Let \(Z\subseteq A\subseteq X\), with the closure of \(Z\) contained in the interior of \(A\). Then the inclusion \((X\setminus Z,\,A\setminus Z)\hookrightarrow(X,A)\) induces isomorphisms
	</p>
	\[ H_n(X\setminus Z,\,A\setminus Z)\;\cong\;H_n(X,A)\quad\text{for all $n$.} \]
</Theorem>

<p>
	For a simplicial complex this is a tautology. Let \(A\) be a subcomplex of \(X\). A chain of \(X\) modulo chains of \(A\) is a combination of the simplices of \(X\) that do <em>not</em> lie in \(A\), and nothing else. Now cut away simplices of \(A\), any you like, as long as what is left is still a complex. The simplices outside \(A\) are all still there, with the same boundaries, so the relative chain complex is not merely equivalent to the old one: it is the old one. Try to spoil it.
</p>

<Figure num="3.6.4" title="Cut away what does not count" hint="Cut triangles by clicking, or drag across several · try a blue one too">
	<ExcisionPicture />
	{#snippet caption()}
		\(X\) is the whole triangulated disk and \(A\) is the teal collar, including the gold rim where it meets the blue part. Relative homology counts only the blue simplices, the ones outside \(A\). Cut away as much of the collar as you like, and \(H_2(X\setminus Z, A\setminus Z)\cong\Z\) stays, generated by the sum of the blue triangles. Cut a single blue triangle and it is gone.
	{/snippet}
</Figure>

<p>
	For singular homology the same statement needs one genuine idea. A singular simplex may be large, straddling both \(Z\) and the outside of \(A\), and then no cut respects it. The cure is to chop it up by repeated barycentric subdivision (<Ref to="topology/simplicial-complexes" hash="barycentric-subdivision" />) until each piece lies either inside \(A\) or outside \(Z\). Compactness guarantees that this happens after finitely many rounds. If it did not, there would be ever smaller pieces lying in neither set, and they would accumulate at some point of the simplex. That point has a whole neighbourhood which maps into the interior of \(A\) or to the outside of the closure of \(Z\), and the neighbourhood swallows all sufficiently small pieces near the point. Finally, chopping changes a cycle only by a boundary. That is an honest sketch; the details take a few pages <Cite k="hatcher2002" loc="Thm 2.20" />.
</p>

<Warning>
	<p>
		The hypothesis matters: \(Z\) must stay away from the edge of \(A\). Take the disk \(X = D^2\) with \(A = S^1\), and cut out all of \(A\), so that \(Z = A\). What remains is an open disk relative to the empty set, with \(H_2 = 0\), while \(H_2(D^2,S^1)\cong\Z\). The disk has lost its rim, and its boundary no longer has anywhere to go. (In the figure you could cut right up to the gold rim, because the rim itself always stayed.)
	</p>
</Warning>

<h3 id="local-homology">Local homology: a space seen from one point</h3>

<p>
	Excision is what makes homology <em>local</em>: it lets us study a space one region at a time. Push that to the extreme and look at a single point \(x\), by ignoring every chain that misses it.
</p>

<Definition id="def-local">
	{#snippet head()}Local homology{/snippet}
	<p>The <dfn>local homology</dfn> groups of \(X\) at a point \(x\) are the relative groups \(H_k(X,\,X\setminus\{x\})\).</p>
</Definition>

<p>
	They depend only on what \(X\) looks like near \(x\). If \(N\) is a neighbourhood of \(x\), excising everything outside \(N\) gives \(H_k(N, N\setminus\{x\})\cong H_k(X, X\setminus\{x\})\). (Here we assume that the single point \(\{x\}\) is a closed set, as it is in every space of this book.) In a triangulated space we can choose \(N\) to be a small cone with its tip at \(x\), over a base \(L\) that consists of the points at a small fixed distance from \(x\). The cone is contractible, and without its tip it deformation retracts onto \(L\). So the long exact sequence of the pair \((N, N\setminus\{x\})\) gives
</p>
\[ H_k(X,\,X\setminus\{x\})\;\cong\;\tilde H_{k-1}(L). \]
<p>
	This \(L\) is the small sphere of the small-sphere test (<Ref to="topology/manifolds" hash="small-sphere-test" />), and now the test is a proof:
</p>
<ul>
	<li><strong>A point of \(\R^n\)</strong>, or of any \(n\)-manifold without boundary: \(L\) is a sphere \(S^{n-1}\), and the local homology is \(\Z\) in degree \(n\) and \(0\) in every other degree.</li>
	<li><strong>A point on the rim</strong> of a manifold with boundary: \(L\) is half a sphere, which is contractible, so all local homology vanishes. No homeomorphism can take a rim point to an interior point.</li>
	<li><strong>A point where two planes cross</strong> in space: \(L\) is two circles that meet in two points, a connected graph with \(2\) vertices and \(4\) edges, so the local homology is \(\tilde H_1(L)\cong\Z^3\) in degree \(2\). That happens at no point of any manifold. The crossing planes are not a manifold, however you bend them.</li>
</ul>

<Corollary id="cor-local-dimension">
	{#snippet head()}Dimension is a local matter{/snippet}
	<p>If a nonempty open subset of \(\R^m\) is homeomorphic to an open subset of \(\R^n\), then \(m = n\).</p>
</Corollary>

<p>
	A homeomorphism preserves local homology, and the degree in which it is \(\Z\) is \(m\) on one side and \(n\) on the other. This is the local version of invariance of dimension promised in <Ref to="homology/invariance" hash="dimension-and-jordan" />, and it is why a manifold has a well-defined dimension.
</p>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="mayer-vietoris">The Mayer–Vietoris sequence</h2>

<p>
	Now the main tool. Suppose a space is covered by two open sets, \(X = U\cup V\). (More generally it is enough that the <em>interiors</em> of \(U\) and \(V\) cover \(X\).) Four inclusions connect the pieces: \(U\cap V\) sits inside both \(U\) and \(V\), and each of those sits inside \(X\).
</p>

<Theorem id="thm-mv" label="Theorem (Mayer–Vietoris)">
	<p>There is a long exact sequence</p>
	\[ \cdots\to H_n(U\cap V)\xrightarrow{\ \Phi\ }H_n(U)\oplus H_n(V)\xrightarrow{\ \Psi\ }H_n(X)\xrightarrow{\ \partial\ }H_{n-1}(U\cap V)\xrightarrow{\ \Phi\ }\cdots\to H_0(X)\to0, \]
	<p>where</p>
	<ul>
		<li>\(\Phi(x) = (x,\,-x)\): a cycle in the overlap, seen once in \(U\) and once, with a minus sign, in \(V\);</li>
		<li>\(\Psi(u,v) = u + v\): cycles of \(U\) and of \(V\) added together in \(X\);</li>
		<li>\(\partial[z] = [\partial u]\), where the cycle \(z\) of \(X\) has been cut as \(z = u + v\) with \(u\) a chain in \(U\) and \(v\) a chain in \(V\).</li>
	</ul>
	<p>The same holds with reduced homology throughout, provided \(U\cap V\) is not empty.</p>
</Theorem>

<p>
	(Strictly speaking, \(\Phi(x) = (i_*x, -j_*x)\) and \(\Psi(u,v) = k_*u + l_*v\), where \(i,j,k,l\) are the four inclusions. We drop them from the notation.) The minus sign in \(\Phi\) is there to make \(\Psi\circ\Phi = 0\): a cycle in the overlap, added to its own negative, is zero.
</p>

<p>
	The connecting map is the heart of the matter, so read it slowly. A cycle \(z\) in \(X\) can be cut into a piece \(u\) inside \(U\) and a piece \(v\) inside \(V\). The pieces need not be cycles: they have loose ends. But \(\partial u + \partial v = \partial z = 0\), so \(\partial u = -\partial v\). This chain lies in \(U\) (it is the boundary of \(u\)) and in \(V\) (it is minus the boundary of \(v\)), so it lies in \(U\cap V\). It is the record of <em>where the cut was made</em>, and it is a cycle there.
</p>

<p>
	Where does the sequence come from? Let \(C_n(U+V)\) be the chains in \(X\) that are sums of chains in \(U\) and chains in \(V\). There is a short exact sequence of chain complexes
</p>
\[ 0\to C_\bullet(U\cap V)\xrightarrow{\ x\mapsto(x,-x)\ }C_\bullet(U)\oplus C_\bullet(V)\xrightarrow{\ (u,v)\mapsto u+v\ }C_\bullet(U+V)\to0. \]
<p>
	Check the exactness. The first map is injective, and the second is surjective by the definition of \(C_n(U+V)\). A pair \((u,v)\) goes to \(0\) exactly when \(v = -u\), and then \(u\) is a chain in \(U\) and also in \(V\), so it comes from \(U\cap V\). The zig-zag lemma now makes the sequence long, and its connecting map is the \(\partial[z] = [\partial u]\) of the theorem: lift \(z\) to \((u,v)\), take boundaries, and recognize \((\partial u,\partial v) = (\partial u,-\partial u)\) as the image of \(\partial u\).
</p>
<p>
	What is left is to compare \(C_\bullet(U+V)\) with all of \(C_\bullet(X)\). If \(X\) is a simplicial complex and \(U\) and \(V\) are subcomplexes that cover it, every simplex lies in one of the two, so the complexes are equal and the proof is complete. For open sets and singular chains, the subdivision argument behind excision does the work. Every cycle can be chopped until each simplex lies in \(U\) or in \(V\), without changing its class, so the “small” chains have the same homology as all chains <Cite k="hatcher2002" loc="Prop. 2.21" />.
</p>

<Warning>
	<p>
		The hypothesis that the interiors cover \(X\) is not decoration. Split the interval \(X = [0,1]\) as \(U = [0,\tfrac12]\) and \(V = (\tfrac12,1]\). Their union is \(X\) and their intersection is empty, so the sequence would read \(0\to H_0(U)\oplus H_0(V)\to H_0(X)\to 0\) and predict \(H_0(X)\cong\Z^2\): two pieces. But the interval is connected. What went wrong is that neither \(U\) nor \(V\) contains a neighbourhood of the point \(\tfrac12\), so nothing records how the two halves touch. Two open sets that cover \(X\) are always safe, and so are two subcomplexes that cover a simplicial complex.
	</p>
</Warning>

<Example title="The circle, from two arcs">
	<p>
		Back to the circle of the chapter’s opening, cut the way <Ref to="foundations/sets-and-functions" hash="operations" /> cut it to introduce unions and intersections. Cover the circle by an upper arc \(U\) and a lower arc \(V\), each a bit more than half the circle. Both arcs are contractible, and their overlap consists of two short arcs, one around a point \(p\) on the left and one around \(q\) on the right. So \(H_*(U)\) and \(H_*(V)\) are \(\Z\) in degree \(0\) and zero above, while \(H_0(U\cap V)\cong\Z^2\), generated by \([p]\) and \([q]\). The end of the sequence reads
	</p>
	\[ \underbrace{H_1(U)\oplus H_1(V)}_{0}\to H_1(S^1)\xrightarrow{\ \partial\ }\underbrace{H_0(U\cap V)}_{\Z^2}\xrightarrow{\ \Phi\ }\underbrace{H_0(U)\oplus H_0(V)}_{\Z^2}\to H_0(S^1)\to 0. \]
	<p>
		Each of \(p\) and \(q\) is a point of \(U\) and of \(V\), so \(\Phi(x[p] + y[q]) = (x+y,\,-(x+y))\). Its kernel consists of the multiples of \([p]-[q]\), a copy of \(\Z\). Exactness at \(H_1(S^1)\) makes \(\partial\) injective, because the group before it is \(0\), and exactness at \(H_0(U\cap V)\) makes the image of \(\partial\) equal to \(\ker\Phi\). Therefore
	</p>
	\[ H_1(S^1)\;\cong\;\ker\Phi\;\cong\;\Z. \]
	<p>
		The generator is the loop \(z\) that runs from \(q\) over the top to \(p\), inside \(U\), and back along the bottom, inside \(V\): cutting it as \(z = u + v\) gives \(\partial u = p - q\). So the circle’s hole is detected as a mismatch: the two pieces of the overlap are joined to each other through \(U\), and again through \(V\), but not inside the overlap itself. The Euler count at the start of the chapter got the number right; the sequence points at the loop.
	</p>
</Example>

<Figure num="3.6.5" title="A circle from two arcs" hint="Pull the arcs apart · drag p and q">
	<CircleArcs />
	{#snippet caption()}
		The upper arc \(U\) (blue) and the lower arc \(V\) (violet) overlap in two short pieces (gold). The loop \(z\) splits as \(u + v\). Pull the arcs apart and the loose ends of \(u\) appear, at \(p\) and \(q\), in different pieces of the overlap. The connecting map sends \([z]\) to \([\partial u] = [p] - [q]\). Drag the two points: cutting somewhere else moves \(p\) and \(q\) inside their pieces, but never changes this class.
	{/snippet}
</Figure>

<KeyIdea>
	<p>
		<strong>How to read a Mayer–Vietoris sequence.</strong> Exactness on both sides of \(H_n(X)\) pins it between two things you can compute from \(U\), \(V\) and \(U\cap V\) alone:
	</p>
	\[ 0\to\operatorname{coker}\Phi_n\xrightarrow{\ \Psi\ }H_n(X)\xrightarrow{\ \partial\ }\ker\Phi_{n-1}\to0, \]
	<p>
		where \(\Phi_n\) is the map \(H_n(U\cap V)\to H_n(U)\oplus H_n(V)\) and \(\operatorname{coker}\Phi_n = {(H_n(U)\oplus H_n(V))/\im\Phi_n}\). The cokernel holds the cycles that already live in \(U\) or \(V\), modulo those that the overlap identifies. The kernel holds the overlap cycles that become boundaries on both sides — the ones that get “closed up” into new cycles of \(X\) running through both pieces. So the recipe is: pick the pieces, work out \(\Phi\) geometrically (how does each cycle of the overlap sit in \(U\) and in \(V\)?), then take kernels and cokernels.
	</p>
</KeyIdea>

<Remark title="The Euler characteristic, recovered">
	<p>
		Apply the rank rule of Section 1 to the Mayer–Vietoris sequence, with rational coefficients. The alternating sum of ranks along the whole sequence is zero, and regrouping by columns gives \(\chi(X) = \chi(U) + \chi(V) - \chi(U\cap V)\). The inclusion–exclusion count from the opening of the chapter is the numerical shadow of the sequence.
	</p>
</Remark>

<History title="Two Austrians and a union" people="mayer,vietoris">
	<p>
		Vietoris, the younger of the two, finished his doctoral thesis as a prisoner of war in Italy in 1919, published his last paper at 103, and lived to within two months of his 111th birthday <Cite k="oconnor-robertson-vietoris" />. In his Vienna lectures of 1926–27 he defined homology groups, independently of Emmy Noether (<Ref to="homology/homology-groups" />), and he put them in print <Cite k="vietoris1927" />. A new lecturer, Mayer, sat in. Vietoris told him about a problem on the homology of a union, the answer he expected, and a way to prove it. Mayer solved it for Betti numbers in 1929 <Cite k="mayer1929" />, and Vietoris finished the job for the full homology groups in 1930 <Cite k="vietoris1930,reitberger2002" />. By then Mayer, who as a Jew had little hope of a career in Vienna, had become Albert Einstein’s mathematical assistant in Berlin; in 1933 he escaped with the Einsteins to Princeton <Cite k="lessel2023" />.
	</p>
</History>

<p>
	Neither of them wrote down an exact sequence. The idea goes back to Witold Hurewicz in 1941. The word “exact” first appeared in print in 1947, in a paper by John Kelley and Everett Pitcher that also proves the zig-zag lemma of Section 2 <Cite k="kelley-pitcher1947" />, and the Mayer–Vietoris sequence took its modern form in Eilenberg and Steenrod’s <em>Foundations of Algebraic Topology</em> <Cite k="eilenberg-steenrod1952,weibel1999" />. Hatcher calls it “the analog for homology of van Kampen’s theorem” for the fundamental group <Cite k="hatcher2002" loc="Ch. 2 introduction" />.
</p>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="spheres">Spheres, one dimension at a time</h2>

<p>
	Here is the cleanest application, and the promised recomputation of the homology of spheres <Cite k="hatcher2002" loc="Ex. 2.46" />. Cover \(S^n\) by two caps: \(U\), everything north of a latitude a little below the equator, and \(V\), everything south of a latitude a little above it. Each cap is a disk, hence contractible. Their overlap is a band around the equator, which deformation retracts onto the equator, an \(S^{n-1}\).
</p>

<p>
	Use the reduced sequence. All the reduced groups of \(U\) and \(V\) vanish, so every segment of the sequence looks like
</p>
\[ 0\to\tilde H_k(S^n)\xrightarrow{\ \partial\ }\tilde H_{k-1}(U\cap V)\to0, \]
<p>and \(\partial\) is an isomorphism:</p>
\[ \tilde H_k(S^n)\;\cong\;\tilde H_{k-1}(S^{n-1}). \]
<p>
	Each step down in dimension also steps down in degree. Start from \(S^0\), which is two points, so \(\tilde H_0(S^0)\cong\Z\) and every other group vanishes. Then, \(n\) steps later:
</p>

<Theorem id="thm-spheres" label="Theorem (homology of spheres)">
	<p>\(\tilde H_k(S^n)\cong\Z\) if \(k = n\), and \(\tilde H_k(S^n) = 0\) otherwise.</p>
</Theorem>

<Figure num="3.6.6" title="Mayer–Vietoris on the sphere" hint="Step through · drag to rotate">
	<MVSphere />
	{#snippet caption()}
		The sphere as two caps \(U\) (blue) and \(V\) (violet), overlapping in a band (gold) that shrinks to the equator. The table fills in as you step. The connecting map takes the \(2\)-cycle “whole sphere” \(=\) “north cap \(u\)” \(+\) “south cap \(v\)” to \(\partial u\), the equator: this is the isomorphism \(H_2(S^2)\cong H_1(U\cap V)\cong\Z\).
	{/snippet}
</Figure>

<p>
	The geometry of the connecting map is worth a second look. The generator of \(H_2(S^2)\) is the whole sphere. Cut it along the overlap into a northern piece \(u\) and a southern piece \(v\). The boundary of the northern piece is the equator, which generates \(H_1\) of the band. Going up one dimension, a sphere is literally two disks glued along their boundary sphere, and the connecting map remembers the gluing.
</p>

<Remark title="The numerical shadow">
	<p>
		The Euler characteristic version of the same cut reads \(\chi(S^n) = \chi(D^n) + \chi(D^n) - \chi(S^{n-1}) = 2 - \chi(S^{n-1})\). Starting from \(\chi(S^0) = 2\), this gives \(\chi(S^n) = 1 + (-1)^n\): \(2\) for even spheres and \(0\) for odd ones, exactly as the homology groups predict. It is the same even–odd alternation that decided <Ref to="homology/invariance" hash="hairy-ball">the hairy ball theorem</Ref>: only the odd spheres can be combed.
	</p>
</Remark>

<Question>
	<p>
		The same argument works for any space \(X\) in place of \(S^{n-1}\). The <em>suspension</em> \(SX\) (<Ref to="topology/gluing" />) is two cones on \(X\) glued along \(X\). Each cone is contractible and their overlap deformation retracts to \(X\). What does Mayer–Vietoris say about \(\tilde H_{k+1}(SX)\)? (Answer: \(\tilde H_{k+1}(SX)\cong\tilde H_k(X)\). Suspension shifts homology up by one, and \(S^n\) is the \(n\)-fold suspension of \(S^0\).)
	</p>
</Question>

<h3 id="jordan-curve">The Jordan curve theorem, as promised</h3>

<p>
	A simple closed curve \(C\) in the plane has an inside and an outside, however wild it is. The last chapter stated this theorem (<Ref to="homology/invariance" hash="dimension-and-jordan" />) and owed you the proof. Mayer–Vietoris pays the debt in two steps <Cite k="hatcher2002" loc="Prop. 2B.1" />. It is easier to work on the sphere \(S^2\), the plane with one point added at infinity. An <em>arc</em> in \(S^2\) means a subset homeomorphic to \([0,1]\).
</p>

<Lemma id="lem-arc">
	{#snippet head()}An arc does not separate the sphere{/snippet}
	<p>If \(B\subset S^2\) is an arc, then \(\tilde H_k(S^2\setminus B) = 0\) for every \(k\). In particular \(S^2\setminus B\) is path-connected.</p>
</Lemma>

<Proof>
	<p>
		Suppose some cycle \(z\) in \(S^2\setminus B\) is not a boundary there (for \(k = 0\), take \(z\) with coefficients adding up to \(0\)). Cut \(B\) at its midpoint \(m\) into two halves \(B_1\) and \(B_2\), and use the open sets \(U = S^2\setminus B_1\) and \(V = S^2\setminus B_2\). Their intersection is \(S^2\setminus B\). Their union is \(S^2\setminus\{m\}\), a copy of the plane, which is contractible. So the Mayer–Vietoris sequence says that
	</p>
	\[ \tilde H_k(S^2\setminus B)\to\tilde H_k(S^2\setminus B_1)\oplus\tilde H_k(S^2\setminus B_2) \]
	<p>
		is an isomorphism. Hence \(z\) is still not a boundary in the complement of at least one of the halves. Keep that half, cut it in two, and repeat. The result is a sequence of shorter and shorter arcs, each inside the one before, shrinking to a single point \(x\), and \(z\) is not a boundary in the complement of any of them.
	</p>
	<p>
		But the complement of the point \(x\) is contractible, so there \(z = \partial w\) for some chain \(w\). The finitely many simplices of \(w\) fill a compact set that misses \(x\), so it misses a whole neighbourhood of \(x\), and therefore misses the arcs from some stage on. In the complement of those arcs \(z\) <em>is</em> a boundary. This contradiction proves the lemma.
	</p>
</Proof>

<Proof>
	{#snippet head()}The Jordan curve theorem{/snippet}
	<p>
		Choose two points \(p\) and \(q\) on \(C\). They cut it into two arcs \(A\) and \(B\) with common ends \(p\) and \(q\). Take \(U = S^2\setminus A\) and \(V = S^2\setminus B\). Now \(U\cap V = S^2\setminus C\), and \(U\cup V = S^2\setminus\{p,q\}\) is the sphere with two punctures, which is homotopy equivalent to a circle. By the lemma, \(U\) and \(V\) have no reduced homology, so
	</p>
	\[ 0\to\underbrace{H_1(S^2\setminus\{p,q\})}_{\Z}\xrightarrow{\ \partial\ }\tilde H_0(S^2\setminus C)\to0 \]
	<p>
		is exact, and \(\tilde H_0(S^2\setminus C)\cong\Z\). That says exactly that \(S^2\setminus C\) has two path components. Remove the point at infinity to return to the plane. A connected open set stays connected when it loses one point, so there are still two pieces: an unbounded one, which had the point at infinity in it, and a bounded one, which did not.
	</p>
	<p>
		The curve is also the edge of both pieces, as the theorem claims. Take a point \(x\) of \(C\) and this time let \(A\) be a short arc of \(C\) around \(x\), as short as you like, and \(B\) the rest of the curve. By the lemma, some path in \(S^2\setminus B\) runs from an inside point to an outside point. It has to meet \(C\), and it can only do so on \(A\). Just before the first meeting it is still inside, so there are inside points as close to \(x\) as you like. Follow the path from its other end, and the same holds for outside points.
	</p>
</Proof>

<p>
	(The reduced sequence needs \(U\cap V\) to be nonempty. It is: an arc or a closed curve falls apart when two suitable points are removed, and the sphere does not, so neither fills the sphere.) Notice what the connecting map did. In the simplest case a small loop around the puncture \(p\) crosses \(C\) twice, once through \(A\) and once through \(B\). Cut the loop between the crossings, and its two cut points are a point inside the curve and a point outside.
</p>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="torus-and-klein">Doughnuts and bottles</h2>

<p>
	The torus and the Klein bottle are made from the same square (<Ref to="topology/gluing" />). Here we turn that square a quarter turn, so that in both spaces the top and bottom, which we again call \(a\), are glued straight, and the left and right sides are glued straight for the torus and with a flip for the Klein bottle. Mayer–Vietoris sees the difference through one tiny number.
</p>

<p>
	Cut both the same way. Let \(U\) be a horizontal strip through the middle of the square, and \(V\) the strips along the top and bottom edges, which the gluing \(a\) joins into a single strip. Then:
</p>
<ul>
	<li>for the torus, \(U\) and \(V\) are cylinders, and \(U\cap V\) is <strong>two</strong> separate thin annuli;</li>
	<li>
		for the Klein bottle, the flip turns \(U\) and \(V\) into Möbius bands. It also joins the two thin strips of the overlap into <strong>one</strong> annulus, which runs around twice. Leave the square on the right at height \(\tfrac14\) and you come back on the left at height \(\tfrac34\).
	</li>
</ul>
<p>In both cases each of \(U\), \(V\) and each piece of \(U\cap V\) deformation retracts onto a circle.</p>

<p>
	You can make this cut with a bread knife. Slice the torus the way you slice a bagel, and saw the bottle along its plane of symmetry. Then follow the edge of the cut with a finger.
</p>

<Figure num="3.6.7" title="Slice the bagel, saw the bottle" hint="Choose a surface · open and close it · drag to rotate">
	<SliceSurfaces />
	{#snippet caption()}
		The two halves of each surface, opened like a book. The halves \(U\) (blue) and \(V\) (violet) of the torus are cylinders, and the cut consists of two gold circles. The halves of the Klein bottle are Möbius bands, mirror images of each other, and the cut is a single gold circle, which the <Tone night="white" day="dark" /> bead travels in one go. Thicken each half a little beyond the cut, and the overlap \(U\cap V\) is a thin annulus around each gold circle. (In space the bottle has to pass through itself, so each band crosses itself where the neck enters the body.)
	{/snippet}
</Figure>

<Figure num="3.6.8" title="The same cut on the square" hint="Choose a surface · step through">
	<MVSquares />
	{#snippet caption()}
		\(U\) is the middle strip (blue), \(V\) is the top and bottom strips (violet), and the overlap is two thin strips (gold). For the torus the overlap is two circles. For the Klein bottle the flip joins them (matching dots are the same point) into one circle that takes two laps to close. In the table, everything but the last column is known, and exactness does the rest.
	{/snippet}
</Figure>

<h3>The torus</h3>

<p>
	For the torus, \(H_1(U\cap V)\cong\Z^2\), one generator for each overlap circle, and \(H_1(U)\oplus H_1(V)\cong\Z\oplus\Z\), generated by the two core circles. Each overlap circle runs once around each core, so with suitable orientations \(\Phi(x,y) = (x+y,\,-x-y)\) in degree \(1\), and the same formula holds in degree \(0\), where it counts components. The relevant part of the sequence is
</p>
\[ 0\to H_2(T^2)\xrightarrow{\partial}\underbrace{\Z^2}_{H_1(U\cap V)}\xrightarrow{\Phi_1}\underbrace{\Z^2}_{H_1(U)\oplus H_1(V)}\xrightarrow{\Psi}H_1(T^2)\xrightarrow{\partial}\underbrace{\Z^2}_{H_0(U\cap V)}\xrightarrow{\Phi_0}\underbrace{\Z^2}_{H_0(U)\oplus H_0(V)}. \]
<ul>
	<li>\(H_2(T^2)\cong\ker\Phi_1\), the multiples of \((1,-1)\), so \(H_2(T^2)\cong\Z\). Its generator is the whole torus, cut into its two halves.</li>
	<li>
		\(H_1(T^2)\) is caught between \(\operatorname{coker}\Phi_1 = \Z^2/\im\Phi_1\cong\Z\) and \(\ker\Phi_0\cong\Z\). That is, there is a short exact sequence \(0\to\Z\to H_1(T^2)\to\Z\to0\).
	</li>
</ul>
<p>
	A short exact sequence ending in \(\Z\) always <em>splits</em>: choose any element mapping to the generator of the right-hand \(\Z\), and it generates a second copy of \(\Z\) alongside the first. So \(H_1(T^2)\cong\Z^2\). The first generator is a core circle; the second, born from \(\ker\Phi_0\), is a loop that crosses both overlap strips — a loop that goes “around the other way”.
</p>

<h3>The Klein bottle</h3>

<p>
	Now \(U\cap V\) is a single annulus, so \(H_1(U\cap V)\cong\Z\) and \(H_0(U\cap V)\cong\Z\). The key fact is geometric: <strong>the boundary of a Möbius band wraps twice around its core</strong>. The overlap annulus is a thickening of a circle parallel to the boundary of \(U\), and also of \(V\). So the generator of \(H_1(U\cap V)\) is twice the core in each:
</p>
\[ \Phi_1\colon\Z\to\Z^2,\qquad 1\mapsto(2,\,-2). \]

<Figure num="3.6.9" title="The boundary of a Möbius band goes around twice" hint="Play the walk, or drag the bead · drag to rotate">
	<MobiusDouble />
	{#snippet caption()}
		A bead walks once along the teal boundary of a Möbius band, which is a single closed curve. Its shadow on the gold core circle goes around <em>twice</em>. That factor \(2\) is the \(\Phi_1(1) = (2,-2)\) of the Klein bottle computation, and it is where the torsion \(\Z/2\) comes from.
	{/snippet}
</Figure>

<p>Now read the sequence.</p>
<ul>
	<li>\(\Phi_1\) is injective, so \(H_2(K)\cong\ker\Phi_1 = 0\). The Klein bottle has no \(2\)-dimensional class, just as orientability predicted in <Ref to="homology/computing" />.</li>
	<li>In degree \(0\), \(\Phi_0(1) = (1,-1)\) is injective, so \(\ker\Phi_0 = 0\), and \(H_1(K)\cong\operatorname{coker}\Phi_1 = \Z^2/\langle(2,-2)\rangle\).</li>
</ul>
<p>
	To recognize this quotient, change basis: \((1,-1)\) and \((0,1)\) also form a basis of \(\Z^2\), and in that basis we are dividing out by twice the first vector. So
</p>
\[ H_1(K)\;\cong\;\Z/2\oplus\Z, \]
<p>
	in agreement with the Smith normal form computation of <Ref to="homology/computing" /> and with Hatcher’s version of the same cut <Cite k="hatcher2002" loc="Ex. 2.47" />. We have <em>seen</em> the torsion. Twice the core of \(U\) and twice the core of \(V\) are both homologous to the overlap circle, so the difference of the two cores, “once around \(U\)’s core and back around \(V\)’s”, is a loop that is not a boundary but whose double is. That is the element of order two.
</p>

<Remark title="These computations were checked by machine">
	<p>
		The groups in both tables were confirmed by this book’s homology engine on triangulated models, with the strips as actual subcomplexes. In the Klein bottle the overlap circle comes out as exactly twice the core of each Möbius band, in homology.
	</p>
</Remark>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="cellular-homology">Cellular homology: homology squared</h2>

<p>
	Mayer–Vietoris is flexible, but for spaces built from cells there is something faster still. Recall the <Term t="cw-complex">CW complexes</Term> of <Ref to="topology/simplicial-complexes" />, introduced by J. H. C. Whitehead in 1949 <Cite k="whitehead1949" />: start with points, attach edges by their endpoints, attach disks by maps of their boundary circles, attach balls by maps of their boundary spheres, and so on. The \(n\)-skeleton \(X^n\) is everything built after the \(n\)-dimensional cells have been attached. A torus needs only one vertex, two edges and one face; a triangulation needs at least \(7 + 21 + 14\) simplices.
</p>

<p>The theory of this chapter gives three facts about skeleta:</p>
<ol>
	<li>
		<strong>Each step adds its cells and nothing else.</strong> \(H_k(X^n,X^{n-1})\) is zero unless \(k = n\), and \(H_n(X^n,X^{n-1})\) is free abelian with one generator for each \(n\)-cell. The pair is good, and \(X^n/X^{n-1}\) is a wedge of \(n\)-spheres, one for each \(n\)-cell, whose homology we now know. (For \(n = 0\), read \(X^{-1}\) as empty: \(H_0(X^0)\) is free on the points.)
	</li>
	<li>
		<strong>There is nothing above the top.</strong> \(H_k(X^n) = 0\) for \(k\gt n\). By fact 1 and the long exact sequence of the pair, \(H_k(X^{n-1})\) maps onto \(H_k(X^n)\). Go down one skeleton at a time until you reach a set of points, which has no \(H_k\) with \(k\gt0\).
	</li>
	<li>
		<strong>High cells do not matter.</strong> Attaching cells of dimension higher than \(n+1\) does not change \(H_n\), so \(H_n(X^{n+1})\cong H_n(X)\). For \(m\gt n+1\) the groups on both sides of \(H_n(X^{m-1})\to H_n(X^m)\), namely \(H_{n+1}(X^m,X^{m-1})\) and \(H_n(X^m,X^{m-1})\), are zero by fact 1. (If there are cells of every dimension, use that a single chain, being compact, only ever meets finitely many cells.)
	</li>
</ol>

<Definition id="def-cellular">
	{#snippet head()}The cellular chain complex{/snippet}
	<p>
		Let \(C_n^{\mathrm{CW}}(X) = H_n(X^n,X^{n-1})\), the free abelian group on the \(n\)-cells. Its boundary map \(d_n\) is the composite
	</p>
	\[ H_n(X^n,X^{n-1})\xrightarrow{\ \partial_*\ }H_{n-1}(X^{n-1})\to H_{n-1}(X^{n-1},X^{n-2}) \]
	<p>
		of a connecting map and an induced map. Two of these in a row give zero, because \(d_{n}\circ d_{n+1}\) contains two consecutive maps \(H_n(X^n)\to H_n(X^n,X^{n-1})\to H_{n-1}(X^{n-1})\) of the exact sequence of a pair. The homology of \((C^{\mathrm{CW}}_\bullet, d)\) is the <dfn>cellular homology</dfn> of \(X\).
	</p>
</Definition>

<p>
	This is Hatcher’s “homology squared”: the chain groups are themselves homology groups, and the boundary maps are built from the long exact sequences of pairs. Before stating the punchline, let us watch the machine run once by hand.
</p>

<Example title="The torus, one skeleton at a time">
	<p>
		Give the torus its smallest cell structure: one vertex, two edges \(a\) and \(b\), and one face attached along \(aba^{-1}b^{-1}\). The \(1\)-skeleton \(X^1\) is the figure eight \(a\vee b\). The long exact sequence of the good pair \((T^2, X^1)\) contains the stretch
	</p>
	\[ \underbrace{H_2(X^1)}_{0}\to H_2(T^2)\to\underbrace{H_2(T^2,X^1)}_{\Z}\xrightarrow{\ \partial_*\ }\underbrace{H_1(X^1)}_{\Z^2}\to H_1(T^2)\to\underbrace{H_1(T^2,X^1)}_{0}. \]
	<p>
		The labels come from facts we already know. A graph has no \(H_2\). Crushing the figure eight leaves the face with its whole boundary pinched to a point, which is a sphere, so \(H_2(T^2,X^1)\cong\tilde H_2(S^2)\cong\Z\), generated by the face, and \(H_1(T^2,X^1)\cong\tilde H_1(S^2) = 0\).
	</p>
	<p>
		The connecting map takes the face to its boundary: the loop \(aba^{-1}b^{-1}\), which in \(H_1(X^1)\) is \(a + b - a - b = 0\). So \(\partial_* = 0\), and the sequence falls apart into \(0\to H_2(T^2)\to\Z\to0\) and \(0\to\Z^2\to H_1(T^2)\to 0\). Hence \(H_2(T^2)\cong\Z\) and \(H_1(T^2)\cong\Z^2\). The connecting map was computed letter by letter, by adding up exponents: that is the cellular boundary \(d_2\).
	</p>
</Example>

<p>The punchline is that this always works.</p>

<Theorem id="thm-cellular" label="Theorem (cellular homology)">
	<p>\(H_n^{\mathrm{CW}}(X)\cong H_n(X)\) for every CW complex \(X\) and every \(n\).</p>
</Theorem>

<Proof>
	<p>
		Write \(\partial_n\colon H_n(X^n,X^{n-1})\to H_{n-1}(X^{n-1})\) for the connecting map and \(j_n\colon H_n(X^n)\to H_n(X^n,X^{n-1})\) for the induced map, so that \(d_n = j_{n-1}\circ\partial_n\).
	</p>
	<p>
		<em>The cycles.</em> In the sequence of the pair \((X^n,X^{n-1})\) the group before \(H_n(X^n)\) is \(H_n(X^{n-1}) = 0\), by fact 2. So every \(j_n\) is injective, and its image is \(\ker\partial_n\). Since \(j_{n-1}\) is injective too, \(\ker\partial_n = \ker(j_{n-1}\circ\partial_n) = \ker d_n\). Thus \(j_n\) identifies \(H_n(X^n)\) with the cellular cycles \(\ker d_n\).
	</p>
	<p>
		<em>The boundaries.</em> The next pair, \((X^{n+1},X^n)\), gives the exact sequence
	</p>
	\[ H_{n+1}(X^{n+1},X^n)\xrightarrow{\ \partial_{n+1}\ }H_n(X^n)\to H_n(X^{n+1})\to H_n(X^{n+1},X^n) = 0, \]
	<p>
		so \(H_n(X^{n+1})\cong H_n(X^n)/\im\partial_{n+1}\). The identification \(j_n\) takes \(\im\partial_{n+1}\) to \(\im(j_n\circ\partial_{n+1}) = \im d_{n+1}\). With fact 3, \(H_n(X)\cong H_n(X^{n+1})\cong\ker d_n/\im d_{n+1}\).
	</p>
</Proof>

<Remark title="Simplicial equals singular, a promise kept">
	<p>
		A simplicial complex is a CW complex whose \(n\)-cells are its \(n\)-simplices. The group \(H_n(\Delta^n,\partial\Delta^n)\cong\Z\) is generated by the simplex itself <Cite k="hatcher2002" loc="Ex. 2.23" />, so \(H_n(X^n,X^{n-1})\) is the free abelian group on the \(n\)-simplices, and \(d_n\) takes a simplex to its boundary, the alternating sum of its faces. The cellular chain complex <em>is</em> the simplicial one. So the theorem just proved contains another: the simplicial homology of <Ref to="homology/homology-groups" /> agrees with singular homology. <Ref to="homology/invariance" /> asked you to take that on trust, and nothing in our argument has used it.
	</p>
</Remark>

<p>
	To use it, we need to compute \(d_n\) on each cell. The answer is a degree, in the sense of <Ref to="homology/invariance" hash="degree" />. For \(n\ge2\) the <dfn>cellular boundary formula</dfn> says
</p>
\[ d_n(e^n_\alpha) = \sum_\beta d_{\alpha\beta}\,e^{n-1}_\beta, \]
<p>
	where \(d_{\alpha\beta}\) is the degree of the map \(S^{n-1}\to S^{n-1}\) obtained by first attaching the boundary of \(e_\alpha\) to \(X^{n-1}\), and then collapsing everything except the cell \(e_\beta\) to a point. In words: <strong>how many times, counted with signs, the boundary of \(e_\alpha\) runs over \(e_\beta\)</strong> <Cite k="hatcher2002" loc="§2.2, Cellular Boundary Formula" />.
</p>

<p>In low dimensions this needs no topology at all.</p>
<ul>
	<li><strong>Edges:</strong> \(d_1(e) = (\text{end}) - (\text{start})\), exactly as for simplices.</li>
	<li>
		<strong>Faces glued along a word:</strong> if a disk is attached along a word in the edge letters, then the coefficient of an edge \(a\) in \(d_2(\text{face})\) is the <dfn>exponent sum</dfn> of \(a\) in the word. Each occurrence of \(a\) counts \(+1\), and each \(a^{-1}\) counts \(-1\).
	</li>
</ul>

<Figure num="3.6.10" title="Around the rim, letter by letter" hint="Play the walk · choose a word">
	<RimWalk />
	{#snippet caption()}
		Why the degree is an exponent sum. A bead walks once around the rim of the face, and its image runs through the loops of the \(1\)-skeleton: along the arrow for a letter, against it for an inverse. Collapse every loop except \(a\) and only the trips along \(a\) remain, a map from a circle to a circle. The graph counts its net turns. It ends at the degree, which is the coefficient of \(a\) in \(d_2(e^2)\).
	{/snippet}
</Figure>

<p>Two corollaries come for free.</p>
<Corollary id="cor-cellular">
	{#snippet head()}Reading homology off the cells{/snippet}
	<p>
		If \(X\) has no \(n\)-cells, then \(H_n(X) = 0\). If \(X\) has no two cells in adjacent dimensions, then every \(d\) is zero, and \(H_n(X)\) is free abelian on the \(n\)-cells.
	</p>
</Corollary>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="cellular-examples">A gallery of cellular computations</h2>

<h3>Spheres, again</h3>
<p>
	\(S^n\) is one \(0\)-cell with one \(n\)-cell attached by the constant map. For \(n\ge2\) the cells are not in adjacent dimensions, so \(H_0\cong H_n\cong\Z\) and all else vanishes. For \(n = 1\), the single edge has both ends at the single vertex, so \(d_1 = (\text{end}) - (\text{start}) = 0\), and again \(H_0\cong H_1\cong\Z\). Two lines, compared with a whole section of Mayer–Vietoris.
</p>

<h3>Surfaces from words</h3>
<p>
	Every connected closed surface is a polygon with its sides glued in pairs according to a word (<Ref to="topology/gluing" />). Its cell structure has one face, one edge for each letter, and one vertex for each class of corners that the gluing identifies. Then:
</p>
<ul>
	<li>
		<strong>Orientable genus \(g\)</strong>, with word \(a_1b_1a_1^{-1}b_1^{-1}\cdots a_gb_ga_g^{-1}b_g^{-1}\): all corners become one vertex, so \(d_1 = 0\). Every letter appears once with exponent \(+1\) and once with \(-1\), so \(d_2 = 0\). Hence \(H_0\cong\Z\), \(H_1\cong\Z^{2g}\) and \(H_2\cong\Z\), the last generated by the face.
	</li>
	<li>
		<strong>The projective plane</strong>, \(aa\): one vertex, one edge, and \(d_2(\text{face}) = 2a\). So \(H_1\cong\Z/2\) and \(H_2 = \ker d_2 = 0\). The chain complex is the shortest possible picture of torsion: \(0\to\Z\xrightarrow{\times2}\Z\xrightarrow{0}\Z\to0\).
	</li>
	<li>
		<strong>The Klein bottle</strong>, \(abab^{-1}\): exponent sums \(2\) for \(a\) and \(0\) for \(b\), so \(d_2 = 2a\), \(H_1\cong\Z^2/\langle 2a\rangle\cong\Z\oplus\Z/2\) and \(H_2 = 0\). Two lines again.
	</li>
	<li>
		<strong>\(k\) cross-caps</strong>, \(a_1a_1\cdots a_ka_k\): \(d_2 = (2,\dots,2)\). Replacing the basis vector \(a_k\) by \(a_1+\dots+a_k\) turns this into \(2(a_1 + \dots + a_k)\), so \(H_1\cong\Z^{k-1}\oplus\Z/2\) and \(H_2 = 0\).
	</li>
</ul>

<Warning>
	<p>
		Count the vertices honestly. The projective plane can also be written \(abab\), a square with both pairs of sides flipped. Then the four corners fall into <strong>two</strong> classes, not one. Forgetting this gives the wrong \(H_1\). The calculator below does the bookkeeping with the same rule you would use by hand: glue the tails of matching arrows together, and their heads together.
	</p>
</Warning>

<Figure num="3.6.11" title="A cellular homology calculator" hint="Type a word or pick a preset · switch modes for ℝPⁿ and ℂPⁿ">
	<CellularCalc />
	{#snippet caption()}
		Type any word in edge letters (a capital letter or a <code>^-1</code> marks an inverse). The polygon is drawn with its arrows, and its corners are coloured by which vertex of the glued space they become. Alongside it are the cellular chain complex, where \(d_2\) holds the exponent sums and \(d_1\) the ends minus the starts, and the homology, computed with the Smith normal form. Rose groups contain torsion. Try the dunce cap \(aaa^{-1}\): the space is contractible. The second mode shows the cell ladders of \(\RP^n\), \(\CP^n\) and \(S^n\).
	{/snippet}
</Figure>

<h3>Real projective space</h3>
<p>
	The real projective space \(\RP^n\) is the sphere \(S^n\) with each pair of opposite points identified, or equivalently the set of lines through the origin in \(\R^{n+1}\). We met \(\RP^2\) in <Ref to="topology/gluing" />. Building it up one dimension at a time gives a cell structure with exactly one cell in each dimension \(0,1,\dots,n\). The \(k\)-cell is attached by the map \(S^{k-1}\to\RP^{k-1}\) that identifies opposite points.
</p>
<p>
	To find \(d_k\), apply the cellular boundary formula <Cite k="hatcher2002" loc="Ex. 2.42" />. After collapsing \(\RP^{k-2}\), the attaching map covers the \((k-1)\)-sphere twice: once by its northern hemisphere, which is the identity, and once by its southern hemisphere, which differs from the northern one by the antipodal map of \(S^{k-1}\), of degree \((-1)^k\). So
</p>
\[ d_k = 1 + (-1)^k = \begin{cases} 2 & \text{if $k$ is even},\\ 0 & \text{if $k$ is odd}.\end{cases} \]
<p>The cellular chain complex alternates between \(\times2\) and \(0\):</p>
\[ \cdots\xrightarrow{\ \times 2\ }\Z\xrightarrow{\ 0\ }\Z\xrightarrow{\ \times2\ }\Z\xrightarrow{\ 0\ }\Z\to0, \]
<p>which gives</p>
\[ H_k(\RP^n) \cong \begin{cases} \Z & \text{if $k = 0$, or if $k = n$ is odd},\\ \Z/2 & \text{if $k$ is odd and $0 \lt k \lt n$},\\ 0 & \text{otherwise.}\end{cases} \]
<p>
	So \(\RP^3\) has \(H_3\cong\Z\): it is orientable, like every odd-dimensional projective space. With \(\Z/2\) coefficients every \(d_k\) becomes \(0\), and \(H_k(\RP^n;\Z/2)\cong\Z/2\) for every \(0\le k\le n\). Try both in the second mode of the calculator.
</p>

<h3>Complex projective space</h3>
<p>
	The complex projective space \(\CP^n\) is the set of complex lines through the origin in \(\C^{n+1}\), a space of real dimension \(2n\). A line that does not lie in the hyperplane \(z_n = 0\) contains exactly one point with last coordinate \(z_n = 1\), so these lines form a copy of \(\C^n\): an open cell of dimension \(2n\). The other lines lie in \(\C^n\) and form \(\CP^{n-1}\). Repeat, and \(\CP^n\) has one cell in each <em>even</em> dimension \(0,2,4,\dots,2n\), and no others. Since no two cells sit in adjacent dimensions, every boundary map is zero. So
</p>
\[ H_{2k}(\CP^n)\cong\Z\ \ (0\le k\le n),\qquad H_{\text{odd}}(\CP^n) = 0, \]
<p>
	with no computation at all. (\(\CP^1\) is the sphere \(S^2\), the Riemann sphere of complex analysis.) As the previous chapter warned, \(\CP^2\) has the same homology as the wedge \(S^2\vee S^4\), yet the two spaces are different. Telling them apart needs the cup product of <Ref to="cohomology/cup-product" />.
</p>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="exercises">Exercises</h2>

<Exercise level={1} title="Exact or not?">
	<p>
		(a) Is \(0\to\Z\xrightarrow{\times3}\Z\xrightarrow{\bmod3}\Z/3\to0\) exact? What about \(0\to\Z\xrightarrow{\times6}\Z\xrightarrow{\bmod3}\Z/3\to0\)? (b) If \(0\to\Z^3\to B\to\Z^2\to0\) is exact, what is the rank of \(B\)? (c) Explain why \(0\to\Z/2\to\Z\) can never be exact.
	</p>
	{#snippet solution()}
		<p>
			(a) The first is exact: \(\times3\) is injective, reduction is surjective, and \(\im(\times3) = 3\Z = \ker(\bmod3)\). The second is a chain complex (\(6\Z\subseteq3\Z\)) but not exact in the middle: the gap \(3\Z/6\Z\cong\Z/2\).
		</p>
		<p>(b) By the rank rule, \(3 - \rank B + 2 = 0\), so \(\rank B = 5\).</p>
		<p>(c) Exactness would make \(\Z/2\to\Z\) injective. But a homomorphism sends the element of order \(2\) to an element \(x\) with \(2x = 0\), and in \(\Z\) only \(x = 0\) qualifies. So the map is zero, which is not injective.</p>
	{/snippet}
</Exercise>

<Exercise level={1} title="A pair from a long exact sequence">
	<p>
		Use the long exact sequence of the pair to compute \(H_k([0,1],\{0,1\})\) for all \(k\), and check your answer against \(\tilde H_k\) of the space obtained by gluing \(0\) to \(1\).
	</p>
	{#snippet solution()}
		<p>
			The interval is contractible, and \(\{0,1\}\) is two points, with \(\tilde H_0 = \Z\) and nothing else. The reduced sequence gives \(H_1([0,1],\{0,1\})\cong\tilde H_0(\{0,1\})\cong\Z\), generated by the whole interval, whose boundary \(1 - 0\) is the generator of \(\tilde H_0\). All other relative groups are \(0\). Gluing \(0\) to \(1\) gives a circle, with \(\tilde H_1(S^1)\cong\Z\) and nothing else. They match, as the good-pair theorem promises.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="The figure eight by Mayer–Vietoris">
	<p>
		Let \(X = S^1\vee S^1\), two circles joined at a point. Take \(U\) to be the first circle together with a short open stretch of the second near the join, and \(V\) the same with the roles swapped. Compute \(H_*(X)\).
	</p>
	{#snippet solution()}
		<p>
			\(U\) and \(V\) each deformation retract to a circle, and \(U\cap V\) is a small open cross around the join point, which is contractible. In reduced homology the sequence reads \(0 = \tilde H_1(U\cap V)\to\tilde H_1(U)\oplus\tilde H_1(V)\to\tilde H_1(X)\to\tilde H_0(U\cap V) = 0\). So \(H_1(X)\cong\Z\oplus\Z = \Z^2\), and \(H_0(X)\cong\Z\) since \(X\) is connected. The same argument shows that, for any reasonable wedge, \(\tilde H_n(X\vee Y)\cong\tilde H_n(X)\oplus\tilde H_n(Y)\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="A sphere with holes">
	<p>
		Cut \(k\ge1\) small round disks out of a sphere, and let \(F\) be the surface that is left, with its \(k\) rims \(c_1,\dots,c_k\). Apply Mayer–Vietoris to \(S^2 = F\,\cup\) (the \(k\) disks) to compute \(H_1(F)\). Conclude that every \(1\)-cycle on \(F\) is homologous to a combination of rims.
	</p>
	{#snippet solution()}
		<p>
			Let \(U\) be the \(k\) disks and \(V\) be \(F\), both slightly enlarged, so that \(U\cap V\) is \(k\) thin annuli around the rims and \(H_1(U\cap V)\cong\Z^k\), generated by \(c_1,\dots,c_k\). Orient each \(c_i\) as the boundary of its disk. Since \(H_1(U) = 0\) and \(H_1(S^2) = 0\), the sequence contains
		</p>
		\[ H_2(S^2)\xrightarrow{\ \partial\ }\Z^k\xrightarrow{\ \Phi\ }H_1(F)\to0. \]
		<p>
			So \(H_1(F)\) is generated by the rims, which is the last claim, and the only relations are the multiples of \(\partial[S^2]\). Cut the whole sphere into \(u\) = the disks and \(v\) = the rest: \(\partial u = c_1 + \dots + c_k\). Hence \(H_1(F)\cong\Z^k/\langle(1,\dots,1)\rangle\cong\Z^{k-1}\). For \(k = 1\), a disk, it is \(0\); for \(k = 2\), a cylinder, it is \(\Z\). This is the fact that <Ref to="homology/cycles-and-boundaries" /> asked you to believe.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="A Möbius band with a lid">
	<p>
		The projective plane is a Möbius band \(M\) with a disk \(D\) glued along its single rim (<Ref to="topology/gluing" />). Compute \(H_1(\RP^2)\) and \(H_2(\RP^2)\) by Mayer–Vietoris.
	</p>
	{#snippet solution()}
		<p>
			Enlarge both pieces a little, so that they overlap in a thin annulus around the rim. The only map that matters is \(\Phi_1\colon H_1(M\cap D)\to H_1(M)\oplus H_1(D)\), that is, \(\Z\to\Z\oplus0\). The rim runs twice around the core of the band, so \(\Phi_1(1) = (2,0)\). It is injective, so \(H_2(\RP^2)\cong\ker\Phi_1 = 0\). In degree \(0\) the overlap is connected and \(\Phi_0\) is injective, so \(H_1(\RP^2)\cong\operatorname{coker}\Phi_1 = \Z/2\). The lid turns “twice around the core” into a boundary, and once around stays a loop that bounds nothing.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Hats and caps">
	<p>
		Compute the cellular homology of the spaces given by the words (a) \(aaa^{-1}\), the <em>dunce cap</em>, and (b) \(aaa\). Check your answers with the calculator.
	</p>
	{#snippet solution()}
		<p>
			Both words have a single letter, and all corners are identified to one vertex, so \(d_1 = 0\). (a) The exponent sum is \(1 + 1 - 1 = 1\), so \(d_2 = 1\): it is an isomorphism \(\Z\to\Z\). Hence \(H_1 = \Z/1 = 0\) and \(H_2 = \ker d_2 = 0\): the dunce cap has the homology of a point. In fact it is contractible, although no triangulation of it can be collapsed onto a point one face at a time <Cite k="zeeman1963" />. (b) The exponent sum is \(3\), so \(H_1\cong\Z/3\) and \(H_2 = 0\). This space is a “mod 3 projective plane”: a loop that must be traversed three times before it bounds.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Real projective 3-space">
	<p>Write down the cellular chain complex of \(\RP^3\), with integer and with \(\Z/2\) coefficients, and compute both homologies. Which tells you that \(\RP^3\) is orientable?</p>
	{#snippet solution()}
		<p>
			With integers: \(0\to\Z\xrightarrow{d_3 = 0}\Z\xrightarrow{d_2 = \times2}\Z\xrightarrow{d_1 = 0}\Z\to0\). So \(H_0 = \Z\), \(H_1 = \Z/2\), \(H_2 = \ker(\times2)/\im 0 = 0\) and \(H_3 = \ker d_3 = \Z\). Mod \(2\) every map becomes \(0\), so all four groups are \(\Z/2\). The integral top group \(H_3\cong\Z\) is the sign of orientability, as \(H_2\cong\Z\) was for closed surfaces. Mod \(2\) the top group is \(\Z/2\) for every connected closed manifold, orientable or not, so it cannot tell.
		</p>
	{/snippet}
</Exercise>

<Exercise level={3} title="Products of spheres">
	<p>
		For \(n\ge2\), the product \(S^n\times S^n\) has a cell structure with one cell in each of the dimensions \(0\), \(n\), \(n\) and \(2n\). Compute its homology. Then explain why the same shortcut does not apply when \(n = 1\), and what the right answer is in that case.
	</p>
	{#snippet solution()}
		<p>
			For \(n\ge2\) the dimensions \(0, n, n, 2n\) contain no adjacent pair, so all boundary maps vanish: \(H_0\cong\Z\), \(H_n\cong\Z^2\), \(H_{2n}\cong\Z\), and all others are \(0\). For \(n = 1\) the cells have dimensions \(0, 1, 1, 2\), which are adjacent, so the corollary does not apply and we must compute. This is the torus, with word \(aba^{-1}b^{-1}\): \(d_2 = 0\) (exponent sums zero) and \(d_1 = 0\) (one vertex). So the answer has the same shape: \(\Z,\ \Z^2,\ \Z\).
		</p>
	{/snippet}
</Exercise>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="summary">Summary</h2>

<Recap>
	<ul>
		<li><strong>Exactness</strong>, \(\im = \ker\), means nothing lost and nothing extra. A chain complex is exact exactly when its homology vanishes; homology measures the failure of exactness.</li>
		<li>A short exact sequence of chain complexes gives a <strong>long exact sequence</strong> in homology. The connecting map \(\partial_*\) is the zig-zag: lift, take the boundary, pull back.</li>
		<li><strong>Relative homology</strong> \(H_n(X,A)\) uses chains modulo chains in \(A\). For good pairs it equals \(\tilde H_n(X/A)\): homology after crushing \(A\). The pair gives a long exact sequence \(\cdots\to H_n(A)\to H_n(X)\to H_n(X,A)\to H_{n-1}(A)\to\cdots\).</li>
		<li><strong>Excision:</strong> cutting out a piece deep inside \(A\) does not change \(H_n(X,A)\). Homology is local, and local homology tells manifold points from crossings and rims.</li>
		<li><strong>Mayer–Vietoris:</strong> for \(X = U\cup V\), the sequence \(\cdots\to H_n(U\cap V)\to H_n(U)\oplus H_n(V)\to H_n(X)\to H_{n-1}(U\cap V)\to\cdots\) is exact. It is inclusion–exclusion for holes.</li>
		<li>Worked out: \(\tilde H_k(S^n)\cong\tilde H_{k-1}(S^{n-1})\); the Jordan curve theorem; the torus from two cylinders; the Klein bottle from two Möbius bands, where \(1\mapsto 2\) produces the \(\Z/2\).</li>
		<li><strong>Cellular homology</strong> (“homology squared”) uses one generator per cell, and boundary maps given by degrees. It agrees with singular homology, and for a simplicial complex it is simplicial homology. For words, \(d_2\) holds the exponent sums. \(\RP^n\) has \(d_k = 1 + (-1)^k\); \(\CP^n\) has no adjacent cells, so \(H_{2k}\cong\Z\).</li>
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
			note: 'Exact sequences, relative homology and excision in §2.1; cellular homology and Mayer–Vietoris in §2.2, including the sphere and Klein bottle examples (Examples 2.46–2.47) and projective spaces. The source of “homology squared”.',
			kind: 'book',
			free: true
		},
		{
			title: 'A Concise Course in Algebraic Topology',
			author: 'J. Peter May',
			url: 'https://www.math.uchicago.edu/~may/CONCISE/ConciseRevised.pdf',
			note: 'A brisk, axiomatic treatment: homology characterized by its properties (exactness, excision, homotopy invariance), then computed with cellular chains. Best read after this chapter.',
			kind: 'book',
			free: true
		},
		{
			title: 'An Introduction to Algebraic Topology',
			author: 'Joseph J. Rotman',
			url: 'https://link.springer.com/book/10.1007/978-1-4612-4576-6',
			note: 'Unusually patient with diagram chasing: exact sequences, the zig-zag lemma and Mayer–Vietoris are all done in full detail.',
			kind: 'book'
		},
		{
			title: 'Homology Theory: An Introduction to Algebraic Topology',
			author: 'James W. Vick',
			url: 'https://link.springer.com/book/10.1007/978-1-4612-0881-5',
			note: 'Clear chapters on exact sequences, Mayer–Vietoris and the homology of CW complexes, with many computations.',
			kind: 'book'
		},
		{
			title: 'Topology and Geometry',
			author: 'Glen E. Bredon',
			url: 'https://link.springer.com/book/10.1007/978-1-4757-6848-0',
			note: 'Chapter IV treats CW complexes and cellular homology carefully, including the degree computation behind the boundary of real projective space.',
			kind: 'book'
		},
		{
			title: 'Algebraic Topology (recorded lectures)',
			author: 'Pierre Albin, University of Illinois',
			url: 'https://www.youtube.com/playlist?list=PLpRLWqLFLVTCL15U6N3o35g4uhMSBVA2b',
			note: 'A graduate course that follows Hatcher closely, with exact sequences, excision, Mayer–Vietoris and the homology of cell complexes worked out at the board.',
			kind: 'video',
			free: true
		},
		{
			title: 'What, and why, is coHomology',
			author: 'K-Theory (YouTube)',
			url: 'https://www.youtube.com/watch?v=irv1qm_WMRY',
			note: 'Exactness and (co)homology built up algebra first, from complexes with one, two and three terms, with topology arriving only at the end. A good second look at Section 1 for readers who think in algebra.',
			kind: 'video',
			free: true
		},
		{
			title: 'Leopold Vietoris (1891–2002)',
			author: 'Heinrich Reitberger, Notices of the AMS 49 (2002)',
			url: 'https://www.ams.org/notices/200210/fea-vietoris.pdf',
			note: 'Five pages on the life of the man in the name: a thesis finished in a prisoner-of-war camp, the birth of the Mayer–Vietoris sequence in his and Mayer’s own words, the Vietoris complex of the persistence chapter, and a research paper written at 103.',
			kind: 'paper',
			free: true
		}
	]}
/>
