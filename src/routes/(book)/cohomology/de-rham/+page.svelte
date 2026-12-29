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
	import Question from '$lib/components/prose/Question.svelte';
	import Recap from '$lib/components/prose/Recap.svelte';
	import Exercise from '$lib/components/prose/Exercise.svelte';
	import Figure from '$lib/components/prose/Figure.svelte';
	import Tone from '$lib/components/prose/Tone.svelte';
	import Term from '$lib/components/prose/Term.svelte';
	import Ref from '$lib/components/prose/Ref.svelte';
	import FurtherReading from '$lib/components/prose/FurtherReading.svelte';
	import Cite from '$lib/components/prose/Cite.svelte';

	import VortexLoop from '$lib/figures/cohomology/de-rham/VortexLoop.svelte';
	import Helicoid from '$lib/figures/cohomology/de-rham/Helicoid.svelte';
	import ClosedExactGallery from '$lib/figures/cohomology/de-rham/ClosedExactGallery.svelte';
	import PoincareLemma from '$lib/figures/cohomology/de-rham/PoincareLemma.svelte';
	import MayerVietoris from '$lib/figures/cohomology/de-rham/MayerVietoris.svelte';
	import DeRhamMap from '$lib/figures/cohomology/de-rham/DeRhamMap.svelte';
	import TorusPeriods from '$lib/figures/cohomology/de-rham/TorusPeriods.svelte';
	import AmpereAB from '$lib/figures/cohomology/de-rham/AmpereAB.svelte';
	import GaussRays from '$lib/figures/cohomology/de-rham/GaussRays.svelte';
</script>

<Epigraph author="Raoul Bott and Loring Tu" source="Differential Forms in Algebraic Topology (1982)">The guiding principle in this book is to use differential forms as an aid in exploring some of the less digestible aspects of algebraic topology.</Epigraph>

<p class="lead">In the last chapter you met a strange 1-form, on the plane with one point removed. Stand still anywhere and it looks harmless: its exterior derivative is zero, so nothing swirls at any point. Now walk once round the missing point and add the form up along the way. You get \(2\pi\), not zero. It is the impossible staircase of <Ref to="cohomology/cochains" /> again, honest at every step and impossible once round. This time it is built from calculus instead of numbers on edges, and the missing point is to blame.</p>
<p class="lead">This chapter turns that observation into an instrument that finds holes with derivatives and integrals. It is called <em>de Rham cohomology</em>. Then it asks a question that has no right to a simple answer. You now own two hole detectors. One is made of smooth functions and limits, the other of finite lists of numbers written on the triangles of a triangulation. Do they ever disagree?</p>

<Ahead>
	<p>Three things will stay with you after this chapter. The first is <em>de Rham cohomology</em> itself: take the closed forms, and count the exact ones as nothing. The second is the <em>angle form</em> \(d\theta\), which you can integrate around any loop to learn how many times the loop goes round the hole. The third is <em>de Rham’s theorem</em>, which settles the question we have just asked. All that follows leans on them. The product of <Ref to="cohomology/cup-product" /> is, for forms, the wedge product you already know. <Ref to="cohomology/poincare-duality" /> pairs two classes, and with forms you do it by multiplying them and integrating over the whole space. And <Ref to="cohomology/characteristic-classes" /> makes closed forms out of curvature, and their classes do not care how the space is bent.</p>
</Ahead>

<h2 id="closed-and-exact">Closed and exact forms</h2>

<p>A gradient field never swirls: if \(\omega = df\) then \(d\omega = d(df) = 0\), as <Ref to="cohomology/differential-forms" /> showed. Does it work the other way round? Is a field that never swirls always a gradient? Physics leans hard on the answer yes. A force with no curl, the textbooks say, comes from a potential energy, and on many regions they are right. This chapter is about the regions where they are wrong, and why.</p>

<p>First, names for the two conditions. You know both names from the edge labellings of <Ref to="cohomology/cochains" />; now they belong to forms.</p>

<Definition id="def-closed-exact" title="Closed and exact forms">
	<p>A differential form \(\omega\) is <dfn>closed</dfn> if \(d\omega = 0\). It is <dfn>exact</dfn> if \(\omega = d\eta\) for some form \(\eta\) of one degree lower. Such an \(\eta\) is called a <em>primitive</em> or a <em>potential</em> of \(\omega\).</p>
</Definition>

<p>Take a 1-form on the plane, \(\omega = P\,dx + Q\,dy\). Being closed means \(\tfrac{\partial Q}{\partial x} = \tfrac{\partial P}{\partial y}\): the curl of the field \((P, Q)\) is zero everywhere. Being exact means \(\omega = df\) for some function \(f\): the field is a gradient, and \(f\) is its potential, the “height” of <Ref to="cohomology/cochains" />. Because \(d(df) = 0\), <strong>every exact form is closed</strong>. The rest of the chapter hangs on the converse.</p>

<Question>
	<p>Is every closed form exact? Is every field without curl a gradient? Before reading on, try to decide using only the pictures of the last chapter. Can the sheets of a closed 1-form always be stitched together into the level curves of a single function?</p>
</Question>

<h3 id="loop-test">The loop test</h3>

<p>Walking round loops tells the exact forms from the rest, just as it did for edge labellings in the gradient test (<Ref to="cohomology/cochains" hash="gradient-test" />). One direction is quick. If \(\omega = df\) is exact, then for every closed loop \(\gamma\),</p>
\[ \oint_\gamma \omega = \oint_\gamma df = f(\text{end}) - f(\text{start}) = 0 . \]
<p>A loop ends where it starts, so nothing is left over.</p>

<p>For the other direction, suppose the region is connected and every loop integral of \(\omega\) is zero. We build \(f\) as we did on a graph. Choose a base point \(p_0\) and give it height \(0\). To find the height of a point \(p\), walk there from \(p_0\) along any path and add up \(\omega\) on the way: \(f(p) = \int_{p_0}^{p}\omega\). Does the choice of path matter? Go out along one path and come back along another. That is a loop, its integral is zero, so both paths give the same height. And why is \(df = \omega\)? Take one short step onwards from \(p\). The height \(f\) changes by the integral of \(\omega\) along that step, and that is what \(df = \omega\) says. So:</p>

<KeyIdea>
	<p>A 1-form is <em>exact</em> if and only if its integral around <em>every</em> closed loop is zero. It is <em>closed</em> if and only if its integral is zero around every loop that <em>bounds a region</em> on which the form is defined; this is Green’s theorem. So the difference between closed and exact is the difference between boundaries and all loops. We have a shorter word for that difference: holes.</p>
</KeyIdea>

<Example title="Finding a potential by integrating">
	<p>Take \(\omega = 2xy\,dx + x^2\,dy\) on the whole plane. It is closed: \(\partial_x(x^2) = 2x = \partial_y(2xy)\), where \(\partial_x\) is short for \(\tfrac{\partial}{\partial x}\). To find a potential, follow the recipe of the loop test with base point \(p_0 = (0, 0)\): walk to \((x, y)\) first along the \(x\)-axis, then straight up. On the first leg \(y = 0\) and \(dy = 0\), so \(\omega = 0\) and nothing accumulates. On the second leg \(x\) is fixed and \(dx = 0\), so we collect \(\int_0^y x^2\,dt = x^2 y\) (\(t\) is the height we have reached). Hence \(f(x, y) = x^2y\), and indeed \(df = 2xy\,dx + x^2\,dy\).</p>
	<p>Had the form not been closed, the route would have mattered. Try \(y\,dx\). Across and then up collects nothing at all, while up and then across collects \(\int_0^x y\,dt = xy\).</p>
</Example>

<p>Being closed is a <em>local</em> condition: you can check it at each point by computing derivatives. Being exact is a <em>global</em> one: it asks for a single function that works on the whole region. Figure 4.4.1 lets you test both on five forms. Drag the loop around and watch the two numbers.</p>

<Figure title="Closed, exact, or neither?" hint="Pick a form · drag the centre (diamond) or the rim of the circle" num="4.4.1">
	<ClosedExactGallery />
	{#snippet caption()}Arrows show each 1-form \(P\,dx + Q\,dy\) as the field \((P, Q)\); rose rings are missing points. Where a form is closed it has a potential near every point, and the faint teal lines are the level curves of these local potentials, equal steps apart: the arrows cross them at right angles. The first number is the integral around the gold circle, the second the integral of \(d\omega\) over the part of the disk where \(\omega\) is defined. For \(d\theta\), loops beside the puncture give \(0\) and loops around it give \(2\pi\). The last form, \(d(x/r^2)\), also lives on the punctured plane, and its arrows leave the puncture and come back to it, yet it is exact: every loop gives \(0\).{/snippet}
</Figure>

<p>This should feel familiar. In <Ref to="cohomology/cochains" /> you met edge labellings with zero “curl” around every filled triangle which were still not differences of vertex heights, because a loop around an unfilled hole picked up a nonzero sum. Here is the dictionary between the two worlds:</p>

<div class="table-wrap">
	<table>
		<thead>
			<tr><th>Cochains (Part IV so far)</th><th>Differential forms</th></tr>
		</thead>
		<tbody>
			<tr><td>\(k\)-cochain \(\varphi\in C^k\)</td><td>\(k\)-form \(\omega\in\Omega^k\)</td></tr>
			<tr><td>coboundary operator \(\delta\), with \(\delta\circ\delta = 0\)</td><td>exterior derivative \(d\), with \(d\circ d = 0\)</td></tr>
			<tr><td>cocycle: \(\delta\varphi = 0\)</td><td>closed form: \(d\omega = 0\)</td></tr>
			<tr><td>coboundary: \(\varphi = \delta\psi\)</td><td>exact form: \(\omega = d\eta\)</td></tr>
			<tr><td>\((\delta\varphi)(c) = \varphi(\partial c)\)</td><td>\(\int_c d\omega = \int_{\partial c}\omega\) (Stokes)</td></tr>
		</tbody>
	</table>
</div>

<Warning title="Four different meanings of ‘closed’">
	<p>Mathematics overuses this word, as <Ref to="cohomology/cochains" /> already warned you, and now all its meanings are in play at once. A <em>closed set</em> (<Ref to="topology/spaces" />) contains its limit points. A <em>closed curve</em>, or loop, ends where it starts. A <em>closed manifold</em> is compact without boundary. A <em>closed form</em> has \(d\omega = 0\). The four ideas share a word and little else, although closed forms and closed loops will spend a lot of time together.</p>
</Warning>

<h2 id="de-rham-groups">The de Rham cohomology groups</h2>

<p>We measure the gap between closed and exact forms the way we measured holes in Part III and in <Ref to="cohomology/cohomology-groups" />: with a kernel and an image, the second of our four recurring ideas. The closed \(k\)-forms are what \(d\) crushes to zero, \(Z^k(M) = \ker\big(d\colon\Omega^k(M)\to\Omega^{k+1}(M)\big)\), and they form a vector space. The exact ones are what \(d\) reaches, \(B^k(M) = \im\big(d\colon\Omega^{k-1}(M)\to\Omega^k(M)\big)\), and they form a subspace of it. Now divide.</p>

<Definition id="def-de-rham" title="de Rham cohomology">
	<p>The \(k\)-th <dfn>de Rham cohomology</dfn> of a smooth manifold \(M\) is the quotient vector space</p>
	\[ H^k_{\dR}(M) \;=\; \frac{\{\text{closed } k\text{-forms on } M\}}{\{\text{exact } k\text{-forms on } M\}} \;=\; \frac{\ker d}{\im d} . \]
	<p>Its elements are classes \([\omega]\) of closed forms. Two closed forms are <dfn>cohomologous</dfn>, which means that they define the same class, when their difference is exact.</p>
</Definition>

<p>In words: take all the closed forms, and agree to ignore the ones that are exact, since they are closed “for a trivial reason”. What is left over measures the closed forms that fail to be exact for a global reason. Dividing like this is the first recurring idea, the quotient. It made \(\Z/n\) in <Ref to="foundations/equivalence" /> and \(V/W\) in <Ref to="foundations/linear-algebra" />, and every time it says the same thing: two things count as one if they differ by something we have agreed to neglect.</p>

<p>How do you work with such classes in practice? To show that two closed forms \(\omega\) and \(\omega'\) are in the same class, you produce a form \(\eta\) with \(\omega - \omega' = d\eta\). To show that they are not, you usually find a cycle over which they have different integrals. That is enough, because by Stokes’ theorem an exact form has integral zero over every cycle. The groups are vector spaces over the real numbers, and the first thing to ask about each of them is its dimension.</p>

<h3 id="h-zero">Degree zero: what does not change</h3>

<p>A 0-form is a function \(f\). There are no forms of degree \(-1\), so in degree \(0\) nothing is exact except the zero function. A function is closed when \(df = 0\), that is, when all its partial derivatives vanish, and then it is constant near every point. Such <Term t="locally-constant-function">locally constant</Term> functions are constant on each connected piece of \(M\), but they may take different values on different pieces. So, when \(M\) has finitely many components,</p>
\[ H^0_{\dR}(M) \;\cong\; \R^{\#\text{connected components of } M}, \]
<p>one real number for each piece, just as \(H^0\) of a graph counted its components in <Ref to="cohomology/cochains" />. At the other end, if \(M\) has dimension \(n\), there are no nonzero forms of degree \(k > n\), so \(H^k_{\dR}(M) = 0\) for \(k > n\).</p>

<h3 id="line-and-circle">The line and the circle</h3>

<Example title="The real line has no first cohomology">
	<p>Every 1-form on \(\R\) is \(g(x)\,dx\) for some smooth function \(g\), and every such form is closed (a 2-form on a line is zero). It is also exact: by the fundamental theorem of calculus the <Ref to="cohomology/differential-forms" hash="running-total">running total</Ref> \(G(x) = \int_0^x g(t)\,dt\) has slope \(g\), that is, \(dG = g\,dx\). So \(H^1_{\dR}(\R) = 0\) and \(H^0_{\dR}(\R) = \R\): the line has one component and no holes.</p>
</Example>

<p>The circle is more interesting. Describe a point of the circle \(S^1\) by its angle \(\theta\), remembering that \(\theta\) and \(\theta + 2\pi\) are the same point. The angle itself is <em>not</em> a function on the circle, because at the starting point it cannot decide between \(0\) and \(2\pi\). But the <em>change</em> of angle along a small step is perfectly well defined, and it does not care which value of \(\theta\) you started from. This change is a 1-form. It is written \(d\theta\), and every 1-form on the circle is \(g(\theta)\,d\theta\) for a smooth function \(g\) that repeats every \(2\pi\).</p>

<Example title="The circle has one hole">
	<p>When is \(g(\theta)\,d\theta\) exact? We need a function \(G\) on the circle, that is, a function of \(\theta\) that repeats every \(2\pi\), with \(G' = g\). The candidate is \(G(\theta) = \int_0^\theta g(t)\,dt\). Since \(g\) repeats, every lap adds the same amount to \(G\) as the first one did. So \(G\) repeats if and only if the first lap brings it back to its starting value: \(G(2\pi) = G(0) = 0\), which says \(\int_0^{2\pi} g(\theta)\,d\theta = 0\). So a 1-form on the circle is exact if and only if its integral around the circle is zero. Look at what this says about the map</p>
	\[ H^1_{\dR}(S^1) \to \R, \qquad [\omega] \mapsto \int_{S^1}\omega \]
	<p>Exact forms go to \(0\), so the map makes sense on classes. Nothing but exact forms goes to \(0\), so it is one-to-one. And the multiples of \(d\theta\) reach every real number, so it is onto. It is an isomorphism: \(H^1_{\dR}(S^1)\cong\R\), generated by the class of \(d\theta\), whose integral is \(2\pi\). For instance \(\cos\theta\,d\theta = d(\sin\theta)\) is exact, while \((1 + \cos\theta)\,d\theta\) is cohomologous to \(d\theta\).</p>
</Example>

<p>Compare this with <Ref to="homology/homology-groups" />, where the circle had \(H_0 \cong \Z\) and \(H_1 \cong \Z\). De Rham cohomology finds the same component and the same hole, with \(\R\) in place of \(\Z\).</p>

<h2 id="the-vortex">The vortex: a closed form that is not exact</h2>

<p>Now the hero of the chapter. We want a 1-form on the plane that says, for every small step, how far that step carries us round the origin: the angle it sweeps, seen from there. The origin itself has to go: whoever stands there is in no direction from it. So we work on the <Term t="punctured-plane">punctured plane</Term> \(\R^2\setminus 0\), the plane with the origin removed.</p>

<p>Stand at the point \((x, y)\), at distance \(r = \sqrt{x^2 + y^2}\) from the origin, and take a small step \((\Delta x, \Delta y)\). If you step straight towards the origin or straight away from it, your distance changes but your angle does not. Only the part of the step at right angles to that line turns you. The arrow of length \(1\) in the turning direction, anticlockwise, is \(\tfrac1r(-y, x)\), so by the <Ref to="prelude/distance" hash="dot-product">dot product</Ref> this part of the step has length \(\tfrac1r(-y\,\Delta x + x\,\Delta y)\), with a minus sign if you turn clockwise. And how big an angle is that? Once round a circle of radius \(r\) is a length of \(2\pi r\) and an angle of \(2\pi\), so to turn a length into an angle you divide by \(r\). That gives \(\Delta\theta \approx \tfrac1{r^2}(-y\,\Delta x + x\,\Delta y)\), and the smaller the step, the better the approximation. As a 1-form:</p>
\[ \omega \;=\; \frac{-y\,dx + x\,dy}{x^2 + y^2} . \]
<p>If you know the arctangent, you can check this by calculus; if you do not, skip the next line. On the right half-plane \(x > 0\) the angle is \(\theta = \arctan(y/x)\). The derivative of \(\arctan u\) is \(1/(1 + u^2)\), so by the chain rule</p>
\[ \frac{\partial}{\partial x}\arctan\frac{y}{x} = \frac{1}{1 + y^2/x^2}\cdot\Bigl(-\frac{y}{x^2}\Bigr) = \frac{-y}{x^2 + y^2}, \qquad \frac{\partial}{\partial y}\arctan\frac{y}{x} = \frac{1}{1 + y^2/x^2}\cdot\frac{1}{x} = \frac{x}{x^2+y^2}, \]
<p>and these are the coefficients of \(\omega\).</p>

<p>On any region that does not go all the way round the origin, the angle can be chosen so that it varies smoothly, and \(\omega\) is its differential. Where two such choices meet they differ by a constant, a multiple of \(2\pi\), so they have the same differential. That is why this form is called the <Term t="angle-form">angle form</Term> and is written \(d\theta\). Near every point it is the differential of a function, so it is closed: \(d\omega = d(d\theta) = 0\). (In the last exercise of the previous chapter you checked \(\partial_x Q = \partial_y P\) directly.) Its field \((P, Q)\) is the vortex of Figure 4.3.3: it circles the origin with strength \(1/r\), and it has no curl anywhere.</p>

<p>And yet, walk once round the unit circle: \(x = \cos t\), \(y = \sin t\). Then \(dx = -\sin t\,dt\) and \(dy = \cos t\,dt\), so \(\omega = (\sin^2 t + \cos^2 t)\,dt = dt\), and</p>
\[ \oint_{S^1} d\theta = 2\pi \;\neq\; 0 . \]
<p>By the loop test, \(d\theta\) is <em>not</em> exact on the punctured plane. There is no function \(f\) on \(\R^2\setminus 0\) with \(df = d\theta\).</p>

<Warning title="‘dθ is d of θ, so it must be exact’">
	<p>The name is a trap. The angle \(\theta\) is not a function on the punctured plane: at each point it has infinitely many candidate values, differing by multiples of \(2\pi\), and no continuous choice works all the way round. Cut the plane along a ray from the origin, and on what is left \(d\theta\) is the differential of a function. On the whole punctured plane it is the differential of no function at all.</p>
</Warning>

<h3 id="staircase">The endless staircase</h3>

<p>Imagine walking once round the origin while keeping track of your angle. You start at \(\theta = 0\). A quarter of the way round you are at \(\pi/2\), halfway at \(\pi\), and when you are back where you started, your angle reads \(2\pi\), not \(0\). Walk round again and it reads \(4\pi\). The angle is a <Term t="multivalued-function">multivalued function</Term>: a height you can climb for ever while going in circles.</p>

<p>You have walked here before. In <Ref to="prelude/shape-of-a-question" /> there were two staircases of twelve steps. On the impossible one every step said “up by one” and the sum round the loop was \(12\). On the possible one the sum was \(0\), and every landing had a height. Now each has its proper name. The possible staircase is exact: its steps are differences of heights. The impossible one is closed but not exact, like \(d\theta\): nothing is wrong with any single step, and no heights exist. There was one bit of cheating, though. The drawing of the Penroses <Cite k="penrose1958" /> is an optical illusion, a staircase that pretends to close up. The angle is the real thing.</p>

<p>Figure 4.4.2 builds it honestly, in three dimensions. Over each point of the punctured plane, stack all its possible angles \(\theta, \theta \pm 2\pi, \theta \pm 4\pi, \ldots\) as heights. These stacks form a single smooth spiral surface, the <em>helicoid</em>, like the ramp of a multistorey car park wound around the missing axis. It never pretends to close up; it keeps rising. A loop in the plane, together with a continuously chosen angle along it, traces a path on the ramp. If the loop goes around the hole, the path climbs a full storey per lap; if it does not, the path rises and falls and comes back to its start.</p>

<Figure title="The angle as a spiral staircase" hint="Drag to rotate · play or scrub the walk" num="4.4.2">
	<Helicoid />
	{#snippet caption()}The helicoid has one sheet for each possible value of the angle; its storeys are \(2\pi\) apart, and the rose axis is the missing origin. The three <Tone night="pale" day="dark" /> landings, where \(\theta\) is \(0\), \(2\pi\) and \(4\pi\), lie over one and the same ray of the floor. The gold loop in the floor lifts to the gold path on the ramp. Around the hole, each lap climbs one storey: the integral of \(d\theta\) along the loop is the height gained. Beside the hole, the path returns to its starting height. (Mathematicians call this surface the Riemann surface of the logarithm.){/snippet}
</Figure>

<h3 id="winding">Winding numbers</h3>

<p>The staircase also tells us what \(\oint d\theta\) is around <em>any</em> loop. In <Ref to="topology/homotopy" /> you met the <Term t="winding-number">winding number</Term> \(w(\gamma, 0)\) of a loop \(\gamma\) around the origin: the net number of times \(\gamma\) goes around, where anticlockwise turns count as positive and clockwise ones as negative.</p>

<Theorem id="thm-winding" title="Integrals of dθ count windings">
	<p>For every closed piecewise-smooth loop \(\gamma\) in \(\R^2\setminus 0\),</p>
	\[ \oint_\gamma d\theta = 2\pi\cdot w(\gamma, 0). \]
</Theorem>

<Proof>
	<p>Chop \(\gamma\) into short arcs, each lying in some half-plane that avoids the origin. On each arc we can choose the angle as a smooth function \(\theta_i\), and \(d\theta_i = \omega\) there. So by the fundamental theorem of calculus the integral over the arc is the change of \(\theta_i\) along it. Choose the functions so that each one starts with the value at which the previous one ended. They then fit together into a single continuous angle \(\tilde\theta\) along the whole loop, which is the lift onto the staircase. Adding up the arcs, \(\oint_\gamma d\theta = \tilde\theta(\text{end}) - \tilde\theta(\text{start})\).</p>
	<p>The loop ends at its starting point, so this difference is a whole number of full turns, \(2\pi\cdot k\). And \(k\), the net number of times the angle went round, is by definition the winding number.</p>
</Proof>

<Figure title="Vortex and loop" hint="Drag the round handles to reshape the loop · the diamond moves it" num="4.4.3">
	<VortexLoop />
	{#snippet caption()}The field of \(d\theta\), streaming around the missing origin. A bead walks your loop while the rose spiral at the centre records the angle swept so far. Whatever loop you draw, the integral computed along it is \(2\pi\) times a whole number: \(2\pi\) once around, \(4\pi\) for the star that goes round twice, \(0\) for a loop beside the hole, \(-2\pi\) backwards. Switch to “Angle rays” to see the level curves of \(\theta\). They are rays that never end, but no labelling of them with angles stays consistent all the way round.{/snippet}
</Figure>

<p>Integration has turned into counting. An integral is the kind of number you expect to drift when you nudge the loop, yet this one sits on a whole number of turns and refuses to budge. Remember that. It is the first hint of the surprise at the end of the chapter.</p>

<h3 id="computing-h1">The first cohomology of the punctured plane</h3>

<Theorem id="thm-h1-punctured" title="One hole, one dimension">
	<p>\(H^1_{\dR}(\R^2\setminus 0)\cong\R\), and the isomorphism sends \([\eta]\) to \(\frac{1}{2\pi}\oint_{S^1}\eta\). In particular, every closed 1-form \(\eta\) on the punctured plane is cohomologous to \(c\,d\theta\) for one number \(c\) and no other.</p>
</Theorem>

<Proof>
	<p>Given a closed 1-form \(\eta\), let \(c = \frac{1}{2\pi}\oint_{S^1}\eta\) and set \(\eta' = \eta - c\,d\theta\). Then \(\eta'\) is closed and has integral \(0\) around the unit circle. We claim that its integral around <em>every</em> loop is \(0\), so that \(\eta'\) is exact by the loop test.</p>
	<p>Take a loop \(\gamma\) in the punctured plane. Without crossing the origin it can be deformed into the unit circle walked \(w = w(\gamma, 0)\) times; this is the computation \(\pi_1(S^1)\cong\Z\) from <Ref to="topology/homotopy" />. And the integral of a <em>closed</em> form does not change under such a deformation. The moving loop sweeps out a surface between its old and its new position, and by Stokes’ theorem the difference of the two integrals is the integral of \(d\eta' = 0\) over that surface. So \(\oint_\gamma\eta' = w\oint_{S^1}\eta' = 0\), as claimed.</p>
	<p>Hence \(\eta = c\,d\theta + (\text{exact})\). No other number would do, because exact forms have integral \(0\) around the circle and \(c\) can be read off from \(\eta\). And every number occurs, for the form \(c\,d\theta\) itself.</p>
</Proof>

<p>A small change makes the argument work with several holes. Remove \(k\) points from the plane. A loop can no longer always be deformed into circles, as the figure eight taught us in <Ref to="topology/homotopy" />. But it is <em>homologous</em> to a sum of small circles about the punctures, each taken as many times as the loop winds round it, and that is all Stokes’ theorem needs. Each puncture has its own angle form, which measures the angle seen from there, and a closed 1-form is determined, up to exact forms, by its \(k\) integrals around small circles about the punctures. So \(H^1_{\dR}\cong\R^k\): one dimension for each puncture, just as \(H_1\) counted them. The “two vortices” of Figure 4.4.1 are \(d\theta_a - d\theta_b\), with integral \(2\pi\) around \(a\), \(-2\pi\) around \(b\), and \(0\) around both.</p>

<h2 id="poincare-lemma">The Poincaré lemma: no holes, no cohomology</h2>

<p>If holes are what stops closed forms from being exact, then on a region without holes every closed form should be exact. The cleanest version of this uses a particularly simple kind of region without holes.</p>

<Definition id="def-star" title="Star-shaped region">
	<p>An open set \(U\subseteq\R^n\) is <dfn>star-shaped</dfn> about a point \(c\in U\) if for every point \(p\in U\) the whole straight segment from \(c\) to \(p\) lies in \(U\). A lamp at \(c\) would light up every corner of \(U\). Every convex set (a disk, a ball, a cube, all of \(\R^n\)) is star-shaped about each of its points. A five-pointed star is star-shaped about its centre. An annulus and the punctured plane are not star-shaped about any point.</p>
</Definition>

<Theorem id="thm-poincare-lemma" label="Theorem (Poincaré lemma)">
	<p>On a star-shaped open set \(U\subseteq\R^n\), every closed \(k\)-form with \(k \ge 1\) is exact. Consequently \(H^0_{\dR}(U)\cong\R\) and \(H^k_{\dR}(U) = 0\) for all \(k\ge 1\). <Cite k="spivak1965" loc="Theorem 4-11" /></p>
</Theorem>

<p>For 1-forms the proof is a construction you can watch. Put the centre at the origin. To find a potential \(f\) at a point \(p\), walk straight from the centre to \(p\) and integrate \(\omega\) along the way. The ray stays inside \(U\), so this makes sense. At time \(t\) between \(0\) and \(1\) we are at the point \(tp\) and our velocity is the arrow \(p\), so</p>
\[ f(p) \;=\; \int_{\text{ray from } 0 \text{ to } p}\omega \;=\; \int_0^1 \omega_{tp}(p)\,dt \;=\; \int_0^1 \sum_i a_i(tp)\,p_i\,dt, \qquad\text{for } \omega = \sum_i a_i\,dx_i . \]
<p>Here \(tp\) is the place on the ray that you have reached at time \(t\), and \(p\) is the arrow along which you travel. Take \(\omega = y\,dx + x\,dy\) in the plane and \(p = (x, y)\). At the point \((tx, ty)\) the form is \(ty\,dx + tx\,dy\), and on the arrow \((x, y)\) it reads \(ty\cdot x + tx\cdot y = 2t\,xy\). The integral of \(2t\) from \(0\) to \(1\) is \(1\), so \(f = xy\), and indeed \(d(xy) = y\,dx + x\,dy\).</p>

<p>Why should \(df = \omega\)? Move \(p\) a little, to \(p'\). The ray to \(p\), the ray to \(p'\) and the short step from \(p\) to \(p'\) enclose a thin triangle. The form is closed, so by Stokes’ theorem its integral once round the triangle is \(0\). This means that \(f(p') - f(p)\), the difference between the two rays, is the integral of \(\omega\) along the short step. And that is what \(df = \omega\) says. Being closed is used in one place only, but there it is needed: without it the triangle would not add up to \(0\).</p>

<p>Here is the same argument as a computation. It uses two tools from a calculus course that we have not needed before: the chain rule in several variables, and the fact that you may differentiate inside an integral. If you do not have them, trust the triangle and read on.</p>

<Proof label="Proof for 1-forms">
	<p>Differentiate under the integral sign with respect to \(p_j\):</p>
	\[ \frac{\partial f}{\partial p_j} = \int_0^1 \Big( a_j(tp) + \sum_i t\,p_i\,\frac{\partial a_i}{\partial x_j}(tp) \Big)\,dt . \]
	<p>Closedness says \(\tfrac{\partial a_i}{\partial x_j} = \tfrac{\partial a_j}{\partial x_i}\). Using it, the integrand becomes \(a_j(tp) + t\sum_i p_i\,\tfrac{\partial a_j}{\partial x_i}(tp)\), which is the derivative with respect to \(t\) of \(t\,a_j(tp)\), by the product rule and the chain rule. So \(\tfrac{\partial f}{\partial p_j} = \big[t\,a_j(tp)\big]_{t=0}^{t=1} = a_j(p)\), which says \(df = \omega\).</p>
</Proof>

<p>For forms of higher degree the idea is the same: integrate along the rays. (You may skip this on a first reading.) What we have just done was to give every point \(p\) its ray and to integrate a 1-form over it. That gave a number for each point, a 0-form. Go up one dimension. The rays from the centre to all the points of a short edge fill a thin triangle, and a 2-form can be integrated over that. This gives a number for each edge, a 1-form.</p>

<p>In general, take a small \(k\)-simplex \(\sigma\) in \(U\) and draw all the rays from the centre to its points. They fill a <em>cone</em> \(c\sigma\) (the letter \(c\) now stands for “cone”; the centre is the origin). It is a simplex of one dimension more that stays inside \(U\), and its boundary is \(\sigma\) minus the cone over the edge of \(\sigma\): \(\partial(c\sigma) = \sigma - c(\partial\sigma)\). Now let \(K\omega\) be the \((k-1)\)-form whose integral over a small simplex \(\tau\) is the integral of \(\omega\) over the cone \(c\tau\). If \(\omega\) is closed, Stokes’ theorem gives</p>
\[ 0 = \int_{c\sigma} d\omega = \int_{\partial(c\sigma)}\omega = \int_\sigma\omega - \int_{c(\partial\sigma)}\omega = \int_\sigma\omega - \int_{\partial\sigma}K\omega = \int_\sigma\bigl(\omega - d(K\omega)\bigr) \]
<p>for every small \(\sigma\), so \(\omega = d(K\omega)\). When \(k = 1\), \(\tau\) is a single point \(p\), its cone is the ray from \(0\) to \(p\), and \(K\omega\) is the function \(f\) above. (That there is a smooth form \(K\omega\) with these integrals has to be checked; it is given by an integral over \(t\) much like the one for \(f\), and <Cite k="spivak1965" text loc="Theorem 4-11" /> and <Cite k="bott-tu1982" text loc="§4" /> write it out.)</p>

<p>The name of the lemma honours Henri Poincaré, but as far as historians know the first proof was Vito Volterra’s, in 1889 <Cite k="samelson2001" />.</p>

<Figure title="Building a potential along rays" hint="Switch regions · play or scrub · in the annulus, drag c and q" num="4.4.4">
	<PoincareLemma />
	{#snippet caption()}A closed 1-form on a star-shaped region: integrating along each ray from the centre builds the potential, shown growing outward as a coloured map with teal level lines. Switch to the annulus, with \(d\theta\) on it. Rays from \(c\) that would cross the hole are blocked (hatched), and the two ways round the hole from \(c\) to \(q\) give values that differ by \(2\pi\).{/snippet}
</Figure>

<Question>
	<p>Is the punctured plane star-shaped about any point \(c\)? Try the segment from \(c\) to the point \(-c\) on the other side of the origin. (If \(c\) is the origin itself, it is not in the punctured plane at all.)</p>
</Question>

<p>The ray construction also shows why the annulus is different. From any centre \(c\) in the annulus some straight rays run into the hole, so the construction cannot reach the points behind it. We could go around the hole instead. But then the potential would have to take two different values at the same point, one for each way round, and they differ by \(\oint d\theta = 2\pi\).</p>

<Intuition title="Local versus global">
	<p>Every point of every manifold has a small neighbourhood that looks like a ball, and balls are star-shaped. So by the Poincaré lemma every closed form of positive degree is exact <em>locally</em>: near each point it has a potential. Cohomology measures how these local potentials fail to fit together into a global one. Local solutions exist, but they may not glue. If you keep one sentence about cohomology, keep that one; <Ref to="cohomology/sheaves" /> will turn it into a definition.</p>
</Intuition>

<h2 id="invariance-and-mayer-vietoris">Invariance and cutting into pieces</h2>

<h3 id="pullbacks-on-cohomology">Maps act backwards on cohomology</h3>

<p>A smooth map \(f\colon M\to N\) pulls forms back from \(N\) to \(M\). Since pullback commutes with \(d\), it sends closed forms to closed forms (\(d f^*\omega = f^*d\omega = 0\)) and exact forms to exact forms (\(f^*d\eta = d f^*\eta\)), so it gives a well-defined linear map</p>
\[ f^*\colon H^k_{\dR}(N) \to H^k_{\dR}(M), \qquad [\omega]\mapsto[f^*\omega]. \]
<p>The arrow points backwards: \(f\) goes from \(M\) to \(N\), and classes come back from \(N\) to \(M\). This is the fourth recurring idea, reversed arrows, and you have seen \(f^*\) do the same to cochains in <Ref to="cohomology/cohomology-groups" />. Composition behaves as it should: \((g\circ f)^* = f^*\circ g^*\).</p>

<Example title="A map that doubles the angle">
	<p>Let \(f\) send the point of the punctured plane at radius \(r\) and angle \(\theta\) to the point at radius \(r^2\) and angle \(2\theta\). (Is that allowed, when \(\theta\) and \(\theta + 2\pi\) are the same point? Yes: they go to \(2\theta\) and \(2\theta + 4\pi\), which are the same point too. If you know complex numbers, \(f\) is squaring.) While you walk once round the origin, \(f\) walks round twice. Pulling the angle form back means substituting the new angle into it, so \(f^*(d\theta) = d(2\theta) = 2\,d\theta\). On \(H^1_{\dR}(\R^2\setminus0)\cong\R\) the map \(f^*\) is therefore multiplication by \(2\).</p>
	<p>In general, a map of the circle to itself acts on \(H^1\) as multiplication by its <em>degree</em>, the number of times it wraps the circle around itself, which you met in <Ref to="homology/invariance" />. Cohomology turns geometry (“wraps around twice”) into arithmetic (“multiply by two”).</p>
</Example>

<Theorem id="thm-homotopy" title="Homotopy invariance">
	<p>If two smooth maps \(f, g\colon M\to N\) are homotopic, then \(f^* = g^*\) on de Rham cohomology. Consequently, homotopy-equivalent manifolds have isomorphic de Rham cohomology.</p>
</Theorem>

<p>The idea is the one we used for loops above, and you know it as the prism of <Ref to="homology/invariance" />. A homotopy sweeps out a “cylinder” between \(f\) and \(g\), and Stokes’ theorem on that cylinder shows that, for a closed form, what you see at one end differs from what you see at the other only by an exact form <Cite k="lee2013" loc="ch. 17" />. Three things follow at once:</p>
<ul>
	<li>\(\R^n\) is homotopy equivalent to a point, so \(H^k_{\dR}(\R^n) = 0\) for \(k\ge1\). That is the Poincaré lemma again.</li>
	<li>The punctured plane deformation-retracts onto the unit circle, so \(H^1_{\dR}(\R^2\setminus0)\cong H^1_{\dR}(S^1)\cong\R\), matching our computation.</li>
	<li>Space minus a straight line also retracts onto a circle, so \(H^1_{\dR}(\R^3\setminus\text{line})\cong\R\). Space minus a point retracts onto a sphere, so \(H^1_{\dR}(\R^3\setminus 0) = 0\), but, as we will see, \(H^2_{\dR}(\R^3\setminus 0)\cong\R\).</li>
</ul>

<h3 id="mayer-vietoris">Mayer–Vietoris: computing by cutting</h3>

<p>Like homology in <Ref to="homology/exact-sequences" />, de Rham cohomology can be computed by cutting a space into overlapping pieces. Before the general statement, watch it happen on a circle. Cover the circle with two arcs \(U\) and \(V\) that overlap at both ends, and take one closed 1-form. On the arc \(U\) alone it has a potential. Draw the values of that potential as heights above \(U\), and you get a ramp. On the arc \(V\) alone there is another potential, and another ramp. Where the arcs overlap the two potentials have the same differential, so they differ by a constant on each piece of the overlap. Can you raise or lower one ramp until the two join up?</p>

<Figure title="The circle from two arcs" hint="Pick a form · raise the ramp over V and try to close both gaps · drag to turn" num="4.4.5">
	<MayerVietoris />
	{#snippet caption()}The circle lies on the floor, covered by two arcs: \(U\) at the back, \(V\) in front. They overlap in two separate pieces, \(W_1\) and \(W_2\) (violet). Heights are potentials of one 1-form, measured in whole turns, and \(c_1\), \(c_2\) are the gaps from the ramp over \(U\) up to the ramp over \(V\). Raising a ramp changes both gaps equally, so their difference \(c_2 - c_1\) is what remains: it is the integral around the circle, and it is \(0\) only if the form is exact. The lines below the picture tell the same story as an exact sequence; we come to that next.{/snippet}
</Figure>

<p>So a closed form on the circle leaves behind a pair of gaps \((c_1, c_2)\), and only their difference matters. It works backwards too: every pair of gaps comes from a form. Take the ramp \(0\) over \(U\), and over \(V\) a ramp that climbs smoothly from height \(c_1\) over \(W_1\) to height \(c_2\) over \(W_2\). The two ramps need not join up, but their differentials do, because constants have differential \(0\). Together they are a closed 1-form on the whole circle, and its integral once around is \(c_2 - c_1\) (up to a sign fixed by conventions): a multiple of \(d\theta\), up to an exact form.</p>

<p>The general statement says the same for any space and in every degree. If \(M = U\cup V\) with \(U\), \(V\) open, there is a long exact sequence of de Rham groups <Cite k="bott-tu1982" loc="§2" /></p>
\[ 0 \to H^0(M) \to H^0(U)\oplus H^0(V) \to H^0(U\cap V) \to H^1(M) \to H^1(U)\oplus H^1(V) \to H^1(U\cap V) \to H^2(M) \to \cdots \]
<p>“Exact” is meant here in the sense of <Ref to="homology/exact-sequences" />: what each map reaches is what the next one kills. The first map restricts a form to both pieces. The second takes a form on \(U\) and a form on \(V\) and subtracts their restrictions to the overlap. The third is the clever one, and you have just seen it at work: this <em>connecting map</em> takes the gaps over the overlap and returns the class of the form they come from.</p>

<p>Let us run the sequence for the circle. The arcs \(U\) and \(V\) are each connected and contractible, so \(H^0(U) = H^0(V) = \R\) and \(H^1(U) = H^1(V) = 0\). Their intersection is two separate arcs, \(U\cap V = W_1\sqcup W_2\), so \(H^0(U\cap V) = \R^2\): one number for each gap. A pair of constants \((a, b)\) on \(U\) and \(V\) is sent to the difference \(b - a\) on each of \(W_1\) and \(W_2\). So the image of this map is only the diagonal line \(\{(t, t)\}\) in \(\R^2\), the pairs of gaps that you can close by moving a ramp.</p>

<p>Now use exactness twice. At \(H^0(U\cap V)\) it says that the connecting map kills this diagonal and nothing else, so it carries the quotient \(\R^2/\{(t,t)\}\cong\R\) injectively into \(H^1(S^1)\). At \(H^1(S^1)\), where the next group \(H^1(U)\oplus H^1(V)\) is \(0\), it says that the connecting map is also onto. So \(\dim H^1_{\dR}(S^1) = 2 - 1 = 1\): two gaps, minus the one that a moving ramp can always close.</p>

<h2 id="de-rhams-theorem">De Rham’s theorem: calculus meets combinatorics</h2>

<p>Step back and look at what you own. On one side are the de Rham groups: closed forms modulo exact ones, made of smooth functions, derivatives and limits. On the other side are the groups \(H^k(M;\R)\) of <Ref to="cohomology/cohomology-groups" />: cocycles modulo coboundaries, made from a triangulation (or from singular simplices) and nothing but lists of numbers, one per simplex.</p>

<p>Try both on the annulus around the missing origin. Its closed 1-forms fill a space of infinite dimension: any multiple of \(d\theta\), plus the differential of any smooth function you care to write down. Its exact forms fill another. Divide one by the other and, by homotopy invariance and our computation for the punctured plane, a single dimension survives, spanned by \([d\theta]\).</p>

<p>Now triangulate the same annulus with six vertices, twelve edges and six triangles, as in Figure 4.4.6. A 1-cochain is twelve numbers. The six triangle rules, none of which follows from the others, cut the cocycles down to a six-dimensional space; the coboundaries, height differences of six vertices, take up five of those dimensions. One dimension survives. Infinitely many smooth functions on one side, twelve numbers on the other, and the same answer. Coincidence? Integration says no.</p>

<p>How can a form and a list of numbers tell the same story? Look at one of the inner edges of that annulus. Seen from the missing point it covers a third of a full turn, so the integral of \(d\theta\) along it is a third of \(2\pi\). One form, one edge, one number. Do this for all twelve edges, and \(d\theta\) has become a cochain.</p>

<p>The same works in every degree. Given a \(k\)-form \(\omega\), integrate it over each oriented \(k\)-simplex \(\sigma\) of a triangulation to get a number. That assignment is a \(k\)-cochain, \(I(\omega)(\sigma) = \int_\sigma\omega\), and \(I\) is called the <Term t="de-rham-map">integration map</Term>, or de Rham map. Stokes’ theorem says</p>
\[ I(d\omega)(\sigma) = \int_\sigma d\omega = \int_{\partial\sigma}\omega = I(\omega)(\partial\sigma) = \big(\delta I(\omega)\big)(\sigma), \]
<p>that is, \(I\circ d = \delta\circ I\): differentiate and then integrate, or integrate and then take the coboundary, and you get the same cochain. So integration sends closed forms to cocycles (if \(d\omega = 0\) then \(\delta I(\omega) = I(d\omega) = 0\)) and exact forms to coboundaries (\(I(d\eta) = \delta I(\eta)\)), and therefore gives a linear map \(H^k_{\dR}(M)\to H^k(M;\R)\).</p>

<Figure title="The de Rham map" hint="Pick a form · click a triangle or a loop" num="4.4.6">
	<DeRhamMap />
	{#snippet caption()}A triangulated annulus around the missing origin, with the vertices and edges of the annulus of <Ref to="cohomology/cochains" />. Each edge is labelled with the integral of the chosen form along it, in the direction of its arrow. For \(d\theta\) the numbers are fractions of a turn: count the faint rays that an edge crosses, each \(\tfrac1{24}\) of a turn from the next. Every triangle adds up to \(0\) (a cocycle) and each loop around the hole to one full turn (not a coboundary). Click a triangle to add up around it. The other two forms show what goes wrong when the form is not closed, and what an exact form gives.{/snippet}
</Figure>

<p>Look at the numbers that the integration map produced for \(d\theta\), written as fractions of a turn. Each inner or outer edge covers \(120^\circ\) as seen from the missing point, so it carries a third of a turn: \(+\tfrac13\) when its arrow runs anticlockwise, \(-\tfrac13\) when it runs clockwise. Each edge from an inner vertex \(a_i\) to an outer vertex covers \(60^\circ\) and carries \(\pm\tfrac16\). Around every triangle the angles cancel, since you do not go round the origin when you walk round a triangle that does not contain it. Around either loop they add up to one turn.</p>

<p>You have seen these thirds and sixths before. In <Ref to="cohomology/cochains" /> a fence ran across this same annulus, from the hole to the rim. As a cochain it is \(1\) on the three edges \(a_0\to a_1\), \(a_0\to b_1\), \(b_0\to b_1\) and \(0\) everywhere else, and its loop sum is also one turn. So the fence and our numbers differ by a coboundary: they are two representatives of the same class. “Smooth it out” in Figure 4.1.6 spread that fence as evenly as possible, and arrived at the numbers we have here. Among all the representatives this one has the smallest sum of squares; we called it the harmonic part (<Ref to="cohomology/cochains" hash="hodge-decomposition" />). Integrating \(d\theta\) lands on it without being asked. Forms can do the same: on a closed manifold where lengths can be measured, every class of forms has one most even representative. That is Hodge’s theorem, and <Ref to="big-picture/horizons" /> has more about it.</p>

<Theorem id="thm-de-rham" label="Theorem (de Rham, 1931)">
	<p>For every smooth manifold \(M\), integration over smooth chains induces an isomorphism</p>
	\[ H^k_{\dR}(M) \;\cong\; H^k(M;\R) \qquad\text{for all } k. \]
	<p>If \(M\) is triangulated, with smooth simplices, the right side can be computed with simplicial cochains. <Cite k="derham1931,lee2013" loc="ch. 18" /></p>
</Theorem>

<p>Pause on how unlikely this is. The cochain side depends on a triangulation: refine it and every cochain group changes size, although the quotients do not (the invariance of <Ref to="homology/invariance" />). The form side has never heard of triangles. One theory is made of limits, the other of arithmetic you could do with a pencil, and on every smooth manifold, in every degree, they give the same real cohomology.</p>

<p>How much of it have we proved? That integration gives a well-defined map from \(H^k_{\dR}(M)\) to \(H^k(M;\R)\): this is Stokes’ theorem and nothing more. That the map is an isomorphism we have checked only in degree one, for the circle and the punctured plane.</p>

<p>The general proof is beyond this chapter, but you have met its two ingredients. Cover \(M\) by small pieces shaped like balls, whose overlaps are shaped like balls too. On each piece both theories see nothing but a point: for forms this is the Poincaré lemma, and for cochains it holds because the piece is contractible. A Mayer–Vietoris argument then glues the pieces together, and since the two theories glue by the same rules, they agree on \(M\). (One technical point: a form can be integrated over a smooth simplex, but not over one that is merely continuous. So it must also be shown that smooth simplices alone give the same groups; <Cite k="lee2013" text loc="ch. 18" /> does this.)</p>

<p>The tidy version of the gluing comes from a letter that André Weil wrote in January 1947 to Henri Cartan <Cite k="weil1952" />, a son of the Élie Cartan whom you will meet below. The letter became one of the starting points of sheaf theory <Cite k="borel1999" />, the subject of <Ref to="cohomology/sheaves" />. <Cite k="bott-tu1982" text loc="§§8–9" /> tell the story beautifully.</p>

<p>So what do we gain?</p>
<ul>
	<li><strong>Two worlds agree.</strong> The smooth world of forms and derivatives and the combinatorial world of simplices and matrices measure the same holes. Any calculation can be done in whichever world is easier.</li>
	<li><strong>Periods detect everything.</strong> The integrals of a closed form over cycles are called its <Term t="period">periods</Term>. A closed form is exact if and only if all its periods are zero. The loop test says this for 1-forms; de Rham’s theorem says it in every degree.</li>
	<li><strong>No torsion.</strong> Forms have real coefficients, so de Rham cohomology cannot see the torsion that \(\Z\)-coefficients detect. For the projective plane, \(H^k_{\dR}(\RP^2) = \R, 0, 0\), although \(H^2(\RP^2;\Z) = \Z/2\) (<Ref to="cohomology/cohomology-groups" />).</li>
</ul>

<h3 id="periods">Periods: a class in a few numbers</h3>

<p>The second point deserves a picture. Let \(T^2\) be the torus, seen as in <Ref to="topology/gluing" /> as the unit square with opposite sides glued. Its horizontal side \(a\) becomes a loop round the tube, its vertical side \(b\) a loop round the hole, and every cycle is homologous to \(m\,a + n\,b\) for two integers \(m, n\) (<Ref to="homology/homology-groups" />). So only two periods of a closed 1-form \(\omega\) on the torus matter. By Stokes’ theorem the integral over any other loop follows from these two:</p>
\[ \oint_{ma + nb}\omega = m\oint_a\omega + n\oint_b\omega . \]
<p>If both periods are zero, then all loop integrals are zero, and \(\omega\) is exact by the loop test. In other words, the class of \(\omega\) is completely determined by two numbers.</p>

<p>Can the two numbers be anything? Yes. The coordinate \(x\) of the square is not a function on the torus, because it jumps by \(1\) across the glued side. But \(dx\) does not notice the jump, for the same reason that \(d\theta\) did not, and it is a perfectly good closed form. Along \(a\) the coordinate \(x\) runs from \(0\) to \(1\), and along \(b\) it stays put. So \(dx\) has periods \((1, 0)\), \(dy\) has periods \((0, 1)\), and \(p\,dx + q\,dy\) has periods \((p, q)\). We have found</p>
\[ H^1_{\dR}(T^2)\;\cong\;\R^2, \qquad [\omega]\mapsto\Bigl(\oint_a\omega,\ \oint_b\omega\Bigr), \]
<p>and each class contains exactly one form \(p\,dx + q\,dy\) with constant \(p\) and \(q\). That is de Rham’s theorem for the torus in degree one, proved by hand.</p>

<Figure title="The two periods of a torus" hint="Pick the periods · drag the loops · add an exact form" num="4.4.7">
	<TorusPeriods />
	{#snippet caption()}One closed 1-form \(\omega = p\,dx + q\,dy + dg\), drawn by the level lines of its local potentials on the glued square and on the round torus. The lines are \(\tfrac14\) apart, and between them the shade brightens uphill. The loop \(a\) (gold) goes round the tube, the loop \(b\) (teal) round the hole. Bending the form with the differential of a function \(g\), or moving the loops, changes where they meet the lines; the net number of lines crossed stays \(4p\) and \(4q\). For \(p = 1\), \(q = 0\) the lines run round the hole and count trips round the tube: they are the smooth relatives of the fences of <Ref to="cohomology/cohomology-groups" />.{/snippet}
</Figure>

<p>Raoul Bott, remembering de Rham, called the theorem “a sort of topological form of the particle-wave equivalence of quantum mechanics” <Cite k="oconnor-robertson-derham" />. One way to read him: a chain is concentrated on a few simplices, like a particle; a form is spread over the whole manifold, like a wave; and integration lets each describe the other completely.</p>

<History title="A conjecture and a thesis" people="elie-cartan,de-rham">
	<p>Élie Cartan, a blacksmith’s son from the Alpine village of Dolomieu, went on to secondary school only because a visiting school inspector spotted him and urged him to compete for a state scholarship. In 1909, the year he moved to Paris, he built a holiday house in Dolomieu, and there he sometimes helped his father and brother at the bellows of the family smithy <Cite k="oconnor-robertson-elie-cartan" />. In 1928, in a note of three pages, he conjectured the theorem of this section, and even used it.</p>
	<p>Georges de Rham, from the canton of Vaud, had dreamed as a schoolboy of becoming a painter. In the autumn of 1928 he was back in Lausanne, teaching school, when he came upon Cartan’s note. It set his brain boiling, he remembered, and by the next day he was sure that he had the solution: pair cycles with forms through integration <Cite k="derham1980,chatterji-ojanguren2013" />. He defended the proof as his thesis in Paris on 20 June 1931, before a committee chaired by Cartan himself <Cite k="derham1931,oconnor-robertson-derham" />. Cohomology had not been invented yet; it arrived in 1935. So de Rham, as Charles Weibel points out, had to state his results in terms of homology <Cite k="weibel1999" />.</p>
</History>

<h2 id="physics">Holes you can feel: physics</h2>

<p>Closed forms that are not exact are no mere curiosity for mathematicians. Physics is full of fields with no local “curl” whose loop integrals are nevertheless not zero, and every time, a hole in space is responsible. (This section is a reward, not a step. If physics is not for you, read only the part about the charge in a sphere, at the end: it brings the first closed 2-form that is not exact.)</p>

<h3 id="conservative">Conservative forces</h3>

<p>A force field \(\mathbf F\) is <em>conservative</em> if the work it does around every closed path is zero. Then it is a gradient, and physicists write \(\mathbf F = -\nabla U\), minus the gradient of a function \(U\) called the potential energy: the force pushes you downhill. In the language of forms, the work 1-form is exact. Gravity near the ground, with \(U = mgy\), is the classic example. On a star-shaped region, such as a ball or the whole of space, the Poincaré lemma says that “no curl” already guarantees a potential. On a region with holes it need not.</p>

<h3 id="ampere">The field around a wire</h3>

<p>Send a steady current \(I\) up a long straight wire along the \(z\)-axis, and a magnetic field appears that circles the wire:</p>
\[ \mathbf B = \frac{\mu_0 I}{2\pi}\,\frac{(-y,\ x,\ 0)}{x^2+y^2}, \]
<p>where \(\mu_0\) is a physical constant. Let \(\theta\) be the angle round the \(z\)-axis. Then this field, as a 1-form, is \(\tfrac{\mu_0 I}{2\pi}\,d\theta\) on space with the wire removed. Outside the wire it has no curl, so it is closed. But around any loop it gives</p>
\[ \oint_\gamma \mathbf B\cdot d\mathbf l = \mu_0 I \times (\text{number of times } \gamma \text{ winds around the wire}), \]
<p>which is <Term t="amperes-law">Ampère’s law</Term>. (Seen from above, with the current coming towards you, the field runs anticlockwise, and turns in that direction count as positive.) So \(\mathbf B\) is closed but not exact. There is no single-valued “magnetic potential” outside a wire, and what stands in the way is a class in \(H^1_{\dR}(\R^3\setminus\text{wire})\cong\R\).</p>

<p>Now bend the wire into a closed ring, or tie it into a knot. The field is no longer a multiple of \(d\theta\), but outside the wire it still has no curl, so its integral depends only on how the loop \(\gamma\) goes round the wire. The number of times becomes the <Term t="linking-number">linking number</Term> of the two loops from <Ref to="homology/knots" hash="what-homology-sees" />: \(\oint_\gamma\mathbf B\cdot d\mathbf l = \mu_0 I\cdot\operatorname{lk}(\gamma, \text{wire})\). A magnetic field measures linking. In Figure 4.4.8 you can bend the wire and check the number.</p>

<h3 id="aharonov-bohm">The Aharonov–Bohm effect</h3>

<p>Physicists often describe a magnetic field \(\mathbf B\) through a <Term t="vector-potential">vector potential</Term> \(\mathbf A\) with \(\mathbf B = \operatorname{curl}\mathbf A\); as forms, a 1-form \(A\) with \(B = dA\). Take a long thin solenoid, which is a coil of wire, carrying a magnetic flux \(\Phi\) inside it. Outside the solenoid the magnetic field is zero (truly zero if the solenoid is infinitely long, which is the case we consider), so \(dA = 0\) there: \(A\) is closed. But by Stokes’ theorem on a disk spanning a loop around the solenoid, \(\oint A = \Phi \ne 0\). Outside the solenoid, \(A = \tfrac{\Phi}{2\pi}\,d\theta\) (up to an exact form): the angle form once more.</p>

<p>In classical physics this makes no difference. A charged particle feels only \(\mathbf B\), and \(\mathbf B = 0\) wherever the particle goes. In quantum physics it does. The wave of a particle carries a small clock hand at every point, called its <em>phase</em>, and a trip once round the solenoid turns that hand by an extra angle \(\tfrac{q}{\hbar}\oint A = \tfrac{q}{\hbar}\Phi\), where \(q\) is the charge of the particle and \(\hbar\) (“h-bar”) is a constant of nature. Yakir Aharonov and David Bohm pointed this out in 1959 <Cite k="aharonov-bohm1959" />, as Werner Ehrenberg and Raymond Siday had a decade earlier <Cite k="ehrenberg-siday1949" />. Let electrons pass on either side of the solenoid. Where the two halves of the wave meet again, their hands no longer agree as before, and the whole pattern of bright and dark stripes shifts.</p>

<p>The most convincing confirmation came in 1986, when Akira Tonomura and colleagues sent electrons around a tiny ring magnet sealed inside a superconducting shield <Cite k="tonomura1986" />. The electrons never touch the magnetic field. What they record is the position of a clock hand, and a hand that has made whole turns looks the same as before. So what they measure is the period \(\oint A\) of the closed form \(A\) around the hole, up to whole multiples of \(2\pi\hbar/q\). It is the cohomology class of \(A\), read through a loop.</p>

<Figure title="Loops around a current" hint="Drag to rotate · choose the current and the loop" num="4.4.8">
	<AmpereAB />
	{#snippet caption()}The straight wire: the magnetic field (teal) circles the current (rose), and the gold loop collects \(\mu_0 I\) for every time it goes around the wire in the direction of the field, \(-\mu_0 I\) for every time it goes around backwards, and nothing if it stays beside it. The ring of wire: the field runs up through the ring and down outside it, and the integral, added up along the loop, is again a whole number, the linking number. The solenoid: the field is trapped inside the coil; outside it vanishes, but the vector potential \(A = \tfrac{\Phi}{2\pi}d\theta\) still circulates (violet), and a charged particle’s phase changes by \(\tfrac{q}{\hbar}\Phi\) per turn.{/snippet}
</Figure>

<h3 id="gauss">Gauss’s law and a hole of dimension two</h3>

<p>One dimension up, consider space with the origin removed, \(\R^3\setminus 0\), and the 2-form</p>
\[ \sigma = \frac{x\,dy\wedge dz + y\,dz\wedge dx + z\,dx\wedge dy}{r^3}, \qquad r = \sqrt{x^2+y^2+z^2} . \]
<p>Here \(r\) is the distance from the origin. This form measures how much of the sky a small piece of surface covers, seen from the origin, and so it is closed. Why? Take a small cell with an inner cap, an outer cap, and side walls made of rays from the origin. Seen from the origin the walls cover nothing, and the two caps cover the same patch of sky, one facing in and the other out. So \(\sigma\) adds up to \(0\) over the surface of every such cell, and that says \(d\sigma = 0\). On the unit sphere \(\sigma\) is the area form, and the area of that sphere is \(4\pi\), as Archimedes knew. So \(\iint_{S^2}\sigma = 4\pi\). If \(\sigma\) were exact, \(\sigma = d\eta\), then Stokes’ theorem on the sphere, which has no boundary, would give \(\iint_{S^2}\sigma = \int_{\partial S^2}\eta = 0\). So \(\sigma\) is closed but not exact. Space without the origin retracts onto the sphere, whose second cohomology with real coefficients is one-dimensional (<Ref to="cohomology/cohomology-groups" />). By de Rham’s theorem \(H^2_{\dR}(\R^3\setminus 0)\cong\R\) as well, and \([\sigma]\), which is not zero, generates it. The integral of \(\sigma\) over a closed surface is \(4\pi\) times the number of times the surface wraps around the origin, which is why \(\sigma\) is called the <Term t="solid-angle-form">solid-angle form</Term>.</p>

<p>The electric field of a point charge \(Q\), as a 2-form to be integrated over surfaces, is \(\tfrac{Q}{4\pi\varepsilon_0}\,\sigma\), where \(\varepsilon_0\) is another physical constant. The statement “the flux out of a closed surface equals the enclosed charge over \(\varepsilon_0\)” is <Term t="gauss-law">Gauss’s law</Term>. There is a small riddle in it. The field has divergence zero at every point where it is defined, so the divergence theorem of the previous chapter seems to say that the flux out of every closed surface is zero. It is, as long as the charge is outside. When the charge is inside, the solid that the surface encloses contains the one point where the field is not defined, and the theorem has nothing to say about it. The charge is the hole.</p>

<p>Why a whole number of times \(4\pi\), for every surface, however crumpled? Integrating \(\sigma\) over a small patch of surface gives the <em>solid angle</em> that the patch covers when seen from the origin: its share of the sky, out of \(4\pi\) for the whole sky. It counts as positive if we see the patch from the inner side of the surface, and as negative if we see it from the outer side. So we can replace the integral by a count. Let the charge send out many rays, evenly spread over the sky, and add \(+1\) each time a ray leaves the surface and \(-1\) each time it enters.</p>

<Figure title="Counting rays" hint="Move the charge out of the surface · drag to rotate" num="4.4.9">
	<GaussRays />
	{#snippet caption()}A closed surface with three lobes and a point charge \(Q\). Gold dots mark where a ray leaves the surface (\(+1\)), teal dots where it enters (\(-1\)). While the charge is inside, every ray sums to \(1\), even one that leaves, comes back in through another lobe and leaves again; once the charge is outside, every ray sums to \(0\). The flux jumps at the moment when the surface passes through the charge, and at no other.{/snippet}
</Figure>

<Remark title="A preview: magnetic monopoles">
	<p>Ordinary magnetic fields are exact, \(B = dA\), and so their flux through every closed surface is zero: there are no isolated magnetic poles. If a magnetic monopole existed, its field would be a multiple of \(\sigma\). That is closed but not exact, so no single vector potential could describe it on all the space around the pole. Paul Dirac showed in 1931 that quantum mechanics can live with such a monopole only if electric charge comes in whole multiples of a basic unit <Cite k="dirac1931" />. His potential had a line of singularities, the “Dirac string”, running off to infinity. In 1975 Tai Tsun Wu and Chen Ning Yang replaced it by two smooth potentials on two overlapping regions, glued along their overlap <Cite k="wu-yang1975" />. That story belongs to <Ref to="cohomology/characteristic-classes" />.</p>
</Remark>

<p>De Rham’s theorem hides a present that we have not unwrapped. Forms can be multiplied, with the wedge product of the last chapter. If forms and cochains tell the same story, then cochains must have a product too, and so must their classes. What could a product be good for, when we already have all the groups? <Ref to="cohomology/cup-product" /> begins with two shapes that every number in this book so far reports as equal.</p>

<h2 id="exercises">Exercises</h2>

<Exercise level={1} title="Closed? Exact?">
	<p>For each 1-form on \(\R^2\), decide whether it is closed, and if so find a potential: (a) \(2xy\,dx + x^2\,dy\); (b) \(y\,dx\); (c) \(\cos y\,dx - x\sin y\,dy\).</p>
	{#snippet hint()}<p>Closed means \(\partial_x Q = \partial_y P\). The plane \(\R^2\) is star-shaped, so closed forms on it are exact: look for \(f\) with \(\partial_x f = P\) and \(\partial_y f = Q\).</p>{/snippet}
	{#snippet solution()}<p>(a) \(\partial_x(x^2) = 2x = \partial_y(2xy)\): closed, and \(2xy\,dx + x^2\,dy = d(x^2 y)\). (b) \(\partial_x(0) = 0 \ne 1 = \partial_y(y)\): not closed, since \(d(y\,dx) = -dx\wedge dy\). (c) \(\partial_x(-x\sin y) = -\sin y = \partial_y(\cos y)\): closed, and it equals \(d(x\cos y)\).</p>{/snippet}
</Exercise>

<Exercise level={1} title="Degree zero">
	<p>What is \(H^0_{\dR}\) of the real line with the origin removed? And what is its \(H^1_{\dR}\)?</p>
	{#snippet solution()}<p>\(\R\setminus 0\) has two components, the negative and the positive half-lines, so \(H^0_{\dR}\cong\R^2\) (a locally constant function may take one value on each). Every 1-form \(g\,dx\) has an antiderivative on each half-line separately, and together these give a function on \(\R\setminus0\) with \(dG = g\,dx\). So \(H^1_{\dR}(\R\setminus 0) = 0\): removing a point from a line disconnects it but does not create a loop.</p>{/snippet}
</Exercise>

<Exercise level={2} title="Counting turns">
	<p>Compute \(\oint d\theta\) (anticlockwise) around (a) the circle of radius \(1\) centred at \((3, 0)\); (b) the square with corners \((\pm1, \pm1)\); (c) the same square, walked twice. Use the winding-number theorem, then check (b) directly by adding the angles that the four sides cover as seen from the origin.</p>
	{#snippet solution()}<p>(a) The circle does not go around the origin, so the winding number is \(0\) and the integral is \(0\). (b) Winding number \(1\), so \(2\pi\). Directly: seen from the origin, each side covers a right angle (for instance, the side from \((1,-1)\) to \((1,1)\) is seen at angles from \(-\pi/4\) to \(\pi/4\)), and four right angles make \(2\pi\). (c) \(4\pi\).</p>{/snippet}
</Exercise>

<Exercise level={2} title="Same class on the circle">
	<p>Show that \((1 + \cos\theta)\,d\theta\) and \(d\theta\) are cohomologous on \(S^1\). Which multiple of \([d\theta]\) is the class of \((3 + \sin\theta)\,d\theta\)?</p>
	{#snippet solution()}<p>Their difference is \(\cos\theta\,d\theta = d(\sin\theta)\), and \(\sin\theta\) is a genuine function on the circle, because it repeats every \(2\pi\). So the difference is exact. For the second form, integrate: \(\int_0^{2\pi}(3 + \sin\theta)\,d\theta = 6\pi\), while \(\int d\theta = 2\pi\); so the class is \(3[d\theta]\). Indeed \((3 + \sin\theta)\,d\theta - 3\,d\theta = d(-\cos\theta)\).</p>{/snippet}
</Exercise>

<Exercise level={2} title="Two holes, two dimensions">
	<p>On the plane with the two points \(a = (-1, 0)\) and \(b = (1, 0)\) removed, let \(d\theta_a\) and \(d\theta_b\) be the angle forms centred at \(a\) and \(b\). Show that their classes are linearly independent in \(H^1_{\dR}\).</p>
	{#snippet hint()}<p>Suppose \(s\,d\theta_a + t\,d\theta_b\) is exact, and integrate around a small circle about \(a\), then about \(b\).</p>{/snippet}
	{#snippet solution()}<p>If \(s\,d\theta_a + t\,d\theta_b = df\), its integral around every loop is \(0\). Around a small circle about \(a\) (which does not go around \(b\)) the integral is \(2\pi s + 0\cdot t\), so \(s = 0\); around a small circle about \(b\) it is \(2\pi t\), so \(t = 0\). Hence the two classes are independent and \(\dim H^1_{\dR}\ge 2\). (In fact it equals \(2\).)</p>{/snippet}
</Exercise>

<Exercise level={2} title="The Beautiful Mind problem">
	<p>In the film <em>A Beautiful Mind</em> (2001), whose mathematical consultant was Dave Bayer, a problem appears on a blackboard; Lek-Heng Lim quotes it too <Cite k="lim2020" />. It takes a set \(X\) in space, calls \(V = \{\mathbf F\colon\R^3\setminus X\to\R^3 \text{ so } \nabla\times\mathbf F = 0\}\) and \(W = \{\mathbf F = \nabla g\}\), and asks for the dimension of \(V/W\). Here \(\nabla\times\mathbf F\) is the curl and \(\nabla g\) the gradient. Explain why \(V/W\) is \(H^1_{\dR}(\R^3\setminus X)\), and find its dimension when \(X\) is (a) a point, (b) a straight line, (c) two disjoint parallel lines.</p>
	{#snippet solution()}<p>Fields without curl are closed 1-forms and gradients are exact 1-forms, so \(V/W = H^1_{\dR}(\R^3\setminus X)\). (a) \(\R^3\setminus\text{point}\) retracts onto a sphere \(S^2\), which has no first cohomology: dimension \(0\). (b) \(\R^3\setminus\text{line}\) retracts onto a circle: dimension \(1\), generated by the angle form around the line. (c) Space minus two parallel lines retracts onto a plane minus two points. That has dimension \(2\), as in the exercise “Two holes, two dimensions”.</p>{/snippet}
</Exercise>

<Exercise level={2} title="Reading a class from its periods">
	<p>A closed 1-form \(\omega\) on the torus has periods \(\oint_a\omega = 2\) and \(\oint_b\omega = -1\). (a) What is its integral over a loop homologous to \(a + 2b\)? (b) Is \(\omega\) exact? (c) Which form \(p\,dx + q\,dy\) is cohomologous to it?</p>
	{#snippet solution()}<p>(a) \(1\cdot 2 + 2\cdot(-1) = 0\). (b) No, although one of its loop integrals is \(0\): an exact form needs <em>all</em> of them to vanish, and \(\oint_a\omega = 2\). (c) \(2\,dx - dy\): the difference \(\omega - (2\,dx - dy)\) is closed and has both periods \(0\), so it is exact.</p>{/snippet}
</Exercise>

<Exercise level={3} title="The Poincaré lemma by hand">
	<p>For \(\omega = 2xy\,dx + x^2\,dy\) on \(\R^2\), compute \(f(x, y) = \int_0^1 \omega_{(tx, ty)}(x, y)\,dt\) and check that \(df = \omega\).</p>
	{#snippet solution()}<p>At the point \((tx, ty)\) the coefficients are \(P = 2(tx)(ty) = 2t^2xy\) and \(Q = (tx)^2 = t^2x^2\). Evaluating on the vector \((x, y)\): \(2t^2xy\cdot x + t^2x^2\cdot y = 3t^2x^2y\). So \(f = \int_0^1 3t^2x^2y\,dt = x^2y\), and indeed \(d(x^2y) = 2xy\,dx + x^2\,dy\).</p>{/snippet}
</Exercise>

<Exercise level={3} title="The solid-angle form on the sphere">
	<p>Show that on the unit sphere the 2-form \(\sigma\) gives the area of small parallelograms tangent to the sphere, and conclude that \(\iint_{S^2}\sigma = 4\pi\). Why does this show that \(\sigma\) is not exact on \(\R^3\setminus 0\)?</p>
	{#snippet hint()}<p>At a point \(\mathbf p\) with \(\abs{\mathbf p} = 1\), the numerator of \(\sigma\) evaluated on tangent vectors \(\mathbf u, \mathbf v\) is the \(3\times3\) determinant with rows \(\mathbf p, \mathbf u, \mathbf v\).</p>{/snippet}
	{#snippet solution()}<p>The \(3\times3\) determinant with rows \(\mathbf p = (x, y, z)\), \(\mathbf u\) and \(\mathbf v\) is \(x(u_2v_3 - u_3v_2) + y(u_3v_1 - u_1v_3) + z(u_1v_2 - u_2v_1)\). That is also the numerator of \(\sigma\) evaluated on \(\mathbf u, \mathbf v\). The determinant is the signed volume of the box spanned by \(\mathbf p, \mathbf u, \mathbf v\); since \(\mathbf p\) is a unit vector perpendicular to the tangent vectors, that volume is the area of the parallelogram spanned by \(\mathbf u, \mathbf v\) (positive for the outward orientation). So \(\sigma\) restricts to the area form, and its integral is the area \(4\pi\) of the unit sphere. If \(\sigma = d\eta\), Stokes’ theorem on the sphere, whose boundary is empty, would give \(0\) instead.</p>{/snippet}
</Exercise>

<h2 id="summary">Summary</h2>

<Recap>
	<ul>
		<li>A form is closed if \(d\omega = 0\) and exact if \(\omega = d\eta\). Exact forms are closed because \(d\circ d = 0\). A 1-form is exact if and only if all its loop integrals are zero.</li>
		<li>De Rham cohomology \(H^k_{\dR}(M)\) is the closed \(k\)-forms modulo the exact ones. \(H^0_{\dR}\) counts components; \(H^1_{\dR}(\R) = 0\); \(H^1_{\dR}(S^1)\cong\R\) via \(\oint\).</li>
		<li>The angle form \(d\theta = (-y\,dx + x\,dy)/(x^2+y^2)\) is closed but not exact on \(\R^2\setminus 0\): \(\oint_\gamma d\theta = 2\pi\cdot w(\gamma, 0)\). The angle is a multivalued function, a spiral staircase. \(H^1_{\dR}(\R^2\setminus 0)\cong\R\).</li>
		<li>Poincaré lemma: on star-shaped regions every closed form (of positive degree) is exact, by integrating along rays. Closed is local, exact is global, and cohomology measures the gap.</li>
		<li>Smooth maps pull classes back, and homotopic maps do it in the same way, so de Rham cohomology is a homotopy invariant. Mayer–Vietoris computes it by cutting.</li>
		<li>De Rham’s theorem: integration turns forms into cochains, commutes with the coboundary (by Stokes) and gives \(H^k_{\dR}(M)\cong H^k(M;\R)\). Smooth and combinatorial cohomology agree, and a class is determined by its periods: on the torus, by two numbers.</li>
		<li>Physics: Ampère’s law, the Aharonov–Bohm effect and Gauss’s law are all about fields that are closed but not exact, because of a hole in space.</li>
	</ul>
</Recap>

<h2 id="further-reading">Further reading</h2>

<FurtherReading
	items={[
		{
			title: 'Differential Forms in Algebraic Topology',
			author: 'Raoul Bott and Loring Tu',
			url: 'https://link.springer.com/book/10.1007/978-1-4757-3951-0',
			note: 'The classic: de Rham cohomology, Mayer–Vietoris, the Poincaré lemma, and how far forms can take you in topology. Graduate level, but its first chapter reads well after this one.',
			kind: 'book'
		},
		{
			title: 'An Introduction to Manifolds',
			author: 'Loring W. Tu',
			url: 'https://link.springer.com/book/10.1007/978-1-4419-7400-6',
			note: 'The gentlest rigorous route: its closing chapter builds de Rham cohomology, the Mayer–Vietoris sequence and homotopy invariance from scratch, with many worked computations. Written as a prequel to Bott and Tu.',
			kind: 'book'
		},
		{
			title: 'The Essence of de Rham Cohomology',
			author: 'Alice Petrov',
			url: 'https://arxiv.org/abs/2411.06296',
			note: 'A student-level exposition covering Mayer–Vietoris, homotopy invariance, Poincaré duality and de Rham’s theorem.',
			kind: 'notes',
			free: true
		},
		{
			title: 'Discrete Differential Geometry: An Applied Introduction',
			author: 'Keenan Crane',
			url: 'https://www.cs.cmu.edu/~kmcrane/Projects/DDG/paper.pdf',
			note: 'Shows forms becoming cochains on meshes, which is de Rham’s map made concrete, with the Hodge decomposition as a payoff.',
			kind: 'notes',
			free: true
		},
		{
			title: 'A Visual Introduction to Differential Forms and Calculus on Manifolds',
			author: 'Jon Pierre Fortney',
			url: 'https://link.springer.com/book/10.1007/978-3-319-96992-3',
			note: 'Its chapters on the Poincaré lemma and on electromagnetism treat closed and exact forms with many pictures.',
			kind: 'book'
		},
		{
			title: 'A Geometric Approach to Differential Forms',
			author: 'David Bachman',
			url: 'https://arxiv.org/abs/math/0306194',
			note: 'Gentle and geometric; includes a short section on de Rham cohomology as an application.',
			kind: 'book',
			free: true
		},
		{
			title: 'Algebraic Topology',
			author: 'Allen Hatcher',
			url: 'https://pi.math.cornell.edu/~hatcher/AT/AT.pdf',
			note: 'For the combinatorial side of de Rham’s theorem: simplicial and singular cohomology with any coefficients.',
			kind: 'book',
			free: true
		},
		{
			title: 'A path-dependent vector field with zero curl',
			author: 'Duane Nykamp (Math Insight)',
			url: 'https://mathinsight.org/path_dependent_zero_curl',
			note: 'A short interactive page on the vortex field, for readers who prefer the vector-calculus language.',
			kind: 'interactive',
			free: true
		},
		{
			title: 'Significance of Electromagnetic Potentials in the Quantum Theory',
			author: 'Yakir Aharonov and David Bohm',
			url: 'https://doi.org/10.1103/PhysRev.115.485',
			note: 'The 1959 paper predicting the Aharonov–Bohm effect (Physical Review 115, 485–491).',
			kind: 'paper'
		},
		{
			title: 'The Feynman Lectures on Physics, Vol. II, ch. 15: The Vector Potential',
			author: 'Richard Feynman, Robert Leighton and Matthew Sands',
			url: 'https://www.feynmanlectures.caltech.edu/II_15.html',
			note: 'Feynman’s own account of why the vector potential is real, including the solenoid experiment.',
			kind: 'book',
			free: true
		}
	]}
/>
