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
	import Tone from '$lib/components/prose/Tone.svelte';
	import Term from '$lib/components/prose/Term.svelte';
	import Ref from '$lib/components/prose/Ref.svelte';
	import FurtherReading from '$lib/components/prose/FurtherReading.svelte';
	import Cite from '$lib/components/prose/Cite.svelte';
	import TorusCloud from '$lib/figures/homology/persistence/TorusCloud.svelte';
	import FaceCloud from '$lib/figures/homology/persistence/FaceCloud.svelte';
	import GrowingBalls from '$lib/figures/homology/persistence/GrowingBalls.svelte';
	import CechVsRips from '$lib/figures/homology/persistence/CechVsRips.svelte';
	import FlipBook from '$lib/figures/homology/persistence/FlipBook.svelte';
	import WaterLevel from '$lib/figures/homology/persistence/WaterLevel.svelte';
	import Playground from '$lib/figures/homology/persistence/Playground.svelte';
	import ReductionStepper from '$lib/figures/homology/persistence/ReductionStepper.svelte';
	import StabilityDemo from '$lib/figures/homology/persistence/StabilityDemo.svelte';
	import AppGallery from '$lib/figures/homology/persistence/AppGallery.svelte';
	import HexagonSphere from '$lib/figures/homology/persistence/HexagonSphere.svelte';
	import FarClouds from '$lib/figures/homology/persistence/FarClouds.svelte';
	import { readings } from '$lib/figures/homology/persistence/readings';
</script>

<Epigraph author="Robert Ghrist" source="Barcodes: The Persistent Topology of Data (2008)"
	>In the context of high-dimensional data, algebraic topology works like a telescope, revealing objects and features not visible to the
	naked eye.</Epigraph
>

<p class="lead">
	Every measurement is a point. A weather station that logs temperature, pressure and humidity once an hour turns each hour into a point
	with three coordinates. A photograph cut into tiny tiles turns each tile into a point with one coordinate per pixel. A molecule is a
	handful of points, its atoms, floating in space. Collect enough measurements and you hold a <em>cloud</em> of points, and somewhere in
	that cloud there may be a shape: separate clumps, a loop, a cavity. Homology was built to count such things. Yet a cloud of points, taken
	literally, has no shape at all. It is dust.
</p>

<p>
	Knots turned up in the laboratory uninvited; this time we take homology there on purpose. The way to make it see a shape in dust is to ask
	about the data at <em>every scale at once</em>. The answer is a picture called a <em>barcode</em>. It can be trusted even when the data are
	noisy, and a computer finds it with nothing more than the column operations of <Ref to="homology/computing" />.
</p>

<p>
	The method finds things nobody expected. In 2008 Gunnar Carlsson and three colleagues took the commonest high-contrast \(3 \times 3\)
	patches of grey from ordinary photographs, each patch a point with nine coordinates, and asked what shape the cloud makes. The barcodes
	pointed to a Klein bottle. The one-sided surface of <Ref to="topology/gluing" />, which cannot sit in ordinary space without passing
	through itself, was hiding in the statistics of everyday pictures. We return to that study near the end of the chapter, along with sensor
	networks, viruses, brains, glass and galaxies.
</p>

<Ahead>
	<p>
		You need three things from the road behind you: chains with \(\Z/2\) coefficients (<Ref to="homology/chains" />), where adding two sets
		keeps what occurs an odd number of times; Betti numbers (<Ref to="homology/homology-groups" />); and the reduction of boundary matrices (<Ref to="homology/computing" />). For two of the theorems you also need to know when two spaces are homotopy equivalent (<Ref to="topology/homotopy" />) and what a map does to homology classes (<Ref to="homology/invariance" />). To these we add one new idea. Instead of a single photograph of a shape we watch a whole
		<em>film</em>, and follow each hole from the frame in which it is born to the frame in which it dies.
	</p>
	<p>
		Two things from this chapter will travel on. The <em>nerve</em>, a way to turn overlapping pieces into a complex, becomes the backbone of
		<Ref to="cohomology/sheaves" />. And in <Ref to="big-picture/horizons" /> a loop found in a cloud of data will give every data point an
		angle of its own.
	</p>
</Ahead>

<!-- ─────────────────────────────────────────────────────────────────────── -->
<h2 id="point-clouds">Dots that want to be a shape</h2>

<p>
	First the vocabulary. A <dfn>point cloud</dfn> is a finite set of points
	\[ P = \set{p_1, p_2, \dots, p_n} \]
	in some space \(\R^d\), together with the distances between them. Here \(\R^d\) (read “R d”) is the space of lists of \(d\) real
	numbers: a point of \(\R^2\) is a pair \((x, y)\), a point of \(\R^3\) a triple, and a point of \(\R^{9}\) a list of nine numbers. The
	distance between two points \(p = (x_1, \dots, x_d)\) and \(q = (y_1, \dots, y_d)\) comes from Pythagoras’ theorem, applied to the differences of their coordinates (for more than three coordinates the same rule is <Ref to="prelude/distance" hash="distance-in-n">the definition of distance</Ref>):
	\[ \abs{p - q} = \sqrt{(x_1 - y_1)^2 + (x_2 - y_2)^2 + \dots + (x_d - y_d)^2}. \]
	The left-hand side is read “the distance from \(p\) to \(q\)”. (Distances, balls and metric spaces were introduced in
	<Ref to="topology/spaces" />.)
</p>

<p>
	The examples of the opening all fit. A station that measures \(d\) quantities produces one point of \(\R^d\) per reading. A
	\(3 \times 3\) patch of a grey photograph is nine brightness values, a point of \(\R^{9}\), and a thousand photographs give millions of
	them. The atoms of a protein or of a piece of glass are points of \(\R^3\). And if you record how busily \(N\) neurons are firing, every
	moment of time becomes a point of \(\R^N\).
</p>

<p>
	Now look at <a href="#fig-torus">Figure 3.8.1</a>. It shows a few hundred points in space, slowly turning. Raise the number of points and,
	somewhere along the way, you stop seeing dots and start seeing a <em>torus</em>, a hollow tube that closes up into a ring. Nobody drew the
	surface. Your eyes made it up.
</p>

<Figure id="fig-torus" num="3.8.1" title="Dots in space" hint="Drag to turn it · choose the number of points · switch its shadow on">
	<TorusCloud />
	{#snippet caption()}
		Points sampled at random from the surface of a torus in \(\R^3\), with a little noise. With 50 points you see a scatter; with a few
		hundred you see a torus. The surface itself is nowhere in the data. Switch it on to check your eye. The shadow depends on how you turn the
		cloud: stand the ring upright and it is a narrow bar, lay it flat and it is a wide ring.
	{/snippet}
</Figure>

<p>
	The mathematician Shmuel Weinberger, thinking of the paintings of Georges Seurat, which are made of thousands of separate dots of
	colour, described what your eye has just done:
</p>
<blockquote>
	“The eye, or the brain, performs the marvelous task of taking the sense data of individual points and assembling them into a coherent
	image of a continuum — it infers the continuous from the discrete.”
	<br /><span class="ui cite">Shmuel Weinberger, “What is … persistent homology?” <Cite k="weinberger2011" loc="p. 36" /></span>
</blockquote>

<p>
	There is a catch. In three dimensions you can turn the cloud and look. In nine, or in twenty thousand, you cannot.
</p>

<p id="faces">
	Take the 93 people whose portraits are in this book. Cut every portrait into \(28 \times 28\) tiles and write down how bright each tile is, as we did
	in <Ref to="prelude/distance" hash="pictures" />. (Here the brightest tile of each portrait counts as \(1\), so that nobody is far from everybody else only because the photograph is dark.) Each portrait is then a list of 784 numbers, one point of \(\R^{784}\), and together
	they are a cloud of 93 points. Nobody can look at this cloud. But the distance between two of its points is no harder to work out than in the plane,
	and we can look at its <Ref to="prelude/distance" hash="shadow">shadows</Ref>. Most of them are narrow and tell us next to nothing. So we look for the widest one. (This is called <dfn>principal
	component analysis</dfn>.) In it, people who look alike often stand side by side.
</p>

<Figure id="fig-faces" num="3.8.2" title="Ninety-three people, ninety-three points" hint="Compare two of them · tap somebody · join what is close">
	<FaceCloud />
	{#snippet caption()}
		<em>Two of them:</em> how far Descartes is from somebody else, worked out from all 784 tiles. <em>The cloud:</em> its widest shadow in the plane. The people
		were moved apart a little so that nobody hides anybody. Nobody told the computer about beards, glasses or bald heads; all it had were the
		numbers. <em>Its shape:</em> two points are joined when they are at most \(r\) apart, and three that are joined to each other span a triangle. All
		distances are the true ones, in 784 dimensions. The picture is only a shadow, so two points that are joined need not look close.
	{/snippet}
</Figure>

<p>
	Even the widest shadow in the plane shows only about a fifth of how much these pictures vary, and two people who stand side by side in it may be far apart. The distances know better. So we
	need an eye made of arithmetic: a procedure that takes a list of points and reports the shape they suggest, in any dimension, without anybody looking.
</p>

<p>
	Homology seems made for the job. It counts pieces (\(b_0\)), loops (\(b_1\)) and cavities (\(b_2\)), and a computer can do the counting. But ask
	it about the cloud <em>as it stands</em> and the answer is disappointing. A set of \(n\) separate points has \(n\) components and nothing
	else: \(b_0 = n\), and every other <Term t="betti-number">Betti number</Term> is \(0\). All that topology finds in a finite set of points
	is how many there are <Cite k="otter2017" loc="§1" />. The shape is not <em>in</em> the points; it is in how the points sit relative to one
	another. We have to supply the glue.
</p>

<Remark title="A word about β">
	<p>
		In this book Betti numbers are written \(b_k\). In data science you will very often see \(\beta_k\) (beta) instead; it means the same
		thing.
	</p>
</Remark>

<Question>
	<p>
		The computer sees only a list of coordinates. How would <em>you</em> convince it that the points of Figure 3.8.1 lie on a torus? Or, to
		begin more modestly, that eighteen points in the plane lie on a circle? Think for a moment before you read on.
	</p>
</Question>

<!-- ─────────────────────────────────────────────────────────────────────── -->
<h2 id="thickening">Thickening the dots</h2>

<p>
	The simplest glue is blur. Replace every point by a small disk around it. If two points are close, their disks overlap and the two
	points become part of one blob; if the points lie around a circle, the disks join up into a ring.
</p>

<p>
	Formally, for a radius \(r \ge 0\), the <dfn>closed ball</dfn> of radius \(r\) around \(p\) is
	\[ B(p, r) = \setb{x \in \R^d}{\abs{x - p} \le r}, \]
	“the set of all points within distance \(r\) of \(p\)”. In the plane it is a disk; in space, a solid ball. The cloud
	<em>thickened by \(r\)</em> is the union of all these balls:
	\[ U_r = B(p_1, r) \cup B(p_2, r) \cup \dots \cup B(p_n, r). \]
	Unlike the bare cloud, \(U_r\) is a genuine shape, with genuine homology.
</p>

<p>
	When do two of the balls meet? When the gap between their centres is at most twice the radius, and only then:
	\[ B(p, r) \cap B(q, r) \neq \varnothing \iff \abs{p - q} \le 2r. \]
	Keep this “\(2r\)” in mind; it will come back many times.
</p>

<Figure id="fig-balls" num="3.8.3" title="Grow the balls" hint="Press play, or drag across the strip below the picture">
	<GrowingBalls />
	{#snippet caption()}
		Eighteen points with a disk of radius \(r\) around each. The strip underneath records, for every \(r\), the number of pieces \(b_0\)
		and of holes \(b_1\) of the union \(U_r\). Small radii give dust, middle radii a ring, large radii a blob. While there is a hole, it
		is tinted rose.
	{/snippet}
</Figure>

<p>Let the radius grow in <a href="#fig-balls">Figure 3.8.3</a> and watch the cloud pass through three stages.</p>
<ul>
	<li>
		<strong>Dust.</strong> For tiny \(r\) every disk is alone: eighteen pieces, no holes, \(b_0 = 18\) and \(b_1 = 0\). This is just the
		bare cloud again.
	</li>
	<li>
		<strong>A ring.</strong> As \(r\) grows, neighbouring disks touch and pieces merge. Around \(r = 0.36\) the last gap in the necklace
		closes, and \(b_1\) jumps to \(1\). (One straggler, up and to the right, stays on its own a little longer, until
		\(r \approx 0.46\).)
	</li>
	<li>
		<strong>A blob.</strong> Keep going and the disks crowd into the middle. Near \(r = 0.95\) they cover the centre, the hole fills, and
		\(b_1\) drops back to \(0\). From then on there is one featureless blob.
	</li>
</ul>

<p>
	So which radius tells the truth? None of them, on its own. Too small, and we see dust; too big, and we see a blob. In a less tidy cloud the
	middle radii also show small accidental holes, where three or four disks happen to leave a gap between them. And hunting for the one best
	radius would be a mistake <Cite k="ghrist2008" loc="p. 65" />, because there may be none. A cloud can contain a small ring and a large one,
	so different in size that by the time the disks have closed the large ring, the small one is long filled in.
</p>

<p>
	Homology is no help here, because it has no sense of proportion. The words that stood at the head of
	<Ref to="homology/cycles-and-boundaries" /> were in fact a complaint. Here is the whole of it: “the standard topological constructs of
	homology and homotopy offer no such slack in their strident rigidity: a hole is a hole no matter how fragile or fine”
	<Cite k="ghrist2008" loc="p. 65" />. The tiny accidental gap between three disks counts as much as the big ring. What we need is a sense of
	proportion, and persistence supplies it.
</p>

<KeyIdea>
	<p>
		Do not choose a scale. Let \(r\) run through <em>all</em> values, watch the shape change, and record how long each feature lives.
		Features that persist over a long range of scales are good candidates for real structure; features that flicker in and out are
		candidates for noise.
	</p>
</KeyIdea>

<p>
	The strip under Figure 3.8.3 is a first step: it records the Betti numbers at every scale. (Such a graph is called a <em>Betti curve</em>.)
	But counts are not enough. Suppose the strip showed \(b_1 = 1\) from \(r = 0.2\) to \(r = 0.9\). That could be one hole that lives the
	whole time. It could also be one hole on \([0.2, 0.5)\) handing over to a different hole on \([0.5, 0.9)\). (An interval written
	\([a, b)\) contains its left end \(a\) but not its right end \(b\); we use such <Term t="interval"><em>half-open</em> intervals</Term> throughout.) The numbers are the
	same in both cases. We have to keep track of <em>which</em> hole is which as \(r\) changes, and for that the computer needs something it can
	compute with: a simplicial complex.
</p>

<!-- ─────────────────────────────────────────────────────────────────────── -->
<h2 id="cech-and-rips">From balls to complexes: Čech and Vietoris–Rips</h2>

<p>
	A computer cannot store a union of disks: there are infinitely many points in it. What it <em>can</em> do, very well, is compute the
	homology of a simplicial complex, by reducing boundary matrices as in <Ref to="homology/computing" />. So we want a
	<Term t="simplicial-complex">simplicial complex</Term>, built from the points, that has the same holes as the union of balls. There are two
	standard choices. The first is exact, the second is cheap.
</p>

<h3>The nerve: recording who overlaps whom</h3>

<p>
	There is a general recipe for turning a family of sets into a complex. Suppose you have sets \(U_1, \dots, U_n\). Make one vertex for each
	set, and fill in a simplex on a group of vertices whenever the corresponding sets have at least one point in common. Two overlapping
	sets give an edge, three sets with a common point give a triangle, and so on.
</p>

<Definition id="def-nerve" title="Nerve">
	<p>
		The <dfn>nerve</dfn> of a finite family of sets \(U_1, \dots, U_n\) is the abstract simplicial complex with vertices \(1, \dots, n\)
		in which \(\set{i_0, \dots, i_k}\) is a simplex exactly when
		\[ U_{i_0} \cap U_{i_1} \cap \dots \cap U_{i_k} \neq \varnothing. \]
	</p>
</Definition>

<p>
	This really is a simplicial complex in the sense of <Ref to="topology/simplicial-complexes" />: if a group of sets has a common point,
	so does every smaller group, so every face of a simplex is again a simplex. Apply the recipe to the balls of a point cloud and you get
	the first of our two complexes.
</p>

<Definition id="def-cech" title="Čech complex">
	<p>
		The <dfn>Čech complex</dfn> of a point cloud \(P\) at radius \(r\), written \(\check C_r(P)\), is the nerve of the balls
		\(B(p_1, r), \dots, B(p_n, r)\). So a set of points \(\set{p_{i_0}, \dots, p_{i_k}}\) spans a simplex exactly when their balls of
		radius \(r\) share at least one point.
	</p>
</Definition>

<p>
	(Čech is pronounced roughly “check”, after the Czech mathematician Eduard Čech.) There is a handy way to test the condition: turn it
	round. If the balls around some points all contain \(x\), then each of those points is within \(r\) of \(x\), so the ball around \(x\)
	contains all of them; and the other way about. So a group of points enters the Čech complex at the radius of the <em>smallest ball that
	encloses them</em>. For two points that is half their distance, as we saw. For three points it depends on the shape of their triangle: if the triangle is acute (all three angles less than \(90^\circ\)), it is the radius of the circle through all three corners. If one angle is \(90^\circ\) or more, it is half the longest side, because the disk that has the longest side as its diameter already contains the third corner.
</p>

<p>
	Why go to the trouble? Because of a classical theorem, which goes back to Karol Borsuk in 1948 and which we state without proof
	<Cite k="borsuk1948,hatcher2002" loc="Cor. 4G.3" />.
</p>

<Theorem id="thm-nerve" title="The nerve theorem">
	<p>
		Let \(U_1, \dots, U_n\) be closed convex sets in \(\R^d\). Then the nerve of the family has the same homotopy type as the union
		\(U_1 \cup \dots \cup U_n\). In particular, since balls are convex, for every point cloud \(P\), radius \(r\) and dimension \(k\),
		\[ H_k\big(\check C_r(P)\big) \;\cong\; H_k(U_r). \]
	</p>
	<p>
		The first statement also holds for open sets in \(\R^d\) that form a <dfn>good cover</dfn>, which means that every nonempty
		intersection of some of them is contractible.
	</p>
</Theorem>

<p>
	Let us unpack the words. A set is <em>convex</em> if it contains the straight segment between any two of its points; balls are convex,
	and so is any intersection of balls. A space is <Term t="contractible">contractible</Term> if it can be shrunk continuously to a single
	point inside itself; a convex set can, since every point can slide along a straight line to one fixed point. “The same homotopy type” (see
	<Ref to="topology/homotopy" />) means that the two spaces are <Term t="homotopy-equivalence">homotopy equivalent</Term>: one can be deformed
	into the other, allowing collapses but no tearing. Such spaces have the same homology (<Ref to="homology/invariance" />). So the Čech complex,
	a finite list of simplices, has the pieces, the loops and the cavities of the union of balls, no more and no fewer.
</p>

<Warning title="The good-cover condition matters">
	<p>
		Cover a circle by two overlapping arcs, like two hands closed round a mug, overlapping in front and at the back. Each arc is contractible, but the two arcs meet in
		<em>two</em> separate pieces, and two separate pieces are not contractible. The nerve has two vertices and one edge (the arcs do
		overlap): a segment, with no hole. The union is the whole circle, with a hole. The nerve theorem does not apply, and indeed its
		conclusion fails. Three shorter arcs, each overlapping the next, do better: their nerve is a hollow triangle. With balls in \(\R^d\) you
		need not worry, because intersections of balls are convex.
	</p>
</Warning>

<h3>The Vietoris–Rips complex: only pairs matter</h3>

<p>
	The Čech complex is faithful but fussy. To decide whether ten points form a simplex you must find their smallest enclosing ball, which
	needs their coordinates and some geometry. The second construction asks a much cheaper question, a question about <em>pairs</em> only.
</p>

<Definition id="def-rips" title="Vietoris–Rips complex">
	<p>
		The <dfn>Vietoris–Rips complex</dfn> of \(P\) at radius \(r\), written \(\mathrm{VR}_r(P)\), has a simplex on
		\(\set{p_{i_0}, \dots, p_{i_k}}\) exactly when every two of these points are within distance \(2r\) of each other:
		\[ \abs{p_{i_a} - p_{i_b}} \le 2r \quad \text{for all } a, b. \]
		In words: the balls of radius \(r\) meet <em>in pairs</em>.
	</p>
</Definition>

<p>
	Once you know the edges, then, you know everything: a simplex is present as soon as all of its edges are. Such a complex is called a
	<dfn>flag complex</dfn> (or clique complex). The Čech and the Rips complex have the same vertices, and they have the same edges, since in
	both an edge appears at the moment two balls touch. They can disagree about triangles and everything above.
</p>

<Notation title="Radius or diameter? Check before you compare">
	<p>
		In this book \(r\) is always the <strong>radius</strong> of the balls, so a Rips edge appears when two points are at distance at most
		\(2r\). Many books and programs instead use a “diameter” or “proximity” parameter \(\varepsilon = 2r\): an edge when the distance is
		at most \(\varepsilon\). The surveys of Ghrist and of Chazal and Michel do so for Rips <Cite k="ghrist2008,chazal-michel2021" />, so our
		numbers are half of theirs. (The playground of Figure 3.8.7 shows both \(r\) and \(2r\).) Bars are always half-open intervals \([b, d)\).
	</p>
</Notation>

<Figure id="fig-cech-rips" num="3.8.4" title="Čech versus Rips" hint="Drag the points · play or scrub r · try the other configurations">
	<CechVsRips />
	{#snippet caption()}
		The same points at the same radius, completed in two ways. Three points at mutual distance 2: for \(1 \le r \lt 2/\sqrt3 \approx
		1.155\) the disks meet in pairs but leave a tiny gap in the middle (rose dot). The Čech complex is a hollow triangle with
		\(b_1 = 1\), matching the union; the Rips complex fills the triangle in.
	{/snippet}
</Figure>

<p>
	Let us check the three-point picture by hand. Put three points at the corners of an equilateral triangle with side \(2\). The triangle has height \(\sqrt3\), <Ref to="prelude/distance" hash="ex-equilateral">by Pythagoras</Ref>, and the centre lies two thirds of the way down from each corner. So the distance from each corner to the centre is \(\frac23\sqrt3 = 2/\sqrt3 \approx 1.155\). All three edges appear at \(r = 1\), in both complexes. The Rips complex
	fills the triangle at the same moment, since all three edges are present. The Čech complex waits until the three disks share a point, and
	the first point they share is the centre, at \(r = 2/\sqrt 3\). So for \(1 \le r \lt 1.155\) the Čech complex is a hollow triangle with
	\(b_1 = 1\), and the union of disks really does have a tiny hole in the middle. Čech is right about the union, as the nerve theorem
	promises. Rips is not.
</p>

<p>Fortunately, the two complexes can never drift far apart.</p>

<Proposition id="prop-sandwich" title="Rips is sandwiched between two Čech complexes">
	<p>For a point cloud \(P\) in \(\R^d\) and any \(r \ge 0\),</p>
	\[ \check C_r(P) \;\subseteq\; \mathrm{VR}_r(P) \;\subseteq\; \check C_{\sqrt2\, r}(P). \]
	<p>In the plane the second inclusion even holds with \(2r/\sqrt3 \approx 1.155\,r\) in place of \(\sqrt2\, r \approx 1.414\,r\).</p>
</Proposition>

<Proof>
	<p>
		The first inclusion is the triangle inequality. If the balls around some points share a point \(x\), then every two of the points,
		\(p\) and \(q\), satisfy \(\abs{p - q} \le \abs{p - x} + \abs{x - q} \le r + r = 2r\), so they span a Rips simplex. The second
		inclusion says that points which are pairwise within \(2r\) always fit inside one ball of radius \(\sqrt 2\, r\). This is a classical
		fact of Euclidean geometry, Jung’s theorem of 1901 <Cite k="jung1901" />, whose proof we omit. In the plane its sharpest form gives
		\(2r/\sqrt3\), and the equilateral triangle we just met shows that no smaller radius will do.
	</p>
</Proof>

<p>
	Why would anyone use the less faithful complex? Because it needs so little. To build \(\mathrm{VR}_r(P)\) you only need the table of
	distances between pairs of points: no coordinates, no geometry. So Rips works even for data that are not points in space at all, as long as
	you can say how far apart two items are: genomes, documents, people in a network. It is also cheap to store, since the edges determine
	everything, and quick to build in any dimension.
</p>

<p>
	The price is that Rips can disagree with the union of balls. It can have simplices of any dimension, higher than that of the space the points
	live in, and now and then it invents features that are not there. The sandwich is the reassurance. To get from \(\mathrm{VR}_r\) to
	\(\mathrm{VR}_{\sqrt2 r}\) a class must pass through the Čech complex that lies between them, \(\check C_{\sqrt2 r}\). If it arrives alive,
	it was alive there, and there it is an honest hole in the union of balls of radius \(\sqrt2\, r\).
</p>

<Question>
	<p>
		In Figure 3.8.4, choose <em>Hexagon</em> and set \(r = 0.93\). Six points in a flat plane, and the Rips complex reports \(b_2 = 1\): a
		cavity, like the inside of a hollow ball. How can a flat picture enclose a cavity? Keep the question; we answer it among
		<a href="#caveats">the caveats</a>.
	</p>
</Question>

<!-- ─────────────────────────────────────────────────────────────────────── -->
<h2 id="filtrations">Filtrations: a film instead of a photograph</h2>

<p>
	As \(r\) increases, simplices are added and never removed: if points are within \(2r\) of each other, they are certainly within \(2s\)
	for every \(s \ge r\). So the Rips complexes form a growing family, each containing the one before. This is what persistence works with.
</p>

<Definition id="def-filtration" title="Filtration">
	<p>
		A <dfn>filtration</dfn> of a finite simplicial complex \(K\) is a nested family of subcomplexes, one for each value of a parameter
		\(r\), such that
		\[ K_r \subseteq K_s \quad \text{whenever } r \le s, \]
		and \(K_r = K\) once \(r\) is large enough. In practice a filtration is described by giving every simplex \(\sigma\) of \(K\) an
		<dfn>entrance time</dfn> \(f(\sigma)\), with a face never entering after the simplices it belongs to; then \(K_r\) consists of the
		simplices with \(f(\sigma) \le r\).
	</p>
</Definition>

<Example title="The Rips and Čech filtrations">
	<p>
		In the Vietoris–Rips filtration of a point cloud, the entrance time of a simplex is half the largest distance between two of its
		points:
		\[ f(\sigma) = \tfrac12 \max_{p, q \in \sigma} \abs{p - q}, \qquad \mathrm{VR}_r(P) = \setb{\sigma}{f(\sigma) \le r}. \]
		A face involves fewer pairs, so it never enters later. In the Čech filtration the entrance time is the radius of the smallest ball
		enclosing the simplex’s points.
	</p>
</Example>

<p>
	Although \(r\) varies continuously, the complex changes only at the finitely many entrance times. A filtration is therefore like a film
	with finitely many different frames. We can even slow it down so that only one simplex arrives at a time: list the simplices as
	\(\sigma_1, \sigma_2, \dots, \sigma_m\) in order of entrance time, breaking ties by putting lower-dimensional simplices first and then
	using the labels. In this list every simplex comes after all of its faces. So wherever you stop the film, what you see is a complex.
</p>

<h3>Every simplex either creates or destroys</h3>

<p>
	You have seen a film like this before, in Figure 3.3.10 of <Ref to="homology/homology-groups" />. There each simplex that arrived created one
	class or killed one, and nothing else happened. Here is the reason again, more slowly, because the algorithm of this chapter rests on it.
</p>

<p>
	We work with \(\Z/2\) <Term t="chain">chains</Term>, where a chain is just a set of simplices, and adding two chains keeps the simplices
	that occur an odd number of times (<Ref to="homology/chains" />). Suppose a \(k\)-simplex \(\sigma\) arrives. Its boundary
	\(\partial\sigma\), the set of its faces of dimension \(k-1\), was already there, and it is a <Term t="cycle">cycle</Term>, because
	\(\partial\partial = 0\). There are two cases.
</p>
<ul>
	<li>
		<strong>\(\partial\sigma\) was already a <Term t="boundary">boundary</Term></strong>, say \(\partial\sigma = \partial c\) for a chain
		\(c\) of the old complex. Then \(\sigma + c\) is a cycle, because
		\(\partial(\sigma + c) = \partial\sigma + \partial c = 2\,\partial\sigma = 0\) mod 2. It is a brand-new \(k\)-dimensional class: it
		contains \(\sigma\), and it bounds nothing, since no \((k+1)\)-simplex with \(\sigma\) as a face exists yet. So \(b_k\) goes up by one.
		We call \(\sigma\) <dfn>positive</dfn>: it creates.
	</li>
	<li>
		<strong>\(\partial\sigma\) was not a boundary.</strong> Then it went round a genuine \((k-1)\)-dimensional hole. Now it is the boundary
		of \(\sigma\), so that hole is filled and \(b_{k-1}\) goes down by one. We call \(\sigma\) <dfn>negative</dfn>: it destroys. No new
		\(k\)-cycle appears, because any new one would have the form \(\sigma + c\) with \(\partial\sigma = \partial c\), and that is the first
		case.
	</li>
</ul>
<p>
	Why two cases and not three? Ask the second of the four ideas that run through this book: kernels and images, what is crushed to zero and
	what gets reached. With \(\sigma\) the space of \(k\)-chains has grown by one dimension, and rank–nullity
	(<Ref to="foundations/linear-algebra" />) leaves only two places for it to go: into the kernel of \(\partial_k\), as a new cycle, or into its
	image, as a new boundary.
</p>
<p>
	Vertices are always positive: each new point is a new piece. An edge joining two different pieces is negative (two components become
	one), while an edge inside one piece is positive (it closes a loop). A triangle that fills a loop still open is negative. A triangle whose
	boundary was already a boundary, such as the last face of a hollow tetrahedron, is positive: it closes off a cavity.
</p>
<p>
	In both cases the alternating sum of Betti numbers \(\sum_i (-1)^i b_i\) changes by \((-1)^k\), and so does \(\sum_i (-1)^i n_i\), where
	\(n_i\) is the number of \(i\)-simplices. That is how the ledger of <Ref to="homology/homology-groups" /> balanced, and why
	\(\chi = \sum_i (-1)^i b_i\). The positive simplices were called creators there, and the negative ones killers. Persistence adds one entry to
	every line of the ledger: <em>which</em> earlier creator does the killer undo?
</p>

<Figure id="fig-flipbook" num="3.8.5" title="A filtration, one simplex at a time" hint="Press play, or step with the arrows">
	<FlipBook />
	{#snippet caption()}
		The Vietoris–Rips filtration of five points, one simplex per step. Teal steps destroy a class (two pieces merge, or a loop is
		filled); gold steps create one (a new loop). The barcode grows with the film: a bar starts when its class is born and stops when it
		dies.
	{/snippet}
</Figure>

<p>
	Step through <a href="#fig-flipbook">Figure 3.8.5</a>. First the five points appear: five pieces, five bars. Then the edges arrive in order
	of length. The first four join pieces together; then the edge \(04\) closes a loop around the middle, and a gold bar starts. Next the
	diagonal \(02\) closes a small loop, but the triangle \(012\) arrives in the very same instant and fills it. A class born and killed at
	once would be a bar of length zero, and we do not draw those. The same happens with \(03\) and \(023\). Finally the triangle \(034\) fills
	the last gap, the big loop becomes the boundary of three triangles, and its bar ends.
</p>

<!-- ─────────────────────────────────────────────────────────────────────── -->
<h2 id="birth-and-death">Births, deaths and the elder rule</h2>

<p>
	We can now say precisely what it means for a hole to persist. The key is that every class has a future. If \(r \le s\), a cycle of
	\(K_r\) is still a cycle of \(K_s\), and a boundary of \(K_r\) is still a boundary of \(K_s\), because the chain that it bounds is still
	there. So each class of \(H_k(K_r)\) has a well-defined <em>future</em> in \(H_k(K_s)\): the class of the same cycle. (This is the
	<Term t="induced-map">map induced</Term> by the inclusion, as in <Ref to="homology/invariance" />.) As \(r\) grows, three things can happen
	to a class. It can stay alive. It can become zero, when its cycles become boundaries. Or it can become equal to another class: the two
	merge.
</p>

<Definition id="def-birth-death" title="Birth, death, persistence">
	<p>
		A class \(\gamma\) in \(H_k(K_b)\) is <dfn>born</dfn> at \(b\) if it is not the future of any class that existed before \(b\). It
		<dfn>dies</dfn> at \(d \gt b\) if at \(d\) it becomes zero or merges into an older class, one that was born earlier. Its
		<dfn>persistence</dfn> (or lifetime) is \(d - b\). A class that never dies has death \(d = \infty\).
	</p>
</Definition>

<p>
	Two pieces merge when an edge joins them; that is easy to picture. But loops merge too. Fill in the strip between two loops, and they become
	homologous, as in <Ref to="homology/cycles-and-boundaries" />: from then on they are one hole seen twice.
</p>

<p>
	When two classes merge, only one of them can go on. Which one has died? There is a convention, called the <dfn>elder rule</dfn>
	<Cite k="edelsbrunnerharer2010" loc="§VII.1, p. 150" />: the older one lives on, and the younger one ends. It sounds like a matter of
	manners, but it is worth seeing why it is right.
</p>

<p>
	The best place to watch it is not a point cloud but a landscape. Take a function \(f\) of one variable, the height of a mountain
	range, and let water rise to level \(t\). The flooded part \(\setb{x}{f(x) \le t}\) (a <dfn>sublevel set</dfn>) falls into separate
	lakes. As \(t\) increases these sets grow, so they form a filtration, and their pieces, the lakes, have a barcode in \(H_0\).
</p>

<Figure id="fig-elder" num="3.8.6" title="The elder rule" hint="Drag the water level in the picture, or press play">
	<WaterLevel />
	{#snippet caption()}
		Lakes in a landscape. A lake is born when the water reaches a valley floor. By the elder rule it dies when it spills over a pass into a
		lake with a <em>lower</em> floor. Each bar runs from a floor height to a pass height and is coloured like its lake; when two lakes
		merge, the merged lake keeps the colour of the older one.
	{/snippet}
</Figure>

<p>
	Raise the water in <a href="#fig-elder">Figure 3.8.6</a>. Valley \(B\) is the deepest, so its lake is born first; then \(D\), \(A\) and
	\(C\) follow, each born when the water reaches its floor. At the pass between \(B\) and \(C\) the two lakes merge. Lake \(C\) is the
	younger, because its floor is higher and it was born later. By the elder rule its bar ends there, and the merged lake carries on as \(B\).
</p>

<p>
	This is the choice that makes the bars count correctly. For any two levels \(t \le u\), the number of bars that cover the whole stretch
	from \(t\) to \(u\) equals the number of lakes at level \(u\) that already held water at level \(t\). Kill the older lake instead, and the
	count goes wrong: take \(t\) after the birth of \(B\) but before the birth of \(C\), and \(u\) just above the pass. The merged lake has
	held water all along, and no bar would say so.
</p>

<p>
	In a Rips filtration every point is born at the same moment, \(r = 0\), so all of them are equally old. We break the tie by the labels:
	smaller label, older piece. You saw this in Figure 3.8.5. When the pieces \(\set{0,1,2}\) and \(\set{3,4}\) met, the piece whose oldest
	point is \(3\) was declared the younger, and its bar ended.
</p>

<Remark title="Clustering at every scale">
	<p>
		Each finite \(H_0\) bar of a Rips filtration ends at an edge that joins two pieces, and these edges together form a
		<em>minimum spanning tree</em> of the points: the cheapest network of edges that connects all of them. So the \(H_0\) barcode lists the
		lengths of the edges of that tree (halved, in our radius convention). Statisticians know the picture as single-linkage hierarchical
		clustering <Cite k="gower-ross1969" />. Persistence in dimension 0 is clustering at every scale.
	</p>
</Remark>

<!-- ─────────────────────────────────────────────────────────────────────── -->
<h2 id="barcodes">Barcodes and persistence diagrams</h2>

<p>
	Births and deaths can be drawn. Give every class an interval from its birth to its death, and stack the intervals.
</p>

<Definition id="def-barcode" title="Barcode and persistence diagram">
	<p>
		The <dfn>barcode</dfn> of a filtration in dimension \(k\) is the collection (with repetitions allowed) of the intervals
		\([b, d)\) of the \(k\)-dimensional classes, drawn as horizontal bars. The <dfn>persistence diagram</dfn> records the same
		information as points \((b, d)\) of the plane, birth across and death up. Since \(d \gt b\), every point lies above the diagonal
		\(d = b\); classes that never die are drawn on a separate line marked \(\infty\) at the top.
	</p>
</Definition>

<p>
	Wait: <em>every</em> class? If \(\alpha\) and \(\beta\) are classes, so is \(\alpha + \beta\), and we do not want a bar for each sum. We want
	bars for a <em>basis</em>. But the homology changes from frame to frame, and so do its bases. Can we choose them so that they fit together
	along the whole film? Over a field such as \(\Z/2\) we can, and that is a theorem.
</p>

<Theorem id="thm-structure" title="Persistence splits into bars">
	<p>
		For a filtration of a finite simplicial complex, with coefficients in a field such as \(\Z/2\), one can choose a basis of every
		\(H_k(K_r)\) so that the bases are compatible: whenever \(r \le s\), each basis class of \(H_k(K_r)\) goes to a basis class of
		\(H_k(K_s)\) or to zero, and no two of them go to the same basis class. Each basis class then has one birth and one death (or never
		dies), and so one interval \([b, d)\). The collection of these intervals does not depend on the choices made.
	</p>
</Theorem>

<p>
	In other words, the film can be pulled apart into threads. Pick up a basis class at its birth and follow it from frame to frame. It stays a
	basis class, and never runs into another one, until one day it is zero. That thread is its bar.
</p>

<p>
	But the lakes <em>did</em> run into each other! They did, and the way out is a good choice of basis. When lake \(C\) of Figure 3.8.6 is born next to \(B\), do not take “lake \(C\)” as the new basis class. Take the difference of the two, which mod 2 is their sum, a drop in \(C\) plus a drop in \(B\).
	It says: “\(C\) is not joined to \(B\) yet.” When the lakes meet, the two drops lie in one lake, their sum becomes a boundary, and the class
	goes to zero. Nothing merges, one class ends, and it is the younger one. The elder rule has turned into linear algebra.
</p>

<p>
	The theorem was proved by Afra Zomorodian and Gunnar Carlsson in 2005 <Cite k="zomorodian-carlsson2005" />. The algebra behind it is a close
	relative of the classification of finitely generated abelian groups in <Ref to="foundations/abelian-groups" />, and the algorithm of the
	next section finds the bars. A barcode is to a whole film what a Betti number is to a single frame <Cite k="ghrist2008" loc="p. 67" />. It
	is read like this.
</p>
<ul>
	<li>
		<strong>Betti numbers at a single scale.</strong> \(b_k(K_r)\) is the number of \(k\)-bars that contain \(r\). Draw a vertical line
		at \(r\) and count the bars it crosses. In the diagram, count the points with \(b \le r \lt d\): the points in the upper-left quadrant
		with its corner on the diagonal at \((r, r)\).
	</li>
	<li>
		<strong>What survives from one scale to another.</strong> The number of bars that contain the whole interval \([r, s]\) is the number
		of independent classes alive at \(r\) that are still alive, and still independent, at \(s\). It is called a
		<dfn>persistent Betti number</dfn> \(b_k^{r,s}\), and in the language of <Ref to="foundations/linear-algebra" /> it is the rank of the map
		\(H_k(K_r) \to H_k(K_s)\).
	</li>
	<li>
		<strong>Long and short.</strong> A long bar, or a point far above the diagonal, is a feature that survives over a wide range of
		scales. A short bar, or a point hugging the diagonal, flickers in and out.
	</li>
</ul>

<p>
	Now you can play. <a href="#fig-playground">Figure 3.8.7</a> computes the full Vietoris–Rips barcode of a point cloud. (Every triangle gets
	in sooner or later, so every loop dies in the end.) It links three views: the cloud with its disks and its complex at the current radius,
	the barcode, and the diagram.
</p>

<Figure
	id="fig-playground"
	num="3.8.7"
	title="The persistence playground"
	hint="Drag points · switch to Add or Erase to edit · drag across the barcode · hover or tap a bar"
>
	<Playground />
	{#snippet caption()}
		The barcode (\(H_0\) teal, \(H_1\) gold) and persistence diagram of the Vietoris–Rips filtration of the cloud above, with the
		current radius \(r\) marked in both. Hover over or tap a gold bar to see the loop it tracks: the <Tone night="white" day="dark" /> edge that closes it at its
		birth and the teal triangle that fills it at its death. A teal bar shows the piece that dies.
	{/snippet}
</Figure>

<p>Some things to try:</p>
<ul>
	<li>
		<strong>Noisy circle.</strong> One long gold bar, and a crowd of short teal bars plus one teal bar that never ends. Slide \(r\) into
		the long gold bar and the picture shows a ring with \(b_1 = 1\). Hover over the bar to see its loop.
	</li>
	<li>
		<strong>Two circles.</strong> Two long gold bars, of which the small circle’s ends first, and one long teal bar: the two clusters stay
		apart until the disks bridge the gap between them.
	</li>
	<li><strong>Figure eight.</strong> Two long gold bars, one for each lobe.</li>
	<li><strong>Blob.</strong> Only short gold bars. This is what “no robust loop” looks like.</li>
	<li>
		<strong>Random.</strong> A scatter of short and medium bars. Random points do leave empty patches, some of them fairly large, but none
		as dominant as the circle’s hole. Press <em>New sample</em> a few times and compare.
	</li>
	<li>
		<strong>Break it.</strong> Load the noisy circle, choose <em>Add</em>, and put one point in the middle of the circle. Watch the long
		gold bar shrink. Then <em>Clear</em> and draw your own shapes.
	</li>
</ul>

<p>
	“Long bars are signal, short bars are noise” is the usual first reading <Cite k="ghrist2008" loc="p. 65" />, and it is a good rule of thumb.
	It is only that. As Herbert Edelsbrunner and John Harer put it, “noise is in the eye of the beholder”
	<Cite k="edelsbrunner-harer2008" loc="p. 257" />. There are applications in which the small, short-lived rings are the very structure being
	studied <Cite k="otter2017" loc="§1" />. Persistence <em>measures</em>; deciding what matters is still your job.
</p>

<!-- ─────────────────────────────────────────────────────────────────────── -->
<h2 id="reduction">How the computer finds the bars</h2>

<p>
	You could compute the homology of every frame of the film separately, with the methods of <Ref to="homology/computing" />. The hard
	part is matching classes between frames: which hole at \(r = 0.4\) is “the same” as which hole at \(r = 0.5\)? The standard algorithm,
	due to Herbert Edelsbrunner, David Letscher and Afra Zomorodian <Cite k="elz2002" />, avoids the question. It does everything in one
	sweep, from left to right, through one matrix.
</p>

<p>
	List all simplices in filtration order, \(\sigma_1, \dots, \sigma_m\), each simplex after its faces. The <dfn>filtration boundary
	matrix</dfn> \(D\) is the \(m \times m\) matrix over \(\Z/2\) with
	\[ D[i, j] = \begin{cases} 1 & \text{if } \sigma_i \text{ is a face of } \sigma_j \text{ of one dimension less}, \\ 0 & \text{otherwise}. \end{cases} \]
	So column \(j\) lists the boundary of \(\sigma_j\). It is just the boundary matrices \(\partial_1, \partial_2, \dots\) of
	<Ref to="homology/computing" /> put into one, with rows and columns in order of arrival. For a nonzero column, define
	\[ \mathrm{low}(j) = \text{the row of the lowest } 1 \text{ in column } j. \]
	The rows run from old to young, so the lowest \(1\) belongs to the youngest simplex in the boundary, the one that arrived last.
</p>

<Definition id="def-reduction" title="The reduction algorithm">
	<p>Work through the columns from left to right. For each \(j = 1, 2, \dots, m\):</p>
	<ul>
		<li>
			while column \(j\) is nonzero and some earlier column \(j' \lt j\) has \(\mathrm{low}(j') = \mathrm{low}(j)\), add column \(j'\)
			to column \(j\) (mod 2).
		</li>
	</ul>
	<p>Then read off the answer:</p>
	<ul>
		<li>
			if column \(j\) ends nonzero with \(\mathrm{low}(j) = i\), then \(\sigma_i\) created a class and \(\sigma_j\) killed it: a bar
			\([f(\sigma_i), f(\sigma_j))\) in dimension \(\dim \sigma_i\);
		</li>
		<li>
			if column \(j\) ends zero, \(\sigma_j\) is positive; if moreover \(j\) is nobody’s low, its class never dies: a bar
			\([f(\sigma_j), \infty)\).
		</li>
	</ul>
</Definition>

<p>
	That is the whole algorithm. It is Gaussian elimination over \(\Z/2\) (<Ref to="foundations/linear-algebra" />), done with columns and with
	one restriction: you may only add a column to a column on its <em>right</em>, an older simplex to a younger one. Think of each finished column as the
	owner of the row of its low. When a new column has its low in a row that already has an owner, the two <em>clash</em>: we add the owner to the
	new column and look again. <a
		href="#fig-reduction">Figure 3.8.8</a
	> runs it on the smallest interesting filtration: three vertices at time \(0\), the edges \(01\), \(12\), \(02\) at times \(1\), \(2\),
	\(3\), and the triangle \(012\) at time \(4\).
</p>

<Figure id="fig-reduction" num="3.8.8" title="The reduction algorithm, step by step" hint="Press play, or step with the arrows">
	<ReductionStepper />
	{#snippet caption()}
		The filtration boundary matrix of a triangle being built. Shaded cells mark each column’s low; rose cells have just changed. Column
		\(02\) clashes twice, becomes zero, and so creates the loop; the triangle’s column then has its low at \(02\), so the triangle kills
		that loop. The result is the barcode \(H_0\colon [0,\infty), [0,1), [0,2)\) and \(H_1\colon [3,4)\).
	{/snippet}
</Figure>

<p>
	In the example, column \(01\) has its low at vertex \(1\) and column \(12\) at vertex \(2\): the two edges kill the pieces born with these
	vertices. (Ties are broken by labels, so the younger vertex dies.) Column \(02\) has its low at vertex \(2\) as well, and that row is
	taken by column \(12\). So we add column \(12\), and the low moves up to vertex \(1\). That row is taken by column \(01\), so we add this
	one too, and the column becomes zero. The edge \(02\) has therefore created something, and the columns we added say what: \(01 + 12 + 02\)
	is the loop it closed. The triangle’s column has its low at \(02\), a row that nobody owns. So the triangle kills the loop born with
	\(02\), and we get the bar \([3, 4)\).
</p>

<Intuition title="Why does it work?">
	<p>
		Follow one column. Column \(j\) starts as the boundary of \(\sigma_j\), a cycle made of older simplices. Each addition puts in the
		boundary of a chain that was there already. So the cycle is replaced by a <em>homologous</em> one, and with each step its youngest
		simplex, the low, gets older. The game can end in two ways.
	</p>
	<p>
		If the column becomes zero, then \(\partial\sigma_j\) was a boundary all along, and \(\sigma_j\) created a class. If instead the column
		gets stuck at a low \(i\) that nobody owns, then no homologous cycle was complete any earlier than this one. (Suppose there were one. Its difference from our column would be a boundary whose low is \(i\). But every boundary made so far is a sum of finished columns, and their lows are all different, so the low of the sum is the low of one of them. Then row \(i\) would have an owner.) Our cycle was complete the moment
		\(\sigma_i\) arrived, and it is filled in the moment \(\sigma_j\) arrives: one birth, one death, one bar. (In dimension \(0\) the row
		\(i\) is the oldest vertex of the younger piece. The elder rule is built into the word “lowest”.)
	</p>
	<p>
		A theorem known as the Pairing Lemma guarantees that the pairs do not depend on the order in which you perform the additions <Cite
			k="edelsbrunnerharer2010"
			loc="§VII.1"
		/>.
	</p>
</Intuition>

<h3>Computational reality</h3>

<p>
	For a handful of points this is instant. For real data it is a serious computation, for two reasons.
</p>
<ul>
	<li>
		<strong>Size.</strong> A Rips complex on \(n\) points can have \(\binom n2\) edges, one for each pair, and \(\binom n3\) triangles, one
		for each triple. For \(n = 1000\) points that is \(499{,}500\) edges and \(166{,}167{,}000\) triangles. And computing \(H_k\) needs all
		simplices up to dimension \(k + 1\).
	</li>
	<li>
		<strong>Time.</strong> In the worst case the standard algorithm takes time proportional to the cube of the number of simplices, and
		examples are known where the worst case really happens.
	</li>
</ul>
<p>
	In practice it runs far faster, thanks to a few tricks. One is called <em>clearing</em>: as soon as a triangle’s column has its low at some
	edge, we know that this edge is a creator, so its own column will end at zero and nobody needs to reduce it. Another is to reduce the
	<em>transposed</em> matrix instead, which gives the same bars with far less work. That matrix belongs to cohomology, the subject of
	Part IV; the reversed arrows are earning their keep before we have even met them properly.
</p>
<p>
	Ulrich Bauer’s program <strong>Ripser</strong> combines these tricks with some others <Cite k="bauer2021" />. In a benchmark of 2017 it was
	the fastest library for Vietoris–Rips complexes, ahead of <strong>GUDHI</strong> and DIPHA <Cite k="otter2017" />. Figure 3.8.7 follows the
	same strategy on a small scale: transposed matrix, clearing, and the whole barcode of 64 points, with their forty thousand or so triangles,
	in a fraction of a second, in your browser.
</p>

<!-- ─────────────────────────────────────────────────────────────────────── -->
<h2 id="stability">Stability: why barcodes can be trusted</h2>

<p>
	Real measurements are never exact. If a tiny wobble of the data could change the barcode completely, barcodes would be useless. It cannot,
	provided we measure the change in the right way, and this section says what the right way is.
</p>

<p>
	How far apart are two persistence diagrams? Try to <em>match</em> their points one to one, moving each point as little as possible. To
	move \((b, d)\) to \((b', d')\) costs \(\max(\abs{b - b'}, \abs{d - d'})\), the larger of the two shifts. There is one more option, and we
	cannot do without it: a point may instead be matched to the diagonal, at a cost of \((d - b)/2\). (Move \(b\) up and \(d\) down by half the
	length of the bar, and they meet.) So short bars can appear or disappear cheaply, as they should. A bar of length zero is no bar at all.
</p>

<Definition id="def-bottleneck" title="Bottleneck distance">
	<p>
		A matching of two persistence diagrams pairs each point of either diagram with a point of the other or with the diagonal. The
		<dfn>bottleneck distance</dfn> \(d_B(\mathcal D, \mathcal D')\) is the smallest number \(\delta\) for which there is a matching in which
		no point moves by more than \(\delta\).
	</p>
</Definition>

<Theorem id="thm-stability" title="Stability">
	<p>
		If every point of a cloud \(P\) is moved by at most \(\delta\), giving a cloud \(P'\), then in every dimension \(k\) the persistence
		diagrams of the Vietoris–Rips filtrations of \(P\) and \(P'\) satisfy
		\[ d_B\big(\mathcal D_k(P), \mathcal D_k(P')\big) \;\le\; \delta, \]
		and the same holds for the Čech filtrations. (In the diameter convention \(\varepsilon = 2r\), the bound reads \(2\delta\).)
	</p>
</Theorem>

<p>
	David Cohen-Steiner, Herbert Edelsbrunner and John Harer proved this for functions <Cite k="ceh2007" />: if two functions differ by at most
	\(\delta\) everywhere, their diagrams are within bottleneck distance \(\delta\). The version for point clouds follows from it and from later
	work of Frédéric Chazal, Vin de Silva and Steve Oudot <Cite k="chazal-desilva-oudot2014" />.
</p>

<p>
	Half of the reason is easy to see. Moving each point by at most \(\delta\) changes every distance by at most \(2\delta\) (the triangle
	inequality again), so it changes the entrance time of every Rips simplex by at most \(\delta\). The same simplices enter, and each entrance
	is merely re-timed a little. But some may now overtake others, so the new film can have frames that the old one never had. The other half of
	the theorem says that even so, no feature moves by more than \(\delta\).
</p>

<Figure id="fig-stability" num="3.8.9" title="Stability" hint="Set the noise δ · press New noise for a different jiggle">
	<StabilityDemo />
	{#snippet caption()}
		Every point is pushed a random distance of at most \(\delta\) (rose segments). Hollow markers show the original diagram, solid ones
		the new diagram, joined by the best matching. Each long-lived point stays inside its dashed box of half-width \(\delta\); points may
		only appear or vanish inside the rose band near the diagonal. The computed bottleneck distances never exceed \(\delta\).
	{/snippet}
</Figure>

<p>What does the theorem promise to a single bar?</p>
<ul>
	<li>
		A bar longer than \(2\delta\) cannot disappear: matching it to the diagonal would cost more than \(\delta\). It survives, and each of
		its ends moves by at most \(\delta\).
	</li>
	<li>A bar shorter than \(2\delta\) may vanish, and new bars shorter than \(2\delta\) may appear.</li>
</ul>
<p>
	This is the precise sense in which long bars are robust. Weinberger suggests a thought experiment <Cite k="weinberger2011" loc="p. 37" />.
	Pour water into two valleys. One is the smooth bowl of the parabola \(x^2\). The other is the same bowl covered all over with tiny ripples, each rising and falling by at most \(1\): the function \(x^2 + \sin(10000x)\). They never differ by more than \(1\), so their
	diagrams are within distance \(\delta = 1\): the big valley is still there, its floor moved by at most \(1\). But the second function wiggles about sixteen hundred times per unit of length (one wave for every \(2\pi\) that \(10000x\) grows), and as long as \(\abs{x} \lt 5000\) every wiggle makes a small valley of its own.
	(Farther out the parabola is steeper than the wiggles, and they no longer make valleys.) That is a flood of some sixteen million new bars!
	Yet each of them has length at most \(2 = 2\delta\), the most that the theorem allows to appear out of nothing.
</p>

<Warning title="Moving points is not adding points">
	<p>
		The theorem controls clouds whose points move a little. It promises nothing about a new point far from all the others, or in the middle
		of a circle. Such an outlier is far from every original point, so in the sense of the theorem it is a large change. You saw in the
		playground what one point at the centre does to a circle’s bar.
	</p>
</Warning>

<!-- ─────────────────────────────────────────────────────────────────────── -->
<h2 id="applications">What persistence has found</h2>

<p>
	Since the early 2000s persistent homology has become a standard tool of <em>topological data analysis</em>, and the telescope from the top
	of the chapter has been pointed at everything from photographs to galaxies. <a href="#fig-gallery">Figure 3.8.10</a> sketches six of the
	things it has seen. Two of them deserve to be told in full.
</p>

<Figure id="fig-gallery" num="3.8.10" title="A gallery of applications" hint="Schematic pictures, not data">
	<AppGallery />
	{#snippet caption()}
		Six fields where persistence has found structure. The pictures are schematic sketches of the idea, not the data of the cited studies.
	{/snippet}
</Figure>

<p>
	<strong>A Klein bottle in photographs.</strong> Gunnar Carlsson, Tigran Ishkhanov, Vin de Silva and Afra Zomorodian
	<Cite k="carlsson2008" /> studied millions of \(3 \times 3\) patches cut from photographs, normalised for brightness and contrast, and kept
	the densest ones. The \(H_1\) barcode had one long bar. The patches crowd around a circle, and the points of the circle are “edge” patches,
	light on one side and dark on the other, one for each angle at which the edge can lie. At finer density settings three circles appear, and
	\(H_2\), computed with \(\Z/2\) and \(\Z/3\) coefficients, points to a Klein bottle that contains them all.
</p>

<p>
	Why two kinds of coefficients? Over \(\Z/2\) a Klein bottle and a torus have the same Betti numbers, \(1, 2, 1\). Over \(\Z/3\) the torus
	keeps them, but the Klein bottle has \(1, 1, 0\): the torsion of <Ref to="homology/computing" /> at work. The study had a curious
	by-product. Horizontal and vertical edges stand out from the others, and what singles them out seems to be gravity rather than the grid of
	pixels: the world, not the camera <Cite k="ghrist2008" loc="p. 71" />.
</p>

<p>
	<strong>A torus in a brain.</strong> <em>Grid cells</em> are the neurons with which a rat’s brain keeps track of where the rat is. In 2022
	Richard Gardner and colleagues <Cite k="gardner2022" /> recorded hundreds of them at once, and took the joint activity of one group of them
	at each moment as a point in a space of many dimensions. The barcode of the cloud had one long bar in dimension \(0\), two in dimension
	\(1\) and one in dimension \(2\). One, two, one: the Betti numbers of a torus. The ring of Figure 3.8.1, which your own eye made out of
	dots, turned up inside a brain.
</p>

<p>And more briefly:</p>
<ul>
	<li>
		<strong>Sensor networks.</strong> Scatter sensors over a region. Each can detect what is near it and hear the sensors nearby, but none
		knows where it is. From the graph of who can hear whom, Vin de Silva and Robert Ghrist built Rips complexes, and proved that, under
		suitable assumptions on the ranges and with a fence of sensors around the region, a homology computation certifies that the sensing disks
		leave no gap <Cite k="desilva-ghrist2007" />.
	</li>
	<li>
		<strong>Evolution.</strong> Pure descent draws a tree, and a tree has no loops. So loops in the persistent \(H_1\) of
		genetic-distance data betray lineages that have exchanged genes, as Joseph Chan, Gunnar Carlsson and Raul Rabadán observed for viruses
		<Cite k="chan2013" />.
	</li>
	<li>
		<strong>Neurons again.</strong> Chad Giusti, Eva Pastalkova, Carina Curto and Vladimir Itskov joined two neurons by an edge when their
		activity was strongly correlated, lowered the bar for “strongly” step by step, and counted holes along the way <Cite
			k="giusti2015"
		/>. The Betti curves tell activity organised by an underlying geometry, such as that of the <em>place cells</em> of the hippocampus, from
		random structure.
	</li>
	<li>
		<strong>Materials.</strong> Yasuaki Hiraoka and colleagues used the persistence diagrams of atomic configurations to tell liquid, glass
		and crystal apart, and to describe the rings within rings that the atoms of a glass form <Cite k="hiraoka2016" />.
	</li>
	<li>
		<strong>Cosmology and biology.</strong> Galaxies are not scattered evenly through space. They gather in clusters, filaments and walls
		around enormous voids, the “cosmic web”, and in models of the web each of these features leaves its own trace in the persistence diagrams
		<Cite k="pranav2017" />. At the other end of the scale, Kelin Xia and Guo-Wei Wei analysed the structure, flexibility and folding of
		proteins <Cite k="xia-wei2014" />. Other studies range from “political islands” in voting maps <Cite k="feng-porter2021" /> to the shape
		of brain arteries and the flocking of animals.
	</li>
</ul>

<Remark title="Not every topological data analysis is persistence">
	<p>
		A well-known result that identified a subgroup of breast cancers <Cite k="nicolau2011" /> used a different topological
		tool, called <em>Mapper</em>, which builds a graph summarising the data. The field of topological data analysis is broader than this
		chapter.
	</p>
</Remark>

<History title="Three discoveries at once">
	<p>
		Patrizio Frosini, Massimo Ferri and their collaborators in Bologna, Vanessa Robins in her doctoral work in Boulder, and Herbert
		Edelsbrunner’s group at Duke all came upon persistence independently, at roughly the same time, in the 1990s and around the turn of the
		century <Cite k="edelsbrunner-harer2008" loc="p. 257" />.
	</p>
	<p>
		The complex itself is much older. Leopold Vietoris, whom you know from the Mayer–Vietoris sequence, introduced it in 1927 <Cite
			k="vietoris1927"
		/>. Decades later Eliyahu Rips used the same complex to study hyperbolic groups, and Mikhail Gromov made it widely known in his long essay
		of 1987 on such groups, as the “Rips complex”. In 1995 Jean-Claude Hausmann, noticing that the idea went back to Vietoris, gave it the
		double name it carries today <Cite k="hausmann1995,reitberger2002" />.
	</p>
</History>

<!-- ─────────────────────────────────────────────────────────────────────── -->
<h2 id="caveats">Caveats: what persistence cannot do</h2>

<h3>Rips can invent shapes</h3>

<p>
	We owe you the answer to the hexagon puzzle of Figure 3.8.4. Put six points evenly around a circle of radius \(1\). The hexagon is made of six equilateral triangles of side \(1\) that meet at the centre. So neighbours are at distance \(1\) and opposite points at distance \(2\). The line between two points that are two apart runs through two of the triangles, along a height of each, and a height is \(\frac12\sqrt3\). So their distance is \(\sqrt 3 \approx 1.73\). So for
	\(\sqrt3/2 \le r \lt 1\) the Rips complex contains every edge except the three long diagonals: the opposite pairs
	\(\set{0,3}\), \(\set{1,4}\), \(\set{2,5}\) are not joined, and every other pair is.
</p>

<p>
	You have seen that pattern before. The six corners of an octahedron come in three opposite pairs, and each corner is joined to all the
	others except its opposite. The flag complex fills in the eight triangles that use one point from each pair, and there it stops, since no
	four points are all joined to one another. The result is a hollow octahedron, a 2-sphere, with \(b_2 = 1\). A complex knows only which
	points are joined, not where they lie, so <a href="#fig-hexagon">Figure 3.8.11</a> may lift its points off the page. The flat picture
	we started from is merely the shadow of the octahedron.
</p>

<Figure id="fig-hexagon" num="3.8.11" title="A cavity that is not there" hint="Press play to lift the complex off the page · drag to rotate">
	<HexagonSphere />
	{#snippet caption()}
		Six evenly spaced points at radius \(r = 0.9\). Drawn on the page, the Rips complex looks like a filled hexagon. Lift it off, the
		points \(0, 2, 4\) higher than the others, and there is a hollow octahedron (\(b_0 = 1, b_1 = 0, b_2 = 1\)); the dotted lines
		are the three pairs that are not joined. The union of disks, still on the page, has only a small rose hole in the middle
		(\(b_1 = 1\), \(b_2 = 0\)), and that is what the Čech complex correctly reports.
	{/snippet}
</Figure>

<p>
	The data have no cavity. What the union of disks has is a hole in the middle, uncovered until \(r = 1\). The \(H_2\) bar
	\([\sqrt3/2, 1)\) is an artefact of the Rips construction, and it is no oddity of six points: Michał Adamaszek and Henry Adams proved that
	the Rips complexes of a whole circle pass through the homotopy types of the spheres \(S^1, S^3, S^5, \dots\) as the scale grows <Cite
		k="adamaszek-adams2017"
	/>. The sandwich proposition limits the damage, but the moral stands. The Rips complex is a convenient approximation, not “the shape of the
	data”.
</p>

<h3>Outliers</h3>

<p>
	One misplaced point can do a lot. A point in the middle of a ring of radius \(R\) connects to everything at once and fills the hole
	early, at \(r = R/2\) instead of at about \(0.87R\) (you can check this in the exercise “An outlier at the centre”). A point far from
	everything else produces a long \(H_0\) bar that says nothing about the shape. The stability theorem offers no protection, because adding
	a point is not a small move. So in practice data are often cleaned first, for instance by keeping only points in dense regions, as Carlsson
	and colleagues did with the image patches.
</p>

<h3>What the barcode forgets</h3>

<p>
	A barcode records when features are born and when they die, and nothing else. It does not say where a hole is, how many points it
	involves, or what the cloud looks like away from its holes. Rotating or moving a cloud does not change its barcode at all, since the
	distances are unchanged, and quite different clouds can share a barcode. It is a very good summary, and summaries lose information.
</p>

<p>
	That a turn changes nothing is worth a second look, for it answers the question with which this chapter began. A cloud in space you can
	turn until you see what it is. The two clouds of <a href="#fig-far-clouds">Figure 3.8.12</a> you cannot: one lies in \(\R^4\) and the other
	in \(\R^{10}\). All we can draw is their shadow in three dimensions. As they turn, the shadow keeps changing, and most of the time it is a
	muddle. The bars never change, and they name the shape before your eye has found it.
</p>

<Figure id="fig-far-clouds" num="3.8.12" title="Shapes in spaces you cannot see" hint="Press play to grow r · choose a cloud · then let the shape show itself">
	<FarClouds />
	{#snippet caption()}
		Two clouds that turn in four and in ten dimensions, with their eight longest bars in each dimension of homology. Points at distance at
		most \(2r\) are joined. (Only the links that appear up to \(r = 0.21\) are drawn, because the later ones would cover everything.) In four
		dimensions the Betti numbers stay at \(1, 2, 1\) for a long time, as for a torus, and over \(\Z/3\) it is the same, so this is not a Klein
		bottle. In ten dimensions they stay at \(1, 1, 0\), as for a circle. (Once \(r\) is large enough, everything is filled in, and one piece is left.) The last switch turns each cloud until your eye can check it. The colours are
		only there to help you follow the points.
	{/snippet}
</Figure>

<h3>Cost and dimension</h3>

<p>
	Finally, everything grows quickly: the number of simplices with the number of points, and the work with the dimension of homology you
	ask for. Most applications compute \(H_0\), \(H_1\) and perhaps \(H_2\), on thousands rather than millions of points, or on carefully
	chosen subsamples.
</p>

<!-- ─────────────────────────────────────────────────────────────────────── -->
<h2 id="looking-back">Looking back over Part III</h2>

<p>
	This is the top of the longest climb in the book, so turn round for a moment and look down. At the very bottom is a drinking straw, with
	people arguing about it. We gave them an answer, one hole, and then spent eight chapters earning the right to say it: cycles and
	boundaries, chains, a quotient that fits on one line, matrices that a computer can reduce. The numbers told a torus from a Klein bottle. They
	proved that however you stir your coffee, some point of it ends where it began. Faced with a knot they saw nothing, and we had to help them
	see. And in this chapter they found a torus in a cloud of dots, though nobody had drawn one.
</p>

<p>
	A straw, a torus, a knot, a cloud of dots: each time we did the same thing. We collected pieces of a shape, and asked which collections are
	the edge of something. That is homology, and now it is yours.
</p>

<p>
	There is a second way to question a shape. Leave the pieces where they are, and write a number on each of them. What can the numbers know that
	the pieces do not? The first place where we try it has been waiting for you since the Prelude. It is a staircase that climbs for ever and
	gets nowhere. In <Ref to="cohomology/cochains" /> we go and find out what is wrong with it.
</p>

<!-- ─────────────────────────────────────────────────────────────────────── -->
<h2 id="exercises">Exercises</h2>

<Exercise level={1} title="Four points on a square">
	<p>
		Compute by hand the Vietoris–Rips barcode, in dimensions 0 and 1, of the four corners \((0,0)\), \((1,0)\), \((1,1)\), \((0,1)\) of
		a unit square. Use the radius convention.
	</p>
	{#snippet hint()}
		<p>
			There are only two different distances: \(1\) for the sides and \(\sqrt2\) for the diagonals. Edges appear at half the distance.
			What happens at the moment the four sides appear together, and at the moment the diagonals appear?
		</p>
	{/snippet}
	{#snippet solution()}
		<p>
			At \(r = 0\) there are four pieces. At \(r = \tfrac12\) all four sides appear at once. Three of them join the four pieces into
			one, so three \(H_0\) bars end there. The fourth side closes the square, so an \(H_1\) bar begins. At
			\(r = \sqrt2/2 \approx 0.707\) the two diagonals appear, and with them all four triangles (and the tetrahedron), so the square is
			filled and its loop dies. The barcode is
			\[ H_0\colon\ [0, \infty),\ [0, \tfrac12),\ [0, \tfrac12),\ [0, \tfrac12); \qquad H_1\colon\ [\tfrac12, \tfrac{\sqrt2}{2}). \]
			(In the diameter convention, these become \([0, 1)\) and \([1, \sqrt2)\).) The four triangles also make a hollow tetrahedron for
			an instant, but the solid tetrahedron arrives at the same radius, so that \(H_2\) bar has length zero.
		</p>
	{/snippet}
</Exercise>

<Exercise level={1} title="Čech and Rips disagree">
	<p>
		Three points form an equilateral triangle with side \(2\). Write down the \(H_1\) barcode of the Čech filtration and of the
		Vietoris–Rips filtration. Which one describes the union of disks?
	</p>
	{#snippet solution()}
		<p>
			In both filtrations the three edges appear at \(r = 1\). In Rips the triangle appears at \(r = 1\) as well, so the loop closed by
			the last edge is filled instantly: the \(H_1\) barcode is empty. In Čech the triangle appears only when the three disks share a
			point, at the circumradius \(2/\sqrt3 \approx 1.155\). So the Čech \(H_1\) barcode is the single bar \([1, 2/\sqrt3)\). By the
			nerve theorem the Čech filtration describes the union of disks, which indeed has a small hole in the middle for
			\(1 \le r \lt 1.155\). Both have the same \(H_0\) bars: \([0,\infty)\) and two copies of \([0, 1)\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Run the algorithm yourself">
	<p>
		A filtration on the vertices \(0, 1, 2, 3\) (all at time \(0\)) adds the edges \(01\) and \(12\) at time \(1\), \(23\) at time
		\(2\), \(03\) at time \(3\), then \(02\) and the triangle \(012\) at time \(4\), and finally the triangle \(023\) at time \(5\). Write
		the \(11 \times 11\) filtration boundary matrix (or just its columns), run the reduction algorithm, and read off the barcode.
	</p>
	{#snippet hint()}
		<p>
			The columns of the vertices are zero. Take the edges in order. The column of \(03\) clashes three times, the column of the triangle
			\(023\) once.
		</p>
	{/snippet}
	{#snippet solution()}
		<p>
			The columns \(01\), \(12\), \(23\) have their lows at the vertices \(1\), \(2\), \(3\). So these edges kill the pieces born with those
			vertices, at times \(1\), \(1\), \(2\).
		</p>
		<p>
			Column \(03 = \set{0, 3}\) clashes with \(23\) (sum \(\set{0, 2}\)), then with \(12\) (sum \(\set{0,1}\)), then with \(01\) (sum
			\(0\)). The edge \(03\) creates the square loop at time \(3\). Column \(02 = \set{0,2}\) clashes with \(12\), then with \(01\), and
			becomes zero: \(02\) creates a second loop at time \(4\).
		</p>
		<p>
			Column \(012 = \set{01, 12, 02}\) has its low at \(02\), and nobody owns that row, so the triangle \(012\) kills the class born with
			\(02\), at once: a pair of length zero. Column \(023 = \set{02, 23, 03}\) has its low at \(02\) too, and now \(012\) owns the row.
			Adding that column gives \(\set{01, 12, 23, 03}\), the square, with its low at \(03\). So \(023\) kills the class born with \(03\). The
			barcode is
			\[ H_0\colon\ [0, \infty),\ [0, 1),\ [0, 1),\ [0, 2); \qquad H_1\colon\ [3, 5). \]
		</p>
	{/snippet}
</Exercise>

<Exercise level={1} title="The elder rule by hand">
	<p>
		A mountain profile has, from left to right, valley floors at heights \(1\), \(2\) and \(0\), separated by a pass of height \(5\)
		(between the first two valleys) and a pass of height \(6\) (between the last two). Its ends are higher than everything else. Find
		the \(H_0\) barcode of the rising water level.
	</p>
	{#snippet solution()}
		<p>
			Lakes are born at \(t = 0\), \(1\), \(2\) (the third, first and second valleys). At \(t = 5\) the first two lakes meet; the one
			with floor \(2\) is younger, so it dies and leaves the bar \([2, 5)\). At \(t = 6\) the merged lake (floor \(1\)) meets the lake with floor
			\(0\), which is older, so the bar \([1, 6)\) ends. The deepest lake never dies. The barcode is \([0, \infty)\), \([1, 6)\),
			\([2, 5)\). Notice that the bar ending at the higher pass belongs to the <em>first</em> valley, although it is the second that lies
			beside that pass.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Reading a diagram">
	<p>
		The \(H_1\) persistence diagram of a filtration consists of the four points \((0.1, 0.15)\), \((0.2, 0.9)\), \((0.3, 0.5)\) and
		\((0.6, 0.65)\). (a) What is \(b_1\) at \(r = 0.4\)? (b) How many independent loops alive at \(r = 0.4\) are still alive at
		\(r = 0.7\)? (c) Which loops would you call robust?
	</p>
	{#snippet solution()}
		<p>
			(a) Count the points with birth \(\le 0.4 \lt\) death: \((0.2, 0.9)\) and \((0.3, 0.5)\), so \(b_1 = 2\). (b) Count the bars that
			contain all of \([0.4, 0.7]\): only \([0.2, 0.9)\), so the persistent Betti number \(b_1^{0.4,\,0.7}\) is \(1\). (c) The bar
			\([0.2, 0.9)\) lives for \(0.7\), far longer than the others (\(0.05\), \(0.2\), \(0.05\)); it is the only clearly robust loop.
			The bar \([0.3, 0.5)\) is a borderline case: whether it matters depends on where the data came from.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="What stability guarantees">
	<p>
		A cloud has \(H_1\) diagram \(\set{(0.20, 1.10),\ (0.30, 0.38)}\). You move every point by at most \(0.05\). What can you say about
		the new \(H_1\) diagram?
	</p>
	{#snippet solution()}
		<p>
			By the stability theorem there is a matching in which nothing moves by more than \(0.05\). The point \((0.20, 1.10)\) is at
			distance \(0.45\) from the diagonal, so it cannot be matched to the diagonal. The big loop therefore survives: the new diagram has a
			point with birth between \(0.15\) and \(0.25\) and death between \(1.05\) and \(1.15\).
		</p>
		<p>
			The point \((0.30, 0.38)\) is only \(0.04\) from the diagonal, so it may disappear. Or it survives with each end moved by at most
			\(0.05\), as a bar of length at most \(0.18\). Any other new point must be matched to the diagonal, so it lies within \(0.05\) of it
			and stands for a bar of length at most \(0.1\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={3} title="An outlier at the centre">
	<p>
		Many points are spread evenly around a circle of radius \(R\). Explain why the \(H_1\) bar of the circle ends at about
		\(r = \tfrac{\sqrt3}{2} R \approx 0.87R\). Now add one point at the centre. Show that the bar now ends at \(r = R/2\).
	</p>
	{#snippet hint()}
		<p>
			Without the centre, think about which triangles could possibly help to fill the hole: those lying on one side of the centre, or
			those that surround it? With the centre, look at the triangles formed by the centre and two neighbouring points.
		</p>
	{/snippet}
	{#snippet solution()}
		<p>
			<em>Without the centre.</em> A triangle whose three corners lie within half of the circle stays on one side of the centre. As long as
			every triangle is of this kind, we can map the whole Rips complex to the circle: each point goes to its own position, and each
			simplex onto the short arc between its corners. The big loop goes once around the circle, so it cannot be a boundary. The loop can
			therefore only die once triangles that surround the centre appear.
		</p>
		<p>
			Which of those comes first? Among the triangles inscribed in a circle and surrounding its centre, the one whose longest side is shortest is the equilateral triangle, with side \(\sqrt3 R\). (If every side were shorter than that, each would span less than a third of the circle, and the three together could not go all the way round.) So it appears at \(r = \sqrt3 R/2 \approx 0.87R\). If the points are
			evenly spaced and their number is divisible by 3, the loop dies at that very radius; for other samples, close to it.
		</p>
		<p>
			<em>With the centre \(c\).</em> Every point of the circle is at distance \(R\) from \(c\), so all the edges from \(c\) appear at
			\(r = R/2\). The edges between neighbours on the circle are much shorter and appeared long before. So at \(r = R/2\) all the
			triangles formed by \(c\) and two neighbours appear at once. Together they fill the disk like the slices of a cake, and the loop
			dies. Its bar used to end near \(0.87R\); now it ends at \(0.5R\). Try it in the playground.
		</p>
	{/snippet}
</Exercise>

<Exercise level={3} title="Six points, one sphere">
	<p>
		For six evenly spaced points on the unit circle and \(\sqrt3/2 \le r \lt 1\), show that the Rips complex has 6 vertices, 12 edges and 8
		triangles, and no larger simplices. Compute its Euler characteristic and check that it agrees with the Betti numbers
		\((b_0, b_1, b_2) = (1, 0, 1)\) of a hollow octahedron. Then explain why the Čech complex at the same radius has \(b_1 = 1\) instead.
	</p>
	{#snippet solution()}
		<p>
			Every pair is joined except the three opposite pairs: \(15 - 3 = 12\) edges. A triangle needs three pairwise-joined points, so it
			uses one point from each opposite pair: \(2 \times 2 \times 2 = 8\) triangles. Four points would contain an opposite pair, so there
			are no tetrahedra. Then \(\chi = 6 - 12 + 8 = 2\), the Euler characteristic of a sphere, and indeed
			\(b_0 - b_1 + b_2 = 1 - 0 + 1 = 2\): the complex is the octahedron of Figure 3.8.11, one piece enclosing one hollow.
		</p>
		<p>
			In the Čech complex a set of points enters when its smallest enclosing disk has radius at most \(r\). The six triangles on three
			consecutive points do enter at \(\sqrt3/2\), half their longest side. But the smallest disk that encloses \(0, 2, 4\), or
			\(1, 3, 5\), is the whole unit disk, so these two triangles must wait until \(r = 1\). The union of disks says the same: as long as
			\(r \lt 1\) the centre of the circle is uncovered, and there is a hole, \(b_1 = 1\) and \(b_2 = 0\).
		</p>
	{/snippet}
</Exercise>

<!-- ─────────────────────────────────────────────────────────────────────── -->
<h2 id="summary">Summary</h2>

<Recap>
	<ul>
		<li>
			A <strong>point cloud</strong> has no interesting homology by itself. So we thicken it: we grow balls of radius \(r\) around the
			points.
		</li>
		<li>
			The <strong>Čech complex</strong> \(\check C_r(P)\) is the nerve of the balls; by the <strong>nerve theorem</strong> it has the
			homology of their union. The <strong>Vietoris–Rips complex</strong> \(\mathrm{VR}_r(P)\) only asks that every two of the points be
			within \(2r\) of each other. It is cheaper, and never far off: \(\check C_r \subseteq \mathrm{VR}_r \subseteq \check C_{\sqrt2 r}\).
		</li>
		<li>
			As \(r\) grows, the complexes form a <strong>filtration</strong>. Each new simplex either creates a class or destroys one.
		</li>
		<li>
			Classes are <strong>born</strong> and <strong>die</strong>. When two merge, the younger dies: that is the <strong>elder rule</strong>.
			The result is a <strong>barcode</strong> of intervals \([b, d)\), or a <strong>persistence diagram</strong> of points \((b, d)\).
		</li>
		<li>
			The <strong>reduction algorithm</strong> computes the barcode: add earlier columns to later ones over \(\Z/2\) until all the lows
			differ, then pair \(\mathrm{low}(j)\) with \(j\).
		</li>
		<li>
			<strong>Stability:</strong> moving the points by at most \(\delta\) moves the diagram by at most \(\delta\) in bottleneck distance,
			so bars longer than \(2\delta\) are robust.
		</li>
		<li>
			Long bars suggest real structure, but what counts as noise is for you to decide. Rips can invent features, outliers can destroy
			them, and the barcode is a summary, not the shape itself.
		</li>
	</ul>
</Recap>

<!-- ─────────────────────────────────────────────────────────────────────── -->
<h2 id="further-reading">Further reading</h2>

<FurtherReading items={readings()} />

<style>
	.cite {
		display: inline-block;
		margin-top: 0.4rem;
		font-size: 0.74rem;
		font-style: normal;
		letter-spacing: 0.03em;
		color: var(--ink-faint);
	}
</style>
