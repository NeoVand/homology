<script lang="ts">
	import Epigraph from '$lib/components/prose/Epigraph.svelte';
	import Ahead from '$lib/components/prose/Ahead.svelte';
	import Figure from '$lib/components/prose/Figure.svelte';
	import Definition from '$lib/components/prose/Definition.svelte';
	import Theorem from '$lib/components/prose/Theorem.svelte';
	import Proposition from '$lib/components/prose/Proposition.svelte';
	import Lemma from '$lib/components/prose/Lemma.svelte';
	import Proof from '$lib/components/prose/Proof.svelte';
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
	import ChainHomotopyLadder from '$lib/figures/big-picture/homological-algebra/ChainHomotopyLadder.svelte';
	import SnakeLemma from '$lib/figures/big-picture/homological-algebra/SnakeLemma.svelte';
	import OneMap from '$lib/figures/big-picture/homological-algebra/OneMap.svelte';
	import TorExtCalculator from '$lib/figures/big-picture/homological-algebra/TorExtCalculator.svelte';
	import UCTExplorer from '$lib/figures/big-picture/homological-algebra/UCTExplorer.svelte';
	import KunnethGrid from '$lib/figures/big-picture/homological-algebra/KunnethGrid.svelte';
	import SpectralPages from '$lib/figures/big-picture/homological-algebra/SpectralPages.svelte';
	import AxiomsProof from '$lib/figures/big-picture/homological-algebra/AxiomsProof.svelte';

	const reading = [
		{
			title: 'An Introduction to Homological Algebra',
			author: 'Charles A. Weibel',
			url: 'https://doi.org/10.1017/CBO9781139644136',
			note: 'The standard graduate text (Cambridge University Press, 1994). Chapters 1–3 cover chain complexes, the snake lemma (Lemma 1.3.2), resolutions, Tor and Ext; Chapter 5 treats spectral sequences thoroughly. Read it after this chapter, with Hatcher open beside it for the topology.',
			kind: 'book'
		},
		{
			title: 'Algebraic Topology, §2.3, §3.1, §3.A–3.B',
			author: 'Allen Hatcher',
			url: 'https://pi.math.cornell.edu/~hatcher/AT/AT.pdf',
			note: 'The axioms for homology (§2.3), the universal coefficient theorem for cohomology (§3.1), and the versions for homology and for products (§3.A, §3.B), with full proofs. The natural next step from this chapter.',
			kind: 'book',
			free: true
		},
		{
			title: 'You Could Have Invented Spectral Sequences',
			author: 'Timothy Y. Chow',
			url: 'https://www.ams.org/notices/200601/fea-chow.pdf',
			note: 'Five pages in the Notices of the AMS (2006) that derive the spectral sequence of a filtered complex from scratch, the way you might have found it yourself. The best first reading after Figure 5.2.7.',
			kind: 'paper',
			free: true
		},
		{
			title: 'Spectral Sequences: Friend or Foe?',
			author: 'Ravi Vakil',
			url: 'https://math.stanford.edu/~vakil/0708-216/216ss.pdf',
			note: 'Short, funny, practical notes: the spectral sequence of a double complex, used to re-prove facts you already know (the snake lemma among them). The source of this chapter’s joke about spectres.',
			kind: 'notes',
			free: true
		},
		{
			title: 'Spectral Sequences in Algebraic Topology (Chapter 5)',
			author: 'Allen Hatcher',
			url: 'https://pi.math.cornell.edu/~hatcher/AT/SSpage.html',
			note: 'The Serre spectral sequence and its applications, including homotopy groups of spheres, in Hatcher’s unhurried style. Unfinished, free, and best read after his main book.',
			kind: 'notes',
			free: true
		},
		{
			title: 'A User’s Guide to Spectral Sequences',
			author: 'John McCleary',
			url: 'https://doi.org/10.1017/CBO9780511626289',
			note: 'The encyclopedic reference (2nd edition, Cambridge University Press, 2001), with history and many worked applications. For looking things up rather than reading straight through.',
			kind: 'book'
		},
		{
			title: 'Differential Forms in Algebraic Topology',
			author: 'Raoul Bott and Loring W. Tu',
			url: 'https://doi.org/10.1007/978-1-4757-3951-0',
			note: 'Springer GTM 82 (1982). Builds spectral sequences from the Čech–de Rham double complex, with pictures; the natural bridge from this book’s Part IV.',
			kind: 'book'
		},
		{
			title: 'History of Homological Algebra',
			author: 'Charles A. Weibel',
			url: 'https://web.archive.org/web/20250302144919/https://sites.math.rutgers.edu/~weibel/HA-history.pdf',
			note: 'Where Tor, Ext, the axioms, abelian categories and spectral sequences came from, with exact dates and the people involved (in I. M. James, ed., History of Topology, 1999).',
			kind: 'paper',
			free: true
		},
		{
			title: 'Leray in Oflag XVIIA: The Origins of Sheaf Theory, Sheaf Cohomology, and Spectral Sequences',
			author: 'Haynes Miller',
			url: 'https://math.mit.edu/~hrm/papers/ss.pdf',
			note: 'How a prisoner-of-war camp produced two of the tools in this chapter: a topologist’s historical account, with the mathematics explained (Gazette des Mathématiciens, 2000).',
			kind: 'paper',
			free: true
		},
		{
			title: 'Foundations of Algebraic Topology',
			author: 'Samuel Eilenberg and Norman Steenrod',
			url: 'https://doi.org/10.1515/9781400877492',
			note: 'Princeton University Press, 1952: the book that axiomatised homology, following the authors’ 1945 announcement. Historically important; Hatcher is easier to learn from.',
			kind: 'book'
		}
	] as const;
</script>

<Epigraph author="Alexander Grothendieck" source="Récoltes et Semailles, pp. 552–3, translated by Colin McLarty"
	>The unknown thing to be known appeared to me as some stretch of earth or hard marl, resisting penetration… the sea advances
	insensibly in silence, nothing seems to happen, nothing moves, the water is so far off you hardly hear it… yet it finally surrounds
	the resistant substance.</Epigraph
>

<p class="lead">
	Three times in this book a computation did something odd, and we checked it and moved on. Working mod 2, the projective plane
	acquired an \(H_2\) that it does not have over the integers (<Ref to="homology/computing" />). In cohomology, the torsion of
	\(H_1\) turned up one degree too high, in \(H^2\) (<Ref to="cohomology/cohomology-groups" />). And simplicial, singular and cellular
	homology, three quite different definitions, kept giving the same answers. None of this is a quirk of a particular space. In each
	case the reason lies in the machine that homology runs on: chain complexes, kernels divided by images, exact sequences. In this
	chapter we open the case and watch it work.
</p>

<p>
	You already know most of the parts. <Term t="chain-complex">Chain complexes</Term> and <Term t="chain-map">chain maps</Term> came
	in <Ref to="homology/chains" /> and <Ref
		to="homology/invariance"
	/>; <Term t="exact-sequence">exact sequences</Term> and the <Term t="connecting-homomorphism">connecting map</Term> in <Ref
		to="homology/exact-sequences"
	/>; the universal coefficient theorem for
	cohomology, with its mysterious \(\Ext\), in <Ref to="cohomology/cohomology-groups" />. With the language of <Ref
		to="big-picture/categories"
	/> in hand, we can see how they fit together. The new parts are two functors, \(\Tor\) and \(\Ext\), that measure what is lost when
	you change coefficients; spectral sequences, which carry out a long computation in stages; and five axioms that say what “a homology
	theory” is.
</p>

<Ahead>
	<p>
		By the end of this chapter you will be able to take the integral homology of a space, write down its homology and cohomology with
		any coefficients you like, and say where every unexpected class comes from. You will have followed a spectral sequence, a tool with
		a fearsome reputation, from its first page to its last, and found that you could have done it by hand. And you will see that five
		short rules leave homology no freedom at all, and that breaking one of them opens the door to the last chapter, <Ref
			to="big-picture/horizons"
		/>.
	</p>
</Ahead>

<h2 id="chain-complexes">Chain complexes, as a category</h2>

<p>We start with the definitions of Part III, this time without any space in sight.</p>

<Definition id="def-complex" title="Chain complex, chain map">
	<p>
		A <dfn>chain complex</dfn> \(C\) is a sequence of abelian groups and homomorphisms
		\[ \cdots \xrightarrow{\;\partial_{n+2}\;} C_{n+1} \xrightarrow{\;\partial_{n+1}\;} C_n \xrightarrow{\;\partial_n\;} C_{n-1} \xrightarrow{\;\partial_{n-1}\;}\cdots \]
		such that \(\partial_n\circ\partial_{n+1} = 0\) for every \(n\): a boundary has no boundary. Its <dfn>homology</dfn> is
		\(H_n(C) = \ker\partial_n/\im\partial_{n+1}\). A <dfn>chain map</dfn> \(f\colon C\to D\) is a family of homomorphisms \(f_n\colon
		C_n\to D_n\) with \(\partial\circ f_n = f_{n-1}\circ\partial\) for all \(n\): every square in the ladder between the two complexes
		commutes.
	</p>
</Definition>

<p>
	Chain complexes and chain maps form a category, \(\Ch\) (composition is done degree by degree; the identity is the identity in each
	degree). And homology is a functor on it, \(H_n\colon\Ch\to\Ab\): a chain map sends cycles to cycles (\(\partial f z = f\partial z
	= 0\)) and boundaries to boundaries (\(f\partial c = \partial f c\)), so it induces \(f_*[z] = [f z]\), and \((g\circ f)_* = g_*\circ
	f_*\). When you computed the homology of a simplicial complex, you applied two functors in a row: first chains, then homology.
</p>

<p>
	A complex is called <dfn>exact</dfn> at \(C_n\) if \(\im\partial_{n+1} = \ker\partial_n\), the condition you met in <Ref
		to="foundations/abelian-groups"
	/>. In a chain complex we always have \(\im\partial_{n+1}\subseteq\ker\partial_n\), and the homology \(H_n(C)\) is the quotient of the
	second by the first. So the homology is zero where the complex is exact, and where it is not, the homology says by how much.
</p>

<KeyIdea>
	<p>
		<strong>Homology measures the failure of exactness.</strong> A complex is exact at \(C_n\) if and only if \(H_n(C) = 0\); the
		bigger \(H_n(C)\), the further it is from exact. You have seen this sentence twice before. In this chapter it becomes a method.
		\(\Tor\), \(\Ext\) and spectral sequences are all made in the same way: when something fails to be exact, build a chain complex
		around the failure, and take its homology.
	</p>
</KeyIdea>

<h3>Chain homotopy</h3>

<p>
	In <Ref to="homology/invariance" /> we proved that <Term t="homotopy-invariance">homotopic maps induce the same map on homology</Term>.
	The last step of that proof was pure algebra, and it had a name of its own. It comes back several times below, so we repeat it here,
	without the spaces.
</p>

<Definition id="def-chain-homotopy" title="Chain homotopy">
	<p>
		Two chain maps \(f, g\colon C\to D\) are <dfn>chain homotopic</dfn> if there are homomorphisms \(s_n\colon C_n\to D_{n+1}\), going
		<em>up</em> one degree, with
		\[ f_n - g_n = \partial_{n+1}\circ s_n + s_{n-1}\circ\partial_n \quad\text{for all } n. \]
		The family \(s\) is a <dfn>chain homotopy</dfn>.
	</p>
</Definition>

<p>
	In <Ref to="homology/invariance" /> the maps \(s\) were called \(P\), for “prism”, and the difference was taken the other way round.
	Exchanging \(f\) and \(g\) only changes the sign of \(s\).
</p>

<Figure num="5.2.1" title="A chain homotopy" hint="Pick a part of the formula · then switch from an edge to a cycle">
	<ChainHomotopyLadder />
	{#snippet caption()}
		The ladder: two chain maps \(f, g\) (vertical) between the rows \(C\) and \(D\), and the diagonal maps \(s\) that raise degree
		by one. The picture beside it: for spaces, \(s(c)\) is the prism that a homotopy sweeps out from \(g(c)\) to \(f(c)\). The boundary
		of the prism over a chain is the difference of the two images, minus the prism over the chain’s boundary. For a cycle that last
		piece is missing, and the difference of the images is a boundary.
	{/snippet}
</Figure>

<Proposition id="prop-chain-homotopy" title="Chain homotopic maps agree on homology">
	<p>If \(f\) and \(g\) are chain homotopic, then \(f_* = g_*\colon H_n(C)\to H_n(D)\) for every \(n\).</p>
</Proposition>
<Proof>
	<p>
		Take a cycle \(z\in C_n\), so \(\partial z = 0\). Then \(f(z) - g(z) = \partial s(z) + s(\partial z) = \partial\big(s(z)\big) + 0\),
		which is a boundary. So \(f(z)\) and \(g(z)\) differ by a boundary and define the same homology class.
	</p>
</Proof>

<p>
	Geometry enters only once: the homotopy between two maps of spaces gives a prism, and the prism gives \(s\). After that, everything is
	algebra. It will be like this throughout the chapter. One fact from geometry goes in at the start, and the machine does the rest.
</p>

<h2 id="snake-lemma">The snake lemma and long exact sequences</h2>

<p>
	The next part of the machine is a lemma about one commutative diagram. It finds a map where none seems to be, from the right-hand end
	of the diagram back to the left-hand end. That map is the connecting homomorphism, and you have used it to build every long exact
	sequence in <Ref to="homology/exact-sequences" />.
</p>

<Lemma id="lem-snake" label="Lemma (the snake lemma)">
	<p>Suppose that in the commutative diagram of abelian groups</p>
	\[ \begin{array}{ccccccccc} & & A & \xrightarrow{\;i\;} & B & \xrightarrow{\;p\;} & C & \to & 0 \\ & & {\scriptstyle a}\big\downarrow & & \big\downarrow{\scriptstyle b} & & \big\downarrow{\scriptstyle c} & & \\ 0 & \to & A' & \xrightarrow[\;i'\;]{} & B' & \xrightarrow[\;p'\;]{} & C' & & \end{array} \]
	<p>both rows are exact. Then there is a homomorphism \(\delta\colon\ker c\to\coker a\), the <dfn>connecting homomorphism</dfn>, making the six-term sequence</p>
	\[ \ker a\to\ker b\to\ker c\xrightarrow{\;\delta\;}\coker a\to\coker b\to\coker c \]
	<p>
		exact. (The other four maps are the ones induced by \(i, p, i', p'\).) If moreover \(i\) is one-to-one, so is \(\ker a\to\ker b\);
		and if \(p'\) is onto, so is \(\coker b\to\coker c\).
	</p>
</Lemma>

<p>
	(This \(\delta\) is not the coboundary of Part IV; by tradition the two share a letter.)
</p>

<p>
	Before the proof, read the picture. The kernels of the three vertical maps, what each of them crushes to zero, sit in a row above the
	diagram. Their <Term t="cokernel">cokernels</Term>, what is left of each target when everything that is reached counts as zero, sit in a
	row below. The connecting map \(\delta\) joins the right end of the top row to the left end of the bottom row. Drawn in, it winds
	through the diagram like a snake, and that is where the name comes from. The figure follows one element along the snake, in a concrete
	example where every group is \(\Z\) or \(\Z/m\) and you can check every step with arithmetic.
</p>

<Figure num="5.2.2" title="Chasing the snake" hint="Step through with ‹ › · change m, n and the starting element">
	<SnakeLemma />
	{#snippet caption()}
		The rows are the short exact sequence \(0\to\Z\xrightarrow{\times m}\Z\to\Z/m\to 0\) twice, and every vertical map multiplies by
		\(n\). Start at an element \(x\) of \(\ker c\), that is, an \(x\in\Z/m\) with \(nx\equiv 0\). Lift it to \(B\), push it down with
		\(b\), pull it back to \(A'\) and read off its class in \(\coker a = \Z/n\). The gold trail is the diagram chase; the gold snake is
		the map \(\delta\) it defines. The last steps try a different lift, which gives the same answer, and put the six groups into one
		exact sequence.
	{/snippet}
</Figure>

<Proof>
	<p>
		<em>Defining \(\delta\).</em> Let \(x\in\ker c\). Since \(p\) is onto, choose \(y\in B\) with \(p(y) = x\). The element \(b(y)\in
		B'\) satisfies \(p'(b(y)) = c(p(y)) = c(x) = 0\), because the right square commutes. By exactness of the bottom row at \(B'\), \(b(y)
		= i'(z)\) for some \(z\in A'\), unique because \(i'\) is injective. Set \(\delta(x) = [z]\), the class of \(z\) in \(\coker a =
		A'/\im a\).
	</p>
	<p>
		<em>It does not depend on the choice.</em> Another lift \(y'\) of \(x\) has \(p(y'-y) = 0\), so \(y' - y = i(w)\) for some \(w\in
		A\) (exactness of the top row). Then \(b(y') - b(y) = b(i(w)) = i'(a(w))\), so the new \(z\) differs from the old one by \(a(w)\in\im
		a\), and its class in \(\coker a\) is the same. A similar check shows that \(\delta\) is a homomorphism.
	</p>
	<p>
		<em>Exactness.</em> There are four places to check, and each takes a short chase. For instance, if \(x = p(y)\) with \(y\in\ker
		b\), we may use that \(y\) as the lift, so \(b(y) = 0\) gives \(z = 0\) and \(\delta(x) = 0\). This is one half of the claim at
		\(\ker c\). The other half, and the claim at \(\coker a\), are waiting for you in the exercise “Finishing the snake”. The claims at
		\(\ker b\) and \(\coker b\) are easier still; try them first, if you like, to get the feel of the game. For the last sentence of the
		lemma: a restriction of the one-to-one map \(i\) is one-to-one, and if every element of \(C'\) comes from \(B'\), then so does every
		class in \(\coker c\). Weibel’s text has the whole proof <Cite
			k="weibel1994"
			loc="Lemma 1.3.2"
		/>.
	</p>
</Proof>

<History title="A lemma with a screen credit">
	<p>
		Jill Clayburgh proved the snake lemma in a feature film. In <em>It’s My Turn</em> (1980) she plays a mathematics professor, and the
		film opens with her chasing this very diagram on a blackboard: “Let me just show you how to construct the map … which is the fun of
		the lemma anyhow.” A student objects that the lift is “not unique”, and she answers that it is unique “up to an element in the image
		of \(f\)” (her \(f\) is our \(i\)). That is the check in the second paragraph of the proof above. The construction ends, as it
		should, with the words “And that’s the snake” <Cite k="its-my-turn1980" />.
	</p>
</History>

<Intuition title="What δ measures">
	<p>
		An element of \(\ker c\) is crushed by the last vertical map. Lift it back into the middle, and \(b\) need not crush the lift:
		something may be left over. What is left over is invisible in \(C'\), so it must come from \(A'\), at the start of the bottom row, and
		its class in \(\coker a\) is the part of it that the first vertical map cannot explain. In our example, \(x = 2\in\Z/4\) is killed by
		\(\times 6\), but its lift \(2\in\Z\) becomes \(12 = 4\cdot 3\), and the 3 survives modulo 6.
	</p>
</Intuition>

<h3>From short exact sequences of complexes to long ones</h3>

<p>
	A <dfn>short exact sequence of chain complexes</dfn> \(0\to A\xrightarrow{i}B\xrightarrow{p}C\to 0\) is a pair of chain maps that is
	short exact in every degree: \(0\to A_n\to B_n\to C_n\to 0\) exact for each \(n\). You met two in <Ref to="homology/exact-sequences" />:
	the chains of a subspace, of the whole space, and of the pair; and, behind the <Term t="mayer-vietoris-sequence">Mayer–Vietoris
	sequence</Term>, the chains of \(U\cap V\), the pairs made of a chain in \(U\) and a chain in \(V\), and the sums of such pairs.
</p>

<Theorem id="thm-les" label="Theorem (long exact sequence)">
	<p>A short exact sequence of chain complexes \(0\to A\to B\to C\to 0\) gives a long exact sequence in homology</p>
	\[ \cdots\to H_n(A)\xrightarrow{\;i_*\;}H_n(B)\xrightarrow{\;p_*\;}H_n(C)\xrightarrow{\;\partial\;}H_{n-1}(A)\xrightarrow{\;i_*\;}H_{n-1}(B)\to\cdots \]
	<p>and a map of short exact sequences gives a commuting ladder between the long ones (the sequence is natural).</p>
</Theorem>

<p>
	This is the <Ref to="homology/exact-sequences" hash="thm-zigzag">zig-zag lemma of Chapter 3.6</Ref>, where the connecting map was
	written \(\partial\), as here. It is a snake. Take a class \([x]\in H_n(C)\) and lift the cycle \(x\) to some \(y\in B_n\). The boundary
	\(\partial y\) maps to \(\partial x = 0\) in \(C_{n-1}\), so it comes from a unique \(z\in A_{n-1}\). This \(z\) is a cycle too, because
	\(i(\partial z) = \partial(\partial y) = 0\) and \(i\) is one-to-one. Then \(\partial[x] = [z]\). Lift, take the boundary, pull back: the
	middle of the chase in Figure 5.2.2, with the boundary map in the place of the vertical maps. Hatcher proves the theorem by this
	zig-zag <Cite
		k="hatcher2002"
		loc="Thm 2.16"
	/>.
</p>

<p>
	If you would rather see the snake lemma itself at work, apply it to the diagram whose rows are \(A_n/\im\partial\to B_n/\im\partial\to
	C_n/\im\partial\to 0\) and \(0\to \ker\partial_{n-1}^A\to\ker\partial_{n-1}^B\to\ker\partial_{n-1}^C\), with the vertical maps induced by
	\(\partial\). Their kernels are the groups \(H_n\), their cokernels are the groups \(H_{n-1}\), and the six-term sequence is one stretch
	of the long exact sequence.
</p>

<Remark title="A machine that runs in any abelian category">
	<p>
		The snake lemma speaks only of kernels, cokernels and exactness, so it makes sense in any abelian category (<Ref
			to="big-picture/categories"
			hash="abelian-categories"
		/>): for vector spaces, for sheaves, and for modules, which are like vector spaces except that you cannot always divide by a scalar.
		And it is true there. Our proof chased elements, which the objects of an abelian category need not have, but the gap can be filled
		once and for all: either by a proof that uses only arrows, or by a theorem of Freyd and Mitchell that lets one chase as if there were
		elements <Cite k="weibel1994" loc="§1.6" />.
	</p>
	<p>
		So one lemma, proved once, gives long exact sequences for homology, for cohomology and for sheaf cohomology at the same time. This
		is what the sea in the epigraph stands for. Grothendieck wanted a hard problem to be “submerged and dissolved by some more or less
		vast theory, going well beyond the results originally to be established” <Cite k="mclarty2007" />. The snake lemma in an abelian
		category is a small example: the water rises by one lemma, and a whole row of theorems is under the surface.
	</p>
</Remark>

<h2 id="hom-and-tensor">Hom and tensor: two ways to combine groups</h2>

<p>
	Coefficients have appeared in this book in two different ways. <em>Chains</em> with coefficients in \(G\) were formal sums of
	simplices with coefficients from \(G\) (<Ref to="homology/computing" />). <em>Cochains</em> with values in \(G\) were homomorphisms from
	chains to \(G\) (<Ref to="cohomology/cohomology-groups" />). Each is a way of combining two abelian groups into a third, and each has
	a name.
</p>

<h3>Hom</h3>

<p>
	For abelian groups \(A\) and \(G\), the set \(\Hom(A,G)\) of all homomorphisms \(A\to G\) is itself an abelian group: add
	homomorphisms pointwise, \((f+g)(a) = f(a)+g(a)\). Computing it is a matter of asking where the generators can go.
</p>

<ul>
	<li>
		\(\Hom(\Z, G)\cong G\). A homomorphism out of \(\Z\) is decided by where it sends \(1\), and \(1\) may go anywhere: \(f\mapsto
		f(1)\) is the isomorphism. (This is the universal property of the free group on one generator.)
	</li>
	<li>
		\(\Hom(\Z/n,\Z) = 0\). The group \(\Z/n\) is \(\Z\) with \(n\) declared to be zero, so by the <Ref
			to="foundations/abelian-groups"
			hash="prop-out-of-quotient">rule for homomorphisms out of a quotient</Ref
		>, a homomorphism \(\Z/n\to G\) is the same thing as an element \(x = f(1)\) of \(G\) with \(nx = 0\). In \(\Z\) only \(x = 0\) will
		do. An element of finite order has nowhere to go but \(0\) in a group without torsion.
	</li>
	<li>
		\(\Hom(\Z/n,\Z/m)\cong\Z/\gcd(m,n)\). By the same rule, \(f(1) = x\) only needs \(nx\equiv 0\pmod m\), and there are \(\gcd(m,n)\) such
		\(x\) in \(\Z/m\), the multiples of \(m/\gcd(m,n)\), because that number is the <Ref to="foundations/groups" hash="lem-gcd">order</Ref> of \(n\) in \(\Z/m\). For instance \(\Hom(\Z/6,\Z/4)\cong\Z/2\): \(1\) can go to \(0\) or to \(2\).
	</li>
	<li>
		\(\Hom(A\oplus A', G)\cong\Hom(A,G)\oplus\Hom(A',G)\): a map out of a direct sum is a pair of maps, the coproduct property from
		<Ref to="big-picture/categories" hash="universal-properties" />.
	</li>
</ul>

<p>
	In its first argument \(\Hom(-,G)\) is contravariant (<Ref to="big-picture/categories" hash="contravariance" />): it turns the arrows
	round. A homomorphism \(f\colon A\to B\) gives \(f^*\colon\Hom(B,G)\to\Hom(A,G)\), \(\varphi\mapsto\varphi\circ f\). Applied to chains, it
	produces cochains: \(C^n(X;G) = \Hom(C_n(X),G)\), and the coboundary is \(\delta = \partial^*\).
</p>

<h3 id="tensor">Tensor product</h3>

<p>
	The other combination is less familiar by name, but you have used it for a long time. A chain mod 2 is a sum of simplices, each “times”
	an element of \(\Z/2\). Write \(\sigma\otimes 1\) for the simplex \(\sigma\) taken once. Adding the chains \(\sigma\) and \(\tau\) gives
	\((\sigma+\tau)\otimes 1 = \sigma\otimes 1 + \tau\otimes 1\), and taking \(\sigma\) twice gives nothing, because
	\(\sigma\otimes 1 + \sigma\otimes 1 = \sigma\otimes(1+1) = \sigma\otimes 0 = 0\). Both computations use the distributive law and nothing
	else. In general we want a group made of such “formal products” \(a\otimes g\), of an element of \(A\) with an element of \(G\), in
	which the distributive laws hold and nothing else is assumed.
</p>

<Definition id="def-tensor" title="Tensor product">
	<p>
		The <dfn>tensor product</dfn> \(A\otimes G\) is the abelian group generated by symbols \(a\otimes g\) (\(a\in A\), \(g\in G\))
		subject to the relations
		\[ (a + a')\otimes g = a\otimes g + a'\otimes g, \qquad a\otimes(g+g') = a\otimes g + a\otimes g'. \]
	</p>
</Definition>

<p>
	These are two old ideas put together: take all formal sums of symbols, then declare some of them to be the same. So a general element of
	\(A\otimes G\) is a <em>sum</em> of symbols, \(a_1\otimes g_1 + a_2\otimes g_2 + \cdots\), and need not be a single one.
</p>

<p>
	From the relations: \(0\otimes g = 0\) (apply the first with \(a = a' = 0\)), and \((na)\otimes g = n(a\otimes g) = a\otimes(ng)\) for
	every integer \(n\), so integers can be moved freely across the \(\otimes\) sign. The key property is universal (<Ref
		to="big-picture/categories"
		hash="universal-properties"
	/> again). To give a homomorphism \(A\otimes G\to H\), say where each symbol \(a\otimes g\) goes and check that the relations are
	respected. In other words, it is the same thing as a function \(A\times G\to H\) that is additive in each variable separately; such a
	function is called <em>bilinear</em>. Now the examples, and some of them are surprising.
</p>

<ul>
	<li>\(\Z\otimes G\cong G\), via \(n\otimes g\mapsto ng\). Tensoring with \(\Z\) changes nothing.</li>
	<li>
		\(\Z/m\otimes\Z/n\cong\Z/\gcd(m,n)\). Every \(a\otimes b\) equals \(ab\,(1\otimes 1)\), so the group is generated by \(1\otimes
		1\). Now \(m(1\otimes 1) = m\otimes 1 = 0\otimes 1 = 0\), and in the same way \(n(1\otimes 1) = 0\). Since <Ref to="foundations/groups" hash="lem-gcd">\(\gcd(m,n) = xm + yn\)</Ref> for some integers \(x\) and \(y\), \(\gcd(m,n)\) times \(1\otimes 1\) is \(0\) too, so the group has at most \(\gcd(m,n)\) elements. It has no fewer: the bilinear map \((a,b)\mapsto ab \bmod \gcd(m,n)\) gives a homomorphism <em>onto</em>
		\(\Z/\gcd(m,n)\), so our group has at least \(\gcd(m,n)\) elements.
	</li>
	<li>
		\(\Z/2\otimes\Z/3 = 0\). Watch it happen: \(1\otimes 1 = 3(1\otimes 1) - 2(1\otimes 1) = {(1\otimes 3)} - {(2\otimes 1)} = {(1\otimes 0)}
		- {(0\otimes 1)} = 0\). Two groups that are not zero, and their tensor product is.
	</li>
	<li>
		\(\Q\otimes\Z/n = 0\): \(q\otimes x = \tfrac qn n\otimes x = \tfrac qn\otimes nx = \tfrac qn\otimes 0 = 0\). Fractions let you divide
		by \(n\), and \(n\) kills everything in \(\Z/n\).
	</li>
</ul>

<Intuition title="Tensoring changes the coefficients">
	<p>
		Two rules of thumb cover most of what you will meet. <strong>\(A\otimes\Z/n\cong A/nA\)</strong>: tensoring with \(\Z/n\) “reduces
		everything mod \(n\)”, so \(\Z\otimes\Z/2 = \Z/2\) and \(\Z/3\otimes\Z/2 = 0\). <strong>\(A\otimes\Q\cong\Q^{\rank A}\)</strong>
		for finitely generated \(A\): tensoring with \(\Q\) “allows fractions and forgets torsion”.
	</p>
	<p>
		And chains with coefficients are a tensor product, as we wanted: \(C_n(X;G) = C_n(X)\otimes G\). The group \(C_n(X)\) is a direct sum of
		copies of \(\Z\), one per simplex, and each copy becomes a copy of \(G\).
	</p>
</Intuition>

<h3 id="exactness">Exactness, and how it fails</h3>

<p>
	Now for the trouble. Take a short exact sequence of abelian groups \(0\to A\xrightarrow{f}
	B\xrightarrow{g}C\to 0\), and apply one of our two operations to every group and every map in it. (We know what \(\Hom\) does to a map. Tensoring is even simpler: \(f\colon A\to B\) becomes \(A\otimes G\to B\otimes G\), \(a\otimes x\mapsto f(a)\otimes x\). For instance “times \(2\)” on \(\Z\) becomes “times \(2\)” on \(\Z\otimes G\cong G\).) Is the result still exact? Only partly,
	and the rest of the chapter grows out of what goes wrong.
</p>

<Proposition id="prop-exactness" title="Hom is left exact; tensor is right exact">
	<p>For a short exact sequence \(0\to A\to B\to C\to 0\) and any abelian group \(G\), the sequences</p>
	\[ 0\to\Hom(C,G)\to\Hom(B,G)\to\Hom(A,G) \qquad\text{and}\qquad A\otimes G\to B\otimes G\to C\otimes G\to 0 \]
	<p>are exact. But the last map of the first need not be onto, and the first map of the second need not be one-to-one.</p>
</Proposition>
<Proof>
	<p>
		<em>Hom.</em> If \(\varphi\colon C\to G\) becomes zero after composing with \(g\colon B\to C\), then \(\varphi = 0\), because \(g\)
		is onto. Now let \(\psi\colon B\to G\) be a homomorphism that is zero on the image of \(A\). By the <Ref
			to="foundations/abelian-groups"
			hash="prop-out-of-quotient">rule for homomorphisms out of a quotient</Ref
		>, it is the same thing as a homomorphism from \(B/f(A)\cong C\) to \(G\), so it comes from \(\Hom(C,G)\).
	</p>
	<p>
		<em>Tensor.</em> The composite \(A\otimes G\to C\otimes G\) is zero because \(g\circ f\) is, so there is a map from the quotient
		\((B\otimes G)/\im(A\otimes G)\) to \(C\otimes G\), and we must show it is an isomorphism. Its inverse sends \(c\otimes x\) to the
		class of \(b\otimes x\) for any \(b\) with \(g(b) = c\): another choice of \(b\) differs by some \(f(a)\), which changes
		\(b\otimes x\) by an element of the image of \(A\otimes G\) <Cite k="hatcher2002" loc="Lemma 3A.1" />.
	</p>
</Proof>

<p>
	The names say which end of the new sequence is safe: after \(\Hom\) the left end is still exact, after \(\otimes\) the right end. One
	example shows what happens at the other end, for both. Start from the short exact sequence
</p>
\[ 0\to\Z\xrightarrow{\;\times 2\;}\Z\to\Z/2\to 0 . \]
<Question>
	<p>
		Before reading on, try it yourself: apply \(\Hom(-,\Z)\) and \(-\otimes\Z/2\) to this sequence. You need only \(\Hom(\Z,G)\cong G\),
		\(\Z\otimes G\cong G\), and the fact that a homomorphism \(\Z/2\to\Z\) must send the element of order 2 to an element of order
		dividing 2. Which map stops being onto? Which stops being one-to-one?
	</p>
</Question>
<p>
	<strong>Apply \(\Hom(-,\Z)\).</strong> Since \(\Hom(\Z,\Z)\cong\Z\) and \(\Hom(\Z/2,\Z) = 0\), we get
	\(0\to 0\to\Z\xrightarrow{\times 2}\Z\). The last map is multiplication by 2, which is not onto: its cokernel is \(\Z/2\). In words: a
	homomorphism defined only on the subgroup \(2\Z\), say the one sending \(2\) to \(1\), cannot be extended to all of \(\Z\), because \(1\)
	has no half in \(\Z\). The cokernel \(\Z/2\) keeps account of the homomorphisms that do not extend.
</p>
<p>
	<strong>Apply \(-\otimes\Z/2\).</strong> Since \(\Z\otimes\Z/2\cong\Z/2\), we get \(\Z/2\xrightarrow{\times 2}\Z/2\to\Z/2\to 0\). But
	multiplication by 2 is the <em>zero</em> map on \(\Z/2\), so the first map is not one-to-one: its kernel is \(\Z/2\). In words: the
	element \(1\) of the first \(\Z\) was perfectly nonzero, but after reducing mod 2 it maps to \(2\otimes 1 = 1\otimes 2 = 0\). Reducing
	mod 2 forgot that 2 was not zero.
</p>

<p>
	In both cases the failure is itself an abelian group, here \(\Z/2\). The next section gives these failures their names, \(\Ext\) and
	\(\Tor\), and a way to compute them.
</p>

<h2 id="tor-and-ext">Resolutions, Tor and Ext</h2>

<h3 id="resolutions">Free resolutions</h3>

<p>
	Free abelian groups are the easy case. If \(F\) is free, then \(\Hom(F,-)\) and \(-\otimes F\) preserve all exactness, because \(F\) is
	a sum of copies of \(\Z\), and for \(\Z\) itself both operations change nothing. (With the blank in the second place \(\Hom\) does not reverse arrows: \(g\colon B\to C\) sends \(\varphi\colon F\to B\) to \(g\circ\varphi\).) This suggests a plan. Describe any group by free groups,
	its generators and its relations, and do the measuring there. The failure of exactness then shows up as the homology of a small
	complex built from those free groups, and homology is something we know how to compute.
</p>

<Definition id="def-resolution" title="Free resolution">
	<p>
		A <dfn>free resolution</dfn> of an abelian group \(A\) is an exact sequence \(\cdots\to F_2\to F_1\to F_0\to A\to 0\) in which every
		\(F_i\) is a free abelian group.
	</p>
</Definition>

<p>
	For abelian groups the story is short. Choose generators of \(A\): that gives a free group \(F_0\) mapping onto \(A\). The kernel
	\(F_1\) of that map, the <em>relations</em> among the generators, is a subgroup of a free abelian group, and every such subgroup is
	itself free. (In <Ref to="foundations/abelian-groups" /> we quoted this fact for \(\Z^r\); it is true for all free abelian groups.) So
	every abelian group has a resolution of length one,
	\[ 0\to F_1\xrightarrow{\;M\;}F_0\to A\to 0 , \]
	and for finitely generated groups \(M\) is the relation matrix, whose <Term t="smith-normal-form">Smith normal form</Term> you met in
	<Ref to="foundations/linear-algebra" />.
	The basic example:
</p>
\[ 0\to\Z\xrightarrow{\;\times n\;}\Z\to\Z/n\to 0 . \]
<p>One generator, one relation. For \(n = 2\) this is the very sequence we broke twice in the last section.</p>

<Definition id="def-tor-ext" head={torExtHead}>
	<p>
		Let \(0\to F_1\xrightarrow{M}F_0\to A\to 0\) be a free resolution of \(A\). Delete \(A\), apply \(-\otimes G\) or \(\Hom(-,G)\) to
		what is left, and measure the failure of exactness:
		\[ \Tor(A,G) = \ker\big(F_1\otimes G\xrightarrow{M\otimes G}F_0\otimes G\big), \qquad \Ext(A,G) = \coker\big(\Hom(F_0,G)\xrightarrow{M^*}\Hom(F_1,G)\big). \]
	</p>
</Definition>

{#snippet torExtHead()}\(\Tor\) and \(\Ext\){/snippet}

<p>
	So you have already computed one of each. The two leftovers of the last section, a cokernel \(\Z/2\) and a kernel \(\Z/2\), were
	\(\Ext(\Z/2,\Z)\) and \(\Tor(\Z/2,\Z/2)\).
</p>

<p>
	Does the answer depend on which resolution you choose? It does not. Any two free resolutions of \(A\) are <Term
		t="chain-homotopy-equivalence">chain homotopy equivalent</Term
	>: there are chain maps both ways, and going there and back is chain homotopic to doing nothing. So they give isomorphic \(\Tor\) and
	\(\Ext\). We shall take this on trust; Hatcher proves it in a page or two <Cite k="hatcher2002" loc="Lemmas 3.1 and 3A.2" />.
</p>

<p>
	Nor is there a trick in the definitions. Apply the functor to a resolution, and take the homology of the complex you get: that is how
	all derived functors are defined. This little complex has homology at its other end too, but nothing new: by the last proposition, the
	cokernel of \(M\otimes G\) is \(A\otimes G\), and the kernel of \(M^*\) is \(\Hom(A,G)\). If you have been watching for the four ideas
	of the Prelude, all of them are in this one section. The tensor product is made of formal sums and a quotient, \(\Hom\) turns the arrows
	round, and \(\Tor\) and \(\Ext\) are a kernel and a cokernel.
</p>
<p>
	Mind the order of the two groups: it is always the <em>first</em> one, \(A\), that gets resolved. For \(\Tor\) this will turn out not to
	matter. For \(\Ext\) it matters a great deal.
</p>

<p>Now compute, using the resolution \(0\to\Z\xrightarrow{\times n}\Z\to\Z/n\to 0\).</p>

<ul>
	<li>
		<strong>\(\Tor(\Z/n, G)\)</strong> is the kernel of \(G\xrightarrow{\times n}G\): the elements of \(G\) killed by \(n\). So
		\(\Tor(\Z/n,\Z) = 0\), and \(\Tor(\Z/m,\Z/n)\cong\Z/\gcd(m,n)\) (the elements \(x\in\Z/n\) with \(mx\equiv 0\)). For example,
		\(\Tor(\Z/4,\Z/6)\cong\Z/2\).
	</li>
	<li>
		<strong>\(\Ext(\Z/n, G)\)</strong> is the cokernel of \(G\xrightarrow{\times n}G\), that is \(G/nG\). So \(\Ext(\Z/n,\Z)\cong\Z/n\),
		\(\Ext(\Z/n,\Z/m)\cong\Z/\gcd(m,n)\), and \(\Ext(\Z/n,\Q) = 0\) (every rational number is divisible by \(n\)).
	</li>
	<li>
		<strong>Free groups contribute nothing:</strong> \(\Tor(\Z,G) = \Ext(\Z,G) = 0\), since \(\Z\) is its own resolution \(0\to
		0\to\Z\to\Z\to 0\). So \(\Ext(\Z,\Z/n) = 0\) although \(\Ext(\Z/n,\Z)\cong\Z/n\): \(\Ext\) is not symmetric.
	</li>
	<li>
		<strong>Sums split:</strong> \(\Tor(A\oplus A',G)\cong\Tor(A,G)\oplus\Tor(A',G)\), and the same for \(\Ext\). With the
		classification \(A\cong\Z^r\oplus\Z/d_1\oplus\cdots\oplus\Z/d_k\) of <Ref to="foundations/abelian-groups" />, these rules compute
		\(\Tor(A,G)\) and \(\Ext(A,G)\) for every finitely generated \(A\).
	</li>
</ul>

<p>
	Look back at the first two items. For \(A = \Z/d\) everything comes from a single map, <em>multiplication by \(d\) on \(G\)</em>. Its
	kernel is \(\Tor(\Z/d,G)\), and it is also \(\Hom(\Z/d,G)\), since the elements killed by \(d\) are the places where the generator
	of \(\Z/d\) may go. Its cokernel \(G/dG\) is \(\Ext(\Z/d,G)\), and it is also \(\Z/d\otimes G\). When \(G\) is finite, a map from \(G\) to itself misses exactly as much as it kills: by the first isomorphism theorem its image has \(|G|/|\ker|\) elements, so the cokernel has \(|G|/|\im| = |\ker|\). So all four groups have the same number of elements; that is why \(\gcd(m,n)\) kept
	appearing. When \(G = \Z\), nothing is killed and still something is missed.
</p>

<Figure num="5.2.3" title="One map, four groups" hint="Change d and n · tap an element of the upper row · then try G = ℤ">
	<OneMap />
	{#snippet caption()}
		Multiplication by \(d\), from \(G\) to \(G\). The elements that go to \(0\) are rose: they are the kernel. The lower copy of \(G\) is
		coloured by the classes modulo \(dG\), which are collected at the bottom; the solid teal elements, class \([0]\), are the ones that are
		reached. With \(d = 4\) and \(G = \Z/6\) two elements are killed and two classes remain. Choose \(d\) and \(n\) without a common factor
		and all four groups vanish; choose \(G = \Z\) and only \(\Z/d\otimes\Z\) and \(\Ext(\Z/d,\Z)\) are left.
	{/snippet}
</Figure>

<p>For groups with several pieces, the calculator applies the same rules to each pair of pieces and adds up the results.</p>

<Figure num="5.2.4" title="A calculator for ⊗, Tor, Hom and Ext" hint="Build A and G from ℤ and ℤ/n pieces · or try a preset">
	<TorExtCalculator />
	{#snippet caption()}
		Each operation splits over the cyclic pieces of \(A\) and \(G\), and the cards show every piece. Below, the free resolution of \(A\):
		after tensoring with \(G\) the first map may stop being injective, and its kernel is \(\Tor(A,G)\); after applying \(\Hom(-,G)\) the
		last map may stop being surjective, and its cokernel is \(\Ext(A,G)\). Notice that \(\Tor\) and \(\Ext\) vanish unless \(A\) has
		torsion: a free group is its own resolution.
	{/snippet}
</Figure>

<h3 id="repairing-exactness">Exactness, repaired</h3>

<p>
	We introduced \(\Tor\) and \(\Ext\) to measure what goes wrong when a functor is applied to a short exact sequence. They also put it
	right. Write them in the empty places, and the two broken sequences become exact again. The proof is the snake lemma, used twice.
</p>

<Proposition id="prop-six-term" title="Tor and Ext fill the gaps">
	<p>For a short exact sequence \(0\to A\to B\to C\to 0\) and any abelian group \(G\), there are exact sequences</p>
	\[ 0\to\Tor(A,G)\to\Tor(B,G)\to\Tor(C,G)\to A\otimes G\to B\otimes G\to C\otimes G\to 0, \]
	\[ 0\to\Hom(C,G)\to\Hom(B,G)\to\Hom(A,G)\to\Ext(C,G)\to\Ext(B,G)\to\Ext(A,G)\to 0. \]
</Proposition>

<p>
	Try the first one on the sequence that broke, \(0\to\Z\xrightarrow{\times 2}\Z\to\Z/2\to 0\) with \(G = \Z/2\). The groups \(\Tor(\Z,\Z/2)\) are \(0\), since
	\(\Z\) is free, and what is left is
</p>
\[ 0\to\Tor(\Z/2,\Z/2)\xrightarrow{\;\cong\;}\Z/2\xrightarrow{\;0\;}\Z/2\xrightarrow{\;\cong\;}\Z/2\to 0. \]
<p>
	“Times \(2\)” had become the zero map, with a kernel that nothing accounted for. The new group on the left is that kernel, and the sequence is exact
	again. This is what the proposition promises for every short exact sequence. The proof can wait for a second reading.
</p>

<Proof>
	<p>
		<em>Resolving all three at once.</em> Take free resolutions \(0\to P_1\to P_0\to A\to 0\) and \(0\to Q_1\to Q_0\to C\to 0\). For
		each basis element of \(Q_0\), lift its image in \(C\) to \(B\). Together with \(P_0\to A\to B\) this gives a map \(P_0\oplus Q_0\to B\), which
		is onto, and by the snake lemma its kernel \(K\) sits in a short exact sequence \(0\to P_1\to K\to Q_1\to 0\). A sequence that ends in
		a free group <Ref to="foundations/abelian-groups" hash="short-exact">splits</Ref>, so \(K\cong P_1\oplus Q_1\). This gives \(B\) the
		free resolution \(0\to P_1\oplus Q_1\to P_0\oplus Q_0\to B\to 0\).
	</p>
	<p>
		<em>Applying the functor.</em> A direct sum stays a direct sum after tensoring with \(G\). So we get a commutative diagram with two
		exact rows, \(0\to P_j\otimes G\to(P_j\oplus Q_j)\otimes G\to Q_j\otimes G\to 0\) for \(j = 1\) above and \(j = 0\) below. The
		vertical maps are the three resolutions tensored with \(G\): their kernels are the three \(\Tor\) groups, and their cokernels are \(A\otimes
		G\), \(B\otimes G\), \(C\otimes G\). The snake lemma gives the first sequence. Applying \(\Hom(-,G)\) instead reverses the
		arrows, the kernels are the three \(\Hom\) groups and the cokernels the three \(\Ext\) groups, and the snake lemma gives the second.
	</p>
</Proof>

<p>
	You have already watched a case of this. In Figure 5.2.2 the rows are \(0\to\Z\xrightarrow{\times m}\Z\to\Z/m\to 0\) and each
	vertical map is the resolution of \(G = \Z/n\) tensored with the group above it. The kernel of \(c\) is therefore the \(\Tor\) you get by
	resolving \(\Z/n\), and the snake carries it, one-to-one, onto the kernel of multiplication by \(m\) on \(\Z/n\), the \(\Tor\) you get by
	resolving \(\Z/m\). The same picture with any \(A\) in place of \(\Z/m\) and any \(G\) in place of \(\Z/n\) proves that
	\(\Tor(A,G)\cong\Tor(G,A)\): it does not matter which of the two groups you resolve.
</p>

<h3 id="names">Where the names come from</h3>

<p>
	<strong>Tor</strong> is short for torsion. One way to see it: \(\Tor(A,\Q/\Z)\) is isomorphic to the <Term t="torsion-subgroup">torsion subgroup</Term> of \(A\). (\(\Q/\Z\) is the group of fractions with whole numbers ignored, like the circle \(\R/\Z\) of <Ref to="foundations/abelian-groups" />: in it \(\tfrac23 + \tfrac23 = \tfrac13\), and \(\tfrac13\) taken three times is \(0\).) For instance \(\Tor(\Z/n,\Q/\Z)\) consists of the elements of \(\Q/\Z\) killed by \(n\), which form a copy of \(\Z/n\). Tor detects the
	torsion in \(A\), as seen through \(G\).
</p>
<p>
	<strong>Ext</strong> is short for extension. An <dfn>extension</dfn> of \(C\) by \(A\) is a short exact sequence \(0\to A\to B\to C\to
	0\): a bigger group \(B\) built from a subgroup \(A\) and a quotient \(C\). We count two extensions as the same when there is an
	isomorphism between their middle groups that leaves \(A\) and \(C\) alone. With this agreement, the extensions of \(C\) by \(A\)
	correspond one to one to the elements of \(\Ext(C,A)\), and the split extension \(B = A\oplus C\) corresponds to \(0\) <Cite
		k="weibel1994"
		loc="§3.4"
	/>.
</p>
<p>
	Take \(A = C = \Z/2\), an example from <Ref to="foundations/abelian-groups" hash="short-exact" />. There are two ways to build a group of
	order 4 from two copies of \(\Z/2\): \(\Z/2\oplus\Z/2\), which splits, and \(\Z/4\), which does not (its subgroup
	\(\{0,2\}\cong\Z/2\) has quotient \(\Z/2\)). And \(\Ext(\Z/2,\Z/2)\cong\Z/2\) has two elements. The count is of extensions, not of
	groups. \(\Ext(\Z/3,\Z/3)\) has three elements, but only two middle groups occur, \(\Z/3\oplus\Z/3\) and \(\Z/9\): the two extensions
	that do not split both use \(\Z/9\), glued to the quotient by different maps.
</p>
<p>
	The Whitehead problem, which you met in the same section of Part I, now fits on one line: if \(\Ext(C,\Z) = 0\), must \(C\) be free?
	For a finitely generated \(C\) you can answer it yourself, with the rules above. In general, as you may remember, the usual axioms of
	mathematics cannot decide.
</p>

<Remark id="derived-functors" title="Derived functors, in one paragraph">
	<p>
		For abelian groups, resolutions have length one, so only one \(\Tor\) and one \(\Ext\) appear. (For vector spaces over a field there is
		none at all, since every vector space is free.) Over other rings, such as polynomial rings, group rings and the rings of algebraic
		geometry, resolutions can be longer, and one gets a whole sequence \(\Tor_1,\Tor_2,\dots\) and
		\(\Ext^1,\Ext^2,\dots\) by taking homology in each degree. These are the <dfn>derived functors</dfn> of \(\otimes\) and \(\Hom\).
		Henri Cartan and Eilenberg made them the subject of a book, <em>Homological Algebra</em>, which gave the field its name <Cite
			k="cartan-eilenberg1956"
		/>. Group cohomology is \(\Ext\) over a group ring, and in 1957 Grothendieck defined sheaf cohomology (<Ref to="cohomology/sheaves" />)
		as the derived functors of “take global sections” <Cite k="grothendieck1957" />. (Sheaves are resolved the other way round, by embedding
		them into “injective” ones.) It was with derived functors that homological algebra left topology and spread through the rest of
		mathematics.
	</p>
</Remark>

<h2 id="universal-coefficients">The universal coefficient theorems</h2>

<p>
	Now the payoff. If you know the integral homology \(H_n(X) = H_n(X;\Z)\) of a space, do you know its homology and cohomology with
	every other coefficient group? Yes, and \(\Tor\) and \(\Ext\) are the correction terms.
</p>

<Theorem id="thm-uct" label="Theorem (universal coefficient theorems)">
	<p>
		For any space \(X\) (indeed for the homology of any chain complex of free abelian groups) and any abelian group \(G\), there are
		short exact sequences
	</p>
	\[ 0\to H_n(X)\otimes G\to H_n(X;G)\to\Tor(H_{n-1}(X),G)\to 0, \]
	\[ 0\to\Ext(H_{n-1}(X),G)\to H^n(X;G)\to\Hom(H_n(X),G)\to 0, \]
	<p>and both split, so that</p>
	\[ H_n(X;G)\cong H_n(X)\otimes G\;\oplus\;\Tor(H_{n-1}(X),G), \qquad H^n(X;G)\cong\Hom(H_n(X),G)\;\oplus\;\Ext(H_{n-1}(X),G). \]
</Theorem>

<p>
	The second formula is the one stated in <Ref to="cohomology/cohomology-groups" />; now you can see where its \(\Ext\) comes from. In
	both formulas the correction term is built from the degree <em>below</em>. The proof is homological algebra feeding on itself: a
	well-chosen short exact sequence of chain complexes, and the long exact sequence it produces. We give the idea; Hatcher writes out the
	details of each version in a few pages <Cite k="hatcher2002" loc="Thm 3.2, Thm 3A.3" />.
</p>
<Proof label="Idea of the proof">
	<p>
		Write \(Z_n\) for the cycles and \(B_n\) for the boundaries of the free complex \(C = C(X)\). The boundary map takes \(C_n\) onto
		\(B_{n-1}\) and sends just the cycles to zero, so \(0\to Z_n\to C_n\xrightarrow{\partial}B_{n-1}\to 0\) is exact. Its last group
		\(B_{n-1}\) is a subgroup of a free group, hence free, so the sequence <Ref
			to="foundations/abelian-groups"
			hash="short-exact">splits</Ref
		>, and it stays exact after tensoring with \(G\). For all \(n\) together it is a short exact sequence of complexes, in which the
		\(Z_n\) and the \(B_{n-1}\) have zero boundary maps, so that they are their own homology. The long exact sequence therefore reads
	</p>
	\[ \cdots\to B_n\otimes G\to Z_n\otimes G\to H_n(X;G)\to B_{n-1}\otimes G\to Z_{n-1}\otimes G\to\cdots \]
	<p>
		and the connecting map \(B_n\otimes G\to Z_n\otimes G\) is simply the inclusion \(B_n\to Z_n\), tensored with \(G\).
	</p>
	<p>
		Look at \(H_n(X;G)\) in the middle. What comes into it from the left is the cokernel of the first map, and what goes out of it to the
		right is the kernel of the last. But \(0\to B_n\to Z_n\to H_n(X)\to 0\) is a free resolution of \(H_n(X)\)! So the cokernel is
		\(H_n(X)\otimes G\), and the kernel, one degree lower, is \(\Tor(H_{n-1}(X),G)\). That is the first sequence of the theorem. With
		\(\Hom(-,G)\) in place of \(-\otimes G\) one gets the second. The splittings come from choosing, in each degree, a complement of
		\(Z_n\) in \(C_n\), and that is a choice, with nothing natural about it.
	</p>
</Proof>
<p>
	The cohomology version is what Eilenberg and Mac Lane found after the sleepless night of 1941 described in <Ref
		to="big-picture/categories"
		hash="naturality"
	/>. They published it in 1942, and invented functors along the way.
</p>

<Example head={rp2Head}>
	<p>Recall \(H_0 = \Z\), \(H_1 = \Z/2\), \(H_2 = 0\) (<Ref to="homology/computing" />).</p>
	<ul>
		<li>
			<strong>Homology mod 2.</strong> \(H_0(\RP^2;\Z/2) = \Z\otimes\Z/2 = \Z/2\); \(H_1 = \Z/2\otimes\Z/2 = \Z/2\); and \(H_2 = 0\otimes
			\Z/2\oplus\Tor(\Z/2,\Z/2) = \Z/2\). That last group is the extra \(H_2\) that this chapter began with: mod 2, the
			sum of all triangles is a cycle, because its boundary \(2c\) is zero. The theorem says that it comes from the torsion one degree down.
		</li>
		<li>
			<strong>Cohomology with \(\Z\).</strong> \(H^1 = \Hom(\Z/2,\Z)\oplus\Ext(\Z,\Z) = 0\), and \(H^2 = \Hom(0,\Z)\oplus\Ext(\Z/2,\Z) =
			\Z/2\). The torsion has moved up one degree, as in <Ref to="cohomology/cohomology-groups" />, and as it did in miniature at the end of
			<Ref to="foundations/linear-algebra" />, when we transposed the matrix “multiply by 2”.
		</li>
		<li>
			<strong>Mod 3.</strong> \(\Z/2\otimes\Z/3 = 0\) and \(\Tor(\Z/2,\Z/3) = 0\): with \(\Z/3\) coefficients, \(\RP^2\) looks
			like a point. Coefficients that share no factor with the torsion (one says they are <em>prime to</em> it) cannot see it.
		</li>
	</ul>
</Example>

{#snippet rp2Head()}The projective plane \(\RP^2\){/snippet}

<Example title="The Klein bottle, and an old cliffhanger">
	<p>
		With \(H_0 = \Z\), \(H_1 = \Z\oplus\Z/2\), \(H_2 = 0\), the theorem gives \(\Z/2\), \((\Z/2)^2\), \(\Z/2\) mod 2, the same as for the
		torus. That was the cliffhanger of <Ref to="homology/homology-groups" hash="cliffhanger" />. Mod 2 the torsion \(\Z/2\) is seen
		twice, once as an extra \(\Z/2\) in \(H_1\) and once as an extra \(H_2\), and the result happens to match the torus. With integer coefficients
		the difference is plain: \(\Z\oplus\Z/2\) versus \(\Z^2\).
	</p>
</Example>

<Figure num="5.2.5" title="Universal coefficients" hint="Choose a space and a coefficient group">
	<UCTExplorer />
	{#snippet caption()}
		Pick a space and coefficients. The table computes \(H_n(X;G)\) and \(H^n(X;G)\) from integral homology by the universal coefficient
		theorems; the rose part of each entry is the \(\Tor\) or \(\Ext\) term coming from torsion one degree down. The figure then computes
		every entry a second time, directly from the cell chain complex shown at the top, and the two always agree. Compare \(\RP^2\) with
		\(\Z/2\), \(\Z/3\) and \(\Q\).
	{/snippet}
</Figure>

<Warning title="Split, but not naturally">
	<p>
		The exact sequences in the theorem are natural: a map of spaces gives a map between them. The splittings are not. Collapse the
		“equator” \(\RP^1\) of \(\RP^2\) to a point. The result is a sphere, and the quotient map \(q\colon\RP^2\to S^2\) induces zero on
		integral homology in degrees 1 and 2 (the groups are \(\Z/2\to 0\) and \(0\to\Z\)). A natural splitting of \(H_2(-;\Z/2)\) into
		a \(\otimes\) part and a \(\Tor\) part would force \(q_*\) to be zero on \(H_2(-;\Z/2)\) too. But mod 2, \(q\) carries the sum of
		all the triangles of \(\RP^2\) onto the sphere, and \(q_*\colon\Z/2\to\Z/2\) is an isomorphism <Cite
			k="hatcher2002"
			loc="Example 2.51, §3.A"
		/>. Here is “isomorphic, but not naturally isomorphic” (<Ref to="big-picture/categories" hash="naturality" />) at work in an honest
		computation. In practice the theorem tells you what the groups <em>are</em>. To compute an induced map, use the exact sequence, not
		the splitting.
	</p>
</Warning>

<p>
	Two consequences are used all the time. With coefficients in \(\Q\) (or \(\R\)) all torsion disappears: when the homology is finitely
	generated, \(H_n(X;\Q)\cong\Q^{b_n}\), and cohomology has the same dimensions as homology.
</p>

<p>
	With coefficients in \(\Z/p\) for a prime \(p\), torsion whose order is not divisible by \(p\) disappears, while each summand \(\Z/p^k\) of \(H_n\) is
	seen twice, as a \(\Z/p\) in degree \(n\) and another in degree \(n+1\). That is why the mod-2 Betti numbers of \(\RP^2\) are
	\(1, 1, 1\) although its rational Betti numbers are \(1, 0, 0\).
</p>

<h2 id="kunneth">The Künneth theorem: homology of products</h2>

<p>
	The torus is a product of two circles, \(T^2 = S^1\times S^1\). Its homology \(\Z,\Z^2,\Z\) looks as if it ought to be “the product” of
	the circle’s \(\Z,\Z\) with itself. The Künneth theorem says in what sense it is. You saw a first version of it, the <Term
		t="kunneth-formula">Künneth formula</Term
	>, in <Ref to="cohomology/cup-product" />.
</p>

<p>
	Start with cells. If \(X\) and \(Y\) are finite cell complexes, then \(X\times Y\) is one too: its cells are products \(e^i\times e^j\) of an
	\(i\)-cell of \(X\) and a \(j\)-cell of \(Y\), of dimension \(i+j\). The circle has a 0-cell and a 1-cell, so the torus gets cells of
	dimension \(0+0\), \(0+1\), \(1+0\) and \(1+1\): one vertex, two edges, one face, the familiar square with opposite sides glued. The cellular chain complex of the product is the <em>tensor product</em> of the two chain complexes: in degree \(n\) it has one piece \(C_i(X)\otimes C_j(Y)\) for every pair with \(i + j = n\), and its boundary is given by a Leibniz rule,
	\[ \partial(a\otimes b) = \partial a\otimes b + (-1)^{i}\,a\otimes\partial b \qquad \text{(for $a$ an $i$-cell).} \]
	Why the sign? Try it on a square. Let \(I\) be the segment from \(a\) to \(b\), so \(\partial I = b - a\). Then \[ \partial(I\otimes I) = b\otimes I - a\otimes I - I\otimes b + I\otimes a. \] Read it as a walk: up the right side (the first term), back along the top (the third), down the left side (the second), forwards along the bottom (the last). That is once round the square. With a plus sign in the rule the arrows would not follow one another. So computing \(H_n(X\times Y)\) is a purely algebraic question about the homology of a tensor product of complexes, and the answer is:
</p>

<Theorem id="thm-kunneth" label="Theorem (Künneth)">
	<p>For cell complexes \(X\) and \(Y\) (and integer coefficients) there are short exact sequences</p>
	\[ 0\to\bigoplus_{i+j=n}{H_i(X)\otimes H_j(Y)}\xrightarrow{\;\times\;}H_n({X\times Y})\to\bigoplus_{i+j=n-1}\Tor\big(H_i(X),H_j(Y)\big)\to 0. \]
	<p>They are natural in \(X\) and \(Y\), and they split, though not naturally. So</p>
	\[ H_n({X\times Y})\;\cong\;\bigoplus_{i+j=n}{H_i(X)\otimes H_j(Y)}\;\;\oplus\bigoplus_{i+j=n-1}\Tor\big(H_i(X),H_j(Y)\big). \]
</Theorem>

<p>
	(The big \(\bigoplus\) with a condition under it works like \(\sum\): one summand for every pair \((i,j)\) with \(i + j = n\).) The first map is the <em>cross product</em> of homology, the twin of the one you met in cohomology: it sends \([a]\otimes[b]\) to the
	class of \(a\otimes b\), which the Leibniz rule makes a cycle when \(a\) and \(b\) are. Hatcher proves the theorem, for any principal ideal domain of coefficients, in his §3.B <Cite k="hatcher2002" loc="Thm 3B.6" />.
</p>

<p>
	For the torus: \(H_0 = \Z\otimes\Z = \Z\); \(H_1 = (H_0\otimes H_1)\oplus(H_1\otimes H_0) = \Z^2\); \(H_2 = H_1\otimes H_1 = \Z\). No
	torsion, no \(\Tor\) terms. There is a pleasant way to remember the torsion-free cases: multiply the <em>Poincaré polynomials</em>
	\(\sum_n b_n t^n\). The circle has \(1 + t\), so the torus has \((1+t)^2 = 1 + 2t + t^2\), and the \(k\)-dimensional torus has
	\((1+t)^k\), whose coefficients are the Betti numbers. They are a row of <Ref to="topology/simplicial-complexes" hash="faces">Pascal’s triangle</Ref>, \(1, 3, 3, 1\) for \(k = 3\). Put \(t = 1\) and you get the total, \(2^k\): each new circle doubles it, as we
	noticed in <Ref to="homology/homology-groups" />. With coefficients in a field, the \(\Tor\) term disappears and the multiplication rule
	holds for all spaces with finite Betti numbers. This is the case you met in <Ref to="cohomology/cup-product" hash="kunneth" />.
</p>

<p>
	The \(\Tor\) term is a genuine correction, and it is the same phenomenon as in the universal coefficient theorem: torsion in two factors
	combines to produce
	something one degree higher. For \(\RP^2\times\RP^2\), the classes of order 2 in the two copies of \(H_1\) give \(\Tor(\Z/2,\Z/2) =
	\Z/2\) in \(H_3\). You can hold this class in your hand. Each \(\RP^2\) has a loop \(a\) and a disk \(s\) with \(\partial s = 2a\). In the
	product, neither \(s\otimes a\) nor \(a\otimes s\) is a cycle, but by the Leibniz rule their sum is:
	\[ \partial(s\otimes a + a\otimes s) = 2\,a\otimes a - 2\,a\otimes a = 0 . \]
	It is not a product of cycles, and it has order 2, because \(\partial(s\otimes s) = 2\,(s\otimes a + a\otimes s)\). Two reasons why
	\(2\,a\otimes a\) bounds, one in each factor, fit together into a new cycle: that is what \(\Tor\) counts.
</p>
<p>
	Cohomology feels the difference too: over \(\Z\), the cross products of <Ref
		to="cohomology/cup-product"
		hash="kunneth"
	/> can miss classes. For example \(H^3(\RP^2\times\RP^2;\Z)\cong\Z/2\), but \(\RP^2\) has integral cohomology only in degrees \(0\) and
	\(2\), so no cross product lands in degree \(3\). Over a field nothing is missed: the cross product \(H^*(X)\otimes H^*(Y)\to H^*(X\times
	Y)\) is an isomorphism of rings when the cohomology of one factor is finite-dimensional in each degree. Over \(\Z\) it is still one if
	every \(H^k(Y)\) is a finitely generated <em>free</em> group, as for spheres and tori <Cite k="hatcher2002" loc="Thm 3.15" />. The figure
	lets you try products, in homology.
</p>

<Figure num="5.2.6" title="Homology of a product" hint="Choose the two factors">
	<KunnethGrid />
	{#snippet caption()}
		Cell \((i, j)\) holds \(H_i(X)\otimes H_j(Y)\); the cells along an anti-diagonal \(i+j = n\) (one colour) add up to \(H_n(X\times
		Y)\), together with any \(\Tor\) terms (rose) that arrive from the diagonal below. For \(\RP^2\times\RP^2\), \(H_3\) consists of a
		single \(\Tor\). The figure also computes the homology of the product cell complex directly, and the totals agree. Keep this grid in
		mind: a spectral sequence is a grid like this one that has not yet settled down.
	{/snippet}
</Figure>

<h2 id="spectral-sequences">Spectral sequences: computing in stages</h2>

<p>
	Many spaces are built in stages. A cell complex is built skeleton by skeleton; a fibre bundle is built from copies of a fibre spread
	over the cells of a base; a double complex (a grid of groups with two commuting boundary maps) can be cut into columns. In each case
	there is an obvious plan: compute the homology of each stage separately, then glue. The difficulty is that the stages interact. A
	cycle that looks new at stage \(p\) may have a boundary that lies in an earlier stage, perhaps several stages earlier, and then it is not
	really a cycle of the whole. A <dfn>spectral sequence</dfn> is the bookkeeping that makes the plan work: a first guess, and then one
	round of corrections after another.
</p>

<p>
	Before the general definition, let us do one by hand, with the first example of Figure 5.2.7. A small space is built in three stages.
	Stage 0 brings two points, \(v\) and \(w\), and a loop \(c\) that starts and ends at \(v\). Stage 1 adds a segment \(t\) from \(v\) to
	\(w\), and a second loop \(b\), at \(w\). Stage 2 adds two disks: \(e\), whose rim is \(c\), and \(f\), whose rim is \(b\). The finished
	space is two disks joined by a stick, and it is easy to see that it shrinks to a point. Let us pretend we have not noticed.
</p>

<p>
	<em>The first guess.</em> Look at each stage alone, with everything earlier crushed to a single point. Stage 0 has two pieces and a
	loop. In stage 1 both ends of \(t\) lie in the crushed part, so \(t\) looks like a loop, and so does \(b\). In stage 2 the rims of the
	disks are crushed, so \(e\) and \(f\) look like spheres. That makes seven classes, far too many for such a small space.
</p>

<p>
	<em>The first correction: look one stage back.</em> The boundary of \(t\) is \(w - v\), and the two points were there in stage 0. So
	\(t\) was never a loop: it joins two pieces into one. It cancels one of the two points, say \(w\). In the same way the boundary of
	\(f\) is \(b\), which came in stage 1. So \(f\) was never a sphere: it fills \(b\), and the two cancel. Three classes are left, \(v\),
	\(c\) and \(e\).
</p>

<p>
	<em>The second correction: look two stages back.</em> The disk \(e\) came through the first correction untouched, because its boundary
	contains nothing that stage 1 added. Its boundary is \(c\), and \(c\) had been there since stage 0. Now \(e\) cancels \(c\), and \(v\) is
	left alone: one piece and no holes, the homology of a point. Each round of corrections turns one <em>page</em> of the spectral
	sequence. You have just read one to the end.
</p>

<p>
	What remains is to give names to what we did. A <dfn>filtered complex</dfn> is a chain complex \(C\) with a nested sequence of
	subcomplexes \(F_0C\subseteq
	F_1C\subseteq\cdots\subseteq F_kC = C\): the space after stage 0, after stage 1, and so on. Draw a grid with columns \(p = 0, 1, 2,
	\dots\) for the stages and rows \(q\), and put each generator of degree \(n\) that is added at stage \(p\) at the position \((p, q)\)
	with \(q = n - p\). Total degree is constant along the anti-diagonals \(p + q = n\), just as in the Künneth grid. In our example \(v\) and \(w\) sit at \((0,0)\), the loop \(c\) at \((0,1)\), \(t\) and \(b\) at \((1,0)\), and the disks \(e\) and \(f\) at \((2,0)\). The first correction went one column to the left: from \(t\) at \((1,0)\) to \((0,0)\), and from \(f\) at \((2,0)\) to \((1,0)\). The second went from \(e\) at \((2,0)\) to \(c\) at \((0,1)\), two columns left and one row up. There is a rule in this: a boundary lowers the degree \(p + q\) by one, so whoever goes \(r\) columns to the left has to go \(r - 1\) rows up.
</p>

<ul>
	<li>
		<strong>Page \(E^1\)</strong> is the first guess. It records the homology of each stage <em>relative to the stages before it</em>:
		\(E^1_{p,q} = H_{p+q}(F_pC/F_{p-1}C)\), where \(F_{-1}C = 0\). These are the new cycles at each stage, and how the stages are attached
		is ignored.
	</li>
	<li>
		<strong>The differential \(d^1\colon E^1_{p,q}\to E^1_{p-1,q}\)</strong> looks one stage back: it is the
		boundary of a new cycle, seen in the previous stage. Taking homology makes the first correction and gives the next page, \(E^2 =
		H(E^1,d^1)\).
	</li>
	<li>
		<strong>The differential \(d^2\colon E^2_{p,q}\to E^2_{p-2,q+1}\)</strong> looks two stages back, like \(e\) and \(c\) in our
		example; and in general
		\(d^r\colon E^r_{p,q}\to E^r_{p-r,\,q+r-1}\) moves \(r\) columns left and \(r-1\) rows up, with \(E^{r+1} = H(E^r, d^r)\).
	</li>
	<li>
		<strong>Convergence.</strong> With finitely many stages the differentials eventually have nowhere to go, the pages stop changing,
		and the final page \(E^\infty\) lists the pieces from which the homology is built: over a field, \(\dim H_n(C) = \sum_{p+q=n}\dim E^\infty_{p,q}\).
	</li>
</ul>

<p>
	If you have read <Ref to="homology/persistence" />, you know these arrows under another name. A filtered complex is the algebra of a <Term
		t="filtration">filtration</Term
	>. Over a field, a nonzero \(d^r\) from column \(p\) to column \(p-r\) says that a class born at stage \(p-r\) dies at stage \(p\): in
	the <Term t="barcode">barcode</Term> it is a bar of length \(r\). The bars that never end are what is left on \(E^\infty\).
</p>

<Figure num="5.2.7" title="Turning the pages" hint="Choose a page · switch examples and coefficients">
	<SpectralPages />
	{#snippet caption()}
		Above, a space built in three stages, the new cells of each stage in strong colours. Below, each cell is a dot, placed at (stage, degree −
		stage); cells about to cancel are rose, in both pictures. <em>Two disks on a segment</em> is the example we did by hand: on \(E^1\) two
		\(d^1\) arrows cancel \(t\) against \(w\) and \(f\) against \(b\); on \(E^2\) a \(d^2\), of slope \((-2,1)\), cancels
		the disk \(e\) against the loop \(c\) it fills, two stages earlier; \(E^3 = E^\infty\) leaves one dot, so the space has the homology of
		a point. <em>Torus by
		cells:</em> nothing ever cancels. <em>\(\RP^2\) by cells:</em> over \(\Q\) a \(d^1\) (multiplication by 2) cancels \(s\) against
		\(a\); over \(\Z/2\) it is zero and every dot survives, the universal coefficient story again.
	{/snippet}
</Figure>

<Example title="Cellular homology is a spectral sequence">
	<p>
		Filter a cell complex by its skeleta, \(F_pX = X^p\). Then the \(p\)-th stage adds only \(p\)-cells, so every dot sits on the bottom
		row \(q = 0\), and \(E^1_{p,0} = H_p(X^p, X^{p-1})\) is the free group on the \(p\)-cells: \(E^1\) is the cellular chain complex,
		and \(d^1\) is the <Term t="cellular-chain-complex">cellular boundary</Term> of <Ref to="homology/exact-sequences" />. Then \(E^2\) is cellular homology. Every later
		differential would leave the bottom row, so it is zero. The sequence stops at \(E^2\), and the convergence statement is the theorem
		that cellular homology equals homology. The torus and \(\RP^2\) in Figure 5.2.7 are two cases of this.
	</p>
</Example>

<Remark title="You are in good company">
	<p>
		What frightens people about spectral sequences is mostly the indices. Ravi Vakil opens his notes on them with a joke:
		“It has been suggested that the name ‘spectral’ was given because, like spectres, spectral sequences are terrifying, evil, and
		dangerous. I have heard no one disagree with this interpretation, which is perhaps not surprising since I just made it up”
		<Cite k="vakil2008" />. The ideas are the ones above: approximate, correct, correct the correction, and read off the answer along
		the diagonals. Timothy Chow’s five-page article shows how you could have invented them yourself <Cite k="chow2006" />.
	</p>
</Remark>

<p>
	The most famous example starts from a <em>fibration</em>: a space \(E\) made of copies of one space \(F\), the fibre, with one copy over
	each point of a base \(B\). It is like a vector bundle whose fibres need not be vector spaces. In the Hopf
	fibration of <Ref to="big-picture/horizons" hash="homotopy-groups" />, for instance, \(S^3\) is made of circles, one over each point of
	\(S^2\). The <dfn>Serre spectral sequence</dfn> has \(E^2_{p,q} = H_p(B; H_q(F))\) (when \(B\) is simply connected) and converges to
	\(H_{p+q}(E)\). Over a field, \(E^2_{p,q} = H_p(B)\otimes H_q(F)\). This \(E^2\) page is the Künneth grid of the product
	\(B\times F\), and the differentials measure how far \(E\) is from being that product. (Over \(\Z\), \(\Tor\) terms join in, by the
	universal coefficient theorem.)
</p>

<p>
	Jean-Pierre Serre built it in his 1951 thesis and aimed it at the <em>homotopy groups</em> of spheres. The group \(\pi_n\) is like the
	fundamental group \(\pi_1\), with \(n\)-dimensional spheres in place of loops; you will meet these groups properly in the next chapter.
	Serre proved that the homotopy groups of spheres
	are finitely generated, and that they are finite apart from the exceptions \(\pi_n(S^n)\) and, for \(n\) even, \(\pi_{2n-1}(S^n)\)
	<Cite k="serre1951" />. Two years later he turned the method into a general way of computing “up to finite groups”, or up to any
	other class of groups one decides to ignore <Cite k="serre1953" />.
</p>

<p>
	Spectral sequences are still the main tool for computing homotopy groups of spheres. One famous problem about them, open since the
	1960s, was answered in 2009 for every dimension but one, and in 2024 for the last one, with the help of a spectral sequence computed
	largely by machine.
</p>

<Conjecture k="kervaire">
	<p>
		The problem began as a question about manifolds and became one about a spectral sequence: whether certain entries on an early page
		survive every differential and reach the last page. In dimension \(126\) the answer needed a computer to calculate a large part of the spectral sequence.
	</p>
</Conjecture>

<Warning title="Over the integers, the last page is not quite the answer">
	<p>
		\(E^\infty\) gives the pieces of \(H_n\), not how they fit together: if two pieces are \(\Z/2\) and \(\Z/2\), the group \(H_n\) might
		be \(\Z/2\oplus\Z/2\) or \(\Z/4\). This is called an <em>extension problem</em>, and, as the name suggests, \(\Ext\) measures it.
		Over a field there is no such problem, which is one reason why computations are often done mod \(p\) or over \(\Q\) first.
	</p>
</Warning>

<History title="Out of the camp">
	<p>
		Jean Leray taught algebraic topology as a prisoner of war, and spectral sequences grew, alongside sheaves, out of that course; the
		story is told in <Ref
			to="cohomology/sheaves"
			hash="leray-captivity"
		>Chapter 4.7</Ref>. He published them in 1946 <Cite k="miller2000" />. Jean-Louis Koszul gave spectral sequences their algebraic
		form in 1947, using a filtered complex as Henri Cartan suggested, and Serre’s 1951 thesis showed what they could do <Cite
			k="weibel1999"
		/>.
	</p>
</History>

<h2 id="axioms">The Eilenberg–Steenrod axioms</h2>

<p>
	This book has met several theories of homology and cohomology: simplicial homology of simplicial complexes, singular homology of all
	spaces, cellular homology of cell complexes, and (in <Ref to="cohomology/sheaves" />) Čech cohomology. Why do they agree whenever they
	can be compared? In 1945 Samuel Eilenberg and Norman Steenrod gave the answer. Do not ask how homology is built; ask what rules it obeys.
	They wrote down a short list of rules, and showed that nothing more is needed to determine the homology of a cell complex <Cite
		k="eilenberg-steenrod1945"
	/>. Notice that the list is phrased entirely in the language of <Ref to="big-picture/categories" />: functors, natural transformations,
	exactness.
</p>

<Definition id="def-homology-theory" title="Homology theory (Eilenberg–Steenrod)">
	<p>
		A <dfn>homology theory</dfn> assigns to each pair of spaces \((X, A)\) (with \(A\subseteq X\)) abelian groups \(H_n(X, A)\), one for each integer \(n\), functorially in <Ref to="big-picture/categories" hash="naturality">maps of pairs</Ref> \((X,A)\to(Y,B)\) (maps \(X\to Y\) that send \(A\) into \(B\)), together with natural <em>connecting homomorphisms</em> \(\partial\colon
		H_n(X,A)\to H_{n-1}(A)\) (where \(H_n(A)\) means \(H_n(A,\varnothing)\)), such that:
	</p>
	<ol>
		<li><strong>Homotopy.</strong> Homotopic maps of pairs induce the same homomorphisms (the homotopy must keep \(A\) inside \(B\) all the time).</li>
		<li>
			<strong>Exactness.</strong> Every pair gives a long exact sequence \(\cdots\to H_n(A)\to H_n(X)\to H_n(X,A)\xrightarrow{\partial}
			H_{n-1}(A)\to\cdots\).
		</li>
		<li>
			<strong>Excision.</strong> If the <Ref to="topology/spaces" hash="interior-and-closure">closure of \(U\) lies in the interior of \(A\)</Ref>, in short if \(U\) lies well inside \(A\), the inclusion \((X\setminus U, A\setminus U)\to
			(X, A)\) induces isomorphisms in every degree.
		</li>
		<li><strong>Dimension.</strong> For a one-point space, \(H_n(\mathrm{pt}) = 0\) when \(n\neq 0\).</li>
		<li>
			<strong>Additivity.</strong> For a disjoint union \(X = \bigsqcup_\alpha X_\alpha\) (\(\alpha\) runs over any collection of labels, perhaps an infinite one), the inclusions induce an isomorphism
			\(\bigoplus_\alpha H_n(X_\alpha)\cong H_n(X)\).
		</li>
	</ol>
	<p>The group \(G = H_0(\mathrm{pt})\) is called the <dfn>coefficient group</dfn> of the theory.</p>
</Definition>

<p>
	Each axiom is a theorem you have seen for singular homology: homotopy invariance (<Ref to="homology/invariance" />), the long exact
	sequence of a pair and excision (<Ref to="homology/exact-sequences" />), the homology of a point (<Ref to="homology/homology-groups" />),
	and additivity, which for finitely many pieces follows from the others and was added for infinite unions by John Milnor in 1962
	<Cite k="milnor1962" />. What is new is the claim that nothing else is needed. The figure puts it to the test: it computes the homology of
	every sphere from the axioms alone.
</p>

<Figure num="5.2.8" title="Spheres from the axioms" hint="Step through · the axioms used in each step light up">
	<AxiomsProof />
	{#snippet caption()}
		The computation that drives the uniqueness theorem. A disk has the homology of a point; the long exact sequence of the pair
		\((D^n, S^{n-1})\) shifts degree by one; collapsing the rim of the disk gives a sphere one dimension up. Going down step by step to
		\(S^0\), which is two points, leaves \(\tilde H_k(S^n)\cong G\) for \(k = n\) and \(0\) otherwise. Here \(\tilde H\) is reduced homology
		(<Ref to="homology/homology-groups" />), which leaves out the homology of a point: one copy of \(G\) in \(H_0\).
	{/snippet}
</Figure>

<Theorem id="thm-uniqueness" label="Theorem (uniqueness, Eilenberg–Steenrod)">
	<p>
		On finite cell complexes, any two homology theories with the same coefficient group are isomorphic. Moreover, if a natural map
		between two homology theories commutes with the connecting homomorphisms and is an isomorphism for the one-point space, then it is an
		isomorphism for every finite cell complex (and, with the additivity axiom, for every cell complex).
	</p>
</Theorem>

<p>
	The idea of the proof is the figure, run inside an induction on cells. Attaching an \(n\)-cell changes homology only through the pair
	\((D^n, S^{n-1})\), whose homology the axioms pin down, and the long exact sequence ties the space before, the space after and the pair
	together. To carry an isomorphism from one stage of the construction to the next one uses the <em>five lemma</em>, a cousin of the snake
	lemma. If two exact sequences are joined by a ladder, and the two rungs to the left of some rung and the two rungs to its right are
	isomorphisms, then so is the rung in the middle. Hatcher states the uniqueness theorem in his §2.3 and proves it, for all CW pairs, in
	Chapter 4 <Cite k="hatcher2002" loc="§2.3, Thm 4.59" />.
</p>

<p>
	The same argument shows more: on a cell complex, any theory that satisfies the axioms is computed by the cellular chain complex, with
	coefficients in \(G\). Now we can settle the third puzzle. Singular homology satisfies the axioms, with \(G = \Z\), so on a cell complex
	it is computed by the cells. And when the cells are simplices, the cellular chain complex <em>is</em> the simplicial one, as you saw in
	<Ref to="homology/exact-sequences" hash="cellular-homology" />. That is why simplicial, singular and cellular homology agree. Whoever
	invents a fourth definition need only check the five rules, and will get the same groups again. (For cohomology there is a similar list,
	with the arrows reversed, and a similar theorem.)
</p>

<KeyIdea>
	<p>
		The axioms say what homology <em>does</em>, not what it <em>is</em>. A homology theory is a functor from pairs of spaces to
		graded abelian groups that turns homotopies into equalities, pairs into long exact sequences and excisions into isomorphisms. On
		cell complexes, once we ask that a point have a single group \(G\), in degree 0, there is only one such functor.
	</p>
</KeyIdea>

<h3 id="dropping-an-axiom">Dropping an axiom</h3>

<p>
	The dimension axiom looks like the most innocent of the five: of course a point has no interesting homology in degree 5. But it is the
	only one that names a particular space, and if you drop it you get a wider class of <dfn>generalized (co)homology theories</dfn>. They
	still satisfy homotopy, exactness, excision and additivity, so they still have long exact sequences, Mayer–Vietoris sequences and
	spectral sequences. But now a point can have nonzero groups in many degrees.
</p>

<p>
	Complex K-theory, built from vector bundles, assigns to a point the group \(\Z\) in every even degree. Cobordism, built from manifolds,
	assigns to a point the groups of closed manifolds counted “up to bounding”: a closed manifold counts as zero when it is the whole edge
	of something one dimension higher. These are among the destinations of <Ref to="big-picture/horizons" hash="generalized-cohomology" />.
</p>

<History title="From the axioms to the book" people="steenrod">
	<p>
		Norman Steenrod graduated from the University of Michigan in 1932 without a fellowship to go on. He spent a year at home in Dayton,
		Ohio, working alone on problems he had from Raymond Wilder, until his first paper brought offers from Harvard, Princeton and Duke
		<Cite k="oconnor-robertson-steenrod" />. He and Eilenberg announced their axioms in a four-page note in the Proceedings of the National Academy of Sciences in 1945,
		and developed them into <em>Foundations of Algebraic Topology</em> (1952) <Cite k="eilenberg-steenrod1952" />. The note pointed out at once that on finite complexes singular and Čech homology both satisfy the axioms, and so must agree there <Cite
			k="weibel1999"
		/>. The dimension axiom went in because every homology theory then known obeyed it. By the early 1960s
		topologists were studying theories that do not <Cite k="hatcher2002" loc="§2.3" />.
	</p>
</History>

<p>
	The three oddities we began with are settled. The extra \(H_2\) of the projective plane is a \(\Tor\), made by the torsion one degree
	down. The torsion that climbed a degree in cohomology is an \(\Ext\). And the three homologies agree because, on a cell complex, five
	short rules allow only one answer. For none of this did we need a new picture. Complexes, kernels and images were enough: what a map
	crushes, what it reaches, and the difference between the two.
</p>

<p>
	So we can close the case. But a machine like this should not stand idle, and one chapter is left, the last of this book. In <Ref
		to="big-picture/horizons"
	/> we take it outside, and there we meet a sports league whose results no ranking can explain, a sphere made entirely of circles, every
	two of them linked, and a theory in which a single point has something to say in every even degree.
</p>

<h2 id="exercises">Exercises</h2>

<Exercise level={1} title="Tensor products">
	<p>Compute \(\Z/4\otimes\Z/6\), \(\Z/5\otimes\Z/7\), \(\Z\otimes\Z/3\), \(\Q\otimes\Z/2\) and \((\Z^2\oplus\Z/4)\otimes\Z/2\).</p>
	{#snippet solution()}
		<p>
			\(\Z/4\otimes\Z/6\cong\Z/\gcd(4,6) = \Z/2\). \(\Z/5\otimes\Z/7 = 0\), since \(\gcd(5,7) = 1\). \(\Z\otimes\Z/3\cong\Z/3\).
			\(\Q\otimes\Z/2 = 0\). Finally tensor distributes over direct sums: \((\Z^2\oplus\Z/4)\otimes\Z/2\cong(\Z/2)^2\oplus\Z/2 =
			(\Z/2)^3\). The rule \(A\otimes\Z/2\cong A/2A\) gives the same answer.
		</p>
	{/snippet}
</Exercise>

<Exercise level={1} title="Hom groups">
	<p>Compute \(\Hom(\Z/6,\Z/4)\), \(\Hom(\Z/3,\Z)\), \(\Hom(\Z,\Z/5)\) and \(\Hom(\Z/3,\Q/\Z)\).</p>
	{#snippet hint()}
		<p>Ask where the generator \(1\) may go: its image \(x\) must satisfy \(n x = 0\) when the source is \(\Z/n\).</p>
	{/snippet}
	{#snippet solution()}
		<p>
			\(\Hom(\Z/6,\Z/4)\cong\Z/2\): we need \(6x\equiv 0\pmod 4\), so \(x\in\{0, 2\}\). \(\Hom(\Z/3,\Z) = 0\): \(3x = 0\) forces \(x =
			0\). \(\Hom(\Z,\Z/5)\cong\Z/5\): \(1\) may go anywhere. \(\Hom(\Z/3,\Q/\Z)\cong\Z/3\): \(x\) must be one of \(0, \tfrac13,
			\tfrac23\) modulo 1.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} head={exTorHead}>
	<p>
		Use the resolution \(0\to\Z\xrightarrow{\times 4}\Z\to\Z/4\to 0\) to compute \(\Tor(\Z/4,\Z/6)\). Then check your answer is
		consistent with the symmetry \(\Tor(A,B)\cong\Tor(B,A)\) by resolving \(\Z/6\) instead.
	</p>
	{#snippet solution()}
		<p>
			Tensoring the resolution with \(\Z/6\) and deleting \(\Z/4\) gives \(\Z/6\xrightarrow{\times 4}\Z/6\). Its kernel is
			\(\{x : 4x\equiv 0\pmod 6\} = \{0, 3\}\cong\Z/2\). So \(\Tor(\Z/4,\Z/6)\cong\Z/2\). Resolving \(\Z/6\) instead gives
			\(\Z/4\xrightarrow{\times 6}\Z/4\), with kernel \(\{x : 6x\equiv 0\pmod 4\} = \{0, 2\}\cong\Z/2\). The same group, as promised.
		</p>
	{/snippet}
</Exercise>

{#snippet exTorHead()}\(\Tor(\Z/4,\Z/6)\) by a resolution{/snippet}

<Exercise level={2} head={exExtHead}>
	<p>
		Compute \(\Ext(\Z/n,\Z)\) from the resolution of \(\Z/n\), and explain the answer in terms of homomorphisms from \(n\Z\) to \(\Z\)
		that cannot be extended to \(\Z\).
	</p>
	{#snippet solution()}
		<p>
			Applying \(\Hom(-,\Z)\) to \(0\to\Z\xrightarrow{\times n}\Z\) (after deleting \(\Z/n\)) gives \(\Hom(\Z,\Z)\xrightarrow{(\times
			n)^*}\Hom(\Z,\Z)\), i.e. \(\Z\xrightarrow{\times n}\Z\). Its cokernel is \(\Z/n\), so \(\Ext(\Z/n,\Z)\cong\Z/n\). Interpretation:
			the first copy of \(\Z\) is really the subgroup \(n\Z\). A homomorphism \(\varphi\colon n\Z\to\Z\) is decided by \(\varphi(n) = k\),
			and it extends to \(\Z\) if and only if \(k\) is divisible by \(n\) (set the extension’s value at 1 to \(k/n\)). So the
			homomorphisms that do not extend are recorded by \(k \bmod n\), an element of \(\Z/n\).
		</p>
	{/snippet}
</Exercise>

{#snippet exExtHead()}\(\Ext(\Z/n,\Z)\){/snippet}

<Exercise level={2} head={exUctHead}>
	<p>
		The projective space \(\RP^3\) has \(H_0 = \Z\), \(H_1 = \Z/2\), \(H_2 = 0\) and \(H_3 = \Z\) (<Ref
			to="homology/exact-sequences"
			hash="cellular-examples"
		/>). Use the universal coefficient theorems to compute \(H_n(\RP^3;\Z/2)\), \(H^n(\RP^3;\Z/2)\) and \(H_n(\RP^3;\Z/3)\) for \(n =
		0,1,2,3\). Which simpler space does \(\RP^3\) look like mod 3? Check your answers in Figure 5.2.5.
	</p>
	{#snippet solution()}
		<p>
			<em>Homology mod 2.</em> \(H_0 = \Z\otimes\Z/2 = \Z/2\), \(H_1 = \Z/2\otimes\Z/2 = \Z/2\), \(H_2 = \Tor(\Z/2,\Z/2) = \Z/2\) and \(H_3 =
			\Z\otimes\Z/2 = \Z/2\): one copy of \(\Z/2\) in every degree. <em>Cohomology mod 2.</em> \(H^0 = \Hom(\Z,\Z/2) = \Z/2\), \(H^1 =
			\Hom(\Z/2,\Z/2) = \Z/2\), \(H^2 = \Ext(\Z/2,\Z/2) = \Z/2\) and \(H^3 = \Hom(\Z,\Z/2) = \Z/2\). The terms not written are all
			zero.
		</p>
		<p>
			<em>Homology mod 3.</em> \(H_0 = \Z/3\), \(H_1 = \Z/2\otimes\Z/3 = 0\), \(H_2 = \Tor(\Z/2,\Z/3) = 0\) and \(H_3 = \Z\otimes\Z/3 =
			\Z/3\). Mod 3 the space looks like the sphere \(S^3\): coefficients that share no factor with 2 do not notice that opposite points of the sphere were
			glued together.
		</p>
	{/snippet}
</Exercise>

{#snippet exUctHead()}\(\RP^3\) with coefficients{/snippet}

<Exercise level={2} title="Products of circles and spheres">
	<p>
		Use the Künneth theorem to compute the homology of \(S^1\times S^2\) and of the three-dimensional torus \(T^3 = S^1\times S^1\times
		S^1\). What are their Euler characteristics?
	</p>
	{#snippet solution()}
		<p>
			Everything is torsion-free, so multiply Poincaré polynomials. \(S^1\times S^2\): \((1+t)(1+t^2) = 1 + t + t^2 + t^3\), so \(H_n =
			\Z\) for \(n = 0,1,2,3\). \(T^3\): \((1+t)^3 = 1 + 3t + 3t^2 + t^3\), so \(H = \Z,\Z^3,\Z^3,\Z\). Setting \(t = -1\) gives the Euler
			characteristic: \(0\) in both cases (in general \(\chi(X\times Y) = \chi(X)\chi(Y)\), and \(\chi(S^1) = 0\)).
		</p>
	{/snippet}
</Exercise>

<Exercise level={3} title="Finishing the snake">
	<p>
		In the snake lemma, prove exactness at \(\ker c\) (the kernel of \(\delta\) is the image of \(\ker b\to\ker c\)) and
		at \(\coker a\).
	</p>
	{#snippet hint()}
		<p>
			For “\(\delta(x) = 0\) implies \(x\) comes from \(\ker b\)”: if \(z = a(w)\), replace the lift \(y\) by \(y - i(w)\). For exactness at
			\(\coker a\), chase an element \([z]\) with \(i'(z)\in\im b\) back up to \(\ker c\).
		</p>
	{/snippet}
	{#snippet solution()}
		<p>
			<em>At \(\ker c\).</em> If \(x = p(y)\) with \(b(y) = 0\), use \(y\) as the lift: then \(z = 0\) and \(\delta(x) = 0\). Conversely,
			suppose \(\delta(x) = 0\), i.e. the element \(z\) with \(i'(z) = b(y)\) lies in \(\im a\), say \(z = a(w)\). Put \(y_0 = y - i(w)\).
			Then \(p(y_0) = p(y) = x\) (since \(p\circ i = 0\)), and \(b(y_0) = b(y) - b(i(w)) = i'(z) - i'(a(w)) = 0\). So \(y_0\in\ker b\) maps
			to \(x\).
		</p>
		<p>
			<em>At \(\coker a\).</em> The composite \(\ker c\to\coker a\to\coker b\) sends \(x\) to the class of \(i'(z) = b(y)\), which is
			zero in \(\coker b = B'/\im b\). Conversely, if \([z]\in\coker a\) maps to zero in \(\coker b\), then \(i'(z) = b(y)\) for some
			\(y\in B\). Let \(x = p(y)\). Then \(c(x) = c(p(y)) = p'(b(y)) = p'(i'(z)) = 0\), so \(x\in\ker c\), and by construction (with
			lift \(y\)) \(\delta(x) = [z]\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={3} head={exExtExtHead}>
	<p>
		Show that the two short exact sequences \(0\to\Z/2\xrightarrow{\times 2}\Z/4\to\Z/2\to 0\) and \(0\to\Z/2\to\Z/2\oplus\Z/2\to\Z/2\to
		0\) are genuinely different extensions, because their middle groups are not isomorphic. Then check that \(\Ext(\Z/2,\Z/2)\) has two
		elements.
	</p>
	{#snippet solution()}
		<p>
			\(\Z/4\) has an element of order 4 (namely \(1\)); in \(\Z/2\oplus\Z/2\) every element has order at most 2. So the middle groups
			are not isomorphic, and the two extensions cannot count as the same. For \(\Ext\): resolve \(\Z/2\) by \(0\to\Z\xrightarrow{\times
			2}\Z\to\Z/2\to 0\) and apply \(\Hom(-,\Z/2)\): we get \(\Z/2\xrightarrow{\times 2}\Z/2\), which is the zero map, so its cokernel is
			all of \(\Z/2\). Two elements: \(0\) for the split extension \(\Z/2\oplus\Z/2\), and the nonzero one for \(\Z/4\).
		</p>
	{/snippet}
</Exercise>

{#snippet exExtExtHead()}\(\Ext(\Z/2,\Z/2)\) and the groups of order 4{/snippet}

<h2 id="summary">Summary</h2>

<Recap>
	<ul>
		<li>
			Chain complexes and chain maps form a category \(\Ch\); homology is a functor on it, and it <strong>measures the failure of
			exactness</strong>. Chain homotopic maps induce the same map on homology.
		</li>
		<li>
			The <strong>snake lemma</strong> turns a commutative diagram with exact rows into a six-term exact sequence; its connecting map is
			found by a diagram chase. It yields the <strong>long exact sequence</strong> of a short exact sequence of complexes.
		</li>
		<li>
			\(\Hom(-,G)\) is left exact and \(-\otimes G\) is right exact. Examples: \(\Z/m\otimes\Z/n\cong\Z/\gcd(m,n)\),
			\(\Hom(\Z/n,\Z) = 0\).
		</li>
		<li>
			Applying them to a free resolution measures the failure of exactness: \(\Tor(\Z/m,\Z/n)\cong\Z/\gcd(m,n)\),
			\(\Ext(\Z/n,\Z)\cong\Z/n\); a free first group gives zero. They fill the gaps in the sequences for \(\otimes\) and \(\Hom\). Tor
			detects torsion; Ext classifies extensions.
		</li>
		<li>
			The <strong>universal coefficient theorems</strong>: \(H_n(X;G)\cong H_n\otimes G\oplus\Tor(H_{n-1},G)\) and \(H^n(X;G)\cong
			\Hom(H_n,G)\oplus\Ext(H_{n-1},G)\). Torsion is felt one degree up. The splittings are not natural.
		</li>
		<li>
			<strong>Künneth</strong>: \(H_n(X\times Y)\cong\bigoplus_{i+j=n}H_i(X)\otimes H_j(Y)\oplus\bigoplus_{i+j=n-1}\Tor(H_i(X),H_j(Y))\).
		</li>
		<li>
			A <strong>spectral sequence</strong> computes the homology of a filtered complex page by page: a first guess, then one round of
			corrections after another. The differential \(d^r\) looks \(r\) stages back and has slope \((-r, r-1)\).
			Cellular homology is the simplest case, and the Serre spectral sequence of a fibration the most famous.
		</li>
		<li>
			The <strong>Eilenberg–Steenrod axioms</strong> (homotopy, exactness, excision, dimension, additivity) determine homology on cell
			complexes. Dropping the dimension axiom gives generalized theories such as K-theory and cobordism.
		</li>
	</ul>
</Recap>

<h2 id="further-reading">Further reading</h2>

<FurtherReading items={[...reading]} />