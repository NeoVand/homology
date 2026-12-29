<script lang="ts">
	// Twelve little questions, one for each thing in the bag. Turn a card over to check yourself; what you
	// know you need not read, and what you do not know has its section, in this chapter or in one of the next four.
	import { renderMathInText } from '$lib/katex/render';
	import { num, t } from '$lib/i18n';
	import { chapterById } from '$lib/content/toc';
	import { chapterHref } from '$lib/util/paths';

	const CARDS = [
		{ in: 'toolkit', id: 'signs', q: t('What is \\((-3)\\cdot(-4)\\)?', '\\((-3)\\cdot(-4)\\) چند می‌شود؟'), a: '\\(12\\)', go: t('Numbers on a line', 'عددها روی یک خط') },
		{ in: 'toolkit', id: 'brackets', q: t('Open the brackets: \\((a+b)^2\\)', 'پرانتز را باز کنید: \\((a+b)^2\\)'), a: '\\(a^2 + 2ab + b^2\\)', go: t('Brackets', 'پرانتزها') },
		{ in: 'toolkit', id: 'equations', q: t('\\(3x + 2 = x + 8\\). What is \\(x\\)?', '\\(3x + 2 = x + 8\\). \\(x\\) چند است؟'), a: '\\(x = 3\\)', go: t('Equations', 'معادله‌ها') },
		{
			in: 'remainders',
			id: 'powers',
			q: t('What are \\(2^0\\) and \\(2^{-1}\\)?', '\\(2^0\\) و \\(2^{-1}\\) چند می‌شوند؟'),
			a: t('\\(1\\) and \\(\\tfrac12\\)', '\\(1\\) و \\(\\tfrac12\\)'),
			go: t('Powers', 'توان')
		},
		{
			in: 'remainders',
			id: 'primes',
			q: t('The largest number that divides both \\(12\\) and \\(18\\)?', 'بزرگ‌ترین عددی که هم \\(12\\) بر آن بخش‌پذیر است و هم \\(18\\)؟'),
			a: '\\(6\\)',
			go: t('Remainders and primes', 'باقی‌مانده و عددهای اول')
		},
		{
			in: 'remainders',
			id: 'counting',
			q: t('Seven people all shake hands. How many handshakes?', 'هفت نفر همه با هم دست می‌دهند. چند بار دست داده می‌شود؟'),
			a: '\\(\\tfrac{7\\cdot 6}{2} = 21\\)',
			go: t('Counting', 'شمردن')
		},
		{ in: 'remainders', id: 'sigma', q: '\\(\\displaystyle\\sum_{k=1}^{3} k^2 = {?}\\)', a: '\\(1 + 4 + 9 = 14\\)', go: t('The sign Σ', 'علامتِ Σ') },
		{
			in: 'addresses',
			id: 'equations-as-shapes',
			q: t('Which points \\((x,y)\\) have \\(x^2+y^2=4\\)?', 'کدام نقطه‌های \\((x,y)\\) در \\(x^2+y^2=4\\) صدق می‌کنند؟'),
			a: t('A circle of radius \\(2\\)', 'دایره‌ای به شعاعِ \\(2\\)'),
			go: t('Equations as shapes', 'معادله می‌تواند شکل باشد')
		},
		{
			in: 'addresses',
			id: 'angles',
			q: t('Two angles of a triangle are \\(90^\\circ\\) and \\(50^\\circ\\). The third?', 'دو زاویهٔ یک مثلث \\(90^\\circ\\) و \\(50^\\circ\\) است. سومی چند است؟'),
			a: '\\(40^\\circ\\)',
			go: t('Angles', 'زاویه‌ها')
		},
		{
			in: 'distance',
			id: 'pythagoras',
			q: t('A right triangle has short sides \\(3\\) and \\(4\\). The long side?', 'ضلع‌های کوتاهِ یک مثلثِ قائم‌الزاویه \\(3\\) و \\(4\\) است. ضلعِ بلندش؟'),
			a: '\\(\\sqrt{9 + 16} = 5\\)',
			go: t('Pythagoras', 'فیثاغورس')
		},
		{ in: 'circle', id: 'circle', q: t('A quarter turn, in radians?', 'یک‌چهارمِ دور چند رادیان است؟'), a: '\\(\\tfrac{\\pi}{2}\\)', go: t('The circle', 'دایره') },
		{
			in: 'circle',
			id: 'cos-and-sin',
			q: t('What is \\(\\cos^2\\theta + \\sin^2\\theta\\)?', '\\(\\cos^2\\theta + \\sin^2\\theta\\) چند می‌شود؟'),
			a: '\\(1\\)',
			go: t('Cosine and sine', 'کسینوس و سینوس')
		}
	];
	let turned = $state<Record<string, boolean>>({});
	let known = $state<Record<string, boolean>>({});
	const count = $derived(CARDS.filter((c) => known[c.id]).length);
	const seen = $derived(CARDS.filter((c) => turned[c.id]).length);
	const says = $derived(
		count === CARDS.length
			? t('Your bag is packed. You may go straight on to “How to Read Mathematics”.', 'کوله‌بارتان بسته است. می‌توانید یک‌راست سراغِ «ریاضی را چطور بخوانیم؟» بروید.')
			: seen === 0
				? t('Think first, then turn the card.', 'اول فکر کنید، بعد کارت را برگردانید.')
				: count === 0
					? t('Did you know it? Then tick it off. If not, the link leads to its section.', 'می‌دانستید؟ پس تیکش بزنید. اگر نه، پیوندِ پایینِ کارت شما را به بخشِ خودش می‌برد.')
					: t(
							`${count} of ${CARDS.length} are in the bag. The rest are waiting in this chapter and the next four.`,
							`${num(count)} تا از ${num(CARDS.length)} تا توی کوله است. بقیه در این فصل و چهار فصلِ بعد منتظرند.`
						)
	);
</script>

<div class="cards">
	{#each CARDS as c (c.id)}
		<div class="card" class:turned={turned[c.id]} class:known={known[c.id]}>
			<div class="inner">
				<button type="button" class="face front" inert={turned[c.id]} onclick={() => (turned[c.id] = true)}>
					<span class="q">{@html renderMathInText(c.q)}</span>
				</button>
				<div class="face back" inert={!turned[c.id]}>
					<button type="button" class="ans" aria-label={t('turn the card back', 'کارت را دوباره برگردانید')} onclick={() => (turned[c.id] = false)}>{@html renderMathInText(c.a)}</button>
					<span class="foot">
						<a href={chapterHref(`prelude/${c.in}`, c.id)}><span class="nr">{num(chapterById.get(`prelude/${c.in}`)?.num ?? '')}</span> {c.go}</a>
						<button
							type="button"
							class="tick"
							aria-pressed={!!known[c.id]}
							aria-label={t('I knew this', 'این را می‌دانستم')}
							title={t('I knew this', 'این را می‌دانستم')}
							onclick={() => (known[c.id] = !known[c.id])}
						>
							✓
						</button>
					</span>
				</div>
			</div>
		</div>
	{/each}
</div>
<div class="says" aria-live="polite">{says}</div>

<style>
	.cards {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 0.7rem;
		padding: 1rem 1rem 0.4rem;
	}
	@container (max-width: 640px) {
		.cards {
			grid-template-columns: repeat(2, 1fr);
			gap: 0.55rem;
			padding: 0.9rem 0.7rem 0.3rem;
		}
	}
	.card {
		perspective: 900px;
		min-height: 8.2rem;
	}
	.inner {
		position: relative;
		height: 100%;
		transform-style: preserve-3d;
		transition: transform 0.55s cubic-bezier(0.3, 0.7, 0.3, 1);
	}
	.turned .inner {
		transform: rotateY(180deg);
	}
	.face {
		position: absolute;
		inset: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 0.6rem 0.65rem;
		border-radius: 12px;
		border: 1px solid color-mix(in srgb, var(--gold) 34%, transparent);
		background: color-mix(in srgb, var(--gold) 5%, var(--panel-solid));
		color: var(--ink);
		font: inherit;
		font-size: 0.93rem;
		line-height: 1.5;
		text-align: center;
		backface-visibility: hidden;
		-webkit-backface-visibility: hidden;
	}
	.front {
		cursor: pointer;
	}
	.front:hover,
	.front:focus-visible {
		border-color: var(--gold);
		background: color-mix(in srgb, var(--gold) 11%, var(--panel-solid));
	}
	.back {
		transform: rotateY(180deg);
		border-color: color-mix(in srgb, var(--violet) 45%, transparent);
		background: color-mix(in srgb, var(--violet) 8%, var(--panel-solid));
	}
	.known .back {
		border-color: color-mix(in srgb, var(--green) 60%, transparent);
		background: color-mix(in srgb, var(--green) 9%, var(--panel-solid));
	}
	.q {
		text-wrap: balance;
	}
	.q :global(.katex) {
		white-space: nowrap;
	}
	.ans {
		flex: 1;
		width: 100%;
		border: 0;
		background: none;
		color: var(--ink-bright);
		font: inherit;
		font-size: 1.08rem;
		cursor: pointer;
	}
	.foot {
		width: 100%;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.4rem;
		font-size: 0.84rem;
		text-align: start;
	}
	.foot a {
		line-height: 1.3;
	}
	.nr {
		opacity: 0.65;
	}
	.tick {
		flex: none;
		width: 1.9rem;
		height: 1.9rem;
		border-radius: 50%;
		border: 1.4px solid var(--ink-faint);
		background: none;
		color: var(--ink-faint);
		cursor: pointer;
		font-size: 0.95rem;
		line-height: 1;
	}
	.tick:hover {
		border-color: var(--green);
		color: var(--green);
	}
	.tick[aria-pressed='true'] {
		border-color: var(--green);
		background: color-mix(in srgb, var(--green) 24%, transparent);
		color: var(--green);
	}
	.says {
		text-align: center;
		padding: 0.5rem 1rem 0.9rem;
		font-size: 0.95rem;
		color: var(--ink-dim);
		text-wrap: balance;
	}
	@media (prefers-reduced-motion: reduce) {
		.inner {
			transition: none;
		}
	}
</style>
