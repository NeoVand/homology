<script lang="ts">
	// Three kinds of sentences, each with the question that goes with it (from the seventh film): a definition gives a name, a theorem makes a
	// promise, a proof says why the promise is kept. All three speak about the pond of 0.6, and the turns are counted as they are there (way.ts).
	import Svg from '$lib/components/svg/Svg.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import StepControls from '$lib/components/ui/StepControls.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { along, even, lay, pull, turned, type Pt, type Walk } from '$lib/figures/prelude/circle/way';
	import { pathD } from '$lib/figures/topology/homotopy/geom';
	import { num, t } from '$lib/i18n';
	import { renderMathInText } from '$lib/katex/render';

	type Kind = 'definition' | 'theorem' | 'proof';
	let kind = $state<Kind>('definition');
	let walk = $state<Walk>('once');
	/** how much of the way has been walked */
	let clock = $state(1);
	let playing = $state(false);
	/** how far the path is pulled across the pond */
	let pulled = $state(0);
	let step = $state(0);

	const FIRST = even(lay('once'));
	const EAST = FIRST.reduce((b, p, i) => (p[0] - Math.abs(p[1]) > FIRST[b][0] - Math.abs(FIRST[b][1]) ? i : b), 0);
	const FAR = 3.7;
	const path = $derived.by((): Pt[] => {
		if (kind === 'definition') return even(lay(walk));
		if (kind === 'theorem') return pulled ? pull(FIRST, EAST, [-FAR * pulled, 0.25 * pulled], 1.15) : FIRST;
		return step === 1 ? pull(pull(FIRST, 200, [-0.05, -0.42], 0.9), 330, [0.12, 0.38], 0.8) : FIRST;
	});
	const turns = $derived(turned(path, [0, 0]));
	/** once the path has gone over the boat, the first half of the promise is broken, whatever comes afterwards */
	const crossed = $derived(kind === 'theorem' && turns.turns !== 1);

	// the drawing: one unit is S wide, the boat is in the middle
	const S = 50;
	const at = ([x, y]: Pt): Pt => [160 + S * x, 150 - S * y];
	const d = $derived(pathD(path.map(at), true, 1));
	const ghost = pathD(FIRST.map(at), true, 1);

	const l = $derived(along(path));
	const where = $derived.by(() => {
		const to = clock * l[path.length];
		let i = l.findIndex((x) => x >= to - 1e-9);
		if (i < 0) i = path.length;
		return i;
	});
	const walker = $derived(at(path[where % path.length]));
	/** how far the lamp has turned so far, in turns, and the line that shows it, a little further out with every turn */
	const soFar = $derived((turns.angle[where] - turns.angle[0]) / (2 * Math.PI));
	const spiral = $derived.by(() => {
		const all = soFar * 2 * Math.PI;
		const m = Math.ceil(Math.abs(all) / 0.06);
		if (m < 2) return '';
		return pathD(
			Array.from({ length: m + 1 }, (_, k): Pt => {
				const a = (all * k) / m;
				const r = 25 + 5.5 * (Math.abs(a) / (2 * Math.PI));
				return [160 + r * Math.cos(turns.angle[0] + a), 150 - r * Math.sin(turns.angle[0] + a)];
			}),
			false,
			1
		);
	});
	const beam = $derived.by(() => {
		const [dx, dy] = [walker[0] - 160, walker[1] - 150];
		const n = Math.hypot(dx, dy) || 1;
		const [u, v] = [(-dy / n) * 9, (dx / n) * 9];
		return `M160 150L${walker[0] + u} ${walker[1] + v}L${walker[0] - u} ${walker[1] - v}Z`;
	});
	/** where one turns round, and the tree a step further out */
	const tree = at(lay('back')[240].map((x) => 1.2 * x) as Pt);

	function look(v: Kind) {
		kind = v;
		playing = false;
		clock = 1;
		pulled = 0;
		step = 0;
	}
	function go(v: Walk) {
		walk = v;
		clock = 0;
		playing = true;
	}

	const asks = $derived({
		definition: t('Do I know an example?', 'مثالی برایش می‌شناسم؟'),
		theorem: t('What is needed, and what do I get?', 'چه لازم دارد، و چه می‌دهد؟'),
		proof: t('What is the reason?', 'دلیلش چیست؟')
	});
	const n = $derived(turns.turns);
	const says = $derived.by(() => {
		if (kind === 'definition') {
			if (clock < 1) return t(`So far the lamp has made ${soFar.toFixed(2)} turns.`, `چراغ تا اینجا ${num(+soFar.toFixed(2))} دور زده است.`);
			return walk === 'once'
				? t('Once round the boat: the winding number is \\(1\\).', 'یک بار دورِ قایق: عدد پیچش \\(1\\) است.')
				: walk === 'twice'
					? t('Twice round the boat: the winding number is \\(2\\).', 'دو بار دورِ قایق: عدد پیچش \\(2\\) است.')
					: t('To the tree and back again: the lamp has turned back, too. The winding number is \\(0\\).', 'تا درخت و برگشت: چراغ هم همان‌قدر برگشته است. عدد پیچش \\(0\\) است.');
		}
		if (kind === 'theorem') {
			if (n === null) return t('Now the path runs over the boat. The first half is broken, and nothing is promised any more.', 'حالا راه از روی قایق می‌گذرد. نیمهٔ اول شکسته است و دیگر هیچ قولی در کار نیست.');
			if (crossed) return t('The path has gone across the boat, and the number has jumped to \\(0\\). The promise was not broken. It never spoke about this case.', 'راه از روی قایق رد شد و عدد پرید روی \\(0\\). کسی زیرِ قولش نزده است؛ قول اصلاً دربارهٔ این حالت نبود.');
			return pulled
				? t('Bent as much as you like, and the number is still \\(1\\).', 'هرچقدر هم که خمش کنید، عدد هنوز \\(1\\) است.')
				: t('Pull at the path. Can you make the number change?', 'راه را بکشید. می‌توانید کاری کنید که عدد عوض شود؟');
		}
		return [
			t('The lamp ends as it began, looking at the same spot. So its turns are a whole number.', 'چراغ آخرِ راه رو به همان جایی است که اولِ راه بود. پس تعدادِ دورهایش عددِ صحیح است.'),
			t('A slightly different path, slightly different turns of the lamp: all in all the number could only move within the narrow band.', 'راهی که کمی عوض شده، چراغی که کمی جورِ دیگر چرخیده: عدد روی هم فقط می‌توانست داخلِ همین نوارِ باریک جابه‌جا شود.'),
			t('But in the band there is no other whole number. So it has not moved at all.', 'ولی در این نوار هیچ عددِ صحیحِ دیگری نیست. پس عدد اصلاً از جایش تکان نخورده است.')
		][step];
	});
	const proof = $derived([
		t('After a closed path, the lamp has made a whole number of turns.', 'وقتی راه بسته باشد، چراغ آخرش تعدادِ صحیحی دور زده است.'),
		t('If the path moves only a little, that number could change only a little.', 'اگر راه فقط کمی جابه‌جا شود، این عدد هم فقط می‌تواند کمی عوض شود.'),
		t('But a whole number cannot change by a little. So it does not change at all. ∎', 'ولی عددِ صحیح نمی‌تواند «کمی» عوض شود. پس اصلاً عوض نمی‌شود. ∎')
	]);
</script>

<div class="kinds">
	<div class="stage">
		<div class="pic">
			<Svg viewBox="0 0 320 {kind === 'proof' ? 356 : 300}" maxHeight={kind === 'proof' ? 356 : 300} label={t('A closed path round a boat with a lamp', 'راهی بسته دورِ قایقی که چراغ دارد')}>
				<ellipse cx="160" cy="150" rx="152" ry="143" class="water" />
				{#if kind === 'proof' && step === 1}<path d={ghost} class="ghost" />{/if}
				{#if kind === 'definition' && walk === 'back'}
					<g transform="translate({tree[0]} {tree[1]})">
						<path d="M0 14V2" class="trunk" /><circle cx="0" cy="-6" r="11" class="crown" />
					</g>
				{/if}
				{#if kind === 'definition'}<path d={beam} class="beam" />{/if}
				<path {d} class="path" class:off={n === null} />
				<g transform="translate(160 150)">
					<path d="M -17 -6.5 C -6 -10 8 -8.5 19 0 C 8 8.5 -6 10 -17 6.5 Z" class="hull" />
					<path d="M -14.5 -4.6 C -5 -7.2 6 -6 13.6 0 C 6 6 -5 7.2 -14.5 4.6 Z" class="deck" />
					<path d="M -8 -6.4 V 6.4" class="seat" />
					<circle r="3.6" class="lamp" />
				</g>
				{#if kind === 'definition'}
					<path d={spiral} class="spiral" />
					<circle cx={walker[0]} cy={walker[1]} r="6" class="walker" />
				{/if}
				{#if kind === 'proof'}
					<!-- the line of numbers, and what “a little” means on it -->
					<g transform="translate(0 334)">
						<path d="M34 0H286" class="axis" />
						<rect x={118 - 20} y="-11" width="40" height="22" rx="11" class="band" class:on={step > 0} />
						{#each [0, 1, 2, 3] as v (v)}
							<g transform="translate({34 + 84 * v} 0)" class="stop" class:on={v === 1}>
								<circle r={v === 1 ? 6 : 4} />
								<text y="-15">{v}</text>
							</g>
						{/each}
					</g>
				{/if}
			</Svg>
		</div>
		<div class="card">
			<div class="label ui">{{ definition: t('Definition', 'تعریف'), theorem: t('Theorem', 'قضیه'), proof: t('Proof', 'اثبات') }[kind]}</div>
			{#if kind === 'definition'}
				<p>{t('Take a closed path and a point that is not on it. Somebody at that point keeps a lamp on whoever walks once along the path. How often the lamp has turned round at the end, all in all, is called the ', 'یک راهِ بسته و نقطه‌ای را در نظر بگیرید که روی آن راه نیست. کسی در آن نقطه نشسته و چراغش را رو به رهگذری می‌گیرد که راه را یک بار می‌رود. به تعدادِ دورهایی که چراغ تا آخر، روی هم، زده است می‌گوییم ')}<b class="new">{t('winding number', 'عدد پیچشِ')}</b>{t(' of the path.', ' آن راه.')}</p>
			{:else if kind === 'theorem'}
				<p><span class="if" class:broken={crossed}>{t('If a closed path is pushed and pulled, and on the way it never touches the point,', 'اگر یک راهِ بسته را بکشیم و هُل بدهیم و در این بین هیچ‌وقت به آن نقطه نخورد،')}</span> <span class="then" class:idle={crossed}>{t('then its winding number stays the same.', 'آنگاه عدد پیچشش عوض نمی‌شود.')}</span></p>
				<ul class="check ui">
					<li class:bad={crossed}><span class="mark" aria-hidden="true">{crossed ? '✗' : '✓'}</span>{t('needed: never touches the point', 'لازم: به نقطه نخورد')}</li>
					<li class="get" class:idle={crossed}><span class="mark" aria-hidden="true">{crossed ? '–' : '✓'}</span>{crossed ? (n === null ? t('nothing is promised', 'قولی در کار نیست') : t('nothing is promised: now it is', 'قولی در کار نیست: حالا شده')) : t('you get: the number stays', 'می‌دهد: عدد می‌ماند')} <b>{n === null ? '' : num(n)}</b></li>
				</ul>
			{:else}
				<ol class="why">
					{#each proof as s, i (i)}<li class:on={i === step}>{s}</li>{/each}
				</ol>
			{/if}
			<p class="ask">{asks[kind]}</p>
		</div>
	</div>
	<p class="says" aria-live="polite">{@html renderMathInText(says)}</p>
	<Controls>
		<Segmented
			bind:value={() => kind, look}
			label={t('Which kind of sentence', 'چه جور جمله‌ای')}
			options={[
				{ value: 'definition', label: t('A name', 'اسم می‌گذارد') },
				{ value: 'theorem', label: t('A promise', 'قول می‌دهد') },
				{ value: 'proof', label: t('A reason', 'می‌گوید چرا') }
			]}
		/>
		{#if kind === 'definition'}
			<Segmented
				bind:value={() => walk, go}
				label={t('An example', 'یک مثال')}
				options={[
					{ value: 'once', label: t('once round', 'یک دور') },
					{ value: 'twice', label: t('twice', 'دو دور') },
					{ value: 'back', label: t('to the tree and back', 'تا درخت و برگشت') }
				]}
			/>
			<Timeline bind:value={clock} bind:playing duration={walk === 'twice' ? 7 : 5} even from={t('set out', 'شروع')} to={t('back again', 'پایان')} label={t('The walk', 'راه رفتن')} />
		{:else if kind === 'theorem'}
			<Timeline bind:value={pulled} duration={6} from={t('as it was', 'همان‌طور که بود')} to={t('across the boat', 'آن طرفِ قایق')} label={t('Pull the path', 'کشیدنِ راه')} />
		{:else}
			<StepControls bind:step count={3} interval={5200} />
		{/if}
	</Controls>
</div>

<style>
	.stage {
		display: grid;
		grid-template-columns: minmax(0, 21rem) minmax(0, 24rem);
		justify-content: center;
		align-items: center;
		gap: 1.8rem;
		padding: 0.9rem 1.4rem 0;
		min-height: 23rem;
	}
	.pic {
		direction: ltr;
	}
	.water {
		fill: var(--day, #dfeaf3) var(--night, #0e1c36);
	}
	.path {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 3.2;
		stroke-linejoin: round;
	}
	.path.off {
		stroke: var(--rose);
	}
	.ghost {
		fill: none;
		stroke: var(--ink-faint);
		stroke-width: 1.5;
		stroke-dasharray: 3 5;
	}
	.beam {
		fill: var(--day, rgba(240, 178, 60, 0.34)) var(--night, rgba(255, 226, 150, 0.3));
	}
	.spiral {
		fill: none;
		stroke: var(--violet);
		stroke-width: 3;
		stroke-linecap: round;
	}
	.walker {
		fill: var(--gold-bright);
		stroke: var(--panel-solid);
		stroke-width: 2;
	}
	.hull {
		fill: var(--day, #6f4a22) var(--night, #8a6236);
		stroke: var(--panel-solid);
		stroke-width: 1.2;
	}
	.deck {
		fill: var(--day, #c89b62) var(--night, #54381f);
	}
	.seat {
		stroke: var(--day, #6f4a22) var(--night, #a77a48);
		stroke-width: 2;
	}
	.lamp {
		fill: var(--day, #fff0b8) var(--night, #ffe39a);
		stroke: var(--gold);
		stroke-width: 1.4;
	}
	.trunk {
		stroke: var(--day, #6f4a22) var(--night, #a77a48);
		stroke-width: 4;
		stroke-linecap: round;
	}
	.crown {
		fill: var(--day, #5f9a63) var(--night, #3f7a55);
	}
	.axis {
		stroke: var(--ink-ghost);
		stroke-width: 1.4;
	}
	.band {
		fill: color-mix(in srgb, var(--teal) 26%, transparent);
		stroke: var(--teal);
		stroke-width: 1.2;
		opacity: 0;
		transition: opacity 0.4s var(--ease);
	}
	.band.on {
		opacity: 1;
	}
	.stop circle {
		fill: var(--ink-faint);
	}
	.stop text {
		text-anchor: middle;
		font-family: 'KaTeX_Main', serif;
		font-size: 16px;
		fill: var(--ink-dim);
	}
	.stop.on circle {
		fill: var(--gold-bright);
	}
	.stop.on text {
		fill: var(--gold-bright);
	}

	.card {
		border-inline-start: 2px solid var(--line-strong);
		padding-inline-start: 1.3rem;
	}
	.label {
		font-size: 0.72rem;
		font-weight: 650;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: var(--gold);
		margin-bottom: 0.5rem;
	}
	.card p {
		margin: 0;
		text-indent: 0;
		font-size: 1.06rem;
		line-height: 1.62;
		color: var(--ink);
	}
	.new {
		color: var(--gold-bright);
		font-weight: 600;
	}
	.if {
		color: var(--gold-bright);
	}
	.if.broken {
		color: var(--rose);
	}
	.then {
		color: var(--teal);
	}
	.then.idle {
		opacity: 0.5;
	}
	.check {
		margin: 0.8rem 0 0;
		padding: 0;
		list-style: none;
		font-size: 0.82rem;
		color: var(--gold);
	}
	.check li {
		display: flex;
		align-items: baseline;
		gap: 0.5rem;
		margin: 0.25rem 0;
	}
	.check li::before {
		content: none;
	}
	.check .get {
		color: var(--teal);
	}
	.check li.bad {
		color: var(--rose);
	}
	.check li.idle {
		color: var(--ink-faint);
	}
	.mark {
		width: 1em;
		text-align: center;
	}
	.why {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.why li {
		margin: 0 0 0.55rem;
		padding: 0;
		font-size: 1.04rem;
		line-height: 1.55;
		color: var(--ink-faint);
		transition: color 0.35s var(--ease);
	}
	.why li::before {
		content: none;
	}
	.why li.on {
		color: var(--ink-bright);
	}
	.card .ask {
		margin-top: 0.9rem;
		font-family: var(--font-elegant);
		font-size: 1.35rem;
		font-weight: 600;
		line-height: 1.3;
		color: var(--ink-bright);
	}
	:global(html[lang='fa']) .card .ask {
		font-size: 1.12rem;
	}
	.says {
		min-height: 3.3em;
		max-width: 38rem;
		margin: 0.9rem auto 0.6rem !important;
		padding: 0 1.2rem;
		text-align: center;
		text-indent: 0;
		text-wrap: balance;
		font-size: 0.97rem;
		line-height: 1.6;
		color: var(--ink-dim);
	}
	@container figure (max-width: 38rem) {
		.stage {
			grid-template-columns: minmax(0, 1fr);
			gap: 0.8rem;
			padding: 1.2rem 1rem 0;
			min-height: 0;
		}
		.card {
			min-height: 15.6rem;
		}
		.pic {
			max-width: 18rem;
			margin-inline: auto;
			width: 100%;
			order: 2;
		}
		.says {
			min-height: 4.8em;
			font-size: 0.94rem;
		}
	}
</style>
