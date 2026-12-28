<script lang="ts">
	// Two moves with a block of glass, one after the other and the other way round (from the second film). The block is
	// made like a closed book, with a gold spine and a title on its cover, so that no two positions of it look alike.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import { Block, V, dart } from '$lib/three/glassware';
	import { disposeTree, type PaletteName } from '$lib/three/materials';
	import { Clock, seg } from '$lib/three/motion';
	import { Tag } from '$lib/three/tags';
	import { Thread, straight } from '$lib/three/thread';
	import { change, frame } from '$lib/three/touch';
	import { t } from '$lib/i18n';
	import { ResetIcon } from '$lib/icons';

	type Move = 'turn' | 'tip' | 'roll';
	/** the axis of each move, the way round it goes, and its colour */
	const MOVES: Record<Move, { axis: [number, number, number]; tone: PaletteName; name: () => string; does: () => string }> = {
		turn: { axis: [0, 1, 0], tone: 'gold', name: () => t('turn', 'به پهلو'), does: () => t('turn it to the right', 'آن را به پهلو بچرخانید') },
		tip: { axis: [1, 0, 0], tone: 'teal', name: () => t('tip', 'به جلو'), does: () => t('tip it towards you', 'آن را به طرفِ خودتان خم کنید') },
		roll: { axis: [0, 0, -1], tone: 'violet', name: () => t('roll', 'یک‌وری'), does: () => t('roll it onto its side', 'آن را یک‌وری کنید') }
	};
	let first = $state<Move>('turn');
	let second = $state<Move>('tip');
	let half = $state(false);
	const same = $derived(half || first === second);

	let api = $state.raw<{ renew(): void } | null>(null);
	const pick = (i: 0 | 1) => (m: Move) => {
		if (i) second = m;
		else first = m;
		api?.renew();
	};
	let W = $state(800);
	const narrow = $derived(W < 560);

	/** when each of the two moves is made, above and below, and when the two ends are compared */
	const AT = [
		[0.5, 1.9],
		[3.5, 4.9]
	];
	const END = 7.3;
	let t0 = $state(0);
	const over = $derived(t0 >= 6.2);

	function setup(ctx: SceneContext) {
		const { scene, THREE, reducedMotion, onFrame } = ctx;
		const X = [-3.4, 0, 3.4];
		const Y = narrow ? [1.46, -1.46] : [1.36, -1.36];
		const tilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.36, -0.42, 0));
		let time = 0;

		function build() {
			const G = new THREE.Group();
			scene.add(G);
			const rows = [
				[first, second],
				[second, first]
			];
			const by = (m: Move, k: number) => new THREE.Quaternion().setFromAxisAngle(V(...MOVES[m].axis), k * (half ? Math.PI : Math.PI / 2));
			const book = () => {
				const g = new THREE.Group();
				const parts = [new Block(1.12, 1.65, 0.5, { r: 0.05 }), new Block(0.15, 1.7, 0.55, { tint: 'gold', r: 0.045, mix: 0.85 }), new Block(0.56, 0.2, 0.08, { tint: 'gold', r: 0.02, mix: 0.85 })];
				parts[1].position.x = -0.56;
				parts[2].position.set(0.08, 0.42, 0.25);
				g.add(...parts);
				G.add(g);
				return { g, parts };
			};
			const books = rows.flatMap((row, j) => X.map((x, i) => {
				const b = book();
				b.g.position.set(x, Y[j], 0);
				return { ...b, i, j, row, from: i ? AT[j][i - 1] : j ? AT[1][0] - 0.8 : -1 };
			}));
			const arrows = rows.flatMap((row, j) => row.map((m, i) => {
				const x = (X[i] + X[i + 1]) / 2;
				const th = new Thread(50, { width: 1.6, halo: 10, waves: 0.6, tone: MOVES[m].tone });
				th.lay(straight(V(x - 0.42, Y[j], 0), V(x + 0.36, Y[j], 0)));
				const d = dart(V(x + 0.42, Y[j], 0), V(1), V(0, 0, 1), MOVES[m].tone, 0.2);
				G.add(th.mesh, d);
				const name = new Tag(ctx, MOVES[m].name(), { words: true, size: narrow ? 0.78 : 0.95, color: `var(--${MOVES[m].tone === 'gold' ? 'gold-bright' : MOVES[m].tone})` });
				name.pin(V(x, Y[j], 0));
				return { th, d, name, at: AT[j][i] };
			}));
			const sign = new Tag(ctx, same ? '=' : '\\neq', { size: narrow ? 1.7 : 2.2, color: same ? 'var(--teal)' : 'var(--rose)' });
			sign.pin(V(X[2], 0, 0));
			const clock = new Clock(reducedMotion ? END : 0);
			return {
				step(dt: number) {
					const go = clock.step(END, dt, reducedMotion);
					if (t0 !== clock.t && (clock.t === END || clock.t === 0 || clock.t >= 6.2 !== t0 >= 6.2)) t0 = clock.t;
					return go;
				},
				pose() {
					frame(ctx, { x: 0, y: 0, w: 9.4, h: 5.1 });
					const now = clock.t;
					const sway = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, reducedMotion ? 0 : 0.07 * Math.sin(0.5 * time), 0));
					for (const { g, parts, i, row, from } of books) {
						const q = new THREE.Quaternion();
						if (i > 0) q.premultiply(by(row[0], i === 1 ? seg(now, from + 0.2, from + 1.2) : 1));
						if (i > 1) q.premultiply(by(row[1], seg(now, from + 0.2, from + 1.2)));
						g.quaternion.copy(sway).multiply(tilt).multiply(q);
						const there = seg(now, from - 0.2, from + 0.6);
						for (const p of parts) p.fade(there, true);
					}
					for (const { th, d, name, at } of arrows) {
						const k = seg(now, at - 0.1, at + 0.7);
						th.at(k, 1.2);
						d.material.opacity = seg(k, 0.6, 1);
						name.show(k, 0, narrow ? -15 : -20);
					}
					sign.show(seg(now, 6.2, 7));
				},
				dispose() {
					for (const { name } of arrows) name.h.remove();
					sign.h.remove();
					disposeTree(G);
					scene.remove(G);
				}
			};
		}
		let now = build();
		now.pose();
		onFrame((_, dt) => {
			dt = Math.min(dt, 0.05);
			const moving = now.step(dt);
			if (!reducedMotion) time += dt;
			now.pose();
			return moving ? true : reducedMotion ? false : undefined;
		});
		api = {
			renew: () => {
				t0 = 0;
				change(ctx, () => {
					now.dispose();
					now = build();
					now.pose();
				});
			}
		};
		return { dispose: () => (api = null) };
	}

	const says = $derived.by(() => {
		if (!over) {
			const [a, b] = [MOVES[first].does(), MOVES[second].does()];
			return first === second ? t(`Twice: ${a}.`, `دو بار: ${a}.`) : t(`Above: ${a}, then ${b}. Below: the other way round.`, `بالا: اول ${a}، بعد ${b}. پایین: برعکس.`);
		}
		if (first === second) return t('The same move twice: there is no other order.', 'دو بار همان حرکت است، ترتیبِ دیگری در کار نیست.');
		if (half) return t('With half turns the two orders end in the same position.', 'با نیم‌دور، هر دو ترتیب به یک حالت می‌رسند.');
		return t('The same two moves, and the book ends up in two different positions.', 'همان دو حرکت است، ولی کتاب به دو حالتِ مختلف می‌رسد.');
	});
	const options = (['turn', 'tip', 'roll'] as Move[]).map((value) => ({ value, label: MOVES[value].name() }));
</script>

<div bind:clientWidth={W}>
	<Scene3D
		{setup}
		height={narrow ? 250 : 390}
		camera={{ position: [0, 0, 16], fov: 24 }}
		controls={false}
		animate
		label={t('A block like a closed book, moved twice; above in one order, below in the other', 'جسمی مثلِ یک کتابِ بسته که دو بار حرکتش می‌دهیم؛ بالا به یک ترتیب و پایین به ترتیبِ برعکس')}
	/>
</div>
<div class="says" aria-live="polite">{says}</div>
<Controls>
	<div class="which">
		<span aria-hidden="true">{t('First', 'اول')}</span>
		<Segmented bind:value={() => first, pick(0)} label={t('First move', 'حرکتِ اول')} {options} />
	</div>
	<div class="which">
		<span aria-hidden="true">{t('then', 'بعد')}</span>
		<Segmented bind:value={() => second, pick(1)} label={t('Second move', 'حرکتِ دوم')} {options} />
	</div>
	<Segmented
		bind:value={() => (half ? 'half' : 'quarter'), (v) => ((half = v === 'half'), api?.renew())}
		label={t('How far', 'چقدر')}
		options={[
			{ value: 'quarter', label: t('Quarter turns', 'ربع دور') },
			{ value: 'half', label: t('Half turns', 'نیم‌دور') }
		]}
	/>
	<Button icon={ResetIcon} onclick={() => api?.renew()}>{t('Again', 'دوباره')}</Button>
</Controls>

<style>
	.says {
		display: grid;
		place-items: center;
		min-height: 3.2rem;
		padding: 0.2rem 1rem 0.7rem;
		text-align: center;
		text-wrap: balance;
		color: var(--ink);
	}
	.which {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.8rem;
		color: var(--ink-dim);
	}
	.which span {
		min-width: 1.9rem;
	}
	@container figure (max-width: 34rem) {
		.says {
			min-height: 5.1rem;
		}
	}
</style>
