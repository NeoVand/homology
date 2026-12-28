<script lang="ts">
	// The square of a game, stirred by Nash's map (from the first film, scene "nash"). Every point is a pair of
	// mixtures. The coloured points are stirred again and again; the reader's own point shows one stir, with its sums.
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { prepare } from '$lib/figures/homology/persistence/draw';
	import { isFa, num, t } from '$lib/i18n';
	import { clamp, ease, lerp, TAU } from '$lib/three/motion';
	import { now, theme } from '$lib/theme';
	import { equilibria, gains, GAMES, ink, nash, seeds, type GameName, type Mix } from './games';

	const STIRS = 6;
	let name = $state<GameName>('pennies');
	let stirred = $state(0);
	let playing = $state(false);
	let z = $state<Mix>([0.8, 0.3]);
	let W = $state(0);
	let canvas: HTMLCanvasElement | undefined = $state();
	let box: HTMLElement | undefined = $state();

	const game = $derived(GAMES[name]);
	const rest = $derived(equilibria(game));
	const f = $derived(nash(game, z));
	const add = $derived(gains(game, z));
	const still = $derived(Math.hypot(f[0] - z[0], f[1] - z[1]) < 1e-9);

	const TELL = $derived(
		{
			pennies: {
				moves: [t('heads', 'شیر'), t('tails', 'خط')],
				story: t(
					'Each player puts down a coin. If the two sides match, the first player wins one point from the second. If not, the second wins it from the first.',
					'هر بازیکن سکه‌ای روی میز می‌گذارد. اگر دو سکه یک‌جور باشند، نفرِ اول یک امتیاز از دومی می‌برد. اگر نباشند، دومی یک امتیاز از اولی می‌برد.'
				)
			},
			double: {
				moves: [t('heads', 'شیر'), t('tails', 'خط')],
				story: t(
					'The same game, but two heads are worth two points. Now both should show heads a little less often.',
					'همان بازی است، ولی دو تا شیر دو امتیاز دارد. حالا هر دو باید کمی کمتر شیر بگذارند.'
				)
			},
			meeting: {
				moves: [t('café', 'کافه'), t('cinema', 'سینما')],
				story: t(
					'Two friends want to meet but cannot call each other. The first would rather meet at the café, the second at the cinema. If they miss each other, nobody wins anything.',
					'دو دوست می‌خواهند هم را ببینند، ولی نمی‌توانند به هم زنگ بزنند. اولی کافه را بیشتر دوست دارد و دومی سینما را. اگر هم را پیدا نکنند، هیچ‌کدام چیزی نمی‌برد.'
				)
			},
			suspects: {
				moves: [t('silent', 'سکوت'), t('talk', 'حرف')],
				story: t(
					'Two suspects are questioned apart, and each can stay silent or talk about the other. Talking always pays a little more, whatever the other one does.',
					'از دو مظنون جدا از هم بازجویی می‌کنند. هر کدام می‌تواند ساکت بماند یا دیگری را لو بدهد. دیگری هر کاری بکند، حرف زدن کمی بیشتر به نفعِ آدم است.'
				)
			}
		}[name]
	);

	// ── the square ──
	const PAD = $derived(W < 380 ? 34 : 42);
	const S = $derived(Math.max(10, W - 2 * PAD));
	const X = (p: number) => PAD + p * S;
	const Y = (q: number) => PAD + (1 - q) * S;
	const DOTS = seeds();
	const colours = $derived(DOTS.map((d) => ink(d, theme.day)));
	/** where every point is after 0, 1, 2, … stirs */
	const track = $derived.by(() => {
		const out = [DOTS];
		for (let i = 0; i < STIRS; i++) out.push(out[i].map((d) => nash(game, d)));
		return out;
	});
	$effect(() => {
		void theme.day;
		if (!canvas || W < 60) return;
		const c = prepare(canvas, W, W);
		if (!c) return;
		const m = 0.022 * S; // the frame stands a little outside, so that no point is cut
		c.fillStyle = now('rgba(130, 155, 255, 0.06)');
		c.strokeStyle = now('rgba(190, 205, 255, 0.55)');
		c.lineWidth = 1.4;
		c.beginPath();
		c.rect(PAD - m, PAD - m, S + 2 * m, S + 2 * m);
		c.fill();
		c.stroke();
		const n = Math.min(STIRS - 1, Math.floor(stirred));
		const u = stirred - n;
		const go = ease(u);
		const tail = ease(clamp(u * 1.35 - 0.35)); // a short thread behind every point, which it has caught up with at the end
		const r = 0.0082 * S;
		for (let k = 0; k < DOTS.length; k++) {
			const [a, b] = [track[n][k], track[n + 1][k]];
			const [x, y] = [X(lerp(a[0], b[0], go)), Y(lerp(a[1], b[1], go))];
			c.strokeStyle = c.fillStyle = colours[k];
			if (go > 0 && go < 1) {
				c.globalAlpha = 0.3;
				c.lineWidth = r * 0.8;
				c.beginPath();
				c.moveTo(X(lerp(a[0], b[0], tail)), Y(lerp(a[1], b[1], tail)));
				c.lineTo(x, y);
				c.stroke();
			}
			c.globalAlpha = 0.92;
			c.beginPath();
			c.arc(x, y, r, 0, TAU);
			c.fill();
		}
		// the points that stay put
		c.globalAlpha = 1;
		for (const e of rest) {
			const [x, y] = [X(e[0]), Y(e[1])];
			const R = Math.min(0.075 * S, PAD * 0.55);
			const G = c.createRadialGradient(x, y, 0.004 * S, x, y, R);
			G.addColorStop(0, now('rgba(244, 190, 80, 0.85)', 'rgba(240, 176, 40, 0.8)'));
			G.addColorStop(1, now('rgba(244, 190, 80, 0)', 'rgba(240, 176, 40, 0)'));
			c.fillStyle = G;
			c.beginPath();
			c.arc(x, y, R, 0, TAU);
			c.fill();
			c.fillStyle = now('#ffd68a');
			c.beginPath();
			c.arc(x, y, 0.017 * S, 0, TAU);
			c.fill();
		}
	});

	// ── the reader's point ──
	/** An equilibrium is one exact point, so a hand that comes close enough is let in. */
	function put(p: number, q: number, near = 0.022) {
		const to: Mix = [clamp(p), clamp(q)];
		z = rest.find((e) => Math.hypot(e[0] - to[0], e[1] - to[1]) < near) ?? to;
	}
	function move(e: PointerEvent) {
		if (!box) return;
		const r = box.getBoundingClientRect();
		put((e.clientX - r.left - PAD) / S, 1 - (e.clientY - r.top - PAD) / S);
	}
	let held = $state(false);
	function key(e: KeyboardEvent) {
		const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
		if (!d) return;
		e.preventDefault();
		const h = e.shiftKey ? 0.1 : 0.02;
		put(z[0] + h * d[0], z[1] + h * d[1], 0.0101);
	}
	const arrow = $derived.by(() => {
		const [x0, y0, x1, y1] = [X(z[0]), Y(z[1]), X(f[0]), Y(f[1])];
		const d = Math.hypot(x1 - x0, y1 - y0);
		if (d < 12) return null;
		const [ux, uy] = [(x1 - x0) / d, (y1 - y0) / d];
		const h = Math.min(8, d * 0.35);
		return `M${x0 + ux * 8} ${y0 + uy * 8}L${x1} ${y1}M${x1 - h * (ux + 0.55 * uy)} ${y1 - h * (uy - 0.55 * ux)}L${x1} ${y1}L${x1 - h * (ux - 0.55 * uy)} ${y1 - h * (uy + 0.55 * ux)}`;
	});

	const two = (v: number) => (isFa() ? num(v.toFixed(2).replace('.', '٫')) : v.toFixed(2));
	const players = $derived([
		{ who: t('Player 1', 'بازیکنِ ۱'), k: z[0], add: add.one, to: f[0], tex: 'p', cls: 'one' },
		{ who: t('Player 2', 'بازیکنِ ۲'), k: z[1], add: add.two, to: f[1], tex: 'q', cls: 'two' }
	]);
	const said = $derived(
		t(
			`Player 1 plays ${TELL.moves[0]} with probability ${z[0].toFixed(2)}, player 2 with probability ${z[1].toFixed(2)}`,
			`بازیکنِ ۱ با احتمالِ ${two(z[0])} و بازیکنِ ۲ با احتمالِ ${two(z[1])} «${TELL.moves[0]}» را بازی می‌کند`
		)
	);
	function choose(v: GameName) {
		name = v;
		playing = false;
		stirred = 0;
		z = [0.8, 0.3];
	}
</script>

<div class="gs">
	<div class="stage">
		<div class="square" dir="ltr" bind:this={box} bind:clientWidth={W} style:height="{W}px">
			<canvas bind:this={canvas} aria-hidden="true"></canvas>
			{#if W > 60}
				<span class="end one low" style:left="{X(0) + 16}px" style:top="{Y(0) + PAD * 0.62}px">{TELL.moves[1]}</span>
				<span class="end one" style:left="{X(0.5)}px" style:top="{Y(0) + PAD * 0.62}px"><TeX tex="p" /></span>
				<span class="end one high" style:left="{X(1)}px" style:top="{Y(0) + PAD * 0.62}px">{TELL.moves[0]}</span>
				<span class="end two up low" style:left="{X(0) - PAD * 0.62}px" style:top="{Y(0) - 16}px">{TELL.moves[1]}</span>
				<span class="end two" style:left="{X(0) - PAD * 0.62}px" style:top="{Y(0.5)}px"><TeX tex="q" /></span>
				<span class="end two up high" style:left="{X(0) - PAD * 0.62}px" style:top="{Y(1)}px">{TELL.moves[0]}</span>
				<svg width={W} height={W} viewBox="0 0 {W} {W}">
					{#if arrow}
						<path d={arrow} class="under" />
						<path d={arrow} class="arrow" />
					{/if}
					<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
					<g
						role="slider"
						tabindex="0"
						aria-label={t('The two mixtures (drag, or use the arrow keys)', 'ترکیب‌های دو بازیکن (بکشید یا از کلیدهای جهت‌دار استفاده کنید)')}
						aria-valuenow={Math.round(100 * z[0])}
						aria-valuemin="0"
						aria-valuemax="100"
						aria-valuetext={said}
						class:held
						onpointerdown={(e) => {
							held = true;
							(e.currentTarget as Element).setPointerCapture(e.pointerId);
							e.preventDefault();
							(e.currentTarget as SVGElement).focus();
						}}
						onpointermove={(e) => held && move(e)}
						onpointerup={() => (held = false)}
						onpointercancel={() => (held = false)}
						onkeydown={key}
					>
						<circle cx={X(z[0])} cy={Y(z[1])} r="22" fill="transparent" />
						<circle cx={X(z[0])} cy={Y(z[1])} r="7" class="me" />
					</g>
				</svg>
			{/if}
		</div>
		<div class="tell ui">
			<p class="story">{TELL.story}</p>
			<table class="pay" aria-label={t('What each player wins', 'هر بازیکن چقدر می‌برد')}>
				<tbody>
					<tr><td></td>{#each TELL.moves as m (m)}<th class="two" scope="col">{m}</th>{/each}</tr>
					{#each TELL.moves as m, i (m)}
						<tr>
							<th class="one" scope="row">{m}</th>
							{#each [0, 1] as j (j)}
								<td dir="ltr"><span class="one"><TeX tex={String(game.one[i][j])} /></span><span class="two"><TeX tex={String(game.two[i][j])} /></span></td>
							{/each}
						</tr>
					{/each}
				</tbody>
			</table>
			<table class="sum">
				<thead>
					<tr><td></td><td></td><th scope="col">{t('weight', 'وزن')}</th><th scope="col">{t('added', 'اضافه')}</th><th scope="col">{t('shrunk', 'کوچک‌شده')}</th></tr>
				</thead>
				<tbody>
					{#each players as P (P.cls)}
						{#each TELL.moves as m, i (m)}
							<tr class={P.cls} class:first={i === 0}>
								<th scope="row">{i === 0 ? P.who : ''}</th>
								<td>{m}</td>
								<td class="nums">{two(i ? 1 - P.k : P.k)}</td>
								<td class="nums" class:none={P.add[i] < 1e-9}>{P.add[i] < 1e-9 ? num(0) : `\u2066+${two(P.add[i])}\u2069`}</td>
								<td class="nums">{two(i ? 1 - P.to : P.to)}</td>
							</tr>
						{/each}
					{/each}
				</tbody>
			</table>
			<p class="verdict" class:still aria-live="polite">
				{#if still}{t('Nothing is added anywhere, so this point stays put. It is an equilibrium.', 'هیچ‌جا چیزی اضافه نمی‌شود، پس این نقطه سرِ جایش می‌ماند. این یک تعادل است.')}
				{:else}{t('Someone here could win more, so the point moves.', 'اینجا هنوز کسی هست که بتواند بیشتر ببرد، پس نقطه جابه‌جا می‌شود.')}{/if}
			</p>
		</div>
	</div>
	<Controls>
		<Segmented
			bind:value={() => name, choose}
			label={t('Game', 'بازی')}
			options={[
				{ value: 'pennies', label: t('Two coins', 'دو سکه') },
				{ value: 'double', label: t('Heads count double', 'شیر دو برابر') },
				{ value: 'meeting', label: t('A meeting', 'قرار') },
				{ value: 'suspects', label: t('Two suspects', 'دو مظنون') }
			]}
		/>
		<div class="play">
			<Timeline
				bind:value={stirred}
				bind:playing
				max={STIRS}
				duration={9}
				from={t('still', 'هم‌نزده')}
				to={isFa() ? `${num(STIRS)} بار هم‌زده` : `stirred ${STIRS} times`}
				label={t('Stirring the square again and again', 'هم زدنِ چندبارهٔ مربع')}
			/>
		</div>
	</Controls>
</div>

<style>
	.stage {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.4rem 1.8rem;
		padding: 0.6rem 1rem 0.8rem;
	}
	.square {
		position: relative;
		flex: 0 1 430px;
		width: min(100%, 430px);
	}
	canvas,
	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	svg {
		overflow: visible;
	}
	.end {
		position: absolute;
		translate: -50% -50%;
		font-family: var(--font-ui);
		font-size: 0.78rem;
		line-height: 1;
		white-space: nowrap;
	}
	/* the names of the moves stand at the two ends of each side, away from the corners */
	.end.up {
		rotate: -90deg;
	}
	.end.low {
		translate: 0 -50%;
		transform-origin: 0 50%;
	}
	.end.high {
		translate: -100% -50%;
		transform-origin: 100% 50%;
	}
	.one {
		color: var(--gold-bright);
	}
	.two {
		color: var(--teal);
	}
	.under,
	.arrow {
		fill: none;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.under {
		stroke: rgba(6, 9, 20, 0.85);
		stroke-width: 6;
	}
	.arrow {
		stroke: #fff6dc;
		stroke-width: 2.2;
	}
	.me {
		fill: #fff6dc;
		stroke: rgba(6, 9, 20, 0.9);
		stroke-width: 2.5;
	}
	g[role='slider'] {
		cursor: grab;
		outline: none;
		touch-action: none;
	}
	g.held {
		cursor: grabbing;
	}
	g[role='slider']:focus-visible .me {
		stroke: var(--violet);
		stroke-width: 4;
	}
	.tell {
		flex: 0 1 300px;
		font-size: 0.84rem;
		line-height: 1.6;
		color: var(--ink-dim);
	}
	.story,
	.verdict {
		margin: 0.4rem 0;
	}
	.story {
		min-height: 6.4em;
	}
	.verdict {
		min-height: 3.2em;
	}
	.verdict.still {
		color: var(--gold-bright);
	}
	table {
		margin: 0.5rem 0;
		border-collapse: collapse;
		font-size: inherit;
		width: 100%;
	}
	.tell th {
		font-size: inherit;
		font-weight: 500;
		letter-spacing: 0;
		text-transform: none;
		white-space: nowrap;
	}
	.pay td,
	.pay th {
		padding: 0.22rem 0.5rem;
		text-align: center;
		border: 0;
		background: none;
	}
	.pay td[dir] {
		border: 1px solid var(--line);
	}
	.pay td[dir] span + span {
		margin-left: 0.9rem;
	}
	.sum th,
	.sum td {
		padding: 0.1rem 0.35rem;
		text-align: start;
		border: 0;
		background: none;
	}
	.sum .one th {
		color: var(--gold-bright);
	}
	.sum .two th {
		color: var(--teal);
	}
	.sum thead th {
		color: var(--ink-faint);
	}
	.sum .first > * {
		padding-top: 0.4rem;
	}
	.sum tr > :nth-child(n + 2) {
		color: var(--ink);
	}
	.sum thead tr > :nth-child(n) {
		color: var(--ink-faint);
	}
	.sum td.none {
		color: var(--ink-ghost) !important;
	}
	.play {
		display: flex;
		flex: 1 1 300px;
	}
	@media (max-width: 640px) {
		.tell {
			flex-basis: 100%;
		}
		.story {
			min-height: 0;
		}
	}
</style>
