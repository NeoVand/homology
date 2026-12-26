<script lang="ts">
	// Figure: Penrose's analysis of the impossible triangle. The drawing is the
	// union of three pieces, each a genuine 3D corner. Pull them apart to see
	// that; rescale each piece about the eye (which does not change its drawing)
	// and watch the depth ratios on the overlaps: their product never changes.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { t } from '$lib/i18n';
	import { tribarFaces, project, eyeModel, ratios, corners, type Vec3, type Axis } from './tribar';

	const faces = tribarFaces();
	const { mu } = eyeModel(30);

	// fit the drawing into the viewBox
	const all = faces.flatMap((f) => f.pts.map(project));
	const xs = all.map((p) => p[0]);
	const ys = all.map((p) => p[1]);
	const minX = Math.min(...xs);
	const maxX = Math.max(...xs);
	const minY = Math.min(...ys);
	const maxY = Math.max(...ys);
	const W = 640;
	const H = 470;
	const SC = Math.min((W - 120) / (maxX - minX), (H - 150) / (maxY - minY));
	const OX = W / 2 - (SC * (minX + maxX)) / 2;
	const OY = H / 2 - (SC * (minY + maxY)) / 2 + 6;
	const toScreen = (p: [number, number]): [number, number] => [OX + SC * p[0], OY + SC * p[1]];

	// centre of the picture and of each piece's corner (for the exploded view)
	const cornerScreen = corners.map((c) => toScreen(project([c[0] + 0.5, c[1] + 0.5, c[2] + 0.5])));
	const picCentre: [number, number] = [
		(cornerScreen[0][0] + cornerScreen[1][0] + cornerScreen[2][0]) / 3,
		(cornerScreen[0][1] + cornerScreen[1][1] + cornerScreen[2][1]) / 3
	];

	const shade: Record<Axis, string> = { x: 'url(#tb-x)', y: 'url(#tb-y)', z: 'url(#tb-z)' };
	const pieceColour = ['var(--violet)', 'var(--blue)', 'var(--teal)'];

	// overlap regions, drawn as gold veils: for piece k, the far part of its
	// incoming beam (cubes −4, −3 relative to its corner) and the far part of its
	// outgoing beam (cubes 3, 4)
	const sigma = (p: Vec3): Vec3 => [p[2], p[0], p[1]];
	function inPiece(k: number, p: Vec3): Vec3 {
		let q = p;
		for (let s = 0; s < k; s++) q = sigma(q);
		const c = corners[k];
		return [q[0] + c[0], q[1] + c[1], q[2] + c[2]];
	}
	const overlapPolys = [0, 1, 2].flatMap((k) => {
		const inc = [
			[
				[-4, 1, 0],
				[-2, 1, 0],
				[-2, 1, 1],
				[-4, 1, 1]
			],
			[
				[-4, 0, 1],
				[-2, 0, 1],
				[-2, 1, 1],
				[-4, 1, 1]
			]
		] as Vec3[][];
		const out = [
			[
				[1, 3, 0],
				[1, 5, 0],
				[1, 5, 1],
				[1, 3, 1]
			],
			[
				[0, 3, 1],
				[1, 3, 1],
				[1, 5, 1],
				[0, 5, 1]
			]
		] as Vec3[][];
		return [
			...inc.map((poly) => ({ piece: k, which: (k + 2) % 3, pts: poly.map((p) => toScreen(project(inPiece(k, p)))) })),
			...out.map((poly) => ({ piece: k, which: k, pts: poly.map((p) => toScreen(project(inPiece(k, p)))) }))
		];
	});
	// overlap index o: 0 = U12 (beam B, between pieces 0 and 1), 1 = U23, 2 = U31

	let explode = $state(0);
	let l1 = $state(0);
	let l2 = $state(0);
	let l3 = $state(0);
	const lam = $derived([2 ** l1, 2 ** l2, 2 ** l3] as [number, number, number]);
	const d = $derived(ratios(lam, mu));
	const dv = $derived([d.d12, d.d23, d.d31]);

	function offset(k: number): [number, number] {
		const c = cornerScreen[k];
		const vx = c[0] - picCentre[0];
		const vy = c[1] - picCentre[1];
		const L = Math.hypot(vx, vy) || 1;
		// apart, the pieces drift a little downwards too, so the top one and its label stay in the picture
		return [(vx / L) * 70 * explode, (vy / L) * 70 * explode + 26 * explode];
	}
	const pts = (p: [number, number][], k: number) => {
		const [dx, dy] = offset(k);
		return p.map(([x, y]) => `${(x + dx).toFixed(1)},${(y + dy).toFixed(1)}`).join(' ');
	};

	// how far from the eye each of its two pieces puts the shared stretch of an overlap (first piece, second piece),
	// in units of its distance in the undisturbed drawing; the ratio of the two is d
	const depths = $derived([
		[lam[0], lam[1]],
		[lam[1], lam[2]],
		[lam[2] * mu, lam[0]]
	]);
	const EYE = 16;
	let lineW = $state(300); // the lines of sight are as long as there is room
	const at = (r: number) => EYE + ((lineW - EYE - 12) / 2) * r;
	const okColour = (x: number) => (Math.abs(Math.log(x)) < 0.004 ? 'var(--green)' : 'var(--rose)');
	const f3 = (x: number) => x.toFixed(3);

	function matchTwo() {
		l1 = 0;
		l2 = 0;
		l3 = 0;
	}
	function spread() {
		// d12 = d23 = d31 = μ^{1/3}: λ1/λ2 = λ2/λ3 = m, with m = μ^{1/3}
		const m = Math.log2(mu) / 3;
		l2 = 0;
		l1 = m;
		l3 = -m;
	}
	const pieceLabel = ['U_1', 'U_2', 'U_3'];
	const overlapLabel = ['U_1\\cap U_2', 'U_2\\cap U_3', 'U_3\\cap U_1'];
	const dLabel = ['d_{12}', 'd_{23}', 'd_{31}'];
</script>

{#snippet u1()}<TeX tex="U_1" />{/snippet}
{#snippet u2()}<TeX tex="U_2" />{/snippet}
{#snippet u3()}<TeX tex="U_3" />{/snippet}

<div class="wrap">
	<Svg
		viewBox="0 0 {W} {H}"
		maxHeight={514}
		label={t(
			'The Penrose impossible triangle drawn as three overlapping pieces, each a genuine three-dimensional corner. The pieces can be pulled apart.',
			'مثلث غیرممکنِ پنروز، ساخته از سه تکهٔ روی‌هم‌افتاده که هر کدام گوشه‌ای واقعی و سه‌بعدی است. تکه‌ها را می‌شود از هم دور کرد.'
		)}
	>
		<defs>
			<linearGradient id="tb-z" x1="0" y1="0" x2="1" y2="1">
				<stop offset="0" stop-color="var(--day, #fbeecb) var(--night, #fbeccb)" />
				<stop offset="1" stop-color="var(--day, #f0d79c) var(--night, #e9cf98)" />
			</linearGradient>
			<linearGradient id="tb-x" x1="0" y1="0" x2="1" y2="1">
				<stop offset="0" stop-color="var(--day, #dfb765) var(--night, #d9b46f)" />
				<stop offset="1" stop-color="var(--day, #cc9d48) var(--night, #b98f4a)" />
			</linearGradient>
			<linearGradient id="tb-y" x1="0" y1="0" x2="1" y2="1">
				<stop offset="0" stop-color="var(--day, #b08139) var(--night, #7d5f30)" />
				<stop offset="1" stop-color="var(--day, #94692a) var(--night, #5a4221)" />
			</linearGradient>
		</defs>

		{#each [0, 1, 2] as k (k)}
			<g class="piece">
				{#each faces.filter((f) => f.piece === k) as f, i (i)}
					<polygon points={pts(f.pts.map((p) => toScreen(project(p))), k)} fill={shade[f.normal]} class="face" />
				{/each}
			</g>
		{/each}

		<!-- overlap veils, coloured by whether the two pieces agree there -->
		{#each overlapPolys as o, i (i)}
			<polygon points={pts(o.pts, o.piece)} class="veil" style="--c:{okColour(dv[o.which])}" />
		{/each}

		{#if explode > 0.02}
			{#each [0, 1, 2] as k (k)}
				{@const c = cornerScreen[k]}
				{@const [dx, dy] = offset(k)}
				{@const vx = c[0] - picCentre[0]}
				{@const vy = c[1] - picCentre[1]}
				{@const L = Math.hypot(vx, vy)}
				<g opacity={Math.min(1, explode * 1.4)}>
					<SvgTeX
						x={c[0] + dx + (vx / L) * 46}
						y={c[1] + dy + (vy / L) * 46}
						tex={pieceLabel[k]}
						size={22}
						color={pieceColour[k]}
						w={60}
					/>
				</g>
			{/each}
		{/if}
	</Svg>

	<div class="readout ui">
		<p class="head">
			{t(
				'How far from the eye is the shared beam? The ring answers for the first piece of each pair, the dot for the second, and d is the ring’s distance divided by the dot’s.',
				'تیرِ مشترک چقدر از چشم دور است؟ در هر جفت، دایرهٔ توخالی جوابِ تکهٔ اول است و نقطهٔ توپُر جوابِ تکهٔ دوم. d یعنی فاصلهٔ دایرهٔ توخالی تقسیم بر فاصلهٔ نقطه.'
			)}
		</p>
		<div class="rows">
			{#each [0, 1, 2] as o (o)}
				{@const val = dv[o]}
				{@const [a, b] = depths[o]}
				<div class="row">
					<span class="lbl"><TeX tex={overlapLabel[o]} /></span>
					<div class="line" bind:clientWidth={lineW}><svg viewBox="0 -13 {lineW} 26" aria-hidden="true">
						<!-- the eye, and the line of sight -->
						<path d="M 1 0 Q 7 -6.5 13 0 Q 7 6.5 1 0 Z" fill="none" stroke="var(--ink-dim)" stroke-width="1.3" />
						<circle cx="7" cy="0" r="2" fill="var(--ink-dim)" />
						<line x1={EYE} y1="0" x2={lineW - 4} y2="0" stroke="rgba(235,229,213,0.2)" stroke-dasharray="2 4" />
						<line x1={at(a)} y1="0" x2={at(b)} y2="0" stroke={okColour(val)} stroke-width="3" />
						<circle cx={at(a)} cy="0" r="7" fill="#0b1020" stroke={pieceColour[o]} stroke-width="2.4" />
						<circle cx={at(b)} cy="0" r="3.8" fill={pieceColour[(o + 1) % 3]} />
					</svg></div>
					<span class="dv nums" style="color:{okColour(val)}"><TeX tex={`${dLabel[o]} = ${f3(val)}`} /></span>
				</div>
			{/each}
		</div>
		<div class="product">
			<TeX tex={`d_{12}\\,d_{23}\\,d_{31} = ${f3(d.product)} \\neq 1`} />
			<span class="note">{t('No rescaling of the pieces can change this product.', 'مقیاسِ تکه‌ها را هر طور عوض کنید، این حاصل‌ضرب عوض نمی‌شود.')}</span>
		</div>
	</div>

	<Controls>
		<Timeline bind:value={explode} duration={1.2} from={t('together', 'کنار هم')} to={t('apart', 'جدا از هم')} label={t('Pulling the pieces apart', 'دور کردنِ تکه‌ها از هم')} />
		<Button onclick={matchTwo}>{t('Agree on two overlaps', 'توافق در دو هم‌پوشانی')}</Button>
		<Button onclick={spread}>{t('Spread the blame', 'پخش کردنِ اختلاف')}</Button>
	</Controls>
	<Controls>
		<span class="lead">{t('Rescale a piece about the eye: its drawing does not change', 'تکه‌ای را نسبت به چشم بزرگ یا کوچک کنید: نقاشی‌اش هیچ فرقی نمی‌کند')}</span>
		<Slider bind:value={l1} min={-1} max={1} step={0.01} label={t('Rescale U₁ about the eye', 'تغییرِ مقیاسِ U₁ نسبت به چشم')} labelSnippet={u1} format={(v) => `×${(2 ** v).toFixed(2)}`} />
		<Slider bind:value={l2} min={-1} max={1} step={0.01} label={t('Rescale U₂ about the eye', 'تغییرِ مقیاسِ U₂ نسبت به چشم')} labelSnippet={u2} format={(v) => `×${(2 ** v).toFixed(2)}`} />
		<Slider bind:value={l3} min={-1} max={1} step={0.01} label={t('Rescale U₃ about the eye', 'تغییرِ مقیاسِ U₃ نسبت به چشم')} labelSnippet={u3} format={(v) => `×${(2 ** v).toFixed(2)}`} />
	</Controls>
</div>

<style>
	.wrap {
		padding-top: 0.4rem;
	}
	.face {
		stroke: var(--day, #6b4a16) var(--night, #2a1f10);
		stroke-width: 1.1;
		stroke-linejoin: round;
	}
	.veil {
		fill: color-mix(in srgb, var(--c) 30%, transparent);
		stroke: var(--c);
		stroke-width: 1.4;
		stroke-dasharray: 4 3;
		pointer-events: none;
		transition:
			fill 0.3s,
			stroke 0.3s;
	}
	.lead {
		flex-basis: 100%;
		font-size: 0.84rem;
		color: var(--ink-dim);
	}
	.readout {
		padding: 0.4rem 1.2rem 0.7rem;
		display: grid;
		gap: 0.5rem;
		font-size: 0.86rem;
	}
	.head {
		margin: 0;
		color: var(--ink-dim);
	}
	.rows {
		direction: ltr;
		display: grid;
		gap: 0.2rem;
	}
	.row {
		display: grid;
		grid-template-columns: 6.2rem minmax(6rem, 1fr) 7.5rem;
		align-items: center;
		gap: 0.6rem;
	}
	.lbl {
		color: var(--gold-bright);
	}
	.line svg {
		display: block;
		width: 100%;
		height: 26px;
	}
	.dv {
		text-align: end;
	}
	.product {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.3rem 0.7rem;
		color: var(--rose);
		border-top: 1px solid var(--line-faint);
		padding-top: 0.45rem;
	}
	.note {
		color: var(--ink-dim);
	}
	/* phones: the same three columns, tighter, so each value stays on its row */
	@media (max-width: 520px) {
		.row {
			grid-template-columns: 4.4rem minmax(4rem, 1fr) 5.6rem;
			gap: 0.4rem;
		}
	}
</style>
