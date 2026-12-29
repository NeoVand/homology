<script lang="ts">
	// The four signs of arithmetic in glass, from the opening of the first film. Choose one and it turns to
	// face you and lights up; then every stroke bends, and the eight of them close into a ring.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import { GlassBar, GlassRing } from '$lib/three/bars';
	import { clamp, key, lerp, seg } from '$lib/three/motion';
	import { renderMathInText } from '$lib/katex/render';
	import { isFa, t } from '$lib/i18n';

	const signs = [
		{
			name: t('Add', 'جمع'),
			doing: t('Adding', 'جمع'),
			did: t(
				'joins steps on the number line, one after the other. With the sign \\(\\Sigma\\) it joins a hundred of them at once.',
				'قدم‌ها را روی محورِ عددها پشتِ هم می‌گذارد، و با نمادِ \\(\\Sigma\\) صد عدد را یک‌جا جمع می‌کنیم.'
			)
		},
		{
			name: t('Subtract', 'تفریق'),
			doing: t('Subtracting', 'تفریق'),
			did: t(
				'walks back along the line. It took us below \\(0\\), and it gave us the distance \\(|a-b|\\).',
				'روی محور به عقب برمی‌گردد. ما را به زیرِ \\(0\\) برد، و فاصلهٔ \\(|a-b|\\) را هم از آن داریم.'
			)
		},
		{
			name: t('Multiply', 'ضرب'),
			doing: t('Multiplying', 'ضرب'),
			did: t(
				'stretches the line, and \\(-1\\) turns it round. It measures rectangles, and a number that keeps meeting itself makes powers.',
				'محور را کش می‌آورد، و ضرب در \\(-1\\) آن را پشت‌ورو می‌کند. مساحتِ مستطیل هم از ضرب می‌آید، و توان یعنی عددی که پشتِ هم در خودش ضرب شود.'
			)
		},
		{
			name: t('Divide', 'تقسیم'),
			doing: t('Dividing', 'تقسیم'),
			did: t(
				'makes fractions, or leaves a remainder if only whole numbers will do. And it says how steep a line is.',
				'کسر می‌سازد، یا اگر فقط عددِ صحیح بخواهیم باقی‌مانده می‌گذارد. شیبِ خط را هم با تقسیم پیدا می‌کنیم.'
			)
		}
	];
	const ringText = t(
		'Two strokes, one, two, and three with the dots: eight in all. Each is bent by an eighth of a full turn, and the last one meets the first.',
		'دو تکه، یکی، دو تا، و سه تا با نقطه‌ها: روی هم هشت تکه. هر کدام یک‌هشتمِ دور خم شده و آخری به اولی رسیده است.'
	);

	let chosen = $state(-1);
	let together = $state(false);

	// every stroke: [sign, its angle in the sign, half its length, its height, how much later than its sign it
	// lights up, its place on the ring in degrees]; the dots of ÷ are strokes of no length
	const strokes: [number, number, number, number, number, number][] = [
		[0, 0, 0.47, 0, 0, 157.5],
		[0, Math.PI / 2, 0.47, 0, 0.2, 202.5],
		[1, 0, 0.47, 0, 0, 112.5],
		[2, Math.PI / 4, 0.47, 0, 0, 67.5],
		[2, -Math.PI / 4, 0.47, 0, 0.2, 247.5],
		[3, 0, 0.47, 0, 0, 337.5],
		[3, 0, 0.0001, 0.42, 0.18, 22.5],
		[3, 0, 0.0001, -0.42, 0.3, 292.5]
	];
	const hues = [0.02, 0.2, 0.4, 0.6];
	const ringHue = 0.12;
	const R = 1.42;
	const r = 0.59;
	const LIT = 1.6; // seconds until a sign has turned and its light has settled
	const START = -0.1;
	const SHUT = 1.18; // the strokes meet: from here on they are one ring
	const END = 1.9;

	let api = $state.raw<{ light(i: number): void; gather(yes: boolean): void } | null>(null);
	function setup({ scene, camera, canvas, THREE, reducedMotion, onFrame, invalidate, project }: SceneContext) {
		const root = new THREE.Group();
		scene.add(root);
		const bars = strokes.map(([i]) => {
			const b = new GlassBar(hues[i]);
			b.mesh.matrixAutoUpdate = false;
			root.add(b.mesh);
			return b;
		});
		const ring = new GlassRing(R, ringHue);
		ring.mesh.matrixAutoUpdate = false;
		root.add(ring.mesh);

		// the clocks: one for each sign (0 while it is dark), one for its flash, one for the gathering
		const lit: number[] = signs.map(() => (reducedMotion && together ? LIT : 0));
		const on = signs.map((_, i) => together || i === chosen);
		const flash = signs.map(() => LIT);
		let want = together;
		let g = together ? END : START;
		let sway = 0;

		const m1 = new THREE.Matrix4();
		const m2 = new THREE.Matrix4();
		const tilt = new THREE.Matrix4();
		const [p1, p2, S] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(1, 1, 1)];
		const [q1, q2] = [new THREE.Quaternion(), new THREE.Quaternion()];
		const euler = new THREE.Euler();
		const centre = signs.map(() => new THREE.Vector3());

		/** where the signs stand: in a row, or two and two where the figure is narrow */
		function place() {
			const narrow = camera.aspect < 1.35;
			const side = isFa() ? -1 : 1;
			const view = 13 * Math.tan((camera.fov * Math.PI) / 360);
			const apart = narrow ? Math.min((view * camera.aspect) / 1.95, view / 2) : Math.min((view * camera.aspect) / 3.75, view / 1.3);
			const joined = Math.min((view * camera.aspect) / 2.3, view / (narrow ? 2.3 : 2.05));
			root.scale.setScalar(lerp(apart, joined, seg(g, START, 1.1)));
			root.position.y = narrow ? 0.3 : 0; // clear of the buttons in the corner
			centre.forEach((c, i) => (narrow ? c.set((i % 2 ? 0.95 : -0.95) * side, i < 2 ? 0.86 : -0.86, 0) : c.set((i - 1.5) * 1.75 * side, 0, 0)));
		}

		function pose() {
			place();
			const fat = key(g, [[0.75, 0], [END, 1]]);
			const shut = g > SHUT;
			tilt.makeRotationFromEuler(euler.set(-0.86 + 0.05 * Math.sin(0.5 * sway), 0.07 * Math.sin(0.37 * sway), 0)).multiply(m1.makeRotationZ(-0.16 * g));
			bars.forEach((b, j) => {
				const [i, angle, half, up, late, at] = strokes[j];
				const e = seg(lit[i], late, 0.85 + late);
				const q = key(g, [[START + 0.025 * j, 0], [1 + 0.025 * j, 1]]);
				// in its sign, which turns to the reader as it lights up and then sways a little
				m1.makeRotationFromEuler(euler.set(0.12 * Math.sin(0.7 * sway + i), lerp(-0.42, 0, seg(lit[i], 0, 1.15)) + 0.3 * Math.sin(0.55 * sway + 0.8 * i - 1), 0));
				m1.setPosition(centre[i].x, centre[i].y + 0.05 * Math.sin(0.9 * sway + 1.1 * i), 0);
				m1.multiply(m2.makeRotationZ(angle).setPosition(0, up, 0)).decompose(p1, q1, S);
				// in the ring
				const f = ((isFa() ? 180 - at : at) * Math.PI) / 180; // (the row runs from the right in Persian)
				m2.makeRotationZ(f - Math.PI / 2).setPosition(R * Math.cos(f), R * Math.sin(f), 0);
				m2.premultiply(tilt).decompose(p2, q2, S);
				if (q1.dot(q2) < 0) q2.set(-q2.x, -q2.y, -q2.z, -q2.w);
				p1.lerp(p2, q);
				p1.z += 0.5 * Math.sin(Math.PI * q) * (j % 2 ? 1 : 0.2);
				b.mesh.matrix.compose(p1, q1.slerp(q2, q), S.setScalar(1));
				b.mesh.matrixWorldNeedsUpdate = true;
				b.mesh.visible = !shut;
				const thick = half < 0.01 ? lerp(1.22, 1, q) : 1;
				if (!shut) b.shape(lerp(half * lerp(0.9, 1, e), (R * Math.PI) / 8, q), lerp(0.135 * thick * lerp(0.84, 1, e), r, fat), q / R);
				b.uniforms.uHue.value = lerp(hues[i], ringHue, q);
				b.uniforms.uBrightness.value = lerp(0.62, 1, e) + 0.3 * Math.sin(Math.PI * clamp((flash[i] - late) / 1.3));
			});
			ring.mesh.visible = shut;
			if (shut) {
				ring.shape(lerp(0.135, r, fat));
				ring.mesh.matrix.copy(tilt);
				ring.mesh.matrixWorldNeedsUpdate = true;
			}
		}

		const toward = (x: number, end: number, dt: number) => (x < end ? Math.min(end, x + dt) : Math.max(end, x - dt));
		onFrame((_, dt) => {
			dt = Math.min(dt, 0.05);
			let moved = false;
			lit.forEach((x, i) => {
				// before the strokes gather, the signs that are still dark light up one after the other
				if (want && !on[i] && (i === 0 || on.slice(0, i).every(Boolean)) && lit.every((v, k) => !on[k] || v > 0.3)) {
					on[i] = true;
					flash[i] = 0;
				}
				const to = on[i] ? LIT : 0;
				if (x !== to || flash[i] < LIT) moved = true;
				lit[i] = reducedMotion ? to : toward(x, to, dt);
				flash[i] = reducedMotion ? LIT : Math.min(LIT, flash[i] + dt);
			});
			const ready = lit.every((x) => x > 0.9);
			const to = want && ready ? END : want ? g : START;
			if (g !== to) moved = true;
			g = reducedMotion ? to : toward(g, to, dt * (want ? 1 : 1.25));
			if (!reducedMotion) sway += dt;
			pose();
			// (nothing moves but the swaying: that may rest when the figure is left alone)
			return moved ? true : reducedMotion ? false : undefined;
		});
		pose();

		// a sign can also be chosen by touching it
		const at = (e: PointerEvent) => {
			if (g > START + 0.05) return -1;
			const box = canvas.getBoundingClientRect();
			return centre.findIndex((c) => {
				const p = project(root.localToWorld(p1.copy(c)));
				const q = project(root.localToWorld(p2.set(c.x + 0.72, c.y, c.z)));
				return Math.hypot(e.clientX - box.left - p.x, e.clientY - box.top - p.y) < Math.max(26, Math.hypot(q.x - p.x, q.y - p.y));
			});
		};
		let down: [number, number] | null = null;
		const press = (e: PointerEvent) => (down = [e.clientX, e.clientY]);
		const release = (e: PointerEvent) => {
			if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
			const i = at(e);
			if (i >= 0) choose(i);
		};
		const hover = (e: PointerEvent) => {
			if (e.pointerType === 'mouse' && !e.buttons) canvas.style.cursor = at(e) >= 0 ? 'pointer' : '';
		};
		canvas.addEventListener('pointerdown', press);
		canvas.addEventListener('pointerup', release);
		canvas.addEventListener('pointermove', hover);

		api = {
			light(i) {
				on[i] = true;
				flash[i] = 0;
				invalidate();
			},
			gather(yes) {
				want = yes;
				invalidate();
			}
		};
		return { dispose: () => (api = null) };
	}

	function choose(i: number) {
		chosen = i;
		together = false;
		api?.gather(false);
		api?.light(i);
	}
	function toggle() {
		together = !together;
		if (together) chosen = -1;
		api?.gather(together);
	}
	const line = $derived(together ? ringText : chosen >= 0 ? '' : t('Choose a sign to see what it did in this chapter.', 'یکی از علامت‌ها را انتخاب کنید تا ببینید در این فصل به چه کاری آمد.'));
</script>

<Scene3D
	{setup}
	height={330}
	camera={{ position: [0, 0, 13], target: [0, 0, 0], fov: 26 }}
	animate
	label={t('The signs plus, minus, times and divided by, made of glass. Their eight strokes can bend and close into a ring.', 'علامت‌های جمع، تفریق، ضرب و تقسیم از شیشه. هشت تکه‌شان می‌توانند خم شوند و یک حلقه بسازند.')}
/>
<div class="did" aria-live="polite">
	<!-- the lines lie on top of one another and keep the room of the longest, so that nothing below ever jumps -->
	{#each signs as s, i (i)}
		<p class:ghost={together || chosen !== i} aria-hidden={together || chosen !== i}><strong>{s.doing}</strong> {@html renderMathInText(s.did)}</p>
	{/each}
	<p class="ghost" aria-hidden="true">{ringText}</p>
	{#if line}<p>{line}</p>{/if}
</div>
<Controls align="center">
	<Segmented value={chosen} options={signs.map((s, i) => ({ value: i, label: s.name }))} label={t('Sign', 'علامت')} onchange={choose} />
	<Button variant="gold" onclick={toggle}>{together ? t('Take them apart', 'از هم جدایشان کنید') : t('Put them together', 'به هم وصلشان کنید')}</Button>
</Controls>

<style>
	.did {
		display: grid;
		padding: 0.2rem 1.5rem 1rem;
		text-align: center;
		color: var(--ink-dim);
	}
	.did p {
		grid-area: 1 / 1;
		align-self: center;
		justify-self: center;
		max-width: 34rem;
		margin: 0;
		text-wrap: balance;
	}
	.did strong {
		color: var(--ink-bright);
	}
	.ghost {
		visibility: hidden;
	}
</style>
