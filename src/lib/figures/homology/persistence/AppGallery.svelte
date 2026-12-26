<script lang="ts">
	// Six places where persistent homology has found structure, each with a small
	// schematic illustration (schematic, not data; gallery.ts computes the drawings).
	import { isolateMath, t } from '$lib/i18n';
	import * as g from './gallery';

	const uid = $props.id();
	const pointsOf = (ps: number[][]) => ps.map((p) => p.join(',')).join(' ');

	const cards = $derived([
		{
			key: 'sensors',
			title: t('Coverage without coordinates', 'پوشش کامل، بدون مختصات'),
			text: t(
				'These sensors do not know where they are. They only know which neighbours they can hear. That is enough to certify that their sensing disks cover a fenced region without a gap: one computes the homology of the Rips complex of the graph “who hears whom”. Here one sensor has failed, and a loop of six links that no triangle fills gives the gap away.',
				'این حسگرها نمی‌دانند کجا هستند؛ فقط می‌دانند صدای کدام همسایه‌ها را می‌شنوند. همین کافی است تا مطمئن شویم در یک ناحیهٔ حصارکشیده هیچ جایی از بُردِ حسگرها بیرون نمانده است: از روی گرافِ «چه کسی صدای چه کسی را می‌شنود» همبافت ریپس را می‌سازیم و همولوژی‌اش را حساب می‌کنیم. اینجا یک حسگر از کار افتاده، و حلقه‌ای از شش یال که هیچ مثلثی پُرش نمی‌کند جای شکاف را لو می‌دهد.'
			),
			cite: 'de Silva & Ghrist, Algebraic & Geometric Topology 7 (2007)'
		},
		{
			key: 'patches',
			title: t('The shape of image patches', 'شکلِ تکه‌های عکس'),
			text: t(
				'High-contrast 3×3 patches cut from photographs crowd around a circle of “edge” patches: one long H₁ bar. At finer settings three circles appear, and the evidence points to a Klein bottle that contains them.',
				isolateMath(
					'تکه‌های ۳×۳ و پُرکنتراستِ عکس‌ها دورِ دایره‌ای از تکه‌های «لبه‌دار» جمع می‌شوند: یک میلهٔ بلند در H₁. دقیق‌تر که نگاه کنیم سه دایره پیدا می‌شود، و همه‌چیز به بطری کلاینی اشاره می‌کند که هر سه در آن جا دارند.'
				)
			),
			cite: 'Carlsson, Ishkhanov, de Silva & Zomorodian, Int. J. Computer Vision 76 (2008)'
		},
		{
			key: 'evolution',
			title: t('Loops in the tree of life', 'حلقه در درخت زندگی'),
			text: t(
				'Descent from a single parent draws a tree, and a tree has no loops. So persistent H₁ in genetic-distance data is a sign that lineages have swapped genes: biologists speak of reassortment and recombination.',
				isolateMath(
					'اگر هر موجود فقط یک والد داشته باشد، شجره‌نامه یک درخت است و درخت حلقه ندارد. پس اگر در داده‌های فاصلهٔ ژنتیکی حلقه‌ای پایا در H₁ ببینیم، یعنی بعضی شاخه‌ها با هم ژن رد و بدل کرده‌اند. زیست‌شناس‌ها به آن بازآرایی و نوترکیبی می‌گویند.'
				)
			),
			cite: 'Chan, Carlsson & Rabadán, PNAS 110 (2013)'
		},
		{
			key: 'neurons',
			title: t('Geometry in neural activity', 'هندسه در فعالیت مغز'),
			text: t(
				'Join two neurons when their activity is strongly correlated, relax “strongly” step by step, and count the holes. The Betti curves tell activity organised by a geometry, such as that of the brain’s place cells, from random structure.',
				'هر دو نورون را که فعالیتشان همبستگیِ شدیدی دارد به هم وصل کنید، بعد کم‌کم معنیِ «شدید» را آسان‌تر بگیرید و حفره‌ها را بشمارید. از روی منحنی‌های بتی می‌شود فهمید که این فعالیت فقط ساختاری تصادفی دارد یا پشتش هندسه‌ای هست، همان‌طور که در سلول‌های مکانِ مغز هست.'
			),
			cite: 'Giusti, Pastalkova, Curto & Itskov, PNAS 112 (2015)'
		},
		{
			key: 'glass',
			title: t('Rings in glass', 'حلقه‌های داخلِ شیشه'),
			text: t(
				'In glass the atoms form rings on many scales, with rings inside rings. Persistence diagrams of the positions of the atoms tell liquid, glass and crystal apart, and show how the rings are nested.',
				'در شیشه، اتم‌ها در اندازه‌های مختلف حلقه می‌سازند، حلقه‌هایی داخلِ حلقه‌های دیگر. از روی نمودارهای پایاییِ جای اتم‌ها می‌شود مایع و شیشه و بلور را از هم تشخیص داد و دید که حلقه‌ها چطور تودرتو نشسته‌اند.'
			),
			cite: 'Hiraoka et al., PNAS 113 (2016)'
		},
		{
			key: 'cosmos',
			title: t('The cosmic web', 'شبکهٔ کیهانی'),
			text: t(
				'Galaxies gather in clusters, filaments and walls around enormous voids. In models of this web, persistent Betti numbers pick out each of these features, as pieces, tunnels and cavities.',
				'کهکشان‌ها در خوشه‌ها و رشته‌ها و دیواره‌هایی دورِ فضاهای خالیِ عظیم جمع شده‌اند. در مدل‌های این شبکه، عددهای بتیِ پایا این ساختارها را پیدا می‌کنند، به شکلِ تکه و تونل و محفظه.'
			),
			cite: 'Pranav et al., Monthly Notices of the RAS 465 (2017)'
		}
	]);
</script>

<div class="gallery">
	{#each cards as c (c.key)}
		<article class="card">
			<svg viewBox="0 0 200 124" class="art" role="img" aria-label={t(`Schematic illustration: ${c.title}`, `طرحِ کلی: ${c.title}`)}>
				{#if c.key === 'sensors'}
					<mask id="{uid}-free" maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="124">
						<rect width="200" height="124" fill="white" />
						{#each g.sensors as p, i (i)}
							<circle cx={p[0]} cy={p[1]} r={g.COVER} fill="black" />
						{/each}
					</mask>
					{#each g.sensors as p, i (i)}
						<circle cx={p[0]} cy={p[1]} r={g.COVER} class="cover" />
					{/each}
					<rect x={g.FENCE.x} y={g.FENCE.y} width={g.FENCE.w} height={g.FENCE.h} class="gap" mask="url(#{uid}-free)" />
					<rect x={g.FENCE.x} y={g.FENCE.y} width={g.FENCE.w} height={g.FENCE.h} rx="1.5" class="fence" />
					{#each g.links as [a, b], i (i)}
						<line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} class="link" />
					{/each}
					<polygon points={pointsOf(g.hexagonOfLinks)} class="round" />
					{#each g.sensors as p, i (i)}
						<circle cx={p[0]} cy={p[1]} r="2.4" class="dot" />
					{/each}
				{:else if c.key === 'patches'}
					<circle cx="100" cy="62" r="43" class="orbit" />
					{#each g.patches as cells, k (k)}
						<g class="patch">
							{#each cells as cell, m (m)}
								<rect x={cell.x} y={cell.y} width={g.CELL + 0.2} height={g.CELL + 0.2} fill={g.shade(cell.v)} />
							{/each}
							<rect x={cells[0].x} y={cells[0].y} width={3 * g.CELL} height={3 * g.CELL} class="frame" />
						</g>
					{/each}
				{:else if c.key === 'evolution'}
					{#each [...g.tree(52), ...g.tree(148)] as l, i (i)}
						<line x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} class="branch" />
					{/each}
					<path d="M 148 84 L 126 62 L 138 34 M 148 84 L 170 62 L 158 34" class="loop" />
					<path d="M 138 34 C 142 23, 154 23, 158 34" class="retic" />
					<text x="52" y="16" class="lbl">{t('tree', 'درخت')}</text>
					<text x="148" y="16" class="lbl">{t('network', 'شبکه')}</text>
				{:else if c.key === 'neurons'}
					<ellipse cx="100" cy="62" rx="68" ry="36" class="track" />
					{#each g.fields as p, i (i)}
						<circle cx={p[0]} cy={p[1]} r="16" class="field" />
					{/each}
					{#each g.fields as p, i (i)}
						{@const q = g.fields[(i + 1) % g.fields.length]}
						<line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} class="syn" />
					{/each}
					{#each g.fields as p, i (i)}
						<circle cx={p[0]} cy={p[1]} r="2.8" class="dot" />
					{/each}
				{:else if c.key === 'glass'}
					{#each g.bonds as [a, b], i (i)}
						<line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} class="bond" />
					{/each}
					{#each g.rings as ring, i (i)}
						<polygon points={pointsOf(ring)} class="ring" />
					{/each}
					{#each g.atoms as p, i (i)}
						<circle cx={p[0]} cy={p[1]} r="2.9" class="atom" />
					{/each}
				{:else}
					{#each g.galaxies as p, i (i)}
						<circle cx={p[0]} cy={p[1]} r="0.9" class="gal" />
					{/each}
					{#each g.clusters as p, i (i)}
						<circle cx={p[0]} cy={p[1]} r="4" class="cluster" />
					{/each}
					<circle cx="74" cy="56" r="15" class="void" />
					<circle cx="147" cy="63" r="13" class="void" />
				{/if}
			</svg>
			<div class="ct">{c.title}</div>
			<div class="tx">{c.text}</div>
			<div class="ci ui"><bdi lang="en">{c.cite}</bdi></div>
		</article>
	{/each}
</div>

<style>
	.gallery {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 17rem), 1fr));
		gap: 1rem;
		padding: 1rem;
	}
	.card {
		display: flex;
		flex-direction: column;
		padding: 0.6rem 0.9rem 0.8rem;
		border-radius: 10px;
		background: linear-gradient(180deg, rgba(255, 255, 255, 0.035), rgba(255, 255, 255, 0.01));
		border: 1px solid var(--line-faint);
		transition:
			border-color 0.25s var(--ease),
			transform 0.25s var(--ease);
	}
	.card:hover {
		border-color: var(--line-strong);
		transform: translateY(-2px);
	}
	.art {
		display: block;
		width: 100%;
		height: auto;
		margin-bottom: 0.4rem;
		border-radius: 6px;
		background: radial-gradient(90% 90% at 50% 40%, rgba(40, 52, 110, 0.35), rgba(3, 6, 14, 0.4));
	}
	.ct {
		font-family: var(--font-elegant);
		font-weight: 600;
		font-size: 1.14rem;
		letter-spacing: 0.01em;
		color: var(--ink-bright);
		margin: 0.2rem 0 0.3rem;
	}
	.tx {
		font-size: 0.88rem;
		line-height: 1.5;
		color: var(--ink-dim);
		margin: 0 0 0.5rem;
		flex: 1;
	}
	.ci {
		font-size: 0.68rem;
		color: var(--ink-faint);
		letter-spacing: 0.02em;
		font-style: italic;
	}
	.fence {
		fill: none;
		stroke: rgba(95, 214, 207, 0.5);
		stroke-dasharray: 3 3;
	}
	.cover {
		fill: rgba(95, 214, 207, 0.09);
		stroke: rgba(95, 214, 207, 0.22);
		stroke-width: 0.5;
	}
	.link {
		stroke: rgba(235, 229, 213, 0.35);
		stroke-width: 0.7;
	}
	.gap {
		fill: color-mix(in srgb, var(--rose) 55%, transparent);
	}
	.round {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 1.5;
		stroke-linejoin: round;
	}
	.dot {
		fill: #fff3d6;
	}
	.orbit {
		fill: none;
		stroke: rgba(242, 208, 143, 0.55);
		stroke-width: 1.2;
	}
	.patch .frame {
		fill: none;
		stroke: rgba(242, 208, 143, 0.7);
		stroke-width: 0.8;
	}
	.branch {
		stroke: rgba(235, 229, 213, 0.75);
		stroke-width: 1.6;
		stroke-linecap: round;
	}
	.loop {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 2.4;
		stroke-linecap: round;
		opacity: 0.8;
	}
	.retic {
		fill: none;
		stroke: var(--rose);
		stroke-width: 2.2;
		stroke-dasharray: 3 2;
	}
	.lbl {
		fill: var(--ink-faint);
		font-family: var(--font-ui);
		font-size: 9px;
		letter-spacing: 0.1em;
		text-anchor: middle;
		text-transform: uppercase;
	}
	.track {
		fill: none;
		stroke: rgba(235, 229, 213, 0.15);
		stroke-width: 10;
	}
	.field {
		fill: rgba(164, 147, 255, 0.12);
		stroke: rgba(164, 147, 255, 0.35);
		stroke-width: 0.6;
	}
	.syn {
		stroke: var(--gold-bright);
		stroke-width: 1.4;
		opacity: 0.8;
	}
	.bond {
		stroke: rgba(116, 169, 255, 0.4);
		stroke-width: 0.9;
	}
	.ring {
		fill: rgba(242, 208, 143, 0.12);
		stroke: var(--gold-bright);
		stroke-width: 1.6;
	}
	.atom {
		fill: #cfe0ff;
		stroke: rgba(6, 9, 18, 0.8);
		stroke-width: 0.5;
	}
	.gal {
		fill: rgba(255, 243, 214, 0.8);
	}
	.cluster {
		fill: rgba(242, 208, 143, 0.35);
		stroke: rgba(242, 208, 143, 0.8);
		stroke-width: 0.6;
	}
	.void {
		fill: none;
		stroke: rgba(242, 141, 182, 0.55);
		stroke-dasharray: 2 3;
	}
</style>
