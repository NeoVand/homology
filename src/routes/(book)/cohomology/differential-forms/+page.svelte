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
	import Notation from '$lib/components/prose/Notation.svelte';
	import Recap from '$lib/components/prose/Recap.svelte';
	import Exercise from '$lib/components/prose/Exercise.svelte';
	import Figure from '$lib/components/prose/Figure.svelte';
	import Term from '$lib/components/prose/Term.svelte';
	import Conjecture from '$lib/components/prose/Conjecture.svelte';
	import Ref from '$lib/components/prose/Ref.svelte';
	import FurtherReading from '$lib/components/prose/FurtherReading.svelte';
	import Cite from '$lib/components/prose/Cite.svelte';

	import SlopeLens from '$lib/figures/cohomology/differential-forms/SlopeLens.svelte';
	import FtcFigure from '$lib/figures/cohomology/differential-forms/FtcFigure.svelte';
	import FieldExplorer from '$lib/figures/cohomology/differential-forms/FieldExplorer.svelte';
	import TilesFigure from '$lib/figures/cohomology/differential-forms/TilesFigure.svelte';
	import GreenFigure from '$lib/figures/cohomology/differential-forms/GreenFigure.svelte';
	import Planimeter from '$lib/figures/cohomology/differential-forms/Planimeter.svelte';
	import Flux3D from '$lib/figures/cohomology/differential-forms/Flux3D.svelte';
	import SheetsPath from '$lib/figures/cohomology/differential-forms/SheetsPath.svelte';
	import WedgeFigure from '$lib/figures/cohomology/differential-forms/WedgeFigure.svelte';
	import Shadows3D from '$lib/figures/cohomology/differential-forms/Shadows3D.svelte';
	import SheetEnds from '$lib/figures/cohomology/differential-forms/SheetEnds.svelte';
	import DLadder from '$lib/figures/cohomology/differential-forms/DLadder.svelte';
	import PullbackFigure from '$lib/figures/cohomology/differential-forms/PullbackFigure.svelte';
</script>

<Epigraph author="Michael Spivak" source="Calculus on Manifolds (1965), p. 104">Stokes’ theorem shares three important attributes with many fully evolved major theorems: 1. It is trivial. 2. It is trivial because the terms appearing in it have been properly defined. 3. It has significant consequences.</Epigraph>

<p class="lead">In 1854 the Swiss mathematician Jakob Amsler introduced the <em>polar planimeter</em>: two hinged arms, a pointer and a small measuring wheel <Cite k="foote-levi-tabachnikov2013" />. Lay a map on the table, set the pivot of the instrument down beside a wheat field, trace the outline of the field once round with the pointer, and the wheel reports the area of the field. The instrument never visits the inside. How can it know what is in there?</p>

<p>You already own a small version of the answer. In the last two chapters you wrote numbers on the edges of a patch of triangles. Add them up once round the rim, and you get a total over all the triangles inside: the rim knows about the inside. That calculus on graphs has an older, smooth sibling: the calculus of slopes, flows, areas and volumes that engineers and physicists have used for three centuries. This chapter rebuilds it from nothing, in a language called <em>differential forms</em>. In that language the calculus can feel the shape of the space it lives on, holes and all.</p>

<p>The secret of the planimeter is a theorem about insides and boundaries. It has four famous versions: the fundamental theorem of calculus, Green’s theorem, Stokes’ theorem and the divergence theorem. And there is one short line that says all four at once. We shall climb to that line slowly. You do not need to remember any calculus, or to have met it at all: we begin with the steepness of a road, and the pictures come before the formulas.</p>

<p>It is a long climb with a good resting place in the middle. If slopes and integrals are new to you, take the first three sections in one sitting and the forms in another. If curl and Green’s theorem are old friends, you may start at <a href="#one-forms">covectors and 1-forms</a>.</p>

<Ahead>
	<p>Differential forms are the smooth version of the <Term t="cochain">cochains</Term> of <Ref to="cohomology/cochains" />: a 1-form gives a number to every curve, just as a 1-cochain gives a number to every edge. The exterior derivative \(d\) takes the part of the coboundary \(\delta\), and Stokes’ theorem the part of the rule \((\delta\varphi)(c) = \varphi(\partial c)\). In <Ref to="cohomology/de-rham" /> we will use forms to detect holes with calculus: a form whose derivative is zero everywhere, yet which is not the derivative of anything, gives a hole away. De Rham’s theorem will then say that this smooth story and the combinatorial one compute the same cohomology.</p>
</Ahead>

<h2 id="calculus-refresher">Calculus from the beginning, in pictures</h2>

<p>We need three ideas from ordinary calculus: the <em>derivative</em> (a rate), the <em>integral</em> (a total), and the theorem that links them. If you know them already, skim this section for the pictures, because the pictures are what we will generalise. If you do not, take your time: every step is spelled out, and the numbers are small enough to check by hand.</p>

<h3 id="slopes-and-rates">Slopes and rates</h3>

<p>Imagine walking along a hilly road. Let \(F(x)\) be your height above sea level when you have come a horizontal distance \(x\) from the start. How steep is the road? If it rises 3 metres while you move forward 10 metres, its steepness there is \(\tfrac{3}{10} = 0.3\): on average, every metre forward lifts you 30 centimetres. In general, between the positions \(x\) and \(x + h\) the road rises by \(F(x+h) - F(x)\) over a horizontal distance \(h\), so its average steepness there is</p>
\[ \frac{\text{rise}}{\text{run}} = \frac{F(x+h) - F(x)}{h}. \]
<p>That is an average over a stretch of road. To learn how steep the road is at one <em>spot</em>, make the stretch shorter and shorter. For the smooth roads we will consider, the ratio settles down to a single number as \(h\) shrinks towards \(0\). That number is the <dfn>derivative</dfn> \(F'(x)\), read “\(F\) prime of \(x\)” and also written \(\tfrac{dF}{dx}\). It is the slope of the graph at \(x\): positive where the road climbs, negative where it falls, zero at a summit or at the bottom of a valley.</p>

<p>The same idea measures motion. If \(F(t)\) is your position along a straight road at time \(t\), then “rise over run” is distance over time, and \(F'(t)\) is your <em>velocity</em>: the number on the speedometer, taken with a minus sign whenever you are driving back towards the start.</p>

<p>A word about <em>smooth</em>, which you will meet on every page from here on. A function is smooth if its graph has no jumps, corners or kinks, so that it has a slope at every spot, and if the slope is itself such a function, and the slope of the slope, and so on without end.</p>

<p>Let us watch a ratio settle down. Take the parabola \(F(x) = x^2\) at \(x = 3\), where its height is \(9\). A run of \(1\) brings you to height \(4^2 = 16\), a rise of \(7\), so the average slope is \(7\). A run of \(0.1\) brings you to \(3.1^2 = 9.61\), and the slope is \(0.61/0.1 = 6.1\). A run of \(0.01\) gives \(6.01\). The slopes are heading for \(6\). A line of algebra does this for every \(x\) at once. <Ref to="prelude/toolkit" hash="squares-of-sums">Multiply out</Ref> \((x+h)^2 = x^2 + 2xh + h^2\), take away \(x^2\), and <Ref to="prelude/toolkit" hash="cancelling">cancel</Ref> one \(h\): \(\tfrac{(x+h)^2 - x^2}{h} = \tfrac{2xh + h^2}{h} = 2x + h\). As \(h\) shrinks, only \(2x\) is left. So \(F'(x) = 2x\). At \(x = 3\) that is \(6\), as the numbers promised, and at \(x = 0\) it is \(0\): the bottom of the bowl is flat. (We never put \(h = 0\) into the fraction, since \(0/0\) means nothing. We only watch where it is heading.)</p>

<Figure title="The slope at one spot" hint="Shrink the step · drag the point along the curve · try the corner" num="4.3.1">
	<SlopeLens />
	{#snippet caption()}A step \(h\) to the right (gold) and the rise it brings (violet). The numbers below are rise over run. The smaller the step, the stronger the glass, so under the glass the step always looks equally long. What changes is the curve: it straightens, until nobody could tell it from a straight line, and the slope of that line is the derivative. At a corner this never happens.{/snippet}
</Figure>

<p>Six small rules cover nearly all the differentiating in this chapter and the next ones.</p>
<ul>
	<li>A level road, where \(F\) is constant, has slope \(0\).</li>
	<li>\(x^2\) has slope \(2x\), \(x^3\) has slope \(3x^2\), and in general \(x^n\) has slope \(n x^{n-1}\): the power comes down in front and drops by one. (In particular \(x\) itself has slope \(1\).) For the cube, \((x+h)^3 = x^3 + 3x^2h + 3xh^2 + h^3\). Take away \(x^3\) and divide by \(h\), and \(3x^2 + 3xh + h^2\) is left, which heads for \(3x^2\). Higher powers go the same way.</li>
	<li>Constant factors ride along. The graph of \(5x^2\) is everywhere five times as high as that of \(x^2\), so it climbs five times as fast, with slope \(10x\).</li>
	<li>A sum has the sum of the slopes: \(x^2 + x^3\) has slope \(2x + 3x^2\).</li>
	<li>A product grows like a rectangle. Let its sides be \(f\) and \(g\), and let both grow a little. The area gains a strip \(g\,\Delta f\) along one side, a strip \(f\,\Delta g\) along the other, and in the corner a crumb \(\Delta f\,\Delta g\), a small number times a small number, which no longer counts. (The picture is the one for <Ref to="prelude/toolkit" hash="brackets">two brackets</Ref>.) So \(fg\) has slope \(f'g + fg'\). Test it on \(x^2\cdot x\): the rule gives \(2x\cdot x + x^2\cdot 1 = 3x^2\), as it should.</li>
	<li>Along a chain, rates multiply. If \(u\) changes \(2\) times as fast as \(x\), and \(F\) changes \(5\) times as fast as \(u\), then \(F\) changes \(10\) times as fast as \(x\). For example, \((x^2+1)^2\) is \(u^2\) with \(u = x^2 + 1\). The slope of \(u^2\) is \(2u\), the slope of \(u\) is \(2x\), and so \((x^2+1)^2\) has slope \(2(x^2+1)\cdot 2x\).</li>
</ul>

<p>Now turn the definition around, for this is how the rest of the chapter will use it. If the road climbs about \(F'(x)\) units for every unit forward, then a <em>small</em> step \(\Delta x\) (read “delta \(x\)”, a small change in \(x\)) changes your height by about</p>
\[ \Delta F \;\approx\; F'(x)\,\Delta x . \]
<p>On the parabola at \(x = 3\), a step of \(0.1\) should lift you by about \(6 \times 0.1 = 0.6\); the true climb is \(0.61\). A step of \(0.01\) should give \(0.06\), and the truth is \(0.0601\). The smaller the step, the better the prediction.</p>

<p>So a derivative is a little fortune-teller: hand it a small step, and it tells you how much you will climb. Its answers are <em>linear</em> in the step: twice the step, twice the climb; a step backwards, a negative climb. Keep this reading in mind, a step going in and a number coming out. It is the seed from which differential forms grow.</p>

<h3 id="totals">Totals</h3>

<p>The second idea runs the other way, from a rate to a total. If you know your speed at every moment, how far did you travel? At a steady 60 kilometres an hour for 2 hours, the answer is 120 kilometres: speed times time. In the graph of the speed, that is the area of a rectangle 2 wide and 60 high. If you drive at 60 for the first hour and at 80 for the second, you add two rectangles, \(60 + 80 = 140\).</p>

<p>And if the speed changes all the time? Chop the time into many short pieces of length \(\Delta t\). On each piece the speed hardly changes, so the distance is about the speed times \(\Delta t\), a thin rectangle; then add up the pieces. The shorter the pieces, the smaller the error, and the sums approach a single number, the distance you really travelled.</p>

<p>The recipe works for any continuous function \(f\) on an interval \([a, b]\). Cut the interval into \(n\) equal pieces of width \(\Delta x = (b - a)/n\), pick a point \(x_i\) in the \(i\)-th piece, and add up the products \(f(x_i)\,\Delta x\). The number that these sums approach as \(n\) grows is called their <em>limit</em>, written \(\lim_{n\to\infty}\), and this limit is the <dfn>integral</dfn> of \(f\) from \(a\) to \(b\):</p>
\[ \int_a^b f(x)\,dx \;=\; \lim_{n\to\infty} \sum_{i=1}^{n} f(x_i)\,\Delta x . \]
<p>The long S, \(\int\), is an old-fashioned letter S for “sum”; \(a\) and \(b\) are where the adding starts and stops; \(dx\) remembers the little widths \(\Delta x\). In a picture each term \(f(x_i)\,\Delta x\) is the area of a thin rectangle, so the integral is the area under the graph of \(f\), with the convention that area below the axis counts as negative. For instance, \(\int_0^3 2x\,dx\) is the area of a triangle with base \(3\) and height \(6\), which is \(9\). Remember that \(9\) for a moment.</p>

<h3 id="fundamental-theorem">The fundamental theorem</h3>

<p>Now put the two ideas together. Take \(f = F'\), the slope of our road, and walk from \(a\) to \(b\). Cut the way into short pieces at the points \(a = x_0 \lt x_1 \lt \cdots \lt x_n = b\) (now \(x_i\) names the cuts). On each piece use the slope \(F'(x_i)\) at its left end to predict the rise, \(F'(x_i)\,\Delta x\). Each predicted rise is close to the actual rise \(F(x_{i+1}) - F(x_i)\) on its piece, and the actual rises add up in a wonderfully lazy way. With three pieces:</p>
\[ \big[F(x_1) - F(x_0)\big] + \big[F(x_2) - F(x_1)\big] + \big[F(x_3) - F(x_2)\big] = F(x_3) - F(x_0). \]
<p>The sum <em>telescopes</em>, just as the climbs did on the trail map of <Ref to="cohomology/cochains" />: every height in between comes once with a plus sign and once with a minus sign, and only the two ends survive. Meanwhile the predictions improve as the pieces shrink. Each error becomes small even compared with the width of its piece. Once every one of them is less than a thousandth of that width, all of them together are less than a thousandth of \(b - a\), however many pieces there are, and with thinner pieces it is a millionth. So the errors shrink to nothing, and the sum of the predicted rises becomes the integral of \(F'\). This is the theorem on which calculus rests.</p>

<Theorem id="thm-ftc" title="Fundamental theorem of calculus">
	<p>If \(F\) has a continuous derivative \(F'\) on \([a, b]\), then \(\displaystyle\int_a^b F'(x)\,dx = F(b) - F(a)\).</p>
</Theorem>

<p>Test it on the triangle. We know that \(2x\) is the slope of \(x^2\), so the theorem promises \(\int_0^3 2x\,dx = 3^2 - 0^2 = 9\). No rectangles, no limit: two heights and one subtraction.</p>

<p id="running-total">The theorem can be read the other way round as well. Take any continuous function \(g\) on an interval that starts at \(a\), and keep a <dfn>running total</dfn>: let \(G(x) = \int_a^x g(t)\,dt\) be what has been collected on the way from \(a\) to \(x\). (Under the integral the variable is called \(t\), because \(x\) is taken.) Go a small step \(\Delta x\) farther, and the total gains one thin strip of height about \(g(x)\). So \(\Delta G \approx g(x)\,\Delta x\), and that says that the slope of \(G\) is \(g\). Therefore <strong>every continuous function on an interval is the slope of something</strong>, namely of its own running total. Figure 4.3.2 shows both readings at once: the gold line above is the running total of the rectangles below.</p>

<Figure title="Adding up little rises" hint="Drag a and b · change the number of pieces · point at a piece" num="4.3.2">
	<FtcFigure />
	{#snippet caption()}Top: a road \(F\) and a gold broken line that starts at height \(F(a)\) and climbs, on each piece, by the rise that the slope predicts. Bottom: the slope \(F'\), with rectangles whose signed areas are those same predicted rises (rose ones, below the axis, count as negative). As the pieces get thinner, the gold line hugs the road, and the total of the rectangles approaches the actual change \(F(b) - F(a)\), the teal bar at \(b\).{/snippet}
</Figure>

<p>Read the theorem as a sentence about <em>insides and boundaries</em>. The left side adds up a derivative over the inside of the interval \([a, b]\). The right side looks only at the boundary of the interval, its two endpoints, counting the end \(b\) with a plus sign and the start \(a\) with a minus sign. You have seen this signed boundary before: in <Ref to="homology/chains" /> the boundary of an edge \([a, b]\) was \(\partial[a,b] = b - a\). Hold on to this sentence. The rest of the chapter is about making it true in every dimension:</p>

<KeyIdea>
	<p>The total of a derivative over a region equals the total of the original quantity over the region’s boundary.</p>
</KeyIdea>

<Question>
	<p>You drive from home to the shops and back, and add up your velocity over the whole trip, \(\int F'(t)\,dt\), with the speedometer readings on the way back counting as negative. What total does the theorem predict, without looking at a single reading? And which parts of the journey leave no trace in that total?</p>
</Question>

<p>The total is \(0\), since you end where you began. Every stretch of the road was driven once each way, and the two cancel, even if you crawled there and raced home.</p>

<h2 id="vector-fields">Arrows everywhere: vector fields and work</h2>

<h3 id="slopes-in-two-directions">Slopes in two directions</h3>

<p>From a road we step out into a landscape. Now the height is a function of two variables: \(f(x, y)\) at the point with east–west coordinate \(x\) and north–south coordinate \(y\). Standing at a point, the slope you feel depends on which way you face, and two directions are especially easy. Walk due east: \(y\) stays fixed while \(x\) changes, and the slope is the <dfn>partial derivative</dfn> \(\tfrac{\partial f}{\partial x}\), read “partial \(f\) partial \(x\)”. You compute it like an ordinary derivative, pretending that \(y\) is a constant. Walking due north gives \(\tfrac{\partial f}{\partial y}\) in the same way, with \(x\) held fixed.</p>

<p>For example, let \(f(x,y) = x^2 y\). Then \(\tfrac{\partial f}{\partial x} = 2xy\), because the \(y\) rides along like the \(5\) in \(5x^2\). And \(\tfrac{\partial f}{\partial y} = x^2\), because now \(x^2\) is the constant factor and \(y\) has slope \(1\). We will often shorten the two to \(f_x\) and \(f_y\).</p>

<p>What about a small step \((\Delta x, \Delta y)\) in some other direction? Take it in two parts, first east and then north. The change in height is about the eastward part of the step times the eastward slope, plus the northward part times the northward slope:</p>
\[ \Delta f \;\approx\; \frac{\partial f}{\partial x}\,\Delta x + \frac{\partial f}{\partial y}\,\Delta y. \]
<p>At the point \((3, 1)\) of our example the height is \(9\) and the two slopes are \(6\) and \(9\). A step of \((0.1, 0.1)\) should climb about \(0.6 + 0.9 = 1.5\); the true climb is \(1.571\). Once again a step goes in and a prediction comes out, and once again the prediction is linear in the step.</p>

<p>The two slopes are often packed into an arrow, the <dfn>gradient</dfn> \(\nabla f = \big(\tfrac{\partial f}{\partial x}, \tfrac{\partial f}{\partial y}\big)\) (the symbol \(\nabla\) is read “nabla”, or simply “grad”). Wherever this arrow is not zero it points straight uphill, and its length is the slope in that steepest direction. It stands at right angles to the contour lines of the map, along which the height does not change.</p>

<h3 id="arrows-everywhere">Arrows everywhere</h3>

<p>A <dfn>vector field</dfn> is a choice of arrow at every point: the wind on a weather map, the current in a river, the pull of gravity at each point of space. In the plane we write it as \(\mathbf F(x, y) = \big(P(x,y),\, Q(x,y)\big)\): at the point \((x, y)\) the arrow goes \(P\) units east and \(Q\) units north. The bold letter \(\mathbf F\) is a reminder that the value is an arrow, not a number.</p>

<p>The gradient of a landscape is one example. Others are the rotation \(\mathbf F = (-y, x)\), which spins the plane anticlockwise, and the source \(\mathbf F = (x, y)\), which streams out of the origin. (Try a point or two: at \((1, 0)\) the rotation gives the arrow \((0, 1)\), straight up.) Figure 4.3.3 shows such fields as they are best seen, alive. The particles ride along the arrows, and the streaky texture behind them traces the flow lines everywhere at once.</p>

<Figure title="A gallery of vector fields" hint="Pick a field · switch the colouring · drag the paddle wheel" num="4.3.3">
	<FieldExplorer />
	{#snippet caption()}Six planar vector fields. The gold paddle wheel turns at the rate the fluid rotates around it. Of the colourings, <em>curl</em> and <em>divergence</em> are explained in the next section; <em>potential</em> draws the contour lines of the landscape whose gradient the field is, when there is one. Try the <em>shear</em> field: its flow lines are perfectly straight, yet the paddle wheel turns. Then look at the <em>vortex</em> with the potential switched on: the contour lines are rays, all meeting at one point. No landscape looks like that, and we shall come back to it.{/snippet}
</Figure>

<h3 id="work-along-a-path">Work along a path</h3>

<p>Let the arrows of \(\mathbf F\) be a force, a wind for instance, and carry an object along a path \(\gamma\) (the Greek letter gamma). On a short straight step the <em>work</em> done by the force is the part of the force that points along the step, times the length of the step. On a step \(\Delta x\) due east only the eastward part \(P\) counts, and the work is \(P\,\Delta x\). On a step \(\Delta y\) due north it is \(Q\,\Delta y\). Any small step \(\Delta\mathbf r = (\Delta x, \Delta y)\) amounts to one of these followed by the other, so its work is the sum of the two, the <dfn>dot product</dfn></p>
\[ \mathbf F\cdot\Delta\mathbf r = P\,\Delta x + Q\,\Delta y . \]
<p>Pushing with the motion counts positively, against it negatively, sideways not at all. Try it on a slanting step. The force \((3, 4)\) has length \(5\). The step \((3, 4)\) runs along it, and the work is \(3\cdot3 + 4\cdot4 = 25 = 5\cdot5\), force times distance. The step \((-4, 3)\) is at right angles to it, and the work is \(-12 + 12 = 0\). (<Ref to="prelude/distance" hash="dot-product">Why it always works out</Ref> is in the toolkit.) Now chop the whole path into many small steps, add up the work of each, and let the steps shrink. The result is the <dfn>line integral</dfn></p>
\[ \int_\gamma \mathbf F\cdot d\mathbf r \;=\; \int_\gamma P\,dx + Q\,dy . \]
<p>A path has a direction of travel. Walk it backwards, and every step is reversed and the answer changes its sign. When \(\gamma\) is a closed loop we write \(\oint_\gamma\), with a little circle on the integral sign.</p>

<p>Suppose the force is a gradient, \(\mathbf F = \nabla f\). Then the work of each small step is about the change \(\Delta f\) of \(f\) on that step, the changes telescope as they did on the road, and</p>
\[ \int_\gamma \nabla f\cdot d\mathbf r \;=\; f(\text{end}) - f(\text{start}). \]
<p>This is the fundamental theorem again, now along a curved path in the plane. It has two striking consequences. The work does not depend on the route, only on where you start and finish. And around a closed loop, where the end is the start, the work is zero. Fields with these properties are called <dfn>conservative</dfn>. They are the smooth cousins of the gradients of <Ref to="cohomology/cochains" />, the edge labellings whose loop sums all vanish.</p>

<p>We can also keep a promise now. We said that \(\nabla f\) points straight uphill, at right angles to the contour lines. The climb of a small step is \(\nabla f\cdot\Delta\mathbf r\), the length of \(\nabla f\) times the part of the step that lies along it. Among all steps of one length this is greatest for the step along \(\nabla f\), and it is \(0\) for a step at right angles to it: there the height stays the same, so that is the way the contour line runs.</p>

<p>Gravity near the ground is conservative, with \(f = -w\,y\): the weight \(w\) of the thing you carry times its height \(y\), with a minus sign because gravity pulls down. Haul a suitcase up three flights of stairs by any route you like, and gravity does the same (negative) work.</p>

<p>To show that a field is <em>not</em> a gradient, one loop is enough. The handiest loop is the unit circle, so a word about its two functions first. In <Ref to="prelude/circle" hash="cos-and-sin" /> cosine and sine were your two coordinates on a walk round this circle, and \(t\) was the fraction of the lap behind you. In this chapter \(t\) is the <em>distance</em> you have walked. A full lap of the unit circle has length \(2\pi\), so \(t\) runs from \(0\) to \(2\pi\), and after a distance \(t\) you stand at \((\cos t, \sin t)\). You are always at distance \(1\) from the centre, so Pythagoras says \(\cos^2 t + \sin^2 t = 1\), where \(\cos^2 t\) is short for \((\cos t)^2\).</p>

<p>And which way are you heading? At right angles to the radius, a quarter turn anticlockwise from it. A quarter turn sends east to north and north to west, so it takes any arrow \((a, b)\) to \((-b, a)\), and the radius \((\cos t, \sin t)\) to \((-\sin t, \cos t)\). You cover one unit of distance for each unit of \(t\), so this arrow of length \(1\) is your velocity.</p>

<Example title="A field that is not a gradient">
	<p>Take the rotation \(\mathbf F = (-y, x)\) and walk once anticlockwise around the unit circle, \(\gamma(t) = (\cos t, \sin t)\) for \(0 \le t \le 2\pi\). While \(t\) grows by a little \(\Delta t\), your step is \(\Delta\mathbf r \approx (-\sin t, \cos t)\,\Delta t\). And the force where you stand, found by putting \(x = \cos t\) and \(y = \sin t\) into \((-y, x)\), is \((-\sin t, \cos t)\) as well: wherever you are on the circle, the force points the way you are going. The dot product is \((\sin^2 t + \cos^2 t)\,\Delta t = \Delta t\), and adding up a whole lap of these gives \(\oint_\gamma \mathbf F\cdot d\mathbf r = 2\pi\), not zero.</p>
	<p>So no landscape \(f\) has \(\nabla f = (-y, x)\). If there were one, you could walk round the circle once and come home \(2\pi\) higher than you left. Remember the impossible staircase of <Ref to="cohomology/cochains" />? This is the same thing in smooth clothing.</p>
</Example>

<h2 id="swirl-and-spread">Swirl and spread: three famous theorems</h2>

<p>The loop integral around a closed curve deserves a name: it is the <dfn>circulation</dfn> of \(\mathbf F\) around the curve, the total push you feel going round. Since a gradient has zero circulation around every loop, circulation is a test for “being a gradient”. But a loop is a global thing. Is there a <em>local</em> quantity, measured at single points, that adds up to the circulation?</p>

<h3 id="circulation-and-curl">Circulation and curl</h3>

<p>Shrink the loop to a tiny square of side \(h\) with its lower-left corner at \((x, y)\), and walk it anticlockwise. Along the bottom edge you go east, and the work is about \(P(x, y)\,h\). Along the top edge you go west, and it is about \(-P(x, y + h)\,h\). If \(P\) were the same at the two heights they would cancel. What is left is the difference, \(-\big(P(x, y+h) - P(x, y)\big)\,h\), and since a step north of length \(h\) changes \(P\) by about \(\tfrac{\partial P}{\partial y}\,h\), this is about \(-\tfrac{\partial P}{\partial y}\,h^2\). In the same way the right and left edges leave \(\tfrac{\partial Q}{\partial x}\,h^2\). So the circulation around the tiny square is approximately</p>
\[ \Big(\frac{\partial Q}{\partial x} - \frac{\partial P}{\partial y}\Big)\,h^2 \;=\; \operatorname{curl}\mathbf F \times \text{area}. \]

<Definition id="def-curl" title="Curl (in the plane)">
	<p>The <dfn>curl</dfn> of \(\mathbf F = (P, Q)\) is \(\operatorname{curl}\mathbf F = \dfrac{\partial Q}{\partial x} - \dfrac{\partial P}{\partial y}\): the circulation per unit area around a tiny anticlockwise loop.</p>
</Definition>

<p>This is where <Ref to="cohomology/cochains" /> borrowed the word: there the tiny loop was the rim of a triangle.</p>

<p>You can watch the curl. Drop a tiny paddle wheel into the flow. It turns anticlockwise where the curl is positive and clockwise where it is negative, and its rate of turning is half the curl. For the rotation \((-y, x)\) the curl is \(1 - (-1) = 2\) everywhere. (And there every point goes round once in the time \(2\pi\), covering an angle of \(1\) in each unit of time: half of \(2\).) For the shear \((y, 0)\) it is \(0 - 1 = -1\): the flow lines are straight, but the water above the wheel moves faster to the right than the water below it, so the wheel turns clockwise. Switch on the curl colouring in Figure 4.3.3 and watch.</p>

<p>The <em>vortex</em> of Figure 4.3.3, \(\mathbf F = \big(\tfrac{-y}{x^2+y^2}, \tfrac{x}{x^2+y^2}\big)\), springs the opposite surprise. It is roughly how water swirls round a plughole, and its flow lines are circles, yet its curl is \(0\) everywhere it is defined, which means everywhere except the origin. The water near the centre moves faster than the water farther out, by just enough to cancel the turning, so a paddle wheel carried round the plughole keeps facing the same way. Curl measures the spin of a tiny wheel, not the bending of the flow lines. (The last exercise of this chapter checks the \(0\) by calculation, and <Ref to="cohomology/de-rham" /> shows a reason that needs none.)</p>

<p>What is the curl of a gradient? Try \(f = x^2 y\), whose gradient is \((2xy, x^2)\). The slope of \(Q = x^2\) in the direction of \(x\) is \(2x\), the slope of \(P = 2xy\) in the direction of \(y\) is \(2x\) too, and the curl is \(2x - 2x = 0\). That is no accident. Write \(f_{xy}\) for what you get by differentiating first by \(x\) and then the result by \(y\), and \(f_{yx}\) for the other order. A gradient has \(P = f_x\) and \(Q = f_y\), so \(\operatorname{curl}\nabla f = f_{yx} - f_{xy}\), the difference of the two “mixed” second derivatives. For every function with continuous second derivatives the two orders agree, a classical fact usually credited to Schwarz or Clairaut. You already hold the reason in your hands. Walk round a tiny square in a landscape. A round trip gains no height, so the circulation of a gradient is \(0\) round every such square. But the circulation is also about the curl times \(h^2\). If the curl were \(3\) at some spot, say, then a trip round a small enough square there would gain about \(3h^2\), and that is not nothing. So the curl is \(0\), which says \(f_{xy} = f_{yx}\). A gradient has zero curl everywhere: zero curl is the <em>local</em> shadow of having zero circulation.</p>

<h3 id="flux-and-divergence">Flux and divergence</h3>

<p>Circulation measures flow <em>along</em> a curve. The other natural question is how much flows <em>across</em> it. At each small piece of a closed curve, take the part of \(\mathbf F\) that points straight out, times the length of the piece, and add up all the way round. The total is the <dfn>flux</dfn> of \(\mathbf F\) out of the curve, written \(\oint \mathbf F\cdot\mathbf n\,ds\), where \(\mathbf n\) is the outward-pointing arrow of length \(1\) perpendicular to the curve and \(ds\) stands for the length of a small piece.</p>

<p>Back to the tiny square. Fluid leaves through its east edge at a rate of about \(P(x + h, y)\,h\) and enters through its west edge at about \(P(x, y)\,h\), a net outflow of about \(\tfrac{\partial P}{\partial x}\,h^2\). The north and south edges compare \(Q\) in the same way. So the outward flux of a tiny square is about</p>
\[ \Big(\frac{\partial P}{\partial x} + \frac{\partial Q}{\partial y}\Big)\,h^2 \;=\; \operatorname{div}\mathbf F \times\text{area}. \]
<p>The <dfn>divergence</dfn> \(\operatorname{div}\mathbf F = \tfrac{\partial P}{\partial x} + \tfrac{\partial Q}{\partial y}\) is the outflow per unit area: positive at a source, where fluid appears, and negative at a sink, where it disappears. The source \((x, y)\) has divergence \(1 + 1 = 2\) everywhere; the rotation has divergence \(0\).</p>

<h3 id="greens-theorem">Green’s theorem</h3>

<p>One idea now turns local into global, and you have seen it at work. Take a region \(R\) in the plane and tile it with tiny squares. Add up the circulations of all the tiles. Each interior edge belongs to two neighbouring tiles, which walk it in opposite directions, so its contributions cancel, as they did for the triangles of <Ref to="cohomology/cochains" /> (Figure 4.1.5). Only the edges on the outer boundary survive, and they make up the anticlockwise walk around the boundary of \(R\), written \(\partial R\). (In front of a region, \(\partial\) means “the boundary of”, as it did for chains in <Ref to="homology/chains" />; in \(\tfrac{\partial Q}{\partial x}\) the same sign marks a partial derivative.)</p>

<p>On the other hand, each tile’s circulation is about its curl times its area, and these add up to the total curl inside. Such a total over a region is a <em>double integral</em>, written \(\iint_R g\,dA\). It is the integral of the first section, one dimension up: cut \(R\) into small tiles, multiply the value of \(g\) on each tile by the tile’s area \(dA\), add everything up, and let the tiles shrink.</p>

<Figure title="Why the inside talks to the boundary" hint="Step through, or press play" num="4.3.4">
	<TilesFigure />
	{#snippet caption()}Tile a region with small squares, each walked anticlockwise. An edge shared by two tiles (teal) is walked once in each direction, so it cancels; only the outer boundary (gold) is left. This is the same cancellation that makes the boundary of a sum of triangles in <Ref to="homology/chains" /> lose all its interior edges.{/snippet}
</Figure>

<Theorem id="thm-green" title="Green’s theorem">
	<p>Let \(R\) be a bounded region in the plane whose boundary \(\partial R\) consists of finitely many piecewise smooth closed curves (smooth except perhaps for a few corners, like the rim of a square), each walked with \(R\) on your left (so the outer edge is walked anticlockwise). For a vector field \(\mathbf F = (P, Q)\) with continuous partial derivatives on and around \(R\),</p>
	\[ \oint_{\partial R} P\,dx + Q\,dy \;=\; \iint_R \Big(\frac{\partial Q}{\partial x} - \frac{\partial P}{\partial y}\Big)\,dA . \]
	<p>The same reasoning with outward flux gives \(\oint_{\partial R} \mathbf F\cdot\mathbf n\,ds = \iint_R \operatorname{div}\mathbf F\,dA\).</p>
</Theorem>

<p>In words: the push you feel on a walk round the edge is the sum of all the little swirls inside. And the flow that leaves through the edge is the sum of all that is created inside.</p>

<p>The tiling argument is the whole idea of the proof; making “about” precise is a matter of careful estimates. Rather than take it on trust, test it. In Figure 4.3.5 the computer finds the two sides separately, one by walking along your curve and the other by adding up over the region inside it, and you can drag the curve wherever you like.</p>

<Figure title="Green’s theorem, live" hint="Drag the round handles to reshape · the diamond moves the loop" num="4.3.5">
	<GreenFigure />
	{#snippet caption()}The background is coloured by the curl (rose anticlockwise, teal clockwise) or by the divergence (gold source, blue sink). One total is computed along the gold curve, the other over the shaded region inside it. Put the loop around one eddy, then around both: their swirls cancel. Make a figure eight: the two lobes are walked in opposite senses and count with opposite signs.{/snippet}
</Figure>

<Example title="How the planimeter knows the area">
	<p>Now the puzzle from the start of the chapter. Take the field \(\mathbf F = (0, x)\), so that \(P = 0\) and \(Q = x\). Its curl is \(\tfrac{\partial Q}{\partial x} - \tfrac{\partial P}{\partial y} = 1\) everywhere, so Green’s theorem says that for every region \(R\)</p>
	\[ \oint_{\partial R} x\,dy \;=\; \iint_R 1\,dA \;=\; \text{the area of } R . \]
	<p>A walk around the edge, adding up \(x\) times each small northward step, measures the area inside. A planimeter does this kind of sum mechanically. Its wheel is mounted on the tracer arm with its axle along the arm, so it rolls when the arm moves sideways and merely skids when the arm slides lengthways: as the pointer travels, the wheel adds up the sideways part of each small step.</p>
	<p>That is the line integral of a field built from the geometry of the two arms, and a calculation with that geometry shows that its curl is the same at every point, \(1/L\), where \(L\) is the length of the tracer arm <Cite k="gatterdam1981" />. By Green’s theorem, the wheel’s total roll is the area divided by \(L\). The instrument does not need to visit the inside, because Green’s theorem has already moved the inside onto the edge. Figure 4.3.6 lets you use one.</p>
</Example>

<Figure title="A polar planimeter at work" hint="Press play, or drag the bar · move the violet pivot" num="4.3.6">
	<Planimeter />
	{#snippet caption()}A planimeter seen from above, on squares of one centimetre. The outline turns gold where the wheel rolls forwards and rose where it rolls backwards, and stays faint where the wheel only skids. Put the pivot elsewhere beside the region and the wheel rolls quite differently on the way, but once round, the total roll times the length \(L\) of the tracer arm is always the area.{/snippet}
</Figure>

<h3 id="in-three-dimensions">In three dimensions</h3>

<p>Hold the paddle wheel in a flow in space, a river say, and how fast it turns depends on where you point its axle. There is one best direction, in which it turns fastest. So in space the curl is itself an arrow. It points along the best axle, and its component in any direction \(\mathbf n\) is the circulation per unit area around a tiny loop that faces \(\mathbf n\). For a field with three components, \(\mathbf F = (P, Q, R)\), it is \(\operatorname{curl}\mathbf F = \big(R_y - Q_z,\; P_z - R_x,\; Q_x - P_y\big)\). (\(R\) is now the third component of the field, not a region.) Its last component is the old curl, for a wheel lying flat in the \(xy\)-plane; the other two are the same formula for wheels standing upright in the other two coordinate planes.</p>

<p>The divergence needs no such care. It is \(\operatorname{div}\mathbf F = P_x + Q_y + R_z\), the outflow per unit volume of a tiny box. And a total over a solid \(V\) is a triple integral \(\iiint_V\): it adds up value times the volume \(dV\) of a small box, as \(\iint\) adds up value times area.</p>

<p>The tiling argument works here too. Tile a curved surface with tiny squares, and you find that the push you feel on a walk round its rim is the total curl through the surface. Fill a solid with tiny cubes, and you find that what flows out through its skin is what was created inside. In symbols:</p>
\[ \oint_{\partial S} \mathbf F\cdot d\mathbf r = \iint_S (\operatorname{curl}\mathbf F)\cdot\mathbf n\,dA \quad\text{(Kelvin–Stokes)}, \qquad \iint_{\partial V} \mathbf F\cdot\mathbf n\,dA = \iiint_V \operatorname{div}\mathbf F\,dV \quad\text{(Gauss)}. \]
<p>You need only the shape of these two formulas, not the details: a derivative on the inside, the field itself on the boundary. For the record, in the first one \(S\) is a surface with boundary curve \(\partial S\), and \(\mathbf n\) is a unit arrow perpendicular to \(S\), always on the same side; walk along \(\partial S\) standing on that side, and \(S\) must be on your left. In the second, \(V\) is a solid with boundary surface \(\partial V\), and \(\mathbf n\) points outward. The second one is the <dfn>divergence theorem</dfn>.</p>

<Figure title="The divergence theorem in space" hint="Drag the sphere to move it, its rim to resize · drag elsewhere to rotate" num="4.3.7">
	<Flux3D />
	{#snippet caption()}The glowing blob is a source: the field’s divergence is concentrated there. Arrows on the glass sphere show the flow through its surface (gold out, teal in). The two totals are computed separately, one over the sphere’s surface and one over its solid inside. Drag the sphere off the blob, and the flux drops to zero. Switch on the wind, and arrows point inward on one side and outward on the other, but the total does not change, because a uniform wind creates nothing.{/snippet}
</Figure>

<p>Curl and divergence are also the language of rivers and winds, and before we go on, that language is worth a detour. A fluid that cannot be compressed, like water, has a velocity field \(\mathbf u\) with \(\operatorname{div}\mathbf u = 0\) everywhere, and \(\operatorname{curl}\mathbf u\) tells how it swirls. Newton’s law of motion for such a fluid, with friction included, is the system of Navier–Stokes equations, and one of the most famous problems in mathematics asks whether its solutions can break down.</p>

<Conjecture k="navier-stokes">
	<p>“Break down” means that the velocity, or its rate of change, becomes infinite at some point after a finite time, though everything started out smooth. Weather forecasts and aircraft design solve these equations numerically every day; the question is whether the mathematics behind them can fail.</p>
</Conjecture>

<p>Back to our theorems. Line up what we have so far:</p>

<div class="table-wrap">
	<table>
		<thead>
			<tr><th>Theorem</th><th>Inside</th><th>Boundary</th></tr>
		</thead>
		<tbody>
			<tr><td>Fundamental theorem</td><td>\(\int_a^b F'(x)\,dx\)</td><td>\(F(b) - F(a)\)</td></tr>
			<tr><td>Gradient theorem</td><td>\(\int_\gamma \nabla f\cdot d\mathbf r\)</td><td>\(f(\text{end}) - f(\text{start})\)</td></tr>
			<tr><td>Green / Kelvin–Stokes</td><td>\(\iint_S \operatorname{curl}\mathbf F\cdot\mathbf n\,dA\)</td><td>\(\oint_{\partial S}\mathbf F\cdot d\mathbf r\)</td></tr>
			<tr><td>Gauss</td><td>\(\iiint_V \operatorname{div}\mathbf F\,dV\)</td><td>\(\iint_{\partial V}\mathbf F\cdot\mathbf n\,dA\)</td></tr>
		</tbody>
	</table>
</div>

<p>Four theorems, one shape: <em>a derivative integrated over the inside equals the original thing integrated over the boundary</em>. There are four different kinds of derivative (slope, gradient, curl, divergence) and four kinds of integral (along intervals, curves, surfaces, solids). It is hard to believe this is a coincidence, and it is not. To see the single theorem behind all four, we need the right things to integrate.</p>

<History title="A postscript and an exam question" people="kelvin,stokes">
	<p>William Thomson, later Lord Kelvin, added a postscript to a letter he wrote to George Stokes on 2 July 1850, and in it stands, for the first time, the theorem we now call Stokes’ theorem. The two friends corresponded for more than fifty years. Thomson had entered Glasgow University at ten, and as a student there mastered Fourier’s book on heat in a fortnight <Cite k="oconnor-robertson-thomson" />. Stokes, a rector’s son from County Sligo, once told his wavering fiancée that without her he might “go to the grave a thinking machine” <Cite k="oconnor-robertson-stokes" />. He set Cambridge’s Smith’s Prize examination, and put Thomson’s theorem on the paper of February 1854 as question 8 <Cite k="stokes1854,spivak1965" loc="Preface" />. The 22-year-old James Clerk Maxwell, joint winner that year, stated it in his <em>Treatise</em> of 1873 with a footnote: “This theorem was given by Professor Stokes. Smith’s Prize Examination, 1854, question 8” <Cite k="maxwell1873" loc="art. 24" />. So the theorem carries the name of the examiner, not of its discoverer.</p>
	<p>The one line that says everything at once came later. Vito Volterra in 1889 and Henri Poincaré in 1899 stated versions in any number of dimensions; Élie Cartan created the calculus of differential forms in 1899 <Cite k="cartan1899" />, and in 1945 he wrote the theorem in the form \(\int_{\partial M}\omega = \int_M d\omega\) <Cite k="katz1979" />.</p>
</History>

<h2 id="one-forms">Covectors and 1-forms: stacks of sheets</h2>

<p>Look again at the integrand of a line integral, \(P\,dx + Q\,dy\). What is it, really? Not quite the arrow \(\mathbf F\): it is a <em>recipe that turns a small step into a number</em>. In this section we take the recipe itself as our object, and everything we have built comes along under a new name. The arrow field \((P, Q)\) becomes the form \(\omega = P\,dx + Q\,dy\) (\(\omega\) is the Greek letter omega). Its work becomes \(\int\omega\). The gradient becomes \(df\), and the curl will become \(d\omega\).</p>

<h3 id="measuring-devices">Measuring devices</h3>

<p>Picture a measuring device for arrows. You hand it an arrow, it hands you back a number, and it respects arrow arithmetic: the reading of a sum is the sum of the readings, and doubling the arrow doubles the reading. You met such devices in <Ref to="foundations/linear-algebra" />. They are the <dfn>covectors</dfn>, the elements of the <Term t="dual-space">dual space</Term> \(V^*\) of a vector space \(V\).</p>

<p>In the plane two measuring devices are especially simple. The covector \(dx\) reads off how far east an arrow goes, and \(dy\) reads off how far north:</p>
\[ dx(\mathbf v) = v_1, \qquad dy(\mathbf v) = v_2 \qquad\text{for } \mathbf v = (v_1, v_2). \]
<p>Every covector on the plane is a combination \(\alpha = a\,dx + b\,dy\), with \(\alpha(\mathbf v) = a v_1 + b v_2\). For instance, with \(\mathbf v = (3, 4)\): \(dx(\mathbf v) = 3\), \(dy(\mathbf v) = 4\), and \((2\,dx + dy)(\mathbf v) = 2\cdot 3 + 4 = 10\).</p>

<Notation title="Why the d?">
	<p>The symbols \(dx\) and \(dy\) look like the “infinitely small changes” of old calculus books, and that resemblance is deliberate, but it is safest to ignore it for now. Keenan Crane, who teaches this subject to computer-graphics students, puts it this way: “Stay sane: think of these symbols as bases; forget they look like derivatives!” <Cite k="crane-forms2019" /> Shortly we will define an operator \(d\), and then \(dx\) will honestly be \(d\) applied to the function \(x\).</p>
</Notation>

<p>You also know how to <em>picture</em> a covector. In <Ref to="foundations/linear-algebra" /> we drew it as a <em>stack</em>: the evenly spaced parallel lines where \(a x + b y\) takes the values \(\ldots, -2, -1, 0, 1, 2, \ldots\), a ruler for arrows with the lines as its marks. The value \(\alpha(\mathbf v)\) is the number of lines the arrow \(\mathbf v\) crosses, counted as negative when it runs down the numbering, with fractions for partial steps. A large covector is a dense stack; \(dx\) is the stack of vertical lines one unit apart. Keep that picture: from now on there is a small ruler at every point.</p>

<p>The picture was made famous by the physics textbook <em>Gravitation</em> by Charles Misner, Kip Thorne and John Wheeler. They draw a 1-form in space as a family of surfaces, and its value on an arrow is the number of surfaces the arrow pierces <Cite k="mtw1973" />.</p>

<Warning title="Arrows and stacks are different kinds of thing">
	<p>It is tempting to say that the covector \(a\,dx + b\,dy\) is the arrow \((a, b)\) written differently. Remember what happens when metres become centimetres: the components of an arrow get <em>multiplied</em> by 100, and those of a covector get <em>divided</em> by 100 (a slope of 2 per metre is 0.02 per centimetre). To turn one into the other you need extra structure, a choice of dot product, and on curved spaces that choice is real information. Covectors are the natural objects to integrate; arrows are not.</p>
</Warning>

<h3 id="fields-of-covectors">A covector at every point</h3>

<Definition id="def-one-form" title="Differential 1-form">
	<p>A <dfn>differential 1-form</dfn> on a region of the plane is a choice of covector at every point, varying smoothly:</p>
	\[ \omega = P(x, y)\,dx + Q(x, y)\,dy . \]
	<p>At the point \(p\), it measures a small arrow \(\mathbf v\) based at \(p\) by \(\omega_p(\mathbf v) = P(p)\,v_1 + Q(p)\,v_2\). The set of all 1-forms on a region \(U\) is written \(\Omega^1(U)\), and smooth functions are called <em>0-forms</em>, \(\Omega^0(U)\).</p>
</Definition>

<p>For example, \(\omega = x\,dy\) hands the point \((2, 5)\) the covector \(2\,dy\), and the point \((3, 5)\) the covector \(3\,dy\). The same arrow \((0, 1)\) measures \(2\) at the first point and \(3\) at the second. (\(\Omega\) is the capital omega.)</p>

<p>The first supply of 1-forms comes from functions. Our prediction “step in, climb out”, \(\Delta f \approx f_x\,\Delta x + f_y\,\Delta y\), was a 1-form all along, the <dfn>differential</dfn> of \(f\):</p>
\[ df = \frac{\partial f}{\partial x}\,dx + \frac{\partial f}{\partial y}\,dy. \]
<p>Apply this to the function \(f(x, y) = x\). Its partial derivatives are \(1\) and \(0\), so \(d(x) = 1\,dx + 0\,dy\): the basic covector \(dx\) really is “\(d\) of \(x\)”.</p>

<p>The stack picture now becomes a map. A 1-form is a field of tiny stacks, one at each point. For \(df\) the stacks fit together into the <Term t="level-set">level curves</Term> \(f = 0, \pm\varepsilon, \pm 2\varepsilon, \ldots\) of \(f\), for some small spacing \(\varepsilon\) (epsilon): the contour lines of a hiking map. We call these lines the <em>sheets</em> of the form, because in space they are surfaces. The sheets of \(dx\) are the vertical lines \(x = \text{const}\), so “\(dx\) counts how many \(x\)-sheets you cross”.</p>

<h3 id="integrating-one-forms">Integrating a 1-form</h3>

<p>A 1-form is made for small steps, so it can be added up along a path: chop the oriented curve \(\gamma\) into small steps \(\Delta\mathbf r_i\) starting at points \(p_i\), add up the readings \(\omega_{p_i}(\Delta\mathbf r_i)\), and refine. The limit is \(\int_\gamma\omega\). For \(\omega = P\,dx + Q\,dy\) it is the same number as the work \(\int_\gamma \mathbf F\cdot d\mathbf r\) of the field \(\mathbf F = (P, Q)\), but this time no arrows were needed. The 1-form <em>is</em> the thing you integrate along curves.</p>

<p>In practice you walk along the curve with a clock. If you are at \(\gamma(t) = (x(t), y(t))\) at time \(t\), for \(a \le t \le b\), then in a short time \(\Delta t\) your step is about \((x'(t)\,\Delta t,\; y'(t)\,\Delta t)\), and so</p>
\[ \int_\gamma \omega = \int_a^b \Big( P\big(\gamma(t)\big)\,x'(t) + Q\big(\gamma(t)\big)\,y'(t) \Big)\,dt , \]
<p>an ordinary integral over a time interval. The answer does not depend on how fast you travel along \(\gamma\), only on the route and its direction.</p>

<p>In the stack picture, \(\int_\gamma\omega\) is the net number of sheets the path crosses (forwards minus backwards), each sheet worth \(\varepsilon\). The count is a little off when \(\varepsilon\) is large, and becomes exact in the limit of finer and finer sheets. For \(\omega = df\), crossing level curves from \(f(A)\) to \(f(B)\) gives the gradient theorem in its most memorable form:</p>
\[ \int_\gamma df \;=\; f(B) - f(A) \qquad\text{(count the contour lines you climb).} \]

<Figure title="A 1-form as a stack of sheets" hint="Drag the endpoints A, B and the middle of the path" num="4.3.8">
	<SheetsPath />
	{#snippet caption()}Teal curves are the sheets of \(\omega = df\) (the small arrows show which way across counts as \(+1\)). Green dots mark forward crossings, rose rings backward ones. Bend the path as much as you like: the net count, and so the integral, depends only on the endpoints. Drag \(B\) close to \(A\) to see a covector measuring a single short arrow.{/snippet}
</Figure>

<Warning title="Where the sheet picture stops being literal">
	<p>At each single point the stack is exact, and for forms like \(df\) the stacks glue into honest curves. For a general 1-form they need not. In the plane, the sheets of a form such as \(x\,dy\) must <em>end</em> somewhere, as we shall see in the section on \(d\) below. In space it can be worse: the stacks of \(dz - y\,dx\) twist so that no family of surfaces fits them on any region, however small (a consequence of the Frobenius theorem <Cite k="lee2013" loc="ch. 19" />). So treat the sheets as a local picture and a counting device, not as literal global surfaces.</p>
</Warning>

<h2 id="wedge">The wedge product: oriented area and volume</h2>

<p>A 1-form measures tiny arrows, so it can be integrated along curves. To integrate over a surface we need something that measures tiny <em>parallelograms</em>. A parallelogram is spanned by two arrows, so we want a measuring device that takes two arrows and returns an area.</p>

<h3 id="oriented-area">Oriented area</h3>

<p>The parallelogram spanned by \(\mathbf u = (u_1, u_2)\) and \(\mathbf v = (v_1, v_2)\) has area \(\abs{u_1 v_2 - u_2 v_1}\). Drop the absolute value and you get the <dfn>signed area</dfn> \(u_1 v_2 - u_2 v_1\), the <em>determinant</em> of the matrix with columns \(\mathbf u\) and \(\mathbf v\) from <Ref to="foundations/linear-algebra" />. Its sign records an orientation: it is positive when the turn from \(\mathbf u\) to \(\mathbf v\) is anticlockwise, and negative when it is clockwise. Three rules govern the signed area. Swap \(\mathbf u\) and \(\mathbf v\), and it changes its sign. If \(\mathbf v\) is parallel to \(\mathbf u\), it is \(0\). And it is linear in each arrow separately.</p>

<Figure title="The wedge product measures oriented area" hint="Drag the tips of u and v · swap them" num="4.3.9">
	<WedgeFigure />
	{#snippet caption()}The signed area of the parallelogram spanned by \(\mathbf u\) and \(\mathbf v\). When \(\mathbf v\) lies anticlockwise from \(\mathbf u\) the area is positive (gold); push \(\mathbf v\) past the line of \(\mathbf u\) and it turns negative (hatched rose). The dashed square is the unit of area.{/snippet}
</Figure>

<Definition id="def-wedge" title="Wedge product">
	<p>For covectors \(\alpha\) and \(\beta\), the <dfn>wedge product</dfn> \(\alpha\wedge\beta\) (read “alpha wedge beta”) is the measuring device for pairs of arrows</p>
	\[ (\alpha\wedge\beta)(\mathbf u, \mathbf v) = \alpha(\mathbf u)\,\beta(\mathbf v) - \beta(\mathbf u)\,\alpha(\mathbf v). \]
	<p>In particular \((dx\wedge dy)(\mathbf u, \mathbf v) = u_1 v_2 - u_2 v_1\) is the signed area.</p>
</Definition>

<p>Two rules can be read off the formula. Swapping the factors changes the sign, \(\alpha\wedge\beta = -\beta\wedge\alpha\), and a covector wedged with itself gives nothing, \(\alpha\wedge\alpha = 0\). In particular \(dy\wedge dx = -dx\wedge dy\) and \(dx\wedge dx = 0\). These two rules are all you need for computing. The formula also lets us multiply out brackets, <Ref to="prelude/toolkit" hash="brackets">each term with each</Ref>. Do that, and tidy up:</p>
\[ (a\,dx + b\,dy)\wedge(p\,dx + q\,dy) = ap\,\underbrace{dx\wedge dx}_{0} + aq\,dx\wedge dy + bp\,\underbrace{dy\wedge dx}_{-dx\wedge dy} + bq\,\underbrace{dy\wedge dy}_{0} = (aq - bp)\,dx\wedge dy . \]
<p>Out pops the determinant \(aq - bp\) of the coefficients. For example, \((dx + 2\,dy)\wedge(3\,dx - dy) = (1\cdot(-1) - 2\cdot 3)\,dx\wedge dy = -7\,dx\wedge dy\).</p>

<h3 id="k-forms">2-forms, 3-forms, k-forms</h3>

<p>A <dfn>2-form</dfn> on the plane is a smoothly varying multiple of \(dx\wedge dy\), say \(g(x, y)\,dx\wedge dy\). To integrate it over a region \(R\), chop \(R\) into tiny parallelograms, measure each, and add. If \(R\) carries the usual anticlockwise orientation, \(\iint_R g\,dx\wedge dy\) is the ordinary area integral \(\iint_R g\,dA\); reverse the orientation, and the sign flips.</p>

<p>In space, with coordinates \(x, y, z\), there is more room:</p>
<ul>
	<li><strong>1-forms</strong> \(P\,dx + Q\,dy + R\,dz\) measure arrows, and are integrated along curves.</li>
	<li><strong>2-forms</strong> \(A\,dy\wedge dz + B\,dz\wedge dx + C\,dx\wedge dy\) measure parallelograms. Each basic piece measures a <em>shadow</em>: \(dx\wedge dy\) gives the signed area of the parallelogram’s shadow on the floor (the \(xy\)-plane), \(dy\wedge dz\) its shadow on the \(yz\)-wall, \(dz\wedge dx\) on the \(zx\)-wall. They are integrated over surfaces.</li>
	<li><strong>3-forms</strong> \(f\,dx\wedge dy\wedge dz\) measure boxes: \(dx\wedge dy\wedge dz\) gives the signed volume of the box spanned by three arrows, the \(3\times 3\) determinant. They are integrated over solids. Longer wedges like this one follow the same two rules: swap two neighbours and the sign changes, and a repeated factor gives \(0\). So \(dz\wedge dx\wedge dy = dx\wedge dy\wedge dz\), after two swaps. And to multiply two longer forms, write one after the other.</li>
</ul>

<Figure title="Three shadows of one parallelogram" hint="Tilt and turn the piece · swap its arrows · drag to look around" num="4.3.10">
	<Shadows3D />
	{#snippet caption()}A parallelogram of area \(3\) in the corner of a room ruled in unit squares, and what the three basic 2-forms say about it. Seen from inside the room, a shadow counts as positive (gold) when the turn from the shadow of \(\mathbf u\) to the shadow of \(\mathbf v\) is anticlockwise, and as negative (rose) when it is clockwise. As the piece turns, its shadows trade area: one can shrink only if another grows.{/snippet}
</Figure>

<p>Count the basic pieces in degrees \(0, 1, 2, 3\) and you find \(1, 3, 3, 1\): there are \(3\) ways to pick one of the letters \(x, y, z\), and \(3\) ways to pick two. In \(n\) dimensions a <dfn>k-form</dfn> measures tiny oriented \(k\)-dimensional parallelepipeds, the parallelogram’s cousins in dimension \(k\). A basic \(k\)-form is a wedge of \(k\) different \(dx_i\)’s, so there are \(\binom{n}{k}\) of them (read “\(n\) <Ref to="prelude/remainders" hash="choose">choose</Ref> \(k\)”: the number of ways to choose \(k\) of the \(n\) coordinates). And there are no nonzero \(k\)-forms with \(k > n\), because some \(dx_i\) would have to appear twice, and \(dx_i\wedge dx_i = 0\). The space of \(k\)-forms on \(U\) is written \(\Omega^k(U)\).</p>

<KeyIdea>
	<p>A \(k\)-form is something you integrate over oriented \(k\)-dimensional pieces: 0-forms (functions) at points, 1-forms along curves, 2-forms over surfaces, 3-forms over solids. The degree of the form must match the dimension of the piece.</p>
</KeyIdea>

<h2 id="exterior-derivative">The exterior derivative: where sheets end</h2>

<p>We have one derivative already: \(d\) turns a function \(f\) into the 1-form \(df\), and \(\int_\gamma df = f(B) - f(A)\) is the fundamental theorem in the new language. Green’s theorem asks for the next rung. Whatever “\(d\) of a 1-form” may be, its integral over a region ought to equal the integral of the 1-form round the region’s edge. For \(\omega = P\,dx + Q\,dy\) that means it had better be the curl, \((Q_x - P_y)\,dx\wedge dy\).</p>

<p>One short rule delivers this, and keeps working in every degree: <em>differentiate the coefficient, and wedge the result onto what was already there</em>. While we build it, keep the impossible staircase in mind. This is the tool that will recognise it.</p>

<Definition id="def-d" title="Exterior derivative">
	<p>The <dfn>exterior derivative</dfn> \(d\colon\Omega^k \to \Omega^{k+1}\) acts on functions by \(df = \sum_i \tfrac{\partial f}{\partial x_i}\,dx_i\), on sums term by term, and on a single term by</p>
	\[ d\big(f\,dx_{i_1}\wedge\cdots\wedge dx_{i_k}\big) = df\wedge dx_{i_1}\wedge\cdots\wedge dx_{i_k}. \]
</Definition>

<p>Let us compute it for a general 1-form in the plane, \(\omega = P\,dx + Q\,dy\). The coefficients are \(P\) and \(Q\), so the rule says</p>
\[ d\omega = dP\wedge dx + dQ\wedge dy = (P_x\,dx + P_y\,dy)\wedge dx + (Q_x\,dx + Q_y\,dy)\wedge dy . \]
<p>Two of the four products contain \(dx\wedge dx\) or \(dy\wedge dy\) and vanish, and \(dy\wedge dx = -dx\wedge dy\), which leaves</p>
\[ d(P\,dx + Q\,dy) = \Big(\frac{\partial Q}{\partial x} - \frac{\partial P}{\partial y}\Big)\,dx\wedge dy . \]
<p>There is the curl, produced by a rule that never mentioned it. For example, \(d(x^2 y\,dx + xy\,dy) = (y - x^2)\,dx\wedge dy\). Now Green’s theorem can be written without a single arrow:</p>
\[ \oint_{\partial R}\omega = \iint_R d\omega . \]

<h3 id="where-sheets-end">Where sheets end</h3>

<p>What does \(d\omega\) look like? Take \(\omega = x\,dy\), whose integral around a loop measured area in the planimeter example. Choose it in Figure 4.3.11, a little further down, and read along.</p>

<p>The covectors of \(x\,dy\) are multiples of \(dy\), so its sheets are horizontal lines. But to the right of the \(y\)-axis, at the position \(x\), the covector is \(x\) times as large as \(dy\), and a large covector is a dense stack. Let each sheet be worth \(\varepsilon\). A vertical segment of length \(1\) at \(x = 1\) measures \(1\), so it is crossed by \(1/\varepsilon\) lines. The same segment at \(x = 2\) measures \(2\), so it is crossed by \(2/\varepsilon\) lines. All the lines run horizontally, from left to right, so the extra ones can only have <em>begun</em> somewhere in between.</p>

<p>Mark every beginning with a dot. Between \(x = 1\) and \(x = 2\), in one unit of area, there are \(1/\varepsilon\) dots; between \(x = 2\) and \(x = 3\) there are \(1/\varepsilon\) again. The dots are spread perfectly evenly, one for every \(\varepsilon\) of area, and that even sprinkling is the 2-form \(dx\wedge dy = d(x\,dy)\). By contrast the sheets of \(dy\), or the contour lines of any function, never begin or end, and indeed \(d(dy) = 0\) and \(d(df) = 0\).</p>

<Intuition title="d marks where the sheets end">
	<p>Picture a 1-form as a field of sheets. Wherever sheets begin or end, leave a dot, with a sign recording whether the count goes up or down there. The dots are the 2-form \(d\omega\). This picture comes from an informal note by Dan Piponi; Duarte Maia retells it with many drawings <Cite k="maia2025" />.</p>
	<p>It explains Stokes’ theorem at a glance. Follow the sheets through a region. A sheet that comes in must go out again or end inside; a sheet that goes out either came in or began inside. So the net number of sheets that cross the boundary is the signed number of ends inside.</p>
</Intuition>

<Figure title="Where the sheets end" hint="Pick a form · drag the rectangle, or its corner to resize" num="4.3.11">
	<SheetEnds />
	{#snippet caption()}Each 1-form is drawn as curves with ticks on the side that counts \(+1\). Dots mark where curves begin or end, gold for positive and rose rings for negative, and together the dots are \(d\omega\). For every rectangle, the net number of curves that cross its boundary, walked anticlockwise, equals the signed number of dots inside: Stokes’ theorem as pure counting. The form \(d\theta = \frac{x\,dy - y\,dx}{x^2+y^2}\), on the plane with the origin removed, has no dots at all, yet curves stream out of any rectangle around the origin.{/snippet}
</Figure>

<h3 id="grad-curl-div">Gradient, curl and divergence are one operator</h3>

<p>In space, apply the same rule in each degree:</p>
\[ df = f_x\,dx + f_y\,dy + f_z\,dz, \]
\[ d(P\,dx + Q\,dy + R\,dz) = (R_y - Q_z)\,dy\wedge dz + (P_z - R_x)\,dz\wedge dx + (Q_x - P_y)\,dx\wedge dy, \]
\[ d(A\,dy\wedge dz + B\,dz\wedge dx + C\,dx\wedge dy) = (A_x + B_y + C_z)\,dx\wedge dy\wedge dz . \]
<p>Read the coefficients: the first line is the gradient, the second the curl, the third the divergence. The three operators of vector calculus, each with its own formula to memorise, are one and the same \(d\), applied to forms of degree \(0\), \(1\) and \(2\).</p>

<Figure title="The de Rham ladder" hint="Choose a rung, or press a square of the ladder" num="4.3.12">
	<DLadder />
	{#snippet caption()}Top row: forms on \(\R^3\), with \(d\) raising the degree. The little pictures show \(dx\) as a stack of sheets, \(dx\wedge dy\) as two stacks that cross and make tubes, and \(dx\wedge dy\wedge dz\) as three that make boxes. Bottom row: the pieces they are integrated over, with the boundary operator \(\partial\) lowering the dimension; the boundary of the lit piece is teal. Integration pairs each column. In every square, taking \(d\) on top and taking \(\partial\) underneath give the same number: that is Stokes’ theorem.{/snippet}
</Figure>

<h3 id="d-squared">d of d is zero</h3>

<Theorem id="thm-dd" title="d ∘ d = 0">
	<p>For every smooth form \(\omega\), \(d(d\omega) = 0\).</p>
</Theorem>

<Proof>
	<p>First for a function \(f\) on the plane, where all the ideas show. We have \(df = f_x\,dx + f_y\,dy\). Then, by the formula for \(d\) of a 1-form with \(P = f_x\) and \(Q = f_y\),</p>
	\[ d(df) = \big(f_{yx} - f_{xy}\big)\,dx\wedge dy = 0, \]
	<p>because the mixed partial derivatives are equal. In general the same thing happens: \(d(d\omega)\) is a sum of terms \(\tfrac{\partial^2 f}{\partial x_i\,\partial x_j}\,dx_i\wedge dx_j\wedge\cdots\). Each pair \(i \ne j\) appears twice, with equal coefficients but with \(dx_i\wedge dx_j = -dx_j\wedge dx_i\), so the two cancel. The terms with \(i = j\) vanish because \(dx_i\wedge dx_i = 0\).</p>
</Proof>

<p>In the language of vector calculus, \(d\circ d = 0\) on functions says \(\operatorname{curl}(\operatorname{grad} f) = 0\), and on 1-forms says \(\operatorname{div}(\operatorname{curl}\mathbf F) = 0\). In the sheet picture it says something lovely: <em>the ends of sheets have no ends</em>.</p>

<p>And it should ring a bell. In <Ref to="homology/chains" /> you proved \(\partial\circ\partial = 0\), “the boundary of a boundary is zero”, and in <Ref to="cohomology/cochains" /> its mirror image \(\delta\circ\delta = 0\). The exterior derivative belongs to the same family, and one of the book’s four recurring ideas, kernels and images, is back at work. Whenever an operator squares to zero, its image sits inside its kernel, and the gap between them (whatever \(d\) kills without having produced it) is going to measure something.</p>

<Remark title="A preview of the next chapter">
	<p>A form with \(d\omega = 0\) is called <em>closed</em>, and a form \(\omega = d\eta\) is called <em>exact</em>, the same two words as for the edge labellings of <Ref to="cohomology/cochains" />. Because \(d\circ d = 0\), every exact form is closed. Is every closed form exact? In other words, is every curl-free field a gradient?</p>
	<p>Figure 4.3.11 has already hinted at the answer. The form \(d\theta = \frac{x\,dy - y\,dx}{x^2+y^2}\) on the punctured plane is the vortex field of Figure 4.3.3 written as a form. It is closed, yet a walk round a circle about the origin crosses all of its sheets, the rays from the origin, in the same direction, while a walk round any loop crosses the contour lines of a function as often backwards as forwards. Its name is a warning, not a promise: near any point it is \(d\) of the polar angle \(\theta\), but no single function on the whole punctured plane has it as its \(d\). That gap is where cohomology lives.</p>
</Remark>

<p>One last rule, for computing. The exterior derivative satisfies a product rule, \(d(f\,\omega) = df\wedge\omega + f\,d\omega\), and more generally \(d(\alpha\wedge\beta) = d\alpha\wedge\beta + (-1)^k\,\alpha\wedge d\beta\) when \(\alpha\) is a \(k\)-form. The first is our old rule for products, and the sign \((-1)^k\) appears because the \(d\) has to move past the \(k\) factors of \(\alpha\), one swap for each. You will meet the rule once more, and there it matters: in <Ref to="cohomology/cup-product" /> it is the reason why cohomology classes can be multiplied.</p>

<h2 id="pullbacks-and-manifolds">Pullbacks, manifolds and integration</h2>

<h3 id="pulling-back">Pulling forms back along maps</h3>

<p>A disk is awkward to chop into little squares, but it is easy to describe in polar coordinates: every point of the disk of radius \(R\) is \((r\cos\theta,\, r\sin\theta)\) for some distance \(r\) between \(0\) and \(R\) and some angle \(\theta\) between \(0\) and \(2\pi\). So the map \(\varphi(r, \theta) = (r\cos\theta,\, r\sin\theta)\) takes a plain rectangle of \((r, \theta)\) values and wraps it round onto the disk. Can we find the disk’s area, the integral of \(dx\wedge dy\), by working on the rectangle instead? To do that we must move the form from the disk back to the rectangle. The same need arises whenever we integrate over a curved surface, which is never a flat region but can be described by one.</p>

<p>In general, suppose \(\varphi\colon U \to V\) is a smooth map between regions. (In the last two chapters the letter phi stood for a cochain; here it is a map.) Close to a point \(p\) of \(U\), a smooth map is almost linear, so it carries a small arrow \(\mathbf v\) at \(p\) to a small arrow at \(\varphi(p)\). We write that arrow \(D\varphi_p(\mathbf v)\), where \(D\varphi_p\) is the matrix of partial derivatives of \(\varphi\) at \(p\). For our wrapping map at \(r = 2\), \(\theta = 0\), a small step \((\Delta r, \Delta\theta)\) moves the image by \(\Delta r\) outwards and by about \(2\,\Delta\theta\) sideways, along the circle of radius \(2\). So there \(D\varphi_p = \begin{pmatrix}1&0\\0&2\end{pmatrix}\): four slopes, set in a square. (It is the differential of \(\varphi\) from <Ref to="topology/manifolds" />, with a capital \(D\) to keep the small \(d\) for forms.) Now a form \(\omega\) on \(V\) can measure arrows in \(U\) as well: carry them across, and measure their images.</p>

<p>The definition says just that. It looks heavy, but computing with it is only substitution, as the example after it shows.</p>

<Definition id="def-pullback" title="Pullback">
	<p>The <dfn>pullback</dfn> \(\varphi^*\omega\) of a \(k\)-form \(\omega\) on \(V\) is the \(k\)-form on \(U\) given by</p>
	\[ (\varphi^*\omega)_p(\mathbf v_1,\ldots,\mathbf v_k) = \omega_{\varphi(p)}\big(D\varphi_p\mathbf v_1,\ldots, D\varphi_p\mathbf v_k\big). \]
	<p>In practice: substitute. Write the coordinates of \(V\) as functions of those of \(U\), and replace each \(dx\) by its differential.</p>
</Definition>

<Example title="Polar coordinates">
	<p>Back to the disk and \(\varphi(r, \theta) = (r\cos\theta,\, r\sin\theta)\). We need the slopes of the two functions \(\cos\theta\) and \(\sin\theta\), and we have met them: they are \(-\sin\theta\) and \(\cos\theta\), the two components of your velocity \((-\sin t, \cos t)\) on the walk round the unit circle. So substituting \(x = r\cos\theta\) and \(y = r\sin\theta\) gives \(dx = \cos\theta\,dr - r\sin\theta\,d\theta\) and \(dy = \sin\theta\,dr + r\cos\theta\,d\theta\). Wedge them together, remembering \(dr\wedge dr = d\theta\wedge d\theta = 0\) and \(d\theta\wedge dr = -dr\wedge d\theta\):</p>
	\[ \varphi^*(dx\wedge dy) = \big(\cos\theta\cdot r\cos\theta - (-r\sin\theta)\sin\theta\big)\,dr\wedge d\theta = r\,dr\wedge d\theta . \]
	<p>Now integrate over the rectangle, first along \(r\) and then along \(\theta\). Since \(\tfrac{r^2}{2}\) has slope \(r\), the fundamental theorem gives \(\int_0^R r\,dr = \tfrac{R^2}{2}\). (Cut the rectangle into thin strips of width \(\Delta\theta\). Each strip collects \(\tfrac{R^2}{2}\,\Delta\theta\), and the widths add up to \(2\pi\).) So the area of a disk of radius \(R\) is \(\int_0^{2\pi}\int_0^R r\,dr\,d\theta = 2\pi\cdot\tfrac{R^2}{2} = \pi R^2\), the formula you learned at school. Calculus books call the factor \(r\) the “Jacobian” of polar coordinates; Figure 4.3.13 shows where it comes from.</p>
</Example>

<Figure title="Pulling back area" hint="Drag the highlighted cell in either picture · arrow keys" num="4.3.13">
	<PullbackFigure />
	{#snippet caption()}A grid cell in the \((r, \theta)\) rectangle is carried by \(\varphi\) to a curved cell in the plane. Its area there is exactly \(\bar r\,\Delta r\,\Delta\theta\), where \(\bar r\) is the cell’s middle radius: cells farther out are stretched more. That stretching factor is why \(\varphi^*(dx\wedge dy) = r\,dr\wedge d\theta\).{/snippet}
</Figure>

<p>Look at the direction of travel. The map \(\varphi\) carries points from \(U\) to \(V\), but the pullback carries forms the other way, from \(V\) back to \(U\). This is the fourth of our four recurring ideas, <em>reversed arrows</em>, once more: preimages of sets in <Ref to="foundations/sets-and-functions" />, transposes of matrices, cochains in <Ref to="cohomology/cochains" />, and now forms. Measuring devices always travel against the map.</p>

<p>Two facts make pullbacks indispensable. First, integrals are defined through them: for a curve \(\gamma\colon[a,b]\to\R^2\), the recipe for \(\int_\gamma\omega\) above is nothing but \(\int_a^b\gamma^*\omega\). Second, pullback respects everything we have built <Cite k="lee2013" loc="ch. 14" />:</p>
\[ \varphi^*(\alpha\wedge\beta) = \varphi^*\alpha\wedge\varphi^*\beta, \qquad \varphi^*(d\omega) = d(\varphi^*\omega). \]
<p>The second identity says that \(d\) does not care which coordinates you compute it in. That is what allows us to leave flat space.</p>

<h3 id="forms-on-manifolds">Forms on manifolds</h3>

<p>On the globe no single pair of coordinates serves everywhere, but every small region has a flat map. That was the idea of a <Term t="manifold">manifold</Term> in <Ref to="topology/manifolds" />. A smooth manifold \(M\) of dimension \(n\) looks, near each point, like a piece of \(\R^n\); its flat maps are the <Term t="chart">charts</Term>, and where two of them overlap, they fit together smoothly. At each point \(p\) it has a <Term t="tangent-space">tangent space</Term> \(T_pM\), the space of all the little arrows that start at \(p\).</p>

<p>So we know what there is to measure. A <dfn>\(k\)-form on \(M\)</dfn> is a choice of measuring device at every point, varying smoothly. The device takes \(k\) tangent arrows, is linear in each of them, and changes its sign when two arrows are swapped. In each chart it looks like the forms above, and where two charts overlap, the two descriptions are related by pullback along the transition map. Pullback commutes with \(d\), so the exterior derivative computed in one chart agrees with the one computed in any other, and \(d\colon\Omega^k(M)\to\Omega^{k+1}(M)\) makes sense on the whole manifold.</p>

<p>To integrate an \(n\)-form over a compact \(n\)-dimensional manifold, chop the manifold into pieces that each lie in a chart, pull the form back to \(\R^n\) on each piece, integrate there, and add. (Doing the chopping smoothly uses a device called a partition of unity, which we will not need to see.) One requirement is essential: the manifold must be <Term t="orientable">oriented</Term>, so that every chart agrees on which way round is positive. On a Möbius band there is no consistent choice, and 2-forms cannot be integrated over it.</p>

<p>More generally, a \(k\)-form can be integrated over any oriented \(k\)-dimensional piece of a manifold, a curve, a surface or a smooth triangle, and over a <em>formal sum</em> of such pieces, \(c = \sum a_i\sigma_i\), by \(\int_c\omega = \sum a_i\int_{\sigma_i}\omega\). Formal sums of pieces are the <Term t="chain">chains</Term> of Part III, except that the pieces are now smooth and the coefficients \(a_i\) may be any real numbers. So integration gives a pairing</p>
\[ \ip{\omega}{c} = \int_c \omega \]
<p>between \(k\)-forms and \(k\)-chains, of the same kind as the pairing between cochains and chains in <Ref to="cohomology/cochains" />.</p>

<h2 id="stokes">Stokes’ theorem in one line</h2>

<p>Everything is now in place to state the theorem that this chapter has been circling. An oriented region \(M\) has a boundary \(\partial M\), and the boundary inherits an orientation by the rule “outward first”: at a boundary point, an arrow pointing out of \(M\), followed by the boundary’s own orientation, should give the orientation of \(M\). In the plane this means walking the boundary anticlockwise, with the region on your left; for an interval \([a, b]\) it means that \(b\) counts plus and \(a\) counts minus.</p>

<Theorem id="thm-stokes" label="Theorem (Stokes)">
	<p>Let \(M\) be a compact oriented \(k\)-dimensional manifold with boundary \(\partial M\), carrying the boundary orientation, and let \(\omega\) be a smooth \((k-1)\)-form on \(M\). Then</p>
	\[ \int_{\partial M}\omega \;=\; \int_M d\omega . \]
	<p>The same holds with \(M\) replaced by any smooth \(k\)-chain \(c\): \(\int_{\partial c}\omega = \int_c d\omega\). <Cite k="spivak1965" loc="Theorems 4-13 and 5-5" /></p>
</Theorem>

<p>This is the line we have been climbing to. Go through it dimension by dimension, and the old theorems come back one after another:</p>

<div class="table-wrap">
	<table>
		<thead>
			<tr><th>\(M\)</th><th style="text-transform: none">\(\omega\)</th><th>Stokes’ theorem becomes</th></tr>
		</thead>
		<tbody>
			<tr><td>an interval \([a,b]\)</td><td>a function \(F\)</td><td>\(F(b) - F(a) = \int_a^b F'\,dx\)</td></tr>
			<tr><td>a curve \(\gamma\) in space</td><td>a function \(f\)</td><td>\(f(\text{end}) - f(\text{start}) = \int_\gamma df\)</td></tr>
			<tr><td>a region in the plane</td><td>\(P\,dx + Q\,dy\)</td><td>Green’s theorem</td></tr>
			<tr><td>a surface in space</td><td>a 1-form</td><td>the Kelvin–Stokes theorem</td></tr>
			<tr><td>a solid in space</td><td>a 2-form</td><td>the divergence theorem</td></tr>
		</tbody>
	</table>
</div>

<p>Why is it true? You have already seen both reasons. The first is the tiling argument of Figure 4.3.4. Chop \(M\) into tiny cubes. For a single tiny cube the theorem is the fundamental theorem of calculus, applied in each direction. And when the cubes are put back together, every interior face is counted twice with opposite orientations and cancels, leaving only \(\partial M\).</p>

<p>The second is the sheet picture of Figure 4.3.11. The left side \(\int_{\partial M}\omega\) counts the sheets of \(\omega\) that cross the boundary. The books can balance in only one way: a surplus of sheets at the boundary is made up of sheets that began or ended inside, and those ends are what \(d\omega\) counts.</p>

<p>Spivak’s verdict, in the epigraph of this chapter, is that the theorem is <em>trivial</em>, “because the terms appearing in it have been properly defined”. He goes on: “Since this entire chapter was little more than a series of definitions which made the statement and proof of Stokes’ theorem possible, the reader should be willing to grant the first two of these attributes to Stokes’ theorem” <Cite k="spivak1965" loc="p. 104" />. The difficulty was never in the theorem. It was in finding the right objects (forms, \(d\), oriented chains) for which it becomes a single honest line.</p>

<h3 id="d-and-boundary">d and ∂ are mirror images</h3>

<p>Write Stokes’ theorem with the pairing \(\ip{\omega}{c} = \int_c\omega\):</p>
\[ \ip{d\omega}{c} \;=\; \ip{\omega}{\partial c}. \]
<p>This is the discrete Stokes theorem of <Ref to="cohomology/cochains" />, \(\ip{\delta\varphi}{c} = \ip{\varphi}{\partial c}\), letter for letter. There the coboundary \(\delta\) was <em>defined</em> to make it true, as the transpose of \(\partial\); here the identity is a theorem about honest derivatives and integrals. So differential forms behave like cochains, with \(d\) in the role of \(\delta\). Two consequences follow in one line each, and they are the doorway to the next chapter.</p>
<ul>
	<li>If \(\omega = d\eta\) is exact and \(z\) is a cycle (\(\partial z = 0\)), then \(\int_z\omega = \int_{\partial z}\eta = 0\). <em>Exact forms integrate to zero over every cycle.</em></li>
	<li>If \(d\omega = 0\) and \(z = \partial b\) is a boundary, then \(\int_z\omega = \int_b d\omega = 0\). <em>Closed forms integrate to zero over every boundary.</em></li>
</ul>

<KeyIdea>
	<p>Forms are measurements that can be made everywhere at once; chains are the places where we measure. The exterior derivative \(d\) and the boundary \(\partial\) are mirror images under integration, \(\int_c d\omega = \int_{\partial c}\omega\), and both satisfy “twice is zero”.</p>
</KeyIdea>

<p>So when a closed form is integrated over a cycle, the answer depends only on the cycle up to boundaries, and only on the form up to exact forms. Integrating closed forms over cycles pairs homology with something new.</p>

<p>What is that something? One form in this chapter has been asking the question all along. The vortex form \(d\theta\) has no swirl at any point, and still a walk round the missing origin adds up to \(2\pi\). By our two consequences, \(d\theta\) cannot be exact, and the circle cannot be the boundary of anything in the punctured plane. The form has found the hole. Was that luck? In <Ref to="cohomology/de-rham" /> we put the same question to every closed form.</p>

<h2 id="exercises">Exercises</h2>

<Exercise level={1} title="From steps to a slope, and back to a total">
	<p>Find the average slope of \(F(x) = x^3\) between \(2\) and \(2.1\), and between \(2\) and \(2.01\). Which number are they heading for, and what does the rule for powers say? Then use the fundamental theorem to find \(\int_0^2 3x^2\,dx\).</p>
	{#snippet hint()}<p>\(2.1^3 = 9.261\) and \(2.01^3 = 8.120601\).</p>{/snippet}
	{#snippet solution()}<p>The two slopes are \(1.261/0.1 = 12.61\) and \(0.120601/0.01 = 12.0601\). They are heading for \(12\), and the rule agrees: \(3x^2\) at \(x = 2\) is \(3\cdot4 = 12\). Since \(3x^2\) is the slope of \(x^3\), the integral is the rise of \(x^3\) from \(0\) to \(2\), which is \(2^3 - 0^3 = 8\).</p>{/snippet}
</Exercise>

<Exercise level={1} title="Predict the climb">
	<p>Let \(f(x, y) = x^2y + 3y\) be the height of a landscape. Find the slopes \(f_x\) and \(f_y\), and work them out at the point \((1, 2)\). By how much should the step \((0.1, 0.1)\) lift you? By how much does it really lift you?</p>
	{#snippet hint()}<p>For \(f_x\) treat \(y\) as a fixed number, for \(f_y\) treat \(x\) as one.</p>{/snippet}
	{#snippet solution()}<p>\(f_x = 2xy\), since \(3y\) does not change with \(x\), and \(f_y = x^2 + 3\). At \((1, 2)\) both are \(4\), so the prediction is \(4\cdot0.1 + 4\cdot0.1 = 0.8\). The true climb is \(f(1.1, 2.1) - f(1, 2) = (2.541 + 6.3) - 8 = 0.841\).</p>{/snippet}
</Exercise>


<Exercise level={1} title="Measuring arrows">
	<p>Let \(\alpha = dx - 2\,dy\). Compute \(\alpha(\mathbf u)\) for \(\mathbf u = (3, 1)\) and \(\alpha(\mathbf w)\) for \(\mathbf w = (2, 1)\). Draw the stack of lines for \(\alpha\), and check both answers by counting crossings. Which arrows does \(\alpha\) measure as zero?</p>
	{#snippet hint()}<p>\(dx\) reads the first component, \(dy\) the second; covectors are linear. The stack consists of the lines \(x - 2y = k\) for whole numbers \(k\).</p>{/snippet}
	{#snippet solution()}<p>\(\alpha(\mathbf u) = 3 - 2\cdot 1 = 1\) and \(\alpha(\mathbf w) = 2 - 2\cdot 1 = 0\). Drawn from \((0,0)\), the arrow \(\mathbf u\) starts on the line \(k = 0\) and ends on the line \(k = 1\): one step up the numbering. The arrow \(\mathbf w\) runs along the line \(x - 2y = 0\) and crosses nothing. In general \(\alpha(\mathbf v) = 0\) when \(v_1 = 2v_2\) and at no other time, that is, for the multiples of \((2, 1)\): the arrows parallel to the lines of the stack. Every nonzero covector on the plane has such a line of “invisible” arrows.</p>{/snippet}
</Exercise>

<Exercise level={1} title="Wedges are determinants">
	<p>Compute \((2\,dx + dy)\wedge(dx + 3\,dy)\). Then, with \(\alpha = 2\,dx + dy\), \(\beta = dx + 3\,dy\), \(\mathbf u = (1, 2)\) and \(\mathbf v = (2, 1)\), evaluate \((\alpha\wedge\beta)(\mathbf u, \mathbf v)\) directly from the definition and check that it agrees. Why is the answer negative?</p>
	{#snippet hint()}<p>Use \(dx\wedge dx = dy\wedge dy = 0\) and \(dy\wedge dx = -dx\wedge dy\), or the determinant rule \((a\,dx + b\,dy)\wedge(p\,dx + q\,dy) = (aq - bp)\,dx\wedge dy\).</p>{/snippet}
	{#snippet solution()}<p>Expanding, \(2\,dx\wedge dx + 6\,dx\wedge dy + dy\wedge dx + 3\,dy\wedge dy = 6\,dx\wedge dy - dx\wedge dy = 5\,dx\wedge dy\). Directly: \(\alpha(\mathbf u) = 4\), \(\alpha(\mathbf v) = 5\), \(\beta(\mathbf u) = 7\), \(\beta(\mathbf v) = 5\), so \((\alpha\wedge\beta)(\mathbf u,\mathbf v) = 4\cdot 5 - 7\cdot 5 = -15\). That matches \(5\,(dx\wedge dy)(\mathbf u, \mathbf v) = 5\,(1\cdot 1 - 2\cdot 2) = 5\cdot(-3)\). The sign is negative because the turn from \(\mathbf u = (1,2)\) to \(\mathbf v = (2,1)\) is clockwise: the parallelogram they span has area \(3\), and \(dx\wedge dy\) gives it the sign of its orientation.</p>{/snippet}
</Exercise>

<Exercise level={2} title="A test for being df">
	<p>Compute \(d\omega\) for \(\omega = xy^2\,dx + (x^2 + y)\,dy\) and for \(\eta = 2xy\,dx + x^2\,dy\). One of the two is \(df\) for some function \(f\). Which one, and what is \(f\)? Why can the other one not be?</p>
	{#snippet hint()}<p>Use \(d(P\,dx + Q\,dy) = (Q_x - P_y)\,dx\wedge dy\), and remember that \(d(df) = 0\).</p>{/snippet}
	{#snippet solution()}<p>For \(\omega\): \(P = xy^2\) and \(Q = x^2 + y\), so \(Q_x - P_y = 2x - 2xy\) and \(d\omega = 2x(1 - y)\,dx\wedge dy\). For \(\eta\): \(Q_x - P_y = 2x - 2x = 0\), so \(d\eta = 0\). In fact \(\eta = d(x^2 y)\), since \(d(x^2y) = 2xy\,dx + x^2\,dy\). The form \(\omega\) cannot be \(df\) for any \(f\): if it were, \(d\omega = d(df)\) would be \(0\), but \(d\omega\) is not zero (at the point \((1, 0)\), say).</p>{/snippet}
</Exercise>

<Exercise level={2} title="Twice is zero, by hand">
	<p>Let \(f(x, y) = x^3 y^2\). Compute \(df\), and then verify directly that \(d(df) = 0\).</p>
	{#snippet solution()}<p>\(df = 3x^2y^2\,dx + 2x^3y\,dy\). Then \(d(df) = \big(\tfrac{\partial}{\partial x}(2x^3y) - \tfrac{\partial}{\partial y}(3x^2y^2)\big)\,dx\wedge dy = (6x^2y - 6x^2y)\,dx\wedge dy = 0\).</p>{/snippet}
</Exercise>

<Exercise level={2} title="Green’s theorem on a square">
	<p>Let \(R = [0,1]\times[0,1]\) be the unit square with its anticlockwise boundary, and \(\omega = x\,dy\). Compute \(\oint_{\partial R}\omega\) edge by edge, and compare with \(\iint_R d\omega\). Then do the same for \(\omega = -y\,dx + x\,dy\).</p>
	{#snippet hint()}<p>Along a horizontal edge \(dy = 0\); along a vertical edge \(x\) is constant.</p>{/snippet}
	{#snippet solution()}<p>For \(\omega = x\,dy\): the bottom and top edges are horizontal, so \(dy = 0\) and they contribute nothing. The left edge has \(x = 0\), so it contributes nothing either. The right edge has \(x = 1\) and is walked upwards from \(y = 0\) to \(y = 1\), contributing \(\int_0^1 1\,dy = 1\). On the other side, \(d\omega = dx\wedge dy\), whose integral over the square is its area, \(1\). They agree.</p><p>For \(\omega = -y\,dx + x\,dy\): \(d\omega = 2\,dx\wedge dy\), so the area integral is \(2\). Along the edges: bottom (\(y = 0\), going right) gives \(0\); right (\(x = 1\), going up) gives \(\int_0^1 dy = 1\); top (\(y = 1\), going left, so \(x\) runs from \(1\) to \(0\) and every \(dx\) is negative) gives \(\int_1^0 -1\,dx = 1\); left (\(x = 0\)) gives \(0\). The total is \(2\).</p>{/snippet}
</Exercise>

<Exercise level={2} title="Area by walking round the edge">
	<p>Show that for a region \(R\) with anticlockwise boundary, \(\oint_{\partial R} x\,dy\), \(-\oint_{\partial R} y\,dx\) and \(\tfrac12\oint_{\partial R}(x\,dy - y\,dx)\) all equal the area of \(R\). Then find the area of the ellipse \(x^2/a^2 + y^2/b^2 \le 1\) (the unit disk, stretched \(a\) times in one direction and \(b\) times in the other) by walking once round its edge, \(x = a\cos t\), \(y = b\sin t\) for \(0 \le t \le 2\pi\).</p>
	{#snippet hint()}<p>Compute \(d\) of each form and use Stokes’ theorem. On the ellipse, the third form is the easiest.</p>{/snippet}
	{#snippet solution()}<p>\(d(x\,dy) = dx\wedge dy\) and \(d(-y\,dx) = -dy\wedge dx = dx\wedge dy\), so the third form, their average, also has \(d = dx\wedge dy\). By Stokes’ theorem each boundary integral equals \(\iint_R dx\wedge dy\), the area. On the ellipse, \(dx = -a\sin t\,dt\) and \(dy = b\cos t\,dt\), so \(x\,dy - y\,dx = (ab\cos^2 t + ab\sin^2 t)\,dt = ab\,dt\), and the area is \(\tfrac12\int_0^{2\pi} ab\,dt = \pi ab\). For \(a = b = r\) this is the area \(\pi r^2\) of a disk.</p>{/snippet}
</Exercise>

<Exercise level={2} title="Polar area">
	<p>Using \(\varphi^*(dx\wedge dy) = r\,dr\wedge d\theta\), compute the area of the annulus \(1 \le r \le 2\). Check your answer as a difference of two disk areas.</p>
	{#snippet solution()}<p>\(\int_0^{2\pi}\int_1^2 r\,dr\,d\theta = 2\pi\cdot\big(\tfrac{2^2}{2} - \tfrac{1^2}{2}\big) = 2\pi\cdot\tfrac{3}{2} = 3\pi\), which equals \(\pi\cdot 2^2 - \pi\cdot 1^2\).</p>{/snippet}
</Exercise>

<Exercise level={3} title="div curl = 0">
	<p>Let \(\mathbf F = (P, Q, R)\) be a smooth vector field in space. Using the formulas for curl and divergence, show directly that \(\operatorname{div}(\operatorname{curl}\mathbf F) = 0\). Which instance of \(d\circ d = 0\) is this?</p>
	{#snippet hint()}<p>\(\operatorname{curl}\mathbf F = (R_y - Q_z,\, P_z - R_x,\, Q_x - P_y)\). Take the \(x\)-derivative of the first component, and so on.</p>{/snippet}
	{#snippet solution()}<p>\(\operatorname{div}(\operatorname{curl}\mathbf F) = (R_y - Q_z)_x + (P_z - R_x)_y + (Q_x - P_y)_z = R_{yx} - Q_{zx} + P_{zy} - R_{xy} + Q_{xz} - P_{yz}\). The six terms cancel in pairs because mixed partial derivatives are equal. This is \(d(d\omega) = 0\) for the 1-form \(\omega = P\,dx + Q\,dy + R\,dz\): its \(d\) is the 2-form with the coefficients of \(\operatorname{curl}\mathbf F\), and \(d\) of that 2-form is \(\operatorname{div}(\operatorname{curl}\mathbf F)\,dx\wedge dy\wedge dz\).</p>{/snippet}
</Exercise>

<Exercise level={3} title="A closed form that refuses to be exact">
	<p>On the plane with the origin removed, let \(\omega = \dfrac{-y\,dx + x\,dy}{x^2 + y^2}\). Show that \(d\omega = 0\), and that \(\oint\omega = 2\pi\) around the unit circle. Explain why \(\omega\) cannot equal \(df\) for any smooth function \(f\) on the punctured plane.</p>
	{#snippet hint()}<p>With \(P = -y/(x^2+y^2)\) and \(Q = x/(x^2+y^2)\), compute \(Q_x\) and \(P_y\) with the quotient rule: the slope of \(q = u/v\) is \((u'v - uv')/v^2\). (It is the product rule in disguise: \(u = qv\) gives \(u' = q'v + qv'\), and you solve for \(q'\).) For the circle use \(x = \cos t\), \(y = \sin t\).</p>{/snippet}
	{#snippet solution()}<p>By the quotient rule, \(Q_x = \dfrac{(x^2+y^2) - x\cdot 2x}{(x^2+y^2)^2} = \dfrac{y^2 - x^2}{(x^2+y^2)^2}\) and \(P_y = \dfrac{-(x^2+y^2) + y\cdot 2y}{(x^2+y^2)^2} = \dfrac{y^2 - x^2}{(x^2+y^2)^2}\), so \(d\omega = (Q_x - P_y)\,dx\wedge dy = 0\). On the unit circle, \(x^2 + y^2 = 1\), \(dx = -\sin t\,dt\) and \(dy = \cos t\,dt\), so \(\omega = (\sin^2 t + \cos^2 t)\,dt = dt\), and \(\oint\omega = 2\pi\). If \(\omega\) were \(df\), the integral around any closed loop would be \(f(\text{end}) - f(\text{start}) = 0\). This is the form \(d\theta\) of Figure 4.3.11 and the vortex of Figure 4.3.3, and it will be the hero of <Ref to="cohomology/de-rham" />.</p>{/snippet}
</Exercise>

<h2 id="summary">Summary</h2>

<Recap>
	<ul>
		<li>The derivative is a rate and the integral a total. The fundamental theorem links them: the total of a derivative over an interval is the value at the end minus the value at the start, \(\int_a^b F'(x)\,dx = F(b) - F(a)\).</li>
		<li>A vector field puts an arrow at every point, and its line integrals measure work. Curl is circulation per unit area, divergence is outflow per unit area. Green’s, Stokes’ and the divergence theorem all say “derivative inside = original on the boundary”, because interior edges cancel.</li>
		<li>A covector is a linear measuring device for arrows, drawn as a stack of lines. A 1-form is a covector at every point, drawn as sheets. Line integrals count the sheets crossed, and \(\int_\gamma df = f(B) - f(A)\).</li>
		<li>The wedge product measures oriented area: \((dx\wedge dy)(\mathbf u, \mathbf v) = u_1v_2 - u_2v_1\). A \(k\)-form measures oriented \(k\)-dimensional pieces and is integrated over them.</li>
		<li>The exterior derivative \(d\) is gradient, curl and divergence in one. In the picture it marks where sheets end. It satisfies \(d\circ d = 0\), like \(\partial\circ\partial = 0\) and \(\delta\circ\delta = 0\).</li>
		<li>Forms travel backwards along maps (reversed arrows), and pullback commutes with \(d\), so forms and \(d\) make sense on manifolds.</li>
		<li>Stokes’ theorem \(\int_{\partial M}\omega = \int_M d\omega\) holds the classical theorems in one line, and says that \(d\) is the mirror image of \(\partial\) under integration.</li>
	</ul>
</Recap>

<h2 id="further-reading">Further reading</h2>

<FurtherReading
	items={[
		{
			title: 'Integration and the fundamental theorem of calculus (Essence of calculus, chapter 8)',
			author: 'Grant Sanderson (3Blue1Brown)',
			url: 'https://www.youtube.com/watch?v=rfG8ce4nNh0',
			note: 'An animated explanation of why adding up a rate gives a total, and why the area under a slope is a change in height: a second telling of the first section of this chapter, with motion. The rest of his Essence of calculus series fills in any calculus you want more of.',
			kind: 'video',
			free: true
		},
		{
			title: 'Divergence and curl: the language of Maxwell’s equations, fluid flow, and more',
			author: 'Grant Sanderson (3Blue1Brown)',
			url: 'https://www.youtube.com/watch?v=rB83DpBJQsE',
			note: 'Animated fluid flows that make divergence and curl visible, and a first look at how the two enter Maxwell’s equations. A good companion to Figure 4.3.3.',
			kind: 'video',
			free: true
		},
		{
			title: 'A Geometric Approach to Differential Forms',
			author: 'David Bachman',
			url: 'https://arxiv.org/abs/math/0306194',
			note: 'A gentle, picture-driven course in forms for students who know some multivariable calculus; the free draft of his Birkhäuser book.',
			kind: 'book',
			free: true
		},
		{
			title: 'A Visual Introduction to Differential Forms and Calculus on Manifolds',
			author: 'Jon Pierre Fortney',
			url: 'https://link.springer.com/book/10.1007/978-3-319-96992-3',
			note: 'Hundreds of figures; chapter 5 is devoted to visualising one-, two- and three-forms. The best next step after this chapter.',
			kind: 'book'
		},
		{
			title: 'Visual Differential Geometry and Forms',
			author: 'Tristan Needham',
			url: 'https://press.princeton.edu/books/paperback/9780691203706/visual-differential-geometry-and-forms',
			note: 'A lavishly drawn tour of curvature, whose last act is about forms, in the geometric spirit of this chapter.',
			kind: 'book'
		},
		{
			title: 'Discrete Differential Geometry: An Applied Introduction',
			author: 'Keenan Crane',
			url: 'https://www.cs.cmu.edu/~kmcrane/Projects/DDG/paper.pdf',
			note: 'Course notes that teach exterior calculus on triangle meshes, where forms literally become cochains and d becomes a transposed boundary matrix. Richly illustrated, with lecture slides and videos on the course website.',
			kind: 'notes',
			free: true
		},
		{
			title: 'Differential forms and integration',
			author: 'Terence Tao',
			url: 'https://www.math.ucla.edu/~tao/preprints/forms.pdf',
			note: 'A short essay (from the Princeton Companion to Mathematics) explaining forms as the things you integrate over oriented domains.',
			kind: 'paper',
			free: true
		},
		{
			title: 'On the Visualization of Differential Forms',
			author: 'Duarte Maia',
			url: 'https://math.uchicago.edu/~dmaia/documents/visualizing_diff_forms.pdf',
			note: 'Informal notes, based on a note by Dan Piponi, that draw forms as sheets whose ends are the exterior derivative, with Stokes’ theorem as counting. The idea behind Figure 4.3.11, worked out at length.',
			kind: 'notes',
			free: true
		},
		{
			title: 'Gravitation',
			author: 'Charles Misner, Kip Thorne and John Archibald Wheeler',
			url: 'https://press.princeton.edu/books/hardcover/9780691177793/gravitation',
			note: 'The physics classic (1973) that taught generations to draw a 1-form as a stack of surfaces and its value on an arrow as the number of surfaces pierced (chapter 2); chapter 4, “Electromagnetism and differential forms”, puts the pictures to work. Graduate-level physics, but the drawings repay browsing.',
			kind: 'book'
		},
		{
			title: 'Calculus on Manifolds',
			author: 'Michael Spivak',
			url: 'https://doi.org/10.1201/9780429501906',
			note: 'A famously compact rigorous treatment, culminating in Stokes’ theorem for chains; the source of this chapter’s epigraph.',
			kind: 'book'
		},
		{
			title: 'Differential Forms in Algebraic Topology',
			author: 'Raoul Bott and Loring Tu',
			url: 'https://link.springer.com/book/10.1007/978-1-4757-3951-0',
			note: 'The graduate classic that uses forms to do topology. Read it after the next chapter.',
			kind: 'book'
		}
	]}
/>
