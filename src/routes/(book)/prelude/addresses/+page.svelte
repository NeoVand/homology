<script lang="ts">
	import Epigraph from '$lib/components/prose/Epigraph.svelte';
	import Ahead from '$lib/components/prose/Ahead.svelte';
	import Recap from '$lib/components/prose/Recap.svelte';
	import Exercise from '$lib/components/prose/Exercise.svelte';
	import Figure from '$lib/components/prose/Figure.svelte';
	import Ref from '$lib/components/prose/Ref.svelte';
	import FurtherReading from '$lib/components/prose/FurtherReading.svelte';
	import History from '$lib/components/prose/History.svelte';
	import PlaneGame from '$lib/figures/prelude/addresses/PlaneGame.svelte';
	import PicturePoint from '$lib/figures/prelude/addresses/PicturePoint.svelte';
	import WalkSum from '$lib/figures/prelude/addresses/WalkSum.svelte';
	import PointTest from '$lib/figures/prelude/addresses/PointTest.svelte';
	import SliceLab from '$lib/figures/prelude/addresses/SliceLab.svelte';
	import GraphLab from '$lib/figures/prelude/addresses/GraphLab.svelte';
	import TriangleWalk from '$lib/figures/prelude/addresses/TriangleWalk.svelte';

	const reading = [
		{
			title: 'The Method of Coordinates',
			author: 'I. M. Gelfand, E. G. Glagoleva and A. A. Kirillov',
			url: 'https://link.springer.com/book/9780817635336',
			note: 'Seventy-odd pages that begin with a point on a line and end with a cube in four dimensions, which you will find you can calculate with. Written for school pupils, and loved by everybody else.',
			kind: 'book' as const
		},
		{
			title: 'Graphing calculator',
			author: 'Desmos',
			url: 'https://www.desmos.com/calculator',
			note: 'Type an equation and see its shape at once. Try the ones from this chapter, then change a number and watch what happens.',
			kind: 'interactive' as const,
			free: true
		}
	];
</script>

<Epigraph author="René Descartes" source="The Geometry (1637), translated by D. E. Smith and M. L. Latham">…we first suppose the solution already effected, and give names to all the lines that seem needful for its construction, to those that are unknown as well as to those that are known.</Epigraph>

<p class="lead">
	Somewhere in front of you there are a great many points, and one of them is gold. You are on the telephone, and you want to tell a friend
	which one you mean. “The one on the left” will not do, and “the one next to the other one” is no better. How do you say exactly where a
	point is? It takes less than one might think: two lines on which you have agreed beforehand, and two numbers.
</p>

<p>
	So far, in <Ref to="prelude/toolkit" /> and <Ref to="prelude/remainders" />, our numbers have counted and calculated. In this chapter
	they learn to say <em>where</em>. The journey cannot do without it, for nobody can calculate with a shape as long as it is only a
	drawing. Once every point has an address, a shape can be written down.
</p>

<Ahead>
	<p>
		The shapes of this book will arrive as <strong>equations</strong>: a circle, a sphere and the surface of a ring are the points that pass a
		test. But an address also depends on lines that we have drawn ourselves. So of everything we calculate we shall have to ask: does it belong to
		the shape, or only to our lines? What belongs to the shape is an <strong>invariant</strong>, and one such number is waiting at the
		end of this chapter.
	</p>
</Ahead>

<!-- ─────────────────────────────────────────────────────────────────── -->
<h2 id="coordinates">Two lines and two numbers</h2>

<p>
	We know the number line. Lay a second one across the first, at a right angle, so that they cross at their zeros. Now every point of the sheet has an
	address made of two numbers. To get to \((3,2)\), start at the crossing, go \(3\) steps to the right, then \(2\) steps up. The two numbers
	are the <dfn>coordinates</dfn> of the point, usually called \(x\) and \(y\); the two lines are the <dfn>axes</dfn>, and the
	crossing \((0,0)\) is the <dfn>origin</dfn>. Negative numbers mean left and down.
</p>

<Figure title="Across, then up" hint="Drag the point · swap its two numbers · let it fly · move the lines" num="0.4.1">
	<PlaneGame />
	{#snippet caption()}
		Every point has one address, and every address belongs to one point. The order matters: \((3,2)\) and \((2,3)\) are two
		different places. The third number of a point in space is its height above the sheet.
	{/snippet}
</Figure>

<p id="other-lines">
	The points were there before the lines. Where we put the origin and which way the axes run was our own choice, and somebody who chooses
	otherwise gives the same points other addresses. In the last picture of the figure you can be that somebody. Keep it in mind: an address
	says as much about the lines as about the point, and what is true of a shape itself must not depend on them.
</p>

<p id="dimension">
	For a point in the room we need a third number, its height above the floor: \((3,2,5)\). One number for a line, two for a sheet, three
	for space. That is the first meaning of the word <em>dimension</em>: how many numbers it takes to say where you are. Nothing stops us
	from writing down four numbers, or a hundred. Nobody can picture the space they live in, but the addresses work exactly as before, and
	we can calculate with them.
</p>

<Figure title="A picture is one point" hint="Drag a tile brighter or darker · then try more tiles" num="0.4.2">
	<PicturePoint />
	{#snippet caption()}
		As many numbers as tiles, in a fixed order: that is an address, and the picture is the point that lives there. The portrait is that of
		Descartes, \(28\) tiles across and \(28\) down.
	{/snippet}
</Figure>

<p id="adding-points">
	What can an address do that “over there” cannot? One can calculate with it, place by place. \((3,1)+(-1,2) = (2,3)\): add the first numbers, add the second numbers. This is walking again.
	Go \(3\) across and \(1\) up, then \(1\) back and \(2\) up, and you stand at \((2,3)\). It is often better to think of such a pair as an arrow, a walk
	that can begin anywhere. And \(2\cdot(3,1) = (6,2)\) is the same walk done twice.
</p>

<p id="from-a-to-b">
	So how do we walk in a straight line from a point \(a\) to a point \(b\)? The whole way is the arrow \(b-a\). Start at \(a\) and go a
	fraction \(t\) of it:
</p>

\[ a + t(b-a) = (1-t)\,a + t\,b . \]

<p>
	At \(t = 0\) you are at \(a\), at \(t = 1\) at \(b\), and at \(t = \frac12\) half-way between them. Both forms are the same, as opening the bracket
	shows. The second one reads as a mixture: so much of \(a\), so much of \(b\), and the two shares add up to \(1\). While \(t\) runs
	from \(0\) to \(1\) you walk along the piece between the two points; if \(t\) may be any number, you get the whole line through them. Think of
	\(t\) as a clock. Put \(1-t\) in its place, and the walk runs backwards. Put \(2t\), and it runs at double speed.
</p>

<Figure title="Walks that add up and mix" hint="Drag the tips · then move t from a to b" num="0.4.3">
	<WalkSum />
	{#snippet caption()}
		First two walks and their sum, in either order. Then the way from \(a\) to \(b\), where the row of beads shows how much of each is in the
		mixture. Last the same recipe for two portraits, Descartes and Leibniz, each of them a single point.
	{/snippet}
</Figure>

<h3 id="equations-as-shapes">An equation can be a shape</h3>

<p>
	An address can do one more thing. We can put it into an equation, and here the letters of <Ref to="prelude/toolkit" hash="equations" /> meet the points.
	Take the equation \(x^2+y^2 = 4\) and put a question to every point of the sheet: if I put in
	your two coordinates, does it come out right? The point \((2,0)\) says yes, since \(4+0 = 4\). The point \((1,1)\) says no, since
	\(1+1\) is only \(2\). Ask enough points, and those that said yes begin to draw something.
</p>

<Figure title="A question to every point" hint="Drag the point and try many places · then ask them all" num="0.4.4">
	<PointTest />
	{#snippet caption()}
		Gold: the two sides agree. Blue: the left side is too small. Rose: it is too large. The points that pass the test make up the shape of the
		equation, and it runs where the two colours meet.
	{/snippet}
</Figure>

<p>
	The points that pass are a circle of radius \(2\). (Why it is just a circle is a matter of distances, and that is the next chapter.) So an equation
	is a test, and its shape is the collection of all points that pass it. The equation \(x+y = 10\) had <Ref to="prelude/toolkit" hash="two-unknowns">more solutions than one can write down</Ref>.
	Now we see all of them at once: they form a straight line. The equation \(y = 0\) is passed by the points of the level axis, all of them and no others. With
	\(\le\) in place of \(=\) we get filled shapes: \(x^2+y^2\le4\) is the whole disk.
</p>

<p>
	The last equation in the figure is much harder to picture. But a question is still easy to ask. Take the point \(\left(\frac32,\frac32\right)\). On the left
	stands \(\frac{27}{8}+\frac{27}{8}\), on the right \(3\cdot\frac32\cdot\frac32\), and both are \(\frac{27}{4}\). It is the tip of a leaf.
</p>

<History title="The flower that was not there">
	<p>
		In 1638 a new way of finding tangents, the straight lines that touch a curve, reached René Descartes in a letter. It came from Pierre de Fermat, and
		Descartes did not think much of it. He sent back a curve on which it was sure to fail: \(x^3+y^3 = 3axy\), for us with \(a = 1\).
		Fermat found its tangents without any trouble.
	</p>
	<p>
		And Descartes, who had just taught the world that an equation is a shape, had got this shape wrong. He knew the leaf, and he believed that it grew in all four quarters of the
		sheet, like the petals of a flower. Ask the points of the quarter where both numbers are negative. There the left side is negative and the right side is
		positive. Not one of them says yes.
	</p>
</History>

<p id="slices">
	In space we ask points with three coordinates. \(z = 0\) is the floor, and \(x^2+y^2+z^2 = 4\) is a sphere. When you meet an equation
	that you cannot picture, cut it into slices. What is \(x^2+y^2 = z^2\)? At height \(z = 1\) it says \(x^2+y^2 = 1\), a circle of
	radius \(1\). At height \(2\) it is a circle of radius \(2\), at height \(0\) a single point, and below the floor the circles grow
	again. So these are two ice-cream cones, tip to tip.
</p>

<Figure title="One slice at a time" hint="Move the sheet up and down · then tilt it" num="0.4.5">
	<SliceLab />
	{#snippet caption()}
		Each height gives one circle, and all the circles together are the surface. A sheet may also cut the cones at an angle. Next to it you see the curve of the cut
		straight on.
	{/snippet}
</Figure>

<p id="conics">
	Nobody says that a slice has to be level. Tilt the sheet a little, and the circle becomes an <dfn>ellipse</dfn>. Tilt it exactly as much as
	the side of the cone, and the curve never comes round again: a <dfn>parabola</dfn>, the shape of \(y = x^2\). Tilt it more, and the sheet
	meets the other cone as well. That curve has two pieces, and it is called a <dfn>hyperbola</dfn>.
</p>

<p>
	Apollonius of Perga wrote eight books about these three curves some two hundred years before our calendar begins, long before anybody had a use for
	them. Eighteen hundred years later Kepler found that the planets go round the sun on ellipses, and Galileo that a ball, once thrown,
	flies along a parabola. For a hyperbola you need only a lamp with a round shade next to a wall.
</p>

<h3 id="graphs">Drawing a rule</h3>

<p>
	In many equations \(y\) stands alone on one side, as in \(y = x^2\). Such an equation is a recipe: you choose \(x\), and it tells you \(y\). A rule that makes one number out of another is called a <dfn>function</dfn>, and it gets a letter too. If \(f\) is the rule “square it”, we write
	\(f(x) = x^2\), read “\(f\) of \(x\)”. Then \(f(3) = 9\), and \(f(x+1) = (x+1)^2\): whatever stands between the brackets goes wherever \(x\) stood. Here
	the brackets do not multiply anything. A rule may need two numbers, like \(g(x,y) = x+2y\), where \(g(1,3) = 7\). And it may
	treat different numbers differently:
</p>

\[ |x| = \begin{cases} x & \text{if } x\ge0,\\ -x & \text{if } x\lt0. \end{cases} \]

<p>
	Functions have a chapter to themselves, <Ref to="foundations/sets-and-functions" />. For now we want to look at them. Above each
	number \(x\) of the level axis mark the point at height \(f(x)\). All these points together are the <dfn>graph</dfn> of the function,
	the shape of the equation \(y = f(x)\). A rule for two numbers \(x\) and \(y\) gives a height above every point of a sheet, and its graph is a whole
	landscape. You can make one rise out of its map in <Ref to="cohomology/cochains" hash="fig-trail-map" />.
</p>

<p id="slope">
	The graph of \(f(x) = ax+b\) is a straight line. At \(x = 0\) it has the height \(b\), and with each step to the right it climbs by \(a\).
	That number \(a\) is its <dfn>slope</dfn>. Positive means uphill, negative downhill, \(0\) level. If you know two points of a line, you
	know its slope: divide how much it climbed by how far it went. If a train has gone \(80\) kilometres after one hour and \(240\) after three, the graph of
	its journey has the slope \(\frac{240-80}{3-1} = 80\), and that is its speed.
</p>

<Figure title="Rules and their graphs" hint="Choose a rule · drag x · then take the train" num="0.4.6">
	<GraphLab />
	{#snippet caption()}
		Start at \(x\) on the level axis, go up to the curve, then across: there stands \(f(x)\). For a straight line the little stair
		shows the slope, how much it climbs for one step to the right. The train writes its graph while it runs: the hours to the right, the kilometres up. The rule \(\sqrt x\) asks which number has the square \(x\), so \(\sqrt9 = 3\); we shall need it in the next chapter.
	{/snippet}
</Figure>

<!-- ─────────────────────────────────────────────────────────────────── -->
<h2 id="angles">Another kind of address</h2>

<p>
	If you stand in the middle of a field and want to show somebody a tree, you will hardly say “thirty steps east and forty north”. You point. That way, you say, and so far. How far is a question
	for the next chapter. The other half, which way, is an angle. An <dfn>angle</dfn> is a turn. Turn right round once, until you face the way you did at the start, and you have turned by \(360\)
	degrees, \(360^\circ\). (Why \(360\)? The astronomers of Babylon divided the circle that way. After their Revolution the French tried to make it \(400\). It did not catch on.) Half
	a turn is \(180^\circ\), and you look straight back. A quarter turn is \(90^\circ\), a <dfn>right angle</dfn>, and two lines that meet
	at a right angle are <dfn>perpendicular</dfn>. An angle smaller than a right angle is <dfn>acute</dfn>, one between \(90^\circ\) and
	\(180^\circ\) is <dfn>obtuse</dfn>.
</p>

<p>
	For a pendulum an angle is all the address it needs, because it swings on a circle and never leaves it. Two pendulums need two angles, and in <Ref to="topology/manifolds" /> these two angles
	will make a whole surface.
</p>

<p>
	Now to the question from the beginning. Draw the lines differently, and all addresses change. Is there a number that belongs to a shape itself, whatever lines
	we have drawn? Here is one. Walk once round a triangle, along its edges. At each corner you turn a little. When you are back where you started, facing the
	way you did at first, how much have you turned altogether?
</p>

<Figure title="Turns" hint="Turn the hand · then walk round the triangle and drag its corners" num="0.4.7">
	<TriangleWalk />
	{#snippet caption()}
		A turn opens an angle. Whatever the triangle, the three turns on the way round make one whole turn, \(360^\circ\). The turn at a corner and
		the angle inside it make half a turn. So the three angles inside make \(3\cdot180^\circ-360^\circ = 180^\circ\), and side by side they fill a straight line.
		And if a figure with any number of corners shrinks to a point, only its turns are left, and they go once round that point.
	{/snippet}
</Figure>

<p>
	You have turned right round once, whatever the triangle looks like: \(360^\circ\). At each corner the turn and the angle inside add up to a straight line, \(180^\circ\). Three corners
	make \(540^\circ\), and \(360^\circ\) of them are turns, so the angles inside a triangle add up to \(540^\circ-360^\circ = 180^\circ\), always. If the
	three are equal, each is \(60^\circ\).
</p>

<p id="polygons">
	A shape with straight sides is called a <dfn>polygon</dfn>. The same walk goes round any polygon with \(k\) corners, as long as it has no dents. How far
	do you turn now? Let the polygon shrink (the last view in the figure shows it). It gets smaller and smaller, but every side keeps its direction, and so every turn stays as large as it was. In the end
	the polygon is only a point, and all that is left are its turns, side by side around that point. Together they are one whole turn, however many corners there were. So the turns
	add up to \(360^\circ\), and the angles inside add up to \(k\cdot180^\circ-360^\circ = (k-2)\cdot180^\circ\). For four corners that is \(360^\circ\), for five \(540^\circ\). A polygon is <dfn>regular</dfn> when all its sides are
	equal and all its angles are equal, and then each angle is the \(k\)th part of this. In a regular pentagon each is \(108^\circ\).
</p>

<p>
	So there is something that all triangles have in common, the slim ones and the wide ones, wherever they lie and whichever way the axes run. Keep this walk in mind.
	On a flat sheet it always comes to one whole turn. On the skin of an orange it does not, and what is missing
	tells you how curved the orange is. That is where <Ref to="cohomology/characteristic-classes" /> will take it.
</p>

<p>
	In the bag we now have an address for every point, and an equation for many a shape. But look at two addresses, \((1,2)\) and \((5,5)\). From the first point to the second it is
	four steps across and three steps up. How far is it if you go straight? The addresses do not say, at least not at first sight. They know it, though, and in <Ref to="prelude/distance" /> we
	make them tell us.
</p>

<h2 id="exercises">Exercises</h2>

<Exercise level={1} title="A line through two points">
	<p>A straight line runs through \((1,2)\) and \((3,8)\). What is its slope? At what height does it cross the upright axis? Write down its equation.</p>
	{#snippet solution()}
		<p>
			It climbs \(8-2 = 6\) while it goes \(3-1 = 2\) across, so the slope is \(3\). One step to the left of \((1,2)\) it is \(3\) lower, at height \(-1\). So \(y = 3x-1\). Check the
			second point: \(3\cdot3-1 = 8\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Which shape?">
	<p>What do the points look like that pass each test? Make a sketch.</p>
	<ol type="a">
		<li>\(x = 2\), in the plane</li>
		<li>\((x-1)^2+y^2 = 9\)</li>
		<li>\(xy = 0\)</li>
		<li>\(x^2+y^2 = 1\), in space</li>
	</ol>
	{#snippet hint()}
		<p>For (c): when is a product \(0\)? For (d): cut at a height \(z\). Does the test say anything about \(z\)?</p>
	{/snippet}
	{#snippet solution()}
		<ol type="a">
			<li>An upright line, two steps to the right of the origin.</li>
			<li>
				A point passes this test when its neighbour one step to the left passes \(x^2+y^2 = 9\). So it is a circle of radius \(3\), moved one step to the right, with the centre
				\((1,0)\).
			</li>
			<li>A product is \(0\) when one factor is: \(x = 0\) or \(y = 0\). These are both axes together, a cross.</li>
			<li>The same circle at every height, so a pipe without ends, a cylinder.</li>
		</ol>
	{/snippet}
</Exercise>

<Exercise level={2} title="Where the diagonals cross">
	<p>
		(a) You walk in a straight line from \(a = (2,1)\) to \(b = (8,5)\). Where are you after a quarter of the way, and where after half of it? (b) The points \((0,0)\), \(a\), \(a+b\) and \(b\)
		are the corners of a parallelogram, whatever \(a\) and \(b\) are. Show that its two diagonals cut each other in half.
	</p>
	{#snippet hint()}
		<p>For (b): where is the middle of each diagonal?</p>
	{/snippet}
	{#snippet solution()}
		<p>
			(a) \(\frac34(2,1)+\frac14(8,5) = \left(\frac72, 2\right)\), and half-way \(\frac12(2,1)+\frac12(8,5) = (5,3)\). (b) One diagonal goes from \((0,0)\) to \(a+b\), and its middle is \(\frac12(a+b)\). The other
			goes from \(a\) to \(b\), and its middle is \(\frac12a+\frac12b\). That is the same point.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Tiling a floor">
	<p>
		At a corner where tiles meet, their angles must add up to \(360^\circ\). Which regular polygons can cover a floor, if all tiles are to be alike and to meet corner to corner?
	</p>
	{#snippet hint()}
		<p>Work out the angle of a regular polygon with \(3, 4, 5, 6\) corners. How many of them fit round a point? What about \(7\) corners and more?</p>
	{/snippet}
	{#snippet solution()}
		<p>
			The angles are \(60^\circ\), \(90^\circ\), \(108^\circ\) and \(120^\circ\). Six triangles, four squares and three hexagons make
			\(360^\circ\); pentagons do not fit, for \(360\) is not a multiple of \(108\). With seven corners or more the angle is larger than \(120^\circ\) and smaller than
			\(180^\circ\), so three are too many and two are not enough. There are only the three. If you leave a gap and close it by folding, you leave the plane,
			and that is how solids are made: see <Ref to="topology/euler-characteristic" />.
		</p>
	{/snippet}
</Exercise>

<h2 id="summary">Summary</h2>

<Recap>
	<ul>
		<li>
			A point is a list of numbers, and the list depends on the lines we have drawn. How many numbers it takes is the dimension. A picture is one point in a space with as many
			dimensions as it has tiles.
		</li>
		<li>
			Addresses are added and multiplied place by place. \((1-t)a+tb\) walks from \(a\) to \(b\) while \(t\) runs from \(0\) to \(1\).
		</li>
		<li>
			An equation is a test that some points pass: its shape. If you cannot picture it, cut it into slices. The graph of a function \(f\) is the shape of \(y = f(x)\), and the slope of a
			line is how much it climbs in one step.
		</li>
		<li>
			An angle is a turn. Walking round a triangle turns you by \(360^\circ\), whatever the triangle and whatever the axes, so its angles add up to \(180^\circ\).
		</li>
	</ul>
</Recap>

<h2 id="further-reading">Further reading</h2>

<FurtherReading items={reading} />
