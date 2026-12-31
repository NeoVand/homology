<script lang="ts">
	import Epigraph from '$lib/components/prose/Epigraph.svelte';
	import Ahead from '$lib/components/prose/Ahead.svelte';
	import Example from '$lib/components/prose/Example.svelte';
	import Theorem from '$lib/components/prose/Theorem.svelte';
	import Proof from '$lib/components/prose/Proof.svelte';
	import KeyIdea from '$lib/components/prose/KeyIdea.svelte';
	import Remark from '$lib/components/prose/Remark.svelte';
	import Recap from '$lib/components/prose/Recap.svelte';
	import Exercise from '$lib/components/prose/Exercise.svelte';
	import Figure from '$lib/components/prose/Figure.svelte';
	import Ref from '$lib/components/prose/Ref.svelte';
	import Term from '$lib/components/prose/Term.svelte';
	import FurtherReading from '$lib/components/prose/FurtherReading.svelte';
	import Cite from '$lib/components/prose/Cite.svelte';
	import History from '$lib/components/prose/History.svelte';
	import PythagorasProof from '$lib/figures/prelude/distance/PythagorasProof.svelte';
	import TaxiBird from '$lib/figures/prelude/distance/TaxiBird.svelte';
	import ThreeRulers from '$lib/figures/prelude/distance/ThreeRulers.svelte';
	import TwoAddresses from '$lib/figures/prelude/distance/TwoAddresses.svelte';
	import BoxDiagonal from '$lib/figures/prelude/distance/BoxDiagonal.svelte';
	import TwelveKnots from '$lib/figures/prelude/distance/TwelveKnots.svelte';
	import TwoPictures from '$lib/figures/prelude/distance/TwoPictures.svelte';
	import ShadowOfACloud from '$lib/figures/prelude/distance/ShadowOfACloud.svelte';
	import HiddenRing from '$lib/figures/prelude/distance/HiddenRing.svelte';

	const reading = [
		{
			title: 'Pythagorean Theorem',
			author: 'Alexander Bogomolny, Cut the Knot',
			url: 'https://www.cut-the-knot.org/pythagoras/',
			note: 'More than a hundred proofs of the theorem you prove here by pushing triangles about. Look for ours, then for the one you like best.',
			kind: 'web' as const,
			free: true
		},
		{
			title: 'The Pythagorean Theorem: A 4,000-Year History',
			author: 'Eli Maor',
			url: 'https://press.princeton.edu/books/paperback/9780691196886/the-pythagorean-theorem',
			note: 'From the clay tablets of Babylonia to spaces that nobody can see: the whole life of one sentence about three squares, told for people who like stories as much as formulas.',
			kind: 'book' as const
		}
	];
</script>

<Epigraph author="Johannes Kepler" source="quoted in Karl Fink, A Brief History of Mathematics (1903)">Geometry has two great treasures: one is the theorem of Pythagoras…</Epigraph>

<p class="lead">
	You are standing on one corner of a town, and you want to get to another: four blocks across and three blocks up. A taxi has to stay on the streets, so it drives
	seven blocks. A bird flies straight over the roofs. How far is it for the bird?
</p>

<p>
	At the end of <Ref to="prelude/addresses" /> we asked the same thing in other words: how far is it from \((1,2)\) to \((5,5)\)? On the number line that would be easy, for there the
	distance between two numbers is <Ref to="prelude/toolkit" hash="absolute-value">the size of their difference</Ref>. In the plane we have two differences, \(4\) and \(3\), and they point in two directions. How do
	two numbers become one distance?
</p>

<p>
	And why should we pack a ruler at all? In topology a shape may be stretched as much as you like, and no measurement survives that. But a shape often reaches us as nothing but a cloud of points.
	Before you can see a shape in it, you have to know which points are neighbours, and that is a question about distances. At the end of this chapter distances alone will show us a
	ring that nobody has drawn.
</p>

<Ahead>
	<p>
		In <Ref to="topology/spaces" /> we take up the three rules that every <strong>distance</strong> has to keep, and ask how much of a distance one can throw away and still speak of a shape. And
		in <Ref to="homology/persistence" /> clouds of points are the whole subject; the last section of this chapter is a first look at it.
	</p>
</Ahead>

<!-- ─────────────────────────────────────────────────────────────────── -->
<h2 id="pythagoras">The bird’s way</h2>

<p>
	The way across, the way up and the way of the bird form a triangle, and where the first two meet there is a right angle. We know the two short sides and are looking for the long one, opposite the
	right angle. The trick is to compare not the sides but the squares that stand on them. On the side of length \(3\) stands a square of nine tiles, on the side of length \(4\) one of sixteen.
	Pour all of them into the square on the long side and they fill it exactly. That makes twenty-five tiles, five rows of five. So the long side is \(5\). Where the taxi drives seven blocks, the
	bird flies five.
</p>

<Theorem title="Pythagoras" id="thm-pythagoras">
	<p>
		In a triangle with a right angle, let \(a\) and \(b\) be the sides at the right angle and \(c\) the side opposite. Then
		\(a^2+b^2 = c^2\).
	</p>
</Theorem>

<p>
	But we have counted tiles for a single triangle. In most triangles the sides are no whole numbers, and there are no tiles to count. Why should the theorem be true for all of them? The second
	picture shows the reason, and it never asks how long the sides are.
</p>

<Figure title="One theorem, many proofs" hint="Pour the tiles · push the triangles · cut the frame in half" num="0.5.1">
	<PythagorasProof />
	{#snippet caption()}
		Nine tiles and sixteen fill the square of twenty-five. Four copies of one triangle in a square frame of side \(a+b\) first leave a tilted square free, with
		area \(c^2\), and then two squares, \(a^2\) and \(b^2\). Half of that frame is a proof as well. The last picture shows ten proofs, for a triangle whose
		shape you choose.
	{/snippet}
</Figure>

<Proof>
	<p>
		Put four copies of the triangle into a square frame of side \(a+b\), one in each corner, as in the second picture. The space they leave free has
		four sides of length \(c\). Its corners are right angles, too: at such a corner two acute angles of the triangle and the corner itself make up
		a straight line, and the two acute angles add up to \(180^\circ-90^\circ = 90^\circ\), so \(90^\circ\) is left. The free space is a square, and
		its area is \(c^2\).
	</p>
	<p>
		Now slide the triangles together in pairs. The free space consists of two squares, with areas \(a^2\) and \(b^2\). The frame is the
		same and the triangles are the same, so the free space is as large as before: \(a^2+b^2 = c^2\).
	</p>
</Proof>

<History title="A proof from the House of Representatives" people="garfield">
	<p>
		In 1876 James Garfield, who sat in the American Congress for Ohio, found a proof of his own. Half of the frame was enough for him: the third picture above. The
		journal that printed it on 1 April remarked that here was something on which the members of both houses could unite “without distinction of party”
		<Cite k="kolpas2016" />. Five years later he was president of the United States. Hardly any theorem has been proved so often: a collection from 1940 has about 370 proofs <Cite k="loomis1940" />.
	</p>
</History>

<p id="areas">
	To check Garfield’s proof you need the area of his half frame, and since we shall need a few areas later as well, here they are. A rectangle with sides \(a\) and \(b\) has the area \(ab\). Cut a
	triangle off one end of a slanted rectangle, a <dfn>parallelogram</dfn>, push it across to the other end, and you have an upright rectangle: so its area is base times height. A triangle is half a
	parallelogram, \(\frac12\cdot\text{base}\cdot\text{height}\). And if only two of the four sides are parallel, as in Garfield’s picture (this is a <dfn>trapezium</dfn>), take the average of those
	two and multiply it by the height. If all lengths of a shape are doubled, its area becomes four times as large, because it doubles in two directions.
</p>

<h3 id="roots">From a square back to its side</h3>

<p>
	The theorem tells us \(c^2\), and we want \(c\). Going back from the area of a square to its side is taking the <dfn>square root</dfn>: \(\sqrt{25} = 5\), because \(5^2 = 25\) and \(5\) is not
	negative. That last bit matters. There are two numbers whose square is \(25\), and the sign \(\sqrt{\phantom9}\) always means the one that is not negative. So the equation \(x^2 = 25\) has two
	solutions, \(x = \pm5\), and \(\sqrt{x^2}\) is \(|x|\). Of a negative number there is no square root, at least not on the number line. The same can be done for cubes, and there no sign is a problem:
	\(\sqrt[3]{8} = 2\) and \(\sqrt[3]{-8} = -2\).
</p>

<p id="root-rules">
	Roots and products get along, \(\sqrt{ab} = \sqrt a\cdot\sqrt b\), so \(\sqrt{12} = \sqrt4\cdot\sqrt3 = 2\sqrt3\). Roots and sums do not, and our two travellers know it: \(\sqrt{16}+\sqrt9 = 4+3 = 7\)
	is the taxi, and \(\sqrt{16+9} = \sqrt{25} = 5\) is the bird.
</p>

<p id="decimals">
	Five was a stroke of luck. Take the simplest square there is, one wide and one high, and go from corner to corner: \(c^2 = 1+1 = 2\). What is \(\sqrt2\)? \(1.4^2 = 1.96\) is too small and
	\(1.5^2 = 2.25\) too big. \(1.41^2 = 1.9881\), \(1.42^2 = 2.0164\). We can go on like this as long as we like, and get \(\sqrt2 = 1.41421356\dots\), a decimal that never ends. That is nothing to
	be afraid of: \(\frac13 = 0.333\dots\) never ends either. Every point of the number line has such an address, and every such address is a point of the line. But the digits of \(\sqrt2\) never
	settle into a repeating pattern, for \(\sqrt2\) is not a fraction at all. In <Ref to="prelude/proofs" hash="thm-sqrt2" /> we prove it.
</p>

<p>
	People have lived with this number for a long time. On a clay tablet from Babylonia, small enough to hold in one hand, a pupil has drawn a square with its diagonals and written \(\sqrt2\) beside
	one of them, right to five decimal places. That was more than a thousand years before Pythagoras <Cite k="fowler-robson1998" />.
</p>

<Example title="The height of a triangle with equal sides" id="ex-equilateral">
	<p>
		Take a triangle whose three sides all have length \(1\). Its height cuts it into two halves with a right angle. The longest side of each half is
		\(1\), one short side is \(\frac12\), and the height \(h\) is the other: \(h^2 = 1-\frac14 = \frac34\), so \(h = \frac{\sqrt3}{2}\approx0.87\). This number turns up wherever there are such triangles.
	</p>
	<p>
		The centre of the triangle is the average of its corners: add the three addresses and divide by \(3\). Two of the corners have height \(0\) and one has height \(h\), so the centre is at height \(\frac h3\), which is two thirds of the way down from the top.
	</p>
</Example>

<!-- ─────────────────────────────────────────────────────────────────── -->
<h2 id="taxi">The taxi that turns more and more</h2>

<p>
	There is something about that taxi that should bother us. Let it turn more often: a bit across, a bit up, a bit across again. The more often it turns, the closer it keeps to the line of the bird,
	and in the end nobody can tell the two apart. So should its seven blocks not slowly turn into five?
</p>

<Figure title="How far is it for a bird?" hint="Drag the corner · let them go · then lay out the stairs" num="0.5.2">
	<TaxiBird />
	{#snippet caption()}
		Both are equally fast, and the bird is there first. Below the second button the taxi takes a flight of stairs, and with every push of the slider there are twice as many steps. Lay their pieces side by
		side, and then come closer and look at a single step.
	{/snippet}
</Figure>

<p>
	Add up what the taxi drives. Take all the pieces that go across and let them drop to the ground (the figure has a button for it). Side by side they are four blocks long, however short each of them is, because in
	the end the taxi has to get four blocks over. And all the pieces that go up make three. You can cut them as small as you like, and their sum does not change. It is seven, every time.
</p>

<p>
	Then there is a detour of two whole blocks in a line that looks straight. Where does it hide? In the steps. Look at a single one: across, up, and the short way in between. That is our triangle
	again, \(4\) to \(3\) to \(5\), only smaller. If you double the number of steps, each detour is half as long, but there are twice as many of them, and together they are always the same two
	blocks.
</p>

<p>
	And that is why seven never turns into five. The taxi knows only two directions, across and up. It may switch between them as often as it likes, but four blocks across still have to be driven across, and three blocks up
	still have to be driven up. Being close to the line of the bird is no help. To be as short as the bird’s way, the taxi would have to go the way the bird goes, and it never does, not for a single moment.
</p>

<p>
	So <em>close</em> is not the same as <em>equally long</em>. “Close” asks where you are, “long” asks which way you are going. This is worth
	remembering in a subject where things are bent and stretched all the time: a curve can stay as close to another as you please and still be much longer.
</p>

<h3 id="rulers">Seven, five or four?</h3>

<p>
	So what is the right answer now, seven or five? Both of them. They are two ways to measure. What the bird measures is called the <strong>Euclidean distance</strong>, after Euclid. What the taxi measures
	is called the <strong>Manhattan distance</strong>, because in Manhattan the streets cross at right angles and nobody drives through the houses. For this one you need no squares and no root. It is simply
	\(4+3\).
</p>

<p>
	And there are more. Put a king on a chessboard, and send him four squares across and three squares up. He may step onto any square that touches his own, even at a corner. So he takes three steps at a slant
	and one more straight on, and after four steps he is there. Between the same two places it is seven for the taxi, five for the bird, and four for the king.
</p>

<Figure title="Three ways to measure" hint="Choose who goes · drag the goal · then let them all go" num="0.5.3">
	<ThreeRulers />
	{#snippet caption()}
		The coloured line runs through everything that is just as far from the middle as the goal. Choose somebody else, and the two places stay the same, but the number and the line do not. Press play, and
		they all set out together in every direction, and you see how the line comes about.
	{/snippet}
</Figure>

<p>
	Let them all go equally far, in every direction. The birds end up on a circle, the taxis on a square that stands on its corner, and the kings on a square that lies flat. So if a circle is simply everything that
	is equally far away from one point, then in Manhattan circles have corners.
</p>

<p id="three-rules">
	But not everything can call itself a distance. It has to keep three rules. Between two different points it is never zero. It is the same there and back. And a detour by way of a third point is never shorter. The
	taxi, the bird and the king keep all three. A town full of one-way streets does not: there it may be one block to the baker and three blocks back, and that is not a distance, that is traffic. Whatever
	keeps the three rules is called a <Term t="metric">metric</Term>. We come back to this in <Ref to="topology/spaces" hash="distance" />, when we start to build spaces. Until then we stay with the bird.
</p>

<!-- ─────────────────────────────────────────────────────────────────── -->
<h2 id="distance">Two addresses</h2>

<p>
	Now back to \((1,2)\) and \((5,5)\). Between any two points there is a triangle waiting to be drawn. From \((x_1,y_1)\) to \((x_2,y_2)\) you go \(x_2-x_1\) across and \(y_2-y_1\) up, and the
	straight way is
</p>

\[ \sqrt{(x_2-x_1)^2+(y_2-y_1)^2} . \]

<p>
	Here it is \(\sqrt{4^2+3^2} = 5\). And look at what we have done: subtract the addresses, square both differences, add them up, take the root. That is the whole recipe, and it only needs the
	numbers. We could throw the drawing away. If you start from the other point, the differences are \(-4\) and \(-3\), but <Ref to="prelude/toolkit" hash="signs">minus times minus is plus</Ref>, so the squares
	are the same, and the way back is as long as the way there.
</p>

<Figure title="Two addresses" hint="Drag the points · then hold one end and go round" num="0.5.4">
	<TwoAddresses />
	{#snippet caption()}
		All we know of the two points are their addresses. Subtract, square both differences, add them up, and take the root. And everybody who is two away
		from one point stands on a circle: the equation of a circle is only this distance, written down.
	{/snippet}
</Figure>

<p>
	Turn the question round, as we did for the birds. Who is two away from the origin? The distance of \((x,y)\) from the origin is \(\sqrt{x^2+y^2}\), so \(x^2+y^2 = 4\) says “I am at distance \(2\) from the
	origin”. This was a riddle in <Ref to="prelude/addresses" hash="equations-as-shapes" />, and now it is solved. The equation draws a circle, because it only
	says how far everybody is from one point, in the way the bird measures.
</p>

<h3 id="space">A needle in the post</h3>

<p>
	Let us try the recipe in space, with a riddle. You want to send a knitting needle that is seven long, and the post office takes no box with a side longer than six. Take a box that is \(2\) deep,
	\(3\) wide and \(6\) high, and let the needle point from one corner at the bottom to the opposite corner at the top. Does it fit? That takes the theorem twice. The first triangle lies on the bottom of
	the box, and the square on its long side is \(2^2+3^2 = 13\). On this long side stands the second triangle, \(6\) high: \(13+6^2 = 49\). The root of \(49\) is \(7\). The needle fits, from tip to
	tip.
</p>

<Figure title="Pythagoras twice" hint="Drag to look round · move the point · put the needle into the box" num="0.5.5">
	<BoxDiagonal />
	{#snippet caption()}
		First along the floor: \(\sqrt{x^2+y^2}\). This way and the height \(z\) meet at a right angle, so the theorem works once more: \(\sqrt{x^2+y^2+z^2}\). And nothing stops us from putting more
		squares under the root.
	{/snippet}
</Figure>

<p>
	One square for every direction: the distance of \((x,y,z)\) from the origin is \(\sqrt{x^2+y^2+z^2}\), and so \(x^2+y^2+z^2 = 1\) is a sphere, everybody in space who is at distance \(1\).
</p>

<h3 id="perpendicular">A right angle without a protractor</h3>

<p id="converse">
	The theorem goes from a right angle to a length. It can be read backwards, too, and then lengths tell us about angles. Suppose the three sides of a triangle satisfy \(a^2+b^2 = c^2\). Is there a
	right angle in it? Yes. Build a second triangle, with sides \(a\) and \(b\) and a right angle between them. By the theorem its third side is \(c\) as well. But three rods of given lengths can be
	put together to a triangle in only one way (that is why cranes and bridges are made of triangles). So the two triangles are the same, and the first has a right angle too. Masons use it to this day:
	a rope with \(3+4+5\) equal parts gives a right angle.
</p>

<Figure title="A rope with twelve knots" hint="Pull the rope tight · lean on the rods" num="0.5.6">
	<TwelveKnots />
	{#snippet caption()}
		Three pegs hold a rope of twelve equal parts, with \(3\), \(4\) and \(5\) of them on the sides. Pulled tight, it has a right angle. Four rods with
		joints can lean over without any of them getting longer; three cannot, and a crane is built of threes.
	{/snippet}
</Figure>

<p>
	If there are addresses, you do not even need the rope. Two arrows \((a_1,a_2)\) and \((b_1,b_2)\) start at the origin. They form a right angle exactly when
</p>

\[ a_1b_1+a_2b_2 = 0 . \]

<p>
	The number on the left is called the <dfn>dot product</dfn> of the two arrows. Take \((3,1)\) and \((-1,3)\): \(-3+3 = 0\), a right
	angle. (Here is a recipe for making one, by the way: a quarter turn anticlockwise takes \((x,y)\) to \((-y,x)\).) In space there is a third term, \(a_3b_3\),
	and in general there are as many as there are coordinates.
</p>

<Proof label="Why the test works">
	<p>
		The two tips and the origin form a triangle. By Pythagoras, read forwards and backwards, there is a right angle at the origin exactly when
		\((a_1^2+a_2^2)+(b_1^2+b_2^2)\) equals the square of the third side, which is \((a_1-b_1)^2+(a_2-b_2)^2\). Open these brackets and you
		find \((a_1^2+a_2^2)+(b_1^2+b_2^2)-2(a_1b_1+a_2b_2)\). The two agree exactly when the last bracket is \(0\).
	</p>
</Proof>

<Remark title="What the dot product measures" id="dot-product">
	<p>
		If the arrow \(u\) has length \(1\), then the dot product of \(a\) with \(u\) says how far \(a\) goes in the direction of \(u\). To see it, split \(a\) into
		two walks, \(s\) steps along \(u\) and then a rest at a right angle to it: \(a = s\,u+r\). Dot products open like brackets, so the dot product of \(a\) with \(u\) is
		\(s\) times that of \(u\) with itself, which is \(1\), plus that of \(r\) with \(u\), which is \(0\). What is left is \(s\).
	</p>
</Remark>

<!-- ─────────────────────────────────────────────────────────────────── -->
<h2 id="distance-in-n">As many numbers as you like</h2>

<p>
	What about addresses with four numbers, or with \(n\)? There nobody can go and measure. So we turn it round. We keep the recipe and say that this is what distance <em>means</em> there: the square
	root of the sum of the squares of all the differences. And it still keeps our three rules. Between two different points it is never zero, it is the same there and back, and a detour by way of a
	third point is never shorter. So we can speak of a sphere in four-dimensional space without having to see it.
</p>

<p id="pictures">
	Why would anybody want to go there? Because we have been there already. In <Ref to="prelude/addresses" hash="dimension" /> a portrait became a point: \(28\times28\) tiles, and for each of them one number that says how
	bright it is. So now we can calculate how different two pictures are. Compare them tile by tile. If a tile is equally bright in both, the difference is zero; if it is bright here and dark there, it is
	large. Square all \(784\) differences, add them up, take the root.
</p>

<Figure title="How different are two pictures?" hint="Press play · change the number of tiles · choose somebody else" num="0.5.7">
	<TwoPictures />
	{#snippet caption()}
		In the third picture every difference is the side of a small square. All the small squares together are as large as the single large one, and its side, measured in tiles, is the difference between the
		two pictures. The second face is always the closest of all, among 72 portraits of people from this book; the row underneath shows who that is at each of ten scales.
	{/snippet}
</Figure>

<p>
	The difference between Descartes and Leibniz is \(5.00\). On its own this number does not say much, but it can be compared with others. Of 72 portraits, the one closest to Descartes is that of
	Leibniz. (It is the hair.)
</p>

<h3 id="shadow">What a shadow leaves out</h3>

<p>
	So every portrait is a single point, in a space with \(784\) directions. Can we not simply go there and have a look? All that we ever get to see is a shadow. Hold a cloud of points into the light, and it
	throws a flat picture on the floor, and every flat picture of such a cloud is made like that. What does it get wrong?
</p>

<p>
	Take a rod that is five long and hold it upright, with the light coming from straight above. Its shadow is only a dot. The two ends seem to lie on the same spot, although one of them is five higher than the
	other. The height has got lost, and the height was one of the squares under the root: of \(\sqrt{0^2+5^2} = 5\) the shadow keeps only the \(0\). That is what every shadow does. It leaves some of the squares out. So in
	a shadow two points can look closer than they are, but never further apart.
</p>

<Figure title="What a shadow leaves out" hint="Tip the rod · then turn the cloud, or tap another face" num="0.5.8">
	<ShadowOfACloud />
	{#snippet caption()}
		Under the root stand two squares: one for what the shadow shows, and one for what it leaves out. Together they always make the real distance. In the second picture every face is one of \(72\) points, and
		the line joins Descartes with somebody of your choice.
	{/snippet}
</Figure>

<p>
	With the portraits it is the same, only that a flat picture has room for two directions, and the other \(782\) are left out. Turn the cloud, and the faces drift past each other, and some of them seem to touch. But the
	distance between Descartes and Leibniz stays \(5.00\), whichever way you turn it. (The directions of a turned cloud are no longer the single tiles. But they are still at right angles to each other, and that is all
	Pythagoras asks for.) This is why we calculate, and do not only look.
</p>

<h3 id="scales">How closely should one look?</h3>

<p>
	Nobody told us to take \(28\times28\) tiles. What happens if we take fewer, or many more? With a single tile a portrait is nothing but one shade of gray, and now the closest to Descartes is Peter
	Guthrie Tait, who is bald and has a beard down to his chest. The two have nothing in common except how bright they are on average. With \(448\times448\) tiles, two hundred thousand of them, every line of the engraving counts,
	and the closest is Leopold Vietoris, with short hair and a moustache. We are no longer comparing faces but strokes of the pen. Look too coarsely, and everybody looks alike; look too closely, and nobody looks like
	anybody. (The number itself grows as well: with four times as many tiles there are about four times as many squares under the root, so it doubles. That says nothing about the pictures.)
</p>

<p>
	So how closely should one look? If you know what you are looking for, you can choose. And if you do not? Then do not choose. Go through all the scales, one after the other, and watch what
	<em>stays</em>. The neighbours of Descartes come and go, but Leibniz stays for four scales in a row.
</p>

<!-- ─────────────────────────────────────────────────────────────────── -->
<h2 id="cloud">A ring that nobody has drawn</h2>

<p>
	Here is a cloud of twenty points. There are no lines in it, only points and the distances between them. Is there a shape in it? Leopold Vietoris had a simple idea in 1927
	<Cite k="vietoris1927" />. Choose a distance \(d\), and join any two points that are at most \(d\) apart. So the distance says who your neighbours are, and the neighbours make a net. Where three points
	are all neighbours of one another, fill in the triangle.
</p>

<p>
	But which distance? If it is too small, nobody has any neighbours. If it is too large, everybody is joined to everybody. This is the same trouble as with the tiles, and there is the same way
	out: do not choose. Let \(d\) grow from zero, and write down for every ring when it opens and when it closes.
</p>

<Figure title="A ring that nobody has drawn" hint="Press play, or drag across the strip below the picture" num="0.5.9">
	<HiddenRing />
	{#snippet caption()}
		Two points are joined as soon as the disks around them touch, that is, when they are \(d\) apart. A ring is a closed way through the net that is not filled with triangles. The strip has a bar for each
		ring, from the distance at which it opens to the one at which it closes.
	{/snippet}
</Figure>

<p>
	First there are only pieces, and one after the other they join. At \(d\approx1.21\) a tiny ring opens, and at \(1.45\) it is gone again. That was an accident. But then a second one opens, at \(1.82\), and it stays; the
	distance has to grow and grow, up to \(3.29\), before it closes. That is the shape of this cloud. What stays for a long time we trust, and what comes and goes we call noise. Nobody has drawn a ring
	here. It is only in the distances.
</p>

<p>
	This is called <em>persistent homology</em>, and it is one of the places we are travelling to. In 2022 it found a shape in the brain of a rat <Cite k="gardner2022" />. There are cells in it that tell the rat where it is,
	and at every moment each of them is more or less active. So every moment is a long list of numbers, an address, and a run through a box is a cloud of points in a space that nobody can look into. But the distances
	can be calculated, and one can let them grow and see what stays. What stayed was the surface of a ring. <Ref to="homology/persistence" /> tells the whole story.
</p>

<KeyIdea>
	<p>
		Distance needs nothing but addresses: subtract, square, add up, take the root. And distances are enough to see who is next to whom, and out of that comes a shape.
	</p>
</KeyIdea>

<p>
	There is one thing our new ruler cannot tell. Walk around a ring once, and you are back where you started. The distance is zero, as if you had never left. So how could anybody know that you have been round, or how
	often? For that we have to measure not where you are but the way you have come, and that is what we do in <Ref to="prelude/circle" />.
</p>

<h2 id="exercises">Exercises</h2>

<Exercise level={1} title="Which is further?">
	<p>
		(a) How far is it from \((2,3)\) to \((14,8)\)? (b) And from \((-1,4)\) to \((3,1)\)? (c) Which of the points \((4,1)\), \((3,3)\) and \((-2,-4)\) is furthest from the origin? You do not need a root for this.
	</p>
	{#snippet solution()}
		<p>
			(a) \(\sqrt{12^2+5^2} = \sqrt{169} = 13\). (b) \(\sqrt{4^2+(-3)^2} = 5\). (c) The squares of the distances are \(17\), \(18\) and \(20\), and the larger square has the longer side. So it is \((-2,-4)\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="How far to the opposite corner?">
	<p>
		(a) How long is the diagonal through a cube of side \(1\), from one corner to the opposite one? (b) And in four dimensions, from
		\((0,0,0,0)\) to \((1,1,1,1)\)? (c) Are the arrows \((1,2,2)\) and \((2,1,-2)\) perpendicular? How long are they?
	</p>
	{#snippet solution()}
		<p>
			(a) \(\sqrt{1+1+1} = \sqrt3\approx1.73\). (b) \(\sqrt4 = 2\), a round number, though nobody has ever seen this cube. (c) The dot
			product is \(2+2-4 = 0\), so yes. Both have the length \(\sqrt{1+4+4} = 3\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Five away">
	<p>
		Stand in the middle of the town of Figure 0.5.3, at \((0,0)\). The corners of the streets are the points \((x,y)\) where both numbers are whole. How many of these corners are exactly five away (a) for a taxi, (b) for
		a bird, (c) for a king, who steps from corner to corner as he does from square to square?
	</p>
	{#snippet hint()}
		<p>For the bird you are looking for whole numbers with \(x^2+y^2 = 25\). You know one such pair.</p>
	{/snippet}
	{#snippet solution()}
		<p>
			(a) \(|x|+|y| = 5\). In every quarter these corners stand in a slanted row, from one axis to the next, and altogether there are \(20\). (b) The points \((\pm5,0)\) and \((0,\pm5)\), and then \((\pm4,\pm3)\) and
			\((\pm3,\pm4)\): \(4+8 = 12\). (c) The larger of \(|x|\) and \(|y|\) is \(5\). That is the rim of a square with \(11\) corners on each side, \(11^2-9^2 = 40\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Is that a distance?">
	<p>
		Each of these breaks one of <Ref to="prelude/distance" hash="three-rules">the three rules</Ref>. Which one? (a) Between two points of the plane, count only how far it is across, and forget the way up. (b) How long it takes to cycle from a
		village in the valley to a village on the mountain. (c) On the number line, the square of the difference, so that it is \(9\) from \(1\) to \(4\).
	</p>
	{#snippet solution()}
		<p>
			(a) The first. From \((2,0)\) to \((2,5)\) it would be zero, and yet these are two different points. (This is a shadow of the plane on the level axis.) (b) The second: going down is faster. (c) The third. From \(0\) to
			\(2\) it is \(4\), but by way of \(1\) it is only \(1+1 = 2\), so the detour would be shorter.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Every tile in four">
	<p>
		Two pictures are at the distance \(D\). Now cut every tile into four, each as bright as the tile was. Nothing about the pictures has changed. What is their distance now?
	</p>
	{#snippet solution()}
		<p>
			Every difference appears four times, so the sum of the squares is \(4D^2\), and its root is \(2D\). If you want a number that says something about the pictures only, divide by the number of tiles along one side.
		</p>
	{/snippet}
</Exercise>

<Exercise level={3} title="A ball too big for its box">
	<p>
		Take a square box with sides of length \(4\) and put a disk of radius \(1\) into each of its four corners. In the middle there is room for one more small disk that touches all four. (a) How large is its radius? (b) In space the box is a cube,
		with a ball of radius \(1\) in each of its eight corners. What is the radius of the ball in the middle? (c) And in \(n\) dimensions? In which dimension does the ball in the middle reach the walls of the box?
	</p>
	{#snippet hint()}
		<p>Put the middle of the box at the origin. Then the centres of the disks are \((\pm1,\pm1)\).</p>
	{/snippet}
	{#snippet solution()}
		<p>
			(a) The centre \((1,1)\) is \(\sqrt2\) away from the middle. The corner disk takes up \(1\) of that, so the radius is \(\sqrt2-1\approx0.41\). (b) \(\sqrt3-1\approx0.73\). (c) \(\sqrt n-1\). The walls are \(2\) away from the middle,
			whatever the dimension. For \(n = 9\) the radius is \(3-1 = 2\), and the ball touches them. In ten dimensions it sticks out of the box, although it still lies between the balls in the corners. Nothing is wrong with the calculation. It
			is our eyes that have never been there.
		</p>
	{/snippet}
</Exercise>

<h2 id="summary">Summary</h2>

<Recap>
	<ul>
		<li>
			Pythagoras: at a right angle, \(a^2+b^2 = c^2\). Four triangles in a frame prove it for every triangle at once. The square root leads from a square back to its side.
		</li>
		<li>
			A line that turns more and more often can come as close to a straight one as you like and stay longer. “Close” asks where you are, “long” which way you are going.
		</li>
		<li>
			Taxi, bird and king measure in different ways, and each is right. A distance has to keep three rules: between different points it is never zero, it is the same there and back, and a detour is never shorter.
		</li>
		<li>
			Distance: subtract the addresses, square, add up, take the root. A circle is everybody at the same distance from one point, and a sphere is the same in space.
		</li>
		<li>
			Read backwards, the theorem tests for right angles: two arrows are perpendicular exactly when their dot product \(a_1b_1+a_2b_2+\cdots\) is \(0\).
		</li>
		<li>
			The recipe works for as many numbers as you like, even for two pictures. If you do not know how closely to look, go through all scales and watch what stays. That is how distances alone show the shape of a cloud.
		</li>
		<li>
			A flat picture of a cloud is a shadow, and a shadow leaves squares out. Two points can look closer in it than they are, but never further apart.
		</li>
	</ul>
</Recap>

<h2 id="further-reading">Further reading</h2>

<FurtherReading items={reading} />
