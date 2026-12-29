<script lang="ts">
	import Epigraph from '$lib/components/prose/Epigraph.svelte';
	import Ahead from '$lib/components/prose/Ahead.svelte';
	import KeyIdea from '$lib/components/prose/KeyIdea.svelte';
	import Remark from '$lib/components/prose/Remark.svelte';
	import Recap from '$lib/components/prose/Recap.svelte';
	import Exercise from '$lib/components/prose/Exercise.svelte';
	import Figure from '$lib/components/prose/Figure.svelte';
	import Ref from '$lib/components/prose/Ref.svelte';
	import FurtherReading from '$lib/components/prose/FurtherReading.svelte';
	import WheelUnroll from '$lib/figures/prelude/circle/WheelUnroll.svelte';
	import PizzaSlices from '$lib/figures/prelude/circle/PizzaSlices.svelte';
	import CircleWalk from '$lib/figures/prelude/circle/CircleWalk.svelte';
	import BoatLamp from '$lib/figures/prelude/circle/BoatLamp.svelte';
	import WalkInTime from '$lib/figures/prelude/circle/WalkInTime.svelte';
	import FourSigns from '$lib/figures/prelude/circle/FourSigns.svelte';

	const reading = [
		{
			title: 'Measurement',
			author: 'Paul Lockhart',
			url: 'https://www.hup.harvard.edu/books/9780674284388',
			note: 'Lengths, angles, areas and circles, found out from scratch by looking and wondering. The best cure for anyone who was told at school that they are no good at geometry.',
			kind: 'book' as const
		},
		{
			title: 'Trigonometry',
			author: 'Khan Academy',
			url: 'https://www.khanacademy.org/math/trigonometry',
			note: 'Short lessons and as many practice problems as you like, checked at once. Start with the unit circle; the rest is this chapter again, in smaller steps.',
			kind: 'interactive' as const,
			free: true
		}
	];
</script>

<Epigraph author="Heraclitus" source="fragment 103, translated for this book">On the rim of a circle, beginning and end are in common.</Epigraph>

<p class="lead">
	You are walking round a circle. You began on the right, you have been walking for a while, and you did not count. Two questions: where are you now, and how often have you been round?
</p>

<p>
	In <Ref to="prelude/distance" /> a circle turned out to be everybody at the same distance from one point. We also found something the ruler cannot tell: after a whole turn you are at the distance zero from
	where you began, as if you had never left. So we shall have to measure the way itself and not only its two ends. That is the last thing that is missing in the bag, and it leads right up to the
	first door of topology.
</p>

<Ahead>
	<p>
		A walk that ends where it began is a <strong>loop</strong>. In <Ref to="topology/homotopy" /> we shall find out what a rubber band knows about the thing it is wound round, and it is
		the answer to our second question. There, and in every part after it, circles are described as in this chapter.
	</p>
</Ahead>

<!-- ─────────────────────────────────────────────────────────────────── -->
<h2 id="circle">How long is once around?</h2>

<p>
	The distance from the centre is called the <dfn>radius</dfn>. Roll a wheel along the ground until it has turned once. How far has it gone? A little more than three times as far as it is wide. This
	number is the same for every wheel, because a large circle is only a small one seen through a magnifying glass. The glass makes the way across and the way round longer by the same factor, so the
	one still fits into the other exactly as often as before. The number is called \(\pi\), “pi”, and
</p>

\[ \pi = 3.14159265\dots \]

<p>
	goes on for ever. The way across is twice the radius \(r\), so the way round is \(2\pi r\). For the circle with radius \(1\), the
	<dfn>unit circle</dfn>, it is \(2\pi\approx6.28\).
</p>

<Figure title="An angle is a length" hint="Roll the wheel · then look through the glass" num="0.6.1">
	<WheelUnroll />
	{#snippet caption()}
		A wheel of radius \(1\) lays its rim down on the ground. The length it has laid down measures how far it has turned. Once it has laid down
		one radius, it has turned by one radian, about \(57^\circ\). Under the glass you see why \(\pi\) is the same for every wheel: the way across and the way round grow together.
	{/snippet}
</Figure>

<p id="radians">
	This gives us a second way to measure angles. In <Ref to="prelude/addresses" hash="angles" /> a whole turn had 360 degrees, because somebody liked the number. Now we say instead how far the rim of a wheel of radius \(1\)
	has rolled, or how far you have walked on the unit circle, which is the same. The unit is called the <dfn>radian</dfn>, and most people do not even write it down. A whole turn is \(2\pi\), and everything
	else is a fraction of that:
</p>

\[ \begin{gathered} 360^\circ = 2\pi,\quad 180^\circ = \pi, \\[0.8ex] 90^\circ = \frac\pi2,\quad 60^\circ = \frac\pi3,\quad 45^\circ = \frac\pi4 . \end{gathered} \]

<p>
	Why take the trouble? Because an angle is then simply a length. On a circle of radius \(r\) an angle \(\theta\) (the Greek letter theta) cuts
	out an arc of length \(r\theta\), with nothing to convert. If a turn goes the other way, clockwise, we count it as negative.
</p>

<h3 id="disk-area">And how much is inside?</h3>

<p>
	The way round tells us the area, too. Cut a pizza of radius \(r\) into slices and lay them side by side, point down, point up, point down. Half of the rim is now at the top and the other half at the bottom, so
	the row is about \(\pi r\) long, and it is as high as a slice, \(r\). With a few slices it is a bumpy rectangle. The more slices, the flatter the bumps, and the area of a disk is
	\(\pi r\cdot r = \pi r^2\).
</p>

<Figure title="A disk becomes a rectangle" hint="Press play · then take more slices" num="0.6.2">
	<PizzaSlices />
	{#snippet caption()}
		No slice is bent, and none lies on another, so the area stays what it was. The dashed rectangle is \(r\) high and exactly \(\pi r\) wide.
	{/snippet}
</Figure>

<p>
	The skin of a ball can be measured with a similar trick. It needs one idea more, and we shall have that idea where we need the skin, in <Ref
		to="cohomology/characteristic-classes" hash="skin-of-a-ball"
	/>.
</p>

<!-- ─────────────────────────────────────────────────────────────────── -->
<h2 id="cos-and-sin">Where are you now?</h2>

<p>
	You know how far you have walked. Can you say where you are? Begin on the unit circle at \((1,0)\), the point furthest to the right, and walk anticlockwise until you have turned by the angle
	\(\theta\). A point has <Ref to="prelude/addresses" hash="coordinates">an address of two numbers</Ref>, and here both have a name of their own. The first, how far to the right of the centre you are, is the
	<dfn>cosine</dfn> of \(\theta\); the second, how far above it, is the <dfn>sine</dfn>:
</p>

\[ (\cos\theta,\ \sin\theta) . \]

<Figure title="A walk round the circle" hint="Drag the point round · watch its shadows and the wave" num="0.6.3">
	<CircleWalk />
	{#snippet caption()}
		The cosine is the shadow on the level axis, the sine the shadow on the upright one. Unroll the walk to the right, and the height
		draws a wave. The shaded triangle has the long side \(1\), so Pythagoras says \(\cos^2\theta+\sin^2\theta = 1\).
	{/snippet}
</Figure>

<p>
	That is all. Cosine and sine are not formulas to be calculated but the answer to the question “where am I on the circle?” A few
	places you can read off. At a quarter turn you are at the top, \(\cos\frac\pi2 = 0\) and \(\sin\frac\pi2 = 1\). After half a turn you
	are at the far left, \(\cos\pi = -1\) and \(\sin\pi = 0\). After an eighth of a turn both coordinates are the same, and since their squares add up to \(1\), each is
	\(\frac{\sqrt2}{2}\). After a sixth of a turn you, the starting point and the centre are the corners of a triangle with three equal sides, so you
	are at \(\bigl(\frac12, \frac{\sqrt3}{2}\bigr)\).
</p>

<p id="cos-and-sin-rules">
	Whatever is true of the walk is true of the two functions. You are always at distance \(1\) from the centre:
</p>

\[ \cos^2\theta+\sin^2\theta = 1 , \]

<p>
	where \(\cos^2\theta\) is short for \((\cos\theta)^2\). After a whole turn everything repeats: \(\cos(\theta+2\pi) = \cos\theta\). Walk the
	other way, and you are at the mirror image below: \(\cos(-\theta) = \cos\theta\) and \(\sin(-\theta) = -\sin\theta\). On a circle of radius \(r\) all lengths are \(r\) times as large, so
	the point in direction \(\theta\) at distance \(r\) is \((r\cos\theta, r\sin\theta)\). And the slope of the line from the
	centre to your point, height divided by way across, is the third name on every calculator, the <em>tangent</em>:
	\(\tan\theta = \frac{\sin\theta}{\cos\theta}\).
</p>

<!-- ─────────────────────────────────────────────────────────────────── -->
<h2 id="once-round">How often have you been round?</h2>

<p>
	Now let time run. Take a clock \(t\) that goes from \(0\) to \(1\), and walk round once while it does. When the fraction \(t\) of the time has passed, you have turned by the angle \(2\pi t\), and you are at
</p>

\[ (\cos 2\pi t,\ \sin 2\pi t) . \]

<p>
	Remember this line; it will come back often. With \(4\pi t\) in place of \(2\pi t\) you go round twice in the same time, with \(-2\pi t\) once round backwards. And all three walks begin at \((1,0)\) and end at
	\((1,0)\). Look only at the circle, or only at the two ends of the walk, and you see no difference between them.
</p>

<p>
	So let us not forget the time. Pull the circle apart along the clock, the way one pulls a spring, so that every moment gets a place of its own. Now the walk is a spiral, and one can simply count.
</p>

<Figure title="The walk, pulled apart in time" hint="Let the clock run · look from the side and from above · go round more often" num="0.6.4">
	<WalkInTime />
	{#snippet caption()}
		Time runs to the right. From the front the spiral is only a circle. From the side you see how high the walker is at every moment, and that is the wave of the sine; from above, how far to the
		right, and that is the wave of the cosine. On the wall and on the floor the spiral casts both as shadows.
	{/snippet}
</Figure>

<p>
	The number of turns has a property that lengths and angles do not have. If you want to be back at the start when the clock stops, you cannot have gone round one and a half times. It is a whole number: \(1\), \(2\),
	\(0\) if you turned back half-way, \(-1\) if you went the other way. And a whole number cannot change a little. Walk slowly or fast, take a wider curve here and a dent there: as long as you do not walk
	through the centre, the number of turns stays exactly what it was.
</p>

<p>
	You need not take my word for it, because somebody can count the turns for you, however crooked your path is. Picture a pond at night. In the middle of it sits somebody in a boat, with a lamp that is always pointed at you.
	They have no idea how far you have walked, but they know how far they have turned. When you are back at the start, the lamp points where it pointed at first, and so it has made a whole number of turns.
	Now take hold of the path and pull it out of shape, as much as you like. What happens to its length, and what happens to the turns of the lamp?
</p>

<Figure title="The one in the boat" hint="Take hold of the golden path anywhere and pull it · then pull it across the boat" num="0.6.5">
	<BoatLamp />
	{#snippet caption()}
		The lamp follows the walker, and the violet line round the boat shows how far it has turned. (The pond is shallow, so one may walk wherever one likes.) The length is measured along the
		golden path, and the turns are added up from all the small turns of the lamp. In <Ref to="topology/homotopy" hash="circle" /> we do the same with every loop there is.
	{/snippet}
</Figure>

<p>
	The length changes with every pull. The number of turns would have to jump if it wanted to change, and as long as the lamp knows where to point, it has no reason to. There is only one way to make it jump:
	pull the path across the boat. For a moment the walker is exactly where the lamp is, there is no direction to point in, and right after that the number is a different one. So the number does not belong to
	the path alone. It belongs to a path and a point that the path must not touch, and for a second boat further out it may be another number. Everything else about the walk can be stretched away, but not this.
	That is why topology begins with it, and in <Ref to="topology/homotopy" /> we shall go through this door.
</p>

<Remark title="Turning any point" id="turning">
	<p>
		Where does the point \((x,y)\) go when the whole plane is turned about the origin by the angle \(\theta\)? The arrow \((1,0)\) goes to
		\((\cos\theta,\sin\theta)\), by definition. The arrow \((0,1)\) is always a quarter turn ahead, so it goes to
		\((-\sin\theta,\cos\theta)\). And \((x,y)\) is \(x\) steps along the first and \(y\) steps along the second, before the turn and after it. So it goes to
	</p>
	\[ (x\cos\theta-y\sin\theta,\ x\sin\theta+y\cos\theta) . \]
	<p>
		You need not learn it. Its place is here, and when a chapter needs it, the link leads to this box. (Put in
		\((\cos\varphi,\sin\varphi)\) for \((x,y)\), and you have the formulas for \(\cos(\varphi+\theta)\) and \(\sin(\varphi+\theta)\) as a present.)
	</p>
</Remark>

<!-- ─────────────────────────────────────────────────────────────────── -->
<h2 id="not-in-the-bag">What is not in the bag</h2>

<p>Some things that are taught at school, or soon after, are missing here. The book builds them itself, at the place where they are needed:</p>

<ul>
	<li><strong>sets and functions</strong> in <Ref to="foundations/sets-and-functions" />, the next chapter but one;</li>
	<li><strong>tables of numbers that multiply</strong>, called matrices, in <Ref to="foundations/linear-algebra" />;</li>
	<li><strong>complex numbers</strong>, in which \(-1\) does have a square root, in <Ref to="homology/exact-sequences" hash="complex-numbers" />;</li>
	<li>
		<strong>slopes of curves, and the sums of infinitely many tiny pieces</strong>, which is what calculus is about, in <Ref
			to="cohomology/differential-forms"
		/>;
	</li>
	<li><strong>the logarithm</strong> in <Ref to="cohomology/cochains" />, where a famous old table turns out to be a piece of cohomology.</li>
</ul>

<KeyIdea>
	<p>
		That is the whole bag: four kinds of arithmetic, letters to do it with, remainders that come back, an address for every point, a ruler, and a way round. Every formula in this book can
		be traced back to these, and wherever a step uses something from these chapters, there is a link you can follow. If you ever feel
		that something is missing, it is not you. Go back a few links, and take your time.
	</p>
</KeyIdea>

<Figure title="Four signs, one ring" hint="Choose a sign · then put them together" num="0.6.6">
	<FourSigns />
	{#snippet caption()}
		The four kinds of arithmetic, in glass. Their eight strokes, bent and joined end to end, make a ring. Mathematicians call this
		shape a <em>torus</em>. It will come back in every part of this book, and by then the arithmetic will be about the shape.
	{/snippet}
</Figure>

<p>
	The review is nearly over, and soon we start to build. One more thing before that, and it is not a piece of mathematics at all. A page of mathematics is not written like a page of a novel, and it is not
	read like one. There are small words in it that mean more than they seem to, and signs that nobody ever reads out to you. The next
	chapter, <Ref to="prelude/reading-math" />, reads them out.
</p>

<h2 id="exercises">Exercises</h2>

<Exercise level={1} title="Degrees and radians">
	<p>
		(a) How many radians are \(30^\circ\), \(120^\circ\) and \(270^\circ\)? (b) A wheel of radius \(2\) has turned by \(\frac{3\pi}{2}\). How far has it rolled? (c) You are on the unit circle and have turned by \(\frac{7\pi}{2}\). Where are you?
	</p>
	{#snippet solution()}
		<p>
			(a) \(\frac\pi6\), \(\frac{2\pi}{3}\) and \(\frac{3\pi}{2}\). (b) \(r\theta = 3\pi\approx9.42\). (c) \(\frac{7\pi}{2}\) is one whole turn, \(2\pi\), and another \(\frac{3\pi}{2}\), three quarters. So you are at the bottom, at \((0,-1)\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="A rope round the Earth">
	<p>
		A rope lies tight round the equator. Somebody lengthens it by one metre and lifts it, so that it floats at the same height above the ground everywhere. (a) How high? You may take the Earth for a ball with a radius of about
		6,370 kilometres. (b) And if you do the same with a football?
	</p>
	{#snippet hint()}
		<p>If the rope has the radius \(r+h\), how long is it?</p>
	{/snippet}
	{#snippet solution()}
		<p>
			(a) The rope is \(2\pi(r+h) = 2\pi r+2\pi h\) long. The first part is what it was, so \(2\pi h = 1\) metre and \(h = \frac{1}{2\pi}\) metres, about \(16\) centimetres. A cat could walk under it, everywhere. (b) Also \(16\) centimetres. The radius has dropped
			out of the calculation. Once around is \(2\pi\) times the radius, and one metre more around is always the same bit more of radius.
		</p>
	{/snippet}
</Exercise>

<Exercise level={3} title="Round and round">
	<p>
		A clock \(t\) runs from \(0\) to \(1\). Describe the walk (a) \((\cos 6\pi t, \sin 6\pi t)\), (b)
		\((3\cos 2\pi t, 3\sin 2\pi t)\), (c) \((\cos 2\pi t, -\sin 2\pi t)\). (d) Find a walk that goes once round the circle of radius \(1\) with
		centre \((5,0)\) and starts at \((6,0)\). Does it go round the origin?
	</p>
	{#snippet solution()}
		<p>
			(a) Three times round the unit circle, anticlockwise. (b) Once round the circle of radius \(3\). (c) Once round clockwise, since this is
			the first walk with \(-2\pi t\) in place of \(2\pi t\). (d) \((5+\cos 2\pi t, \sin 2\pi t)\). It stays far to the right and does not
			go round the origin, though it is a closed loop. How to tell such loops from the others by calculating is a question for <Ref
				to="topology/homotopy"
			/>.
		</p>
	{/snippet}
</Exercise>

<Exercise level={3} title="Going round a point that is not in the middle">
	<p>
		You walk once round the unit circle, anticlockwise. In the middle, at the origin, stands a post, and a second one stands at \((3,0)\). A friend at each post keeps turning so as to look at you. By how much has each of them turned when
		you are back?
	</p>
	{#snippet hint()}
		<p>For the friend at \((3,0)\): which directions does this friend ever look in?</p>
	{/snippet}
	{#snippet solution()}
		<p>
			The friend in the middle has turned once, by \(2\pi\). The friend at \((3,0)\) always looks to the left, a little up when you are at the top and a little down when you are at the bottom. That is turning this way and that, but never all the way, and in the end the friend looks
			where they looked at first. Turns one way and the other cancel, and the sum is \(0\). So whoever stands at a post can tell how often you went round that post, and only that one. This is how one counts the turns of a loop that is no circle at
			all.
		</p>
	{/snippet}
</Exercise>

<h2 id="summary">Summary</h2>

<Recap>
	<ul>
		<li>
			Once around a circle of radius \(r\) is \(2\pi r\), and inside there is \(\pi r^2\). In radians an angle is the way walked on the unit circle: a whole turn is \(2\pi\).
		</li>
		<li>
			Whoever has turned by the angle \(\theta\) stands at \((\cos\theta, \sin\theta)\), at the distance \(1\) from the centre: \(\cos^2\theta+\sin^2\theta = 1\).
		</li>
		<li>
			\((\cos 2\pi t, \sin 2\pi t)\) goes round once while \(t\) runs from \(0\) to \(1\). Pulled apart in time it is a spiral, from the side a sine wave, from above a cosine wave.
		</li>
		<li>
			A walk that ends where it began has been round a whole number of times. This number cannot change a little, and so it stays when the walk is bent and stretched.
		</li>
	</ul>
</Recap>

<h2 id="further-reading">Further reading</h2>

<FurtherReading items={reading} />
