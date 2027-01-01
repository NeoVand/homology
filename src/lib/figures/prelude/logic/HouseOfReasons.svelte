<script lang="ts">
	// Take one stone away: Euclid's proof of the angle sum as a building of single stones (from the eighth film). Five axioms are the
	// foundation, an arch is the lemma, the hall with its dome is the theorem, the lookout on top the corollary, and the definition is
	// the plan. The sentences, and what falls with which stone, are in reasons.ts; the building is $lib/three/reasons-house.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import { isFa, num, t } from '$lib/i18n';
	import { renderMathInText } from '$lib/katex/render';
	import { Follow, clamp } from '$lib/three/motion';
	import { ANCHORS, CORNERS, reasonsHouse } from '$lib/three/reasons-house';
	import { fit, turnable } from '$lib/three/touch';
	import { PARTS, parts, stones, type Part } from './reasons';

	/** what the card speaks of: a part of the building, the plan, or a foundation stone (0 to 4) */
	type Choice = Part | 'plan' | number;
	let at = $state<Choice>('lookout');
	/** the stone that has been taken away */
	let gone = $state<number | null>(null);
	/** only the plan is there, nothing is built */
	const drawn = $derived(at === 'plan' && gone === null);

	const words = $derived(parts());
	const five = $derived(stones());
	const names = $derived(isFa() ? ['۱', '۲', '۳', '۴', '۵'] : ['I', 'II', 'III', 'IV', 'V']);
	const nth = $derived([t('first', 'اول'), t('second', 'دوم'), t('third', 'سوم'), t('fourth', 'چهارم'), t('fifth', 'پنجم')]);
	const card = $derived(
		typeof at === 'number'
			? { kind: t(`Axiom ${names[at]}`, `اصلِ ${nth[at]}`), says: five[at].says, why: five[at].need }
			: words[at]
	);
	const foot = $derived.by(() => {
		if (typeof at === 'number')
			return gone === at
				? t(
						'Without it the lemma has no proof, then the theorem has none, then the corollary. That does not make them false. They only have nothing to stand on.',
						'بدونِ آن، اول لم بی‌اثبات می‌ماند، بعد قضیه، بعد هم نتیجه. این یعنی غلط‌اند؟ نه. فقط دیگر روی چیزی نایستاده‌اند.'
					)
				: t('It stands on nothing itself: with an axiom one begins. The whole building stands on it.', 'خودش روی هیچ چیز نایستاده: کار را با اصل شروع می‌کنیم. ولی کلِ ساختمان روی آن ایستاده است.');
		if (at === 'plan') return gone === null ? t('So far nothing is built, and nothing is claimed.', 'هنوز چیزی ساخته نشده، و هنوز ادعایی هم نکرده‌ایم.') : t('The plan is still there, even without the stone.', 'سنگ نیست، ولی نقشه سرِ جایش است.');
		if (gone !== null)
			return t(`Without the ${nth[gone]} axiom this proof does not hold any more. Whether the sentence is true is another question.`, `بدونِ اصلِ ${nth[gone]} این اثبات دیگر سرِ پا نمی‌ماند. اینکه خودِ حرف درست است یا نه سؤالِ دیگری است.`);
		return {
			lookout: t('It stands on the theorem, the theorem on the lemma, and the lemma on all five stones.', 'روی قضیه ایستاده، قضیه روی لم، و لم روی هر پنج سنگ.'),
			hall: t('It stands on the lemma, and the lemma on all five stones.', 'روی لم ایستاده، و لم روی هر پنج سنگ.'),
			arch: t('It stands on all five stones.', 'روی هر پنج سنگ ایستاده است.')
		}[at];
	});

	function take(i: number) {
		gone = gone === i ? null : i;
		at = i;
	}
	function build() {
		gone = null;
		if (at === 'plan') at = 'lookout';
	}

	// ── the names beside the building, and their lines ──
	interface Mark {
		/** where the line ends, in the picture, and where it begins */
		x: number;
		y: number;
		from: number;
	}
	let marks = $state<Record<Part | 'plan', Mark> | null>(null);
	/** how much of a part is there only as its plan, for its name */
	let low = $state([0, 0, 0]);
	let W = $state(760);
	const narrow = $derived(W < 560);

	let api: { go(at: Choice, gone: number | null): void } | null = null;
	function setup(ctx: SceneContext) {
		const { scene, canvas, invalidate, pick, project, container, reducedMotion, THREE } = ctx;
		const fa = isFa();
		// Persian counts the stones from the right, and its names stand on the right
		const side = fa ? 1 : -1;
		const place = (i: number) => (fa ? 4 - i : i);
		const house = reasonsHouse(fa ? [...names].reverse() : names, fa ? 'fa' : 'en', invalidate);
		scene.add(house.root);
		const turn = turnable(ctx, { side: side * 0.3, low: 0, high: 0, reach: 0.62 });
		turn.cursor();

		let want: { at: Choice; gone: number | null } = { at, gone };
		let hot: Choice | null = null;
		const away = [0, 0, 0, 0, 0];
		const there = want.at === 'plan' || want.gone !== null ? [0, 0, 0] : [1, 1, 1];
		const plan = there.map((x) => 1 - x);
		const falls = [false, false, false];
		const on = away.map(() => new Follow(0.5, 7));
		const lit = there.map((x) => new Follow(0.7 * x, 5));

		const state = { away, on: away.map(() => 0.5), there, plan, lit: [0, 0, 0], falls };
		const step = (x: number, goal: number, by: number) => (x < goal ? Math.min(goal, x + by) : Math.max(goal, x - by));
		function run(dt: number) {
			const before = JSON.stringify(state);
			const still = reducedMotion;
			const move = (x: number, goal: number, seconds: number) => (still ? goal : step(x, goal, dt / seconds));
			for (let i = 0; i < 5; i++) away[place(i)] = move(away[place(i)], want.gone === i ? 1 : 0, 1.3);
			const out = want.gone !== null;
			const only = want.at === 'plan' && !out;
			// what is chosen and everything that it stands on is lit: a stone carries the whole building
			const top = typeof want.at === 'number' ? 3 : want.at === 'plan' ? 0 : PARTS.indexOf(want.at) + 1;
			for (let i = 0; i < 3; i++) {
				const ready = out ? away[place(want.gone!)] > 0.75 && (i === 0 || there[i - 1] < 0.3) : only ? i === 2 || there[i + 1] < 0.5 : away.every((x) => x < 0.05) && (i === 0 || there[i - 1] > 0.92);
				const goal = out || only ? 0 : 1;
				if (still || ready) {
					if (goal && there[i] === 0) falls[i] = true;
					if (!goal && there[i] === 1) falls[i] = false;
					// first the plan shines through the stones, then the stones go; and it goes when they are back
					plan[i] = goal ? (there[i] > 0.97 ? move(plan[i], 0, 0.6) : plan[i]) : move(plan[i], 1, 0.6);
					if (goal || plan[i] > 0.7) there[i] = move(there[i], goal, goal ? 1.9 : 1.1);
				}
				const bright = hot === PARTS[i] ? 0.18 : 0;
				// (one part after the other goes dark)
				lit[i].step(goal || !ready ? (i < top ? 1.3 : 0.34) + bright : 0, dt, still);
				state.lit[i] = lit[i].x;
			}
			for (let i = 0; i < 5; i++) {
				const chosen = want.at === i || (typeof want.at !== 'number' && want.at !== 'plan' && !out);
				on[i].step((chosen ? 1 : 0.42) + (hot === i ? 0.25 : 0), dt, still);
				state.on[place(i)] = on[i].x;
			}
			if (JSON.stringify(state) === before) return false;
			house.set(state);
			const now = plan.map((x, i) => (there[i] < 0.5 ? x : 0));
			if (now.some((x, i) => Math.abs(x - low[i]) > 0.02)) low = now;
			return true;
		}
		house.set(state);
		low = plan.slice();

		// ── the view, and where the names stand ──
		const q = new THREE.Vector3();
		let seen = '';
		function look() {
			const [w, h] = [container.clientWidth, container.clientHeight];
			const key = `${w} ${h} ${turn.side.toFixed(4)}`;
			if (key === seen) return false;
			seen = key;
			const small = w < 560;
			const pad = { names: small ? 54 : 96, free: small ? 8 : 30 };
			house.root.rotation.y = side * 0.3;
			house.root.updateMatrixWorld(true);
			fit(ctx, CORNERS.map((p) => p.clone().applyMatrix4(house.root.matrixWorld)), { up: 5.5, top: 14, bottom: small ? 30 : 44, left: fa ? pad.free : pad.names, right: fa ? pad.names : pad.free });
			house.root.rotation.y = turn.side;
			house.root.updateMatrixWorld(true);
			// (round parts have their outline beside their middle, whichever way they are turned)
			const at = (p: import('three').Vector3, round: boolean) => {
				q.copy(p);
				if (round) q.applyAxisAngle(THREE.Object3D.DEFAULT_UP, -turn.side);
				return project(q.applyMatrix4(house.root.matrixWorld));
			};
			const ends = { lookout: at(ANCHORS.lookout(side), true), hall: at(ANCHORS.hall(side), true), arch: at(ANCHORS.arch(side), false), plan: at(ANCHORS.plan(-side), true) };
			const far = small ? 16 : 62;
			const line = side * Math.max(...[ends.hall.x, ends.arch.x].map((x) => side * x)) + side * far;
			marks = Object.fromEntries(Object.entries(ends).map(([k, p]) => [k, { x: p.x, y: p.y, from: k === 'plan' ? p.x - side * (small ? 20 : 74) : line }])) as unknown as Record<Part | 'plan', Mark>;
			return true;
		}
		look();

		// ── pointing and clicking ──
		const under = (e: PointerEvent): Choice | null => {
			const hit = pick(e, house.pickables)[0]?.object.userData.part as string | undefined;
			if (!hit) return null;
			if (!hit.startsWith('stone')) return hit as Part;
			const i = place(+hit.slice(6));
			return i;
		};
		let from: [number, number] | null = null;
		const down = (e: PointerEvent) => (from = [e.clientX, e.clientY]);
		const up = (e: PointerEvent) => {
			if (!from || Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 6) return void (from = null);
			from = null;
			const what = under(e);
			if (typeof what === 'number') take(what);
			else if (what) at = what;
		};
		const over = (e: PointerEvent) => {
			if (e.pointerType !== 'mouse') return;
			const what = e.type === 'pointerleave' || e.buttons ? null : under(e);
			if (what === hot) return;
			hot = what;
			canvas.style.cursor = what === null ? 'grab' : 'pointer';
			invalidate();
		};
		canvas.addEventListener('pointerdown', down);
		canvas.addEventListener('pointerup', up);
		canvas.addEventListener('pointermove', over);
		canvas.addEventListener('pointerleave', over);

		api = {
			go(at, gone) {
				want = { at, gone };
				invalidate();
			}
		};
		return {
			update(_t: number, dt: number) {
				const moved = run(Math.min(dt, 0.05));
				return look() || moved;
			},
			dispose() {
				api = null;
				house.dispose();
			}
		};
	}
	$effect(() => {
		const [a, g] = [at, gone];
		api?.go(a, g);
	});

	// ── the small pictures beside the sentences: 150 × 104 ──
	type P = [number, number];
	const dir = (p: P, q: P) => Math.atan2(q[1] - p[1], q[0] - p[0]);
	/** the angle at p between the ways to a and to b */
	function wedge(p: P, a: P, b: P, r = 15) {
		const [s, e] = [dir(p, a), dir(p, b)];
		let d = e - s;
		while (d > Math.PI) d -= 2 * Math.PI;
		while (d < -Math.PI) d += 2 * Math.PI;
		const on = (x: number) => `${(p[0] + r * Math.cos(x)).toFixed(1)} ${(p[1] + r * Math.sin(x)).toFixed(1)}`;
		return `M${p[0]} ${p[1]}L${on(s)}A${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${on(s + d)}Z`;
	}
	// the corners of the triangle and of the four-sided shape
	const [A, B, C]: P[] = [[16, 88], [128, 88], [88, 24]];
	const Q: P[] = [[20, 84], [122, 92], [136, 30], [46, 14]];
</script>

{#snippet picture(w: Choice)}
	<svg viewBox="0 0 150 104" aria-hidden="true">
		{#if w === 'arch'}
			<path d={wedge([97, 32], [20, 32], [57, 74], 19)} class="a gold" /><path d={wedge([57, 74], [130, 74], [97, 32], 19)} class="a gold" />
			<path d="M8 32H142M8 74H142" class="l blue" /><path d="M116.9 11L37.1 95" class="l" />
		{:else if w === 'hall'}
			<path d={wedge(A, B, C, 19)} class="a gold" /><path d={wedge(C, [8, 24], A, 19)} class="a gold" />
			<path d={wedge(B, A, C, 19)} class="a rose" /><path d={wedge(C, [144, 24], B, 19)} class="a rose" />
			<path d={wedge(C, A, B, 19)} class="a teal" />
			<path d="M8 24H142" class="l blue" /><path d="M{A}L{B}L{C}Z" class="l" />
		{:else if w === 'lookout'}
			{#each [['gold', 0], ['teal', 1], ['violet', 2], ['rose', 3]] as const as [c, i] (i)}<path d={wedge(Q[i], Q[(i + 3) % 4], Q[(i + 1) % 4], 17)} class="a {c}" />{/each}
			<path d="M{Q[1]}L{Q[3]}" class="l blue cut" /><path d="M{Q.join('L')}Z" class="l" />
		{:else if w === 'plan'}
			<path d="M8 84L42 20H142L108 84Z" class="sheet" /><path d="M31 41H131M19 63H119" class="l blue" />
		{:else if w === 0}
			<path d="M34 74L116 30" class="l blue" /><circle cx="34" cy="74" r="4.5" class="p" /><circle cx="116" cy="30" r="4.5" class="p" />
		{:else if w === 1}
			<path d="M52 64.1L98 39.9" class="l blue" /><path d="M52 64.1L12 85.2M98 39.9L138 18.8" class="l blue more" /><circle cx="52" cy="64.1" r="4" class="p" /><circle cx="98" cy="39.9" r="4" class="p" />
		{:else if w === 2}
			<circle cx="75" cy="52" r="42" class="l blue" /><path d="M75 52L111.4 31" class="l gold" /><circle cx="75" cy="52" r="4" class="p" />
		{:else if w === 3}
			<path d="M20 78V60H38V78Z" class="a gold" /><path d="M20 22V78H66" class="l" /><g transform="rotate(-33 112 70)"><path d="M112 70V52H130V70Z" class="a gold" /><path d="M112 22V70H150" class="l" /></g>
		{:else if w === 4}
			<path d={wedge([52, 24.5], [140, 46], [36, 84], 17)} class="a gold" /><path d={wedge([39.6, 71.2], [140, 46], [52, 24.5], 17)} class="a gold" />
			<path d="M8 13.7L96 35.2" class="l blue" /><path d="M8 79.1L96 57" class="l blue" /><path d="M96 35.2L140 46M96 57L140 46" class="l blue more" /><path d="M57.3 4.5L34.2 91.5" class="l" /><circle cx="140" cy="46" r="4" class="p" />
		{/if}
	</svg>
{/snippet}

<div class="house">
	<div class="stage" bind:clientWidth={W}>
		<Scene3D
			{setup}
			height={narrow ? 356 : 470}
			controls={false}
			camera={{ fov: 15 }}
			label={t('A building of single stones: five foundation stones, an arch on them, a round hall with a dome on the arch, and a small lookout on top', 'ساختمانی از سنگ‌های تکی: پنج سنگِ پی، یک طاق روی آن‌ها، تالاری گرد با گنبد روی طاق، و یک اتاقکِ کوچک بالای همه')}
		/>
		{#if marks}
			{@const end = isFa() ? 1 : -1}
			<svg class="lines" aria-hidden="true">
				{#each PARTS as p, i (p)}<path d="M{marks[p].from - end * 7} {marks[p].y}H{marks[p].x}" class:here={at === p} style:opacity={1 - 0.55 * low[i]} /><circle cx={marks[p].x} cy={marks[p].y} r="2.4" class:here={at === p} style:opacity={1 - 0.55 * low[i]} />{/each}
				<path d="M{marks.plan.from + end * 7} {marks.plan.y}H{marks.plan.x}" class="ink" style:opacity={low[1]} /><circle cx={marks.plan.x} cy={marks.plan.y} r="2.4" class="ink" style:opacity={low[1]} />
			</svg>
			{#each PARTS as p, i (p)}
				<button type="button" class="name" class:here={at === p} class:low={low[i] > 0.5} class:right={end > 0} style="left:{marks[p].from}px;top:{marks[p].y}px" aria-pressed={at === p} onclick={() => (at = p)}>{words[p].kind}</button>
			{/each}
			<button type="button" class="name ink" class:here={at === 'plan'} class:right={end < 0} class:off={low[1] < 0.5} style="left:{marks.plan.from}px;top:{marks.plan.y}px" aria-pressed={at === 'plan'} tabindex={low[1] < 0.5 ? -1 : 0} onclick={() => (at = 'plan')}>{words.plan.kind}</button>
		{/if}
	</div>

	<div class="card" aria-live="polite">
		<div class="pic">{@render picture(at)}</div>
		<div class="text">
			<p class="says"><span class="kind ui">{card.kind}</span> {@html renderMathInText(card.says)}</p>
			<p class="why">{@html renderMathInText(card.why)}</p>
			<p class="foot">{foot}</p>
		</div>
	</div>

	<Controls>
		<div class="take ui" role="group" aria-label={t('Take a stone away', 'یک سنگ را بردارید')}>
			<span>{t('Take a stone away', 'یک سنگ را بیرون بکشید')}</span>
			{#each names as n, i (i)}<button type="button" class:on={gone === i} aria-pressed={gone === i} aria-label={t(`axiom ${i + 1}`, `اصلِ ${num(i + 1)}`)} onclick={() => take(i)}>{n}</button>{/each}
		</div>
		{#if gone !== null || drawn}
			<Button variant="gold" onclick={build}>{drawn ? t('Build it', 'بسازیدش') : t('Put it back', 'بگذاریدش سرِ جایش')}</Button>
		{:else}
			<Button onclick={() => (at = 'plan')}>{t('Only the plan', 'فقط نقشه')}</Button>
		{/if}
	</Controls>
</div>

<style>
	.stage {
		position: relative;
		direction: ltr;
		margin-top: 0.4rem;
	}
	.lines {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}
	.lines path {
		fill: none;
		stroke: var(--gold);
		stroke-width: 1.3;
	}
	.lines circle {
		fill: var(--gold);
	}
	.lines path.here {
		stroke: var(--gold-bright);
		stroke-width: 2;
	}
	.lines circle.here {
		fill: var(--gold-bright);
	}
	.lines path.ink {
		stroke: var(--day, #215a86) var(--night, #9fd3e8);
	}
	.lines circle.ink {
		fill: var(--day, #215a86) var(--night, #9fd3e8);
	}
	.name {
		position: absolute;
		z-index: 4;
		transform: translate(-100%, -52%);
		min-height: 2.1rem;
		padding: 0.2rem 0.35rem;
		border: 0;
		border-radius: 8px;
		background: none;
		font-family: var(--font-elegant);
		font-size: 1.45rem;
		font-weight: 500;
		line-height: 1;
		white-space: nowrap;
		color: var(--ink);
		cursor: pointer;
		transition: color 0.3s var(--ease), opacity 0.5s var(--ease);
	}
	.name.right {
		transform: translate(0, -52%);
	}
	:global(html[lang='fa']) .name {
		font-family: var(--font-body);
		font-size: 1.2rem;
	}
	.name:hover,
	.name.here {
		color: var(--gold-bright);
	}
	.name.low {
		opacity: 0.5;
	}
	.name.low.here {
		opacity: 1;
	}
	.name.ink {
		color: var(--day, #215a86) var(--night, #bfe3f2);
	}
	.name.ink.off {
		opacity: 0;
		pointer-events: none;
	}
	.card {
		display: flex;
		gap: 1.3rem;
		align-items: flex-start;
		min-height: 10.9rem;
		margin: 0.2rem 1.4rem 0.9rem;
		padding-top: 1rem;
		border-top: 1px solid var(--line-faint);
	}
	.pic {
		flex: none;
		width: 9.4rem;
	}
	.pic svg {
		display: block;
		width: 100%;
		overflow: visible;
	}
	.l {
		fill: none;
		stroke: var(--ink-bright);
		stroke-width: 1.8;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.l.blue {
		stroke: var(--blue);
	}
	.l.gold {
		stroke: var(--gold-bright);
	}
	.l.cut {
		stroke-dasharray: 5 5;
	}
	.l.more {
		stroke-dasharray: 1 5;
	}
	.sheet {
		fill: color-mix(in srgb, var(--blue) 9%, transparent);
		stroke: color-mix(in srgb, var(--blue) 45%, transparent);
		stroke-width: 1;
	}
	.a {
		--c: var(--gold-bright);
		fill: color-mix(in srgb, var(--c) 36%, transparent);
		stroke: var(--c);
		stroke-width: 1;
		stroke-linejoin: round;
	}
	.a.rose {
		--c: var(--rose);
	}
	.a.teal {
		--c: var(--teal);
	}
	.a.violet {
		--c: var(--violet);
	}
	.p {
		fill: var(--gold-bright);
	}
	.text {
		flex: 1;
		min-width: 0;
	}
	.text p {
		margin: 0 0 0.5rem !important;
		text-indent: 0;
		line-height: 1.5;
	}
	.says {
		color: var(--ink-bright);
		font-size: 1.05rem;
	}
	.kind {
		margin-inline-end: 0.35rem;
		font-size: 0.76rem;
		font-weight: 650;
		color: var(--gold);
	}
	.why {
		font-size: 0.95rem;
		color: var(--ink-dim);
	}
	.foot {
		font-size: 0.95rem;
		color: var(--ink);
	}
	.take {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.35rem;
		font-size: 0.76rem;
		color: var(--ink-dim);
	}
	.take span {
		margin-inline-end: 0.3rem;
	}
	.take button {
		min-width: 2.1rem;
		min-height: 2.1rem;
		padding: 0 0.4rem;
		border: 1px solid rgba(216, 178, 110, 0.32);
		border-radius: 7px;
		background: transparent;
		font-family: var(--font-elegant);
		font-size: 1.02rem;
		font-weight: 600;
		line-height: 1;
		color: var(--ink);
		cursor: pointer;
		transition: background-color 0.15s var(--ease), border-color 0.15s var(--ease);
	}
	:global(html[lang='fa']) .take button {
		font-family: var(--font-body);
	}
	.take button:hover {
		border-color: rgba(216, 178, 110, 0.62);
		background: rgba(216, 178, 110, 0.08);
	}
	.take button.on {
		border-style: dashed;
		border-color: var(--gold-bright);
		background: rgba(216, 178, 110, 0.16);
		color: var(--gold-bright);
	}
	@container figure (max-width: 38rem) {
		.name {
			font-size: 1.1rem;
			padding-inline: 0.2rem;
		}
		:global(html[lang='fa']) .name {
			font-size: 1rem;
		}
		.card {
			display: block;
			min-height: 20rem;
			margin-inline: 1rem;
		}
		:global(html[lang='fa']) .card {
			min-height: 18rem;
		}
		.pic {
			float: inline-start;
			width: 6.6rem;
			margin: 0.15rem 0;
			margin-inline-end: 0.9rem;
			margin-block-end: 0.3rem;
		}
	}
</style>
