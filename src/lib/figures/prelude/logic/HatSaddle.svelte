<script lang="ts">
	// Make a curved world yourself (from the eighth film): one round sheet of paper. To the left a slice is cut out and the edges come together:
	// a hat. To the right the sheet is cut open and one more slice is put in: a saddle. Every length on the paper stays what it was
	// ($lib/three/sheet, tested), so a circle round the middle gets shorter than 2πr, or longer.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import { num, t } from '$lib/i18n';
	import { renderMathInText } from '$lib/katex/render';
	import { Laid, type Emb } from '$lib/three/lay';
	import { Follow, lerp, seg } from '$lib/three/motion';
	import { Sheet, depthFor, flat, hat, saddle, type Bend } from '$lib/three/sheet';
	import { fit, turnable } from '$lib/three/touch';

	/** −1: the hat; 0: the flat sheet; 1: the saddle */
	let x = $state(0);
	/** how large the slice is, in degrees */
	let slice = $state(75);

	// what happens on the way to the left and to the right, in parts of the slider
	const CUT = [0.02, 0.22];
	const OUT = [0.22, 0.56];
	const CLOSE = [0.56, 1];
	const OPEN = [0.02, 0.22];
	const IN = [0.24, 1];

	const degrees = $derived(x < -CUT[1] ? 360 - slice : x > 0.99 ? 360 + slice : 360);
	const share = $derived((degrees / 360).toFixed(2));
	const says = $derived.by(() => {
		const s = num(slice);
		if (Math.abs(x) < 0.02) return t('A flat sheet. Around the middle point there are 360° of paper, and the circle is \\(2\\pi r\\) long.', 'یک کاغذِ صاف. دورِ نقطهٔ وسط ۳۶۰ درجه کاغذ هست و طولِ دایره \\(2\\pi r\\) است.');
		if (x < 0) {
			if (x > -CUT[1]) return t(`We cut a slice of ${s}° out of the sheet.`, `یک برشِ ${s} درجه‌ای از کاغذ جدا می‌کنیم.`);
			if (x > -CLOSE[0]) return t(`${num(360 - slice)}° of paper are left, and a gap.`, `${num(360 - slice)} درجه کاغذ مانده است و یک شکاف.`);
			if (x > -0.99) return t('We pull the two edges together. The paper can’t lie flat any more.', 'دو لبه را به هم می‌رسانیم. کاغذ دیگر صاف نمی‌ماند.');
			return t(`Around the middle point there are only ${num(360 - slice)}° now. The circle is shorter than \\(2\\pi r\\): ${num(+share)} times that. The sheet has become a hat.`, `حالا دورِ نقطهٔ وسط فقط ${num(360 - slice)} درجه کاغذ هست. دایره از \\(2\\pi r\\) کوتاه‌تر است: ${num(+share)} برابرِ آن. کاغذ کلاه شده است.`);
		}
		if (x < OPEN[1]) return t('We cut the sheet open, from the edge to the middle.', 'کاغذ را از لبه تا وسط می‌بُریم.');
		if (x < 0.99) return t(`We put in one more slice of ${s}°. The sheet has to make room for it.`, `یک برشِ ${s} درجه‌ای اضافه در آن می‌گذاریم. کاغذ باید برایش جا باز کند.`);
		return t(`Around the middle point there are ${num(360 + slice)}° now. The circle is longer than \\(2\\pi r\\): ${num(+share)} times that. The sheet goes up here and down there, like a saddle.`, `حالا دورِ نقطهٔ وسط ${num(360 + slice)} درجه کاغذ هست. دایره از \\(2\\pi r\\) بلندتر است: ${num(+share)} برابرِ آن. کاغذ یک جا بالا می‌رود و یک جا پایین، مثلِ زین.`);
	});

	let W = $state(800);
	const H = $derived(W < 560 ? 330 : 430);
	let api: { to(x: number, slice: number): void } | null = null;
	$effect(() => {
		const args = [x, slice] as const;
		api?.to(...args);
	});

	function setup(ctx: SceneContext) {
		const { THREE, scene, container, reducedMotion, invalidate } = ctx;
		const G = new THREE.Group();
		scene.add(G);
		const R = 1.35;
		const RING = 0.6 * R; // one of the printed rings
		const print = { ring: R / 5, ray: Math.PI / 12 };
		const sheet = new Sheet({ ...print, around: 190, out: 24 });
		const part = new Sheet({ ...print, around: 48, out: 24, order: 4 });
		const extra = new Sheet({ ...print, around: 48, out: 24, golden: true, order: 4 });
		G.add(sheet, part, extra);
		const ring = [new Laid({ color: 'ivory', n: 260, width: 0.0125 }), new Laid({ color: 'ivory', n: 80, width: 0.0125 })];
		const cuts = [0, 1, 2].map(() => new Laid({ color: 'rose', n: 24, width: 0.011, order: 9 }));
		G.add(...ring.map((l) => l.group), ...cuts.map((l) => l.group));

		const turn = turnable(ctx, { side: 0, up: 0.72, reach: 0.7, low: 0.35, high: 1.25 });
		const at = new Follow(x, 9);
		const size = new Follow(slice, 9);
		let goal = { x, slice };
		const v = new THREE.Vector3();

		/** the same paper, moved */
		const moved = (b: Bend, dx: number, dy: number, dz: number): Bend => (a, r, out) => {
			b(a, r, out);
			out.x += dx;
			out.y += dy;
			out.z += dz;
			return out;
		};
		const on = (b: Bend): Emb => (a, r, out) => b(a, r, out);
		/** the slice waits here, flat on the table in front of the sheet: its tip, this far from the middle */
		const WAIT = 1.14 * R;
		// the depth of the saddle is found by trying; remembered, because the slider asks for the same ones again
		const depths = new Map<number, number>();
		const deep = (paper: number) => {
			const key = Math.round(paper * 2000);
			if (!depths.has(key)) depths.set(key, depthFor(key / 2000));
			return depths.get(key)!;
		};
		const points: InstanceType<typeof THREE.Vector3>[] = [];
		const see = (b: Bend, from: number, to: number) => {
			for (let i = 0; i <= 24; i++) points.push(b(lerp(from, to, i / 24), R, new THREE.Vector3()));
		};

		function draw() {
			const [p, al] = [at.x, (size.x * Math.PI) / 180];
			// whatever is cut or joined is seen from the front; the finished saddle is turned a little, so that one sees its back, too
			const side = turn.side + 0.5 * seg(p, 0.84, 1);
			G.rotation.set(turn.up, side, 0);
			points.length = 0;
			part.visible = extra.visible = false;
			for (const l of [...cuts, ring[1]]) l.show({ opacity: 0 });
			if (p <= 0) {
				const q = -p;
				const paper = 2 * Math.PI - al;
				const cut = seg(q, CUT[0], CUT[1]);
				const out = seg(q, OUT[0], OUT[1]);
				const close = seg(q, CLOSE[0], CLOSE[1]);
				const gone = q > CUT[0];
				// it rises as it closes, so that its rim stays at the same height
				const h = R * Math.sqrt(Math.max(0, 1 - (paper / lerp(paper, 2 * Math.PI, close)) ** 2));
				const body = moved(hat(paper, lerp(paper, 2 * Math.PI, close)), 0, h * 0.72, 0);
				if (!gone) {
					sheet.lay(flat, { from: Math.PI, to: 3 * Math.PI, radius: R });
					ring[0].lay(on(flat), (s) => [Math.PI + 2 * Math.PI * s, RING]);
					see(flat, 0, 2 * Math.PI);
				} else {
					sheet.lay(body, { from: -paper / 2, to: paper / 2, radius: R });
					ring[0].lay(on(body), (s) => [(s - 0.5) * paper, RING], { hidden: 0 });
					see(body, -paper / 2, paper / 2);
					points.push(body(0, 0, new THREE.Vector3()));
					// the slice comes out towards us, and fades away on the table before we step near to the hat
					const away = seg(q, CLOSE[0] + 0.02, 0.78);
					const piece = moved(flat, 0, 0.1 * Math.sin(Math.PI * out), WAIT * out);
					part.lay(piece, { from: -al / 2, to: al / 2, radius: R, opacity: 1 - away });
					ring[1].lay(on(piece), (s) => [(s - 0.5) * al, RING], { opacity: 1 - away });
					for (const i of [0, 1]) cuts[i].lay(on(flat), (s) => [(i - 0.5) * al, R * (1 - s)], { to: cut, opacity: 1 - seg(q, OUT[0], OUT[0] + 0.08), hidden: 0 });
				}
			} else {
				const cut = seg(p, OPEN[0], OPEN[1]);
				const into = seg(p, IN[0], IN[1]);
				// first the sheet makes room, then the slice comes, and then it is bent like the gap
				const room = seg(into, 0, 0.62);
				const come = seg(into, 0.2, 0.9);
				const bent = seg(into, 0.34, 0.96);
				const gap = al * room;
				const body = saddle(deep(2 * Math.PI + gap));
				sheet.lay(body, { from: gap / 2, to: 2 * Math.PI + gap / 2, radius: R });
				ring[0].lay(on(body), (s) => [gap / 2 + 2 * Math.PI * s, RING], { hidden: 0 });
				see(body, 0, 2 * Math.PI + gap);
				cuts[2].lay(on(flat), (s) => [0, R * (1 - s)], { to: cut, opacity: p > OPEN[0] ? 1 - seg(into, 0, 0.1) : 0, hidden: 0 });
				// the new slice appears on the table in front of the sheet, and goes in
				const arrive = seg(p, 0.12, 0.24);
				const wedge = moved(saddle(deep(2 * Math.PI + gap) * bent), 0, 0.12 * (1 - come), WAIT * (1 - come));
				extra.lay(wedge, { from: -al / 2, to: al / 2, radius: R, opacity: arrive });
				ring[1].lay(on(wedge), (s) => [(s - 0.5) * al, RING], { opacity: arrive });
			}
			// the camera leaves room for the slice before it comes, and steps near again when it has found its place
			const q = Math.abs(p);
			const wait = p < 0 ? seg(q, 0, OUT[1]) * (1 - seg(q, 0.74, 1)) : seg(q, 0, 0.14) * (1 - seg(q, 0.55, 1));
			for (const s of [-1, 0, 1]) points.push(new THREE.Vector3((s * al * R) / 3, 0, lerp(R, WAIT + R, wait)));
			const [cu, su, cs, ss] = [Math.cos(turn.up), Math.sin(turn.up), Math.cos(side), Math.sin(side)];
			for (const k of points) {
				const [X, Z] = [k.x * cs + k.z * ss, k.z * cs - k.x * ss];
				k.set(X, k.y * cu - Z * su, k.y * su + Z * cu);
			}
			for (const s of [-1, 1]) points.push(v.clone().set(s * R * 1.06, 0, 0));
			fit(ctx, points, { left: 18, right: 18, top: 16, bottom: 16 });
		}
		api = {
			to(x, slice) {
				goal = { x, slice };
				invalidate();
			}
		};
		let seen = '';
		return {
			update(_t: number, dt: number) {
				const a = at.step(goal.x, dt, reducedMotion);
				const b = size.step(goal.slice, dt, reducedMotion);
				const view = `${turn.side} ${turn.up} ${container.clientWidth} ${container.clientHeight}`;
				if (!a && !b && view === seen) return false;
				seen = view;
				draw();
				return true;
			},
			dispose: () => (api = null)
		};
	}
</script>

<div class="paper" bind:clientWidth={W}>
	<Scene3D {setup} height={H} controls={false} camera={{ fov: 22 }} label={t('A round sheet of paper that becomes a hat when a slice is taken out, and a saddle when a slice is put in', 'کاغذی گرد که اگر برشی از آن برداریم کلاه می‌شود و اگر برشی به آن اضافه کنیم زین')} />
	<p class="angle nums" dir="ltr">
		{@html renderMathInText(degrees === 360 ? '\\(360°\\)' : degrees < 360 ? `\\(360° - ${slice}° = ${degrees}°\\)` : `\\(360° + ${slice}° = ${degrees}°\\)`)}
	</p>
	<p class="says" aria-live="polite">{@html renderMathInText(says)}</p>
	<Controls>
		<div class="way ui" dir="ltr">
			<span>{t('Hat', 'کلاه')}</span>
			<Slider bind:value={x} min={-1} max={1} step={0.005} format={(v) => (v < -0.02 ? t('towards the hat', 'به‌سمتِ کلاه') : v > 0.02 ? t('towards the saddle', 'به‌سمتِ زین') : t('flat', 'صاف'))} label={t('Take a slice out, or put one in', 'یک برش بردارید یا یکی اضافه کنید')} />
			<span>{t('Saddle', 'زین')}</span>
		</div>
		<Slider bind:value={slice} min={30} max={120} step={15} label={t('Size of the slice', 'اندازهٔ برش')} format={(v) => `${num(v)}°`} />
	</Controls>
</div>

<style>
	.paper {
		padding-top: 0.3rem;
	}
	.angle {
		margin: 0.3rem auto 0 !important;
		text-align: center;
		text-indent: 0;
		color: var(--ink-bright);
	}
	.says {
		max-width: 38rem;
		min-height: 5em;
		margin: 0.2rem auto 0.4rem !important;
		padding: 0 1rem;
		text-align: center;
		text-indent: 0;
		text-wrap: balance;
		color: var(--ink-bright);
	}
	.way {
		display: flex;
		flex: 1.4 1 17rem;
		align-items: center;
		gap: 0.7rem;
		font-size: 0.8rem;
		color: var(--ink-dim);
	}
	.way :global(.val),
	.way :global(.lbl) {
		display: none;
	}
	@container figure (max-width: 30rem) {
		.says {
			min-height: 6.6em;
		}
	}
</style>
