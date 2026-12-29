<script lang="ts">
	import Epigraph from '$lib/components/prose/Epigraph.svelte';
	import Ahead from '$lib/components/prose/Ahead.svelte';
	import Definition from '$lib/components/prose/Definition.svelte';
	import Theorem from '$lib/components/prose/Theorem.svelte';
	import Proposition from '$lib/components/prose/Proposition.svelte';
	import Corollary from '$lib/components/prose/Corollary.svelte';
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
	import SignNote from '$lib/components/prose/SignNote.svelte';
	import Term from '$lib/components/prose/Term.svelte';
	import Conjecture from '$lib/components/prose/Conjecture.svelte';
	import Ref from '$lib/components/prose/Ref.svelte';
	import FurtherReading from '$lib/components/prose/FurtherReading.svelte';
	import Cite from '$lib/components/prose/Cite.svelte';

	import CosetCollapse from '$lib/figures/foundations/abelian-groups/CosetCollapse.svelte';
	import CircleQuotient3D from '$lib/figures/foundations/abelian-groups/CircleQuotient3D.svelte';
	import LatticeQuotient from '$lib/figures/foundations/abelian-groups/LatticeQuotient.svelte';
	import FirstIsoTheorem from '$lib/figures/foundations/abelian-groups/FirstIsoTheorem.svelte';
	import GearsCRT from '$lib/figures/foundations/abelian-groups/GearsCRT.svelte';
	import InventoryCalculator from '$lib/figures/foundations/abelian-groups/InventoryCalculator.svelte';
	import ClassificationExplorer from '$lib/figures/foundations/abelian-groups/ClassificationExplorer.svelte';
	import SesPicture from '$lib/figures/foundations/abelian-groups/SesPicture.svelte';
	import ExactnessExplorer from '$lib/figures/foundations/abelian-groups/ExactnessExplorer.svelte';

	const reading = [
		{
			title: 'Quotient Groups',
			author: 'Keith Conrad',
			url: 'https://kconrad.math.uconn.edu/blurbs/grouptheory/quotientgroups.pdf',
			note: 'A careful note at undergraduate level, full of examples. It starts from ℤ/mℤ, explains why non-abelian groups need normal subgroups, and visits the circle ℝ/2πℤ of our epigraph.',
			kind: 'notes' as const,
			free: true
		},
		{
			title: 'What’s a Quotient Group, Really? (Parts 1 and 2)',
			author: 'Tai-Danae Bradley (Math3ma)',
			url: 'https://www.math3ma.com/blog/whats-a-quotient-group-really-part-1',
			note: 'Two short, friendly blog posts on cosets as “piles” and quotients as “the set of piles”. The saying about the many ways to be wrong is in Part 2.',
			kind: 'web' as const,
			free: true
		},
		{
			title: 'The First Isomorphism Theorem, Intuitively',
			author: 'Tai-Danae Bradley (Math3ma)',
			url: 'https://www.math3ma.com/blog/the-first-isomorphism-theorem-intuitively',
			note: 'The theorem told as a picture story: dots, coloured piles, one dot for each pile.',
			kind: 'web' as const,
			free: true
		},
		{
			title: 'Abstract Algebra: Theory and Applications',
			author: 'Thomas W. Judson',
			url: 'https://judsonbooks.org/abstract-algebra-theory-and-applications/',
			note: 'Free textbook. Chapters 6 (cosets and Lagrange’s theorem), 9.2 (direct products), 10 (factor groups), 11 (homomorphisms) and 13.1 (finite and finitely generated abelian groups) are the natural next step, and they include the non-abelian story.',
			kind: 'book' as const,
			free: true
		},
		{
			title: 'Algebraic Topology for Data Scientists',
			author: 'Michael S. Postol',
			url: 'https://arxiv.org/abs/2308.10825',
			note: 'Long notes that build homology from scratch for readers from data science. Our market stall is his “fruit stand”.',
			kind: 'notes' as const,
			free: true
		},
		{
			title: 'Algebraic Topology, Chapter 2',
			author: 'Allen Hatcher',
			url: 'https://pi.math.cornell.edu/~hatcher/AT/AT.pdf',
			note: 'The standard graduate text, free online. Open it at Chapter 2 once you have reached Part III: free abelian groups and quotient groups appear on its first pages, and you will know them.',
			kind: 'book' as const,
			free: true
		}
	];
</script>

<Epigraph author="Keith Conrad" source="“Quotient Groups”">Subgroups are inside a group while quotient groups are a type of collapsing of a group, generalizing the way \(\R\) can be wrapped around to form the circle group \(\R/2\pi\Z\).</Epigraph>

<p class="lead">
	What is left of the whole numbers if you decide that 12 is nothing? Thirteen becomes one, and so does twenty-five; nothing
	new ever happens after eleven. You are holding a clock. You have seen that clock twice, as a set of piles in
	<Ref to="foundations/equivalence" /> and as a group in <Ref to="foundations/groups" />. This time we look at the decision
	itself. Take a group, choose a subgroup, and declare everything in it to be zero. What survives is a new group, called a
	<em>quotient</em>, and homology is one of these.
</p>

<p>
	Beside it we build a second kind of group, which homology needs just as much: the group of <em>formal sums</em>, the
	algebra of inventories. Put the two together, and you can describe every group that the homology of a finite shape will
	ever produce.
</p>

<p>
	We go slowly. First we shift a subgroup about; its shifted copies are called <em>cosets</em>. Then we collapse each copy
	to a single point, which gives a <em>quotient group</em>, and we watch this happen to the integers, to the real line and
	to a grid of points in the plane. The <em>First Isomorphism Theorem</em> ties quotients to homomorphisms. After that come
	the inventories (<em>free abelian groups</em>), a way to build groups from rules (<em>generators and relations</em>), and a
	theorem that gives every group in this story a standard name. A first look at <em>exact sequences</em> closes the chapter.
</p>

<Ahead>
	<p>
		In <Ref to="homology/chains" /> a loop on a shape will be written as a formal sum of edges, such as \(a + b - c\),
		and there will be a homomorphism that finds the boundary of such a sum. Homology is then a quotient group, \(H_k = Z_k / B_k\):
		the cycles, with the boundaries collapsed to zero. It is the same collapse that you will perform by hand in the first
		figure. (The \(B\) is for “boundary”. The \(Z\) has nothing to do with the integers \(\Z\): it is for <em>Zyklus</em>, the German word for a cycle.)
	</p>
	<p>
		The big theorem of this chapter says what the answer can look like. Every homology group of a finite shape looks like
		\(\Z^r \oplus \Z/d_1 \oplus \dots \oplus \Z/d_k\), that is, some copies of the whole numbers and some clocks, side by side (that
		is what the sign \(\oplus\) means; we come to it below). The number \(r\) counts holes and will be called a Betti number. The
		clocks are called <em>torsion</em>, and they record twisting. The torus has none: its first homology is \(\Z^2\). The
		Klein bottle, a surface that you will glue together in <Ref to="topology/gluing" />, has one: \(\Z \oplus \Z/2\).
	</p>
</Ahead>

<!-- ─────────────────────────────────────────────────────────────────── -->
<h2 id="cosets">Shifted copies: cosets</h2>

<p>
	In this chapter every group is abelian and written additively, as announced in <Ref to="foundations/groups" hash="abelian" />.
</p>

<p>
	Suppose we want \(3\) to count as zero. Then \(6\) and \(9\) and \(-3\) must count as zero as well, because they are made of
	threes, and so must every other member of the subgroup
	\[ 3\Z = \{\dots, -6, -3, 0, 3, 6, 9, \dots\} . \]
	And \(1\) can no longer be told from \(4\), since the two differ by something that counts as zero. Which numbers become the
	same as \(1\)? Take the multiples of three and <em>shift</em> them all by one:
	\[ 1 + 3\Z = \{\dots, -5, -2, 1, 4, 7, 10, \dots\} . \]
	These are the numbers that leave remainder \(1\) when divided by three. Shift by \(2\) instead and you get
	\(2 + 3\Z = \{\dots, -4, -1, 2, 5, 8, \dots\}\). Shift by \(3\) and nothing new happens: \(3 + 3\Z\) is \(3\Z\)
	again. Shift by \(4\) and you are back at \(1 + 3\Z\); shift by \(-1\) and you get \(2 + 3\Z\).
</p>

<p>
	So \(3\Z\) has three different shifted copies, and together they contain every integer exactly once: each integer belongs to
	the copy named by its remainder. You know these three sets. They are the classes of congruence modulo \(3\) from
	<Ref to="foundations/equivalence" />. What is new is how we got them: by shifting one subgroup. And that works in any group.
</p>

<Definition id="def-coset" title="Coset">
	<p>
		Let \(H\) be a subgroup of an abelian group \(G\), and let \(a \in G\). The <dfn>coset</dfn> of \(H\) containing
		\(a\) is the shifted copy
		\[ a + H = \{\, a + h \;:\; h \in H \,\} . \]
		Any element of a coset is called a <dfn>representative</dfn> of it.
	</p>
</Definition>

<p>
	A coset usually has many names. \(1 + 3\Z\), \(4 + 3\Z\) and \(-5 + 3\Z\) are three names for one and the same set.
	When do two names describe the same coset? When the two representatives differ by an element of \(H\), and only then:
</p>

<Proposition id="prop-same-coset" title="When are two cosets equal?">
	<p>\(a + H = b + H\) if and only if \(a - b \in H\).</p>
</Proposition>

<Proof>
	<p>
		Suppose \(a + H = b + H\). The element \(a = a + 0\) lies in \(a + H\), hence in \(b + H\), so \(a = b + h\) for some
		\(h \in H\). Then \(a - b = h \in H\).
	</p>
	<p>
		Conversely, suppose \(a - b = h_0\) with \(h_0 \in H\). Any element of \(a + H\) has the form \(a + h = b + (h_0 +
		h)\), and \(h_0 + h \in H\) because \(H\) is a subgroup; so it lies in \(b + H\). This shows that \(a + H \subseteq b +
		H\) (read “is contained in”). Since \(b - a = -h_0\) is also in \(H\), the same argument with the roles swapped
		gives \(b + H \subseteq a + H\). So the two sets are equal.
	</p>
</Proof>

<p>
	In other words, the cosets of \(H\) are the classes of the relation <span class="nw">“\(a \sim b\)</span> when \(a - b \in H\)”, and
	this is an <Term t="equivalence-relation">equivalence relation</Term> in the sense of
	<Ref to="foundations/equivalence" />. The proof is the one given there for congruence, with \(n\Z\) replaced by
	\(H\), and each of the three requirements uses one property of a subgroup. It is
	<em>reflexive</em> because \(a - a = 0 \in H\). It is <em>symmetric</em> because if \(a - b \in H\), then its negative
	\(b - a\) is in \(H\). It is <em>transitive</em> because if \(a - b\) and \(b - c\) are in \(H\), so is their sum \(a - c\).
</p>

<p>
	Therefore the cosets form a <Term t="partition">partition</Term> of \(G\): every element lies in exactly one coset, and two
	cosets are either identical or have nothing in common.
</p>

<Intuition title="Many ways to be wrong">
	<p>
		Think of \(H\) as the set of “right answers” and sort every element of \(G\) by <em>how</em> it fails to be in
		\(H\). The multiples of three are right; the numbers in \(1 + 3\Z\) are all wrong in the same way (one too many);
		those in \(2 + 3\Z\) are wrong in another way. Tai-Danae Bradley, on her blog Math3ma, sums it up with an old
		saying: “There are many ways to be wrong, but only one way to be right!” <Cite k="bradley2016" /> The one coset
		that is right is \(H\) itself, the coset that contains \(0\).
	</p>
</Intuition>

<Warning title="Only one coset is a subgroup">
	<p>
		If \(a \notin H\), the coset \(a + H\) is <em>not</em> a subgroup: it does not even contain \(0\). (Look for \(0\) in
		\(1 + 3\Z\); you will not find it.) A shifted copy of a subgroup is a copy of the set, and the shift has moved its zero
		away.
	</p>
</Warning>

<p>
	A picture worth keeping: in the plane \(\R^2\), where points are added coordinate by coordinate, take \(H\) to be a straight line through the origin, for example all multiples of \((2, 1)\): the line through \((0,0)\) and \((2,1)\). <Ref to="prelude/addresses" hash="adding-points">Add</Ref> \((0, 3)\) to each of its points, and every point moves three steps up. You get the same line, higher. So the cosets of \(H\) are the lines <em>parallel</em> to \(H\), and every point of the plane lies on exactly one of them.
</p>

<p>
	And you have met cosets before, when they had no name yet. In <Ref to="foundations/groups" hash="injective" /> we saw that the
	elements which a homomorphism \(\varphi\) sends to the same place as \(a\) form a copy of the kernel, shifted to \(a\). That copy
	is the coset \(a + \ker\varphi\).
</p>

<h3 id="lagrange">Counting cosets: Lagrange’s theorem</h3>

<p>
	All cosets of \(H\) have the same size as \(H\). Indeed, the rule \(h \mapsto a + h\) matches the elements of \(H\)
	one for one with the elements of \(a + H\): every element of \(a + H\) is hit, and no two elements of \(H\) are sent to
	the same place (if \(a + h = a + h'\), then \(h = h'\)). For a finite group, that observation is already a theorem.
</p>

<Theorem title="Lagrange’s theorem">
	<p>
		If \(G\) is a finite group and \(H\) a subgroup, then the number of elements of \(H\) divides the number of
		elements of \(G\). More precisely, \(|G| = [G : H] \cdot |H|\), where \([G : H]\), the <dfn>index</dfn> of \(H\), is
		the number of cosets. <Cite k="judson2025" loc="Thm 6.2.2" />
	</p>
</Theorem>

<Proof>
	<p>
		The cosets cut \(G\) into \([G : H]\) pieces with no overlaps, and each piece has \(|H|\) elements.
	</p>
</Proof>

<p>
	For example, the subgroups of \(\Z/6\) found in <Ref to="foundations/groups" /> have \(1\), \(2\), \(3\) and \(6\) elements,
	all divisors of \(6\). A subgroup of \(\Z/6\) with four elements? Lagrange tells us not to bother looking. And since the order
	of an element \(a\) is the size of the subgroup \(\langle a \rangle\), it follows that
	<em>the order of every element of a finite group divides the order of the group</em>.
</p>

<History title="Older than the word “group”" people="lagrange">
	<p>
		Joseph-Louis Lagrange was born in Turin as Giuseppe Lodovico Lagrangia, and at nineteen he was a professor at the Royal
		Artillery School there. He refused to go to Berlin while Euler was there, and accepted the post when Euler left for St
		Petersburg in 1766.
	</p>
	<p>
		In Berlin, in 1770–71, he met this theorem. He was studying why the known formulas for equations of
		degree three and four work, and whether anything like them could work in degree five. In his version it says: take an
		expression built from the \(n\) roots of an equation, and shuffle the roots in all possible ways (there are <Ref to="prelude/remainders" hash="factorial">\(n! = 1 \cdot 2 \cdots n\)</Ref> of them); then the number of
		different values it takes divides \(n!\) <Cite k="roth2001" />. Nobody spoke of groups yet.
	</p>
</History>

<!-- ─────────────────────────────────────────────────────────────────── -->
<h2 id="quotient-groups">Collapsing each coset to a point: quotient groups</h2>

<p>
	You have taken the next step once before. In <Ref to="foundations/equivalence" /> you sealed each pile in an envelope and
	from then on treated the envelope as one thing. Then you checked that the envelopes of \(\Z/n\) can be added. Now we do the same
	with the cosets of <em>any</em> subgroup.
</p>

<p>
	So stop looking at the individual integers. Look at the three cosets \(3\Z\), \(1 + 3\Z\) and \(2 + 3\Z\), and treat each of
	them as <em>a single object</em>: one dot, standing for the whole infinite pile of integers in it. Can we add these dots?
	(This is the step that students find hardest, as you may remember <Cite k="dubinsky1994" />. The best cure is to take it with
	your own hands.)
</p>

<Figure num="1.4.1" title="Collapse the cosets" hint="Choose a stage · tap two integers (or two dots) to add">
	<CosetCollapse />
	{#snippet caption()}
		Stage 1: the integers, coloured by their coset of \(n\Z\); the gold hops run through \(n\Z\) itself. Stage 2: sorted into
		rows, one row for each coset. Stage 3: each row collapses to a single dot, and these \(n\) dots <em>are</em> the group
		\(\Z/n\Z\). In stage 2, tap a representative \(a\) of one row and a representative \(b\) of another, and see in which row
		\(a + b\) lies. Then try other representatives of the same two rows.
	{/snippet}
</Figure>

<p>
	If you played with stage 2, you have found the rule for adding cosets: pick a representative of each, add the
	representatives, and take the coset of the result.
	\[ (a + H) + (b + H) = (a + b) + H . \]
	But there is a worry, and it is not a small one. A coset has many representatives. If somebody else picked different
	representatives of the same two cosets, would they get the same answer? If not, the “rule” would not be a rule at
	all. This is the old question of being <Term t="well-defined">well defined</Term>, from
	<Ref to="foundations/equivalence" />.
</p>

<p>
	Take \(H = 3\Z\) in \(\Z\). The coset \(1 + 3\Z\) is also \(4 + 3\Z\), and \(2 + 3\Z\) is also \(5 + 3\Z\). The first pair of names
	gives \(1 + 2 = 3\); the second pair gives \(4 + 5 = 9\). Two different numbers, but they lie in the same coset. Lucky? No:
</p>

<Proposition id="prop-well-defined" title="Adding cosets is well defined">
	<p>
		If \(a + H = a' + H\) and \(b + H = b' + H\), then \((a + b) + H = (a' + b') + H\).
	</p>
</Proposition>

<Proof>
	<p>
		By the proposition on equal cosets, \(a - a' \in H\) and \(b - b' \in H\). Their sum is in \(H\) too, because \(H\)
		is a subgroup. Rearranging (which is allowed because \(G\) is abelian),
		\[ (a - a') + (b - b') = (a + b) - (a' + b') , \]
		so \((a + b) - (a' + b') \in H\), and by the same proposition \((a + b) + H = (a' + b') + H\).
	</p>
</Proof>

<Definition id="def-quotient" title="Quotient group">
	<p>
		Let \(H\) be a subgroup of an abelian group \(G\). The <dfn>quotient group</dfn> \(G/H\) (read <span class="nw">“\(G\)</span> mod \(H\)” or
		<span class="nw">“\(G\)</span> modulo \(H\)”) is the set of cosets of \(H\), with the addition
		\[ (a + H) + (b + H) = (a + b) + H . \]
		Its zero is the coset \(0 + H = H\), and the negative of \(a + H\) is \(-a + H\). The function
		\[ q\colon G \to G/H, \qquad q(a) = a + H , \]
		which sends each element to its coset, is called the <dfn>quotient homomorphism</dfn>.
	</p>
</Definition>

<p>
	Let us make sure that this really is a group. The addition is well defined, as we have just seen. It is associative and
	commutative because the addition of \(G\) is. The coset \(H\) is the zero, since \(H + (a + H) = (0 + a) + H = a + H\). And every
	coset has a negative, since \((a + H) + (-a + H) = 0 + H\).
</p>

<p>
	The quotient homomorphism deserves its name, because \(q(a + b) = (a + b) + H = q(a) + q(b)\). It is surjective: every coset is
	the coset of something. And its kernel is \(H\) itself, since \(q(a) = H\) means \(a + H = 0 + H\), which means \(a \in H\).
</p>

<KeyIdea title="A quotient declares a subgroup to be zero">
	<p>
		In \(G/H\), an element \(a\) becomes zero if and only if \(a \in H\). Two elements become equal if and only if they
		differ by an element of \(H\). So passing from \(G\) to \(G/H\) means: <em>keep the addition, but declare
		everything in \(H\) to be zero</em>. Clock arithmetic \(\Z/n\Z\) is the integers with every multiple of \(n\)
		declared zero. Homology will be cycles with every boundary declared zero.
	</p>
	<p>
		This is the first of the book’s four ideas, <em>declaring different things the same</em>, now for groups: we may still add
		after we have declared.
	</p>
</KeyIdea>

<h3 id="three-views">Three ways to look at \(\Z/n\Z\)</h3>

<p>
	With \(G = \Z\) and \(H = n\Z\), the quotient \(\Z/n\Z\) is our clock arithmetic \(\Z/n\). (We will prove in a moment that the two
	are isomorphic, but you can already see it in Figure 1.4.1.) Beside the envelopes of <Ref to="foundations/equivalence" />, here
	are three pictures of its elements. Daniel Siebert and Steven Williams described them when they studied how
	students understand \(\Z/n\) <Cite k="siebert-williams2003" />. All three are correct, and it pays to be able to
	switch between them.
</p>

<ol>
	<li>
		<strong>An element is an infinite set.</strong> The element we call \(2\) in \(\Z/5\Z\) is
		\(\{\dots, -8, -3, 2, 7, 12, \dots\}\). This picture explains <em>why</em> the addition rule is what it is: add
		any member of one set to any member of another, and every sum lands in the same set.
	</li>
	<li>
		<strong>An element is a shifted copy of the subgroup.</strong> The same element is \(2 + 5\Z\), “the multiples
		of five, moved two steps to the right”. This is the picture used in proofs: shift by \(a\), then by \(b\), and you
		have shifted by \(a + b\).
	</li>
	<li>
		<strong>An element is named by a representative.</strong> We write <span class="nw">“\(2\)”</span> and compute with names:
		\(3 + 4 = 7 = 2\). This is the picture for fast arithmetic. It is safe <em>because</em> addition of cosets is well
		defined: any names give the same answer.
	</li>
</ol>

<p>
	In every picture the element is <em>one</em> thing. In Figure 1.4.1, after the collapse, the whole infinite set is a
	single dot, and \(\Z/5\Z\) has five of them.
</p>

<Warning title="A quotient is not a subgroup">
	<p>
		Keith Conrad puts it bluntly in his notes on quotient groups: “Don’t confuse quotient groups and subgroups!”
		<Cite k="conrad-quotients" loc="§3" /> The names \(0, 1, \dots, n - 1\) are integers, but \(\Z/n\Z\) does not sit inside
		\(\Z\). On a 12-hour clock \(7 + 8\) is \(3\); in \(\Z\) it is \(15\). And in \(\Z/n\Z\) every element has finite order, while in
		\(\Z\) only \(0\) has.
	</p>
	<p>
		A subgroup is a <em>part</em> of a group. A quotient is the <em>whole</em> group, collapsed.
	</p>
</Warning>

<Remark title="What changes for non-abelian groups">
	<p>
		The proof that adding cosets is well defined used commutativity, in the rearranging step. For non-abelian groups the
		same construction works only for special subgroups, called <em>normal</em> subgroups. Homology lives in the abelian world,
		so we shall need them only twice, in passing: in <Ref to="topology/homotopy" /> and in <Ref to="homology/invariance" />. Conrad’s notes and Judson’s
		book, both listed under further reading, tell the general story.
	</p>
</Remark>

<h3 id="circle">The real line wrapped into a circle</h3>

<p>
	You have already wound the real line into a circle, in <Ref to="foundations/equivalence" hash="gluing" />: two numbers became
	one point when they differed by a whole number. In our new words, the points of that circle are the cosets of \(\Z\) in \(\R\).
	The numbers \(0.3\), \(1.3\), \(2.3\) and \(-0.7\) all belong to the coset \(0.3 + \Z\). And \(0.99\) and \(0.01\), which look far apart,
	name two points only \(0.02\) of a turn from each other: add \(0.02\) to the first and you get \(1.01\), which lies in \(0.01 + \Z\).
</p>

<Figure num="1.4.2" title="ℝ/ℤ is a circle" hint="Press play or scrub · move the coset · drag to rotate">
	<CircleQuotient3D />
	{#snippet caption()}
		The real line, with the integers marked in teal and one coset \(t_0 + \Z\) in gold, coils into a spring whose every
		turn has length \(1\), and then flattens. Every gold bead ends on the same point, and every teal bead on another:
		each coset of \(\Z\) has become a single point of a circle.
	{/snippet}
</Figure>

<p>
	What the new words give us, and the picture alone did not, is that the points of the circle can now be <em>added</em>. Adding
	in \(\R/\Z\) is adding fractions of a turn. For instance \(0.7 + 0.5 = 1.2\), which lies in the coset \(0.2 + \Z\): seven tenths
	of a turn and then half a turn leave you a fifth of a turn from where you started. So \(\R/\Z\) is not only a circle, it is a
	group, the <dfn>circle group</dfn>.
</p>

<p>
	Conrad’s sentence at the top of this chapter uses the same circle with a different circumference, \(\R/2\pi\Z\): the real
	numbers with multiples of \(2\pi\) declared zero. That is how angles behave when they are measured in <Ref to="prelude/circle" hash="radians">radians</Ref>, where a full turn
	is \(2\pi\), the length of a circle of radius \(1\).
</p>

<h3 id="lattice-quotients">Collapsing a lattice</h3>

<p>
	For a two-dimensional example, take \(G = \Z^2\), the points of the plane whose two coordinates are integers, added
	coordinate by coordinate: \((1, 2) + (3, -1) = (4, 1)\). This is the <dfn>integer lattice</dfn>. For \(H\), take all
	integer combinations of two vectors (arrows that start at the origin), \(v = (2, 1)\) and \(w = (1, 2)\):
	\[ H = \langle v, w \rangle = \{\, m\,(2, 1) + n\,(1, 2) \;:\; m, n \in \Z \,\} . \]
	(An arrow is a walk: \(2v + w\) means walk \(v\) twice and then \(w\), and in numbers \(2\,(2, 1) + (1, 2) = (5, 4)\).) How many cosets does \(H\) have, and what group is \(\Z^2/H\)? Count the colours in the figure before you read on.
</p>

<Figure num="1.4.3" title="Collapsing a lattice" hint="Drag the tips of v and w · or tap points · try the presets">
	<LatticeQuotient />
	{#snippet caption()}
		Every lattice point is coloured by its coset of \(H\); the points of \(H\) itself are the large glowing ones. The
		shaded tile spanned by \(v\) and \(w\) owns one point of each colour, the ringed ones, and its area is the number of
		cosets. The small picture shows the quotient itself, one dot for each coset. Drag the
		vectors until they line up, and suddenly there are infinitely many cosets: the quotient now contains
		a copy of \(\Z\).
	{/snippet}
</Figure>

<p>
	With \(v = (2, 1)\) and \(w = (1, 2)\) there are three colours. And \(3\) is also the area of the shaded tile, the parallelogram
	with corners \(0, v, v + w, w\). (To check that, put the tile into a box of \(3 \times 3\) unit squares. Outside the tile there remain four triangles of area \(1\), each of them half of a \(2 \times 1\) rectangle, and two unit squares: \(6\) together, and \(9 - 6 = 3\).) There is a formula for such areas. Write the two vectors as the columns of a small table of
	numbers, a <em>matrix</em>, multiply crosswise and subtract:
	\[ \det\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix} = 2 \cdot 2 - 1 \cdot 1 = 3 . \]
	In general the <Term t="determinant">determinant</Term> \(\det\begin{pmatrix} p & q \\ r & s \end{pmatrix} = ps - qr\)
	is the area of the parallelogram spanned by the two columns, with a minus sign in front when the second column lies clockwise
	from the first. <Ref to="foundations/linear-algebra" /> shows why. Here we need only the \(3\), and the box has already given us that.
</p>

<p>
	Why should the number of cosets be the area? Slide copies of the shaded tile until they cover the plane. (A point on a border
	touches several tiles; let it belong to just one of them, by a fixed rule.) Sliding from one tile to the next means
	adding an element of \(H\), and that never changes a colour. So every tile shows the same colours, and that means all of them. Can
	a colour show up twice in one tile? No: two points of one colour are whole steps of \(v\) and \(w\) apart, and a whole step always leads out of one tile and into another. So every tile shows every colour once, and <em>there are as many cosets as points in a tile</em>.
</p>

<p>
	Now count points. A big region of area \(A\) holds about \(A\) lattice points, one for each unit square, and about \(A/3\) tiles.
	So there are three points to each tile. (“About” takes care of the untidy rim: the bigger the region, the less the rim matters. And all tiles are shifted copies of one another, so each holds the same whole number of points.) And that makes three cosets.
</p>

<p>
	Which group has three elements? Take an element \(a\) that is not zero. By Lagrange its order divides \(3\), so it is \(3\), and
	\(0\), \(a\), \(2a\) are the whole group: the three hours of a small clock. So
	\[ \Z^2 / \langle (2,1), (1,2) \rangle \;\cong\; \Z/3 . \]
</p>

<p>
	Other tiles give other groups. With \(v = (2, 0)\) and \(w = (0, 2)\) there are four cosets, and they form a group that we shall
	soon call \(\Z/2 \oplus \Z/2\). With \(v = (2, 0)\) and \(w = (0, 3)\) there are six, and they form \(\Z/6\). When the determinant is
	zero the tile is squashed flat, and there are infinitely many cosets. How to find the name of the quotient in general is a
	question for the sections on direct sums and on generators and relations; the figure already uses the method.
</p>

<!-- ─────────────────────────────────────────────────────────────────── -->
<h2 id="first-isomorphism">The First Isomorphism Theorem</h2>

<p>
	Quotients and homomorphisms come in pairs. Every quotient brings a homomorphism with it, \(q\colon G \to G/H\), whose kernel is
	\(H\). And every homomorphism \(\varphi\) brings a quotient. Put two elements into one pile when \(\varphi\) sends them to the same
	place: these piles are the cosets of the kernel, \(a + \ker\varphi\).
</p>

<p>
	In the last exercise of <Ref to="foundations/equivalence" /> you did this for functions between sets. The “same output” piles
	of a function match its outputs, one pile to one output. For groups the match also respects addition. That is the whole theorem.
</p>

<Theorem id="thm-first-iso" title="First Isomorphism Theorem">
	<p>
		Let \(\varphi\colon G \to H\) be a homomorphism of abelian groups. (Here \(H\) is any abelian group, not a subgroup of
		\(G\).) Then the rule
		\[ \bar\varphi(a + \ker\varphi) = \varphi(a) \]
		is a well-defined isomorphism \(\bar\varphi\colon G/\ker\varphi \to \im\varphi\). In short,
		\[ G/\ker\varphi \;\cong\; \im\varphi . \]
		<Cite k="judson2025" loc="Thm 11.2.1" />
	</p>
</Theorem>

<p>
	(The bar in \(\bar\varphi\), read “phi bar”, marks the new map that \(\varphi\) gives us on the quotient.) Before the
	proof, watch it happen.
</p>

<Figure num="1.4.4" title="The First Isomorphism Theorem" hint="Step through · choose k">
	<FirstIsoTheorem />
	{#snippet caption()}
		The homomorphism \(\varphi(x) = kx\) on \(\Z/12\). Colour each element by where it lands; elements of the same colour
		form a coset of the kernel (gold). Pile each coset above the point it lands on, collapse each pile to one dot, and
		what remains matches the image, one dot to one point. Collapse what \(\varphi\) cannot see, and what
		remains is what it reaches.
	{/snippet}
</Figure>

<Proof>
	<p>Write \(K = \ker\varphi\). There are four things to check.</p>
	<p>
		<em>Well defined.</em> A coset has many representatives, so we must check that \(\varphi(a)\) does not depend on
		which one we use. If \(a + K = a' + K\), then \(a - a' \in K\), so \(\varphi(a) - \varphi(a') = \varphi(a - a') =
		0\), that is, \(\varphi(a) = \varphi(a')\).
	</p>
	<p>
		<em>A homomorphism.</em> \[ \begin{aligned}
			&\bar\varphi\big((a + K) + (b + K)\big) \\
			&\qquad = \bar\varphi\big((a + b) + K\big) = \varphi(a + b) \\
			&\qquad = \varphi(a) + \varphi(b) \\
			&\qquad = \bar\varphi(a + K) + \bar\varphi(b + K) .
		\end{aligned} \]
	</p>
	<p>
		<em>Injective.</em> By the theorem of <Ref to="foundations/groups" hash="injective" />, it is enough to show that the
		kernel of \(\bar\varphi\) contains only the zero of \(G/K\). If \(\bar\varphi(a + K) = 0\), then \(\varphi(a) = 0\),
		so \(a \in K\), so \(a + K = K\), which is the zero of \(G/K\).
	</p>
	<p>
		<em>Onto the image.</em> Every element of \(\im\varphi\) has the form \(\varphi(a) = \bar\varphi(a + K)\).
	</p>
</Proof>

<Example title="The theorem at work">
	<ul>
		<li>
			Reduction \(\Z \to \Z/n\) (the clock reading) has kernel \(n\Z\) and its image is everything, so \(\Z/n\Z \cong \Z/n\).
			This is the promised proof that the quotient of Figure 1.4.1 <em>is</em> clock arithmetic.
		</li>
		<li>
			You know that every cyclic group is a clock, or \(\Z\) itself. The theorem proves it in one breath. If \(a\) generates \(G\), then \(k \mapsto ka\) is a homomorphism from \(\Z\)
			onto \(G\). Its kernel is a subgroup of \(\Z\), so it is \(n\Z\) for some \(n \ge 0\), as we saw in
			<Ref to="foundations/groups" hash="subgroups-of-z" />. Hence \(G \cong \Z/n\), or \(G \cong \Z\) if \(n = 0\).
		</li>
		<li>
			The map \(\Z^2 \to \Z\), \((a, b) \mapsto a - b\), is a homomorphism. Its kernel is the diagonal, \(\{(t, t) : t \in \Z\} =
			\langle (1, 1) \rangle\), and its image is all of \(\Z\) (the point \((m, 0)\) goes to \(m\)). So
			\(\Z^2 / \langle (1, 1) \rangle \cong \Z\): collapse every diagonal line of the lattice to a point, and what is left is a copy
			of the number line.
		</li>
		<li>
			Doubling on a 6-hour clock, \(\varphi(x) = 2x\), has kernel \(\{0, 3\}\) and image \(\{0, 2, 4\}\). So
			\((\Z/6)/\{0, 3\} \cong \{0, 2, 4\} \cong \Z/3\).
		</li>
	</ul>
</Example>

<Corollary title="Counting">
	<p>
		If \(G\) is finite and \(\varphi\colon G \to H\) is a homomorphism, then \(|G| = |\ker\varphi| \cdot
		|\im\varphi|\).
	</p>
</Corollary>

<p>
	By Lagrange, \(|G/\ker\varphi| = |G| / |\ker\varphi|\), and by the theorem this is \(|\im\varphi|\). It is the
	pattern you noticed in Figure 1.3.7. Vector spaces have a counterpart, with dimensions in place of sizes and a sum in place of
	the product. It is called rank–nullity, you will meet it in <Ref to="foundations/linear-algebra" />, and one day it will let us
	compute the Euler characteristic from homology.
</p>

<p>
	Look back at the proof once more. Its first two steps used only one thing about \(K\): that \(\varphi\) sends all of it to zero.
	So they work for any such subgroup, not only for the whole kernel. This gives us a rule that we shall use again and again.
</p>

<Proposition id="prop-out-of-quotient" title="Homomorphisms out of a quotient">
	<p>
		Let \(H\) be a subgroup of an abelian group \(G\), and let \(\varphi\colon G \to A\) be a homomorphism that sends every element of
		\(H\) to zero. Then
		\[ \bar\varphi\colon G/H \to A, \qquad \bar\varphi(a + H) = \varphi(a) , \]
		is a well-defined homomorphism. Every homomorphism out of \(G/H\) arises in this way, from exactly one \(\varphi\).
	</p>
</Proposition>

<p>
	The last sentence is quickly checked: if \(\psi\) is a homomorphism out of \(G/H\), then \(\varphi\) can only be “first \(q\), then
	\(\psi\)”, and that does send \(H\) to zero. So <em>a homomorphism out of \(G/H\) is the same thing as a homomorphism out of \(G\)
	that sends \(H\) to zero</em>. It is the theorem on
	<Ref to="foundations/equivalence" hash="thm-descent">functions out of a quotient</Ref>, now for groups.
</p>

<p>
	For example, does “the remainder after division by \(4\)” make sense on a 12-hour clock? Yes, because \(12\) leaves remainder
	\(0\), and then so do all multiples of \(12\). The remainder after division by \(5\) does not, because \(12\) leaves \(2\): noon would
	have to be \(0\) and \(2\) at the same time. With this rule a map between shapes will become a map between their homology groups, in
	<Ref to="homology/invariance" />.
</p>

<!-- ─────────────────────────────────────────────────────────────────── -->
<h2 id="direct-sums">Side by side: direct sums</h2>

<p>
	Quotients cut groups down. Now we build them up, and the simplest way to do that is to put two groups side by side.
</p>

<Definition title="Direct sum">
	<p>
		The <dfn>direct sum</dfn> \(G \oplus H\) (read <span class="nw">“\(G\)</span> direct sum \(H\)”, or <span class="nw">“\(G\)</span> plus \(H\)”) of two abelian groups
		is the set of pairs \((g, h)\) with \(g \in G\) and \(h \in H\), added coordinate by coordinate:
		\[ (g, h) + (g', h') = (g + g', \; h + h') . \]
		Similarly for more than two groups; we write \(\Z^n\) for \(\Z \oplus \Z \oplus \dots \oplus \Z\) (\(n\) copies).
	</p>
</Definition>

<p>
	Think of two dials that turn independently. The first coordinate lives on one dial, the second on the other, and an
	addition turns each dial by its own amount. The zero of \(G \oplus H\) is \((0, 0)\), and \(-(g, h) = (-g, -h)\). Some examples:
</p>

<ul>
	<li>\(\Z \oplus \Z = \Z^2\) is the integer lattice of Figure 1.4.3.</li>
	<li>
		\(\Z/2 \oplus \Z/2\) has four elements, \((0,0), (1,0), (0,1), (1,1)\), and each of them added to itself gives
		\((0,0)\). It is the group of symmetries of a rectangle from <Ref to="foundations/groups" hash="isomorphism" />, with
		\(h \mapsto (1, 0)\), \(v \mapsto (0, 1)\), \(t \mapsto (1, 1)\).
	</li>
	<li>
		\(\Z \oplus \Z/2\) is like a ladder with two rails. Each rail carries a copy of the integers; adding \((0, 1)\)
		hops to the other rail, and hopping twice brings you back.
	</li>
</ul>

<p>
	What is the order of a pair? The multiple \(k\cdot(g, h)\) is zero when \(kg = 0\) and \(kh =
	0\), both at once. So, when \(g\) and \(h\) have finite order, the order of \((g, h)\) is the smallest positive number that is a
	multiple of both orders. It is called their <dfn>least common multiple</dfn>, written \(\operatorname{lcm}\). For instance, in
	\(\Z/4 \oplus \Z/6\) the element \((1, 1)\) has order \(\operatorname{lcm}(4, 6) = 12\).
</p>

<h3 id="crt">When are two clocks one clock?</h3>

<p>
	Here is a puzzle that shows why we must be careful with names. Both \(\Z/2 \oplus \Z/3\) and \(\Z/6\) have six
	elements. Are they the same group? And \(\Z/2 \oplus \Z/2\) and \(\Z/4\), with four elements each?
</p>

<Figure num="1.4.5" title="Two clocks ticking together" hint="Step or play · change m and n">
	<GearsCRT />
	{#snippet caption()}
		Each step adds \((1, 1)\): both hands advance one hour. The grid has one cell for each pair of hours, and the
		number in a cell is the step that reached it. A walk that leaves the grid on one side comes back on the opposite side, as on a
		torus. With \(m = 2\) and \(n = 3\) the walk visits all six cells before coming home, so \((1,1)\) generates
		everything. With \(m = n = 2\) it comes home after two steps, having seen only half the cells.
	{/snippet}
</Figure>

<Theorem title="When ℤ/m ⊕ ℤ/n is cyclic">
	<p>
		\(\Z/m \oplus \Z/n \cong \Z/mn\) if and only if \(\gcd(m, n) = 1\).
		<Cite k="judson2025" loc="Thm 9.2.9" />
	</p>
</Theorem>

<Proof>
	<p>
		We need one fact about numbers: the greatest common divisor and the least common multiple of two numbers, multiplied together, give the product of the numbers. (For \(4\) and \(6\) that is \(2 \cdot 12 = 24\).) We have in fact proved it already. Walk along the multiples \(m, 2m, 3m, \dots\); the first that is also a multiple of \(n\) comes after \(n/\gcd(m,n)\) steps, because that is the <Ref to="foundations/groups" hash="order">order of \(m\) in \(\Z/n\)</Ref>. So the least common multiple is \(mn/\gcd(m,n)\).
	</p>
	<p>
		The element \((1, 1)\) has order \(\operatorname{lcm}(m, n)\). If \(\gcd(m, n) = 1\), then \(\operatorname{lcm}(m,
		n) = mn\), the number of elements of the group. So the first \(mn\) multiples of \((1, 1)\) are all different and fill the
		whole group, which is therefore cyclic of order \(mn\), that is, isomorphic to \(\Z/mn\).
	</p>
	<p>
		If \(\gcd(m, n) = d > 1\), then \(L = \operatorname{lcm}(m, n) = mn/d\) is smaller than \(mn\). Every element
		\((a, b)\) satisfies \(L\cdot(a, b) = (La, Lb) = (0, 0)\), because \(L\) is a multiple of both \(m\) and \(n\). So
		every element has order at most \(L < mn\), and none can generate the group. Since \(\Z/mn\) <em>does</em> have an
		element of order \(mn\), the two groups are not isomorphic.
	</p>
</Proof>

<p>
	So \(\Z/2 \oplus \Z/3 \cong \Z/6\) and \(\Z/3 \oplus \Z/4 \cong \Z/12\), while \(\Z/2 \oplus \Z/2 \not\cong \Z/4\)
	and \(\Z/2 \oplus \Z/4 \not\cong \Z/8\). One group can go by very different names, and one day we shall want a standard name for
	each.
</p>

<History title="The Chinese remainder theorem">
	<p>
		Master Sun, Sunzi in Chinese, gave his name to the <em>Sunzi suanjing</em> (“Master Sun’s Mathematical Manual”), written some
		time between the third and fifth centuries. Problem 26 of its third chapter asks for a number of things that leave
		2 over when counted in threes, 3 over when counted in fives, and 2 over when counted in sevens
		<Cite k="lam-ang2004" />. Our theorem on two clocks is a form of the <em>Chinese remainder theorem</em>, whose name recalls this
		puzzle.
	</p>
	<p>
		In our language, the puzzle asks for the element of \(\Z/105\) that corresponds to \((2, 3, 2)\) in \(\Z/3 \oplus \Z/5
		\oplus \Z/7\). Master Sun’s answer is 23. Since no two of \(3\), \(5\) and \(7\) share a factor, it is the only answer below \(105\).
	</p>
	<p>
		A full grid in Figure 1.4.5 is a table of such answers. With \(m = 3\) and \(n = 5\), the cell in row \(2\) and column \(3\)
		holds the number \(8\), the only one below \(15\) that leaves \(2\) over in threes and \(3\) over in fives.
	</p>
</History>

<!-- ─────────────────────────────────────────────────────────────────── -->
<h2 id="free-abelian-groups">Formal sums: free abelian groups</h2>

<p>
	Imagine a market stall that sells apples, bananas and cherries. At the end of the day the stallholder writes down
	what changed hands: “two apples sold, four bananas sold, one cherry returned”. A compact way to write this is
	\[ 2a + 4b - c , \]
	where the letters are <em>names</em> of the three kinds of fruit, not numbers. This is a <dfn>formal sum</dfn>. It is
	“formal” because nobody works it out: \(a + b\) does not simplify to anything, it only records one apple and one
	banana. (The fruit stand is borrowed from Michael Postol’s notes, listed under further reading.)
</p>

<p>Formal sums obey the arithmetic of inventories:</p>

<ul>
	<li>
		They are added and subtracted kind by kind, as in \({(2a + 4b - c)} + {(a - 4b + 3c)} = 3a + 2c\). The bananas have cancelled,
		and a term with coefficient \(0\) is not written.
	</li>
	<li>The empty inventory, with every coefficient zero, is written \(0\).</li>
	<li>Negative coefficients are debts, and every inventory can be cancelled by its negative.</li>
	<li>The order in which the items are listed never matters.</li>
</ul>

<p>In other words, inventories form an abelian group.</p>

<Definition id="def-free" title="Free abelian group">
	<p>
		Let \(S\) be a finite set of symbols. The <dfn>free abelian group</dfn> on \(S\), written \(\Z[S]\), is the set of
		formal sums
		\[ n_1 s_1 + n_2 s_2 + \dots + n_k s_k \qquad (s_i \in S,\ n_i \in \Z), \]
		added coefficient by coefficient. Two formal sums are equal if and only if every symbol has the same coefficient in
		both.
	</p>
</Definition>

<p>
	Formal sums are the third of the book’s four ideas: <em>lists of pieces that can be added</em>. (The first was the
	quotient, the second the kernel and image of a homomorphism.) They look harmless. But in Part III we shall put
	edges and triangles in place of apples and bananas, and from then on we can calculate with the pieces of a shape.
</p>

<p>
	If \(S = \{a, b, c\}\), then \(\Z[S]\) is \(\Z^3\) with names attached. The formal sum \(2a - b + 3c\) corresponds to the
	triple of coefficients \((2, -1, 3)\), and adding formal sums is adding triples. The names matter to us, because they will be
	the pieces of a shape. In the next figure the three symbols are the three edges of a triangle, each with a chosen direction.
</p>

<Figure num="1.4.6" title="Inventories of edges" hint="Step the coefficients · choose + or − · try the presets">
	<InventoryCalculator />
	{#snippet caption()}
		The symbols \(a, b, c\) are the edges of a triangle, each with an arrow. A coefficient is drawn as the thickness of
		an edge, and a negative coefficient reverses its arrow. Sums are computed coefficient by coefficient; edges with
		coefficient zero are dashed. Try the preset “around the triangle”.
	{/snippet}
</Figure>

<p>
	Look at \(a + b - c\) in the figure. It records a walk once around the triangle: along \(a\), along \(b\), and then back along
	\(c\) against its arrow, which is what the minus sign says. And \(2{(a + b - c)}\) goes around twice. This is how
	<Ref to="homology/chains" /> will write down a loop on a shape. Formal sums of edges will be called <em>chains</em>, and those that
	close up, like this one, <em>cycles</em>.
</p>

<h3 id="bases">Bases and rank</h3>

<p>
	The symbols \(a, b, c\) have a special property: every element of \(\Z[a, b, c]\) can be written as an integer
	combination of them in <em>exactly one</em> way. They are not the only building blocks with that property, and when
	we compute homology we will often trade one set of building blocks for a more convenient one. So the property needs
	a name.
</p>

<Definition title="Basis and rank">
	<p>
		A <dfn>basis</dfn> of an abelian group \(F\) is a set of elements \(e_1, \dots, e_r\) such that every element of
		\(F\) can be written as \(n_1 e_1 + \dots + n_r e_r\) with integers \(n_i\), in exactly one way. A group with a
		finite basis is called <em>free</em>, and the number of elements of a basis is its <dfn>rank</dfn>.
	</p>
</Definition>

<p>
	Take \(\Z[a, b]\). The pair \(\{a, b\}\) is a basis, of course. So is \(\{a, a + b\}\): any element \(pa + qb\) equals
	\((p - q)\,a + q\,(a + b)\), and it can be written in no other way. But \(\{2a, b\}\) is not a basis. You cannot reach \(a\)
	itself, because \(n \cdot 2a + m b = a\) would need \(2n = 1\). And \(\{a, b, a + b\}\) is not a basis either. It reaches
	everything, but \(a + b\) can be written in two ways, as \(1 \cdot (a + b)\) or as \(1 \cdot a + 1 \cdot b\).
</p>

<Warning title="No dividing allowed">
	<p>
		In the next chapter, where fractions are allowed, \(\{2a, b\}\) will be a perfectly good basis: to reach \(a\), take half of
		\(2a\). Over the integers you may not divide, and this one restriction is where everything interesting in this chapter comes
		from, clocks and torsion included.
	</p>
</Warning>

<p>
	Is the rank well defined? Could one free group have bases of different sizes? No: every basis of \(\Z^r\) has
	\(r\) elements. Here is a short reason. Let \(e_1, \dots, e_r\) be a basis of \(F\), and declare all doubles \(2x\) to be zero, that
	is, form the quotient \(F/2F\). In it, only the parity of each coefficient of \(n_1 e_1 + \dots + n_r e_r\) still matters. That is
	two choices for each of the \(r\) coefficients, so \(F/2F\) has \(2^r\) elements. But \(F/2F\) was defined without mentioning any
	basis. So \(2^r\), and with it \(r\), cannot depend on the basis.
</p>

<p>
	(The trivial group counts as free too: its basis is empty, and its rank is \(0\).)
</p>

<h3 id="linearity">Defining a homomorphism on a basis</h3>

<p>
	Why are free abelian groups so useful? Because it is very easy to define homomorphisms out of them.
</p>

<Proposition title="Homomorphisms are decided by a basis">
	<p>
		Let \(F\) be free with basis \(e_1, \dots, e_r\), and let \(G\) be any abelian group. For <em>any</em> choice of
		elements \(g_1, \dots, g_r\) of \(G\) there is exactly one homomorphism \(\varphi\colon F \to G\) with
		\(\varphi(e_i) = g_i\), namely
		\[ \varphi(n_1 e_1 + \dots + n_r e_r) = n_1 g_1 + \dots + n_r g_r . \]
	</p>
</Proposition>

<p>
	This is well defined because each element of \(F\) has exactly one expression in the basis, and it respects addition
	because coefficients add. In words: <em>say where each basis element goes, and the rest is forced</em>. The boundary map of
	homology is defined in this way. We shall say what the boundary of one edge or one triangle is, and the rule extends it to all
	formal sums. One of the exercises gives you a first taste.
</p>

<p>
	We now have two rules for making homomorphisms, and it helps to see them side by side. Out of a free group, you may send the
	basis anywhere you like. Out of a quotient \(G/H\), you may use any homomorphism out of \(G\), provided that it sends \(H\) to zero.
</p>

<Warning title="Free abelian is not free">
	<p>
		There is also a “free group” on the letters \(a, b\), in which \(ab\) and \(ba\) are different. It is not abelian,
		it is much bigger than \(\Z^2\), and it is the fundamental group of a figure-eight (<Ref to="topology/homotopy" />).
		Our free <em>abelian</em> group is what you get if, on top of everything, you let the letters commute.
	</p>
</Warning>

<p>
	Finally, a fact we will use without proof: <em>every subgroup of \(\Z^r\) is itself free, of rank at most \(r\)</em>.
	For example, the subgroup \(2\Z \oplus 0\) of \(\Z^2\) is free with basis \(\{(2, 0)\}\). In homology this tells us
	that the cycles and the boundaries, which are subgroups of a free abelian group of chains, are free too.
</p>

<!-- ─────────────────────────────────────────────────────────────────── -->
<h2 id="presentations">Generators and relations</h2>

<p>
	A free abelian group is built from generators that obey no rules except commutativity. To build other groups, we add
	rules. The notation
	\[ \langle\, a \mid 3a = 0 \,\rangle \]
	is read “the group generated by \(a\), subject to \(3a = 0\)”. The brackets are the ones from \(\langle a \rangle\) in
	<Ref to="foundations/groups" />; what is new is the list of rules after the bar. It means: start with all the integer multiples
	of a symbol \(a\), and impose the single rule \(3a = 0\) together with everything that follows from it (\(6a = 0\), \(4a = a\), and
	so on), but nothing more. The result has the three elements \(0, a, 2a\): it is \(\Z/3\). Think of generators as Lego bricks
	and of relations as the rules about which constructions count as “nothing”.
</p>

<ul>
	<li>\(\langle\, a, b \mid 2a = 0 \,\rangle \cong \Z/2 \oplus \Z\): \(a\) comes back to zero when doubled, and \(b\) is free. (Why a direct sum? Send \(na + mb\) to the pair \((n \bmod 2,\ m)\). This reaches all of \(\Z/2 \oplus \Z\), and it sends to zero the multiples of \(2a\) and nothing else. The First Isomorphism Theorem does the rest.)</li>
	<li>\(\langle\, a, b \mid a - b = 0 \,\rangle \cong \Z\): the relation says \(a = b\), so there is really one generator.</li>
	<li>\(\langle\, a, b \mid \;\rangle \cong \Z^2\): no relations at all gives the free abelian group.</li>
</ul>

<p>
	So a relation is a formal sum that we declare to be zero. And declaring things to be zero is what a quotient does. Here the two
	halves of the chapter meet.
</p>

<Definition title="Presentation">
	<p>
		The group \(\langle\, g_1, \dots, g_m \mid r_1 = 0, \dots, r_k = 0 \,\rangle\), where each \(r_j\) is a formal sum of
		the \(g_i\), is the quotient of the free abelian group \(\Z[g_1, \dots, g_m] \cong \Z^m\) by the subgroup generated by
		\(r_1, \dots, r_k\). Such a description of a group, by generators and relations, is called a <dfn>presentation</dfn>.
	</p>
	<p>
		Writing the coefficients of each relation as a column gives an \(m \times k\)
		<dfn>relation matrix</dfn> \(A\), with one row for each generator and one column for each relation. Then the group
		is \(\Z^m\) modulo the integer combinations of the columns of \(A\).
	</p>
</Definition>

<p>
	For example, \(\langle\, a, b \mid 2a + b = 0,\ a + 2b = 0 \,\rangle\) has relation matrix
	\(\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}\). It is \(\Z^2\) modulo the integer combinations of \((2, 1)\) and \((1,
	2)\), which is the lattice quotient of Figure 1.4.3. So we already know the answer, \(\Z/3\). There we needed a picture. Here are
	two ways that need none, and the second works for any list of relations.
</p>

<p>
	<strong>By substitution.</strong> The second relation says \(a = -2b\). Substitute into the first: \(2(-2b) + b = -3b =
	0\), so \(3b = 0\). Every element can be written using \(b\) alone, and the only rule left is \(3b = 0\). So the group
	is \(\langle\, b \mid 3b = 0 \,\rangle \cong \Z/3\).
</p>

<p>
	<strong>By matrix operations.</strong> Certain changes to the relation matrix never change the group it presents:
</p>

<ul>
	<li>
		<em>Column operations</em>: swap two columns, multiply a column by \(-1\), or add an integer multiple of one column
		to another. They replace the relations by an equivalent list. Each new relation follows from the old ones and vice
		versa, so the same things are declared zero.
	</li>
	<li>
		<em>Row operations</em> of the same three kinds. They correspond to choosing new generators. For instance, take
		\(a' = a + 2b\) in place of \(a\). Then \(a = a' - 2b\), and the relation \(2a + b = 0\) turns into \(2a' - 3b = 0\). In the
		matrix, twice the row of \(a\) has been subtracted from the row of \(b\).
	</li>
</ul>

<p>
	With these operations every integer matrix can be brought to a diagonal form in which each diagonal entry divides the
	next. This is its <Term t="smith-normal-form">Smith normal form</Term>; the general recipe, and the man it is named after, are
	waiting for you in <Ref to="foundations/linear-algebra" hash="smith-normal-form" />. For our matrix: swap the two columns; subtract
	twice the first row from the second; subtract twice the first column from the second; multiply the second row by \(-1\):
	\[
		\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix} \to
		\begin{pmatrix} 1 & 2 \\ 2 & 1 \end{pmatrix} \to
		\begin{pmatrix} 1 & 2 \\ 0 & -3 \end{pmatrix} \to
		\begin{pmatrix} 1 & 0 \\ 0 & -3 \end{pmatrix} \to
		\begin{pmatrix} 1 & 0 \\ 0 & 3 \end{pmatrix} .
	\]
</p>

<p>
	A diagonal matrix is easy to read. The new generators \(a', b'\) are subject only to \(1\cdot a' = 0\) and \(3 b' =
	0\). The first relation removes \(a'\) altogether, and the second makes \(b'\) a 3-hour clock: the group is \(0 \oplus
	\Z/3 = \Z/3\).
</p>

<p>
	In general, a diagonal entry \(d \ge 1\) contributes a summand \(\Z/d\) (which is nothing at all when \(d = 1\)). A diagonal entry
	\(0\), or a generator with no diagonal entry at all, contributes a free \(\Z\).
</p>

<Figure num="1.4.7" title="From relations to a group" hint="Edit the matrix · step through · try the presets">
	<ClassificationExplorer />
	<SignNote to="homology/homology-groups">\(H_1\) is the first homology group of a shape.</SignNote>
	{#snippet caption()}
		Type any small relation matrix: one row for each generator, one column for each relation. The stepper diagonalises it by
		integer row and column operations until each diagonal entry divides the next. Every step changes the presentation and leaves
		the group alone. Then the group can be read off. The presets include the presentations that homology will
		produce for the torus, the Klein bottle and the projective plane.
	{/snippet}
</Figure>

<!-- ─────────────────────────────────────────────────────────────────── -->
<h2 id="classification">The shape of every finite answer</h2>

<p>
	We now have a method: relations in, diagonal matrix out, group read off. Two questions remain. Does it work for every group that
	homology will hand us? And does every group get only one name? We have seen that \(\Z/6\) and \(\Z/2 \oplus \Z/3\) are one group
	with two names, so the second question is a serious one.
</p>

<p>
	For the first we need a word. A group is <dfn>finitely generated</dfn> if some finite set of its elements generates it. Every
	finite group is, \(\Z^r\) is, and so is every homology group of a shape built from finitely many pieces. For such groups the
	answer to both questions is yes, provided that we insist on one thing: the size of each clock must divide the size of the next.
</p>

<Theorem id="thm-classification" title="Classification of finitely generated abelian groups">
	<p>Every finitely generated abelian group \(G\) is isomorphic to exactly one group of the form</p>
	\[ \Z^r \;\oplus\; \Z/d_1 \;\oplus\; \Z/d_2 \;\oplus\; \dots \;\oplus\; \Z/d_k , \qquad d_1 \mid d_2 \mid \dots \mid d_k , \]
	<p>
		where \(r \ge 0\) and each \(d_i \ge 2\). (There may be no \(d_i\) at all.) The vertical bar \(d_1 \mid d_2\) is read
		<span class="nw">“\(d_1\)</span> divides \(d_2\)”. The number \(r\) is the <dfn>rank</dfn> of \(G\), and \(d_1, \dots, d_k\) are its
		<dfn>invariant factors</dfn>.
	</p>
</Theorem>

<p>
	<em>Why there is such a name.</em> You have seen all the pieces. Choose generators \(g_1, \dots, g_m\) of \(G\). Sending the
	basis of \(\Z^m\) to them gives a homomorphism from \(\Z^m\) onto \(G\); call its kernel \(K\). By the First Isomorphism Theorem,
	\(G \cong \Z^m/K\). As a subgroup of \(\Z^m\), the kernel is free, with a finite basis, and that basis is a complete list of
	relations. So \(G\) has a finite relation matrix. Diagonalise it and read off the group.
</p>

<p>
	<em>Why there is only one.</em> Two different lists can never give isomorphic groups, but that needs a separate argument, which
	we will not carry out here. (Counting the elements of each finite order finds the numbers \(d_i\), and then the number of elements
	of \(G/2G\) finds \(r\).) You will find the theorem in <Cite
		k="judson2025"
		loc="Thm 13.1.10"
		text
	/>, with a proof for finite groups. It lists the clocks by prime powers instead, as \(\Z/4 \oplus \Z/3\) rather than \(\Z/12\);
	our theorem on \(\Z/m \oplus \Z/n\) turns one list into the other.
</p>

<p>
	So every finitely generated abelian group is “some free directions and some clocks”: a lattice
	\(\Z^r\) of independent infinite directions, together with a finite collection of clocks.
</p>

<Example title="Naming some groups">
	<ul>
		<li>
			There are three abelian groups with eight elements: \(\Z/8\), \(\Z/2 \oplus \Z/4\) and \(\Z/2 \oplus \Z/2 \oplus \Z/2\).
			There is one for each way of writing \(8\) as a product \(d_1 d_2 \cdots\) of factors greater than \(1\), each dividing the
			next.
		</li>
		<li>
			\(\Z/4 \oplus \Z/6\) is not in standard form (4 does not divide 6). Since \(\Z/6 \cong \Z/2 \oplus \Z/3\) and
			\(\Z/4 \oplus \Z/3 \cong \Z/12\), it is \(\Z/2 \oplus \Z/12\).
		</li>
		<li>
			Similarly \(\Z/12 \oplus \Z/18 \cong \Z/6 \oplus \Z/36\). Try both in Figure 1.4.7.
		</li>
	</ul>
</Example>

<h3 id="torsion">Torsion</h3>

<p>
	The two parts of such a name behave very differently. Add a nonzero element of \(\Z^r\) to itself again and again, and
	it marches off for ever. Do the same to an element of a clock \(\Z/d\), and it comes home to \(0\). The part that comes
	home has a name.
</p>

<Definition title="Torsion">
	<p>
		An element \(a\) of an abelian group is a <dfn>torsion element</dfn> if it has finite order, that is, if some multiple \(ka\)
		with \(k \ge 1\) is zero. The torsion elements form a subgroup, the <dfn>torsion subgroup</dfn>. A group whose only
		torsion element is \(0\) is called <dfn>torsion-free</dfn>.
	</p>
</Definition>

<p>
	(Why a subgroup? If \(ka = 0\) and \(\ell b = 0\), then \(k\ell\,(a + b) = 0\), so sums of torsion elements are torsion elements
	too. For negatives it is clear.)
</p>

<p>
	In \(\Z^r \oplus \Z/d_1 \oplus \dots \oplus \Z/d_k\), an element is torsion if and only if its \(\Z^r\) part is zero, because a nonzero list of integers, multiplied by any \(k \ge 1\), stays nonzero. So the torsion subgroup is the finite part \(\Z/d_1
	\oplus \dots \oplus \Z/d_k\), and the classification can be read as
	\[ G \;\cong\; \underbrace{\Z^r}_{\text{free part}} \;\oplus\; \underbrace{T(G)}_{\text{torsion}} . \]
	For example, in \(\Z \oplus \Z/3\) the torsion subgroup is \(0 \oplus \Z/3\) and the rank is \(1\).
</p>

<Warning title="Two cautions">
	<p>
		<strong>The rank is not the number of generators.</strong> The rank counts only the free directions. \(\Z/6\) has rank \(0\),
		and yet it needs a generator. (Matrices have a rank too, and that is a third number; see
		<Ref to="foundations/linear-algebra" />.)
	</p>
	<p>
		<strong>“Finitely generated” matters.</strong> A finitely generated torsion-free abelian group is free, by the
		classification. Without finite generation this fails. The rational numbers \(\Q\) under addition are torsion-free, but they have
		no basis: in \(\Q\) every number can be halved, and an element of a basis never can.
	</p>
</Warning>

<p>
	What is all this for? In Part III we will compute the first homology groups of some shapes. Here, on trust, are the
	answers, already in standard form. (The Klein bottle and the projective plane are surfaces that Part II will glue together.)
</p>

<div class="table-wrap">
	<table>
		<thead>
			<tr><th>Shape</th><th>First homology \(H_1\)</th><th>Rank (holes)</th><th>Torsion</th></tr>
		</thead>
		<tbody>
			<tr><td>circle</td><td>\(\Z\)</td><td>1</td><td>\(0\)</td></tr>
			<tr><td>sphere</td><td>\(0\)</td><td>0</td><td>\(0\)</td></tr>
			<tr><td>torus</td><td>\(\Z^2\)</td><td>2</td><td>\(0\)</td></tr>
			<tr><td>Klein bottle</td><td>\(\Z \oplus \Z/2\)</td><td>1</td><td>\(\Z/2\)</td></tr>
			<tr><td>projective plane</td><td>\(\Z/2\)</td><td>0</td><td>\(\Z/2\)</td></tr>
		</tbody>
	</table>
</div>

<p>
	The rank will be called the <em>Betti number</em> \(b_1\). It counts independent loops that never bound anything, however many
	times you go around them. The torsion is subtler. On the Klein bottle there is a loop that does not bound anything, but which,
	<em>travelled twice</em>, does: an element of order two, which the rank does not count. That is the \(\Z/2\). It is the trace that
	the bottle’s one-sidedness leaves in homology, and <Ref to="homology/computing" /> finds it by the very matrix steps of Figure
	1.4.7.
</p>

<History title="Why “torsion”?">
	<p>
		Henri Poincaré gave torsion its name in 1900 <Cite k="poincare1900" />. He was not thinking of clocks. He was thinking of
		shapes, and of surfaces that are twisted back onto themselves, as the Klein bottle and the projective plane are.
		<Ref to="homology/computing" /> tells the story.
	</p>
	<p>
		For Poincaré the entries \(d_1, \dots, d_k\) were just numbers, read off from a table. A quarter of a century later Emmy Noether,
		whom you met in <Ref to="prelude/shape-of-a-question" />, pointed out that such numbers describe a <em>group</em>. That is how a
		word about twisted surfaces came to live in algebra.
	</p>
</History>

<!-- ─────────────────────────────────────────────────────────────────── -->
<h2 id="exact-sequences">A first look at exact sequences</h2>

<p>
	We end with a piece of bookkeeping that will become one of the main tools of Part III. Multiply the integers by \(3\), and then take remainders on division by \(3\): \[ \Z \xrightarrow{\;\times 3\;} \Z \xrightarrow{\;\bmod 3\;} \Z/3 . \] What does the first map reach? The multiples of \(3\). What does the second one send to zero? The multiples of \(3\). The two answers agree, and we shall call such a sequence <em>exact</em> in the middle. Often several groups are linked
	in a row by homomorphisms,
	\[ A \xrightarrow{\;f\;} B \xrightarrow{\;g\;} C , \]
	and we want to compare two subgroups of the middle group: the image of \(f\), everything that \(f\) can reach,
	and the kernel of \(g\), everything that \(g\) sends to zero.
</p>

<Definition title="Exactness">
	<p>
		The sequence \(A \xrightarrow{f} B \xrightarrow{g} C\) is <dfn>exact</dfn> at \(B\) if \(\im f = \ker g\). A longer
		sequence \(\dots \to A_1 \to A_2 \to A_3 \to \dots\) is exact if it is exact at every group that has a map coming in
		and a map going out.
	</p>
</Definition>

<p>
	Read it as: <em>what \(f\) reaches is what \(g\) kills</em>. Two things are packed into the equality.
	First, \(\im f \subseteq \ker g\): everything that \(f\) reaches is killed by \(g\). In other words \(g(f(a)) = 0\) for
	all \(a\); doing \(f\) and then \(g\) gives zero. Second, \(\ker g \subseteq \im f\): nothing else is killed by \(g\).
</p>

<p>
	Two special cases are worth remembering. (Here \(0\) is the trivial group, and the maps to and from it are the only
	possible ones.)
</p>

<ul>
	<li>
		\(0 \to A \xrightarrow{f} B\) is exact at \(A\) if and only if \(f\) is <Term t="injective">injective</Term>: the image
		of the map from \(0\) is \(\{0\}\), so exactness says \(\ker f = \{0\}\).
	</li>
	<li>
		\(B \xrightarrow{g} C \to 0\) is exact at \(C\) if and only if \(g\) is <Term t="surjective">surjective</Term>: the
		map \(C \to 0\) kills everything, so exactness says \(\im g = C\).
	</li>
</ul>

<h3 id="short-exact">Short exact sequences</h3>

<Definition title="Short exact sequence">
	<p>A <dfn>short exact sequence</dfn> is an exact sequence of the form</p>
	\[ 0 \to A \xrightarrow{\;f\;} B \xrightarrow{\;g\;} C \to 0 . \]
	<p>
		Exactness at the three spots says: \(f\) is injective, \(\im f = \ker g\), and \(g\) is surjective.
	</p>
</Definition>

<p>
	By the First Isomorphism Theorem, \(C \cong B/\ker g = B/f(A)\). So a short exact sequence says: <em>\(B\) contains a
	copy of \(A\), and collapsing that copy leaves \(C\)</em>. The example to keep in mind is our clock:
	\[ 0 \to \Z \xrightarrow{\;\times n\;} \Z \xrightarrow{\;\bmod n\;} \Z/n \to 0 . \]
	Multiplying by \(n\) is injective (for \(n \neq 0\)), and its image is \(n\Z\). The kernel of reduction mod \(n\) is also
	\(n\Z\), and reduction is surjective.
</p>

<Figure num="1.4.8" title="A short exact sequence" hint="Change n">
	<SesPicture />
	{#snippet caption()}
		\(0 \to \Z \xrightarrow{\times n} \Z \xrightarrow{\bmod n} \Z/n \to 0\). The teal arrows show multiplication by
		\(n\): no two integers land together (injective). What they reach, the multiples of \(n\), is what the
		gold arrows send to \(0\). Every point of \(\Z/n\) is reached (surjective).
	{/snippet}
</Figure>

<p>
	A short exact sequence does not always determine its middle group. Both
	\[ \begin{gathered}
		0 \to \Z/2 \xrightarrow{\times 2} \Z/4 \xrightarrow{\bmod 2} \Z/2 \to 0 \\
		0 \to \Z/2 \to \Z/2 \oplus \Z/2 \to \Z/2 \to 0
	\end{gathered} \]
	are exact (in the second, the maps are \(x \mapsto (x, 0)\) and \((x, y) \mapsto y\)), yet \(\Z/4 \not\cong \Z/2
	\oplus \Z/2\). Knowing the two ends tells you the size of the middle, but not always its structure. Remember this when homology
	is assembled from pieces.
</p>

<p>
	The second sequence is of the simplest kind: the middle is the two ends side by side, \(B\cong A\oplus C\), with the obvious
	maps. Such a sequence is said to <dfn>split</dfn>.
</p>

<p>
	If \(C\) is free, every short exact sequence that ends in \(C\) splits. Here is why. (Follow it on an example if you like: \(g\colon\Z^2\to\Z\), \(g(x,y) = 2x+y\), whose kernel consists of the multiples of \((1,-2)\), with \(s(c) = (0,c)\). The element \((3,1)\) goes to \(7\), and it falls into \((0,7) + (3,-6)\).) For each basis element of \(C\) pick an
	element of \(B\) that \(g\) sends to it. By the rule for homomorphisms on a basis, these choices give a homomorphism
	\(s\colon C \to B\) with \(g(s(c)) = c\). Now every \(b\) in \(B\) falls into two parts,
	\(b = s(g(b)) + \big(b - s(g(b))\big)\). The first lies in \(s(C)\), a copy of \(C\). The second is sent to zero by \(g\), because \(g(b) - g\big(s(g(b))\big) = g(b) - g(b) = 0\), so it lies in
	\(f(A)\), the copy of \(A\). And the two copies have only \(0\) in common, because \(g(s(c)) = 0\) means \(c = 0\). So every \(b\) is a part from \(A\) plus a part from \(C\), and in one way only: two ways would differ by an element lying in both copies. That is what \(B \cong A \oplus C\) says.
</p>

<p>
	A side trip, which you may skip: the first sequence shows that \(\Z/2\), which is not free, can fail. So turn the question round.
	Suppose all we know about \(C\) is that every short exact sequence \(0 \to \Z \to B \to C \to 0\), beginning with the integers,
	splits. Must \(C\) be free? If \(C\) is finitely generated, the answer is yes, and the homology of finite shapes gives us no other
	groups. But what if it is not?
</p>

<Conjecture k="whitehead-problem">
	<p>
		The question sounds like a routine exercise about the sequences on this page. Its answer is that the usual axioms of
		mathematics cannot decide it.
	</p>
</Conjecture>

<p>
	Back on the main road, one question is left. What if a sequence is <em>not</em> exact? Suppose we know only that doing \(f\) and
	then \(g\) gives zero, so that \(\im f \subseteq \ker g\). Then we can form the quotient \(\ker g / \im f\), and it measures how far
	the sequence is from being exact: it is zero if and only if the sequence is exact. Try it.
</p>

<Figure num="1.4.9" title="Exact, or not?" hint="Choose n and the two multipliers">
	<ExactnessExplorer />
	{#snippet caption()}
		Three copies of \(\Z/n\), joined by multiplication maps, where doing both gives zero. In the middle, the image of \(f\)
		is filled teal and the kernel of \(g\) is ringed. When every ringed dot is teal the sequence is exact. When some are
		not (rose), the leftover \(\ker g / \im f\) is a nonzero group. Try \(n = 8\) with \(f = \times 4\) and \(g = \times
		2\), then change \(g\) to \(\times 4\).
	{/snippet}
</Figure>

<KeyIdea title="Homology measures the failure of exactness">
	<p>
		In <Ref to="homology/chains" /> the boundary maps will form a long sequence of homomorphisms
		\(\dots \to C_2 \xrightarrow{\partial_2} C_1 \xrightarrow{\partial_1} C_0 \to 0\) in which doing two maps in a row
		always gives zero (“the boundary of a boundary is zero”). So the image of each map, the boundaries, lies inside the kernel of the
		next, the cycles. The homology group \(H_1 = \ker\partial_1 / \im\partial_2\) is the leftover of the last figure. A hole in the
		shape is a place where the sequence fails to be exact.
	</p>
</KeyIdea>

<p>
	You could read off the leftover in the last figure by counting dots. A real shape may have thousands of them. But twice in this
	chapter a small table of whole numbers has done the counting for us: once by giving the area of a tile, and once by showing the name of a group on its diagonal. Such tables have a theory of their own, linear algebra, and it finds kernels and images without a single
	picture. That is <Ref to="foundations/linear-algebra" />. It begins with a puzzle that fits in a pocket.
</p>

<!-- ─────────────────────────────────────────────────────────────────── -->
<h2 id="exercises">Exercises</h2>

<Exercise level={1} title="Cosets on a 12-hour clock">
	<p>
		List the cosets of the subgroup \(H = \{0, 4, 8\}\) of \(\Z/12\). How many are there? Which familiar group is
		\((\Z/12)/H\)?
	</p>
	{#snippet solution()}
		<p>
			There are four: \(\{0, 4, 8\}\), \(\{1, 5, 9\}\), \(\{2, 6, 10\}\), \(\{3, 7, 11\}\). Lagrange predicts it: \(12/3
			= 4\). The coset \(1 + H\) generates the quotient, since \(4 \cdot 1 = 4 \in H\) and no smaller positive multiple of \(1\)
			lies in \(H\); so \((\Z/12)/H\) is cyclic of order four, \(\cong \Z/4\). (The First Isomorphism Theorem gives another
			proof: reduction \(\Z/12 \to \Z/4\) is surjective with kernel \(H\).)
		</p>
	{/snippet}
</Exercise>

<Exercise level={1} title="Well defined or not?">
	<p>
		Is the rule <span class="nw">“\(a + 6\Z \mapsto\)</span> the parity of \(a\)” a well-defined function \(\Z/6\Z \to \Z/2\)? What about
		<span class="nw">“\(a + 7\Z \mapsto\)</span> the parity of \(a\)” on \(\Z/7\Z\)?
	</p>
	{#snippet hint()}
		<p>Two representatives of the same coset differ by a multiple of \(6\) (respectively \(7\)). Can they have different parities?</p>
	{/snippet}
	{#snippet solution()}
		<p>
			On \(\Z/6\Z\): yes. Two representatives differ by a multiple of \(6\), which is even, so they have the same parity.
			(It is the homomorphism \(\Z/6 \to \Z/2\) of reduction mod 2.) On \(\Z/7\Z\): no. The integers \(0\) and \(7\)
			represent the same coset, but \(0\) is even and \(7\) is odd, so the “rule” gives two different answers for one
			element. In the language of the
			<a href="#prop-out-of-quotient">proposition on homomorphisms out of a quotient</a>: parity sends
			all of \(6\Z\) to zero, but not all of \(7\Z\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Collapsing a steeper line">
	<p>
		Show that \(\varphi\colon \Z^2 \to \Z\), \(\varphi(a, b) = 2a - b\), is a homomorphism, find its kernel and image, and
		conclude that \(\Z^2/\langle (1, 2) \rangle \cong \Z\).
	</p>
	{#snippet solution()}
		<p>
			For any two pairs,
			\[ \begin{aligned}
				&\varphi\big((a, b) + (a', b')\big) \\
				&\qquad = 2(a + a') - (b + b') \\
				&\qquad = (2a - b) + (2a' - b') ,
			\end{aligned} \]
			so it is a homomorphism. The
			kernel consists of the pairs with \(b = 2a\), that is \(\{(t, 2t)\} = \langle (1, 2) \rangle\). The image is all of
			\(\Z\), since \(\varphi(0, -m) = m\). By the First Isomorphism Theorem, \(\Z^2/\langle (1, 2) \rangle \cong \Z\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="A torsion surprise">
	<p>
		Show that \(\Z^2/\langle (2, 2) \rangle \cong \Z \oplus \Z/2\). Which coset is a nonzero torsion element?
	</p>
	{#snippet hint()}
		<p>Use the basis \(e_1 = (1, 1)\), \(e_2 = (0, 1)\) of \(\Z^2\). What is \((2, 2)\) in this basis?</p>
	{/snippet}
	{#snippet solution()}
		<p>
			\(\{(1, 1), (0, 1)\}\) is a basis: \((p, q) = p\,(1, 1) + (q - p)\,(0, 1)\), uniquely. In this basis the subgroup is
			generated by \((2, 2) = 2e_1 + 0e_2\). So the quotient is \(\langle e_1, e_2 \mid 2e_1 = 0 \rangle \cong \Z/2 \oplus
			\Z\). The torsion element is the coset of \((1, 1)\): it is not in \(\langle (2, 2) \rangle\), but twice it is.
			(Check with the single relation column \((2, 2)\) in Figure 1.4.7, or with the
			preset “(2,2), (4,4)” in Figure 1.4.3, where the second vector adds nothing new.)
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Standard names">
	<p>
		(a) Is \(\Z/6 \oplus \Z/10\) cyclic? Write it in the standard form of the classification theorem. (b) The chapter names
		three abelian groups with eight elements. Tell them apart by counting their elements of order two.
	</p>
	{#snippet solution()}
		<p>
			(a) No: \(\gcd(6, 10) = 2\), so every element has order at most \(\operatorname{lcm}(6, 10) = 30 < 60\). Since
			\(\Z/6 \cong \Z/2 \oplus \Z/3\) and \(\Z/3 \oplus \Z/10 \cong \Z/30\), the standard form is \(\Z/2 \oplus \Z/30\).
		</p>
		<p>
			(b) An element of order two is a nonzero
			\(x\) with \(2x = 0\). In \(\Z/8\) there is one <span class="nw">(\(4\));</span> in \(\Z/2 \oplus \Z/4\) there are three <span class="nw">(\((1, 0)\),</span>
			\((0, 2)\), \((1, 2)\)); in \(\Z/2 \oplus \Z/2 \oplus \Z/2\) all seven nonzero elements. Since isomorphisms
			preserve orders, the three groups are different.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="A boundary teaser">
	<p>
		A triangle has vertices \(v_0, v_1, v_2\) and edges \(a\) from \(v_0\) to \(v_1\), \(b\) from \(v_1\) to \(v_2\), and \(c\) from
		\(v_0\) to \(v_2\) (as in Figure 1.4.6). Define a homomorphism \(\partial\) from \(\Z[a, b, c]\) to the free abelian group
		on the vertices, \(\Z[v_0, v_1, v_2]\), by saying where each edge goes: an edge from \(p\) to \(q\) goes to \(q - p\)
		(“end minus start”). Compute \(\partial(a + b - c)\) and \(\partial(a + b)\). What do the answers mean?
	</p>
	{#snippet solution()}
		<p>
			By the rule for homomorphisms on a basis,
			\[ \begin{aligned}
				\partial(a + b - c) &= (v_1 - v_0) + (v_2 - v_1) \\
				&\phantom{{}={}} {} - (v_2 - v_0) = 0, \\
				\partial(a + b) &= (v_1 - v_0) + (v_2 - v_1) \\
				&= v_2 - v_0 .
			\end{aligned} \]
			The walk \(a + b - c\) goes once around the
			triangle and has no end and no start: its “boundary” is zero, so it lies in the kernel of \(\partial\). The walk
			\(a + b\) starts at \(v_0\) and ends at \(v_2\), and its boundary records just that. This \(\partial\) is the
			boundary map of <Ref to="homology/chains" />, and its kernel will be called the cycles.
		</p>
	{/snippet}
</Exercise>

<Exercise level={3} title="Exact or not?">
	<p>
		(a) Check that \(0 \to \Z \xrightarrow{\times 3} \Z \xrightarrow{\bmod 3} \Z/3 \to 0\) is exact at each of its three
		inner spots. (b) Is \(\Z/8 \xrightarrow{\times 4} \Z/8 \xrightarrow{\times 4} \Z/8\) exact in the middle? If not,
		compute \(\ker / \im\).
	</p>
	{#snippet solution()}
		<p>
			(a) At the first \(\Z\): the kernel of \(\times 3\) is \(\{0\}\), the image of \(0 \to \Z\). In the middle: the
			image of \(\times 3\) is \(3\Z\), and the kernel of reduction mod 3 is also \(3\Z\). At \(\Z/3\): reduction is
			surjective, so its image is everything, which is the kernel of \(\Z/3 \to 0\).
		</p>
		<p>
			(b) The composite is \(\times 16 = 0\) on \(\Z/8\), so \(\im \subseteq \ker\). The image of \(\times 4\) is \(\{0,
			4\}\); the kernel of \(\times 4\) is \(\{0, 2, 4, 6\}\). They differ, so the sequence is not exact, and \(\ker/\im =
			\{0, 2, 4, 6\}/\{0, 4\}\) has two elements: it is \(\Z/2\). (Check with Figure 1.4.9.)
		</p>
	{/snippet}
</Exercise>

<Exercise level={3} title="Generators and relations by hand">
	<p>
		Identify the group \(\langle\, a, b, c \mid {a + b + c = 0},\ {2a + 2b = 0} \,\rangle\) in standard form.
	</p>
	{#snippet hint()}
		<p>Use the first relation to eliminate \(c\).</p>
	{/snippet}
	{#snippet solution()}
		<p>
			The first relation says \(c = -a - b\), so the group is generated by \(a\) and \(b\) alone, subject to the remaining
			relation \(2a + 2b = 0\). Change generators to \(a' = a + b\) and \(b\) (a basis of \(\Z[a, b]\), since \(a = a' -
			b\)). The relation becomes \(2a' = 0\), with no condition on \(b\). So the group is \(\Z/2 \oplus \Z\), of rank
			\(1\) with torsion \(\Z/2\). In Figure 1.4.7, the matrix with columns \((1, 1, 1)\) and \((2, 2, 0)\) has Smith
			normal form with diagonal entries \(1, 2\): the \(1\) contributes \(\Z/1 = 0\), so the group has the single invariant factor \(2\)
			and one free generator.
		</p>
	{/snippet}
</Exercise>

<!-- ─────────────────────────────────────────────────────────────────── -->
<h2 id="summary">Summary</h2>

<Recap>
	<ul>
		<li>
			A <strong>coset</strong> \(a + H\) is a shifted copy of a subgroup; \(a + H = b + H\) if and only if \(a - b \in
			H\). The cosets cut \(G\) into pieces of equal size (<strong>Lagrange</strong>).
		</li>
		<li>
			The <strong>quotient group</strong> \(G/H\) has the cosets as its elements. We add them through representatives, and
			this is well defined. It is \(G\) with \(H\) declared zero: \(\Z/n\Z\) is clock
			arithmetic, \(\R/\Z\) is a circle, and \(\Z^2/H\) has \(|\det|\) elements when the determinant is not zero.
		</li>
		<li>
			<strong>First Isomorphism Theorem:</strong> \(G/\ker\varphi \cong \im\varphi\). Collapse what \(\varphi\) cannot see,
			and what remains is what it reaches.
		</li>
		<li>
			A homomorphism out of \(G/H\) is the same thing as a homomorphism out of \(G\) that sends \(H\) to zero.
		</li>
		<li>
			<strong>Direct sums</strong> put groups side by side; \(\Z/m \oplus \Z/n \cong \Z/mn\) if and only if \(\gcd(m,n) =
			1\).
		</li>
		<li>
			A <strong>free abelian group</strong> \(\Z[S]\) consists of formal sums of the symbols in \(S\): lists of pieces that can
			be added, the third of the four ideas. A homomorphism out of it is decided by where the basis goes. Chains will be formal
			sums of edges and triangles.
		</li>
		<li>
			Groups can be <strong>presented</strong> by generators and relations. Integer row and column operations
			bring the relation matrix to a diagonal form (the Smith normal form), and then you can read off the group.
		</li>
		<li>
			<strong>Classification:</strong> every finitely generated abelian group is \(\Z^r \oplus \Z/d_1 \oplus \dots \oplus
			\Z/d_k\) with \(d_1 \mid \dots \mid d_k\). The rank \(r\) will count holes; the <strong>torsion</strong> detects
			twisting.
		</li>
		<li>
			A sequence is <strong>exact</strong> where image equals kernel; short exact sequences \(0 \to A \to B \to C \to 0\)
			say that \(C\) is \(B\) with a copy of \(A\) collapsed. Homology will measure the failure of exactness.
		</li>
	</ul>
</Recap>

<h2 id="further-reading">Further reading</h2>

<FurtherReading items={reading} />

<style>
	/* keep short formulas together with their punctuation */
	.nw {
		white-space: nowrap;
	}
</style>
