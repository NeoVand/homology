<script lang="ts">
	// Figure: the gradient puzzle. Numbers are given on the edges; find heights on
	// the vertices whose differences produce them — by hand, or by letting the
	// app "integrate" along a spanning tree and then test the leftover edges.
	import { both } from '$lib/theme';
	import { onMount, onDestroy } from 'svelte';
	import { isFa, isolateMath, num, t as say } from '$lib/i18n';
	import Svg from '$lib/components/svg/Svg.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Stepper from '$lib/components/ui/Stepper.svelte';
	import OGraphView from './OGraphView.svelte';
	import { integrate, cycleRank, isolated, signed, type Integration } from './graph';
	import { puzzles } from './presets';

	const labels = $derived<Record<string, string>>({
		tree: say('A tree', 'درخت'),
		closes: say('A loop that closes', 'حلقه‌ای که بسته می‌شود'),
		staircase: say('A loop that does not', 'حلقه‌ای که بسته نمی‌شود'),
		'two-loops': say('Two loops', 'دو حلقه')
	});
	const notes = $derived<Record<string, string>>({
		tree: say('A tree has no loops, so nothing can go wrong.', 'درخت حلقه ندارد، پس هیچ چیز نمی‌تواند خراب شود.'),
		closes: say('Around the loop: 2 + 3 − 1 − 4 = 0.', isolateMath('دورِ حلقه: 2 + 3 − 1 − 4 = 0.')),
		staircase: say(
			'Every step is +1, so the loop sum is 4: an impossible staircase.',
			`هر پله ${isolated(1)} است، پس مجموع دورِ حلقه ۴ می‌شود: یک پلکان غیرممکن.`
		),
		'two-loops': say('Two independent loops to check. Does each of them close?', 'دو حلقهٔ مستقل را باید امتحان کنیم. هر دو بسته می‌شوند؟')
	});

	let pid = $state('staircase');
	const P = $derived(puzzles.find((p) => p.id === pid)!);

	const blank = (id: string) => new Array<number | null>(puzzles.find((p) => p.id === id)!.n).fill(null);
	let f = $state(blank('staircase'));
	let selected = $state<number | null>(0);
	let run = $state<{ k: number; I: Integration; phase: 'tree' | 'check' | 'done'; checked: number } | null>(null);
	let reduced = false;
	let timer: ReturnType<typeof setTimeout> | undefined;

	onMount(() => (reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches));
	onDestroy(() => clearTimeout(timer));

	// reset whenever the puzzle changes
	$effect(() => {
		clearTimeout(timer);
		f = blank(pid);
		selected = 0;
		run = null;
	});

	// the first press on an unset vertex gives it height 0, later presses step by 1
	function setHeight(v: number) {
		if (selected === null) return;
		run = null;
		f[selected] = f[selected] === null ? 0 : v;
	}
	function clearAll() {
		clearTimeout(timer);
		run = null;
		f = new Array(P.n).fill(null);
	}

	// edge status from the reader's heights
	type Status = 'idle' | 'ok' | 'bad';
	const status = $derived(
		P.edges.map(([t, h], e): Status => {
			const a = f[t] ?? null;
			const b = f[h] ?? null;
			if (a === null || b === null) return 'idle';
			return b - a === P.psi[e] ? 'ok' : 'bad';
		})
	);
	const nOk = $derived(status.filter((s) => s === 'ok').length);
	const allAssigned = $derived(f.every((x) => x !== null));

	// integration (animated)
	function integrateNow() {
		clearTimeout(timer);
		const root = selected ?? 0;
		const I = integrate(P, P.psi, [root], 0);
		f = new Array(P.n).fill(null);
		run = { k: 0, I, phase: 'tree', checked: 0 };
		advance();
	}
	function advance() {
		if (!run) return;
		const r = run;
		if (r.phase === 'tree') {
			if (r.k < r.I.order.length) {
				const { v } = r.I.order[r.k];
				f[v] = r.I.f[v];
				r.k++;
				run = { ...r };
				timer = setTimeout(advance, reduced ? 0 : 520);
				return;
			}
			run = { ...r, phase: 'check' };
			timer = setTimeout(advance, reduced ? 0 : 400);
			return;
		}
		if (r.phase === 'check') {
			if (r.checked < r.I.defects.length) {
				run = { ...r, checked: r.checked + 1 };
				timer = setTimeout(advance, reduced ? 0 : 900);
				return;
			}
			run = { ...r, phase: 'done' };
		}
	}

	const current = $derived(run?.phase === 'tree' ? run.I.order[run.k - 1] : null);
	const treeShown = $derived.by(() => {
		const s = new Set<number>();
		if (!run) return s;
		for (let i = 0; i < run.k; i++) {
			const via = run.I.order[i].via;
			if (via !== null) s.add(via);
		}
		return s;
	});
	const checkedDefects = $derived(run ? run.I.defects.slice(0, run.checked) : []);
	const badDefect = $derived(checkedDefects.find((d) => d.value !== 0) ?? null);
	const loopEdges = $derived.by(() => {
		const s = new Set<number>();
		if (!badDefect) return s;
		const L = badDefect.loop;
		for (let i = 0; i + 1 < L.length; i++) {
			const e = P.edges.findIndex(([a, b]) => (a === L[i] && b === L[i + 1]) || (b === L[i] && a === L[i + 1]));
			if (e >= 0) s.add(e);
		}
		return s;
	});
	// what the heights we built say about a tested leftover edge
	const tested = (e: number) => checkedDefects.find((d) => d.e === e);
	const byHeights = (e: number) => (run ? run.I.f[P.edges[e][1]] - run.I.f[P.edges[e][0]] : 0);

	function edgeColor(e: number) {
		if (loopEdges.has(e)) return 'var(--rose)';
		if (run) {
			if (treeShown.has(e)) return 'var(--teal)';
			const d = checkedDefects.find((x) => x.e === e);
			if (d) return d.value === 0 ? 'var(--green)' : 'var(--rose)';
			return both('rgba(206,198,176,0.4)');
		}
		const s = status[e];
		return s === 'ok' ? 'var(--green)' : s === 'bad' ? 'var(--rose)' : both('rgba(206,198,176,0.45)');
	}
	const message = $derived.by(() => {
		if (run) {
			if (run.phase === 'tree') return say(
					'Walking a spanning tree from the root: each new height is the old one plus the number on the edge (minus it, against the arrow).',
					'از ریشه راه می‌افتیم و روی یک درخت فراگیر جلو می‌رویم: ارتفاعِ قبلی به‌اضافهٔ عددِ یال می‌شود ارتفاعِ بعدی (اگر برعکسِ پیکان برویم، منهای آن).'
				);
			if (badDefect)
				return say(
					`The leftover edge says ${signed(P.psi[badDefect.e])}, but across it our heights change by ${signed(byHeights(badDefect.e))}. Its loop sums to ${signed(badDefect.value)}, not 0, so no heights can ever work.`,
					`یالِ باقی‌مانده می‌گوید ${isolated(P.psi[badDefect.e])}، ولی ارتفاع‌های ما روی آن ${isolated(byHeights(badDefect.e))} عوض می‌شوند. مجموع دورِ حلقه‌اش ${isolated(badDefect.value)} است، نه ۰؛ پس هیچ ارتفاعی جور درنمی‌آید.`
				);
			if (run.phase === 'done') return run.I.defects.length
					? say(
							'Every leftover edge agrees: every loop sums to 0, so these numbers are a gradient.',
							'همهٔ یال‌های باقی‌مانده جورند: مجموع دورِ هر حلقه‌ای صفر است، پس این عددها گرادیان‌اند.'
						)
					: say(
							'A tree: every edge was used to build the heights, so nothing could go wrong.',
							'درخت است: همهٔ یال‌ها در ساختنِ ارتفاع‌ها مصرف شدند، پس چیزی نمانده که خراب شود.'
						);
			return say('Now test each leftover edge against the heights we built…', 'حالا یال‌های باقی‌مانده را یکی‌یکی با ارتفاع‌هایی که ساختیم امتحان می‌کنیم…');
		}
		if (allAssigned && nOk === P.edges.length) return say('Solved! Every edge is the difference of the heights at its ends.', 'حل شد! عددِ هر یال اختلافِ ارتفاعِ دو سرش است.');
		return notes[P.id];
	});
	const tone = $derived(badDefect ? 'bad' : run?.phase === 'done' || (allAssigned && nOk === P.edges.length) ? 'ok' : 'neutral');
</script>

<Controls>
	<Segmented bind:value={pid} options={puzzles.map((p) => ({ value: p.id, label: labels[p.id] }))} label={say('Choose a puzzle', 'یک معما انتخاب کنید')} />
</Controls>
<div class="board">
	<Svg viewBox="30 30 440 300" maxHeight={400} label={say('A graph with numbers on its edges; find heights on the vertices that produce them', 'گرافی که روی یال‌هایش عدد نوشته‌ایم؛ روی رأس‌ها ارتفاع‌هایی بگذارید که این عددها را بسازند')}>
		<OGraphView
			pos={P.pos}
			edges={P.edges}
			vertexRadius={13}
			edgeColor={edgeColor}
			edgeWidth={(e) => (loopEdges.has(e) || treeShown.has(e) ? 3.6 : 2.6)}
			edgeLabel={(e) => signed(P.psi[e])}
			edgeLabelColor={(e) => (loopEdges.has(e) ? 'var(--rose)' : 'var(--gold-bright)')}
			edgeLabel2={(e) => (tested(e) ? `f: ${signed(byHeights(e))}` : null)}
			edgeLabel2Color={(e) => (tested(e)?.value === 0 ? 'var(--green)' : 'var(--teal)')}
			edgeClass={(e) => (loopEdges.has(e) ? 'flash' : treeShown.has(e) ? 'glow' : '')}
			vertexFill={(v) => (f[v] === null ? 'rgba(40,50,80,0.95)' : current?.v === v ? 'var(--teal)' : undefined)}
			vertexStroke={(v) => (f[v] === null ? 'rgba(206,198,176,0.6)' : undefined)}
			vertexText={(v) => (f[v] === null ? '?' : null)}
			vertexTextColor={() => 'var(--gold-pale)'}
			vertexTextSize={12}
			vertexLabel={(v) => (f[v] === null ? null : signed(f[v]!, false))}
			vertexLabelColor={(v) => (current?.v === v ? 'var(--teal)' : 'var(--gold-bright)')}
			selectedVertex={run ? null : selected}
			clickVertex={true}
			autoPlace
			onvertex={(v) => (selected = v)}
		/>
	</Svg>
	<p class="msg ui {tone}">{message}</p>
</div>
<Controls>
	<div class="row">
		{#if selected !== null}
			{@const h = f[selected]}
			<Stepper
				label={say('Height of the selected vertex', 'ارتفاعِ رأسِ انتخاب‌شده')}
				value={h ?? 0}
				min={-20}
				max={20}
				format={(v) => (h === null ? '?' : signed(v, false))}
				onchange={setHeight}
			/>
		{/if}
		<span class="sp"></span>
		<Button variant="gold" onclick={integrateNow}>{say('Integrate from the selected vertex', 'انتگرال‌گیری از رأسِ انتخاب‌شده')}</Button>
		<Button variant="subtle" onclick={clearAll}>{say('Clear', 'پاک کردن')}</Button>
	</div>
	<div class="row stats ui">
		{#if isFa()}
			<span><b>{num(nOk)}</b> یال از {num(P.edges.length)} یال جور است</span>
		{:else}
			<span><b class="nums">{nOk}</b> of {P.edges.length} edges satisfied</span>
		{/if}
		<span class="dot">·</span>
		<span>
			{say('loops to check:', 'حلقه‌هایی که باید امتحان کنیم:')}
			<span dir="ltr">E − V + c = {P.edges.length} − {P.n} + 1 = <b class="nums">{cycleRank(P)}</b></span>
		</span>
	</div>
</Controls>

<style>
	.board {
		padding: 0.5rem 0.6rem 0;
	}
	.msg {
		margin: 0.2rem auto 0.9rem;
		max-width: 36rem;
		text-align: center;
		font-size: 0.86rem;
		line-height: 1.5;
		min-height: 3em;
		color: var(--ink-dim);
		transition: color 0.3s var(--ease);
	}
	.msg.ok {
		color: var(--green);
	}
	.msg.bad {
		color: var(--rose);
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 0.75rem;
		width: 100%;
	}
	.sp {
		flex: 1;
	}
	.stats {
		font-size: 0.78rem;
		color: var(--ink-dim);
		border-top: 1px solid var(--line-faint);
		padding-top: 0.6rem;
	}
	.stats b {
		color: var(--gold-bright);
	}
	.dot {
		color: var(--ink-ghost);
	}
	@container figure (max-width: 30rem) {
		.dot {
			display: none;
		}
	}
</style>
