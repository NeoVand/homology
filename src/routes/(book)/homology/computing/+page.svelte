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
	import Recap from '$lib/components/prose/Recap.svelte';
	import Question from '$lib/components/prose/Question.svelte';
	import Exercise from '$lib/components/prose/Exercise.svelte';
	import Figure from '$lib/components/prose/Figure.svelte';
	import Term from '$lib/components/prose/Term.svelte';
	import Conjecture from '$lib/components/prose/Conjecture.svelte';
	import Ref from '$lib/components/prose/Ref.svelte';
	import FurtherReading from '$lib/components/prose/FurtherReading.svelte';
	import Cite from '$lib/components/prose/Cite.svelte';
	import TorusKleinPair from '$lib/figures/homology/homology-groups/TorusKleinPair.svelte';
	import Pipeline from '$lib/figures/homology/computing/Pipeline.svelte';
	import MatrixLab from '$lib/figures/homology/computing/MatrixLab.svelte';
	import TimesTwo from '$lib/figures/homology/computing/TimesTwo.svelte';
	import SeamStory from '$lib/figures/homology/computing/SeamStory.svelte';
	import ProjectivePlaneDisk from '$lib/figures/homology/computing/ProjectivePlaneDisk.svelte';
	import BoySurface3D from '$lib/figures/homology/computing/BoySurface3D.svelte';
	import OrientationPainter from '$lib/figures/homology/computing/OrientationPainter.svelte';
	import CoefficientLenses from '$lib/figures/homology/computing/CoefficientLenses.svelte';
	import HomologyCalculator from '$lib/figures/homology/computing/HomologyCalculator.svelte';
	import TenTables from '$lib/figures/homology/computing/TenTables.svelte';
</script>

<Epigraph author="Michael Atiyah" source="Mathematics in the 20th Century (2001)">Algebra is the offer made by the devil to the mathematician. The devil says: ‘I will give you this powerful machine, and it will answer any question you like. All you need to do is give me your soul; give up geometry and you will have this marvellous machine.’</Epigraph>

<p class="lead">We left the last chapter in an uncomfortable tie. The torus and the Klein bottle are different surfaces, one orientable and one not, yet with coefficients in \(\Z/2\) their homology agrees in every dimension: Betti numbers \(1, 2, 1\) for both. This chapter breaks the tie.</p>

<p class="lead">The tool is the oldest one in the subject: matrices. Over a field, where we may divide, homology comes down to ranks, and you can find a rank with a pencil, by clearing out columns until nothing more will cancel. Over the integers, where we may not divide, something extra survives the clearing. That extra is called <em>torsion</em>, and it is what separates the Klein bottle from the torus.</p>

<p>Along the way homology becomes a completely mechanical procedure, the “powerful machine” of Atiyah’s devil, and then a calculator into which you can feed any complex you like. Atiyah’s own advice, a few lines further on, was to cheat the devil: pretend to sell your soul, and keep it <Cite k="atiyah2001" />. So at every step we will ask what the algebra means geometrically. For torsion the answer is a surface glued to itself with a flip.</p>

<Ahead>
	<p>Watch out for three things that will come back. The column reduction near the end of this chapter, run on a complex that grows, is what finds the shape in a cloud of data points (<Ref to="homology/persistence" />). The same boundary matrices, with rows and columns exchanged, compute cohomology (<Ref to="cohomology/cohomology-groups" />). And the habit of looking at one space through several number systems grows into a theorem, the Universal Coefficient Theorem, in Parts IV and V.</p>
</Ahead>

<h2 id="linear-algebra">Homology is linear algebra</h2>

<p>Look back at what we did in <Ref to="homology/homology-groups" />. For each space we listed its simplices, wrote down the boundary matrices, found their kernels and images, and took quotients. Nothing in that procedure needs pictures or cleverness, and that is its charm: you can hand it a space you cannot even imagine, and it will still find the holes. It even answers the question that opened <Ref to="foundations/sets-and-functions" />. To convince a friend over the phone that a doughnut has a hole, read out a list of triangles, and let your friend turn the crank. The machine has four stages.</p>

<Figure num="3.4.1" title="The homology machine" hint="Choose a surface">
	<Pipeline />
	{#snippet caption()}From a complex to its homology. List the simplices; write each boundary map as a matrix of \(0\)s and \(\pm1\)s; simplify each matrix by row and column operations; read off the groups. Each surface here is a square made of two triangles, with its sides glued in pairs. Over a field the last two stages need only the ranks. Over \(\Z\) an entry bigger than \(1\) can be left over, such as the rose \(2\) of the Klein bottle and of the projective plane, and it becomes torsion.{/snippet}
</Figure>

<p>Recall the bookkeeping from <Ref to="homology/chains" />. The <Term t="boundary-matrix">boundary matrix</Term> of \(\partial_k\colon C_k \to C_{k-1}\) has one row for each \((k-1)\)-simplex and one column for each \(k\)-simplex. The column of a simplex lists its faces, with sign \(+1\) or \(-1\) according to the alternating rule, and every other entry is \(0\). Everything we want to know is in these matrices.</p>

<h3>Over a field, ranks are enough</h3>

<p>Take coefficients in a field \(F\), such as the rational numbers \(\Q\) or the two-element field \(\Z/2\). Then the chain groups are vector spaces, the boundary maps are linear maps, and the rank formula of <Ref to="homology/homology-groups" /> computes every Betti number:</p>

\[ b_k = n_k - \rank\partial_k - \rank\partial_{k+1}. \]

<p>Why is one number per matrix enough? Because we know a vector space, up to isomorphism, as soon as we know its dimension (<Ref to="foundations/linear-algebra" />). The cycles form a subspace \(Z_k\), the boundaries a subspace \(B_k\) inside it, and the quotient \(Z_k/B_k\) has dimension \(\dim Z_k - \dim B_k = b_k\). So it is \(F^{b_k}\), and nothing else can happen.</p>

<p>Over a field, then, computing homology means computing ranks: how many columns of the matrix are independent, how many really point somewhere new. Before handing a big matrix to the machine, try a small one in your head. Take the hollow tetrahedron over \(\Z/2\), the arithmetic of <Ref to="prelude/remainders" hash="even-and-odd">even and odd</Ref>, where \(-1 = 1\) and signs disappear. Its second boundary matrix has four columns, one per face, and each column is the set of that face’s three edges.</p>

<p>Start with \(\set{01, 02, 12}\), the edges of face \(012\). Add the column of face \(013\): the shared edge \(01\) appears twice and cancels, leaving \(\set{02, 12, 03, 13}\). Add the column of face \(023\): now \(02\) and \(03\) cancel, leaving \(\set{12, 13, 23}\). But that is the column of the fourth face, \(123\). So the four columns add up to zero, and the rank is at most \(3\). The first three are independent, because each brings in an edge that the ones before it lack (\(03\) for the second, \(23\) for the third). So the rank is \(3\), and the rank formula gives \(b_2 = 4 - 3 - 0 = 1\): the sphere’s cavity, found by crossing out pairs of edges.</p>

<p>For bigger matrices you want a routine that never needs an idea, and you have one from <Ref to="foundations/linear-algebra" />: <Term t="row-reduction">row reduction</Term>. Choose a non-zero entry in the first column, the <em>pivot</em>; swap its row to the top; subtract multiples of that row from the rows below, so that the rest of the column becomes zero. Then do the same one row down and one column to the right. (If a column has nothing left to choose from, stay in the same row and move one column on.) At the end the rank is the number of pivots. Over \(\Z/2\) “subtracting a multiple of a row” just means adding the pivot row, with \(1 + 1 = 0\): the same crossing out you did in your head.</p>

<p>Figure 3.4.2 runs the routine on the second boundary matrix of the six-vertex projective plane. It has \(15\) rows, one per edge, and \(10\) columns, one per triangle, and each step deals with one pivot. Run it twice, once over \(\Z/2\) and once over \(\Q\), and compare the endings.</p>

<Figure num="3.4.2" title="Rank by row reduction" hint="Step through · switch number system">
	<MatrixLab matrix="rp2" mode="Z2" modes={['Z2', 'Q']} matrices={['sphere', 'rp2', 'klein']} />
	{#snippet caption()}Row-reducing \(\partial_2\); the dots are zeros. Each step chooses a pivot (gold) and clears the entries below it; changed rows are tinted blue, and finished pivots turn teal. At the end, a column without a pivot turns gold: each one stands for an independent 2-cycle. For the sphere the rank is \(3\) either way. For \(\RP^2\) and the Klein bottle the last pivot over \(\Q\) is \(2\) or \(-2\) (rose). There it is as good a pivot as any, but over \(\Z/2\) it is zero, and the rank drops by one.{/snippet}
</Figure>

<p>Did you see the last step? <em>The same matrix has rank \(9\) over \(\Z/2\) and rank \(10\) over \(\Q\).</em> The two runs go side by side until the very end, when the last pivot turns out to be a \(2\). Over \(\Q\) we may divide by \(2\), so it is a pivot like any other. Over \(\Z/2\), \(2 = 0\), and the whole column is wiped out. Feed the two ranks into the rank formula (with \(n_1 = 15\), \(n_2 = 10\) and \(\rank\partial_1 = 5\) in both cases):</p>

\[ \begin{aligned} \Z/2\colon \quad & b_1 = 15 - 5 - 9 = 1, & b_2 & = 10 - 9 = 1; \\ \Q\colon \quad & b_1 = 15 - 5 - 10 = 0, & b_2 & = 10 - 10 = 0. \end{aligned} \]

<p>So which is right: does \(\RP^2\) have a loop that does not bound, or not? Both answers are correct. They answer different questions, because “bounding” depends on what coefficients the filling chain may have. To see the whole truth at once we must work over the integers, and there we may not divide at all.</p>

<Question>
	<p>You found by hand that \(\partial_2\) of the hollow tetrahedron has rank \(3\) over \(\Z/2\); Figure 3.4.2 (choose the sphere) finds rank \(3\) over \(\Q\) too. What does that tell you about its Betti numbers over \(\Z/2\) and over \(\Q\)? (They agree: \(1, 0, 1\). When can two fields disagree? Only when a pivot like the \(2\) above turns up. The next section shows why, and what such a pivot tells us about the space.)</p>
</Question>

<h2 id="integers">When you cannot divide</h2>

<p>You have met this trouble before, in miniature. At the end of <Ref to="foundations/linear-algebra" hash="smith-normal-form" /> we looked at the \(1\times1\) matrix \((2)\), the map “multiply by 2” or \(x \mapsto 2x\), and it behaved in three different ways, depending on the numbers we fed it. What was a curiosity there will be a hole here, so it deserves a second look. (We told impatient readers that they could skip that last section until they needed it. This is the moment: please read it first, for the rest of this chapter stands on it.)</p>

<Figure num="3.4.3" title="One map, three number systems" hint="Switch the number system">
	<TimesTwo />
	{#snippet caption()}The map \(x \mapsto 2x\). Over \(\Q\) it is invertible, so it has rank \(1\) and leaves nothing behind. Over \(\Z/2\) it is the zero map, of rank \(0\). Over \(\Z\) it is one-to-one, but it reaches only the even numbers (teal); the odd numbers (rose) are missed, and “even or odd” is the two-element group \(\Z/2\Z \cong \Z/2\).{/snippet}
</Figure>

<p>Now suppose that we have simplified a boundary matrix \(\partial_{k+1}\) with moves that can be undone, and that a \(2\) is left, alone in its row and alone in its column. Its row stands for a chain \(z\) in \(C_k\), its column for a chain in \(C_{k+1}\), and the \(2\) says that the boundary of the second chain is \(2z\). So \(2z\) is a boundary. But \(z\) is not, because every boundary contains \(z\) an even number of times. (Is \(z\) a cycle at all? Yes: \(2\,\partial z = \partial(2z)\) is the boundary of a boundary, so it is \(0\), and over the integers that forces \(\partial z = 0\).) In \(H_k\) this means \([z] \ne 0\) but \(2[z] = [2z] = 0\).</p>

<Definition id="def-torsion">
	{#snippet head()}Torsion classes{/snippet}
	<p>A homology class \([z] \in H_k(K)\) is a <dfn>torsion class</dfn>, or has <dfn>finite order</dfn>, if \(m[z] = 0\) for some whole number \(m \ge 1\): the cycle \(z\) itself need not bound, but some multiple \(mz\) does. The smallest such \(m\) is the <dfn>order</dfn> of \([z]\). The torsion classes form a subgroup of \(H_k(K)\), the <dfn>torsion subgroup</dfn>.</p>
</Definition>

<p>In other words, a torsion class is a torsion element, as in <Ref to="foundations/abelian-groups" />, of the group \(H_k(K)\). The classification theorem of that chapter now says what the homology groups of a finite complex can look like. Every one of them has the shape</p>

\[ H_k(K) \;\cong\; \Z^{b_k} \;\oplus\; \Z/d_1 \oplus \Z/d_2 \oplus \cdots \oplus \Z/d_m, \qquad 1 < d_1 \mid d_2 \mid \cdots \mid d_m. \]

<p>There is a free part, counted by the Betti number, and beside it finitely many finite cyclic groups, the torsion. (Read \(d_1 \mid d_2\) as “\(d_1\) divides \(d_2\)”.) Ranks alone see only \(b_k\). To find the \(d_i\) we need a finer tool, one that works with whole numbers only.</p>

<h3>Integer row and column operations</h3>

<p>That tool is an old friend too: the Smith normal form of <Ref to="foundations/linear-algebra" hash="smith-normal-form" />. It allows only moves that can be undone without fractions. You may swap two rows or two columns, change the sign of a row or of a column, and add an integer multiple of one row to another row, or of one column to another column. Each move is undone by a move of the same kind, so none of them loses information.</p>

<p>For a boundary matrix these moves have a meaning. The rows of \(\partial_{k+1}\) belong to a basis of \(C_k\), the columns to a basis of \(C_{k+1}\). A row move chooses a new basis of \(C_k\), a column move a new basis of \(C_{k+1}\). The groups and the map stay the same; only our description of them changes. (You did this with two generators in <Ref to="foundations/abelian-groups" hash="presentations">the chapter on abelian groups</Ref>.) What we may <em>not</em> do is divide a row by \(2\). That would put \(2f\) in the place of a basis chain \(f\), and with whole-number coefficients \(f\) itself could then no longer be written down. This one prohibition protects the information that dividing by \(2\) threw away in Figure 3.4.2.</p>

<Theorem id="thm-snf" label="Theorem (Smith normal form)">
	<p>Every integer matrix \(A\) can be brought, by integer row and column operations, to a diagonal matrix</p>
	\[ D = \operatorname{diag}(d_1, d_2, \dots, d_r, 0, \dots, 0), \qquad d_i \ge 1, \quad d_1 \mid d_2 \mid \cdots \mid d_r. \]
	<p>The numbers \(d_1, \dots, d_r\), the <dfn>invariant factors</dfn> of \(A\), do not depend on the operations chosen, and \(r = \rank A\) over \(\Q\).</p>
</Theorem>

<p>You also know how it is done: by Euclid’s division with remainder, played on a whole matrix until only a diagonal is left. (Munkres gives a careful textbook account <Cite k="munkres1984" loc="§11" />.) What is new is what the diagonal says about holes.</p>

<Theorem id="thm-homology-snf" label="Theorem (homology from Smith normal forms)">
	<p>Let \(r_j = \rank\partial_j\), and let \(d_1, \dots, d_{r_{k+1}}\) be the invariant factors of \(\partial_{k+1}\). Then</p>
	\[ H_k(K) \;\cong\; \Z^{\,n_k - r_k - r_{k+1}} \;\oplus \bigoplus_{d_i > 1} \Z/d_i . \]
	<p>Invariant factors equal to \(1\) contribute nothing, and each factor bigger than \(1\) contributes a torsion summand. (The large \(\bigoplus\) is to \(\oplus\) what \(\Sigma\) is to \(+\): put together one \(\Z/d_i\) for every \(d_i\) bigger than \(1\).)</p>
</Theorem>

<p>Why should that be true? In the new bases \(\partial_{k+1}\) says something very simple: \(e_i\) goes to \(d_i f_i\). Where \(d_i = 1\), the chain \(f_i\) itself is a boundary, and nothing is left of it. Where \(d_i > 1\), only the multiples of \(d_i f_i\) are boundaries, and a \(\Z/d_i\) stays behind. The proof has to check two things: that these \(f_i\) are cycles, and that the cycles beyond them make up the free part. If you would rather see such bases \(e_i\) and \(f_i\) first, read the <a href="#six-cells">Klein bottle in six cells</a> below and then come back.</p>

<Proof>
	<p>Bring \(\partial_{k+1}\) to Smith normal form. In the new bases \(e_1, e_2, \dots\) of \(C_{k+1}\) and \(f_1, f_2, \dots\) of \(C_k\) it reads \(\partial e_i = d_i f_i\) for \(i \le r_{k+1}\), and \(\partial e_i = 0\) for the remaining basis vectors. So the boundaries are \(B_k = \Z d_1 f_1 \oplus \cdots \oplus \Z d_{r} f_{r}\), with \(r = r_{k+1}\).</p>
	<p><em>First, each \(f_i\) with \(i \le r\) is a cycle.</em> We know that \(d_i\,\partial f_i = \partial(d_i f_i) = \partial\partial e_i = 0\). In \(C_{k-1}\), a free group, a non-zero element cannot become zero when it is multiplied by \(d_i \ge 1\). So \(\partial f_i = 0\).</p>
	<p><em>Second, the cycles split.</em> Every cycle \(z\) can be written as \(z = (m_1 f_1 + \cdots + m_r f_r) + z'\), where \(z'\) is a combination of the remaining basis vectors \(f_{r+1}, f_{r+2}, \dots\). This \(z'\) is again a cycle, because \(z\) and \(f_1, \dots, f_r\) are. So \(Z_k = \Z f_1 \oplus \cdots \oplus \Z f_r \oplus Z'\), where \(Z'\) is the group of cycles built from \(f_{r+1}, f_{r+2}, \dots\) alone. As a subgroup of a free abelian group, \(Z'\) is free (<Ref to="foundations/abelian-groups" />); call a basis \(g_1, \dots, g_s\). Counting ranks, \(r + s = \rank Z_k = n_k - r_k\) (the <Ref to="foundations/linear-algebra" hash="thm-smith">Smith normal form</Ref> of \(\partial_k\) says so), so \(s = n_k - r_k - r_{k+1}\).</p>
	<p><em>Third, divide.</em> The kernel \(Z_k\) and the image \(B_k\) are now written in matching bases, so we can take the quotient one direction at a time:</p>
	\[ H_k = \frac{Z_k}{B_k} = \frac{\Z f_1 \oplus \cdots \oplus \Z f_r \oplus \Z g_1 \oplus \cdots \oplus \Z g_s}{\Z d_1 f_1 \oplus \cdots \oplus \Z d_r f_r} \cong \Z/d_1 \oplus \cdots \oplus \Z/d_r \oplus \Z^{s}. \]
	<p>Finally \(\Z/1 = 0\), so only the factors \(d_i > 1\) survive.</p>
</Proof>

<p>Two loose ends from the last chapter are now tied. The free rank of \(H_k(K)\) is \(n_k - r_k - r_{k+1}\) with ranks over \(\Q\), as promised there. And for the torus grid, all invariant factors of both boundary matrices are \(1\) (Figure 3.4.4 shows \(\partial_2\), and the calculator at the end of the chapter shows both), so its homology has no torsion; that was the one step we had left to a machine. For the sphere they are all \(1\) too, which confirms what we showed by hand: every loop on a sphere bounds.</p>

<Figure num="3.4.4" title="The Smith normal form, step by step" hint="Step through the pivots">
	<MatrixLab matrix="rp2" mode="Z" modes={['Z']} matrices={['rp2', 'klein', 'torus']} />
	{#snippet caption()}Integer row and column operations on \(\partial_2\), one pivot per step, with the operations written out. For \(\RP^2\) the result has nine \(1\)s and one \(2\); for the Klein bottle, seventeen \(1\)s and one \(2\); for the torus, seventeen \(1\)s and a column of zeros (gold), which is its 2-cycle. The rose \(2\) is torsion: no sequence of integer moves can turn it into a \(1\).{/snippet}
</Figure>

<Intuition title="Why the 2 cannot be removed">
	<p>Could a cleverer sequence of moves get rid of the \(2\)? No, and the proof is something you have already seen. The allowed moves can be undone, so read mod \(2\) they are ordinary row and column operations, and those never change the rank mod \(2\). For \(\RP^2\) that rank is \(9\) (Figure 3.4.2). But the normal form has ten non-zero numbers on its diagonal. So whatever route we take, one of the ten must be zero mod \(2\), that is, even. For the Klein bottle it is \(17\), the rank we found by hand in the last chapter, against \(18\). Over \(\Q\) you would divide by \(2\) and move on. Over \(\Z\) the \(2\) is stuck, and it records a genuine feature of the space.</p>
	<p>This also answers our earlier question about fields. The rank over \(\Q\) counts all the invariant factors; the rank over \(\Z/p\) counts only those that the prime \(p\) does not divide. (For \(p = 2\) you saw this in <Ref to="foundations/linear-algebra" />.) So the two can differ only where there is torsion.</p>
</Intuition>

<History title="A prize for an old answer" people="smith">
	<p>Henry John Stephen Smith, the Smith of the normal form <Cite k="smith1861" />, was born in Dublin and lost his father when he was two. He became Savilian professor of geometry at Oxford, where he lived with his sister Eleanor, and he worked mostly on whole numbers, in the tradition of Gauss, whom he revered. The best-known episode of his life came at its end. In 1882 the Paris Academy of Sciences set, as the problem for its Grand Prix, the number of ways of writing an integer as a sum of five squares: a question Smith had already settled in 1867. Hermite, anxious not to make the Academy look foolish, asked him to enter anyway. Smith did, and died in February 1883, before the award. The Academy gave two full prizes: one to Smith, and one to a young mathematician from Königsberg, Hermann Minkowski <Cite k="oconnor-robertson-smith" />.</p>
</History>

<h2 id="klein-bottle">The Klein bottle, over the integers</h2>

<p>Back to the <Ref to="homology/homology-groups" hash="cliffhanger">cliffhanger</Ref>. The Klein bottle grid is the \(3\times3\) square with its left and right sides glued straight and its top glued to its bottom with a flip (the top row reads \(0, 2, 1, 0\)). It has \(9\) vertices, \(27\) edges and \(18\) triangles, just like the torus. Feed it to the machine, and out come the Smith normal forms:</p>

<ul>
	<li>\(\partial_1\): eight invariant factors, all equal to \(1\), so \(r_1 = 8\);</li>
	<li>\(\partial_2\): seventeen \(1\)s and one \(2\), so \(r_2 = 18\).</li>
</ul>

<p>Now read off the homology:</p>

\[ H_0(K) \cong \Z^{9 - 0 - 8} = \Z, \qquad H_1(K) \cong \Z^{27 - 8 - 18} \oplus \Z/2 = \Z \oplus \Z/2, \qquad H_2(K) \cong \Z^{18 - 18 - 0} = 0. \]

<p>Compare the torus: \(\Z\), \(\Z^2\), \(\Z\). The tie is broken, and twice over. The Klein bottle has an element of order two in \(H_1\), and it has no 2-cycle except \(0\).</p>

<h3 id="six-cells">Six cells, by hand</h3>

<p>That took a \(27 \times 18\) matrix, which is a job for a machine. By hand you want fewer, bigger pieces, and <Ref to="homology/homology-groups" hash="six-cells" /> showed how to get them. There we cut the square of the torus along one diagonal and had six cells: one vertex \(v\), three edges \(a, b, c\) and two triangles \(L\) and \(U\). Every edge was a loop, so \(\partial_1 = 0\); both triangles had the same rim, \(\partial L = \partial U = a + b - c\); and dividing \(\Z^3\) by that single relation left \(H_1 \cong \Z^2\). Now reverse one arrow.</p>

<Example title="The Klein bottle in six cells">
	<p>Take the same square, but let the top edge point to the left, so that the top is glued to the bottom with a flip. This is the Klein bottle, the square with the word \(abab^{-1}\) of <Ref to="topology/gluing" />. All four corners are still one vertex, so every edge is still a loop and every 1-chain is a cycle: \(Z_1 = \Z^3\). Walk round each triangle anticlockwise. Around \(L\): along the bottom, up the right side, back down the diagonal. Around \(U\): up the diagonal, right to left along the top (which is now the way its arrow points), and down the left side, against its arrow:</p>
	\[ \partial L = a + b - c, \qquad \partial U = c + a - b. \]
	<p>In homology every boundary counts as zero. So the first relation says \(c = a + b\). Put that into the second, and \(c + a - b\) becomes \((a + b) + a - b = 2a\). So \(2a\) is zero too, and that is all the two relations tell us:</p>
	\[ H_1(K) \;\cong\; \frac{\Z a \oplus \Z b \oplus \Z c}{\langle\, a + b - c,\; c + a - b \,\rangle} \;\cong\; \frac{\Z a \oplus \Z b}{\langle 2a \rangle} \;\cong\; \Z \oplus \Z/2, \]
	<p>with \([b]\) of infinite order and \([a]\) of order two. In degree 2, \(\partial(pL + qU) = (p + q)\,a + (p - q)\,b + (q - p)\,c\), which vanishes only when \(p = q = 0\); so \(H_2(K) = 0\). As a check, \(\partial_2\) has columns \((1, 1, -1)\) and \((1, -1, 1)\), and its Smith normal form has the diagonal \(1, 2\).</p>

	<p>In the words of the theorem: take \(e_1 = L\) and \(e_2 = L + U\) as a new basis of the 2-chains, and \(f_1 = a + b - c\), \(f_2 = a\), \(f_3 = b\) as a new basis of the 1-chains. (It is a basis, because the missing \(c\) is \(f_2 + f_3 - f_1\).) Then \(\partial e_1 = f_1\) and \(\partial e_2 = 2f_2\). The \(1\) removes \(f_1\), the \(2\) leaves a \(\Z/2\) at \(f_2\), and nothing touches \(f_3\), which stays free.</p>
</Example>

<p>The \(2\) has a picture. Walk round both triangles anticlockwise, and all in all you have walked round the square. The diagonal cancels and the two sides \(b\) cancel, but the bottom and the top, glued with a flip, are now run in the <em>same</em> direction and pile up: \(\partial(L + U) = 2a\). (On the torus the anticlockwise sum is \(L - U\), because there the arrows of \(U\) run clockwise, and its boundary is \(0\).)</p>

<p>So <Ref to="topology/gluing" /> has kept its promise: the twist in the word \(abab^{-1}\) has come back as a \(\Z/2\). Rub out the diagonal, and the whole computation shrinks to a single line, the one we borrowed on trust at the end of <Ref to="foundations/linear-algebra" />: the one square has boundary \(a + b + a - b = 2a\), read straight off the word. That shortcut is cellular homology, and <Ref to="homology/exact-sequences" hash="cellular-homology" /> proves that it is legal. Daniel Tubbenhauer has a slogan for the division of labour: simplicial homology is computable for machines, cellular homology is computable for humans <Cite k="tubbenhauer2021cellular" />. The \(54\) simplices of the grid are for the machine; six cells, or one line, are for us.</p>

<h3>Where the 2 comes from</h3>

<p>The grid of eighteen triangles tells the same story, and Figure 3.4.5 plays it. Walk round every triangle anticlockwise and add everything up: inside the square each edge is walked twice, in opposite directions, and cancels, and so do the glued left and right sides. But keep an eye on the top row. An anticlockwise walk runs along the bottom from left to right, but along the top from right to left. On the Klein bottle that way round the top row reads \(0 \to 1 \to 2 \to 0\), just as the bottom row does, so the two copies of the seam add up instead of cancelling:</p>

\[ \partial\Big(\sum_{t} \pm\, t\Big) = 2a, \qquad a = [0,1] + [1,2] - [0,2]. \]

<Figure num="3.4.5" title="Orienting both grids" hint="Step through · compare the seams">
	<SeamStory />
	{#snippet caption()}All eighteen triangles, walked anticlockwise and added up. Every edge is walked twice, once from each of its triangles. On the torus the two walks always run in opposite directions, also across the glued sides, so everything cancels and the sum is a 2-cycle. On the Klein bottle the flipped seam is walked twice in the <em>same</em> direction: the rose loop \(a\) is left over, with coefficient \(2\).{/snippet}
</Figure>

<p>So \(2a\) is a boundary. Is \(a\) itself a boundary? No, and we have already proved it. At the end of the last chapter we counted, mod 2, how often a chain runs across the middle column of small squares: once for \(a\), and an even number of times for the rim of any triangle, so also for every boundary. So \(a\) is not a boundary, not even mod 2. Hence \([a] \ne 0\) and \(2[a] = 0\): the class of the seam has order two.</p>

<p>The left column \(b = [0,3] + [3,6] - [0,6]\), on the other hand, has infinite order. (The proof counts crossings too, this time with signs; you can find it yourself in the exercise “The other Klein bottle loop”.) Together,</p>

\[ H_1(K) \;=\; \Z[b] \;\oplus\; \Z/2\,[a]. \]

<KeyIdea>
	<p>Mod 2, the seam \(a\) of the Klein bottle looked just like the bottom row \(a\) of the torus: a loop that does not bound. Over \(\Z\) the difference appears. On the torus no multiple of \(a\) bounds, except \(0\); on the Klein bottle \(2a\) is the boundary of the whole surface. A class that is not zero, but whose double is.</p>
</KeyIdea>

<p>The same computation explains \(H_2(K) = 0\). A 2-cycle would be a combination of triangles in which every edge cancels; we will see in a moment that this forces all the triangles to be oriented coherently, and on the Klein bottle that is impossible. Figure 3.4.6 replays the cliffhanger, with a second lens to look through.</p>

<Figure num="3.4.6" title="The tie, broken" hint="Drag to rotate · switch coefficients">
	<TorusKleinPair lens="Z" toggle />
	{#snippet caption()}The torus and the Klein bottle again. Through the \(\Z/2\) lens their homology is identical. Through the \(\Z\) lens the Klein bottle’s seam (rose) is doubled: \(\partial(\sum \pm t) = 2a\), so \(H_1(K) \cong \Z \oplus \Z/2\) and \(H_2(K) = 0\), while the torus keeps \(\Z^2\) and \(\Z\).{/snippet}
</Figure>

<h2 id="projective-plane">The projective plane</h2>

<p>The other surface with a flip in its gluing is the real projective plane \(\RP^2\). In <Ref to="topology/simplicial-complexes" /> we built it from \(6\) vertices, \(15\) edges and \(10\) triangles; every pair of vertices is joined by an edge. Its Smith normal forms are five \(1\)s for \(\partial_1\) (as for any connected complex on six vertices; the calculator of Figure 3.4.11 shows it), and nine \(1\)s and one \(2\) for \(\partial_2\) (Figure 3.4.4). So</p>

\[ H_0(\RP^2) \cong \Z, \qquad H_1(\RP^2) \cong \Z^{15 - 5 - 10} \oplus \Z/2 = \Z/2, \qquad H_2(\RP^2) \cong \Z^{10 - 10} = 0. \]

<p>This is something new. The Betti number \(b_1\) is \(0\), and yet \(H_1\) is not: it has a single non-zero element, and that element has order two. There is a loop \(c\) that does not bound, while \(2c\) does. Figure 3.4.7 finds it.</p>

<p>Recall from <Ref to="topology/gluing" /> that \(\RP^2\) is a disk whose opposite boundary points are glued. Our triangulation can be drawn in just that way: a hexagon with three vertices \(1, 2, 3\) inside, whose rim reads \(4, 5, 6, 4, 5, 6\), so that opposite points of the rim carry the same label. Inside a flat hexagon nothing stops us orienting every triangle anticlockwise. Then all interior edges cancel, and the boundary of the sum is the rim of the hexagon. Going once round the rim we read \(4 \to 5 \to 6 \to 4\), and then \(4 \to 5 \to 6 \to 4\) again.</p>

<Figure num="3.4.7" title="A loop that bounds when doubled" hint="Step through · in the last step click triangles">
	<ProjectivePlaneDisk />
	{#snippet caption()}The six-vertex projective plane as a hexagon with opposite rim points glued. All ten triangles oriented anticlockwise have boundary \(2c\), where \(c = 4\to5\to6\to4\) is half the rim. In the last step, try to find a set of triangles whose mod-2 boundary is \(c\) alone.{/snippet}
</Figure>

<p>In symbols, with \(c = [4,5] + [5,6] - [4,6]\),</p>

\[ \partial\Big(\sum_{t} \pm\, t\Big) \;=\; 2c. \]

<p>And \(c\) is not a boundary. Over \(\Z/2\) a 2-chain is a set of triangles, and there are only \(2^{10} = 1024\) of them; a computer (or a patient reader) can check that none has boundary \(c\). An integer chain \(x\) with \(\partial x = c\) would give such a set by reducing mod 2, so there is no such \(x\) either. Hence \([c]\) generates \(H_1(\RP^2) \cong \Z/2\).</p>

<p>The loop \(c\) has company. Three edges can close up into a loop without being the rim of a face, as \(1 \to 2 \to 4 \to 1\) does. There are ten such loops in this triangulation, \(c\) is one of them, and all ten lie in the same class. They play the part of the projective lines, the loops that cross the hexagon from a rim point to its opposite.</p>

<Figure num="3.4.8" title="Round the rim on Boy’s surface" hint="Walk round the rim · drag to rotate">
	<BoySurface3D />
	{#snippet caption()}Boy’s surface, a model of \(\RP^2\) in space that is allowed to pass through itself, carrying the same ten triangles. The gold loop is \(c\). On the hexagon it was half of the rim; here the two halves of the rim land on the same curve. A walker who keeps just inside the rim and goes round it once (teal) runs along \(c\) twice, the second time on the other side of it. That is \(\partial(\sum \pm t) = 2c\), made visible.{/snippet}
</Figure>

<Warning title="Is the projective plane hollow?">
	<p>Mod 2, \(H_2(\RP^2;\Z/2) \cong \Z/2\): the set of all ten triangles is a 2-cycle, because every edge lies in exactly two triangles. It is tempting to read this as “\(\RP^2\) encloses a cavity”, like a sphere. It does not. Over \(\Z\), \(H_2(\RP^2) = 0\): the ten triangles can never be signed so that every edge cancels, since that would require a coherent orientation. Mod-2 top homology detects a closed surface; integer top homology detects a closed <em>orientable</em> one. The extra mod-2 class is a shadow of the torsion one dimension down.</p>
</Warning>

<p>Do you remember the table in <Ref to="foundations/abelian-groups" hash="torsion" />, with the first homology of five shapes “on trust”? Its last two rows, \(\Z \oplus \Z/2\) for the Klein bottle and \(\Z/2\) for the projective plane, no longer need any trust. (Every other closed surface follows in <Ref to="homology/exact-sequences" />, all of them at once.)</p>

<h2 id="torsion-and-orientation">What torsion means</h2>

<p>In both examples the story was the same. We tried to orient all the triangles coherently, so that every edge would cancel. Inside the flat picture this works, but across one seam of the gluing the orientations clash, and the boundary of the sum is twice the clashing loop. Torsion appeared where the surface is glued to itself with a flip. Let us make this precise.</p>

<Theorem id="thm-top-homology" label="Theorem (orientability and top homology)">
	<p>Let \(S\) be a triangulated closed connected surface. Then</p>
	\[ H_2(S) \cong \begin{cases} \Z & \text{if the surface is orientable,} \\ 0 & \text{if it is not,} \end{cases} \]
	<p>while \(H_2(S;\Z/2) \cong \Z/2\) always.</p>
</Theorem>

<Proof>
	<p>There are no 3-simplices, so \(H_2 = Z_2\), the group of 2-cycles. Let \(x = \sum_t a_t\, t\) be a 2-cycle. Every edge \(e\) of a closed surface lies in exactly two triangles, \(t\) and \(t'\), and the coefficient of \(e\) in \(\partial x\) is \(\pm a_t \pm a_{t'}\). For it to vanish we need \(\lvert a_t \rvert = \lvert a_{t'} \rvert\), with signs that make the two triangles induce <em>opposite</em> directions on \(e\). So the coefficient of one triangle decides those of its neighbours.</p>
	<p>Now we can walk from any triangle to any other across edges. Indeed \(S\) is connected, so a path of edges leads from a corner of the first to a corner of the second; and the triangles around a vertex form a ring, so at each vertex of the path we can step across edges from any triangle there to any other. Hence every \(\lvert a_t \rvert\) equals the same number \(m\), and a single coefficient determines the whole cycle.</p>
	<p>If \(m \ne 0\), the signs of the \(a_t\) orient every triangle so that neighbours always agree: a coherent orientation (<Ref to="topology/manifolds" />). So if \(S\) is not orientable, the only 2-cycle is \(0\). If \(S\) is orientable, the 2-cycles are the integer multiples of the coherently oriented sum \(T\) of all triangles, and \(H_2 \cong \Z\). Over \(\Z/2\) there are no signs to worry about: neighbours must have equal coefficients, so the only 2-cycles are \(0\) and the sum of all triangles, and \(H_2(S;\Z/2) \cong \Z/2\).</p>
</Proof>

<p>The proof also shows where the torsion lives. Choose <em>any</em> orientation \(\varepsilon_t = \pm1\) for each triangle. At each edge the two triangles either agree (and the edge cancels) or clash (and the edge appears twice). So</p>

\[ \partial\Big(\sum_t \varepsilon_t\, t\Big) = 2c \]

<p>for an integer 1-chain \(c\) made of the clashing edges, the <dfn>clash cycle</dfn>. (It is a cycle: \(2\,\partial c = \partial\partial(\cdots) = 0\), so \(\partial c = 0\).) Reversing one triangle \(t\) changes the sum by \(-2t\) or \(+2t\), so it changes \(c\) by \(-\partial t\) or \(+\partial t\), a boundary either way. However you re-orient the triangles, the class \([c] \in H_1(S)\) never changes.</p>

<p>On an orientable surface some choice has no clashes, so \([c] = 0\). On a non-orientable surface \([c] \ne 0\). For if \(c = \partial x\), then \(\sum \varepsilon_t t - 2x\) would be a 2-cycle, and all its coefficients would be odd, so it would not be \(0\); the theorem says there is no such cycle. And \(2[c] = [\partial(\cdots)] = 0\). So every non-orientable closed surface has an element of order two in its first homology, and the clash cycle points right at it. Figure 3.4.9 lets you hunt for it by hand.</p>

<Figure num="3.4.9" title="The orientation painter" hint="Click triangles to flip them">
	<OrientationPainter />
	{#snippet caption()}Each triangle carries an orientation arrow; click to reverse it. Rose edges are clashes, where both neighbouring triangles run the same way, and together they form the clash cycle \(c\) with \(\partial(\sum \pm t) = 2c\). On the torus you can remove every clash. On the Klein bottle you can push the clashes around and shrink them to three edges, but never remove them: \([c] = [a]\) is the element of order two.{/snippet}
</Figure>

<History title="Twisted onto itself">
	<p>Poul Heegaard started it, with an objection. In his Copenhagen thesis of 1898 he gave an example that did not fit the duality theorem of Poincaré’s <em>Analysis Situs</em> as Poincaré had stated it. Poincaré answered in 1899, in the first of five long supplements. There are two ways of counting independent cycles, he saw, with and without division, and the two can disagree. In the second supplement, of 1900, he measured the difference by <em>torsion coefficients</em>, and he explained the name himself: the existence of torsion coefficients, he wrote, comes from the fact that the pieces of a polyhedron can form non-orientable manifolds, so that “the polyhedron is so to speak twisted onto itself” <Cite k="poincare1900" />. When Emmy Noether later built Betti numbers and torsion numbers into the homology groups, the word, as John Stillwell puts it, “took up residence in algebra, much to the mystification of group theory students who were not informed of its origin in topology” <Cite k="stillwell-intro2010" />.</p>
</History>

<Warning title="Torsion is not always a twist of orientation">
	<p>Among closed surfaces, the non-orientable ones have torsion in \(H_1\) and the orientable ones have none. We have just proved the first half. For the second, let \(S\) be orientable with coherent sum \(T\), let \(z\) be a 1-cycle, and suppose that some multiple of it bounds: \(d z = \partial x\). Take an edge and its two triangles, and compare their coefficients in \(x\), each triangle oriented as in \(T\). The difference of the two is, up to sign, the coefficient of \(dz\) on that edge, so it is a multiple of \(d\). Walk from triangle to triangle, and you see that all the coefficients of \(x\) leave the same remainder \(r\) when divided by \(d\). So every coefficient is \(r\) plus a multiple of \(d\), and \(x = rT + d\,y\) for some chain \(y\). Then \(dz = \partial x = d\,\partial y\), because \(\partial T = 0\), and so \(z = \partial y\): the class of \(z\) was zero all along.</p>
	<p>Beyond surfaces the link is looser. The three-dimensional projective space \(\RP^3\), a solid ball whose opposite surface points are glued, is orientable, yet \(H_1(\RP^3) \cong \Z/2\). There a twist still hides inside, since \(\RP^3\) contains a projective plane. But the triple-wrapped disk of Figure 3.4.10 has \(H_1 \cong \Z/3\), and nothing in it is glued with a flip: its \(3\) comes from a rim that runs three times around one loop. Poincaré’s explanation of the name was too narrow. The general meaning is the one in the definition: a loop (or a higher cycle) that does not bound, although some multiple of it does.</p>
</Warning>

<h2 id="coefficients">Three lenses: \(\Z\), \(\Q\) and \(\Z/2\)</h2>

<p>We now have three ways of looking at the same space, and they are not independent. The integer homology knows everything. The other two are shadows of it.</p>

<ul>
	<li><strong>Over \(\Q\)</strong> torsion disappears, because you may divide: if \(2z = \partial x\) then \(z = \partial(\tfrac12 x)\). So \(\dim H_k(K;\Q) = b_k\), the rank of the free part of \(H_k(K)\).</li>
	<li><strong>Over \(\Z/2\)</strong> every summand \(\Z/d\) with \(d\) even is seen <em>twice</em>. We see it once in \(H_k\), where the cycle \(z\) with \(dz = \partial x\) still does not bound mod 2. And we see it again in \(H_{k+1}\), where the chain \(x\) itself has become a cycle, since \(\partial x = dz \equiv 0\) mod 2. Summands \(\Z/d\) with \(d\) odd are invisible mod 2.</li>
</ul>

<p>In a formula: if \(t_k\) is the number of torsion summands of \(H_k(K)\) whose order is even, then</p>

\[ \dim H_k(K;\Z/2) \;=\; b_k + t_k + t_{k-1}. \]

<p>Check it on \(\RP^2\), whose integer homology is \(\Z, \Z/2, 0\): mod 2 we get \(1\), \(0 + 1 + 0 = 1\) and \(0 + 0 + 1 = 1\), the same \(1, 1, 1\) that we found after Figure 3.4.2. For the Klein bottle, \(\Z, \Z \oplus \Z/2, 0\) gives \(1\), \(1 + 1 = 2\), \(0 + 0 + 1 = 1\): the \(1, 2, 1\) that made it look like a torus. The extra mod-2 classes were the torsion all along, counted twice. The same rule holds with any prime \(p\) in place of \(2\), if we count the torsion summands whose order \(p\) divides.</p>

<Figure num="3.4.10" title="Four lenses on one space" hint="Choose a space">
	<CoefficientLenses />
	{#snippet caption()}Integer homology and the Betti numbers over \(\Q\), \(\Z/2\) and \(\Z/3\). Each coin is one summand. A free summand (gold) is seen by every lens. A torsion summand (rose) vanishes over \(\Q\); modulo a prime that divides its order it is seen in its own degree and once more, along the arrow, one degree up. Rose numbers differ from the \(\Q\) column. The triple-wrapped disk (a disk whose rim is wrapped three times round one loop) has \(H_1 \cong \Z/3\): invisible mod 2, seen twice mod 3.{/snippet}
</Figure>

<Remark title="The Universal Coefficient Theorem, in one sentence">
	<p>What we have just described is a special case of the Universal Coefficient Theorem: the integer homology of a space determines its homology with any coefficients. The general statement needs the tensor product and the “Tor” construction of <Ref to="big-picture/homological-algebra" />, and its cohomology version, where torsion surprisingly moves up one degree, is in <Ref to="cohomology/cohomology-groups" />. The converse fails: mod 2 alone cannot tell the Klein bottle from the torus, and \(\Q\) alone cannot tell \(\RP^2\) from a point.</p>
</Remark>

<p>Which lens should you use? \(\Z/2\) is the simplest: no signs, no orientations, sets instead of sums, and the arithmetic of light switches. Most software for data uses it. \(\Q\) (or \(\R\)) gives the honest Betti numbers, and it is the right setting for calculus on spaces, as in Part IV. \(\Z\) is the full truth, and its price is the Smith normal form.</p>

<h2 id="calculator">The homology calculator</h2>

<p>Here is the whole machine in one place. Choose a space from the gallery, or build your own by typing its simplices. The calculator lists the simplices, forms the boundary matrices, computes their ranks over \(\Q\) and \(\Z/2\) and their invariant factors over \(\Z\), and reads off the homology with four kinds of coefficients. It also finds mod-2 cycles that generate the homology and draws them on the picture, flat or (for the surfaces) in 3D.</p>

<Figure num="3.4.11" title="Homology calculator" hint="Choose a space · or build your own">
	<HomologyCalculator />
	{#snippet caption()}Everything this chapter computes, for any complex. The table shows \(H_k\) over \(\Z\) (torsion tinted rose) and the Betti numbers over \(\Q\), \(\Z/2\) and \(\Z/3\). Click a generator to highlight it; open “Boundary matrices” to see the matrices themselves.{/snippet}
</Figure>

<Question>
	<p>Some experiments to try. (1) In “Build your own”, start from three faces of a tetrahedron, then add the fourth face \(123\): watch \(H_2\) appear. (2) Load the Möbius band, then add the five triangles of a cone on its boundary: the result is \(\RP^2\), and \(H_1\) changes from \(\Z\) to \(\Z/2\). (The exercise “The rim of a Möbius band” explains why.) (3) Load the projective plane, press “Edit a copy” and delete one triangle, any one you like. What became of the torsion? And which surface is this now? (Read experiment (2) backwards.) (4) Can you build a complex with \(H_1 \cong \Z/3\)? (Look at the triple wrap first.)</p>
</Question>

<h2 id="generators-and-scale">Generators, and computing at scale</h2>

<h3>Finding generators</h3>

<p>Knowing that \(H_1 \cong \Z \oplus \Z/2\) is one thing; pointing at loops that generate it is another. Over \(\Z\) the Smith normal form gives generators for free. In the proof above, the basis vectors \(f_i\) with \(d_i > 1\) are cycles that generate the torsion, and the extra cycles \(g_j\) generate the free part. If you keep track of the row operations, you can write all of them in terms of the original edges.</p>

<p>Over \(\Z/2\) there is a simpler way, and it is the one the calculator uses. Reduce the columns of \(\partial_k\) from left to right, and keep a note of which original columns you added together. Every column that becomes zero gives a cycle, namely the sum of the simplices in its note. (You did this with the tetrahedron: the fourth column became zero, and the note said “all four faces”.) Comparing with the columns of \(\partial_{k+1}\) tells which of these cycles are independent modulo boundaries. This same column reduction, run on a complex that grows over time, is the standard algorithm of persistent homology in <Ref to="homology/persistence" />.</p>

<p>Generators are not unique: any cycle homologous to a generator works just as well, and adding boundaries can make it wiggle all over the space. Choosing a “nice” one, such as a shortest loop in a given class, is much harder than computing the group. Already for mod-2 loops on a surface the problem is NP-hard <Cite k="chambers-erickson-nayyeri2009" />, which means that nobody knows a fast method for it, and most experts expect that there is none.</p>

<h3>Millions of simplices</h3>

<p>Our examples are tiny. The torus grid has \(54\) simplices and a \(27\times18\) matrix. A surface scanned from a real object, or a complex built from data in <Ref to="homology/persistence" />, can have millions. Then it is no longer so comforting that homology is “just linear algebra”. Robert Ghrist put it memorably <Cite k="ghrist2008" />:</p>

<blockquote>There is no recourse to chanting “Homology is just linear algebra” when faced with millions of simplices: one needs good algorithms.</blockquote>

<p>To see where the size comes from, take a sphere again, only a larger one. Three corners gave us the circle, as a hollow triangle, and four gave us the sphere, as a hollow tetrahedron. Go on in the same way. Take twelve corners and let every set of at most eleven of them be a simplex: that is \(S^{10}\), a sphere of dimension ten. Nobody can picture it, but anybody can list it. It has \(4094\) simplices and ten boundary matrices, and here they are, with every entry in its true place.</p>

<Figure num="3.4.12" title="Ten tables for a ten-dimensional sphere" hint="Choose a table · slide along its columns · press play">
	<TenTables />
	{#snippet caption()}The boundary matrices \(\partial_1, \dots, \partial_{10}\) of the hollow simplex with twelve corners. Gold dots are \(+1\), violet dots \(-1\). (In the row at the top the large tables are packed more tightly than the small ones, or the small ones would vanish.) The formula beside the chosen table is the rank formula: the number of \(k\)-simplices, minus the two ranks. It gives \(0\) for every \(k\) from \(1\) to \(9\), and \(1\) for \(k = 10\). Add \(b_0 = 12 - 11 = 1\), and you have the homology of a ten-dimensional sphere.{/snippet}
</Figure>

<p>Nobody designed that pattern. It comes from the signs, and from writing the simplices in dictionary order. And see how empty the tables are: of their \(2{,}496{,}120\) entries only \(24{,}552\) are not zero, fewer than one in a hundred. This emptiness is the first of several things that help.</p>

<ul>
	<li><strong>Sparsity.</strong> A \(k\)-simplex has only \(k+1\) faces, so each column of \(\partial_k\) has just \(k+1\) non-zero entries, however large the complex. Algorithms that touch only the non-zero entries are usually far faster than elimination on a full matrix, whose cost grows like the cube of the matrix size.</li>
	<li><strong>Shrinking first.</strong> Many simplices can be removed without changing homology at all, for instance a triangle together with an edge that belongs to no other triangle (an “elementary collapse”). Removing such pairs before doing any linear algebra, a strategy refined by discrete Morse theory, often shrinks the problem enormously.</li>
	<li><strong>Working mod a prime.</strong> Integer Smith normal forms can produce enormous intermediate numbers. Computing ranks modulo a few primes avoids this and still catches much of the torsion: a prime \(p\) that divides an invariant factor makes the rank mod \(p\) drop below the rank over \(\Q\). (Torsion at a prime you did not try stays unseen.)</li>
	<li><strong>Good software.</strong> Libraries such as GUDHI and Ripser routinely compute homology and persistent homology of complexes with millions of simplices.</li>
</ul>

<p>How fast can the linear algebra itself be? The school method multiplies two \(n\times n\) matrices in about \(n^3\) steps, and row reduction takes about as long. Both can be done faster. Let \(\omega\) be the smallest exponent that will do, so that two \(n\times n\) matrices can be multiplied in about \(n^\omega\) steps; then a rank, and with it every Betti number, can be found in about \(n^\omega\) steps too. The school method shows that \(\omega \le 3\). And nobody can manage with fewer than \(n^2\) steps, since the answer alone has \(n^2\) entries. For a long time the hope was that \(\omega = 2\). (An exponent need not be a whole number: \(n^{9/4}\) lies between \(n^2\) and \(n^3\), much nearer to the first.) In October 2026 it was proved that \(\omega \le 9/4\), and in November came the claim that \(\omega\) is exactly \(9/4\). If that is right, the old hope was false; but as of December 2026 we know of no expert outside the team that announced it who has confirmed the claim.</p>

<Conjecture k="matrix-multiplication">
	<p>
		The question is about the shape of the growth, not about practical speed: a method whose running time grows like a smaller
		power of \(n\) eventually wins, but “eventually” can mean matrices far larger than any computer will ever hold.
	</p>
</Conjecture>

<p>One debt is left. Our machine takes a list of triangles, not a space. Two people can cut the same doughnut into triangles in two different ways and feed it two different lists, and nothing we have proved says that they will get the same answer. No amount of cranking can settle this, because the crank sees one list at a time. We have to let one space act on another, through a map, and follow what happens to the holes. That is the part of our soul we keep, and it is worth far more than the debt: in <Ref to="homology/invariance" /> it brings back the cup of coffee from the first chapter, and this time we prove what we said about it.</p>

<h2 id="exercises">Exercises</h2>

<Exercise level={1} title="The matrix (2)">
	<p>View the \(1\times1\) matrix \((2)\) as a map \(\Z\to\Z\). What is its rank over \(\Q\), over \(\Z/2\) and over \(\Z/3\)? What is its cokernel (the target divided by the image) over \(\Z\)? If \((2)\) were the matrix of \(\partial_{k+1}\colon C_{k+1}\to C_k\) and \(\partial_k = 0\), what would \(H_k\) be?</p>
	{#snippet solution()}
		<p>Over \(\Q\) the rank is \(1\), over \(\Z/2\) it is \(0\) (since \(2 = 0\)), and over \(\Z/3\) it is \(1\) (since \(2 \ne 0\) in \(\Z/3\); indeed \(2\cdot2 = 4 = 1\), so \(2\) is invertible there). Over \(\Z\) the image is \(2\Z\) and the cokernel is \(\Z/2\Z \cong \Z/2\). With \(\partial_k = 0\) every element of \(C_k = \Z\) is a cycle and the boundaries are \(2\Z\), so \(H_k \cong \Z/2\). This is \(H_1\) of the projective plane in its smallest possible model, with one cell in each dimension (<Ref to="homology/exact-sequences" hash="cellular-examples" />).</p>
	{/snippet}
</Exercise>

<Exercise level={1} title="A Smith normal form by hand">
	<p>Bring \(\begin{pmatrix} 3 & 3 \\ 6 & 12 \end{pmatrix}\) to Smith normal form using integer row and column operations. If this were \(\partial_{k+1}\), with \(C_k \cong \Z^2\) and \(\partial_k = 0\) (so that every \(k\)-chain is a cycle), what would \(H_k\) be?</p>
	{#snippet hint()}
		<p>The greatest common divisor of all entries is \(3\); that is \(d_1\). The determinant is \(18\), and the invariant factors multiply to \(\lvert\det\rvert\).</p>
	{/snippet}
	{#snippet solution()}
		<p>Subtract \(2\times\) row 1 from row 2: \(\begin{pmatrix} 3 & 3 \\ 0 & 6 \end{pmatrix}\). Subtract column 1 from column 2: \(\begin{pmatrix} 3 & 0 \\ 0 & 6 \end{pmatrix}\), and \(3 \mid 6\). The invariant factors are \(3\) and \(6\), so \(H_k \cong \Z/3 \oplus \Z/6\), a group of order \(18 = \lvert\det\rvert\). It is not \(\Z/18\): six times any element is zero, so no element has order \(18\).</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="The rim of a Möbius band">
	<p>The five-vertex Möbius band has triangles \([i, i+1, i+2]\) (labels mod 5). Its core circle is \(m = 0\to1\to2\to3\to4\to0\) and its boundary circle is \(\beta = 0\to2\to4\to1\to3\to0\). (a) Show that \(\beta = 2m - \partial\big(\sum_{i} [i, i+1, i+2]\big)\), where each triangle is oriented \(i \to i+1 \to i+2\). (b) Conclude that the boundary circle is homologous to twice the core. (c) The projective plane is a Möbius band with a disk glued to its boundary circle (<Ref to="topology/gluing" />). Explain why this produces an element of order two.</p>
	{#snippet solution()}
		<p>(a) The boundary of the oriented triangle \(i \to i+1 \to i+2\) is \((i\to i+1) + (i+1 \to i+2) + (i+2 \to i)\): two edges of the core and one edge of the rim, run backwards. Adding over \(i = 0, \dots, 4\), each core edge \(i \to i+1\) occurs twice (in the triangles starting at \(i\) and at \(i-1\)), and each rim edge \(i \to i+2\) occurs once with a minus sign. So \(\partial(\sum_i t_i) = 2m - \beta\).</p>
		<p>(b) Rearranging, \(\beta - 2m = -\partial(\sum_i t_i)\) is a boundary, so \([\beta] = 2[m]\).</p>
		<p>(c) \(H_1\) of the band is \(\Z\), generated by \([m]\). Gluing in a disk along \(\beta\) makes \(\beta\) a boundary. It brings no new loops, since every loop in the disk bounds inside it, and no other new relation. So \(H_1\) is now \(\Z\) divided by the single relation \(2[m] = [\beta] = 0\): \(H_1(\RP^2) \cong \Z[m]/\langle 2[m]\rangle \cong \Z/2\), and the core \(m\) of the band does not bound, but twice it does. (That nothing else happens is proved in general by the exact sequences of <Ref to="homology/exact-sequences" />; you can watch it happen in the calculator.)</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="The other Klein bottle loop">
	<p>On the Klein bottle grid, let \(\psi(x)\) be the signed number of times a 1-chain \(x\) crosses the top row of small squares going upward: an edge that joins one of the vertices \(6, 7, 8\) to one of the vertices \(0, 1, 2\) counts \(+1\) when run upward, \(-1\) when run downward, and every other edge counts \(0\). Show that \(\psi\) vanishes on every boundary, and deduce that no non-zero multiple of \(b = [0,3] + [3,6] - [0,6]\) is a boundary. For the horizontal loop \(a\) we only counted crossings mod 2. Why does a signed count fail there?</p>
	{#snippet solution()}
		<p>The boundary of a triangle in the top row of squares crosses that row once upward and once downward; the boundary of any other triangle does not cross it at all. So \(\psi(\partial t) = 0\), and by linearity \(\psi(\partial x) = 0\) for every 2-chain \(x\). The loop \(b\) crosses the row once upward, so \(\psi(nb) = n\), which is non-zero for \(n \ne 0\); hence \(nb\) is never a boundary.</p>
		<p>For \(a\) we would count crossings of the middle column of small squares, from left to right. But the edge \([1,2]\) of the seam lies both at the bottom of that column, where \(1 \to 2\) runs rightward, and at its top, where \(1 \to 2\) runs leftward. Should it count \(+1\) or \(-1\)? In fact no count whatever can work: if \(\psi\) is linear with whole-number values and vanishes on boundaries, then \(2\psi(a) = \psi(2a) = 0\), because \(2a\) is a boundary, and so \(\psi(a) = 0\). Only mod 2, where signs do not matter, does counting crossings detect \(a\).</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Reading coefficients">
	<p>Suppose a complex has integer homology \(H_0 = \Z\), \(H_1 = \Z \oplus \Z/4 \oplus \Z/3\), and \(H_k = 0\) for \(k \ge 2\). Find its Betti numbers over \(\Q\), over \(\Z/2\), over \(\Z/3\) and over \(\Z/5\).</p>
	{#snippet solution()}
		<p>Over \(\Q\): \(1, 1, 0\). Over \(\Z/2\): the \(\Z/4\) has even order and counts in degrees \(1\) and \(2\), while \(\Z/3\) is invisible: \(1\), \(1 + 1 = 2\), \(1\). Over \(\Z/3\): now \(\Z/3\) counts twice and \(\Z/4\) is invisible: \(1, 2, 1\). Over \(\Z/5\): no torsion is seen: \(1, 1, 0\). Different primes see different parts of the torsion; only \(\Z\) sees all of it.</p>
	{/snippet}
</Exercise>

<Exercise level={3} title="Exactly two triangles">
	<p>The proof that a non-orientable closed surface has \(H_2 = 0\) uses that every edge lies in <em>exactly two</em> triangles. (a) Where? (b) On the Möbius band an edge of the rim lies in only one triangle. Show that the band has no 2-cycle except \(0\), not even over \(\Z/2\). (c) When two soap bubbles stick together they share a wall, and at the rim of the wall three sheets meet. As a model, take two hollow tetrahedra with a common face \(012\), one with fourth corner \(3\), the other with fourth corner \(4\). Find a 2-cycle in which the coefficients \(1\), \(2\) and \(3\) all occur, up to sign. What is \(H_2\)?</p>
	{#snippet solution()}
		<p>(a) The coefficient of an edge in \(\partial x\) was written as \(\pm a_t \pm a_{t'}\), a sum of two terms. Only because there are just two does it follow that \(\lvert a_t \rvert = \lvert a_{t'} \rvert\).</p>
		<p>(b) The coefficient of a rim edge is a single term \(\pm a_t\), so \(a_t = 0\) for every triangle along the rim. Every other edge lies in two triangles, so the zeros spread from neighbour to neighbour, as in the proof, until the whole chain is \(0\). (On the five-vertex band there is nothing left to spread: all five triangles have an edge on the rim.) Signs played no part, so the same is true over \(\Z/2\). The Klein bottle has no integer 2-cycles because it cannot be oriented; the band has none, not even mod 2, because it has a rim.</p>
		<p>(c) Each bubble is a sphere, and a sphere carries a 2-cycle: the formal boundaries \(T_3 = \partial[0,1,2,3]\) and \(T_4 = \partial[0,1,2,4]\). (The solid tetrahedra do not belong to our complex; their faces do.) Both contain the wall \([0,1,2]\) with coefficient \(-1\). So \(T_3 + 2T_4\) has coefficients \(\pm1\) on the outer faces of the first bubble, \(\pm2\) on those of the second, and \(-3\) on the wall. Where three sheets meet, the coefficients must cancel, but they need not be equal. And \(H_2 \cong \Z^2\), one class for each bubble: subtract suitable multiples of \(T_3\) and \(T_4\) from any 2-cycle, and nothing is left on the outer faces. What remains is a multiple of the wall, and it is a cycle only if it is \(0\).</p>
	{/snippet}
</Exercise>

<Exercise level={3} title="Punctured surfaces">
	<p>Remove the single triangle \([0,1,4]\) from the torus grid, and separately from the Klein bottle grid. Predict the homology of both results before you check it in the calculator. What happened to the Klein bottle’s torsion?</p>
	{#snippet solution()}
		<p>Both become \(\Z, \Z^2, 0\). When we remove an open triangle from a closed surface, what is left is a surface with one boundary circle, and here it deformation retracts onto a wedge of two circles, the edges \(a\) and \(b\) of the square. (That homology does not notice such a retraction is proved in <Ref to="homology/invariance" />.) So \(H_2\) becomes \(0\), and the Klein bottle loses its torsion: the relation \(2a = \partial(\sum \pm t)\) needed <em>all</em> eighteen triangles, and with one missing, the boundary of the remaining seventeen also contains the rim of the hole. The torsion was a property of the whole closed surface, not of any small piece of it.</p>
	{/snippet}
</Exercise>

<h2 id="summary">Summary</h2>

<Recap>
	<ul>
		<li>Computing homology is linear algebra on the boundary matrices. Over a field it needs only ranks, \(b_k = n_k - \rank\partial_k - \rank\partial_{k+1}\), computed by row reduction.</li>
		<li>The same matrix can have different ranks over different fields: \(\partial_2\) of \(\RP^2\) has rank \(9\) over \(\Z/2\) and \(10\) over \(\Q\), because a pivot equals \(2\).</li>
		<li>Over \(\Z\) the Smith normal form \(\operatorname{diag}(d_1, \dots, d_r)\) of \(\partial_{k+1}\) gives \(H_k \cong \Z^{n_k - r_k - r_{k+1}} \oplus \bigoplus_{d_i > 1} \Z/d_i\). Invariant factors bigger than \(1\) are torsion.</li>
		<li>Klein bottle: \(\Z, \Z \oplus \Z/2, 0\), with \(2a = \partial(\sum \pm t)\). Projective plane: \(\Z, \Z/2, 0\), with \(2c = \partial(\sum \pm t)\). Torus: \(\Z, \Z^2, \Z\). The tie is broken.</li>
		<li>A closed connected surface has \(H_2 \cong \Z\) if orientable and \(0\) if not. The clash cycle of any choice of orientations has a class \([c]\) with \(2[c] = 0\), and \([c] = 0\) exactly when the surface is orientable.</li>
		<li>\(\Q\) forgets torsion; \(\Z/p\) sees each torsion summand of order divisible by \(p\) twice, in two adjacent degrees. Integer homology determines all the others.</li>
		<li>Real computations rely on sparsity, collapses and modular arithmetic: in Ghrist’s words, one needs good algorithms.</li>
	</ul>
</Recap>

<h2 id="further-reading">Further reading</h2>

<FurtherReading
	items={[
		{
			title: 'Computing Homology',
			author: 'Jeremy Kun',
			url: 'https://jeremykun.com/2013/04/10/computing-homology/',
			note: 'A friendly, code-first walk through column reduction of boundary matrices, following his “Homology Theory — A Primer”.',
			kind: 'web',
			free: true
		},
		{
			title: 'Computational Homology',
			author: 'Tomasz Kaczynski, Konstantin Mischaikow and Marian Mrozek',
			url: 'https://doi.org/10.1007/b97315',
			note: 'A whole book on computing homology, with cubical complexes for images, reduction algorithms and the Smith normal form in detail.',
			kind: 'book'
		},
		{
			title: 'Computational Topology: An Introduction',
			author: 'Herbert Edelsbrunner and John Harer',
			url: 'https://doi.org/10.1090/mbk/069',
			note: 'Homology and its algorithms (chapter IV), matrix reduction and complexity, leading straight into persistence.',
			kind: 'book'
		},
		{
			title: 'Elements of Algebraic Topology',
			author: 'James R. Munkres',
			url: 'https://doi.org/10.1201/9780429493911',
			note: 'The first chapter computes the homology of surfaces, the Klein bottle and the projective plane among them, by hand, and shows how integer matrix reduction makes homology computable.',
			kind: 'book'
		},
		{
			title: 'Algebraic Topology, Section 2.1 and Example 2.37',
			author: 'Allen Hatcher',
			url: 'https://pi.math.cornell.edu/~hatcher/AT/AT.pdf',
			note: 'Simplicial homology, and the homology of all closed surfaces, orientable and not, computed by cellular means.',
			kind: 'book',
			free: true
		},
		{
			title: 'Barcodes: the persistent topology of data',
			author: 'Robert Ghrist',
			url: 'https://doi.org/10.1090/S0273-0979-07-01191-3',
			note: 'A short, lively survey (Bull. AMS, 2008) of why and how homology is computed for data; the source of the quotation above.',
			kind: 'paper',
			free: true
		},
		{
			title: 'Interactive Homology Calculator',
			author: 'John Wiltshire-Gordon',
			url: 'https://jwiltshiregordon.github.io/homology',
			note: 'Another browser calculator: type facets, get elementary divisors, cycle representatives and long exact sequences.',
			kind: 'interactive',
			free: true
		},
		{
			title: 'Papers on Topology: Analysis Situs and Its Five Supplements',
			author: 'Henri Poincaré, translated by John Stillwell',
			url: 'https://webhomes.maths.ed.ac.uk/~v1ranick/papers/poincare2009.pdf',
			note: 'Where Betti numbers, torsion coefficients and the incidence matrices all began; the translator’s introduction is a gem.',
			kind: 'book',
			free: true
		}
	]}
/>
