<script lang="ts">
	// Asking like a child: why isn’t a sphere a torus? Every answer leans on another sentence, down to the ground that everything stands on.
	// The end of the eighth film.
	import { tick } from 'svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Ref from '$lib/components/prose/Ref.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { t } from '$lib/i18n';

	interface Rung {
		/** what the child asks */
		ask: string;
		kind: string;
		says: string;
		where?: string;
	}
	const rungs: Rung[] = [
		{
			ask: t('Why isn’t a sphere a torus?', 'چرا کره چنبره نیست؟'),
			kind: t('Corollary', 'نتیجه'),
			says: t(
				'Because their homology is different. On a sphere every closed walk is the edge of a patch, and on a torus two of them are left over.',
				'چون همولوژی‌شان فرق دارد. روی کره هر راهِ بسته‌ای لبهٔ یک تکه است، ولی روی چنبره دو تا می‌ماند که لبهٔ هیچ تکه‌ای نیستند.'
			),
			where: 'homology/homology-groups'
		},
		{
			ask: t('And why is that enough?', 'خب چرا همین کافی است؟'),
			kind: t('Theorem', 'قضیه'),
			says: t(
				'Because shapes that can be bent into each other have the same homology. We read that from the other end: different homology, different shapes.',
				'چون شکل‌هایی که بشود یکی را خم کرد و از آن دیگری را ساخت همولوژیِ یکسانی دارند. این را از آن سر می‌خوانیم: اگر همولوژی فرق کند، شکل‌ها هم فرق دارند.'
			),
			where: 'homology/invariance'
		},
		{
			ask: t('And why is it the same?', 'چرا همولوژی‌شان یکی است؟'),
			kind: t('Lemma', 'لم'),
			says: t(
				'Because the edges bend along. The edge of a patch turns into the edge of the bent patch: \\(f(\\partial c)=\\partial f(c)\\).',
				'چون لبه‌ها هم با شکل خم می‌شوند. لبهٔ هر تکه می‌شود لبهٔ همان تکه بعد از خم شدن: \\(f(\\partial c)=\\partial f(c)\\).'
			),
			where: 'homology/invariance'
		},
		{
			ask: t('And what is homology in the first place?', 'اصلاً همولوژی چیست؟'),
			kind: t('Definition', 'تعریف'),
			says: t(
				'All the walks that come back to where they started, and edges of patches do not count: \\(H_n=\\ker\\partial_n/\\im\\partial_{n+1}\\).',
				'همهٔ راه‌هایی که به جای اولشان برمی‌گردند، با این قرار که لبهٔ تکه‌ها به حساب نمی‌آید: \\(H_n=\\ker\\partial_n/\\im\\partial_{n+1}\\).'
			),
			where: 'homology/homology-groups'
		},
		{
			ask: t('And does the edge of a patch always come back?', 'از کجا معلوم که لبهٔ تکه همیشه برمی‌گردد؟'),
			kind: t('Lemma', 'لم'),
			says: t('It does, because the edge of an edge is nothing: \\(\\partial\\partial=0\\).', 'چون لبهٔ لبه هیچ است: \\(\\partial\\partial=0\\).'),
			where: 'homology/chains'
		},
		{
			ask: t('And why is it nothing?', 'چرا هیچ است؟'),
			kind: t('Its proof', 'اثباتش'),
			says: t(
				'Because every corner is once the end of a side and once the beginning of the next one. One of each: \\(v-v=0\\).',
				'چون هر گوشه یک بار آخرِ یک ضلع است و یک بار اولِ ضلعِ بعدی. از هر کدام یکی: \\(v-v=0\\).'
			),
			where: 'homology/chains'
		},
		{
			ask: t('And why does that cancel out?', 'چرا این دو همدیگر را خنثی می‌کنند؟'),
			kind: t('Axioms', 'اصل‌ها'),
			says: t('Because there are rules for adding things up, and one of them says so: \\(v+(-v)=0\\).', 'چون برای جمع کردن قاعده‌هایی داریم، و یکی‌شان همین را می‌گوید: \\(v+(-v)=0\\).'),
			where: 'foundations/groups'
		},
		{
			ask: t('And why those rules?', 'چرا این قاعده‌ها؟'),
			kind: '',
			says: t(
				'This is the ground. Every bill, every clock and every bridge in the world has tested these rules, and they have always held.',
				'اینجا دیگر زمین است. هر صورت‌حساب و هر ساعت و هر پلی در دنیا این قاعده‌ها را امتحان کرده، و همیشه درست از آب درآمده‌اند.'
			),
			where: 'foundations/sets-and-functions'
		}
	];

	let n = $state(1);
	let list: HTMLElement | undefined = $state();
	const done = $derived(n === rungs.length);

	async function why() {
		n++;
		await tick();
		const e = list?.lastElementChild as HTMLElement | null;
		const r = e?.getBoundingClientRect();
		if (e && r && r.bottom > innerHeight - 90) e.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
	}
</script>

<div class="wl">
	<ol bind:this={list} aria-live="polite">
		{#each rungs.slice(0, n) as r, i (i)}
			<li class:ground={i === rungs.length - 1}>
				<p class="ask">{r.ask}</p>
				<div class="says">
					{#if r.kind}<span class="kind ui">{r.kind}</span>{/if}
					<p>{@html renderMathInText(r.says)}</p>
					{#if r.where}<span class="where ui"><Ref to={r.where} /></span>{/if}
				</div>
			</li>
		{/each}
	</ol>
	<Controls>
		{#if done}
			<Button variant="subtle" onclick={() => (n = 1)}>{t('Ask once more', 'از اول بپرس')}</Button>
		{:else}
			<Button variant="gold" onclick={why}>{t('Why?', 'چرا؟')}</Button>
			<Button variant="subtle" onclick={() => (n = rungs.length)}>{t('All the way down', 'تا آخرِ آخر')}</Button>
		{/if}
	</Controls>
</div>

<style>
	.wl {
		padding: 1.2rem 1rem 0;
	}
	ol {
		list-style: none;
		max-width: 36rem;
		margin: 0 auto !important;
		padding: 0 !important;
	}
	li {
		position: relative;
		margin: 0 !important;
		padding: 0 0 1.5rem !important;
		animation: in 0.6s var(--ease) both;
	}
	li::marker {
		content: none;
	}
	/* the thread on which every sentence hangs */
	li:not(:last-child)::after {
		content: '';
		position: absolute;
		inset-inline-start: 50%;
		bottom: 0.15rem;
		width: 2px;
		height: 1.2rem;
		margin-inline-start: -1px;
		border-radius: 1px;
		background: linear-gradient(var(--gold), var(--gold-bright));
		box-shadow: 0 0 9px var(--gold);
	}
	@keyframes in {
		from {
			opacity: 0;
			transform: translateY(-0.8rem);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		li {
			animation: none;
		}
	}
	.ask {
		margin: 0 0 0.45rem !important;
		text-align: center;
		font-family: var(--font-elegant);
		font-style: italic;
		font-size: 1.18rem;
		color: var(--ink-bright);
	}
	:global(html[lang='fa']) .ask {
		font-style: normal;
	}
	.says {
		padding: 0.75rem 1.1rem 0.8rem;
		border-radius: 12px;
		text-align: center;
		background: linear-gradient(170deg, var(--day, #fffdf8) var(--night, #162040), var(--day, #f6f0e2) var(--night, #0b1122));
		border: 1.5px solid var(--day, rgba(150, 112, 40, 0.3)) var(--night, rgba(216, 178, 110, 0.32));
	}
	.says p {
		margin: 0.1rem 0 !important;
		font-size: 1rem;
		line-height: 1.6;
	}
	.kind {
		display: block;
		font-size: 0.7rem;
		font-weight: 650;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--gold);
	}
	:global(html[lang='fa']) .kind {
		letter-spacing: 0;
		font-size: 0.8rem;
	}
	.where {
		font-size: 0.76rem;
		color: var(--ink-faint);
	}
	.ground .says {
		background: none;
		border: 0;
		border-top: 2px solid var(--gold);
		border-radius: 0;
		box-shadow: 0 -12px 26px -18px var(--gold);
	}
	.ground .says p {
		font-family: var(--font-elegant);
		font-size: 1.9rem;
		color: var(--gold-bright);
	}
</style>
