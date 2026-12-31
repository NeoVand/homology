<script lang="ts">
	// The portraits of this book as one cloud of points: how far apart two of them are, the cloud's widest shadow, and what
	// comes when close ones are joined (from the fourth film).
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { people } from '$lib/content/people';
	import { num, t } from '$lib/i18n';
	import { renderMathInText } from '$lib/katex/render';
	import { V } from '$lib/three/glassware';
	import { Heads } from '$lib/three/heads';
	import { Lines, pixelsPerUnit } from '$lib/three/lines';
	import { disposeTree, glowBlending, shaderColor } from '$lib/three/materials';
	import { Mosaic, shine } from '$lib/three/mosaic';
	import { Follow, clamp, lerp, seg } from '$lib/three/motion';
	import { Beads } from '$lib/three/rings';
	import { Tag } from '$lib/three/tags';
	import { lightGLSL } from '$lib/three/thread';
	import { Touch, change, frame, onPlane, turnable } from '$lib/three/touch';
	import { theme } from '$lib/theme';
	import { closest, distance, edges, grays, keys, map, n, poor, shadow, tall, triangles } from './faces';

	type View = 'two' | 'map' | 'shape';
	let view = $state<View>('two');
	let W = $state(800);
	const narrow = $derived(W < 560);

	// two of them, tile by tile
	type Face = keyof typeof grays;
	const FIRST: Face = 'descartes';
	let other = $state<Face>('leibniz');
	let scan = $state(1);
	// the map
	let turned = $state(1);
	let picked = $state(-1);
	// the shape
	let grown = $state(1);
	/** the first fifth of the slider turns people into points; then one pair after the other is joined, the closest first */
	const FIRST_PART = 0.2;
	const E = edges(5.92);
	const T = triangles(E);
	/** how many pairs are joined */
	const joins = (k: number) => clamp((k - FIRST_PART) / (1 - FIRST_PART)) * E.length;

	let api = $state.raw<{ wake(): void; renew(): void } | null>(null);
	$effect(() => {
		void [other, scan, turned, picked, grown];
		api?.wake();
	});
	function look(v: View) {
		view = v;
		api?.renew();
	}

	/** how far apart the first so many columns of the two pictures are */
	const apart = (columns: number) => {
		let s = 0;
		for (let i = 0; i < 784; i++) s += ((grays[FIRST][i] - grays[other][i]) * clamp(columns - (i % 28))) ** 2;
		return Math.sqrt(s);
	};

	const rnd = (i: number, k = 0) => {
		const x = Math.sin(i * 127.1 + k * 311.7 + 17.3) * 43758.5453;
		return x - Math.floor(x);
	};

	function setup(ctx: SceneContext) {
		const { scene, THREE, canvas, camera, container, reducedMotion, onFrame, beforeRender, invalidate } = ctx;
		interface Picture {
			step(dt: number): boolean;
			pose(): void;
			touch?(): void;
			dispose(): void;
		}

		// two portraits, and how much they differ
		function two(): Picture {
			const root = new THREE.Group();
			scene.add(root);
			const N = 28;
			const S = 0.108;
			const at = narrow ? [V(-1.68, 2.2), V(1.68, 2.2), V(0, -1.98)] : [V(-3.45, 0.28), V(0, 0.28), V(3.45, 0.28)];
			const M = at.map((p, i) => {
				const m = new Mosaic(S, N * N, i === 2 ? 'rose' : 'gold', 2, i === 2 ? 'amount' : 'photo');
				if (i < 2) m.back(N, N);
				m.mesh.position.copy(p);
				root.add(m.mesh);
				return m;
			});
			const size = narrow ? 0.8 : 0.95;
			const names = [0, 1].map(() => new Tag(ctx, '', { words: true, size }));
			const years = [0, 1].map(() => new Tag(ctx, '', { words: true, size: size * 0.82, color: 'var(--gold)' }));
			const far = new Tag(ctx, '', { size: narrow ? 1.4 : 1.6, color: 'var(--rose)' });
			// from the picture that was there to the one that is asked for, row by row
			let [from, to] = [grays[other], grays[other]];
			let shown = other;
			const swap = new Follow(1, 3.2);
			const x = new Follow(scan, 16);
			const v = V();
			const write = (i: number, k: Face) => {
				names[i].write(people[k].name);
				years[i].write(people[k].dates);
			};
			write(0, FIRST);
			write(1, other);
			const now = new Float32Array(N * N);
			let told = -1;
			return {
				step(dt) {
					if (other !== shown) {
						from = Array.from(now);
						to = grays[other];
						shown = other;
						swap.put(0);
					}
					return [swap.step(1, dt, reducedMotion), x.step(scan, dt, reducedMotion)].some(Boolean);
				},
				pose() {
					frame(ctx, narrow ? { w: 6.75, h: 8.9, y: -0.1 } : { w: 10.5, h: 4.5 });
					const c = x.x * (N + 1.2);
					const A = grays[FIRST];
					let sum = 0;
					for (let i = 0; i < N * N; i++) {
						const [q, r] = [i % N, Math.floor(i / N)];
						now[i] = lerp(from[i], to[i], seg(swap.x, 0.018 * r, 0.018 * r + 0.5));
						// (the same column in all three)
						const hot = 0.5 * Math.max(0, 1 - Math.abs(c - 0.5 - q)) * seg(x.x, 0, 0.02) * (1 - seg(x.x, 0.97, 1));
						const z = 0.04 + 0.05 * hot;
						v.set((q - 13.5) * S, (13.5 - r) * S, z / 2);
						M[0].set(i, v, 1, z, clamp(shine(A[i]) + 0.6 * hot));
						M[1].set(i, v, 1, z, clamp(shine(now[i]) + 0.6 * hot));
						const on = clamp(c - q);
						const d = Math.abs(A[i] - now[i]) * on;
						sum += d * d;
						const h = 0.04 + 0.5 * d;
						v.z = h / 2;
						M[2].set(i, v, 1, h, clamp(1.25 * d + 0.25 * hot));
					}
					for (const m of M) m.done().under(1);
					const gone = seg(swap.x, 0, 0.3) * (1 - seg(swap.x, 0.3, 0.32));
					if (swap.x > 0.3 || swap.x === 0) write(1, shown);
					const under = -1.5;
					[0, 1].forEach((i) => {
						const k = i && swap.x < 1 ? Math.max(1 - gone * 3.3, seg(swap.x, 0.32, 0.8)) : 1;
						names[i].pin(v.set(0, under, 0), M[i].mesh).show(k, 0, narrow ? 15 : 20);
						years[i].pin(v, M[i].mesh).show(k, 0, narrow ? 33 : 42);
					});
					const s = Math.round(Math.sqrt(sum) * 10) / 10;
					if (s !== told) far.write((told = s).toFixed(1));
					far.pin(v, M[2].mesh).show(seg(x.x, 0, 0.06), 0, narrow ? 25 : 30);
				},
				dispose() {
					for (const o of [...names, ...years, far]) o.h.remove();
					disposeTree(root);
					scene.remove(root);
				}
			};
		}

		// everybody: from a narrow shadow of the cloud to the widest one
		function crowd(): Picture {
			const root = new THREE.Group();
			scene.add(root);
			const place = narrow ? tall : map;
			const [sx, sy] = narrow ? [0.88, 1.45] : [1.47, 0.86];
			const cards = new Heads(n, invalidate);
			root.add(cards.mesh);
			const come = new Follow(0, 2.2);
			const x = new Follow(turned, 12);
			/** how bright each of them is, and how large */
			const lit = keys.map(() => new Follow(1, 7));
			const big = keys.map(() => new Follow(0, 7));
			const at = keys.map(() => V());
			const plane = new THREE.Plane(V(0, 0, 1), 0);
			let clock = 0;
			let near = new Set<number>();
			let last = -2;
			// tap somebody; a tap beside everybody lets go
			const choose = (e: MouseEvent) => {
				if (turned < 0.97) return;
				const box = container.getBoundingClientRect();
				const p = onPlane(ctx, e.clientX - box.left, e.clientY - box.top, plane);
				if (!p) return;
				let [best, d] = [-1, 0.55];
				at.forEach((q, i) => {
					const e = Math.hypot(q.x - p.x, q.y - p.y);
					if (e < d) [best, d] = [i, e];
				});
				picked = best === picked ? -1 : best;
			};
			canvas.addEventListener('click', choose);
			const touch = new Touch(ctx, {
				label: t('a portrait; the arrow keys go to the next one', 'یک چهره؛ با کلیدهای جهت‌نما به چهرهٔ بعدی بروید'),
				key: (dx, dy) => {
					// (the nearest one in that direction)
					const from = picked < 0 ? keys.indexOf(FIRST) : picked;
					if (picked < 0) return void (picked = from);
					let [best, d] = [-1, Infinity];
					place.forEach((q, i) => {
						const [a, b] = [q[0] - place[from][0], q[1] - place[from][1]];
						const [ahead, beside] = dx ? [a * Math.sign(dx), b] : [b * Math.sign(dy), a];
						const cost = Math.hypot(ahead, 2.2 * beside);
						if (i !== from && ahead > 0.1 && cost < d) [best, d] = [i, cost];
					});
					if (best >= 0) picked = best;
				},
				value: () => ({ now: Math.max(0, picked), min: 0, max: n - 1, text: picked < 0 ? t('nobody', 'هیچ‌کس') : people[keys[picked]].name })
			});
			const v = V();
			return {
				step(dt) {
					clock += reducedMotion ? 0 : dt;
					if (picked !== last) {
						last = picked;
						near = new Set(picked < 0 ? [] : closest(picked).slice(0, 5));
					}
					const moving = [x.step(turned, dt, reducedMotion), come.step(cards.ready ? 1 : 0, dt, reducedMotion)];
					const on = picked >= 0 && turned > 0.97;
					for (let i = 0; i < n; i++) {
						moving.push(lit[i].step(!on || i === picked || near.has(i) ? 1 : 0.22, dt, reducedMotion));
						moving.push(big[i].step(on && i === picked ? 1 : 0, dt, reducedMotion));
					}
					return moving.some(Boolean);
				},
				pose() {
					frame(ctx, narrow ? { w: 8.2, h: 11 } : { w: 13.4, h: 7.1 });
					const a = seg(x.x, 0.04, 0.72) * (Math.PI / 2);
					const out = seg(x.x, 0.55, 1);
					const edge = Math.tan((camera.fov * Math.PI) / 360) * camera.aspect * (camera.position.z - 0.8) - 0.7;
					for (let i = 0; i < n; i++) {
						const [N, X, P] = [poor[i], shadow[i], place[i]];
						v.set(sx * (N[0] * Math.cos(a) + X[0] * Math.sin(a)), sy * (N[1] * Math.cos(a) + X[1] * Math.sin(a)), 0);
						v.lerp(at[i].set(P[0], P[1], 0), out);
						v.y += 0.02 * Math.sin(0.8 * clock + 2 * i);
						v.z = 0.05 * X[2] + 0.8 * big[i].x;
						// (the large one stays whole, also at the edge of the picture)
						v.x = lerp(v.x, clamp(v.x, -edge, edge), big[i].x);
						at[i].copy(v);
						const k = seg(come.x, 0.5 * rnd(i), 0.5 * rnd(i) + 0.5);
						cards.set(i, v, lerp(0.8, 0.86, out) * (1 + 0.55 * big[i].x), k * lit[i].x, 0.25 * big[i].x);
					}
					cards.done(camera);
				},
				touch() {
					const i = picked < 0 ? keys.indexOf(FIRST) : picked;
					touch.over(root, 0.9, 0.95, turned > 0.97, 30, at[i]);
				},
				dispose() {
					canvas.removeEventListener('click', choose);
					touch.remove();
					cards.dispose();
					disposeTree(root);
					scene.remove(root);
				}
			};
		}

		// people turn into points, and points that are close are joined
		function shape(): Picture {
			const root = new THREE.Group();
			scene.add(root);
			const [sx, sy] = narrow ? [0.68, 1.04] : [0.98, 0.78];
			const P = shadow.map(([a, b, c]) => V(sx * a, sy * b, 0.84 * sx * c));
			const cards = new Heads(n, invalidate);
			const beads = new Beads(n, 0.062, 'gold', 'gold', 4);
			const lines = new Lines(E.length, { color: 'teal', width: 0.022, order: 3, fading: true });
			E.forEach((e, i) => lines.set(i, P[e.i], P[e.j]));
			// the triangles, each with the number of the pair that closes it
			const pos: number[] = [];
			const birth: number[] = [];
			for (const { corners, d } of T) {
				const last = E.filter((e) => e.d <= d).length;
				for (const c of corners) {
					pos.push(P[c].x, P[c].y, P[c].z);
					birth.push(last);
				}
			}
			const g = new THREE.BufferGeometry();
			g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
			g.setAttribute('aBirth', new THREE.Float32BufferAttribute(birth, 1));
			const sheets = new THREE.Mesh(
				g,
				new THREE.ShaderMaterial({
					transparent: true,
					depthWrite: false,
					side: THREE.DoubleSide,
					blending: glowBlending(),
					uniforms: { uReach: { value: 0 }, uTone: { value: shaderColor('violet') }, uPart: { value: theme.day ? 0.045 : 0.05 } },
					vertexShader: 'attribute float aBirth; varying float K; void main() { K = aBirth; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
					fragmentShader: `uniform float uReach, uPart; uniform vec3 uTone; varying float K; ${lightGLSL}
						void main() {
							float k = uPart * smoothstep(K - 0.6, K, uReach);
							if (k < 0.002) discard;
							gl_FragColor = ${theme.day ? 'vec4(uTone, k)' : 'light(uTone * k)'};
						}`
				})
			);
			sheets.frustumCulled = false;
			sheets.renderOrder = 2;
			root.add(sheets, lines.obj, beads.g, cards.mesh);
			const come = new Follow(0, 2.2);
			const x = new Follow(grown, 12);
			const hand = turnable(ctx, { side: -0.35, up: 0.1, low: -0.5, high: 0.8 });
			let clock = 0;
			const v = V();
			return {
				step(dt) {
					clock += reducedMotion ? 0 : dt;
					return [x.step(grown, dt, reducedMotion), come.step(cards.ready ? 1 : 0, dt, reducedMotion), hand.held].some(Boolean);
				},
				pose() {
					frame(ctx, narrow ? { w: 6.6, h: 8.6 } : { w: 9.4, h: 6.5 });
					root.rotation.set(hand.up, hand.side + 0.22 * Math.sin(0.16 * clock), 0);
					const m = clamp(x.x / FIRST_PART);
					for (let i = 0; i < n; i++) {
						const k = seg(m, 0.35 * rnd(i), 0.35 * rnd(i) + 0.6);
						const here = seg(come.x, 0.5 * rnd(i, 2), 0.5 * rnd(i, 2) + 0.5);
						cards.set(i, v.copy(P[i]), lerp(narrow ? 0.8 : 0.9, 0.06, k), here * (1 - seg(k, 0.62, 1)));
						beads.set(i, P[i], seg(k, 0.5, 1), 1);
					}
					cards.done(camera);
					cards.mesh.visible = m < 1;
					const j = joins(x.x);
					E.forEach((_, i) => {
						const k = 0.8 * seg(j, i, i + 1);
						lines.strength(i, k, k);
					});
					lines.fit(pixelsPerUnit(camera, container.clientHeight, camera.position.length()), 1);
					sheets.material.uniforms.uReach.value = j;
				},
				touch: () => hand.cursor(),
				dispose() {
					canvas.style.cursor = '';
					cards.dispose();
					disposeTree(root);
					scene.remove(root);
				}
			};
		}

		const make = { two, map: crowd, shape };
		let now: Picture = make[view]();
		now.pose();
		onFrame((_, dt) => {
			const moving = now.step(Math.min(dt, 0.05));
			now.pose();
			return moving ? true : reducedMotion || view === 'two' ? false : undefined;
		});
		beforeRender(() => now.touch?.());
		api = {
			wake: invalidate,
			renew: () =>
				change(ctx, () => {
					now.dispose();
					now = make[view]();
					now.pose();
				})
		};
		return { dispose: () => (api = null) };
	}

	const joined = $derived.by(() => {
		const e = E.slice(0, Math.floor(joins(grown) + 1e-6));
		const r = e.length ? e[e.length - 1].d : 0;
		return { r, edges: e.length, triangles: T.filter((x) => x.d <= r).length, pieces: e.length ? e[e.length - 1].pieces : n };
	});
	const eq = $derived.by(() => {
		if (view === 'two') {
			const all = scan > 0.985;
			const sum = !all ? '(x_1-y_1)^2+(x_2-y_2)^2+\\dots' : narrow ? '(x_1-y_1)^2+\\dots+(x_{784}-y_{784})^2' : '(x_1-y_1)^2+(x_2-y_2)^2+\\dots+(x_{784}-y_{784})^2';
			return `\\(\\sqrt{${sum}} \\approx \\hole{${apart(all ? 28 : scan * 29.2).toFixed(1)}}\\)`;
		}
		if (view === 'map') return '';
		return joined.edges ? `\\(r = \\bdy{${joined.r.toFixed(1)}}\\)` : '';
	});
	const sub = $derived.by(() => {
		if (view === 'two') return scan > 0.985 ? t('So far apart are these two points of a space with 784 dimensions.', 'این دو نقطهٔ یک فضای ۷۸۴بُعدی همین‌قدر از هم دورند.') : t('Tile by tile: take the difference, square it, add it on.', 'کاشی به کاشی: اختلاف را حساب کنید، به توان دو برسانید و جمع بزنید.');
		if (view === 'map') {
			if (turned < 0.3) return t('A narrow shadow: everybody stands in front of everybody else.', 'یک سایهٔ باریک: همه جلوی همدیگر ایستاده‌اند.');
			if (turned < 0.97) return t('Turn the cloud, and its shadow changes.', 'ابر را که بچرخانیم، سایه‌اش عوض می‌شود.');
			return picked < 0 ? t('The widest shadow. Tap somebody.', 'پهن‌ترین سایه. روی یکی بزنید.') : '';
		}
		if (grown <= FIRST_PART) return grown < 0.02 ? t('Everybody in this book, at their places in the cloud.', 'همهٔ آدم‌های این کتاب، هر کدام سرِ جای خودش در ابر.') : t('Every portrait is one point.', 'هر چهره یک نقطه است.');
		const { edges: e, triangles: f, pieces: b } = joined;
		return t(`${e} ${e === 1 ? 'edge' : 'edges'}, ${f} ${f === 1 ? 'triangle' : 'triangles'}, and the ${n} points are in ${b} ${b === 1 ? 'piece' : 'pieces'}.`, `${num(e)} یال، ${num(f)} مثلث، و ${num(n)} نقطه در ${num(b)} تکه.`);
	});
	/** who stands closest to the one that is chosen */
	const row = $derived(view === 'map' && picked >= 0 && turned >= 0.97 ? closest(picked).slice(0, 5).map((j) => ({ name: people[keys[j]].name, d: num(distance(picked, j).toFixed(1)) })) : []);
</script>

<div bind:clientWidth={W}>
	{#key narrow}
		<Scene3D
			{setup}
			height={narrow ? 520 : 430}
			camera={{ position: [0, 0, 14], fov: 24 }}
			controls={false}
			label={view === 'two'
				? t('Two portraits made of 28 by 28 tiles, and beside them how much each tile differs', 'دو چهره از ۲۸ در ۲۸ کاشی، و کنارشان اختلافِ هر کاشی')
				: view === 'map'
					? t('The 89 portraits of this book as a cloud, seen as its shadow in the plane', '۸۹ چهرهٔ این کتاب مثل یک ابر، از روی سایه‌اش در صفحه')
					: t('89 points in space, joined by edges and triangles where they are close', '۸۹ نقطه در فضا که نزدیک‌هایشان با یال و مثلث به هم وصل شده‌اند')}
		/>
	{/key}
</div>
<div class="readout">
	{#if view === 'map' && row.length}
		<div class="eq who">{people[keys[picked]].name}</div>
		<div class="sub" aria-live="polite">
			{t('Closest:', 'نزدیک‌ترین‌ها:')}
			{#each row as r, i (r.name)}<span class="one">{r.name} <b>{r.d}</b>{i < row.length - 1 ? t(',', '،') : ''}</span>{' '}{/each}
		</div>
	{:else}
		<div class="eq">{@html renderMathInText(eq)}</div>
		<div class="sub" aria-live="polite">{sub}</div>
	{/if}
</div>
<Controls>
	<Segmented
		bind:value={() => view, look}
		label={t('Picture', 'تصویر')}
		options={[
			{ value: 'two', label: t('Two of them', 'دو نفر') },
			{ value: 'map', label: t('The cloud', 'ابر') },
			{ value: 'shape', label: t('Its shape', 'شکلش') }
		]}
	/>
	{#if view === 'two'}
		<Segmented
			bind:value={other}
			label={t('Compare Descartes with', 'مقایسهٔ دکارت با')}
			options={[
				{ value: 'leibniz', label: t('Leibniz', 'لایبنیتس') },
				{ value: 'gauss', label: t('Gauss', 'گاوس') },
				{ value: 'noether', label: t('Noether', 'نوتر') },
				{ value: 'eilenberg', label: t('Eilenberg', 'آیلنبرگ') }
			]}
		/>
		<Timeline bind:value={scan} duration={6} even from={t('tile by tile', 'کاشی به کاشی')} to={t('all 784', 'هر ۷۸۴ تا')} label={t('How many tiles are compared', 'چند کاشی مقایسه شده')} />
	{:else if view === 'map'}
		<Timeline bind:value={turned} duration={9} from={t('a narrow shadow', 'یک سایهٔ باریک')} to={t('the widest', 'پهن‌ترین')} label={t('Turn the cloud', 'ابر را بچرخانید')} />
	{:else}
		<Timeline bind:value={grown} duration={14} even from={t('people', 'آدم‌ها')} to={t('a shape', 'یک شکل')} label={t('Join what is close', 'نزدیک‌ها را به هم وصل کنید')} />
	{/if}
</Controls>

<style>
	.readout {
		text-align: center;
		padding: 0.4rem 1rem 0.8rem;
		min-height: 5rem;
	}
	.eq {
		min-height: 1.7em;
		font-size: 1.1rem;
		color: var(--ink-bright);
	}
	.sub {
		margin-top: 0.3rem;
		font-size: 0.95rem;
		color: var(--ink-dim);
		text-wrap: balance;
	}
	.one {
		white-space: nowrap;
	}
	.one b {
		font-weight: 400;
		color: var(--rose);
	}
	@container (max-width: 480px) {
		.sub {
			min-height: 4.8em;
		}
		.eq {
			font-size: 1rem;
		}
	}
</style>
