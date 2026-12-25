<script lang="ts">
	// Build a topology on the three-point set X = {a, b, c}: click subsets to
	// declare them open; the checker tests the three axioms and names the culprit.
	// The topologies found so far collect in a tray, one small picture for each of the 29.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { SvelteSet } from 'svelte/reactivity';
	import Mark from '$lib/components/ui/Mark.svelte';
	import { isFa, num, t } from '$lib/i18n';
	import { topologies } from './topologies';

	// subsets as bit masks: a = 1, b = 2, c = 4
	const names = ['a', 'b', 'c'];
	function texOf(m: number) {
		if (m === 0) return '\\varnothing';
		if (m === 7) return 'X';
		return '\\{' + names.filter((_, i) => m & (1 << i)).join(',') + '\\}';
	}
	/** the same in plain characters, for screen readers */
	const plain = (m: number) => (m === 0 ? '∅' : m === 7 ? 'X' : `{${names.filter((_, i) => m & (1 << i)).join(', ')}}`);
	const pos: Record<number, [number, number]> = {
		0: [300, 296],
		1: [140, 210],
		2: [300, 210],
		4: [460, 210],
		3: [140, 124],
		5: [300, 124],
		6: [460, 124],
		7: [300, 38]
	};
	const order = [7, 3, 5, 6, 1, 2, 4, 0];
	// on narrow plates the columns move closer together, so the pills can be drawn larger
	let cw = $state(800);
	const narrow = $derived(cw < 520);
	const X = (x: number) => (narrow ? 190 + (x - 300) * 0.75 : x);
	const links: [number, number][] = [];
	for (const A of order)
		for (const B of order) if ((A & B) === A && A !== B && popcount(B) === popcount(A) + 1) links.push([A, B]);
	function popcount(m: number) {
		return (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1);
	}

	let open = $state<Set<number>>(new Set([0, 1, 3, 7]));
	const found = new SvelteSet<string>();

	function toggle(m: number) {
		const s = new Set(open);
		if (s.has(m)) s.delete(m);
		else s.add(m);
		open = s;
	}

	const check = $derived.by(() => {
		const S = [...open];
		const bad: number[] = [];
		let t1 = open.has(0) && open.has(7);
		let t2: { a: number; b: number; r: number } | null = null;
		let t3: { a: number; b: number; r: number } | null = null;
		for (const A of S)
			for (const B of S) {
				if (!t2 && !open.has(A | B)) t2 = { a: A, b: B, r: A | B };
				if (!t3 && !open.has(A & B)) t3 = { a: A, b: B, r: A & B };
			}
		if (!t1) bad.push(...[0, 7].filter((m) => !open.has(m)));
		if (t2) bad.push(t2.r);
		if (t3) bad.push(t3.r);
		const ok = t1 && !t2 && !t3;
		return { ok, t1, t2, t3, bad: new Set(bad), culprits: new Set(t2 ? [t2.a, t2.b] : t3 ? [t3.a, t3.b] : []) };
	});

	const id = (S: Iterable<number>) => [...S].sort((x, y) => x - y).join(',');
	$effect(() => {
		if (check.ok) found.add(id(open));
	});
	// the tray: the 29 topologies on three points, grouped by how many open sets they have
	const all = topologies(3);
	const tray = [2, 3, 4, 5, 6, 8].map((n) => ({ n, list: all.filter((T) => T.length === n) }));
	/** the place of a subset in a small picture, the same as in the large one */
	const dot = (m: number) => [(pos[m][0] - 140) / 26.7 + 4, (pos[m][1] - 38) / 11.7 + 4];

	const nameOf = $derived.by(() => {
		if (!check.ok) return '';
		if (open.size === 8) return t('This is the discrete topology: every subset is open.', 'این همان توپولوژیِ گسسته است: همهٔ زیرمجموعه‌ها بازند.');
		if (open.size === 2) return t('This is the indiscrete topology: only the two compulsory sets are open.', 'این همان توپولوژیِ ناگسسته است: فقط آن دو مجموعهٔ اجباری بازند.');
		const S = [...open].sort((x, y) => popcount(x) - popcount(y));
		const chain = S.every((A, i) => i === 0 || (S[i - 1] & A) === S[i - 1]);
		if (chain) return t('Its open sets are nested: each contains all the smaller ones.', 'مجموعه‌های بازش تودرتو هستند: هر کدام همهٔ کوچک‌ترها را در خودش دارد.');
		return t('All three rules hold.', 'هر سه قاعده برقرار است.');
	});

	function key(e: KeyboardEvent, m: number) {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			toggle(m);
		}
	}
</script>

<div class="tb" bind:clientWidth={cw}>
	<Svg viewBox={narrow ? '0 0 380 330' : '0 0 600 330'} maxHeight={360} label={t('The eight subsets of a three-point set arranged by inclusion; click a subset to make it open', 'هشت زیرمجموعهٔ یک مجموعهٔ سه‌عضوی، از کوچک به بزرگ؛ هر کدام به زیرمجموعه‌هایی وصل است که یک عضو بیشتر دارند. روی هر کدام بزنید تا باز شود')}>
		{#each links as [A, B] (A + ':' + B)}
			<line
				x1={X(pos[A][0])}
				y1={pos[A][1] - 18}
				x2={X(pos[B][0])}
				y2={pos[B][1] + 18}
				stroke={open.has(A) && open.has(B) ? 'rgba(244,215,156,0.55)' : 'rgba(200,192,170,0.16)'}
				stroke-width={open.has(A) && open.has(B) ? 2 : 1.2}
			/>
		{/each}
		{#each order as m (m)}
			{@const x = X(pos[m][0])}
			{@const y = pos[m][1]}
			{@const on = open.has(m)}
			{@const bad = check.bad.has(m)}
			{@const culprit = check.culprits.has(m)}
			<g
				class="node"
				class:on
				class:bad
				class:culprit
				role="checkbox"
				aria-checked={on}
				aria-label={t(`the subset ${plain(m)}`, `زیرمجموعهٔ ${plain(m)}`)}
				tabindex="0"
				onclick={() => toggle(m)}
				onkeydown={(e) => key(e, m)}
			>
				<rect x={x - 52} y={y - 19} width="104" height="38" rx="19" />
				<SvgTeX {x} {y} tex={texOf(m)} size={17} w={100} h={30} color={on ? 'var(--day, #3a2607) var(--night, #1a1206)' : bad ? 'var(--rose)' : 'var(--ink)'} />
			</g>
		{/each}
	</Svg>
	<div class="panel ui" aria-live="polite">
		<ol class="axioms">
			<li class:fail={!check.t1}>
				<span class="mark"><Mark ok={check.t1} label={check.t1 ? t('holds', 'برقرار است') : t('fails', 'برقرار نیست')} /></span>
				{#if isFa()}<span><TeX tex={'\\varnothing'} /> و <TeX tex="X" /> بازند</span>{:else}<span><TeX tex={'\\varnothing'} /> and <TeX tex="X" /> are open</span>{/if}
			</li>
			<li class:fail={!!check.t2}>
				<span class="mark"><Mark ok={!check.t2} label={!check.t2 ? t('holds', 'برقرار است') : t('fails', 'برقرار نیست')} /></span>
				<span>
					{t('unions of open sets are open', 'اجتماعِ مجموعه‌های باز، باز است')}{#if check.t2}<span class="why"
							>{#if isFa()}، ولی <TeX tex={`${texOf(check.t2.a)} \\cup ${texOf(check.t2.b)} = ${texOf(check.t2.r)}`} /> کم است{:else}, but <TeX tex={`${texOf(check.t2.a)} \\cup ${texOf(check.t2.b)} = ${texOf(check.t2.r)}`} /> is missing{/if}
						</span>
					{/if}
				</span>
			</li>
			<li class:fail={!!check.t3}>
				<span class="mark"><Mark ok={!check.t3} label={!check.t3 ? t('holds', 'برقرار است') : t('fails', 'برقرار نیست')} /></span>
				<span>
					{t('intersections of two open sets are open', 'اشتراکِ هر دو مجموعهٔ باز، باز است')}{#if check.t3}<span class="why"
							>{#if isFa()}، ولی <TeX tex={`${texOf(check.t3.a)} \\cap ${texOf(check.t3.b)} = ${texOf(check.t3.r)}`} /> کم است{:else}, but <TeX tex={`${texOf(check.t3.a)} \\cap ${texOf(check.t3.b)} = ${texOf(check.t3.r)}`} /> is missing{/if}
						</span>
					{/if}
				</span>
			</li>
		</ol>
		<p class="verdict">
			{#if check.ok}<strong class="ok">{t('A topology!', 'توپولوژی شد!')}</strong> {nameOf}{:else}<strong class="no">{t('Not a topology yet.', 'هنوز توپولوژی نیست.')}</strong>{/if}
		</p>
		<div class="tray">
			<div class="row">
				<p class="count">
					{#if isFa()}<b>{num(found.size)}</b> تا از {num(29)} توپولوژیِ یک مجموعهٔ سه‌عضوی را پیدا کرده‌اید{:else}You have found <b>{found.size}</b> of the 29 topologies on three points{/if}
				</p>
				<span class="btns">
					<Button variant="subtle" onclick={() => (open = new Set([0, 7]))}>{t('Indiscrete', 'ناگسسته')}</Button>
					<Button variant="subtle" onclick={() => (open = new Set([0, 1, 2, 3, 4, 5, 6, 7]))}>{t('Discrete', 'گسسته')}</Button>
					<Button variant="subtle" onclick={() => (open = new Set())}>{t('Clear', 'پاک کردن')}</Button>
				</span>
			</div>
			<div class="groups">
				{#each tray as g (g.n)}
					<div class="group" role="group" aria-label={t(`${g.n} open sets`, `${num(g.n)} مجموعهٔ باز`)}>
						{#each g.list as T (id(T))}
							{@const has = found.has(id(T))}
							<button
								type="button"
								class="mini"
								class:has
								class:now={check.ok && id(open) === id(T)}
								disabled={!has}
								aria-label={has ? t(`Show the topology ${T.map(plain).join(', ')}`, `نمایش توپولوژیِ ${T.map(plain).join('، ')}`) : t('not found yet', 'هنوز پیدا نشده')}
								onclick={() => (open = new Set(T))}
							>
								<svg viewBox="0 0 20 30" aria-hidden="true">
									{#if has}
										{#each order as m (m)}
											<circle cx={dot(m)[0]} cy={dot(m)[1]} r={T.includes(m) ? 2.6 : 1.1} class:in={T.includes(m)} />
										{/each}
									{/if}
								</svg>
							</button>
						{/each}
					</div>
				{/each}
			</div>
		</div>
	</div>
</div>

<style>
	.tb {
		padding: 0.6rem 0.6rem 0;
	}
	.node {
		cursor: pointer;
		outline: none;
	}
	.node rect {
		fill: rgba(255, 255, 255, 0.03);
		stroke: rgba(200, 192, 170, 0.35);
		stroke-width: 1.4;
		transition: all 0.18s var(--ease);
	}
	.node:hover rect {
		stroke: var(--gold);
		fill: rgba(216, 178, 110, 0.08);
	}
	.node:focus-visible rect {
		stroke: var(--gold-bright);
		stroke-width: 2.6;
	}
	.node.on rect {
		fill: var(--day, #f3dca0) var(--night, url(#vertex-fill));
		stroke: var(--gold-bright);
		filter: drop-shadow(0 0 6px rgba(242, 208, 143, 0.55));
	}
	.node.bad rect {
		stroke: var(--rose);
		stroke-dasharray: 5 4;
		stroke-width: 2;
	}
	.node.culprit rect {
		stroke: var(--rose);
		stroke-width: 2.6;
	}
	.panel {
		padding: 0.7rem 1rem 0.9rem;
		border-top: 1px solid var(--line-faint);
		background: rgba(5, 8, 16, 0.45);
		font-size: 0.85rem;
		color: var(--ink-dim);
	}
	.axioms {
		list-style: none;
		margin: 0 0 0.4rem;
		padding: 0;
		display: grid;
		gap: 0.2rem;
	}
	.axioms li {
		display: flex;
		gap: 0.4rem;
		margin: 0;
		line-height: 1.6;
	}
	.axioms li::before {
		display: none;
	}
	.mark {
		flex: none;
		width: 1.1rem;
		color: var(--green);
	}
	.fail {
		color: var(--ink);
	}
	.fail .mark {
		color: var(--rose);
	}
	.why {
		color: var(--rose);
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.2rem 0.8rem;
	}
	.verdict {
		margin: 0;
		color: var(--ink);
	}
	.ok {
		color: var(--green);
	}
	.no {
		color: var(--rose);
	}
	.btns {
		display: inline-flex;
		flex-wrap: wrap;
		gap: 0.3rem;
	}
	.tray {
		margin-top: 0.5rem;
		padding-top: 0.35rem;
		border-top: 1px solid var(--line-faint);
	}
	.count {
		margin: 0;
		font-size: 0.8rem;
	}
	.count b {
		color: var(--gold-bright);
	}
	.groups {
		display: flex;
		flex-wrap: wrap;
		gap: 0.45rem 0.62rem;
		margin-top: 0.45rem;
		direction: ltr;
	}
	.group {
		display: flex;
		flex-wrap: wrap;
		gap: 2.5px;
	}
	.mini {
		width: 1.17rem;
		height: 1.7rem;
		padding: 0;
		border: 1px dashed rgba(200, 192, 170, 0.22);
		border-radius: 5px;
		background: transparent;
	}
	.mini.has {
		border: 1px solid rgba(216, 178, 110, 0.4);
		background: rgba(216, 178, 110, 0.07);
		cursor: pointer;
	}
	.mini.has:hover {
		background: rgba(216, 178, 110, 0.18);
	}
	.mini.now {
		border-color: var(--gold-bright);
		box-shadow: 0 0 8px -1px var(--gold-glow);
	}
	.mini svg {
		display: block;
		width: 100%;
		height: 100%;
	}
	.mini circle {
		fill: rgba(200, 192, 170, 0.45);
	}
	.mini circle.in {
		fill: var(--gold-bright);
	}
</style>
