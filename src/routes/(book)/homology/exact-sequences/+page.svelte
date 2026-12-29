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
	import ComplexTimes from '$lib/figures/homology/exact-sequences/ComplexTimes.svelte';
</script>

<Epigraph author="Allen Hatcher" source="Algebraic Topology (2002), Chapter 2"
	>The maximally efficient method is known as cellular homology, whose power comes perhaps from the fact that it is ‘homology squared’ — homology defined in terms of homology.</Epigraph
>

<p class="lead">
	The calculator of <Ref to="homology/computing" /> finds the homology of a space by writing down every simplex. People do not work that way. A torus triangulated finely enough to look smooth has thousands of triangles, and singular homology has uncountably many singular simplices. When mathematicians compute by hand, they work the way cartographers map a large country: one region at a time, keeping careful track of where neighbouring maps overlap.
</p>

<p>
	You have already seen this method work on numbers. If a space \(X\) is the union of two pieces \(U\) and \(V\), its Euler characteristic obeys the rule for counting the people in two overlapping clubs, \(\chi(X) = \chi(U) + \chi(V) - \chi(U\cap V)\). In <Ref to="topology/euler-characteristic" hash="cut-and-paste" /> this rule came with a promise: one day it would grow into something that sees more than a number. Let us first find out what the number misses.
</p>

<p>
	Take a circle and cut it into two arcs, an upper one and a lower one, that overlap a little. <Ref to="foundations/sets-and-functions" hash="operations" /> cut it in the same way and warned you about the overlap: it is not one piece but two, a short arc at each end. Every arc here is a bent segment, with \(\chi = 1\). So the rule gives \(\chi(S^1) = 1 + 1 - 2 = 0\), as it should.
</p>

<p>
	But look for the hole. Neither arc has one, and neither piece of the overlap has one. The circle’s hole is in none of the pieces: it lives in the <em>way they are joined</em>, the two bits of overlap connected once through the upper arc and again through the lower. A count cannot point at that. A group can.
</p>

<p>
	This chapter upgrades inclusion–exclusion from <em>numbers</em> to <em>groups</em>. The upgrade is called the Mayer–Vietoris sequence, and in Section 4 it finds the circle’s hole and hands it over as a generator. To state it we first need the language it is written in, exact sequences, and two companions: relative homology, which ignores part of a space, and excision, which says that what is ignored may just as well be cut away. We finish with cellular homology, which turns a short description of a space, cell by cell, into its homology in a few lines.
</p>

<p>
	On the way we shall pay the debts of the last chapter: the Jordan curve theorem, which was stated but not proved, and the agreement of simplicial and singular homology, which you were asked to take on trust.
</p>

<Ahead>
	<p>
		Three things from this chapter will come back. The cut-and-overlap sequence of Section 4 returns for integrals and fields in <Ref to="cohomology/de-rham" />, and for scraps of information that have to be patched together in <Ref to="cohomology/sheaves" />. The long exact sequences return in <Ref to="cohomology/cohomology-groups" /> with all their arrows reversed. And the zig-zag of Section 2 turns up again in <Ref to="big-picture/homological-algebra" />, where it does its work without any spaces at all and goes by the name of the snake lemma.
	</p>
</Ahead>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="exactness">Exactness: nothing lost, nothing extra</h2>

<p>
	The circle has already told us that cutting does not split homology into a sum: the whole has a hole that none of its parts has. What we get instead is a row of groups and maps in which each group is held in place by its neighbours. The property that does the holding is exactness.
</p>

<p>
	You met it in <Ref to="foundations/abelian-groups" />. A sequence of homomorphisms \(A\xrightarrow{\,f\,}B\xrightarrow{\,g\,}C\) is <Term t="exact-sequence">exact</Term> at \(B\) if
</p>
\[ \im f = \ker g. \]
<p>
	Read the two halves separately. \(\im f\subseteq\ker g\) says that \(g\) kills everything \(f\) produces: \(g\circ f = 0\). And \(\ker g\subseteq\im f\) says that everything \(g\) kills was produced by \(f\). <strong>Nothing lost, nothing extra:</strong> what one map hands forward is what the next map throws away. A longer sequence \(\cdots\to A_{k+1}\to A_k\to A_{k-1}\to\cdots\) is exact if it is exact at every inner group.
</p>

<p>
	Kernels and images are the second of the book’s four ideas: what gets crushed to zero, and what gets reached. Exactness is the case in which the two answers agree.
</p>

<p>Short sequences carry familiar facts in this language. Here \(0\) is the group with one element, and the maps to and from it are the only ones possible.</p>
<ul>
	<li>\(0\to A\xrightarrow{f} B\) is exact if and only if \(f\) is <strong>injective</strong>: the kernel of \(f\) must equal the image of the zero group, which is \(\{0\}\).</li>
	<li>\(A\xrightarrow{f} B\to 0\) is exact if and only if \(f\) is <strong>surjective</strong>: the kernel of the map to \(0\) is all of \(B\), and it must equal the image of \(f\).</li>
	<li>\(0\to A\xrightarrow{f}B\to 0\) is exact if and only if \(f\) is an <strong>isomorphism</strong>.</li>
	<li>
		\(0\to A\xrightarrow{f}B\xrightarrow{g}C\to 0\) is a <Term t="short-exact-sequence">short exact sequence</Term>: \(f\) is injective, \(g\) is surjective, and \(\im f = \ker g\). Then \(A\) sits inside \(B\) as a subgroup and \(C\cong B/A\), by the first isomorphism theorem. You can think of \(B\) as “built from” \(A\) and \(C\).
	</li>
</ul>

<Example title="Two short exact sequences">
	<p>
		\(0\to\Z\xrightarrow{\ \times2\ }\Z\xrightarrow{\ \bmod 2\ }\Z/2\to 0\): doubling is injective, reducing mod \(2\) is surjective, and the even numbers are both the image of doubling and the kernel of reduction.
	</p>
	<p>
		\(0\to\Z\xrightarrow{\ x\mapsto(x,0)\ }\Z\oplus\Z/2\xrightarrow{\ (x,y)\mapsto y\ }\Z/2\to0\): the first factor goes in, and the second factor comes out. This sequence has the same two ends as the first one, \(\Z\) and \(\Z/2\), but a different middle: \(\Z\oplus\Z/2\) has an element of order two, and \(\Z\) does not. So the two ends do not always decide what lies between them. Keep this in mind for the Klein bottle in Section 6.
	</p>
</Example>

<Question>
	<p>
		Suppose \(0\to\Z\to G\to\Z/2\to0\) is an exact sequence of abelian groups. What can \(G\) be? Since \(G/\Z\cong\Z/2\), the group \(G\) is built from one copy of \(\Z\) and one “half step”. The two examples above show both possibilities. Either \(G\cong\Z\), and the half step is a new element whose double is the generator of the old \(\Z\) (the old \(\Z\) sits inside the new one as the even numbers); or \(G\cong\Z\oplus\Z/2\), and the half step can be chosen to have order two. There is no third group. (Take any half step \(x\). Its double \(2x\) lies in the old \(\Z\), so it is a number \(n\). Subtract whole steps from \(x\), and \(n\) goes down by \(2\) each time, until it is \(0\) or \(1\). If it is \(0\), the half step has order two. If it is \(1\), the half step generates everything.) Exactness narrows things down; it does not always decide.
	</p>
</Question>

<p>
	Now look at a chain complex \(\cdots\xrightarrow{\partial}C_{n+1}\xrightarrow{\partial}C_n\xrightarrow{\partial}C_{n-1}\to\cdots\). Because \(\partial\circ\partial = 0\), it is a sequence with \(\im\partial\subseteq\ker\partial\) everywhere: one half of exactness comes with the definition. The other half may fail, and the size of the failure is the quotient \(\ker\partial/\im\partial\), the homology group.
</p>

<KeyIdea>
	<p>
		A chain complex is exact if and only if all its homology groups are zero. <strong>Homology measures the failure of exactness</strong>: the gap between “killed by the next map” and “produced by the previous one”.
	</p>
</KeyIdea>

<p>
	Four tiny complexes make the slogan concrete. At every spot, take what the next map kills and divide by what the previous map produced.
</p>
<ul>
	<li>\(0\to G\to 0\). Nothing is produced and everything is killed, so the homology at \(G\) is all of \(G\).</li>
	<li>\(0\to G\xrightarrow{\ \id\ }G\to 0\). Exact everywhere: the homology is \(0\) at both spots.</li>
	<li>
		\(0\to G\xrightarrow{\ f\ }H\to 0\). The homology is \(\ker f\) at \(G\) and \(H/\im f\) at \(H\). The first group says how far \(f\) is from being injective, the second how far it is from being surjective.
	</li>
	<li>\(G\xrightarrow{\ g\ }H\xrightarrow{\ h\ }K\) with \(h\circ g = 0\). The homology at \(H\) is \(\ker h/\im g\). It is zero if and only if every element that \(h\) kills comes from \(G\).</li>
</ul>

<p>
	In the figure you can break a short exact sequence on purpose, and watch a homology group open up in the gap. The first map multiplies by \(m\), the second reduces modulo \(k\).
</p>

<Figure num="3.6.1" title="Exactness, bead by bead" hint="Change m and k · touch a bead to follow it">
	<ExactBeads />
	{#snippet caption()}
		The sequence \(0\to\Z\xrightarrow{\times m}\Z\xrightarrow{\bmod k}\Z/k\to0\), with each group drawn as beads. Coloured beads lie in the <em>kernel</em> of the next map, and gold rings mark the <em>image</em> of the previous one. In an exact sequence every coloured bead wears a ring, and no other bead does: that happens for \(m = k\). With \(m = 4\), \(k = 2\) the beads \(\pm2,\pm6\) are in the kernel but wear no ring, so they turn rose: the gap \(2\Z/4\Z\cong\Z/2\) is a homology group. With \(m = 2\), \(k = 4\) the ringed bead \(2\) is not even in the kernel, so this is not a chain complex at all.
	{/snippet}
</Figure>

<p>
	Exactness also obeys a counting rule, and we shall use it often. If \(0\to A_m\to\cdots\to A_1\to A_0\to0\) is an exact sequence of finitely generated abelian groups, then
</p>
\[ \sum_i (-1)^i\,\rank A_i = 0. \]
<p>
	The reason is rank–nullity (<Ref to="foundations/linear-algebra" />), applied at each spot. (Count with fractions as coefficients, as in <Ref to="homology/computing" />. The torsion disappears, and ranks become dimensions.) The rank of \(A_i\) splits into two parts: the rank of what the next map kills, and the rank of what it sends on. By exactness, what \(A_i\) sends on is what \(A_{i-1}\) kills. So every part is counted twice, in two neighbouring groups, with opposite signs, and the whole sum cancels. For example, \(0\to\Z\to\Z^3\to\Z^2\to0\) passes the test, \(1 - 3 + 2 = 0\), while no exact sequence \(0\to\Z\to\Z^3\to\Z\to0\) can exist.
</p>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="long-exact-sequence">From short to long: the zig-zag</h2>

<p>
	The central theorem of this chapter takes a <em>short</em> exact sequence of chain complexes and returns a <em>long</em> exact sequence of homology groups. Here is what it takes in.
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
	Picture three columns of groups, \(A\), \(B\) and \(C\), with the boundary maps running down each column and the maps \(i\) and \(j\) running across. Every square commutes, because \(i\) and \(j\) are chain maps, and every row is short exact. The example to keep in mind is a space and a subspace: \(A_\bullet\) holds the chains of the subspace, \(B_\bullet\) the chains of the whole space, and \(C_\bullet\) their quotient (Section 3).
</p>

<Theorem id="thm-zigzag" label="Theorem (the zig-zag lemma)">
	<p>
		A short exact sequence of chain complexes \(0\to A_\bullet\to B_\bullet\to C_\bullet\to 0\) gives a long exact sequence of homology groups
	</p>
	\[ \cdots \to H_n(A)\xrightarrow{\ i_*\ } H_n(B)\xrightarrow{\ j_*\ } H_n(C)\xrightarrow{\ \partial_*\ } H_{n-1}(A)\xrightarrow{\ i_*\ } H_{n-1}(B)\to\cdots \]
	<p>The maps \(\partial_*\colon H_n(C)\to H_{n-1}(A)\) are called <dfn>connecting homomorphisms</dfn>.</p>
</Theorem>

<p>
	The maps \(i_*\) and \(j_*\) are the induced maps of the last chapter. The surprise is \(\partial_*\), which <em>lowers</em> the degree by one and jumps from the right-hand column back to the left. It is built in four steps, which trace a <dfn>zig-zag</dfn> through the diagram. (Figure 3.6.2 takes the same steps with a single triangle, if you would rather see them first.) Start with a homology class in \(H_n(C)\), represented by a cycle \(c\in C_n\).
</p>
<ol>
	<li><strong>Lift.</strong> \(j\) is surjective, so choose \(b\in B_n\) with \(j(b) = c\).</li>
	<li><strong>Take the boundary.</strong> Form \(\partial b\in B_{n-1}\).</li>
	<li>
		<strong>Notice that it dies.</strong> \(j(\partial b) = \partial(j b) = \partial c = 0\), because \(j\) is a chain map and \(c\) is a cycle. So \(\partial b\) lies in the kernel of \(j\), which by exactness is the image of \(i\).
	</li>
	<li><strong>Pull back.</strong> Hence \(\partial b = i(a)\) for some \(a\in A_{n-1}\), and there is only one such \(a\), because \(i\) is injective.</li>
</ol>
<p>
	Then \(a\) is a cycle: \(i(\partial a) = \partial(i a) = \partial\partial b = 0\), and \(i\) is injective, so \(\partial a = 0\). Define \(\partial_*[c] = [a]\).
</p>

<Proof>
	{#snippet head()}The connecting map is well defined{/snippet}
		<p>
			We made two choices: the lift \(b\), and the cycle \(c\) that represents the class. <em>Another lift</em> \(b'\) differs from \(b\) by something that \(j\) kills, so \(b' - b = i(a'')\) for some \(a''\in A_n\). Then \(\partial b' = \partial b + \partial i(a'') = i(a + \partial a'')\), so \(a\) is replaced by \(a + \partial a''\): the same homology class. <em>Another representative</em> \(c + \partial c''\) can be lifted to \(b + \partial b''\), where \(b''\) lifts \(c''\). Its boundary is still \(\partial b\), since \(\partial\partial b'' = 0\), so \(a\) does not change at all. Finally, \(\partial_*\) is a homomorphism, because lifting, taking boundaries and pulling back all respect sums.
		</p>
</Proof>

<Figure num="3.6.2" title="The zig-zag, with real chains" hint="Step through, or press play">
	<ZigZag />
	{#snippet caption()}
		The connecting map for \(X\) = a filled triangle and \(A\) = its boundary circle, with simplicial chains and \(C_n(X,A) = C_n(X)/C_n(A)\) (Section 3). Start with the whole triangle, a cycle in the top-right cell. Lift it, take its boundary, and pull back to \(A\). The answer is the loop around the triangle. In \(X\) it is a boundary (teal), but in \(A\) it is a cycle that bounds nothing (gold). So \(\partial_*\) sends “the disk” to “its rim”, giving \(H_2(X,A)\cong H_1(A)\cong\Z\).
	{/snippet}
</Figure>

<Proof>
	{#snippet head()}Exactness at \(H_n(B)\), as a sample{/snippet}
	<p>
		<em>Image inside kernel:</em> \(j_*\circ i_* = (j\circ i)_* = 0\), because \(j\circ i = 0\) already on chains. <em>Kernel inside image:</em> suppose \(j_*[b] = 0\), so \(j(b) = \partial c'\) for some \(c'\in C_{n+1}\). Lift \(c' = j(b')\) and look at \(b - \partial b'\). Then \(j(b - \partial b') = \partial c' - \partial j(b') = 0\), so \(b-\partial b' = i(a)\) for some \(a\). This \(a\) is a cycle, and \(i_*[a] = [b - \partial b'] = [b]\). The other two spots yield to similar chases <Cite k="hatcher2002" loc="Thm 2.16" />, and <Ref to="big-picture/homological-algebra" /> tells the whole story once more as the snake lemma.
	</p>
</Proof>

<Intuition>
	<p>
		In a long exact sequence every group is squeezed between its neighbours. If you know most of the groups and maps in the row, exactness lets you solve for the rest, as you solve an equation for one unknown. Three patterns do most of the work:
	</p>
	<ul>
		<li>\(0\to G\to H\to0\) exact forces \(G\cong H\).</li>
		<li>\(0\to G\to 0\) exact forces \(G = 0\).</li>
		<li>
			\(A\xrightarrow{f}B\to G\to C\xrightarrow{g}D\) exact builds \(G\) from two parts: \(0\to\operatorname{coker} f\to G\to\ker g\to0\) is a short exact sequence. Here \(\operatorname{coker} f = B/\im f\), the <dfn>cokernel</dfn> of \(f\), is what is left of \(B\) when everything that \(f\) reaches counts as zero. Why is this so? What \(B\) sends into \(G\) is \(B\) with everything that dies on the way counted as zero, and by exactness that is \(\im f\). So \(\operatorname{coker} f\) sits inside \(G\). Dividing \(G\) by it leaves what \(G\) sends on to \(C\), and by exactness that is \(\ker g\).
	</li>
	</ul>
</Intuition>

<Example title="Half of a boundary">
	<p>
		The zig-zag already has something to tell us, before any cutting. Take the integer chains of a space \(X\). Doubling a chain is injective, and dividing by the doubled chains leaves the chains mod \(2\). So \(0\to C_\bullet(X)\xrightarrow{\times2}C_\bullet(X)\xrightarrow{\bmod 2}C_\bullet(X;\Z/2)\to0\) is a short exact sequence of chain complexes, and out comes
	</p>
	\[ \cdots\to H_k(X)\xrightarrow{\ \times2\ }H_k(X)\to H_k(X;\Z/2)\xrightarrow{\ \partial_*\ }H_{k-1}(X)\xrightarrow{\ \times2\ }H_{k-1}(X)\to\cdots \]
	<p>
		What does the connecting map do? Take a cycle mod \(2\) and lift it to integer chains. Its boundary need not be zero, only <em>even</em>, and pulling back along \(\times2\) means taking half of it. You have watched this happen in Figure 3.4.7. The ten triangles of the projective plane form a cycle mod \(2\). Over the integers their boundary is \(2c\), and half of it, \(c\), is the loop of order two.
	</p>
	<p>
		Now use the third pattern. It builds \(H_k(X;\Z/2)\) from \(H_k(X)/2H_k(X)\) and from the elements of \(H_{k-1}(X)\) whose double is zero. In the notation of <Ref to="homology/computing" />, with \(b_k\) for the Betti number and \(t_k\) for the number of torsion summands of even order, the first part has dimension \(b_k + t_k\) and the second \(t_{k-1}\). So \(\dim H_k(X;\Z/2) = b_k + t_k + t_{k-1}\): the rule we observed there, that mod \(2\) every such summand is seen twice, is now proved.
	</p>
</Example>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="relative-homology">Relative homology: homology after crushing</h2>

<p>
	Sometimes we want homology to ignore part of a space: to focus on what happens near one point, or to study \(X\) with a subspace \(A\) squashed flat. The algebra for this is a quotient, the first of the book’s four ideas, back again.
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
		Let \(X\) be a filled triangle and \(A\) its boundary, the hollow triangle. For a complex and a subcomplex the definition works just as well with simplicial chains, and there are so few of them that we can write them all down. Every vertex and every edge lies in \(A\), so \(C_0(X,A) = C_1(X,A) = 0\). Only the triangle survives: \(C_2(X,A)\cong\Z\), generated by \([012]\). Its boundary lies in \(A\), so it is a relative cycle, and there is nothing in degree \(3\) for it to be the boundary of. Hence
	</p>
	\[ H_0(X,A) = 0,\qquad H_1(X,A) = 0,\qquad H_2(X,A)\cong\Z. \]
	<p>
		You have seen these groups before: they are the reduced homology of the sphere. And you have seen why, in the drawstring bag of <Ref to="topology/gluing" />. Pull the rim of a disk together to a single point, and the disk closes up into a sphere.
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
	The neighbourhood condition only rules out badly behaved subspaces. The proof rests on excision, which we meet in a moment <Cite k="hatcher2002" loc="Prop. 2.22" />.
</p>

<h3>The long exact sequence of a pair</h3>

<p>
	The relative chains fit into a short exact sequence of chain complexes, \(0\to C_\bullet(A)\to C_\bullet(X)\to C_\bullet(X,A)\to0\): include, then divide out. The zig-zag lemma turns it into the <dfn>long exact sequence of the pair</dfn>,
</p>
\[ \cdots\to H_n(A)\to H_n(X)\to H_n(X,A)\xrightarrow{\ \partial_*\ }H_{n-1}(A)\to H_{n-1}(X)\to\cdots\to H_0(X,A)\to0. \]
<p>
	Here the connecting map is as concrete as it could be. A relative cycle has its boundary in \(A\), and \(\partial_*\) <em>takes that boundary</em>, which is a cycle in \(A\). When \(A\) is nonempty, the same sequence holds with reduced homology in place of \(H_n(A)\) and \(H_n(X)\), which is often tidier.
</p>

<p>
	The sequence also gets on well with maps. A continuous map \(f\colon X\to Y\) that takes \(A\) into \(B\) is called a <dfn>map of pairs</dfn>, written \((X,A)\to(Y,B)\). It takes relative cycles of \((X,A)\) to relative cycles of \((Y,B)\). Write the long sequence of \((X,A)\) above the long sequence of \((Y,B)\) and join them by the induced maps. The result is a ladder, like the ladder of a chain map in the last chapter, and every square of it commutes. What you know about one rail and most of the rungs often settles the rest.
</p>

<Example title="Disks relative to their boundary spheres">
	<p>
		Take \(X = D^n\) and \(A = S^{n-1}\). The disk is contractible, so \(\tilde H_k(D^n) = 0\) for all \(k\), and the reduced long exact sequence breaks into pieces
	</p>
	\[ 0 = \tilde H_k(D^n)\to H_k(D^n,S^{n-1})\xrightarrow{\ \partial_*\ }\tilde H_{k-1}(S^{n-1})\to\tilde H_{k-1}(D^n) = 0. \]
	<p>
		By the first of our three patterns, \(\partial_*\) is an isomorphism: \(H_k(D^n,S^{n-1})\cong\tilde H_{k-1}(S^{n-1})\). In particular \(H_n(D^n,S^{n-1})\cong\tilde H_{n-1}(S^{n-1})\cong\Z\), generated by the whole disk, whose boundary is the whole sphere. (That \(\tilde H_{n-1}(S^{n-1})\cong\Z\) for every \(n\) is proved in Section 5; you have already computed the first few cases.)
	</p>
</Example>

<h3>Excision</h3>

<p>
	Relative chains count anything that lies inside \(A\) as zero. So cutting away a piece \(Z\) buried deep inside \(A\) ought to be harmless: nothing in \(Z\) was being counted anyway. Excision says that the hope is right.
</p>

<Theorem id="thm-excision" label="Theorem (excision)">
	<p>
		Let \(Z\subseteq A\subseteq X\), with the closure of \(Z\) contained in the interior of \(A\). (That is, \(Z\) stays clear of the edge of \(A\); for the two words see <Ref to="topology/spaces" hash="interior-and-closure" />.) Then the inclusion \((X\setminus Z,\,A\setminus Z)\hookrightarrow(X,A)\) induces isomorphisms
	</p>
	\[ H_n(X\setminus Z,\,A\setminus Z)\;\cong\;H_n(X,A)\quad\text{for all $n$.} \]
</Theorem>

<p>
	For a simplicial complex there is almost nothing to prove. Let \(A\) be a subcomplex of \(X\). A chain of \(X\) modulo chains of \(A\) is a combination of the simplices of \(X\) that do <em>not</em> lie in \(A\), and nothing else. Now cut away simplices of \(A\), any you like, as long as what is left is still a complex. The simplices outside \(A\) are all still there, with the same boundaries, so the relative chain complex has not changed at all. Try to spoil it.
</p>

<Figure num="3.6.4" title="Cut away what does not count" hint="Cut triangles by clicking, or drag across several · try a blue one too">
	<ExcisionPicture />
	{#snippet caption()}
		\(X\) is the whole triangulated disk and \(A\) is the teal collar, including the gold rim where it meets the blue part. Relative homology counts only the blue simplices, the ones outside \(A\). Cut away as much of the collar as you like, and \(H_2(X\setminus Z, A\setminus Z)\cong\Z\) stays, generated by the sum of the blue triangles. Cut a single blue triangle and it is gone.
	{/snippet}
</Figure>

<p>
	For singular homology the same statement needs one new idea. A singular simplex may be large, straddling both \(Z\) and the outside of \(A\), and then no cut respects it. The cure is to chop it up by repeated barycentric subdivision (<Ref to="topology/simplicial-complexes" hash="barycentric-subdivision" />) until each piece lies either inside \(A\) or outside \(Z\). The pieces become as small as we like, and since a simplex is compact, finitely many rounds are enough. Chopping a cycle changes it only by a boundary, so its homology class survives. That is the whole idea; the details take a few pages <Cite k="hatcher2002" loc="Thm 2.20" />.
</p>

<Warning>
	<p>
		The hypothesis matters: \(Z\) must stay away from the edge of \(A\). Take the disk \(X = D^2\) with \(A = S^1\), and cut out all of \(A\), so that \(Z = A\). What remains is an open disk relative to the empty set, with \(H_2 = 0\), while \(H_2(D^2,S^1)\cong\Z\). The disk has lost its rim, and its boundary no longer has anywhere to go. (In the figure you could cut right up to the gold rim, because the rim itself always stayed.)
	</p>
</Warning>

<h3 id="local-homology">Local homology: a space seen from one point</h3>

<p>
	Excision makes homology <em>local</em>: it lets us study a space one region at a time. Push that to the extreme. Look at a single point \(x\), and ignore every chain that misses it.
</p>

<Definition id="def-local">
	{#snippet head()}Local homology{/snippet}
	<p>The <dfn>local homology</dfn> groups of \(X\) at a point \(x\) are the relative groups \(H_k(X,\,X\setminus\{x\})\).</p>
</Definition>

<p>
	Start with a point \(x\) of the plane, and draw a small disk around it. Excision lets us throw away everything outside the disk, because it all misses \(x\). What is left is the disk relative to the disk with its centre punched out. A punctured disk shrinks outwards onto its rim, so we are back at a disk relative to its rim: a single \(\Z\), in degree \(2\).
</p>

<p>
	The same works at any point \(x\) of a triangulated space. A small neighbourhood \(N\) of \(x\) is a cone with its tip at \(x\), over the set \(L\) of the points at a small fixed distance from \(x\). (In the plane the cone is the disk, and \(L\) is its rim circle.) Excising everything outside \(N\) gives \(H_k(N, N\setminus\{x\})\cong H_k(X, X\setminus\{x\})\). The cone is contractible, and without its tip it shrinks onto \(L\). So the long exact sequence of the pair \((N, N\setminus\{x\})\) gives
</p>
\[ H_k(X,\,X\setminus\{x\})\;\cong\;\tilde H_{k-1}(L). \]
<p>
	This \(L\) is what the small sphere of <Ref to="topology/manifolds" hash="small-sphere-test" /> cuts out of the space. There it was a test to do by eye. Now it is a proof:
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
	The connecting map is the clever part, so read it slowly, perhaps with one eye on the circle in Figure 3.6.5. A cycle \(z\) in \(X\) can be cut into a piece \(u\) inside \(U\) and a piece \(v\) inside \(V\). The pieces need not be cycles: they have loose ends. But \(\partial u + \partial v = \partial z = 0\), so \(\partial u = -\partial v\). This chain lies in \(U\) (it is the boundary of \(u\)) and in \(V\) (it is minus the boundary of \(v\)), so it lies in \(U\cap V\). It is the record of <em>where the cut was made</em>, and it is a cycle there.
</p>

<p>
	Where does the sequence come from? Let \(C_n(U+V)\) be the chains in \(X\) that are sums of chains in \(U\) and chains in \(V\). There is a short exact sequence of chain complexes
</p>
\[ 0\to C_\bullet(U\cap V)\xrightarrow{\ x\mapsto(x,-x)\ }C_\bullet(U)\oplus C_\bullet(V)\xrightarrow{\ (u,v)\mapsto u+v\ }C_\bullet(U+V)\to0. \]
<p>
	Check the exactness. The first map is injective, and the second is surjective by the definition of \(C_n(U+V)\). A pair \((u,v)\) goes to \(0\) if and only if \(v = -u\), and then \(u\) is a chain in \(U\) and also in \(V\), so it comes from \(U\cap V\). The zig-zag lemma now makes the sequence long, and its connecting map is the \(\partial[z] = [\partial u]\) of the theorem: lift \(z\) to \((u,v)\), take boundaries, and recognize \((\partial u,\partial v) = (\partial u,-\partial u)\) as the image of \(\partial u\).
</p>
<p>
	What is left is to compare \(C_\bullet(U+V)\) with all of \(C_\bullet(X)\). If \(X\) is a simplicial complex and \(U\) and \(V\) are subcomplexes that cover it, every simplex lies in one of the two, so the complexes are equal and the proof is complete. For open sets and singular chains, the chopping behind excision does the work. Every cycle can be chopped until each simplex lies in \(U\) or in \(V\), without changing its class, so the “small” chains have the same homology as all chains <Cite k="hatcher2002" loc="Prop. 2.21" />.
</p>

<Warning>
	<p>
		The interiors really have to cover \(X\). Split the interval \(X = [0,1]\) as \(U = [0,\tfrac12]\) and \(V = (\tfrac12,1]\). Their union is \(X\) and their intersection is empty, so the sequence would read \(0\to H_0(U)\oplus H_0(V)\to H_0(X)\to 0\) and predict \(H_0(X)\cong\Z^2\): two pieces. But the interval is connected. What went wrong is that neither \(U\) nor \(V\) contains a neighbourhood of the point \(\tfrac12\), so nothing records how the two halves touch. Two open sets that cover \(X\) are always safe, and so are two subcomplexes that cover a simplicial complex.
	</p>
</Warning>

<Example title="The circle, from two arcs">
	<p>
		Back to the circle of the chapter’s opening. Cover it by an upper arc \(U\) and a lower arc \(V\), each a bit more than half the circle. Both arcs are contractible, and their overlap consists of two short arcs, one around a point \(p\) on the left and one around \(q\) on the right. So \(H_*(U)\) and \(H_*(V)\) are \(\Z\) in degree \(0\) and zero above, while \(H_0(U\cap V)\cong\Z^2\), generated by \([p]\) and \([q]\). The end of the sequence reads
	</p>
	\[ \underbrace{H_1(U)\oplus H_1(V)}_{0}\to H_1(S^1)\xrightarrow{\ \partial\ }\underbrace{H_0(U\cap V)}_{\Z^2}\xrightarrow{\ \Phi\ }\underbrace{H_0(U)\oplus H_0(V)}_{\Z^2}\to H_0(S^1)\to 0. \]
	<p>
		Each of \(p\) and \(q\) is a point of \(U\) and of \(V\), so \(\Phi(x[p] + y[q]) = (x+y,\,-(x+y))\). Its kernel consists of the multiples of \([p]-[q]\), a copy of \(\Z\). Exactness at \(H_1(S^1)\) makes \(\partial\) injective, because the group before it is \(0\), and exactness at \(H_0(U\cap V)\) makes the image of \(\partial\) equal to \(\ker\Phi\). Therefore
	</p>
	\[ H_1(S^1)\;\cong\;\ker\Phi\;\cong\;\Z. \]
	<p>
		The generator is the loop \(z\) that runs from \(q\) over the top to \(p\), inside \(U\), and back along the bottom, inside \(V\): cutting it as \(z = u + v\) gives \(\partial u = p - q\). So the circle’s hole shows up as a mismatch: the two pieces of the overlap are joined to each other through \(U\), and again through \(V\), but not inside the overlap itself. The Euler count at the start of the chapter got the number right. The sequence points at the loop.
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
		<strong>How to read a Mayer–Vietoris sequence.</strong> Our third pattern pins \(H_n(X)\) between two groups that you can compute from \(U\), \(V\) and \(U\cap V\) alone:
	</p>
	\[ 0\to\operatorname{coker}\Phi_n\xrightarrow{\ \Psi\ }H_n(X)\xrightarrow{\ \partial\ }\ker\Phi_{n-1}\to0, \]
	<p>
		where \(\Phi_n\) is the map \(H_n(U\cap V)\to H_n(U)\oplus H_n(V)\). The cokernel, \({(H_n(U)\oplus H_n(V))/\im\Phi_n}\), holds the cycles that already live in \(U\) or in \(V\), modulo those that the overlap identifies. The kernel holds the overlap cycles that become boundaries on both sides. Each of them is closed up from both sides into a new cycle of \(X\) that runs through both pieces.
	</p>
	<p>
		So the recipe is: pick the pieces, work out \(\Phi\) from the picture (how does each cycle of the overlap sit in \(U\), and how in \(V\)?), then take its kernels and cokernels.
	</p>
</KeyIdea>

<Remark title="The Euler characteristic, recovered">
	<p>
		Apply the rank rule of Section 1 to the Mayer–Vietoris sequence. The alternating sum of the ranks along the whole sequence is zero, and if we collect the terms of \(U\cap V\), of \(U\) and \(V\), and of \(X\) separately, we get \(\chi(X) = \chi(U) + \chi(V) - \chi(U\cap V)\). The rule for overlapping clubs is the shadow that this sequence throws on the whole numbers.
	</p>
</Remark>

<History title="Two Austrians and a union" people="mayer,vietoris">
	<p>
		Leopold Vietoris, the younger of the two, finished his doctoral thesis as a prisoner of war in Italy in 1919, published his last paper at 103, and lived to within two months of his 111th birthday <Cite k="oconnor-robertson-vietoris" />. In his Vienna lectures of 1926–27 he defined homology groups, independently of Emmy Noether (<Ref to="homology/homology-groups" />), and he put them in print <Cite k="vietoris1927" />. A new lecturer, Walther Mayer, sat in. Vietoris told him about a problem on the homology of a union, the answer he expected, and a way to prove it. Mayer solved it for Betti numbers in 1929 <Cite k="mayer1929" />, and Vietoris finished the job for the full homology groups in 1930 <Cite k="vietoris1930,reitberger2002" />. By then Mayer, who as a Jew had little hope of a career in Vienna, had become Albert Einstein’s mathematical assistant in Berlin; in 1933 he escaped with the Einsteins to Princeton <Cite k="lessel2023" />.
	</p>
</History>

<p>
	Neither of them wrote down an exact sequence. The idea goes back to Witold Hurewicz in 1941. The word “exact” first appeared in print in 1947, in a paper by John Kelley and Everett Pitcher that also proves the zig-zag lemma of Section 2 <Cite k="kelley-pitcher1947" />, and the Mayer–Vietoris sequence took its modern form in Eilenberg and Steenrod’s <em>Foundations of Algebraic Topology</em> <Cite k="eilenberg-steenrod1952,weibel1999" />. For the fundamental group there is a theorem of the same kind, van Kampen’s, which builds the group of a union from the groups of its parts and of their overlap <Cite k="hatcher2002" loc="Ch. 2 introduction" />.
</p>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="spheres">Spheres, one dimension at a time</h2>

<p>
	Now let the sequence work for its living. In <Ref to="homology/homology-groups" /> we computed the homology of the first few spheres and left the others for later. Later is now. Cover \(S^n\) by two caps: \(U\), everything north of a latitude a little below the equator, and \(V\), everything south of a latitude a little above it. Each cap is a disk, hence contractible. Their overlap is a band around the equator, which deformation retracts onto the equator, an \(S^{n-1}\) <Cite k="hatcher2002" loc="Ex. 2.46" />.
</p>

<p>
	Use the reduced sequence. All the reduced groups of \(U\) and \(V\) vanish, so every segment of the sequence looks like
</p>
\[ 0\to\tilde H_k(S^n)\xrightarrow{\ \partial\ }\tilde H_{k-1}(U\cap V)\to0, \]
<p>and \(\partial\) is an isomorphism:</p>
\[ \tilde H_k(S^n)\;\cong\;\tilde H_{k-1}(S^{n-1}). \]
<p>
	Each step down in dimension also steps down in degree. Start from \(S^0\), which is two points, so \(\tilde H_0(S^0)\cong\Z\) and every other reduced group vanishes. Then, \(n\) steps later:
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
	The connecting map is worth a second look. The generator of \(H_2(S^2)\) is the whole sphere. Cut it inside the overlap into a northern piece \(u\) and a southern piece \(v\). The boundary of the northern piece is a circle around the band, which generates its \(H_1\). In every dimension it is the same story: a sphere is two disks glued along their common boundary sphere, and the connecting map remembers where the glue was.
</p>

<Remark title="Even spheres and odd spheres">
	<p>
		Counted with the Euler characteristic, the same cut reads \(\chi(S^n) = \chi(D^n) + \chi(D^n) - \chi(S^{n-1}) = 2 - \chi(S^{n-1})\). Starting from \(\chi(S^0) = 2\), this gives \(\chi(S^n) = 1 + (-1)^n\): \(2\) for even spheres and \(0\) for odd ones, just what the homology groups say. It is the same alternation that decided <Ref to="homology/invariance" hash="hairy-ball">the hairy ball theorem</Ref>: only the odd spheres can be combed.
	</p>
</Remark>

<Question>
	<p>
		The same argument works for any nonempty space \(X\) in place of \(S^{n-1}\). The <em>suspension</em> \(SX\) (<Ref to="topology/gluing" />) is two cones on \(X\) glued along \(X\). Each cone is contractible, and their overlap deformation retracts onto \(X\). What does Mayer–Vietoris say about \(\tilde H_{k+1}(SX)\)? (Answer: \(\tilde H_{k+1}(SX)\cong\tilde H_k(X)\). Suspension shifts homology up by one, and \(S^n\) is the \(n\)-fold suspension of \(S^0\).)
	</p>
</Question>

<h3 id="jordan-curve">The Jordan curve theorem, as promised</h3>

<p>
	A simple closed curve \(C\) in the plane has an inside and an outside, however wild it is. The last chapter stated this theorem (<Ref to="homology/invariance" hash="dimension-and-jordan" />) and owed you the proof. Mayer–Vietoris pays the debt in two steps <Cite k="hatcher2002" loc="Prop. 2B.1" />. It is easier to work on the sphere \(S^2\), which is the plane with one point added at infinity. An <em>arc</em> in \(S^2\) means a subset homeomorphic to \([0,1]\).
</p>

<Lemma id="lem-arc">
	{#snippet head()}An arc does not separate the sphere{/snippet}
	<p>If \(B\subset S^2\) is an arc, then \(\tilde H_k(S^2\setminus B) = 0\) for every \(k\). In particular \(S^2\setminus B\) is path-connected.</p>
</Lemma>

<Proof>
	<p>
		Suppose some cycle \(z\) in \(S^2\setminus B\) is not a boundary there (for \(k = 0\), take \(z\) with coefficients adding up to \(0\)). Cut \(B\) at its midpoint \(m\) into two halves \(B_1\) and \(B_2\), and use the sets \(U = S^2\setminus B_1\) and \(V = S^2\setminus B_2\). (They are open, because an arc is compact and so closed in the sphere.) Their intersection is \(S^2\setminus B\). Their union is \(S^2\setminus\{m\}\), a copy of the plane, which is contractible. So the Mayer–Vietoris sequence says that
	</p>
	\[ \tilde H_k(S^2\setminus B)\to\tilde H_k(S^2\setminus B_1)\oplus\tilde H_k(S^2\setminus B_2) \]
	<p>
		is an isomorphism. Hence \(z\) is still not a boundary in the complement of at least one of the halves. Keep that half, cut it in two, and repeat. The result is a sequence of shorter and shorter arcs, each inside the one before, shrinking to a single point \(x\), and \(z\) is not a boundary in the complement of any of them.
	</p>
	<p>
		But the complement of the point \(x\) is contractible, so there \(z = \partial w\) for some chain \(w\). The chain \(w\) has finitely many simplices. A simplex is <Ref to="topology/spaces" hash="def-compact">compact</Ref>, so its image is compact and therefore closed, and a point outside a closed set has room around it. So \(w\) misses a whole neighbourhood of \(x\), and therefore misses the arcs from some stage on. In the complement of those arcs \(z\) <em>is</em> a boundary. This contradiction proves the lemma.
	</p>
</Proof>

<Proof>
	{#snippet head()}The Jordan curve theorem{/snippet}
	<p>
		Choose two points \(p\) and \(q\) on \(C\). They cut it into two arcs \(A\) and \(B\) with common ends \(p\) and \(q\). Take \(U = S^2\setminus A\) and \(V = S^2\setminus B\). Now \(U\cap V = S^2\setminus C\), and \(U\cup V = S^2\setminus\{p,q\}\) is the sphere with two punctures, which is homotopy equivalent to a circle. By the lemma, \(U\) and \(V\) have no reduced homology, so
	</p>
	\[ 0\to\underbrace{H_1(S^2\setminus\{p,q\})}_{\Z}\xrightarrow{\ \partial\ }\tilde H_0(S^2\setminus C)\to0 \]
	<p>
		is exact, and \(\tilde H_0(S^2\setminus C)\cong\Z\). In other words, \(S^2\setminus C\) has two path components. Remove the point at infinity to return to the plane. A connected open set of the sphere stays connected when it loses one point, because a path that ran through the point can go round it inside a small disk. So there are still two pieces: an unbounded one, which had the point at infinity in it, and a bounded one, which did not.
	</p>
	<p>
		The curve is also the edge of both pieces, as the theorem claims. Take a point \(x\) of \(C\) and this time let \(A\) be a short arc of \(C\) around \(x\), as short as you like, and \(B\) the rest of the curve. By the lemma, some path in \(S^2\setminus B\) runs from an inside point to an outside point. It has to meet \(C\), and it can only do so on \(A\). Just before the first meeting it is still inside, so there are inside points as close to \(x\) as you like. Follow the path from its other end, and the same holds for outside points.
	</p>
</Proof>

<p>
	(The reduced sequence needs \(U\cap V\) to be nonempty. It is: an arc or a closed curve falls apart when two suitable points are removed, and the sphere does not, so neither fills the sphere.)
</p>

<p>
	Notice what the connecting map did. In the simplest case a small loop around the puncture \(p\) crosses \(C\) twice, once through \(A\) and once through \(B\). Cut the loop between the crossings, and its two cut points are a point inside the curve and a point outside.
</p>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="torus-and-klein">Doughnuts and bottles</h2>

<p>
	The torus and the Klein bottle are made from the same square (<Ref to="topology/gluing" />), and mod \(2\) their homology was the same too. Mayer–Vietoris tells them apart by one small number.
</p>

<p>
	For the cut we lay the square on its side. Until now the word of the Klein bottle was \(abab^{-1}\): the sides \(a\) at the bottom and the top were glued with a flip, the sides \(b\) straight. From here to the end of this section it is the other way round. The top and bottom sides, still called \(a\), are glued straight in both spaces. The left and right sides, \(b\), are glued straight for the torus and <strong>with a flip</strong> for the Klein bottle. It is the same bottle; only the letters have changed places, and with them the letter to watch.
</p>

<p>
	Cut both squares the same way. Let \(U\) be a horizontal strip through the middle of the square, and \(V\) the strips along the top and bottom edges, which the gluing of \(a\) joins into a single strip. Then:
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
	We met this situation in <Ref to="foundations/abelian-groups" hash="short-exact" />: a short exact sequence that ends in a free group <em>splits</em>. Choose any element that maps to the generator of the right-hand \(\Z\), and it generates a second copy of \(\Z\) alongside the first. So \(H_1(T^2)\cong\Z^2\). The first generator is a core circle, the side \(a\). The second, born from \(\ker\Phi_0\), is a loop that crosses both overlap strips and goes round the other way, like the side \(b\).
</p>

<h3>The Klein bottle</h3>

<p>
	Now \(U\cap V\) is a single annulus, so \(H_1(U\cap V)\cong\Z\) and \(H_0(U\cap V)\cong\Z\). Everything hangs on one geometric fact: <strong>the rim of a Möbius band wraps twice around its core</strong>. (You proved it triangle by triangle in the exercise “The rim of a Möbius band” of <Ref to="homology/computing" />.) The overlap annulus is a thickening of a circle parallel to the rim of \(U\), and also to the rim of \(V\). So, with suitable orientations, the generator of \(H_1(U\cap V)\) is twice the core in each:
</p>
\[ \Phi_1\colon\Z\to\Z^2,\qquad 1\mapsto(2,\,-2). \]

<Figure num="3.6.9" title="The rim of a Möbius band goes around twice" hint="Play the walk, or drag the bead · drag to rotate">
	<MobiusDouble />
	{#snippet caption()}
		A bead walks once along the teal rim of a Möbius band, which is a single closed curve. Its shadow on the gold core circle goes around <em>twice</em>. That factor \(2\) is the \(\Phi_1(1) = (2,-2)\) of the Klein bottle computation, and it is where the torsion \(\Z/2\) comes from.
	{/snippet}
</Figure>

<p>Now read the sequence.</p>
<ul>
	<li>\(\Phi_1\) is injective, so \(H_2(K)\cong\ker\Phi_1 = 0\). The Klein bottle has no \(2\)-dimensional class, just as we found in <Ref to="homology/computing" />.</li>
	<li>In degree \(0\), \(\Phi_0(1) = (1,-1)\) is injective, so \(\ker\Phi_0 = 0\), and \(H_1(K)\cong\operatorname{coker}\Phi_1 = \Z^2/\langle(2,-2)\rangle\).</li>
</ul>
<p>
	To recognize this quotient, change basis: \((1,-1)\) and \((0,1)\) also form a basis of \(\Z^2\), and in that basis we are dividing out by twice the first vector. So
</p>
\[ H_1(K)\;\cong\;\Z/2\oplus\Z, \]
<p>
	in agreement with the Smith normal form of <Ref to="homology/computing" /> <Cite k="hatcher2002" loc="Ex. 2.47" />. This time we have <em>seen</em> the torsion. Twice the core of \(U\) and twice the core of \(V\) are both homologous to the overlap circle, so the difference of the two cores, “once around \(U\)’s core and back around \(V\)’s”, is a loop that is not a boundary but whose double is. That is the element of order two.
</p>

<p>
	And which loop is it? Walk round the lower half of the square: along the bottom side, which is the core of \(V\); up the lower half of the right side; back along the middle line, which is the core of \(U\); down the lower half of the left side. The flip glues the lower half of the right side to the upper half of the left side. So the two short pieces of the walk fit together into the whole left side \(b\), walked once. This rim is a boundary, and therefore the difference of the two cores is, up to sign, the side \(b\): the seam that was glued with a flip. In <Ref to="homology/computing" /> the seam with the flip was called \(a\), and there too the seam did not bound, but twice the seam was the boundary of the whole bottle.
</p>

<Remark title="What the count could not see">
	<p>
		The Euler characteristic knows nothing of all this. For the torus the cut gives \(\chi = 0 + 0 - 0 = 0\), and for the Klein bottle it gives \(0 + 0 - 0 = 0\) as well: circles, cylinders and Möbius bands all count as \(0\), and it makes no difference how often one of them winds around another. The map \(\Phi\) remembers the winding, and one small \(2\) separates the bottle from the doughnut.
	</p>
</Remark>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="cellular-homology">Cellular homology: homology squared</h2>

<p>
	Mayer–Vietoris is flexible, but for spaces built from cells there is something faster still, and you have already used it. In <Ref to="homology/computing" /> the homology of the Klein bottle shrank to a single line, the boundary of one square, read straight off its word. We borrowed that line on trust. This section proves that it is legal.
</p>

<p>
	Recall J. H. C. Whitehead’s <Term t="cw-complex">CW complexes</Term> from <Ref to="topology/simplicial-complexes" /> <Cite k="whitehead1949" />: start with points, glue in edges by their ends, disks by their rims, balls by their boundary spheres, and so on. The \(n\)-skeleton \(X^n\) is what you have built once all cells of dimension up to \(n\) are in place. A torus needs only one vertex, two edges and one face; a triangulation needs at least \(7 + 21 + 14\) simplices.
</p>

<p>The theory of this chapter gives three facts about skeletons:</p>
<ol>
	<li>
		<strong>Each step adds its cells and nothing else.</strong> \(H_k(X^n,X^{n-1})\) is zero unless \(k = n\), and \(H_n(X^n,X^{n-1})\) is free abelian with one generator for each \(n\)-cell. The pair is good, and \(X^n/X^{n-1}\) is a wedge of \(n\)-spheres, one for each \(n\)-cell. The homology of a sphere we now know, and over a wedge reduced homology adds up (see the exercise <a href="#ex-figure-eight">“The figure eight by Mayer–Vietoris”</a>). (For \(n = 0\), read \(X^{-1}\) as empty: \(H_0(X^0)\) is free on the points.)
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
		of a connecting map and an induced map. Do two of these in a row, and you do four maps in a row. The middle two, \(H_n(X^n)\to H_n(X^n,X^{n-1})\to H_{n-1}(X^{n-1})\), are neighbours in the exact sequence of a pair, so together they give zero. Hence \(d_n\circ d_{n+1} = 0\), and we have a chain complex. Its homology is the <dfn>cellular homology</dfn> of \(X\).
	</p>
</Definition>

<p>
	This is the “homology squared” of the epigraph: the chain groups are themselves homology groups, and the boundary maps come from the long exact sequences of pairs. Before we prove anything about it, let us run it once by hand.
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
		The connecting map takes the face to its boundary: the loop \(aba^{-1}b^{-1}\), which in \(H_1(X^1)\) is \(a + b - a - b = 0\). So \(\partial_* = 0\), and the sequence falls apart into \(0\to H_2(T^2)\to\Z\to0\) and \(0\to\Z^2\to H_1(T^2)\to 0\). Hence \(H_2(T^2)\cong\Z\) and \(H_1(T^2)\cong\Z^2\). We found the connecting map by adding up the exponents of the word, letter by letter: that is the cellular boundary \(d_2\).
	</p>
</Example>

<p>What worked for the torus always works.</p>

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
	To use the theorem, we need to compute \(d_n\) on each cell. The answer is a degree, in the sense of <Ref to="homology/invariance" hash="degree" />. For \(n\ge2\) the <dfn>cellular boundary formula</dfn> says
</p>
\[ d_n(e^n_\alpha) = \sum_\beta d_{\alpha\beta}\,e^{n-1}_\beta, \]
<p>
	where \(d_{\alpha\beta}\) is the degree of the map \(S^{n-1}\to S^{n-1}\) obtained by first attaching the boundary of \(e_\alpha\) to \(X^{n-1}\), and then collapsing everything except the cell \(e_\beta\) to a point. In words: <strong>how many times, counted with signs, the boundary of \(e_\alpha\) runs over \(e_\beta\)</strong> <Cite k="hatcher2002" loc="§2.2, Cellular Boundary Formula" />.
</p>

<p>In low dimensions you can simply count.</p>
<ul>
	<li><strong>Edges:</strong> \(d_1(e) = (\text{end}) - (\text{start})\), as for simplices.</li>
	<li>
		<strong>Faces glued along a word:</strong> if a disk is attached along a word in the edge letters, then the coefficient of an edge \(a\) in \(d_2(\text{face})\) is the <dfn>exponent sum</dfn> of \(a\) in the word, the inventory of <Ref to="topology/homotopy" />. Each occurrence of \(a\) counts \(+1\), and each \(a^{-1}\) counts \(-1\).
	</li>
</ul>

<Figure num="3.6.10" title="Around the rim, letter by letter" hint="Play the walk · choose a word">
	<RimWalk />
	{#snippet caption()}
		Why the degree is an exponent sum. A bead walks once around the rim of the face, and its image runs through the loops of the \(1\)-skeleton: along the arrow for a letter, against it for an inverse. Collapse every loop except \(a\) and only the trips along \(a\) remain, a map from a circle to a circle. The graph counts its net turns. It ends at the degree, which is the coefficient of \(a\) in \(d_2(e^2)\).
	{/snippet}
</Figure>

<p>Sometimes you do not even have to count.</p>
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
	Now for a promise that the book has been carrying since <Ref to="foundations/abelian-groups" />, where a small table gave the first homology of a few shapes on trust. We can do better than fill in that table. We can find the homology of <em>every</em> closed surface, all of them at once.
</p>
<p>
	In <Ref to="topology/gluing" /> you learned to spell a surface: cut it open into a polygon, walk once round the rim, and write down the letters of the sides as you pass them. That word is all we need. It tells us the cells: one face, one edge for each letter, and one vertex for each class of corners that the gluing brings together. And it tells us \(d_2\), because homology does not care in which order you meet the letters. All that counts is the inventory: how often each letter was passed, forwards minus backwards.
</p>
<ul>
	<li>
		<strong>Orientable genus \(g\)</strong>, with word \(a_1b_1a_1^{-1}b_1^{-1}\cdots a_gb_ga_g^{-1}b_g^{-1}\): all corners become one vertex, so \(d_1 = 0\). Every letter is passed once forwards and once backwards, so \(d_2 = 0\). No loop becomes a boundary, and so \(H_0\cong\Z\), \(H_1\cong\Z^{2g}\) and \(H_2\cong\Z\). Each of the \(g\) handles brings two loops, \(a_i\) around its tube and \(b_i\) around its hole, and the class in \(H_2\) is the surface itself.
	</li>
	<li>
		<strong>The projective plane</strong>, \(aa\): one vertex, one edge, and \(d_2(\text{face}) = 2a\). So \(H_1\cong\Z/2\) and \(H_2 = \ker d_2 = 0\). The chain complex is the shortest possible picture of torsion: \(0\to\Z\xrightarrow{\times2}\Z\xrightarrow{0}\Z\to0\).
	</li>
	<li>
		<strong>The Klein bottle</strong>, with its usual word \(abab^{-1}\), in which \(a\) is again the letter with the flip: exponent sums \(2\) for \(a\) and \(0\) for \(b\), so \(d_2 = 2a\), \(H_1\cong\Z^2/\langle 2a\rangle\cong\Z\oplus\Z/2\) and \(H_2 = 0\). Two lines again.
	</li>
	<li>
		<strong>\(k\) cross-caps</strong>, \(a_1a_1\cdots a_ka_k\): again a single vertex, and now every letter is passed twice, both times forwards, so \(d_2(\text{face}) = 2(a_1 + \dots + a_k)\). Take \(s = a_1+\dots+a_k\) as a basis vector in place of \(a_k\). Then \(d_2(\text{face}) = 2s\), so \(H_1\cong\Z^{k-1}\oplus\Z/2\) and \(H_2 = 0\). The class of order two is \(s\), the loop that runs through every cross-cap once. Run through it twice, and as far as homology can tell you have walked once round the rim of the polygon.
	</li>
</ul>
<p>
	So here is the first homology of every closed surface there is, in one line. Write \(\Sigma_g\) for the orientable surface of genus \(g\), with the sphere as \(\Sigma_0\), and \(N_k\) for the surface with \(k\) cross-caps:
</p>
\[ H_1(\Sigma_g)\cong\Z^{2g},\qquad H_1(N_k)\cong\Z^{k-1}\oplus\Z/2. \]
<p>
	The Euler characteristic agrees: \(1 - 2g + 1 = 2 - 2g\) for \(\Sigma_g\), and \(1 - (k-1) + 0 = 2 - k\) for \(N_k\).
</p>
<p>
	Read that line slowly, for it says more than it seems to. If there is a \(\Z/2\), the surface is non-orientable; if there is none, it is orientable; and the number of \(\Z\)’s tells you \(k\) or \(g\). So no two surfaces in the list have the same \(H_1\). The classification theorem of <Ref to="topology/manifolds" hash="classification" /> said that every closed connected surface is on the list. Homology now shows that nothing is on it twice. Hand somebody a closed connected surface, as crumpled and as badly drawn as you like: a single group is enough to say which one it is.
</p>

<Warning>
	<p>
		Count the vertices honestly. The projective plane can also be written \(abab\), a square with both pairs of sides flipped. Then the four corners fall into <strong>two</strong> classes, not one, and \(d_1\) is not zero. If you overlook this, you get \(\Z\oplus\Z/2\) for \(H_1\), the answer for the Klein bottle. The calculator below does the bookkeeping by the rule you would use by hand: glue the tails of matching arrows together, and their heads together.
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
	The real projective space \(\RP^n\) is the sphere \(S^n\) with each pair of opposite points identified, or, what is the same, the set of lines through the origin in \(\R^{n+1}\). We met \(\RP^2\) in <Ref to="topology/gluing" />. Build it up one dimension at a time. Of each pair of opposite points of \(S^k\) keep the one in the upper half, which is a disk of dimension \(k\). Only on its rim, the equator, do pairs remain, and the equator with opposite points glued is \(\RP^{k-1}\). So there is one cell in each dimension \(0,1,\dots,n\). The \(k\)-cell is attached by the map \(S^{k-1}\to\RP^{k-1}\) that identifies opposite points.
</p>
<p>
	What is \(d_k\)? Look at the first two cases. The \(1\)-cell is an edge whose two ends are glued to the same point, so \(d_1 = 1 - 1 = 0\). The \(2\)-cell is a disk whose rim runs twice around the circle \(\RP^1\), both times forwards: it is the word \(aa\) again, and \(d_2 = 1 + 1 = 2\).
</p>
<p>
	In general the boundary of the \(k\)-cell always runs twice over the \((k-1)\)-cell, and the only question is whether the two passes add up or cancel <Cite k="hatcher2002" loc="Ex. 2.42" />. Collapse \(\RP^{k-2}\) to a point, as the cellular boundary formula asks. The northern hemisphere of \(S^{k-1}\) then covers the \((k-1)\)-sphere once, by the identity. The southern hemisphere covers it once more, by the identity after the antipodal map of \(S^{k-1}\), whose degree is \((-1)^k\). So
</p>
\[ d_k = 1 + (-1)^k = \begin{cases} 2 & \text{if $k$ is even},\\ 0 & \text{if $k$ is odd}.\end{cases} \]
<p>The cellular chain complex alternates between \(\times2\) and \(0\):</p>
\[ \cdots\xrightarrow{\ \times 2\ }\Z\xrightarrow{\ 0\ }\Z\xrightarrow{\ \times2\ }\Z\xrightarrow{\ 0\ }\Z\to0, \]
<p>which gives</p>
\[ H_k(\RP^n) \cong \begin{cases} \Z & \text{if $k = 0$, or if $k = n$ is odd},\\ \Z/2 & \text{if $k$ is odd and $0 \lt k \lt n$},\\ 0 & \text{otherwise.}\end{cases} \]
<p>
	So \(\RP^3\) has \(H_3\cong\Z\): it is orientable, like every odd-dimensional projective space. With \(\Z/2\) coefficients every \(d_k\) becomes \(0\), and \(H_k(\RP^n;\Z/2)\cong\Z/2\) for every \(0\le k\le n\). Try both in the second mode of the calculator.
</p>

<h3 id="complex-numbers">Points you can multiply: the complex numbers</h3>
<p>
	One more family of spaces is waiting, and it is built from numbers you may not have met. Two points of the plane can be <Ref to="prelude/addresses" hash="adding-points">added</Ref>: \((2,1) + (1,3) = (3,4)\), one walk after the other. Can they also be multiplied, and give a point again? They can, and in a way that keeps all the usual rules of arithmetic.
</p>
<p>
	Write the point \((x,y)\) as \(x + iy\). So \(1\) is the point \((1,0)\), \(i\) is the point \((0,1)\), and the ordinary numbers lie along the level axis. A point written like this is called a <dfn>complex number</dfn>, and the plane, with its points used in this way, is written \(\C\). To multiply, <Ref to="prelude/toolkit" hash="brackets">open the brackets</Ref> as you always do, with one extra rule: \(i\cdot i = -1\). For example,
</p>
\[ (1+i)(2+i) = 2 + i + 2i + i\cdot i = 1 + 3i. \]
<p>
	A number whose square is negative? On the number line <Ref to="prelude/remainders" hash="squares-are-not-negative">there is none</Ref>. But now we are in the plane, where multiplying is a movement. Multiply every point by \(i\): \(x + iy\) goes to \(ix - y\), that is, the point \((x,y)\) goes to \((-y,x)\). This is a <Ref to="prelude/distance" hash="dot-product">quarter turn</Ref> anticlockwise about \(0\). Do it twice and you have made half a turn, which carries every point to the opposite one, and \(1\) to \(-1\). That is all the rule \(i\cdot i = -1\) says.
</p>
<p>
	And multiplying by some other number \(z\)? It takes \(1\) to \(z\), and it takes \(i\) to \(iz\), a quarter turn further on and just as far from \(0\). Since products open like brackets, all the squares of the grid go along with these two. So the whole plane turns, and it is stretched alike in every direction.
</p>

<Figure num="3.6.12" title="Multiplying turns and stretches" hint="Drag z and w · multiply · try the other two settings">
	<ComplexTimes />
	{#snippet caption()}
		Multiplying by \(z\) turns the plane about \(0\) and stretches it, so that \(1\) lands on \(z\). Every other point goes along, and the thin triangle keeps its shape. In the second setting \(z\) is multiplied by itself: the angle is doubled. In the third it is multiplied by the number that brings it back to \(1\).
	{/snippet}
</Figure>

<p>
	There is one rule to remember. To multiply two complex numbers, <strong>multiply their distances from \(0\) and add their angles</strong>. The distance of \(z = x + iy\) from \(0\) is written \(\abs z\), and by <Ref to="prelude/distance" hash="distance">Pythagoras</Ref> \(\abs z^2 = x^2 + y^2\). Take \((1+i)^2 = 1 + 2i - 1 = 2i\): the angle has gone from \(45^\circ\) to \(90^\circ\), and the distance from \(\sqrt2\) to \(2\).
</p>
<p>
	We can divide, too. To undo a multiplication by \(z\), turn back by the same angle and shrink where \(z\) stretched. The mirror image \(\bar z = x - iy\) of \(z\) in the level axis (read “\(z\) bar”) has the opposite angle, and \(z\bar z = (x+iy)(x-iy) = x^2 + y^2 = \abs z^2\). So
</p>
\[ \frac1z = \frac{\bar z}{\abs z^2}, \qquad \frac1{1+i} = \frac{1-i}{2}, \]
<p>
	and every complex number except \(0\) has a reciprocal. In the language of <Ref to="foundations/linear-algebra" />, \(\C\) is a <Term t="field">field</Term>, so there are vector spaces over it: \(\C^2\) consists of all pairs \((z_0, z_1)\) of complex numbers. Such a pair has four real coordinates, and \(\abs{z_0}^2 + \abs{z_1}^2 = 1\) is the equation of the sphere \(S^3\).
</p>

<h3>Complex projective space</h3>
<p>
	The complex projective space \(\CP^n\) is built in the same way as \(\RP^n\), with \(\C\) in place of \(\R\). A <em>complex line</em> through the origin of \(\C^{n+1}\) consists of all complex multiples of one nonzero vector \((z_0,\dots,z_n)\), and \(\CP^n\) is the set of these lines, a space of \(2n\) real dimensions.
</p>
<p>
	Begin with \(n = 1\). If \(z_1 \ne 0\), the line of \((z_0, z_1)\) also contains \((z_0/z_1,\ 1)\). So it is known by one complex number, the ratio \(z_0/z_1\), and every complex number occurs as such a ratio. That is a whole plane of lines. Only one line is missing, the one with \(z_1 = 0\), and it is approached when the ratio grows beyond all bounds. So \(\CP^1\) is the plane \(\C\) with one point added at infinity, and by <Ref to="topology/manifolds" hash="stereographic">stereographic projection</Ref> that is a sphere.
</p>
<p>
	The same works for every \(n\). A line that contains a vector with \(z_n\ne0\) contains just one with \(z_n = 1\): divide by \(z_n\). So these lines form a copy of \(\C^n\), the inside of a cell of dimension \(2n\). The other lines have \(z_n = 0\) throughout; they lie in \(\C^n\) and form \(\CP^{n-1}\). Repeat, and \(\CP^n\) has one cell in each <em>even</em> dimension \(0,2,4,\dots,2n\), and no others. No two cells sit in adjacent dimensions, so every boundary map is zero, and
</p>
\[ H_{2k}(\CP^n)\cong\Z\ \ (0\le k\le n),\qquad H_{\text{odd}}(\CP^n) = 0, \]
<p>
	with no computation at all. For \(n = 1\) these are the groups of the sphere, as they should be.
</p>
<p>
	Now look at \(\CP^2\), with its three groups \(\Z\) in degrees \(0\), \(2\) and \(4\). The wedge \(S^2\vee S^4\) has the same three. Yet the two spaces are different, and nothing in this chapter can tell. The cup product of <Ref to="cohomology/cup-product" /> can.
</p>

<p>
	We can now find the homology of almost anything, as long as we can cut it into pieces we understand. The next chapter puts this to work on something you can hold in your hand: a loop of string with a knot in it. Homology will take the string, turn it this way and that, and see no knot at all. Why it is blind, and how to help it see, is a story of its own.
</p>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="exercises">Exercises</h2>

<Exercise level={1} title="Three short sequences">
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

<Exercise level={1} title="Numbers that turn">
	<p>
		(a) Work out \((2+i)(1+2i)\), and check the answer with distances and angles. (b) Find \(\frac1i\) and \(\frac1{3+4i}\). (c) Which complex number turns the plane by \(45^\circ\) without stretching it? What is its eighth power?
	</p>
	{#snippet solution()}
		<p>
			(a) \(2 + 4i + i + 2\,i\cdot i = 5i\). Both factors are at distance \(\sqrt5\) from \(0\), and \(\sqrt5\cdot\sqrt5 = 5\). The points \((2,1)\) and \((1,2)\) are mirror images in the diagonal, so their angles add up to \(90^\circ\).
		</p>
		<p>
			(b) \(\frac1i = -i\), since \(i\cdot(-i) = 1\): a quarter turn back undoes a quarter turn. And \(\frac1{3+4i} = \frac{3-4i}{25}\), because \(\abs{3+4i}^2 = 9+16 = 25\).
		</p>
		<p>
			(c) The point of the unit circle at \(45^\circ\), which is \(\frac{1+i}{\sqrt2}\). Eight turns of \(45^\circ\) make one whole turn, so its eighth power is \(1\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={1} title="A pair from a long exact sequence">
	<p>
		Use the long exact sequence of the pair to compute \(H_k([0,1],\{0,1\})\) for all \(k\). Check your answer against \(\tilde H_k\) of the space that you get by gluing \(0\) to \(1\).
	</p>
	{#snippet solution()}
		<p>
			The interval is contractible, and \(\{0,1\}\) is two points, with \(\tilde H_0\cong\Z\) and nothing else. The reduced sequence gives \(H_1([0,1],\{0,1\})\cong\tilde H_0(\{0,1\})\cong\Z\), generated by the whole interval, whose boundary \(1 - 0\) is the generator of \(\tilde H_0\). All other relative groups are \(0\). Gluing \(0\) to \(1\) gives a circle, with \(\tilde H_1(S^1)\cong\Z\) and nothing else. They match, as the good-pair theorem promises.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="The figure eight by Mayer–Vietoris" id="ex-figure-eight">
	<p>
		Let \(X = S^1\vee S^1\), two circles joined at a point. Take \(U\) to be the first circle together with a short open stretch of the second near the join, and \(V\) the same with the roles swapped. Compute \(H_*(X)\).
	</p>
	{#snippet solution()}
		<p>
			\(U\) and \(V\) each deformation retract onto a circle, and \(U\cap V\) is a small cross around the join point, which is contractible. In reduced homology the sequence reads \(0 = \tilde H_1(U\cap V)\to\tilde H_1(U)\oplus\tilde H_1(V)\to\tilde H_1(X)\to\tilde H_0(U\cap V) = 0\). So \(H_1(X)\cong\Z\oplus\Z = \Z^2\), and \(H_0(X)\cong\Z\) since \(X\) is connected. The same argument shows that \(\tilde H_n(X\vee Y)\cong\tilde H_n(X)\oplus\tilde H_n(Y)\) for any two spaces in which the join point has a neighbourhood that shrinks onto it: homology adds up over a wedge.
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
			So \(H_1(F)\) is generated by the rims, which is the last claim, and the only relations are the multiples of \(\partial[S^2]\). Cut the whole sphere into \(u\) = the disks and \(v\) = the rest: \(\partial u = c_1 + \dots + c_k\). Hence \(H_1(F)\cong\Z^k/\langle(1,\dots,1)\rangle\cong\Z^{k-1}\). For \(k = 1\), a disk, it is \(0\); for \(k = 2\), the drinking straw, it is \(\Z\); the trousers have \(k = 3\) and get \(\Z^2\); the T-shirt has \(k = 4\) and gets \(\Z^3\). This is the fact that <Ref to="homology/cycles-and-boundaries" /> asked you to believe.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="A Möbius band with a lid">
	<p>
		The projective plane is a Möbius band \(M\) with a disk \(D\) glued along its single rim (<Ref to="topology/gluing" />). In <Ref to="homology/computing" /> you glued on the lid and trusted that nothing happens to \(H_1\) except what the rim forces. Now prove it: compute \(H_1(\RP^2)\) and \(H_2(\RP^2)\) by Mayer–Vietoris.
	</p>
	{#snippet solution()}
		<p>
			Enlarge both pieces a little, so that they overlap in a thin annulus around the rim. The only map that matters is \(\Phi_1\colon H_1(M\cap D)\to H_1(M)\oplus H_1(D)\), that is, \(\Z\to\Z\oplus0\). The rim runs twice around the core of the band, so \(\Phi_1(1) = (2,0)\). It is injective, so \(H_2(\RP^2)\cong\ker\Phi_1 = 0\). In degree \(0\) the overlap is connected and \(\Phi_0\) is injective, so \(H_1(\RP^2)\cong\operatorname{coker}\Phi_1\cong\Z/2\). The lid turns “twice around the core” into a boundary, and once around stays a loop that bounds nothing.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Hats and caps">
	<p>
		Compute the cellular homology of the spaces given by the words (a) \(aaa^{-1}\), the <em>dunce cap</em>, and (b) \(aaa\). Check your answers with the calculator.
	</p>
	{#snippet solution()}
		<p>
			Both words have a single letter, and all corners are identified to one vertex, so \(d_1 = 0\). (a) The exponent sum is \(1 + 1 - 1 = 1\), so \(d_2\) is an isomorphism \(\Z\to\Z\). Hence \(H_1 = \Z/\Z = 0\) and \(H_2 = \ker d_2 = 0\): the dunce cap has the homology of a point. In fact it is contractible, although no triangulation of it can be collapsed onto a point one face at a time <Cite k="zeeman1963" />. (b) The exponent sum is \(3\), so \(H_1\cong\Z/3\) and \(H_2 = 0\). In this space there is a loop that you must run through three times before it bounds.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Real projective 3-space">
	<p>(a) Write down the cellular chain complex of \(\RP^3\), with integer and with \(\Z/2\) coefficients, and compute both homologies. Which of them tells you that \(\RP^3\) is orientable? (b) Find a wedge of two spaces you know that has the same homology as \(\RP^3\), with both kinds of coefficients.</p>
	{#snippet solution()}
		<p>
			(a) With integers: \(0\to\Z\xrightarrow{d_3 = 0}\Z\xrightarrow{d_2 = \times2}\Z\xrightarrow{d_1 = 0}\Z\to0\). So \(H_0\cong\Z\), \(H_1\cong\Z/2\), \(H_2 = \ker(\times2)/\im 0 = 0\) and \(H_3 = \ker d_3\cong\Z\). Mod \(2\) every map becomes \(0\), so all four groups are \(\Z/2\). The integral top group \(H_3\cong\Z\) is the sign of orientability, as \(H_2\cong\Z\) was for closed surfaces. Mod \(2\) the top group is \(\Z/2\) for every connected closed manifold, orientable or not, so it cannot tell.
		</p>
		<p>
			(b) \(\RP^2\vee S^3\). Reduced homology adds up over a wedge, so the integer groups are \(\Z\), \(\Z/2\), \(0\), \(\Z\) and the groups mod \(2\) are \(\Z/2\) four times. Homology cannot tell the two spaces apart. The cup product of <Ref to="cohomology/cup-product" /> can.
		</p>
	{/snippet}
</Exercise>

<Exercise level={3} title="Products of spheres">
	<p>
		For \(n\ge2\), the product \(S^n\times S^n\) has a cell structure with four cells, of dimensions \(0\), \(n\), \(n\) and \(2n\). Compute its homology. Then explain why the same shortcut does not apply when \(n = 1\), and what the right answer is in that case.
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
		<li><strong>Exactness</strong>, \(\im = \ker\), means nothing lost and nothing extra. A chain complex is exact if and only if its homology vanishes; homology measures the failure of exactness.</li>
		<li>A short exact sequence of chain complexes gives a <strong>long exact sequence</strong> in homology. The connecting map \(\partial_*\) is the zig-zag: lift, take the boundary, pull back.</li>
		<li><strong>Relative homology</strong> \(H_n(X,A)\) uses chains modulo chains in \(A\). For good pairs it equals \(\tilde H_n(X/A)\): homology after crushing \(A\). The pair gives a long exact sequence \(\cdots\to H_n(A)\to H_n(X)\to H_n(X,A)\to H_{n-1}(A)\to\cdots\).</li>
		<li><strong>Excision:</strong> cutting out a piece deep inside \(A\) does not change \(H_n(X,A)\). So homology can be studied near a single point, and local homology tells manifold points from crossings and rims.</li>
		<li><strong>Mayer–Vietoris:</strong> for \(X = U\cup V\), the sequence \(\cdots\to H_n(U\cap V)\to H_n(U)\oplus H_n(V)\to H_n(X)\to H_{n-1}(U\cap V)\to\cdots\) is exact. It is inclusion–exclusion for holes.</li>
		<li>Worked out: \(\tilde H_k(S^n)\cong\tilde H_{k-1}(S^{n-1})\); the Jordan curve theorem; the torus from two cylinders; the Klein bottle from two Möbius bands, where \(1\mapsto (2,-2)\) produces the \(\Z/2\).</li>
		<li><strong>Cellular homology</strong> (“homology squared”) uses one generator per cell, and boundary maps given by degrees. It agrees with singular homology, and for a simplicial complex it is simplicial homology.</li>
		<li>For a word, \(d_2\) holds the exponent sums. So \(H_1(\Sigma_g)\cong\Z^{2g}\) and \(H_1(N_k)\cong\Z^{k-1}\oplus\Z/2\), and no two surfaces of the classification have the same \(H_1\). \(\RP^n\) has \(d_k = 1 + (-1)^k\); \(\CP^n\) has cells only in even dimensions, so \(H_{2k}\cong\Z\).</li>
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
