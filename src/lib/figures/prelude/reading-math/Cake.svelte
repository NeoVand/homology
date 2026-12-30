<script lang="ts">
	// One page, read with a knife (from the seventh film). A cake with n candles, a straight cut from every candle to every other one: count the
	// pieces; watch the knife make them; take four candles and find their one crossing. Everything is cut and counted in cake.ts.
	import Svg from '$lib/components/svg/Svg.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import Stepper from '$lib/components/ui/Stepper.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { num, t } from '$lib/i18n';
	import { renderMathInText } from '$lib/katex/render';
	import { linear } from 'svelte/easing';
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import { candles, choose, crossings, cuts, on, pieces, type Pt } from './cake';

	type View = 'count' | 'knife' | 'four';
	let view = $state<View>('count');
	let n = $state(5);
	/** how evenly the candles stand: 1 is exactly the same distance */
	let even = $state(0);
	/** how many cuts the knife has made; 3.4 means that it is on its fourth one */
	let many = $state(0);
	let picked = $state<number[]>([]);
	/** what the reader has counted so far */
	let found = $state<Record<number, number>>({ 1: 1, 2: 2, 3: 4, 4: 8, 5: 16 });
	const counted = new Tween(16, { easing: linear });

	const angles = $derived(candles(n, view === 'count' ? even : 0));
	const list = $derived(cuts(n));
	const cake = $derived(pieces(angles, view === 'knife' ? many : Infinity));
	const X = $derived(crossings(angles));
	const total = $derived(1 + choose(n, 2) + choose(n, 4));

	// the drawing
	const R = 150;
	const place = ([x, y]: Pt, k = 1): Pt => [190 + R * k * x, 196 - R * k * y];
	const P = $derived(angles.map(on));
	const outline = (p: Pt[]) => 'M' + p.map((q) => place(q).map((v) => v.toFixed(1)).join(' ')).join('L') + 'Z';
	/** the pieces in the order in which one would count them, row by row, each with its colour (neighbours never have the same) */
	const plates = $derived(
		cake
			.map((p) => {
				let odd = 0;
				for (const [i, j] of list) {
					const [a, b] = [P[i], P[j]];
					if ((b[0] - a[0]) * (p.at[1] - a[1]) - (b[1] - a[1]) * (p.at[0] - a[0]) > 0) odd ^= 1;
				}
				let round = 0;
				p.shape.forEach((q, i) => (round += Math.hypot(q[0] - p.shape[(i + 1) % p.shape.length][0], q[1] - p.shape[(i + 1) % p.shape.length][1])));
				/** the largest circle that goes in is about this wide, so that a number stands clear of the cuts */
				return { ...p, d: outline(p.shape), odd, room: (2 * p.area) / round };
			})
			.sort((a, b) => Math.round(6 * (b.at[1] - a.at[1])) || a.at[0] - b.at[0])
	);
	const least = $derived(plates.length > 1 ? plates.reduce((m, p, i) => (p.area < plates[m].area ? i : m), 0) : -1);

	const seen = $derived(Math.round(counted.current));
	const done = $derived(seen >= plates.length);
	function count() {
		counted.set(0, { duration: 0 });
		counted.set(plates.length, { duration: prefersReducedMotion.current ? 0 : Math.min(5200, 170 * plates.length) }).then(() => {
			if (even === 0 && counted.current === total) found[n] = total;
		});
	}
	function set(v: number) {
		n = v;
		even = 0;
		many = 0;
		picked = [];
		counted.set(found[v] ? found[v] : 0, { duration: 0 });
	}
	function look(v: View) {
		view = v;
		if (v !== 'count' && n < 4) set(6);
		if (v !== 'count' && n > 7) set(6);
		if (v === 'count') counted.set(found[n] && even === 0 ? found[n] : 0, { duration: 0 });
		many = 0;
		if (v === 'four' && picked.length < 4) picked = [0, 1, 3, 4].map((i) => i % n);
	}

	// ── the knife
	const whole = $derived(Math.floor(many + 1e-9));
	const part = $derived(many - whole);
	const passed = $derived(X.filter((c) => c.second < whole || (c.second === whole && c.far <= part + 1e-9)));
	const blade = $derived.by(() => {
		if (whole >= list.length || part < 1e-6) return null;
		const [a, b] = [place(P[list[whole][0]]), place(P[list[whole][1]])];
		return { from: a, to: [a[0] + part * (b[0] - a[0]), a[1] + part * (b[1] - a[1])] as Pt, turn: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI };
	});

	// ── four candles
	const group = $derived.by(() => {
		if (picked.length !== 4) return null;
		const s = [...picked].sort((a, b) => a - b);
		const k = X.findIndex((c) => c.four.every((v, i) => v === s[i]));
		return k < 0 ? null : { k, c: X[k], s };
	});
	function another() {
		picked = [...X[((group?.k ?? -1) + 1) % X.length].four];
	}
	function tap(i: number) {
		if (picked.includes(i)) picked = picked.filter((v) => v !== i);
		else picked = picked.length >= 4 ? [i] : [...picked, i];
	}
	const inGroup = (i: number, j: number) => picked.includes(i) && picked.includes(j);
	const diagonal = (k: number) => group && (group.c.first === k || group.c.second === k);

	const says = $derived.by(() => {
		if (view === 'count') {
			if (even >= 1 && done && n === 6) return t('Thirty. The small triangle in the middle has gone, because three cuts meet in one point. The theorem never promised anything about that.', 'سی تا. مثلثِ کوچکِ وسط غیبش زده، چون سه برش از یک نقطه می‌گذرند. قضیه هم دربارهٔ چنین حالتی هیچ قولی نداده بود.');
			if (even >= 1 && done) return n === 8 ? t('Eighty-eight, and not ninety-nine: with eight candles at equal distances, many cuts meet in one point.', 'هشتادوهشت تا، نه نودونُه تا: با هشت شمع به فاصله‌های مساوی، برش‌های زیادی از یک نقطه می‌گذرند.') : t(`${plates.length}, as before. With seven candles no three cuts ever meet, not even at equal distances.`, `${num(plates.length)} تا، مثلِ قبل. با هفت شمع هیچ سه برشی به هم نمی‌رسند، حتی به فاصله‌های مساوی.`);
			if (!done) return seen ? t('Counting …', 'داریم می‌شماریم …') : t(`How many pieces will it be with ${n} candles? Guess, then count.`, `با ${num(n)} شمع چند تکه می‌شود؟ حدس بزنید، بعد بشمارید.`);
			if (n < 5) return t('And with one candle more?', 'با یک شمعِ دیگر چطور؟');
			if (n === 5) return t('Sixteen. It doubles every time, doesn’t it? Add the sixth candle and count.', 'شانزده تا. هر بار دو برابر می‌شود، نه؟ شمعِ ششم را بگذارید و بشمارید.');
			if (n === 6) return even > 0 ? t('Still thirty-one. Watch the small triangle in the middle.', 'هنوز سی‌ویک تا. حواستان به مثلثِ کوچکِ وسط باشد.') : t('Thirty-one! You haven’t missed one. It never was a doubling, it only looked like one, five times in a row.', 'سی‌ویک تا! چیزی را جا نینداخته‌اید. از اول هم دو برابر شدن نبود؛ فقط پنج بار پشتِ سرِ هم شبیهِ آن بود.');
			return t('The formula says it before the knife does.', 'فرمول جواب را زودتر از چاقو می‌داند.');
		}
		if (view === 'knife') {
			if (!many) return t('One cake, no cut: one piece. Now take the knife.', 'یک کیک و هیچ برشی: یک تکه. حالا چاقو را بردارید.');
			if (many >= list.length) return t(`Every cut has added one piece, and every crossing one more.`, `هر برش یک تکه اضافه کرد، و هر تقاطع یک تکهٔ دیگر.`);
			return t('Each time the knife runs into an earlier cut, it has just divided one piece into two. When it arrives at the rim, it has divided one more.', 'چاقو هر بار که به برشی قدیمی می‌رسد، همان لحظه یک تکه را دو تا کرده است. به لبه هم که می‌رسد، یکی دیگر را.');
		}
		if (!group) return t(`Choose four candles. (${picked.length} so far.)`, `چهار شمع انتخاب کنید. (تا اینجا ${num(picked.length)} تا.)`);
		return t(`Six cuts between these four, and only two of them cross. One group of four, one crossing. This is group ${group.k + 1} of ${X.length}.`, `بینِ این چهار شمع شش برش هست و فقط دوتایشان همدیگر را قطع می‌کنند. یک گروهِ چهارتایی، یک تقاطع. این گروهِ ${num(group.k + 1)} از ${num(X.length)} است.`);
	});
	const eq = $derived.by(() => {
		if (view === 'four') return `\\bdy{\\binom{${n}}{4}} = ${choose(n, 4)}`;
		if (!done) return '\\phantom{\\binom{6}{2}}';
		if (even >= 1 && plates.length < total) return `${plates.length} < ${total}\\phantom{\\binom62}`;
		return `1 + \\cyc{\\binom{${n}}{2}} + \\bdy{\\binom{${n}}{4}} = 1 + ${choose(n, 2)} + ${choose(n, 4)} = ${total}`;
	});
	const COLUMNS = [1, 2, 3, 4, 5, 6, 7, 8];
</script>

<div class="cake">
	<div class="stage">
		<div class="pic">
			<Svg viewBox="0 0 380 392" maxHeight={400} label={t(`A round cake from above with ${n} candles on its rim and cuts between all of them`, `کیکِ گردی از بالا با ${n} شمع روی لبه و برش‌هایی بینِ همهٔ آن‌ها`)}>
				<circle cx="190" cy="199" r={R + 11} class="shade" />
				<circle cx="190" cy="196" r={R + 9} class="cream" />
				{#each plates as p, i (i)}
					<path
						d={p.d}
						class="piece"
						class:odd={view === 'count' && p.odd}
						class:plain={view !== 'count'}
						class:told={view === 'count' && i < seen}
						class:small={view === 'count' && even > 0 && n === 6 && even < 1 && i === least}
					/>
				{/each}
				{#each list as [i, j], k (`${i} ${j}`)}
					{#if view !== 'knife' || k < whole}
						{@const [a, b] = [place(P[i]), place(P[j])]}
						<line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} class="cut" class:off={view === 'four' && !inGroup(i, j)} class:diagonal={view === 'four' && diagonal(k)} />
					{/if}
				{/each}
				{#if view === 'knife'}
					{#if blade}<line x1={blade.from[0]} y1={blade.from[1]} x2={blade.to[0]} y2={blade.to[1]} class="cut fresh" />{/if}
					{#each passed as c (c.four.join())}
						{@const [x, y] = place(c.at)}
						<circle cx={x} cy={y} r="4.6" class="cross" />
					{/each}
					{#if blade}
						<g transform="translate({blade.to[0]} {blade.to[1]}) rotate({blade.turn})">
							<g transform={Math.abs(blade.turn) > 90 ? 'scale(1 -1)' : ''}>
								<path d="M2 2 C -12 -13 -32 -17 -58 -17 L -58 2 Z" class="blade" />
								<path d="M -58 -15 H -92 a 7 7 0 0 0 0 14 H -58 Z" class="handle" />
							</g>
						</g>
					{/if}
				{/if}
				{#if view === 'four' && group}
					{@const [x, y] = place(group.c.at)}
					<circle cx={x} cy={y} r="7" class="cross big" />
				{/if}
				{#if view === 'count'}
					{#each plates as p, i (i)}
						{@const [x, y] = place(p.at)}
						{#if i < seen}
							{#if p.room * R > (i > 8 ? 7.6 : 6.4)}
								<text {x} {y} dy="0.35em" style="font-size:{Math.min(17, p.room * R * (i > 8 ? 1.08 : 1.35))}px">{num(i + 1)}</text>
							{:else}
								<circle cx={x} cy={y} r="1.7" class="tick" />
							{/if}
						{/if}
					{/each}
				{/if}
				{#each P as p, i (i)}
					{@const [x, y] = place(p, 1.03)}
					<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
					<g
						transform="translate({x} {y})"
						class="candle"
						class:choice={view === 'four'}
						class:chosen={view === 'four' && picked.includes(i)}
						class:dim={view === 'four' && !picked.includes(i)}
						role={view === 'four' ? 'button' : undefined}
						tabindex={view === 'four' ? 0 : undefined}
						aria-pressed={view === 'four' ? picked.includes(i) : undefined}
						aria-label={view === 'four' ? t(`candle ${i + 1}`, `شمعِ ${num(i + 1)}`) : undefined}
						onclick={() => view === 'four' && tap(i)}
						onkeydown={(e) => {
							if (view !== 'four' || (e.key !== 'Enter' && e.key !== ' ')) return;
							e.preventDefault();
							tap(i);
						}}
					>
						<circle r="12.5" class="halo" />
						<circle r="8" class="wax" />
						<path d="M0 4 C -4.8 2.2 -4.4 -3.4 0 -10.4 C 4.4 -3.4 4.8 2.2 0 4 Z" class="flame" />
						{#if view === 'four'}<circle r="18" fill="transparent" />{/if}
					</g>
				{/each}
			</Svg>
		</div>
		<div class="side">
			{#if view === 'count'}
				<table class="tally">
					<tbody>
						<tr>
							<th scope="row">{t('candles', 'شمع')}</th>
							{#each COLUMNS as c (c)}<td class:here={c === n}><button type="button" onclick={() => set(c)} aria-label={t(`${c} candles`, `${num(c)} شمع`)} aria-pressed={c === n}>{num(c)}</button></td>{/each}
						</tr>
						<tr class="got">
							<th scope="row">{t('pieces', 'تکه')}</th>
							{#each COLUMNS as c (c)}<td class:here={c === n} class:off={found[c] && found[c] !== 2 ** (c - 1)}>{found[c] ? num(found[c]) : t('?', '؟')}</td>{/each}
						</tr>
						<tr class="guess">
							<th scope="row">{t('doubled', 'دو برابر')}</th>
							{#each COLUMNS as c (c)}<td class:here={c === n} class:wrong={found[c] && found[c] !== 2 ** (c - 1)}>{num(2 ** (c - 1))}</td>{/each}
						</tr>
					</tbody>
				</table>
			{:else if view === 'knife'}
				<dl class="sum">
					<div><dt>{t('the cake', 'خودِ کیک')}</dt><dd>{num(1)}</dd></div>
					<i aria-hidden="true">+</i>
					<div class="g"><dt>{t('cuts', 'برش‌ها')}</dt><dd>{num(whole)}</dd></div>
					<i aria-hidden="true">+</i>
					<div class="t"><dt>{t('crossings', 'تقاطع‌ها')}</dt><dd>{num(passed.length)}</dd></div>
					<i aria-hidden="true">=</i>
					<div class="all"><dt>{t('pieces', 'تکه‌ها')}</dt><dd>{num(plates.length)}</dd></div>
				</dl>
			{/if}
			{#if view !== 'knife'}<div class="eq">{@html renderMathInText(`\\(${eq}\\)`)}</div>{/if}
			<p class="says" aria-live="polite">{says}</p>
		</div>
	</div>
	<Controls>
		<Segmented
			bind:value={() => view, look}
			label={t('What to do', 'چه‌کار کنیم')}
			options={[
				{ value: 'count', label: t('Count', 'بشماریم') },
				{ value: 'knife', label: t('Take the knife', 'چاقو را برداریم') },
				{ value: 'four', label: t('Four candles', 'چهار شمع') }
			]}
		/>
		<Stepper bind:value={() => n, set} min={view === 'count' ? 1 : 4} max={view === 'count' ? 8 : 7} label={t('candles', 'شمع')} format={(v) => num(v)} />
		{#if view === 'count'}
			<Button variant="gold" onclick={count}>{t('Count the pieces', 'تکه‌ها را بشمارید')}</Button>
			{#if n >= 6}
				<Slider bind:value={() => even, (v) => ((even = v), counted.set(v > 0 && v < 1 ? plates.length : 0, { duration: 0 }))} min={0} max={1} step={0.02} label={t('Move the candles to equal distances', 'شمع‌ها را به فاصلهٔ مساوی ببرید')} format={(v) => (v >= 1 ? t('equal', 'مساوی') : `${num(Math.round(100 * v))}${t('%', '٪')}`)} />
			{/if}
		{:else if view === 'knife'}
			<Timeline bind:value={many} min={0} max={list.length} duration={1.5 * list.length} even from={t('whole', 'کاملِ کامل')} to={t('all cuts', 'همهٔ برش‌ها')} label={t('The knife', 'چاقو')} />
		{:else}
			<Button variant="gold" onclick={another}>{t('Another four', 'چهار تای دیگر')}</Button>
		{/if}
	</Controls>
</div>

<style>
	.stage {
		display: grid;
		grid-template-columns: minmax(0, 24.5rem) minmax(0, 23rem);
		justify-content: center;
		align-items: center;
		gap: 1.4rem;
		padding: 0.6rem 1.2rem 0.6rem;
	}
	.pic {
		direction: ltr;
	}
	.shade {
		fill: var(--day, rgba(120, 90, 50, 0.16)) var(--night, rgba(0, 0, 0, 0.5));
	}
	.cream {
		fill: var(--day, #fffaf0) var(--night, #d9cdb4);
		stroke: var(--day, #dcc9a2) var(--night, #efe4cc);
		stroke-width: 1.5;
	}
	.piece {
		fill: var(--day, #f3dcc0) var(--night, #4b2f3f);
		transition: fill 0.25s var(--ease);
	}
	.piece.odd {
		fill: var(--day, #f0c9b6) var(--night, #5f3a45);
	}
	.piece.told {
		fill: var(--day, #f7e6c4) var(--night, #6b4a3e);
	}
	.piece.odd.told {
		fill: var(--day, #f1d5a4) var(--night, #7d583f);
	}
	.piece.plain {
		fill: var(--day, #f4dfc2) var(--night, #553643);
	}
	.piece.small,
	.piece.small.told {
		fill: var(--rose);
	}
	.cut {
		stroke: var(--day, #a9701a) var(--night, #f2d08f);
		stroke-width: 1.7;
		transition: opacity 0.25s var(--ease);
	}
	.cut.off {
		opacity: 0.18;
	}
	.cut.diagonal {
		stroke-width: 3.4;
	}
	.cut.fresh {
		stroke-width: 2.6;
	}
	.cross {
		fill: var(--teal);
		stroke: var(--panel-solid);
		stroke-width: 1.4;
	}
	.blade {
		fill: var(--day, #aeb9c6) var(--night, #cdd8e6);
		stroke: var(--day, #6b7685) var(--night, #7f8da0);
		stroke-width: 1;
	}
	.handle {
		fill: var(--day, #5b3a22) var(--night, #8a5a34);
	}
	.halo {
		fill: var(--day, rgba(250, 190, 70, 0.2)) var(--night, rgba(255, 200, 110, 0.28));
	}
	.wax {
		fill: var(--day, #7b62dc) var(--night, #8f7cf0);
		stroke: var(--day, #fff) var(--night, #2a2140);
		stroke-width: 1.2;
	}
	.flame {
		fill: var(--day, #f39a1f) var(--night, #ffd98a);
	}
	.candle.choice {
		cursor: pointer;
	}
	.candle.dim .wax {
		fill: var(--day, #cfc8dd) var(--night, #57506e);
	}
	.candle.dim :is(.flame, .halo) {
		opacity: 0;
	}
	.candle:focus-visible {
		outline: none;
	}
	.candle:focus-visible .halo {
		opacity: 1;
		stroke: var(--gold-bright);
		stroke-width: 2;
	}
	.pic text {
		text-anchor: middle;
		font-family: var(--font-ui);
		font-weight: 600;
		fill: var(--day, #4a2f14) var(--night, #fdeecb);
		pointer-events: none;
	}

	.tick {
		fill: var(--day, #4a2f14) var(--night, #fdeecb);
	}

	.side {
		min-width: 0;
	}
	.tally {
		width: 100%;
		margin: 0;
		border-collapse: collapse;
		table-layout: fixed;
		font-family: var(--font-ui);
		font-size: 0.92rem;
		font-variant-numeric: tabular-nums;
	}
	.tally :is(td, th) {
		padding: 0;
		height: 2.2rem;
		border: 0;
		text-align: center;
		vertical-align: middle;
		background: none;
	}
	.tally th {
		width: 4.4rem;
		text-align: start;
		font-size: 0.72rem;
		font-weight: 500;
		letter-spacing: 0.02em;
		text-transform: none;
		color: var(--ink-faint);
	}
	.tally tr {
		border-top: 1px solid var(--line-faint);
		background: none;
	}
	.tally tr:first-child {
		border-top: 0;
	}
	.tally button {
		width: 100%;
		height: 2.2rem;
		padding: 0;
		border: 0;
		border-radius: 6px;
		background: none;
		font: inherit;
		color: var(--ink-dim);
		cursor: pointer;
	}
	.tally .here {
		background: rgba(216, 178, 110, 0.13);
	}
	.tally .here button {
		color: var(--gold-bright);
		font-weight: 700;
	}
	.got td {
		font-weight: 600;
		color: var(--ink-bright);
	}
	.got td.off {
		color: var(--gold-bright);
	}
	.guess td {
		color: var(--ink-faint);
	}
	.guess td.wrong {
		text-decoration: line-through;
		color: var(--rose);
	}
	/* (a stroke through ۳۲ would make it a ۳۳) */
	:global(html[lang='fa']) .guess td.wrong {
		text-decoration: none;
	}
	.sum {
		direction: ltr;
		display: flex;
		align-items: flex-end;
		justify-content: center;
		gap: 0.75rem;
		margin: 0;
		text-align: center;
	}
	.sum i {
		font-family: 'KaTeX_Main', serif;
		font-style: normal;
		font-size: 1.3rem;
		line-height: 2.7rem;
		color: var(--ink-faint);
	}
	.sum dt {
		font-family: var(--font-ui);
		font-size: 0.74rem;
		color: var(--ink-faint);
	}
	.sum dd {
		margin: 0;
		font-family: var(--font-elegant);
		font-size: 2.1rem;
		font-weight: 600;
		line-height: 1.3;
		color: var(--ink-bright);
	}
	.sum .g dd {
		color: var(--gold-bright);
	}
	.sum .t dd {
		color: var(--teal);
	}
	.eq {
		margin-top: 1rem;
		text-align: center;
		font-size: 1.06rem;
		white-space: nowrap;
		color: var(--ink-bright);
	}
	.says {
		min-height: 6.6em;
		margin: 0.7rem 0 0 !important;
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
			gap: 0.4rem;
			padding: 0.4rem 0.8rem 0.4rem;
		}
		.pic {
			width: min(100%, 21rem);
			margin-inline: auto;
		}
		.tally th {
			width: 3.6rem;
		}
		.tally {
			font-size: 0.84rem;
		}
		.eq {
			margin-top: 0.6rem;
			font-size: 0.98rem;
		}
	}
</style>
