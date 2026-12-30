<script lang="ts">
	// Where a reader looks (from the seventh film): straight down the page, as one expects, or as it was recorded with people who do this for a
	// living, line by line, back and forward again. Every jump back is a question, and the answer goes into the margin with a pencil.
	// (The way is drawn after the description in Inglis and Alcock 2012. It is an example, not a measurement.)
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import StepControls from '$lib/components/ui/StepControls.svelte';
	import { isFa, t } from '$lib/i18n';
	import { renderMathInText } from '$lib/katex/render';

	let how = $state<'down' | 'back'>('down');
	let step = $state(0);

	const lines = $derived([
		{ text: '\\(x^2+10x = 39\\)', note: '10 = 5+5' },
		{ text: t('Hence \\((x+5)^2 = 64\\),', 'پس \\((x+5)^2 = 64\\)،'), note: '39 + 25 = 64' },
		{ text: t('so \\(x+5 = 8\\),', 'بنابراین \\(x+5 = 8\\)،'), note: '(-8)\\cdot(-8) = 64' },
		{ text: t('and therefore \\(x = 3\\). ∎', 'و در نتیجه \\(x = 3\\). ∎'), note: 'x = -13\\,?' }
	]);
	/** where the eye rests, what it is asking, and which pencil notes are there by then */
	const ways = $derived({
		down: [
			{ line: 0, says: t('The first line.', 'خطِ اول.'), notes: 0 },
			{ line: 1, says: t('The second.', 'خطِ دوم.'), notes: 0 },
			{ line: 2, says: t('The third.', 'خطِ سوم.'), notes: 0 },
			{ line: 3, says: t('And done, in ten seconds. Where did the \\(5\\) come from?', 'تمام شد، در ده ثانیه. راستی آن \\(5\\) از کجا آمد؟'), notes: 0 }
		],
		back: [
			{ line: 0, says: t('A square, and ten times its side.', 'یک مربع، و ده برابرِ ضلعش.'), notes: 0 },
			{ line: 1, says: t('A \\(5\\)? And where is the \\(10\\)?', 'این \\(5\\) از کجا آمد؟ آن \\(10\\) کجا رفت؟'), notes: 0 },
			{ line: 0, says: t('It has been cut in half: five on this side, five on that one.', 'نصفش کرده‌اند: پنج تا این طرف، پنج تا آن طرف.'), notes: 1 },
			{ line: 1, says: t('And \\(64\\) is the \\(39\\) with the corner filled in, \\(5\\cdot5\\).', 'و \\(64\\) همان \\(39\\) است که گوشه‌اش را پر کرده‌اند، با \\(5\\cdot5\\).'), notes: 2 },
			{ line: 2, says: t('Why \\(8\\)?', 'چرا \\(8\\)؟'), notes: 2 },
			{ line: 1, says: t('Because \\(8\\cdot8 = 64\\). But minus times minus is plus!', 'چون \\(8\\cdot8 = 64\\). ولی منفی در منفی هم مثبت می‌شود!'), notes: 2 },
			{ line: 2, says: t('So \\(x+5\\) could also be \\(-8\\). The page doesn’t say a word about it.', 'پس \\(x+5\\) می‌تواند \\(-8\\) هم باشد. این صفحه حتی یک کلمه هم درباره‌اش نگفته است.'), notes: 3 },
			{ line: 3, says: t('There is a second answer, and it is the reader who has found it.', 'پس جوابِ دومی هم هست، و آن را خواننده پیدا کرد، نه نویسنده.'), notes: 4 }
		]
	});
	const way = $derived(ways[how]);
	const now = $derived(way[Math.min(step, way.length - 1)]);
	function choose(v: 'down' | 'back') {
		how = v;
		step = 0;
	}

	// the way of the eye: time runs to the right, and the height is the line on which it rests
	const X = (i: number) => 12 + (i * 176) / 7;
	const Y = (l: number) => 100 * l + 50;
</script>

<div class="eyes">
	<div class="sheet">
		<div class="track" aria-hidden="true">
			<svg viewBox="0 0 200 400" preserveAspectRatio="none">
				{#each way.slice(1) as p, i (how + i)}
					<path d="M{X(i)} {Y(way[i].line)}L{X(i + 1)} {Y(p.line)}" class:back={p.line < way[i].line} class:on={i < step} vector-effect="non-scaling-stroke" pathLength="1" />
				{/each}
			</svg>
			{#each way as p, i (how + i)}
				<i class:on={i <= step} class:now={i === step} style="left:{X(i) / 2}%;top:{Y(p.line) / 4}%"></i>
			{/each}
		</div>
		<ol class="page" dir={isFa() ? 'rtl' : 'ltr'}>
			{#each lines as l, i (i)}
				<li class:lit={now.line === i}>
					<span class="text">{@html renderMathInText(l.text)}</span>
					<span class="note" class:on={now.notes > i} aria-hidden={now.notes <= i}>{@html renderMathInText(`\\(${l.note}\\)`)}</span>
				</li>
			{/each}
		</ol>
	</div>
	<p class="says" aria-live="polite">{@html renderMathInText(now.says)}</p>
	<Controls>
		<Segmented
			bind:value={() => how, choose}
			label={t('How the eye goes', 'چشم چطور می‌رود')}
			options={[
				{ value: 'down', label: t('As one expects', 'آن‌طور که فکر می‌کنیم') },
				{ value: 'back', label: t('As it was recorded', 'آن‌طور که ثبت شد') }
			]}
		/>
		{#key how}<StepControls bind:step count={way.length} interval={how === 'down' ? 900 : 3200} />{/key}
	</Controls>
</div>

<style>
	.sheet {
		--row: 3.7rem;
		direction: ltr;
		display: grid;
		grid-template-columns: minmax(9rem, 15rem) minmax(0, 30rem);
		justify-content: center;
		gap: 1.4rem;
		margin: 1.2rem 1.6rem 0.8rem;
	}
	.track {
		position: relative;
		height: calc(4 * var(--row));
	}
	.track svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.track path {
		fill: none;
		stroke: var(--gold);
		stroke-width: 1.6;
		stroke-linecap: round;
		stroke-dasharray: 1 2;
		stroke-dashoffset: 1.01;
		opacity: 0;
		transition:
			stroke-dashoffset 0.45s var(--ease),
			opacity 0.1s;
	}
	.track path.on {
		stroke-dashoffset: 0;
		opacity: 1;
	}
	/* a jump back */
	.track path.back {
		stroke: var(--rose);
	}
	.track i {
		position: absolute;
		width: 9px;
		height: 9px;
		margin: -4.5px 0 0 -4.5px;
		border-radius: 50%;
		background: var(--gold);
		opacity: 0;
		transition:
			opacity 0.2s var(--ease) 0.25s,
			box-shadow 0.3s var(--ease) 0.25s;
	}
	.track i.on {
		opacity: 1;
	}
	.track i.now {
		background: var(--gold-bright);
		box-shadow: 0 0 0 5px color-mix(in srgb, var(--gold) 30%, transparent);
	}
	.page {
		margin: 0;
		padding: 0;
		list-style: none;
		border-radius: 3px;
		background: var(--day, #fbf1d8) var(--night, #e2cfa6);
		box-shadow:
			0 0 0 1px var(--day, rgba(120, 84, 24, 0.2)) var(--night, rgba(255, 236, 190, 0.14)),
			0 10px 26px -14px var(--day, rgba(92, 66, 22, 0.45)) var(--night, rgba(0, 0, 0, 0.9));
		color: var(--day, #1b1722) var(--night, #1b1722);
	}
	.page li {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.8rem;
		height: var(--row);
		margin: 0;
		padding: 0 1.3rem;
		font-size: 1.12rem;
		line-height: 1.2;
	}
	.page li::before {
		content: none;
	}
	.page li::after {
		content: '';
		position: absolute;
		inset: 0.55rem 0.55rem;
		z-index: 0;
		border-radius: 0.3em;
		background: var(--day, rgba(246, 178, 40, 0.38)) var(--night, rgba(240, 150, 20, 0.28));
		opacity: 0;
		transition: opacity 0.35s var(--ease);
	}
	.page li.lit::after {
		opacity: 1;
	}
	.text,
	.note {
		position: relative;
		z-index: 1;
		white-space: nowrap;
	}
	/* pencil in the margin */
	.note {
		font-size: 0.94rem;
		color: var(--day, #3b5b9d) var(--night, #2f4b88);
		rotate: -1.6deg;
		opacity: 0;
		transition: opacity 0.5s var(--ease) 0.3s;
	}
	.note.on {
		opacity: 1;
	}
	.says {
		min-height: 3.2em;
		margin: 0.8rem auto 0.6rem !important;
		padding: 0 1.2rem;
		max-width: 36rem;
		text-align: center;
		text-indent: 0;
		text-wrap: balance;
		font-size: 1.02rem;
		line-height: 1.6;
		color: var(--ink);
	}
	@container figure (max-width: 38rem) {
		.sheet {
			--row: 4.5rem;
			grid-template-columns: 5.4rem minmax(0, 1fr);
			gap: 0.7rem;
			margin: 0.9rem 0.8rem 0.6rem;
		}
		.page li {
			flex-direction: column;
			align-items: flex-start;
			justify-content: center;
			gap: 0.35rem;
			padding: 0 1rem;
			font-size: 1.02rem;
		}
		.note {
			align-self: flex-end;
			font-size: 0.86rem;
		}
		.track i {
			width: 7px;
			height: 7px;
			margin: -3.5px 0 0 -3.5px;
		}
		.says {
			min-height: 4.8em;
			font-size: 0.97rem;
		}
	}
</style>
