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
	import Exercise from '$lib/components/prose/Exercise.svelte';
	import Figure from '$lib/components/prose/Figure.svelte';
	import SignNote from '$lib/components/prose/SignNote.svelte';
	import Tone from '$lib/components/prose/Tone.svelte';
	import Recap from '$lib/components/prose/Recap.svelte';
	import Term from '$lib/components/prose/Term.svelte';
	import Conjecture from '$lib/components/prose/Conjecture.svelte';
	import Ref from '$lib/components/prose/Ref.svelte';
	import Cite from '$lib/components/prose/Cite.svelte';
	import FurtherReading from '$lib/components/prose/FurtherReading.svelte';
	import PathHomotopy from '$lib/figures/topology/homotopy/PathHomotopy.svelte';
	import StraightOut from '$lib/figures/topology/homotopy/StraightOut.svelte';
	import LetterMelter from '$lib/figures/topology/homotopy/LetterMelter.svelte';
	import DeformationRetract from '$lib/figures/topology/homotopy/DeformationRetract.svelte';
	import Timetable from '$lib/figures/topology/homotopy/Timetable.svelte';
	import LoopShrink from '$lib/figures/topology/homotopy/LoopShrink.svelte';
	import EveryField from '$lib/figures/topology/homotopy/EveryField.svelte';
	import WindingNumber from '$lib/figures/topology/homotopy/WindingNumber.svelte';
	import ShrinkFill from '$lib/figures/topology/homotopy/ShrinkFill.svelte';
	import Staircase from '$lib/figures/topology/homotopy/Staircase.svelte';
	import LoopWords from '$lib/figures/topology/homotopy/LoopWords.svelte';
	import PictureHanging from '$lib/figures/topology/homotopy/PictureHanging.svelte';
	import KnotLassos from '$lib/figures/topology/homotopy/KnotLassos.svelte';

	const reading = [
		{
			title: 'Algebraic Topology, Chapter 0: Some Underlying Geometric Notions',
			author: 'Allen Hatcher',
			url: 'https://pi.math.cornell.edu/~hatcher/AT/ATch0.pdf',
			note: 'The thick letters, deformation retractions and homotopy equivalences of this chapter come from here, and there are many more pictures. Informal and short; read it next.',
			kind: 'book' as const,
			free: true
		},
		{
			title: 'Algebraic Topology, Chapter 1: The Fundamental Group',
			author: 'Allen Hatcher',
			url: 'https://pi.math.cornell.edu/~hatcher/AT/ATch1.pdf',
			note: 'The full story of π₁: the complete proof that π₁(S¹) ≅ ℤ by lifting to the real line, van Kampen’s theorem (which proves that the group of the figure eight is free), and covering spaces. A step up in rigour.',
			kind: 'book' as const,
			free: true
		},
		{
			title: 'Topology (2nd edition), Chapter 9',
			author: 'James R. Munkres',
			note: 'Sections 51–60 do paths, the fundamental group, covering spaces, π₁(S¹) ≅ ℤ and deformation retracts with complete, careful proofs. The standard undergraduate text.',
			kind: 'book' as const
		},
		{
			title: 'Algebraic Topology: An Introduction',
			author: 'William S. Massey',
			note: 'A classic, patient textbook built around surfaces and the fundamental group. Good if you want every detail of π₁ and covering spaces done carefully.',
			kind: 'book' as const
		},
		{
			title: 'Topology & Geometry (lecture course)',
			author: 'Tadashi Tokieda',
			url: 'https://av.tib.eu/series/549',
			note: 'A course recorded at the African Institute for Mathematical Sciences in 2014 (35 videos): the topology most useful in practice, taught with pictures instead of algebraic machinery. Its motto would suit this chapter: look at the generic case, spot an invariant, solve the problem by deformation.',
			kind: 'video' as const,
			free: true
		},
		{
			title: 'Algebraic Topology: Algebraic Invariants of Spaces',
			author: 'André Henriques (Oxford Mathematics)',
			url: 'https://www.youtube.com/watch?v=YbjJ2wep8o0',
			note: 'The first hour of a filmed fourth-year Oxford course: the fundamental group as an invariant, and the homotopy invariance any good invariant should have. A brisk review of this chapter at university pace.',
			kind: 'video' as const,
			free: true
		},
		{
			title: 'Algebraic Topology: Chains, Cycles, and Homology Classes',
			author: 'André Henriques (Oxford Mathematics)',
			url: 'https://www.youtube.com/watch?v=1f9D7cZSm74',
			note: 'The second hour goes from loops to chains and cycles, the step this chapter ends on. It draws the two-holed surface of the Prelude, whose waist cannot shrink and is nevertheless the boundary of either half.',
			kind: 'video' as const,
			free: true
		},
		{
			title: 'Winding numbers and domain coloring',
			author: '3Blue1Brown (Grant Sanderson)',
			url: 'https://www.3blue1brown.com/lessons/winding-numbers',
			note: 'An animated lesson that solves equations in two unknowns with winding numbers, and so puts their homotopy invariance to work. No prerequisites beyond this chapter.',
			kind: 'video' as const,
			free: true
		},
		{
			title: 'How does a topologist classify the letters of the alphabet?',
			author: 'Rafael López',
			url: 'https://arxiv.org/abs/1410.3364',
			note: 'A friendly short paper that sorts the letters up to homeomorphism, more finely than we sort them here up to homotopy.',
			kind: 'paper' as const,
			free: true
		},
		{
			title: 'Picture-Hanging Puzzles',
			author: 'E. D. Demaine, M. L. Demaine, Y. N. Minsky, J. S. B. Mitchell, R. L. Rivest, M. Pătraşcu',
			url: 'https://arxiv.org/abs/1203.3602',
			note: 'Hang a picture on nails so that it falls when any one nail is pulled: the solutions are words in free groups, like the commutator of Figure 2.3.11.',
			kind: 'paper' as const,
			free: true
		},
		{
			title: 'Algebraic Topology: a beginner’s course',
			author: 'N. J. Wildberger',
			url: 'https://www.youtube.com/playlist?list=PL41FDABC6AA085E78',
			note: 'A long, gentle video course that draws everything, including loops, homotopies and surfaces.',
			kind: 'video' as const,
			free: true
		}
	];
</script>

<Epigraph author="Allen Hatcher" source="Algebraic Topology (2002), Chapter 0"
	>One of the main ideas of algebraic topology is to consider two spaces to be equivalent if they have ‘the same shape’ in a sense that
	is much broader than homeomorphism.</Epigraph
>

<p class="lead">
	A rubber band is wrapped once around a flagpole. You may slide it up and down, twist it, stretch it into strange shapes, but as long
	as you are not allowed to lift it over the top, you will never get it off. The pole is a hole in the space the band lives in, and the
	band can <em>feel</em> it. To turn that feeling into mathematics, we let <em>maps</em> move instead of spaces: continuously, like
	the frames of a film. Such films will let us call two spaces the same when one can be squashed onto the other, and they will
	hand us our first algebraic invariant of a space: a group whose elements are loops.
</p>

<p>
	You have met this rubber band before. In <Ref to="prelude/shape-of-a-question" /> it slid off a sphere and got caught on a torus.
	Since then <Ref to="topology/gluing" /> has shown us how to build both surfaces, and far stranger ones, out of a paper square. What we
	still cannot do is prove that they are different. <Ref to="topology/spaces" /> ended on just that question: surely a sphere is not a
	doughnut? None of its invariants could tell. This chapter can.
</p>

<p>
	It begins by loosening what “the same” means. Two spaces are <Term t="homeomorphism">homeomorphic</Term> when there is a continuous
	bijection between them with a continuous inverse, a perfect rubber-sheet correspondence. That notion is exact, but for finding holes
	it is too fussy. A thick ring and a thin circle are not homeomorphic (take away two points and the circle falls apart; the ring does
	not), yet anyone can see that they have “the same hole”. A solid disk and a single point are not homeomorphic either, yet neither has
	any hole at all. <em>Homotopy</em> gives us a more forgiving kind of sameness: it forgets thickness and bending, and keeps the holes
	and the way they fit together.
</p>

<Ahead>
	<p>
		Homology, the subject of Part III, cannot tell two spaces apart if they are the same in this forgiving sense. That sounds like a
		weakness, and it is a strength. To find the homology of a complicated space we may first squash it onto a much simpler one, a thick
		letter onto a thin one or a punctured torus onto a figure eight, and do the sums there. (That this is allowed is proved in
		<Ref to="homology/invariance" />.) The group of loops that we build in this chapter comes back too: forget the order in which loops
		are run, and what is left of it is the first homology group. And the number of times the rubber band goes round the pole will return
		in <Ref to="cohomology/de-rham" /> as an integral.
	</p>
</Ahead>

<h2 id="paths">Paths: trips inside a space</h2>

<p>
	Everything in this chapter is built out of one simple object, which you met in <Ref to="topology/spaces" />: the path. We write
	\(I = [0,1]\) for the <Term t="unit-interval">unit interval</Term>, the set of all real numbers from \(0\) to \(1\), both ends included. Think of \(I\) as a clock:
	\(0\) is the moment we set off and \(1\) the moment we arrive.
</p>

<Definition title="Path" id="def-path">
	<p>
		A <dfn>path</dfn> in a space \(X\) is a <Term t="continuous-map">continuous map</Term> \(\gamma\colon I \to X\). Its
		<dfn>starting point</dfn> is \(\gamma(0)\) and its <dfn>endpoint</dfn> is \(\gamma(1)\); we say \(\gamma\) is a path
		<em>from</em> \(\gamma(0)\) <em>to</em> \(\gamma(1)\).
	</p>
</Definition>

<p>
	Read \(\gamma\) (“gamma”) as a trip: for each moment \(s \in I\) it tells you <em>where</em> the traveller is, at the point
	\(\gamma(s) \in X\). Continuity says that the traveller never teleports. Two features of this definition will matter again and again.
</p>

<ul>
	<li>
		<strong>A path is the whole trip, timing included</strong>, and not just the trail it leaves. Walking along a road at a steady pace,
		and walking along the same road with a stop for lunch halfway, are different paths with the same trail (the same image
		\(\gamma(I)\)). Re-timing a path without changing its trail is called <dfn>reparametrising</dfn> it.
	</li>
	<li>
		<strong>A path may cross itself, double back, or stand still.</strong> The constant path \(c_x(s) = x\) for all \(s\), which never
		leaves the point \(x\), is a perfectly good path. So is a path that runs around a circle five times.
	</li>
</ul>

<p>
	A space is <Term t="path-connected">path-connected</Term> when any two of its points can be joined by a path. The plane is
	path-connected; so is the plane with a point removed (walk around the missing point); two disjoint disks are not.
</p>

<Example title="Paths in the plane">
	<p>
		The straight segment from \(p\) to \(q\) in \(\R^2\) is the path \(\gamma(s) = (1-s)\,p + s\,q\). At \(s = 0\) it is at \(p\), at
		\(s = 1\) at \(q\), and at \(s = \tfrac12\) at the midpoint. The formula \((1-s)p + sq\) is a weighted average of \(p\) and \(q\) whose weight slides from \(p\) to \(q\), the <Ref to="prelude/addresses" hash="from-a-to-b">walk from \(a\) to \(b\)</Ref> we packed for the journey. Points are added and multiplied by numbers coordinate by coordinate: a quarter of the way from \((0,0)\) to \((4,2)\) is \(\tfrac34(0,0) + \tfrac14(4,2) = (1, \tfrac12)\). It will be our main tool for making films.
	</p>
</Example>

<h2 id="homotopy">Homotopy: a film of maps</h2>

<p>
	Here is the question that drives the chapter. Punch a hole in the plane, and take two paths from a point \(x_0\) to a point
	\(x_1\). <em>Can one path be slid onto the other, continuously and with its ends pinned down, without ever passing through the
	hole?</em> Try it below. The gold path \(\gamma_0\) stays put. Drag the teal bead to reshape \(\gamma_1\), then drag the <Tone night="white" day="dark" /> bead
	along its track to run the film that slides one onto the other.
</p>

<Figure num="2.3.1" title="Paths around a hole" hint="Drag the teal bead to reshape γ₁ · drag the middle bead to run the film">
	<PathHomotopy />
	{#snippet caption()}
		Every point of \(\gamma_0\) slides along a straight track (the faint lines) to the matching point of \(\gamma_1\); the thin dashed
		curves are frames of this film. When both paths pass on the same side of the puncture, the film never touches it. When they pass on
		opposite sides, one of the frames has to cross the puncture (the pink dashed one), and no other film can do better: with their ends
		held still, these two paths are not homotopic. Why no other film can is not obvious at all. The winding numbers later in this chapter
		will prove it. (As a formula, the film is \(H(s,t) = (1-t)\,\gamma_0(s) + t\,\gamma_1(s)\), and the text below explains its letters.)
	{/snippet}
</Figure>

<p>
	Let us say in symbols what the sliding is. A path is a function of one time variable \(s\), the time of the <em>trip</em>: where is the
	traveller at moment \(s\)? Now the trip itself changes, and for that we need a second time variable \(t\), the time of the
	<em>film</em>: which frame are we watching? At each moment \(t \in I\) of the film we have a whole path, which we may call \(H_t\). At
	\(t = 0\) it is \(\gamma_0\), at \(t = 1\) it is \(\gamma_1\), and in between it changes gradually. Packing the two times together gives a
	single function of two variables, \(H(s,t) = H_t(s)\). It has to be continuous in both variables at once, and that is what makes it a
	film and not a heap of snapshots: no frame is torn, and nothing jumps from one frame to the next.
</p>

<p>Nothing here is special to paths. Any continuous map can be the subject of such a film.</p>

<Definition title="Homotopy" id="def-homotopy">
	<p>
		Let \(f, g\colon X \to Y\) be continuous maps. A <dfn>homotopy</dfn> from \(f\) to \(g\) is a continuous map
		\(H\colon X \times I \to Y\) such that, for every \(x \in X\),
		\[ H(x, 0) = f(x) \qquad\text{and}\qquad H(x,1) = g(x). \]
		If such an \(H\) exists we say \(f\) and \(g\) are <dfn>homotopic</dfn> and write \(f \simeq g\). For each \(t\), the map
		\(H_t\colon X \to Y\), \(H_t(x) = H(x,t)\), is the <dfn>frame</dfn> of the homotopy at time \(t\).
	</p>
</Definition>

<p>
	Let us read every symbol. \(X \times I\) is the <Term t="product-topology">product</Term> of the space \(X\) with the time interval:
	its points are pairs \((x, t)\), “the point \(x\), at time \(t\)”. The homotopy \(H\) takes such a pair and says where \(x\) has been
	sent at that moment. The two equations pin down the first and last frames: at time \(0\) the film shows \(f\), at time \(1\) it shows
	\(g\). The symbol \(\simeq\) is read “is homotopic to”.
</p>

<Warning title="It is the map that moves, not the space">
	<p>
		A homotopy deforms a <em>map</em> \(f\colon X \to Y\) inside the fixed space \(Y\). The space \(Y\) does not change at all during the
		film: in Figure 2.3.1 the hole is always there, and every frame has to be a path in the punctured plane. That is how a hole can stand
		in the way of a homotopy: every single frame must avoid it.
	</p>
</Warning>

<p>
	For paths we usually want more: the ends should stay pinned down for the whole film. Otherwise every path could be reeled in along
	itself, like a fishing line, until nothing is left of it but its starting point.
</p>

<Definition title="Homotopy of paths (relative to the endpoints)" id="def-path-homotopy">
	<p>
		Two paths \(\gamma_0, \gamma_1\colon I \to X\) with the same starting point \(x_0\) and the same endpoint \(x_1\) are
		<dfn>path-homotopic</dfn> if there is a homotopy \(H\colon I \times I \to X\) from \(\gamma_0\) to \(\gamma_1\) that keeps both
		ends still: for every \(t \in I\),
		\[ H(0, t) = x_0 \qquad\text{and}\qquad H(1,t) = x_1. \]
		We write \(\gamma_0 \simeq \gamma_1\) and say the homotopy is <dfn>relative to the endpoints</dfn>.
	</p>
</Definition>

<Example title="The straight-line homotopy">
	<p>
		If \(Y \subseteq \R^n\) contains the segment between any two of its points (we say \(Y\) is <dfn>convex</dfn>; a disk or all of
		\(\R^n\) are examples), then any two maps \(f, g\colon X \to Y\) are homotopic via
		\[ H(x,t) = (1-t)\,f(x) + t\,g(x). \]
		Each point \(f(x)\) slides along the straight segment to \(g(x)\), at constant speed, arriving at time \(1\). The frames stay in \(Y\)
		because \(Y\) contains those segments, and \(H\) is continuous because it is built from \(f\), \(g\) and \(t\) by <Ref to="topology/spaces" hash="continuous-formulas">additions and multiplications</Ref>.
	</p>
	<p>
		This is the film that runs in Figure 2.3.1. But the punctured plane is not convex, and there the film can fail. It fails precisely
		when some segment from \(\gamma_0(s)\) to \(\gamma_1(s)\) runs through the hole.
	</p>
</Example>

<p>
	Here is the formula with something to look at. Two maps send the circle into the plane. The first, \(f\), leaves every point where it
	is. The second, \(g\), pushes every point straight out until it meets a square. The film takes one map to the other.
</p>

<Figure num="2.3.2" title="Straight out" hint="Press play, or slide t · drag the gold point · then one dimension up">
	<StraightOut />
	{#snippet caption()}
		The point \(p\) of the circle walks straight to \(q\), its place on the square. (To find \(q\), divide \(p\) by the larger of its two
		coordinates, leaving out the sign, and multiply by half a side of the square.) Points near a corner have further to go, so they walk
		faster, and all of them arrive together. The same formula takes a sphere to a cube. And look where nobody ever walks: through the
		middle. So this film would also run in a plane from which the middle has been removed.
	{/snippet}
</Figure>

<h3>Homotopy is an equivalence relation</h3>

<p>
	“Is homotopic to” is a kind of sameness, in the precise sense of <Ref to="foundations/equivalence" />: it is an
	<Term t="equivalence-relation">equivalence relation</Term>. Each of the three properties is something you can do with a film.
</p>

<ul>
	<li><strong>Reflexive</strong> (\(f \simeq f\)): the <em>still film</em> \(H(x,t) = f(x)\), which shows \(f\) in every frame.</li>
	<li>
		<strong>Symmetric</strong> (if \(f \simeq g\) then \(g \simeq f\)): play the film <em>backwards</em>, \(\bar H(x,t) = H(x, 1-t)\).
	</li>
	<li>
		<strong>Transitive</strong> (if \(f \simeq g\) and \(g \simeq h\) then \(f \simeq h\)): show the first film and then the second, each
		at double speed. If \(H\) runs from \(f\) to \(g\) and \(K\) from \(g\) to \(h\), the joined film is \(H(x, 2t)\) for
		\(t \le \tfrac12\) and \(K(x, 2t-1)\) for \(t \ge \tfrac12\). (While \(t\) runs from \(\tfrac12\) to \(1\), \(2t - 1\) runs from \(0\) to \(1\): the whole second film, in half the time.) At \(t = \tfrac12\) both formulas give \(g(x)\), so the two halves meet without a jump.
	</li>
</ul>

<p>
	The equivalence classes are called <dfn>homotopy classes</dfn>; the class of \(f\) is written \([f]\). The same three films, with ends
	held still, show that path homotopy is an equivalence relation too.
</p>

<h2 id="homotopy-equivalence">The same shape in a broader sense</h2>

<p>
	Now we use films to compare <em>spaces</em>. Hatcher starts his book, right after the sentence at the head of this chapter, with the
	alphabet <Cite k="hatcher2002" loc="pp. 1–2" />. Write each capital letter in two ways: as a thin skeleton of curves, and as a thick,
	inflated version of itself. The thin letter sits inside the thick one, and the thick one can be squashed onto it by sliding each point
	straight in towards the skeleton.
</p>

<Figure num="2.3.3" title="Thick letters, thin letters" hint="Tap a letter to take it one step on · change them all · sort them">
	<LetterMelter />
	{#snippet caption()}
		Each thick letter shrinks onto its gold skeleton without tearing. The thin letter can then be made smaller still: loose ends are
		reeled in, and what is left is a point, a circle \(S^1\) or, for \(\mathsf B\), two circles that touch (the figure eight
		\(S^1 \vee S^1\)). So by homotopy type the ten letters fall into just three families. Homeomorphism would tell many of them apart;
		homotopy only sees the loops.
	{/snippet}
</Figure>

<p>
	How are a thick letter \(X\) and its thin skeleton \(A\) related? There are two natural maps between them. One is the
	<dfn>inclusion</dfn> \(i\colon A \to X\), which regards each point of the thin letter as a point of the thick one. The other is the
	squash \(r\colon X \to A\), which sends every point of the thick letter to the place where the film leaves it. (A map like this, from a
	space onto a part of itself that does not move that part, is called a <em>retraction</em>.) Neither of the two is a homeomorphism.
	But each undoes the other <em>up to homotopy</em>:
</p>

<ul>
	<li>
		Squash a point of the thin letter, and nothing happens, because it is on the skeleton already. So \(r \circ i = \id_A\), an honest
		equality.
	</li>
	<li>
		Squash first, and then include. The result, \(i \circ r\colon X \to X\), is not the identity of the thick letter, since it crushes
		everything onto the skeleton. But the shrinking film itself is a homotopy from \(\id_X\) to \(i \circ r\).
	</li>
</ul>

<p>That is the pattern we make into a definition.</p>

<Definition title="Homotopy equivalence" id="def-homotopy-equivalence">
	<p>
		A continuous map \(f\colon X \to Y\) is a <dfn>homotopy equivalence</dfn> if there is a continuous map \(g\colon Y \to X\) going back
		such that
		\[ g \circ f \simeq \id_X \qquad\text{and}\qquad f \circ g \simeq \id_Y. \]
		Then \(X\) and \(Y\) are <dfn>homotopy equivalent</dfn>, or have the same <dfn>homotopy type</dfn>; we write \(X \simeq Y\).
	</p>
</Definition>

<p>
	Compare this with a homeomorphism, which demands \(g \circ f = \id_X\) and \(f \circ g = \id_Y\), with a true equals sign. A homotopy
	equivalence asks only that the round trips can be <em>deformed</em> to the identity. Every homeomorphism is a homotopy equivalence (take
	the still films), but the converse fails wildly, as the letters show. Homotopy equivalence is again an equivalence relation, this time
	between spaces; the step that takes a little work, the transitive one, is an exercise.
</p>

<div class="table-wrap">
	<table>
		<thead>
			<tr><th>Space</th><th>is homotopy equivalent to</th><th>but not homeomorphic to it, because</th></tr>
		</thead>
		<tbody>
			<tr><td>a solid disk \(D^2\), or all of \(\R^n\)</td><td>a point</td><td>there is not even a bijection: one has infinitely many points, the other just one</td></tr>
			<tr><td>a thick ring (annulus)</td><td>the circle \(S^1\)</td><td>removing two points disconnects \(S^1\) but not the ring</td></tr>
			<tr><td>the plane minus a point \(\R^2\setminus\set{0}\)</td><td>the circle \(S^1\)</td><td>\(S^1\) is compact, the punctured plane is not</td></tr>
			<tr><td>the Möbius band</td><td>the circle \(S^1\)</td><td>removing two points disconnects \(S^1\) but not the band</td></tr>
			<tr><td>the torus with one point removed</td><td>the figure eight \(S^1 \vee S^1\)</td><td>removing its crossing point disconnects the figure eight; no single point disconnects the punctured torus</td></tr>
			<tr><td>the letter \(\mathsf A\)</td><td>the letter \(\mathsf O\)</td><td>\(\mathsf A\) has points where three strokes meet</td></tr>
		</tbody>
	</table>
</div>

<Intuition title="What survives a homotopy equivalence">
	<p>
		Thickness, dimension, length and the number of “branches” at a point are all forgotten. What survives is the pattern of holes: how
		many pieces the space has, which loops cannot be shrunk, which cavities it encloses, and how all these hang together. Homology will
		measure the part of this that can be counted.
	</p>
</Intuition>

<h2 id="deformation-retractions">Deformation retractions</h2>

<p>
	All the pairs in the table are of one convenient kind. The simpler space, or a copy of it, sits inside the other, and the whole space
	can be squashed onto it while the simpler space itself stays perfectly still.
</p>

<Definition title="Deformation retraction" id="def-deformation-retraction">
	<p>
		Let \(A\) be a subspace of \(X\). A <dfn>deformation retraction</dfn> of \(X\) onto \(A\) is a homotopy \(H\colon X \times I \to X\)
		such that, writing \(f_t(x) = H(x,t)\),
	</p>
	<ol>
		<li>\(f_0 = \id_X\) (the film starts with everything where it is);</li>
		<li>\(f_1(X) \subseteq A\) (at the end, everything has arrived in \(A\));</li>
		<li>\(f_t(a) = a\) for every \(a \in A\) and every \(t\) (the points of \(A\) never move).</li>
	</ol>
	<p>We then say \(X\) <dfn>deformation retracts</dfn> onto \(A\). <Cite k="hatcher2002" loc="p. 2" /></p>
</Definition>

<p>
	Explore four of them below. Pick a space, then play the film or scrub through it. You are watching the frames \(f_t\); the faint grid
	lines are painted on the space, so that you can see every point travel, and the small flat picture in the corner runs the same film.
</p>

<Figure num="2.3.4" title="Deformation retractions" hint="Choose a space · play or scrub time · drag to rotate">
	<DeformationRetract />
	{#snippet caption()}
		A disk shrinks to its centre; an annulus is squeezed onto its middle circle; a Möbius band is squeezed onto its gold core circle (watch
		its single teal edge, which runs round <em>twice</em>, collapse onto the core); and a torus with one puncture is pushed outward from
		the puncture until only the gold circle \(a\) round the tube and the teal circle \(b\) round the hole remain. In the last one, the pink
		rim of the puncture ends up running along \(a\), then \(b\), then \(a\) backwards, then \(b\) backwards: the loop \(aba^{-1}b^{-1}\).
		Keep an eye on that loop; it has a big part to play later.
	{/snippet}
</Figure>

<Example title="The punctured plane retracts onto a circle">
	<p>
		Let \(X = \R^2 \setminus \set{0}\), the plane with the origin removed, and \(A = S^1\), the unit circle. Define
		\[ H(x,t) = (1-t)\,x + t\,\frac{x}{\abs{x}}, \]
		where \(\abs{x}\) is the distance from \(x\) to the origin, so \(x/\abs{x}\) is the point of the circle in the direction of \(x\). For \(x = (3, 4)\), \(\abs{x} = 5\) and \(x/\abs{x} = (\tfrac35, \tfrac45)\). At
		\(t = 0\) this is \(x\); at \(t = 1\) it is \(x/\abs{x} \in S^1\); and if \(x\) is already on the circle then \(\abs{x} = 1\) and
		\(H(x,t) = x\) for all \(t\). Each point slides along its ray straight to the circle. The film never hits the forbidden origin, because
		\(H(x,t)\) is the positive number \((1-t) + t/\abs{x}\) times \(x\), and \(x \neq 0\). The annulus in the figure is the same film,
		aimed at the middle circle instead.
	</p>
</Example>

<Example title="More films of the same kind">
	<ul>
		<li>
			<strong>\(\R^n\) onto a point.</strong> \(H(x,t) = (1-t)\,x\) slides everything to the origin, which stays put. The disk in the
			figure is the same film.
		</li>
		<li>
			<strong>The Möbius band onto its core circle.</strong> Each segment across the band (a <em>fibre</em>) is squeezed to its midpoint.
			Because the squeezing treats both ends of a segment alike, it does not care that the band is glued with a twist.
		</li>
		<li>
			<strong>The drinking straw onto a circle.</strong> Slide every point along the straw until all of them sit in one ring. So the straw
			that started the arguments in the Prelude is, up to homotopy, a circle. Its two openings were never two holes; they are the two ends
			of one.
		</li>
		<li>
			<strong>The punctured torus onto a figure eight.</strong> Draw the torus as a square with opposite sides glued, as in
			<Ref to="topology/gluing" />, and put the puncture in the middle. Push every point straight away from the puncture until it hits the
			edge of the square. After gluing, the four sides of the square are two circles that meet at a point (the corner), and that is the
			<Term t="wedge-sum">wedge</Term> \(S^1 \vee S^1\), the figure eight.
		</li>
		<li>
			<strong>Any cone onto its tip.</strong> The last chapter built the <Term t="cone">cone</Term> \(CX\) from \(X \times [0,1]\) by
			collapsing the top, where \(s = 1\), to a single point: the tip. Now slide every point \((x, s)\) straight up its own line, to
			\((x,\ s + t(1-s))\) at time \(t\). At \(t = 1\) everything has arrived at the tip, and the tip itself has never moved. So every
			cone can be squashed to a point, however complicated the space \(X\) underneath it may be.
		</li>
	</ul>
</Example>

<Proposition title="A deformation retraction gives a homotopy equivalence" id="prop-dr-he">
	<p>If \(X\) deformation retracts onto \(A\), then the inclusion \(i\colon A \to X\) is a homotopy equivalence, so \(A \simeq X\).</p>
</Proposition>

<Proof>
	<p>
		Let \(r = f_1\), viewed as a map \(X \to A\) (allowed, since \(f_1(X) \subseteq A\)). For \(a \in A\), \(r(i(a)) = f_1(a) = a\)
		because points of \(A\) never move; so \(r \circ i = \id_A\). And \(i \circ r = f_1\) is joined to \(f_0 = \id_X\) by the film
		itself, so \(i \circ r \simeq \id_X\).
	</p>
</Proof>

<Warning title="Retracting is a one-way street; equivalence is not">
	<p>
		A disk deformation retracts onto a point, but a point certainly does not deformation retract onto a disk (it does not even contain
		one). Deformation retraction is a lopsided relationship between a space and a subspace. Homotopy equivalence is the symmetric notion
		it produces, and it can hold between two spaces neither of which fits inside the other.
	</p>
	<p>
		The letter \(\theta\), a circle with a bar across it, is an example: it is homotopy equivalent to the figure eight. Squash the bar to
		a point and there it is. (Or see both inside a disk with two holes, which deformation retracts onto either.) Yet neither fits inside
		the other. The figure eight needs a point where four strands meet, which \(\theta\) lacks, and \(\theta\) needs two points where three
		strands meet, which the figure eight lacks.
	</p>
</Warning>

<h2 id="contractible">Contractible spaces, and why homotopy is the right lens</h2>

<p>
	The disk in Figure 2.3.4 shrank all the way to its centre, and the letters C and T of Figure 2.3.3 went as far: reel in the
	skeleton of a C along itself and it ends as a single point. Nothing is simpler than a point, and the spaces that can be shrunk to one
	have a name.
</p>

<Definition title="Contractible" id="def-contractible">
	<p>
		A space \(X\) is <dfn>contractible</dfn> if it is homotopy equivalent to a one-point space. Equivalently, the identity map of \(X\) is
		homotopic to a constant map: there is a film that starts with every point where it is and ends with every point at one place.
	</p>
</Definition>

<p>
	Why “equivalently”? Take maps back and forth between \(X\) and a point. The round trip point → \(X\) → point has no choice: it is
	the identity. The round trip \(X\) → point → \(X\) sends all of \(X\) to one place, so it is a constant map. All that the first
	sentence demands, then, is a film from the identity of \(X\) to a constant map, and that is what the second one says.
</p>

<p>
	\(\R^n\), every disk and ball, every non-empty convex set, every cone, every tree (lines joined in one piece, with no way to walk round
	in a ring) and the letters \(\mathsf C, \mathsf E, \mathsf T, \mathsf X\) are contractible. A contractible space is always
	path-connected: if \(H\) contracts \(X\) to the point \(x_0\), then for each \(x\) the map \(t \mapsto H(x,t)\) is a path from \(x\) to
	\(x_0\). So any two points can be joined through \(x_0\).
</p>

<Question>
	<p>
		Is the circle \(S^1\) contractible? It certainly <em>looks</em> as if it is not: shrinking the whole circle to a point would seem to
		require tearing it, or pulling it off itself. But “it looks impossible” is not a proof. Perhaps some ingenious film manages it. Keep
		this question in mind: before the chapter ends we will have a tool that settles it.
	</p>
</Question>

<p>
	This is the moment to say why homotopy is the right lens for this book. We are looking for <dfn>invariants</dfn>: labels, such as numbers
	or groups, that we attach to spaces in such a way that spaces which count as the same get the same label. Suppose only homeomorphic
	spaces have to share a label. Then there are many labels to choose from, but each one must be worked out on the space as it stands,
	however complicated that is. If homotopy equivalent spaces must share it too, fewer labels qualify. Those that do have a great
	advantage:
</p>

<KeyIdea>
	<p>
		An invariant that is the same for homotopy equivalent spaces may be computed on the <em>simplest</em> space of the homotopy type.
		Do you want to know something about a punctured torus, thick rubber and all? Squash it to a figure eight and ask there. About the
		plane with a hole in it? Ask the circle.
	</p>
</KeyIdea>

<History title="Poincaré’s loops">
	<p>
		Henri Poincaré turned loops into algebra. In <em>Analysis Situs</em>, his founding paper of 1895, he declared two loops the same when
		one can be deformed into the other, and the group that we build in the next two sections appears there for the first time
		<Cite k="poincare1895" />. He used it to tell apart three-dimensional spaces that his numerical invariants, the Betti numbers, could
		not distinguish.
	</p>
</History>

<h2 id="loops">Loops, and how to compose them</h2>

<p>
	Fix a point \(x_0\) of a space \(X\), and call it the <dfn>basepoint</dfn>: a home from which all our trips start and to which they
	return.
</p>

<Definition title="Loop" id="def-loop">
	<p>A <dfn>loop</dfn> based at \(x_0\) is a path \(\alpha\colon I \to X\) with \(\alpha(0) = \alpha(1) = x_0\).</p>
</Definition>

<p>
	Two loops at the same basepoint can be done one after the other: first take trip \(\alpha\) (“alpha”), then trip \(\beta\) (“beta”).
	But the two together must fit into the single time interval \(I\), so each is run at double speed.
</p>

<Definition title="Concatenation and inverse" id="def-concatenation">
	<p>
		The <dfn>concatenation</dfn> of loops \(\alpha\) and \(\beta\) at \(x_0\) is the loop
		\[ (\alpha\cdot\beta)(s) = \begin{cases} \alpha(2s) & 0 \le s \le \tfrac12, \\ \beta(2s-1) & \tfrac12 \le s \le 1. \end{cases} \]
		(The big brace says: use the line whose condition holds.) The <dfn>inverse</dfn> (or reverse) of \(\alpha\) is the loop \(\bar\alpha(s) = \alpha(1-s)\), the same trip taken backwards. The
		<dfn>constant loop</dfn> \(c(s) = x_0\) stays at home.
	</p>
</Definition>

<p>
	At \(s = \tfrac12\) the first formula gives \(\alpha(1) = x_0\) and the second gives \(\beta(0) = x_0\), so the two halves join up.
	(The same formulas concatenate any two <em>paths</em>, provided the first ends where the second starts.) The order matters: in
	\(\alpha \cdot \beta\) we do \(\alpha\) <em>first</em>. This is the opposite of the moves of the triangle in
	<Ref to="foundations/groups" />, which we read from right to left. Loops are read like a line of English.
</p>

<p>
	Is concatenation associative? Not quite, if we are strict. In \((\alpha\cdot\beta)\cdot\gamma\) the trip \(\alpha\) is done at quadruple
	speed during the first quarter of the time, \(\beta\) during the second quarter, and \(\gamma\) at double speed during the second half.
	In \(\alpha\cdot(\beta\cdot\gamma)\) it is \(\alpha\) that gets a whole half. The trails are the same and so is their order; only the
	timetables differ. And a timetable can be changed continuously.
</p>

<Figure num="2.3.5" title="Timetables" hint="Drag the point in the square · run the trip">
	<Timetable />
	{#snippet caption()}
		The square of a homotopy \(H\), with trip time \(s\) running across and film time \(t\) running up; and the space, with three
		loops at \(x_0\). Each point \((s,t)\) of the square is a position \(H(s,t)\) in the space, marked by the <Tone night="white" day="dark" /> bead. Sliding the two
		breakpoints from \(\tfrac14, \tfrac12\) to \(\tfrac12, \tfrac34\) turns \((\alpha\cdot\beta)\cdot\gamma\) into
		\(\alpha\cdot(\beta\cdot\gamma)\). Choose “Inverses” to see \(\alpha\cdot\bar\alpha\) shrink to the constant loop: the traveller turns
		back earlier and earlier on \(\alpha\), always at the dashed moment \(s = \tfrac12\). Along each thin curve in the square the traveller
		is at one and the same point of \(\alpha\).
	{/snippet}
</Figure>

<p>Three facts make loops, up to homotopy, behave like the elements of a group:</p>

<ol>
	<li>
		<strong>Associativity up to homotopy:</strong> \((\alpha\cdot\beta)\cdot\gamma \simeq \alpha\cdot(\beta\cdot\gamma)\), by sliding the
		breakpoints, as in the figure.
	</li>
	<li>
		<strong>The constant loop does nothing, up to homotopy:</strong> \(c\cdot\alpha \simeq \alpha \simeq \alpha\cdot c\). The loop
		\(c\cdot\alpha\) waits at home for half the time and then rushes round \(\alpha\); shrinking the waiting time to zero is a homotopy.
	</li>
	<li>
		<strong>A loop and its reverse cancel, up to homotopy:</strong> \(\alpha\cdot\bar\alpha \simeq c\). Go out along \(\alpha\) and come
		straight back. At time \(t\) of the film, turn back after only the fraction \(1-t\) of the way. At \(t = 1\) you never leave home.
	</li>
</ol>

<Remark title="Loops may run through themselves">
	<p>
		In the film for \(\alpha\cdot\bar\alpha\), the way out and the way back run along the same trail in opposite directions. If you
		imagine loops as bits of string, give the string the magic power of passing through itself. What it may not pass through is a
		<em>hole of the space</em>.
	</p>
</Remark>

<h2 id="fundamental-group">The fundamental group</h2>

<p>
	We are ready for the chapter’s main construction. Up to homotopy, loops compose associatively, have an identity and have inverses. So
	homotopy <em>classes</em> of loops form a <Term t="group">group</Term>, in the sense of <Ref to="foundations/groups" />.
</p>

<Definition title="Fundamental group" id="def-fundamental-group">
	<p>
		Let \(x_0\) be a point of a space \(X\). The <dfn>fundamental group</dfn> \(\pi_1(X, x_0)\) is the set of path-homotopy classes
		\([\alpha]\) of loops based at \(x_0\), with the operation
		\[ [\alpha]\,[\beta] = [\alpha\cdot\beta]. \]
		Its identity element is the class \([c]\) of the constant loop, and the inverse of \([\alpha]\) is \([\bar\alpha]\).
	</p>
</Definition>

<p>
	Read \(\pi_1\) as “pi one”. The “1” is there because there are higher versions \(\pi_2, \pi_3, \dots\), built from spheres instead of
	loops, which we shall only mention. Remember that a homotopy of loops keeps the basepoint fixed for the whole film: the loop may wriggle
	as it likes, but it is always anchored at home.
</p>

<p>
	One point needs checking before this is a definition at all. What we have made is a <em>quotient</em> once more, the set of loops with
	homotopic loops declared the same, and its product is defined by choosing one loop from each class. What if we had chosen others? This is
	the “is it well-defined?” question from <Ref to="prelude/proofs" hash="well-defined" />. Suppose \(\alpha \simeq \alpha'\) by a film \(F\) and
	\(\beta \simeq \beta'\) by a film \(G\). Run \(F\) and \(G\) side by side, with \(F\) in the first half of each frame and \(G\) in the
	second, and you have a film from \(\alpha\cdot\beta\) to \(\alpha'\cdot\beta'\). So the class of the product depends only on the classes
	we started with, and the three facts of the previous section become the group axioms.
</p>

<Remark title="Does the basepoint matter?">
	<p>
		If \(X\) is path-connected, no: a path \(h\) from \(x_0\) to \(x_1\) turns each loop \(\alpha\) at \(x_1\) into the loop
		\(h\cdot\alpha\cdot\bar h\) at \(x_0\) (walk over, do \(\alpha\), walk back), and this gives an
		<Term t="isomorphism">isomorphism</Term> \(\pi_1(X, x_1) \cong \pi_1(X, x_0)\). So for path-connected spaces one often drops the basepoint and
		writes \(\pi_1(X)\), meaning the group “up to isomorphism”.
	</p>
</Remark>

<p>
	The fundamental group is an invariant of the kind we wanted. A continuous map \(f\colon X \to Y\) carries loops at \(x_0\) to loops at
	\(f(x_0)\), and films of loops to films of loops. So it gives a <Term t="homomorphism">homomorphism</Term>
	\(f_*\colon \pi_1(X, x_0) \to \pi_1(Y, f(x_0))\), \([\alpha] \mapsto [f \circ \alpha]\). The lower star says that loops are carried
	<em>forward</em>, in the same direction as \(f\) itself. If \(f\) is a homeomorphism, then \(f_*\) can be undone: carry a loop over by \(f\) and back by \(f^{-1}\), and you have the old loop again. So homeomorphic spaces have isomorphic fundamental groups. With a little more work one shows that a homotopy equivalence is enough:
</p>

<Theorem title="Homotopy invariance of the fundamental group">
	<p>
		If \(f\colon X \to Y\) is a homotopy equivalence, then \(f_*\colon \pi_1(X, x_0) \to \pi_1(Y, f(x_0))\) is an isomorphism. In
		particular, homeomorphic spaces, and more generally homotopy equivalent spaces, have isomorphic fundamental groups at basepoints
		that correspond.
		<Cite k="hatcher2002" loc="Prop. 1.18" />
	</p>
</Theorem>

<Definition title="Simply connected" id="def-simply-connected">
	<p>
		A space is <dfn>simply connected</dfn> if it is path-connected and its fundamental group is trivial: every loop can be shrunk to the
		constant loop.
	</p>
</Definition>

<p>
	Every non-empty convex set is simply connected: the straight-line film \(H(s,t) = (1-t)\,\alpha(s) + t\,x_0\) shrinks any loop \(\alpha\) to
	\(x_0\), and the basepoint never moves because \(\alpha(0) = \alpha(1) = x_0\). By homotopy invariance, so is every contractible space.
	Now compare a sphere with a torus.
</p>

<Figure num="2.3.6" title="Loops on a sphere and on a torus" hint="Play or scrub to pull the loops tight · drag to rotate">
	<LoopShrink />
	{#snippet caption()}
		Every loop here is tied to its basepoint \(x_0\). On the sphere \(S^2\) the gold loop begins by reaching round the back; then it slides
		over the near side and shrinks into \(x_0\). On the torus \(T^2\) the gold loop \(a\) round the tube and the teal loop \(b\) round the
		hole straighten into clean circles, and then they are stuck: to shrink further they would have to leave the surface.
	{/snippet}
</Figure>

<Proposition title="The sphere is simply connected">
	<p>\(\pi_1(S^2) = 0\), the trivial group: every loop on the sphere can be shrunk to a point.</p>
</Proposition>

<Proof>
	<p>
		Take a loop on \(S^2\), and suppose first that it misses some point \(p\) of the sphere. A sphere without one of its points is
		homeomorphic to the plane (stand a glass globe on a table and put a lamp at its top point \(p\): every other point of the globe casts one shadow on the table, and every point of the table is the shadow of one point; the formula comes in <Ref to="topology/manifolds" hash="stereographic" />), and in the plane the straight-line film shrinks any loop. So our loop shrinks inside
		\(S^2 \setminus \set{p}\), hence inside \(S^2\).
	</p>
	<p>
		The real difficulty is the words “misses some point”. There are continuous loops that pass through <em>every</em> point of the sphere,
		“space-filling curves” like the famous ones of Peano and Hilbert. So we first replace the loop by a homotopic one that does miss a
		point. Chop it into finitely many short arcs, each lying in a small round cap of the sphere (finitely many are enough because \(I\) is <Term t="compact">compact</Term>). Then slide each arc, inside its cap and with its ends held still, onto the shortest arc of a great circle between the same two ends. (A great circle is one as large as the equator.) The new loop is made of finitely many arcs of
		great circles. Each of these is a thin curve with no area at all, so together they cannot cover the sphere, and we are back in the
		first case. (Hatcher goes round the difficulty in another way: he cuts the loop into finitely many loops at \(x_0\), each of which
		misses the north pole or the south pole <Cite k="hatcher2002" loc="Prop. 1.14" />.)
	</p>
</Proof>

<Warning title="Simply connected does not mean contractible">
	<p>
		The sphere \(S^2\) is simply connected: no loop can feel its hollow interior, because a loop can always slip off the side of a balloon.
		But \(S^2\) is <em>not</em> contractible: there is no film that shrinks the whole sphere to a point inside itself. Proving that needs a
		tool that can see two-dimensional holes. The fundamental group cannot; the second homology group \(H_2\) can, and in
		<Ref to="homology/invariance" /> we will use \(H_2(S^2) \ne 0 = H_2(\text{point})\) to settle it. Loops see one kind of hole only.
	</p>
</Warning>

<h2 id="circle">Winding numbers: the fundamental group of the circle</h2>

<p>
	Now for the loops that got stuck on the torus, and the rubber band on the flagpole. The simplest space with a hole is the circle
	\(S^1\), or equivalently (by the deformation retraction above) the punctured plane \(\R^2 \setminus \set{0}\). A loop in the punctured
	plane can wind around the hole some whole number of times. How often have you been round? In <Ref to="prelude/circle" hash="once-round" /> somebody
	in a boat counted that with a lamp, and we believed them. Now we want to know exactly what they do, for every loop, and why no pulling can fool them.
</p>

<p>
	Take their place. You are standing at the hole and watching a traveller go round the loop, always turning to face them. Count the total angle you turn
	through, with anticlockwise turns counting as positive and clockwise as negative, and divide by a full turn, \(2\pi\). When the traveller
	gets home you are facing the same way as when you started, so the total must be a whole number of turns. That whole number is the
	<dfn>winding number</dfn> of the loop.
</p>

<Figure num="2.3.7" title="Winding number" hint="Reshape the loop · drag the puncture · drag the teal probe along the loop">
	<WindingNumber />
	{#snippet caption()}
		As the probe runs round the loop, the dashed ray from the puncture turns; the teal spiral records the total angle so far, and the
		graph plots it in turns. This graph is the loop <em>lifted</em> to the real line. It always ends on a whole number, the winding number.
		Deform the loop however you like: the end value cannot change unless you drag the loop across the puncture, and there it jumps.
		“Straighten the lift” pulls the graph into a straight ramp with the same ends, and the loop becomes a steady walk round the circle.
	{/snippet}
</Figure>

<p>
	The graph in Figure 2.3.7 deserves a name. The angle of a point of the circle is only defined up to adding whole turns: “a quarter turn”
	and “one and a quarter turns” are the same direction. But if we follow the traveller continuously, each moment gets one definite value,
	and together these values make a function \(\tilde\alpha\colon I \to \R\) (read “alpha tilde”) with no jumps. It is called the
	<dfn>lift</dfn> of the loop.
</p>
<p>
	Here is a way to picture it. Wind the real line into an endless spiral staircase above the circle, one storey per turn (you wound it once already, in Figure 1.2.6). Then
	\(\tilde\alpha\) is the route of someone who walks up and down the staircase while their shadow traces the loop on the floor. This
	staircase is an honest one: after a full turn anticlockwise you stand one storey higher. The impossible staircase of the Prelude claims
	to climb and yet brings you back to where you began, and that is why nobody can build it.
</p>

<Figure num="2.3.8" title="The spiral staircase" hint="Play or scrub the trip · choose a loop and a starting storey · drag to rotate">
	<Staircase />
	{#snippet caption()}
		The real line \(\R\), wound into a staircase above the circle \(S^1\), one storey per turn. The whole numbers are the steps straight above the
		basepoint \(x_0\). While the teal shadow runs a loop on the floor, the gold walker has no choice: from a given starting step there is
		only one way to follow. When the shadow is home the walker stands on a whole number again, and the gold rail shows how many storeys
		were gained. Going to and fro gains nothing.
	{/snippet}
</Figure>

<Definition title="Winding number" id="def-winding-number">
	<p>
		The <dfn>winding number</dfn> of a loop \(\alpha\) in \(S^1\) (or in \(\R^2\setminus\set{0}\)) is
		\(\tilde\alpha(1) - \tilde\alpha(0)\), the total change of its lifted angle, measured in turns. It is an integer.
	</p>
</Definition>

<p>
	The next theorem says that the winding number is all there is to know about a loop in the circle. Its formula uses the walk round the
	unit circle from <Ref to="prelude/circle" hash="cos-and-sin" />: after a fraction \(t\) of a full turn, you are at
	\((\cos 2\pi t, \sin 2\pi t)\).
</p>

<Theorem title="The fundamental group of the circle" id="thm-pi1-circle">
	<p>
		The winding number gives an isomorphism \(\pi_1(S^1) \cong \Z\). Explicitly, every loop at \((1,0)\) is homotopic to exactly one of
		the loops \(\omega_n(s) = (\cos 2\pi n s, \sin 2\pi n s)\), \(n \in \Z\), which goes \(n\) times round anticlockwise (for negative
		\(n\), clockwise). <Cite k="hatcher2002" loc="Thm 1.7" />
	</p>
</Theorem>

<Proof>
	<p>Here is the shape of the argument; Hatcher’s proof fills in every detail. There are three steps.</p>
	<ol>
		<li>
			<strong>Lifts exist and are unique.</strong> Every path in the circle has one and only one lift to the spiral staircase starting at a
			chosen storey. Every homotopy of paths lifts too, frame by frame, and continuously.
		</li>
		<li>
			<strong>The winding number is a homotopy invariant.</strong> Lift a homotopy of loops. During the film the lifted endpoint can only
			move continuously, yet at every moment it must sit on a whole number (the loop ends at home). A whole number that varies continuously is constant: to get from \(1\) to \(2\) without a jump, it would have to pass through \(1\tfrac12\). So homotopic loops have equal winding numbers, and it makes sense to speak of the winding number of a <em>class</em> in
			\(\pi_1(S^1)\).
		</li>
		<li>
			<strong>It is a bijective homomorphism.</strong> Lifting \(\alpha\cdot\beta\) means climbing the stairs for \(\alpha\) and then for
			\(\beta\), so winding numbers add: the map is a homomorphism. It is onto, because \(\omega_n\) has winding number \(n\). And it is
			one-to-one, because a loop with winding number \(n\) can be slid onto \(\omega_n\). To see this, straighten its lift into a straight
			ramp from \(0\) to \(n\) (the staircase is a line, so the straight-line film works there) and project the film back down, as in
			Figure 2.3.7.
		</li>
	</ol>
	<p>In particular, only the class of the constant loop \(\omega_0\) goes to \(0\).</p>
</Proof>

<p>This one theorem pays off four times.</p>

<ul>
	<li>
		<strong>The rubber band on the flagpole really is stuck.</strong> Seen from above it is a loop in the plane with the pole removed. Its
		winding number is \(1\), and a band shrunk to a point beside the pole would have winding number \(0\). No film leads from one to the
		other, even if no point of the band is held still, for the same reason as before: a whole number that varies continuously is constant.
	</li>
	<li>
		<strong>The circle is not contractible.</strong> A contractible space has trivial fundamental group, and \(\pi_1(S^1) \cong \Z\) is not
		trivial. That answers the question we left open.
	</li>
	<li>
		<strong>The punctured plane has the same group</strong>, \(\pi_1(\R^2 \setminus \set{0}) \cong \Z\), because it deformation retracts
		onto the circle.
	</li>
	<li>
		<strong>The two paths of Figure 2.3.1 are not homotopic</strong> when they pass on opposite sides of the hole. Go out along
		\(\gamma_0\) and come back along \(\gamma_1\): this loop goes round the hole once, so its winding number is \(1\) or \(-1\). A film from
		\(\gamma_1\) to \(\gamma_0\) with the ends held still would turn it into “out along \(\gamma_0\) and straight back”, a loop of winding
		number \(0\). So there is no such film.
	</li>
</ul>

<Example title="The torus: two independent windings">
	<p>
		The torus is a product of two circles, \(T^2 = S^1 \times S^1\), and a loop in a product is the same thing as a pair of loops, one in each factor. A film in the product is a pair of films, too, and pairs of whole numbers are added entry by entry. So a loop on the torus has two winding numbers: how many times it goes round the hole (the teal direction) and how many
		times round the tube (the gold direction). Together they give \(\pi_1(T^2) \cong \Z \times \Z = \Z^2\)
		<Cite k="hatcher2002" loc="Prop. 1.12" />.
	</p>
	<p>
		<strong>And that settles the question on which <Ref to="topology/spaces" /> ended.</strong> Homeomorphic spaces have isomorphic
		fundamental groups. The group of the sphere is trivial, and the group of the torus is \(\Z^2\). So a sphere is not a doughnut, and this time we have proved it (up to the lifting of paths and films, which we took from Hatcher).
	</p>
	<p>
		One more thing. On the torus the order of trips does not matter: if \(a\) goes round the tube and \(b\) round the hole, then
		\(ab = ba\) in \(\pi_1(T^2)\). You can see why in the gluing square. The loop \(aba^{-1}b^{-1}\) runs round the boundary of the square,
		and the whole square is there for it to shrink across. Remember this; in a moment the square will be punctured.
	</p>
</Example>

<Example title="What a map does to the winding numbers">
	<p>
		We can now work out an induced map \(f_*\). Let \(f \colon S^1 \to S^1\) wrap the circle twice round itself: the point at angle \(\theta\) goes to the point at angle \(2\theta\). A loop that went round \(n\) times now goes round \(2n\) times. So \(f_* \colon \Z \to \Z\) is doubling, \(n \mapsto 2n\).
	</p>
	<p>
		Now let \(j \colon S^1 \to \R^2\) put the circle into the plane, every point where it is. In the plane every loop shrinks, so \(\pi_1(\R^2)\) is trivial and \(j_*\) sends every \(n\) to the one element there is. Both maps are perfectly good maps of spaces. What they do to loops is a homomorphism, and it can be as simple as this.
	</p>
</Example>

<h3 id="every-field">Every field has a number</h3>

<p>
	So far the puncture stayed where it was, and the loop moved. Let us do it the other way round, leave the loop alone and move the puncture. A loop that crosses itself cuts the plane into fields. As long as the puncture
	stays inside one of them, the winding number cannot change, for the same reason as always: it is a whole number, and it varies continuously. So the number belongs to the whole field.
</p>

<p>
	It changes when the puncture crosses the loop, and then by exactly one. To see why, take your place at the puncture again, and stand very close to the loop. While the traveller walks past you on that piece, you turn by almost half a turn. Now
	step across to the other side. The traveller walks past just as before, but this time you have to turn by almost half a turn the other way. Half a turn to the left instead of half a turn to the right makes a difference of one whole
	turn, and the rest of the loop looks almost the same as before. Going across from the traveller’s right to the traveller’s left, you gain one; going back, you lose one.
</p>

<Figure num="2.3.9" title="Every field has a number" hint="Move the boat from field to field · pull the path · then choose a letter">
	<EveryField />
	{#snippet caption()}
		The boat is the puncture, and beside it stands how often the path goes round it. Switch on every field: blue is \(1\), violet \(2\), rose \(3\), and teal is \(-1\), once round clockwise. In the second view the path is the outline of a letter, and every point whose number is not zero turns into ink.
	{/snippet}
</Figure>

<p>
	This gives us the number without following anybody. Far away from the loop it is \(0\), because from there the whole loop lies in one direction and you hardly turn your head. So begin at your puncture, draw a straight line to somewhere far away, and look at every place where the line meets the
	loop. Each of them counts \(+1\) or \(-1\), depending on which side the traveller comes from, and the sum is the winding number.
</p>

<p>
	A computer does this whenever it writes a letter. In a font a letter is no picture but a few closed curves, its outlines, and for every point of the page somebody has to decide whether it becomes ink or stays paper. The usual rule is to draw a line from the point to the edge of the page and to count the crossings with their signs <Cite k="w3c-svg2" />.
	If the sum is zero, the point stays paper, and otherwise it turns into ink. The eye of the <em>a</em> stays white because the inner outline runs the other way round, so that \(1-1 = 0\). And where two strokes of the <em>g</em> overlap a little, the number is \(2\). That is
	why the rule says “not zero” and not “one”.
</p>

<h2 id="figure-eight">When order matters: the figure eight</h2>

<p>
	Every fundamental group so far has been <Term t="abelian-group">abelian</Term>: the order of the trips did not matter. The figure eight
	changes that, and shows us in passing what homology will keep and what it will throw away.
</p>

<p>
	Let \(X = S^1 \vee S^1\) be two circles joined at one point, which we take as the basepoint \(x_0\). Let \(a\) be the loop once round
	the first circle and \(b\) once round the second, both anticlockwise, and write \(a^{-1}, b^{-1}\) for their reverses. Any loop can be
	pulled tight into a sequence of these four moves, recorded as a <dfn>word</dfn> such as \(a\,b\,a^{-1}\,b^{-1}\) or \(a^3 b^{-2} a\)
	(read from left to right: first \(a\) three times, then \(b^{-1}\) twice, then \(a\) once).
</p>
<p>
	Different words can describe the same loop. For example, \(a\,a^{-1}\) goes round and straight back, and shrinks to nothing. If we
	cancel every such pair of neighbours until none is left, we get a <dfn>reduced word</dfn>. The order in which you cancel does not
	matter: you always end with the same reduced word.
</p>

<Theorem title="The fundamental group of the figure eight">
	<p>
		\(\pi_1(S^1 \vee S^1)\) is the <dfn>free group</dfn> on \(a\) and \(b\): its elements are the reduced words in \(a, a^{-1}, b,
		b^{-1}\) (the empty word is the identity), multiplied by writing one word after another and cancelling. Two loops are homotopic if and
		only if they have the same reduced word.
	</p>
</Theorem>

<p>
	You have glimpsed this group before: a warning in <Ref to="foundations/abelian-groups" /> told it apart from the free <em>abelian</em>
	group on \(a\) and \(b\). The hard part of the theorem is that different reduced words give loops that are not homotopic. It is usually proved with van Kampen’s theorem or
	with covering spaces <Cite k="hatcher2002" loc="Example 1.21, §1.3" />, and we shall take it on trust. Figure 2.3.10 shows the idea behind
	the second of these proofs. Build your own loops from the four letters and watch three pictures at once.
</p>

<Figure num="2.3.10" title="Loops on the figure eight" hint="Build a word from the letter keys · tap a letter to remove it · pull it tight">
	<LoopWords />
	<SignNote to="homology/homology-groups">\(H_1\) is the first homology group of a shape.</SignNote>
	{#snippet caption()}
		First the loop, one petal per letter, numbered in order (dashed petals cancel). Then the same trip as a walk on an infinite tree, one
		direction per letter. This tree is the “staircase” of the figure eight, and the end point of the walk is the reduced word. Last, the
		walk on the grid \(\Z^2\), which only remembers how many steps went each way. Compare \(ab\) with \(ba\): different ends on the tree,
		the same end on the grid.
	{/snippet}
</Figure>

<p>
	Try \(ab\) and then \(ba\). As loops, they go round the two circles in opposite orders; as reduced words they are different, so they are
	<em>not</em> homotopic: \(ab \ne ba\) in \(\pi_1\). The fundamental group of the figure eight is not abelian. Now try the
	<dfn>commutator</dfn> \(aba^{-1}b^{-1}\). It goes round each circle once in each direction, so every “net count” is zero, and the walk on
	the grid returns home. Yet the word is already reduced, the walk on the tree ends four steps away, and the loop cannot be shrunk.
</p>

<p>
	And here is the punctured torus again. It deformation retracts onto the figure eight, so its fundamental group is free on \(a\) and
	\(b\) too. The rim of the puncture, which the film of Figure 2.3.4 carried onto \(aba^{-1}b^{-1}\), is therefore a loop that cannot be
	shrunk. Fill the puncture in, and the square is whole again and there to shrink it. The one missing disk is all that stands between the
	free group and \(ab = ba\).
</p>

<Remark title="A puzzle with a picture">
	<p>
		The commutator has a famous party trick. Hang a picture on two nails, with the string wound as \(aba^{-1}b^{-1}\): round the first
		nail, then the second, then the first the other way, then the second the other way. With both nails in, the string is a non-trivial loop
		in the plane minus two points, which is homotopy equivalent to a figure eight, and the picture hangs. Now pull out either nail, say the
		second. Every \(b\) in the word becomes trivial and leaves \(a\,a^{-1}\), which cancels: the picture falls. Demaine and five co-authors
		turned this into a whole theory, with pictures that fall when any one of \(n\) nails is pulled <Cite k="demaine2014" />.
	</p>
</Remark>

<Figure num="2.3.11" title="A picture on two nails" hint="Choose how the string is wound · pull out a nail">
	<PictureHanging />
	{#snippet caption()}
		The string runs from one corner of the picture round the nails and back to the other corner. Its word lists the nails it goes round
		(gold \(a\) and teal \(b\)) and in which direction: \(a\) is clockwise this time, and \(a^{-1}\) the other way. (Either choice will do,
		as long as we keep to it.) Pulling out a nail deletes its letter from the word. If what is left cancels to nothing, the picture falls.
		Wound as \(ab\), the string needs both nails to go; wound as \(aba^{-1}b^{-1}\), either one is enough.
	{/snippet}
</Figure>

<h3 id="loops-around-a-knot">Loops around a knot</h3>

<p>
	(This section is a side trip. If you are tired, go on to “Forgetting the order” and come back when <Ref to="homology/knots" /> needs it.)
</p>

<p>
	Loops that care about order answer a question from <Ref to="topology/spaces" />: why can a trefoil not be untied? Homotopy of the knot
	itself is no help. As a map from the circle into space, every knot is homotopic to a round circle, because a homotopy may pass the string
	through itself; Figure 2.1.8 did just that. The knot is remembered by the space <em>around</em> it, the complement \(\R^3 \setminus K\).
	If you move the knot about in space without passing the string through itself, the complement is carried along by a homeomorphism, and so
	its fundamental group cannot change. If two knots have different groups, neither can be moved onto the other.
</p>

<p>
	The loops in the complement are lassos. Put the basepoint high above the knot, and choose a direction in which to run along the string.
	The drawing of the knot is made of arcs, each a stretch of string from one undercrossing to the next. For each arc there is a lasso that
	drops down, goes once round that arc (always in the same sense, as seen by someone running along the string), and climbs back. Call the
	trefoil’s three lassos \(x\), \(y\) and \(z\).
</p>
<p>
	A lasso can slide along its arc freely. But if you slide it <em>under</em> a crossing it changes, because its tail now has to pass beneath
	the strand on top. So each crossing ties three lassos together by a relation such as \(z = x^{-1}\,y\,x\). Read it from left to right: the lasso \(z\) beyond the crossing is the old lasso \(y\) with a detour. Go once round the upper strand backwards, then do \(y\), then go once round the upper strand forwards. The lassos generate the whole
	group, and these relations are all there is: this is the <dfn>Wirtinger presentation</dfn> of the knot group
	<Cite k="rolfsen1976" loc="Ch. 3" />, and like the group of the figure eight we take it on trust.
</p>

<Figure num="2.3.12" title="Lassos around a trefoil" hint="Slide the lasso under the crossing · choose another crossing · drag to turn">
	<KnotLassos />
	{#snippet caption()}
		Three arcs, three lassos, and one relation at each crossing; from straight above you see the usual drawing of the knot. Slide the gold
		lasso under the ringed crossing and its tail is caught beneath the strand on top; reading along the string gives the relation. In the
		second view each lasso is sent to one of the three flips of the triangle from <Ref to="foundations/groups" /> (tap a flip to change it),
		and each crossing is checked: if the strand on top has the flip \(f_i\) and the arc going in has \(f_j\), then the arc coming out must
		have \(f_i f_j f_i\). With three different flips every check passes, and since flips do not commute, neither do the lassos.
	{/snippet}
</Figure>

<p>
	The test in the second view is a proof. Send \(x, y, z\) to the three flips \(f_1, f_2, f_3\) of the triangle. A flip is its own
	inverse, so a relation \(z = x^{-1}\,y\,x\) becomes \(f_k = f_i f_j f_i\). That is always true for three different flips: do one of them,
	then another, then the first again, and the result is the third. So all three relations hold. Is that enough to say where <em>every</em>
	element of the group goes? It is. Every element is a word in \(x\), \(y\) and \(z\), and two words are equal only when the three
	relations make them so. If the flips obey the relations, equal words go to equal moves of the triangle, and we have a homomorphism from the
	whole knot group to the group of the triangle.
</p>
<p>
	But \(f_1 f_2 \ne f_2 f_1\), and therefore \(xy \ne yx\): the trefoil’s group is not abelian. Compare a circle with no knot in it. Its
	drawing has one arc and no crossings, so there is one lasso and no relation; the elements are \(x^n\) and nothing else, and the group is
	\(\Z\), which is abelian. The groups differ, so no amount of moving the trefoil will untie it. Knot theory, the subject of
	<Ref to="homology/knots" />, is full of arguments like this one: to tell two knots apart, find something computable that sees the
	difference.
</p>

<h3>Forgetting the order: a preview of homology</h3>

<p>
	Back to the figure eight, and to the rim of the punctured torus, which could not be shrunk. The grid in Figure 2.3.10 shows what happens if
	we <em>insist</em> that loops commute, and declare \(ab = ba\) for all elements. A word then remembers only its <dfn>exponent sums</dfn>:
	the total number of \(a\)’s (counting \(a^{-1}\) as \(-1\)) and the total number of \(b\)’s. What is left is \(m\,a + n\,b\), a formal sum
	of the kind you met in <Ref to="foundations/abelian-groups" />: an inventory of loops. The free group has collapsed onto the abelian
	group \(\Z^2\).
</p>
<p>
	Forcing a group to become commutative in the most economical way is called <dfn>abelianization</dfn>. It is one more quotient: divide the group by the subgroup generated by all commutators. In terms of words, two words count as the same when they differ only in the order of their letters. (In a group that is not abelian only special subgroups allow a quotient, as we said in <Ref to="foundations/abelian-groups" />, and this is one of them.) For a free group the recipe is always “count each letter”.
</p>

<p>
	There is a second way to see what homology gives up, and this one is a picture. It starts from the fact that to shrink a loop is the same
	thing as to fill it in.
</p>

<Proposition title="To shrink a loop is to fill it with a disk" id="prop-shrink-fill">
	<p>
		A loop \(\alpha\) at \(x_0\) is path-homotopic to the constant loop if and only if it extends over the disk: there is a continuous
		map \(F\colon D^2 \to X\) whose values once round the rim circle, starting from a chosen point, are those of \(\alpha\).
	</p>
</Proposition>

<Proof>
	<p>
		A film \(H\) that shrinks \(\alpha\) is a map of the square \(I \times I\). Its bottom edge shows \(\alpha\), and the other three
		edges all sit at \(x_0\): the two sides because the basepoint never moves, the top because the last frame is the constant loop.
		Collapse those three edges to a single point. Like the drawstring bag of <Ref to="topology/gluing" />, the square closes up, this time
		into a disk whose rim is the bottom edge. And \(H\) passes to a continuous map of that disk, because it gives all the glued points the same value. Figure 2.3.13 draws the three edges together. Run backwards, the same construction turns a disk that spans \(\alpha\) into a film that shrinks it <Cite k="hatcher2002" loc="Ex. 1.1.5" />.
</p>
</Proof>

<Figure num="2.3.13" title="To shrink a loop is to fill it" hint="Draw the three edges together · run through the frames">
	<ShrinkFill />
	{#snippet caption()}
		The square is the whole film: position \(s\) across, time \(t\) up, one frame (teal) at each height. The gold edges stay at \(x_0\) all the time. Drawn together, they become one point, and the frames become smaller and smaller loops that fill a disk with rim \(\alpha\).
	{/snippet}
</Figure>

<p>
	So the fundamental group asks of every loop: <em>is it the rim of a disk?</em> This is the rubber-band test of the Prelude, the test that
	most popular accounts of holes have in mind. Homology will ask a more generous question: <em>is the loop the rim of some surface?</em> The
	surface may be a disk or something more complicated, handles and all. It only has to have two sides, like a sheet of paper; the proper
	word is <em>orientable</em>, and <Ref to="topology/manifolds" /> explains it. (A Möbius band will not do. Its rim runs twice round the
	core, as you saw in Figure 2.3.4, and homology notices.)
</p>
<p>
	The Prelude announced that the two questions can have different answers. Now you can see it happen. The rim of the puncture, the
	commutator \(aba^{-1}b^{-1}\), cannot be shrunk; yet it is the entire edge of a surface, namely the rest of the torus. So homology counts
	it as zero, just as the grid does. The waist of the two-handled surface in the Prelude is another such loop. (André Henriques draws that
	one in his Oxford lecture on chains and cycles; see Further reading.)
</p>

<KeyIdea>
	<p>
		The first homology group is the abelianized fundamental group: for a path-connected space,
		\[ H_1(X) \;\cong\; \pi_1(X)^{\mathrm{ab}}. \]
		This is the Hurewicz theorem in dimension one, and we shall come back to it in <Ref to="homology/invariance" hash="hurewicz" />
		<Cite k="hatcher2002" loc="Thm 2A.1" />. Homology keeps the net count of how often a loop goes round each hole, and forgets the order.
		That is just the information on the grid. For the figure eight, \(H_1 \cong \Z^2\); for the circle and the torus, whose fundamental
		groups were already abelian, \(H_1\) is \(\Z\) and \(\Z^2\).
	</p>
</KeyIdea>

<p>
	Why trade the richer group for the poorer one? Because the fundamental group is hard. Its words can be as complicated as they like, and
	there are spaces built from finitely many points, arcs and disks for which no computer program can decide whether two words describe the
	same loop. That is not a gap in our skill: the problem is provably unsolvable <Cite k="boone1958" />,
	<Cite k="hatcher2002" loc="Cor. 1.28" />. The higher homotopy groups \(\pi_n\) are wilder still.
</p>
<p>
	Homology gives up the order of loops, and in exchange it can be <em>computed</em>, by the linear algebra of
	<Ref to="foundations/linear-algebra" />, in every dimension at once; the hollow of the sphere, which no loop could feel, is seen along the
	way. It also lets loops leave home. When order no longer matters there is no need for a basepoint at which every trip starts. A loop
	set free in this way is the simplest example of a <em>cycle</em>, and cycles are where Part III begins, once three more chapters have
	built the shapes they will run on.
</p>

<p>
	How hard is the fundamental group? Hard enough that a famous question about the simplest possible group is still open. The knot group
	above was given by <em>generators</em> (the lassos) and <em>relations</em> (one per crossing), and such a description is called a
	<dfn>presentation</dfn>. You met presentations in <Ref to="foundations/abelian-groups" hash="presentations" />, but there the letters were
	allowed to change places; here they are not. Some presentations are nothing but the one-element group in disguise, and the problem is to
	recognise them.
</p>

<Conjecture k="andrews-curtis">
	<p>
		Every presentation gives a space built from one point, one loop for each generator and one disk for each relation, whose
		fundamental group is the group presented. When there are as many relations as generators and the group is trivial, that space
		has the homology of a point, and in fact it can be shrunk to a point. The conjecture says that the shrinking can always be done
		in a particularly simple, controlled way, one step at a time.
	</p>
</Conjecture>

<p>
	The loops can wait for a while. What we need first is a better supply of shapes. So far we have met surfaces one at a time, as they came. Is
	there a complete list? There is, and the way to it starts from something you can check standing in a field: up close, a surface looks flat.
	That is the business of <Ref to="topology/manifolds" />.
</p>

<h2 id="exercises">Exercises</h2>

<Exercise level={1} title="Everything is homotopic in ℝⁿ">
	<p>Show that any two continuous maps \(f, g\colon X \to \R^n\) are homotopic, whatever the space \(X\).</p>
	{#snippet hint()}
		<p>Write down the straight-line film, and check the three things a homotopy needs: it is continuous, it starts at \(f\), it ends at \(g\).</p>
	{/snippet}
	{#snippet solution()}
		<p>
			Let \(H(x,t) = (1-t)\,f(x) + t\,g(x)\). It is continuous, because it is built from the continuous functions \(f\), \(g\) and
			\((x,t) \mapsto t\) by multiplying and adding coordinates. Its values lie in \(\R^n\) (there is nothing to avoid). And
			\(H(x,0) = f(x)\), \(H(x,1) = g(x)\). So \(f \simeq g\). The same argument works for maps into any convex subset of \(\R^n\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={1} title="Contractible spaces are path-connected">
	<p>
		Let \(H\colon X \times I \to X\) be a homotopy from \(\id_X\) to the constant map with value \(x_0\). Use it to join any two points
		\(x, y \in X\) by a path.
	</p>
	{#snippet solution()}
		<p>
			The map \(\gamma_x(t) = H(x,t)\) is continuous (a restriction of \(H\)), with \(\gamma_x(0) = x\) and \(\gamma_x(1) = x_0\): a path
			from \(x\) to \(x_0\). Likewise \(\gamma_y\) runs from \(y\) to \(x_0\). Then \(\gamma_x\) followed by the reverse of \(\gamma_y\) is a
			path from \(x\) to \(y\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="The punctured plane onto the circle">
	<p>
		For \(x \in \R^2 \setminus \set{0}\) let \(H(x,t) = (1-t)\,x + t\,x/\abs{x}\). Check carefully that \(H\) is a deformation retraction of
		the punctured plane onto the unit circle: (a) \(H(x,0) = x\); (b) \(H(x,1) \in S^1\); (c) \(H(a,t) = a\) for \(a \in S^1\); (d) the film
		never passes through the origin.
	</p>
	{#snippet solution()}
		<p>
			(a) At \(t = 0\), \(H(x,0) = x\). (b) At \(t = 1\), \(H(x,1) = x/\abs{x}\), which has length \(1\). (c) If \(\abs{a} = 1\) then
			\(a/\abs{a} = a\) and \(H(a,t) = (1-t)a + ta = a\). (d) \(H(x,t) = \bigl((1-t) + t/\abs{x}\bigr)\,x\) is a positive number times the
			non-zero vector \(x\), so it is never \(0\). Finally, \(H\) is continuous because \(x \mapsto \abs{x}\) is continuous and non-zero on
			the punctured plane.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="The alphabet up to homotopy">
	<p>
		In the Letter Lab of <Ref to="topology/spaces" />, homeomorphism sorted the 26 capital letters into eight classes. Sort them again, as
		thin curves in the same plain font, but this time by homotopy type. How many classes are left? Then find two letters that are homotopy
		equivalent but not homeomorphic.
	</p>
	{#snippet hint()}
		<p>Count the independent loops. For homeomorphism, count the pieces left when you remove a well-chosen point.</p>
	{/snippet}
	{#snippet solution()}
		<p>
			Three classes are left. Contractible (no loops): C E F G H I J K L M N S T U V W X Y Z. One loop, \(\simeq S^1\): A D O P Q R. Two
			loops, \(\simeq S^1 \vee S^1\): B. (The font matters less than it did for homeomorphism. In some fonts the tail of Q only touches the
			circle and in others it crosses it; that changes the points where strokes meet, but not the number of loops.)
		</p>
		<p>
			For a pair, take \(\mathsf T\) and \(\mathsf X\). Both are contractible. But removing the crossing point of \(\mathsf X\) leaves four
			pieces, and no point of \(\mathsf T\) does that: its junction leaves three. A homeomorphism would carry the crossing point to a point
			with the same property, so they are not homeomorphic.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Winding numbers add">
	<p>
		(a) What is the winding number of the loop \(\alpha(s) = (\cos 4\pi s, -\sin 4\pi s)\)? (b) What is the winding number of
		\(\omega_3 \cdot \omega_{-1}\)? (c) Why does (b) illustrate that the winding number turns concatenation into addition?
	</p>
	{#snippet solution()}
		<p>
			(a) As \(s\) runs from \(0\) to \(1\), the angle \(-4\pi s\) decreases by \(4\pi\): two full turns clockwise. The winding number is
			\(-2\). (b) The lift climbs \(3\) storeys during the first half of the time and descends \(1\) during the second, a total of \(2\). (c)
			In general the lift of \(\alpha\cdot\beta\) is the lift of \(\alpha\) followed by the lift of \(\beta\) shifted to start where the first
			ended, so the total climbs add: the winding number of \(\alpha\cdot\beta\) is the winding number of \(\alpha\) plus that of
			\(\beta\). This is the homomorphism property in the proof of \(\pi_1(S^1) \cong \Z\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Homotopy equivalence is transitive">
	<p>
		Suppose \(f\colon X \to Y\) and \(h\colon Y \to Z\) are homotopy equivalences, with homotopy inverses \(g\colon Y \to X\) and
		\(k\colon Z \to Y\). Show that \(h \circ f\colon X \to Z\) is a homotopy equivalence.
	</p>
	{#snippet hint()}
		<p>
			Try \(g \circ k\) as the map going back. You may use that if \(u \simeq v\) then \(p \circ u \circ q \simeq p \circ v \circ q\) (apply
			\(p\) to every frame of the film, and feed it points through \(q\)).
		</p>
	{/snippet}
	{#snippet solution()}
		<p>
			\((g \circ k) \circ (h \circ f) = g \circ (k \circ h) \circ f \simeq g \circ \id_Y \circ f = g \circ f \simeq \id_X\), using
			\(k \circ h \simeq \id_Y\) and the hint. Similarly \((h \circ f) \circ (g \circ k) = h \circ (f \circ g) \circ k \simeq h \circ k \simeq
			\id_Z\). In both lines we show one film after another, which is allowed because \(\simeq\) is transitive for maps.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Reducing words">
	<p>
		In the free group on \(a, b\): (a) reduce \(a\,b\,b^{-1}a\,b^{-1}a^{-1}a\,b\); (b) compute the exponent sums of the original word and of the reduced one, and check that they agree;
		(c) is \(a\,b\,a^{-1}\) equal to \(b\) in \(\pi_1(S^1 \vee S^1)\)? Are they equal after abelianizing?
	</p>
	{#snippet solution()}
		<p>
			(a) Cancel \(b\,b^{-1}\): \(a\,a\,b^{-1}a^{-1}a\,b\). Cancel \(a^{-1}a\): \(a\,a\,b^{-1}b\). Cancel \(b^{-1}b\): \(a^2\). (b) The
			exponent sum of \(a\) in the original word is \(1 + 1 - 1 + 1 = 2\) and that of \(b\) is \(1 - 1 - 1 + 1 = 0\), matching \(a^2\).
			Cancelling never changes exponent sums, since it removes one \(+1\) and one \(-1\). (c) \(a\,b\,a^{-1}\) is reduced and differs from
			\(b\), so they are different elements of \(\pi_1\): going round \(a\), then \(b\), then back round \(a\) is a different loop from just
			\(b\). After abelianizing both become \(0\,a + 1\,b = b\): equal.
		</p>
	{/snippet}
</Exercise>

<Exercise level={3} title="Two nails">
	<p>
		The plane with two points removed, \(P = \R^2 \setminus \set{p, q}\), deformation retracts onto a figure eight, so \(\pi_1(P)\) is free
		on the loops \(a\) (round \(p\)) and \(b\) (round \(q\)). (a) Compute the winding numbers of the commutator \(aba^{-1}b^{-1}\) around
		\(p\) and around \(q\). (b) Explain why it is nevertheless not homotopic to a constant loop in \(P\), but becomes homotopic to one if
		\(q\) is filled back in.
	</p>
	{#snippet solution()}
		<p>
			(a) Around \(p\), only the \(a\)’s wind: \(+1 - 1 = 0\). Around \(q\), only the \(b\)’s: \(+1 - 1 = 0\). (b) In \(\pi_1(P)\) the word
			\(aba^{-1}b^{-1}\) is reduced and non-empty, so it is not the identity: winding numbers, being abelian, are blind to it. If \(q\) is
			filled in, the space becomes \(\R^2 \setminus \set{p}\), whose fundamental group is \(\Z\), generated by \(a\); the loop \(b\) now
			shrinks to the constant loop, so the word becomes \(a\,a^{-1}\), which cancels. This is the puzzle of the picture on two nails, and a
			first example of a loop that homotopy sees and homology does not.
		</p>
	{/snippet}
</Exercise>

<h2 id="summary">Summary</h2>

<Recap>
	<ul>
		<li>
			A <strong>homotopy</strong> \(H\colon X \times I \to Y\) is a continuous film of maps from \(f\) to \(g\); “homotopic” (\(\simeq\)) is
			an equivalence relation. A <strong>path</strong> is a trip, timing included, and in a film of paths we usually hold the ends still.
		</li>
		<li>
			Spaces are <strong>homotopy equivalent</strong> (\(X \simeq Y\)) when there are maps both ways whose round trips are homotopic to the
			identity. This is much coarser than homeomorphism: it forgets thickness and dimension and keeps the pattern of holes.
		</li>
		<li>
			A <strong>deformation retraction</strong> squashes a space onto a subspace that stays still: the annulus and the punctured plane onto a
			circle, the Möbius band onto its core, the punctured torus onto a figure eight. A space that is homotopy equivalent to a point, such as
			\(\R^n\) or any cone, is <strong>contractible</strong>.
		</li>
		<li>
			Homotopy classes of loops at a basepoint form the <strong>fundamental group</strong> \(\pi_1(X, x_0)\): multiplying is running one
			loop and then the other, and inverses run backwards. It is a homotopy invariant.
		</li>
		<li>
			\(\pi_1(S^1) \cong \Z\) via the <strong>winding number</strong>, \(\pi_1(T^2) \cong \Z^2\) and \(\pi_1(S^2) = 0\). So a sphere is not
			homeomorphic to a torus. Yet \(S^2\) is not contractible either: loops cannot see its hollow.
		</li>
		<li>
			\(\pi_1(S^1 \vee S^1)\) is <strong>free</strong> on \(a, b\) and not abelian: \(ab \ne ba\). Abelianizing keeps only the net counts
			and gives \(\Z^2\), a preview of \(H_1(X) \cong \pi_1(X)^{\mathrm{ab}}\).
		</li>
		<li>
			A loop can be shrunk if and only if it is the rim of a <strong>disk</strong>. Homology will be content with the rim of any
			<strong>orientable surface</strong>. That is why the commutator, the rim of a punctured torus, counts as zero there.
		</li>
	</ul>
</Recap>

<h2 id="further-reading">Further reading</h2>

<FurtherReading items={reading} />
