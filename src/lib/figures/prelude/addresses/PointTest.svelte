<script lang="ts">
	// An equation is a question to every point (from the fourth film). Drag a point about, and every place it visits
	// keeps a light in the colour of its answer. Then ask all of them at once: the answers run through the sheet as a
	// field of colour, and those that say yes are the shape.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { Board, address } from '$lib/three/board';
	import { Spark, V } from '$lib/three/glassware';
	import { dayDefine, disposeTree, glowBlending, shaderColor } from '$lib/three/materials';
	import { Follow, clamp, lerp, seg } from '$lib/three/motion';
	import { Beads } from '$lib/three/rings';
	import { Tag } from '$lib/three/tags';
	import { Thread, evenly, lightGLSL } from '$lib/three/thread';
	import { Touch, change, fit } from '$lib/three/touch';
	import { t } from '$lib/i18n';
	import { tests, texNum, type TestName } from '$lib/figures/prelude/toolkit/toolkit';

	let W = $state(800);
	const narrow = $derived(W < 560);
	const X = $derived(narrow ? 3 : 5);
	const Y = 3;

	let which = $state<TestName>('circle');
	const T = $derived(tests[which]);
	let x = $state(1);
	let y = $state(1);
	let all = $state(false);
	/** the places tried so far, for the equation in force */
	let seen = $state<Record<string, number>>({});
	const sign = (p: number, q: number) => Math.sign(Math.round((T.left(p, q) - T.right(p, q)) * 1e6));
	const s = $derived(sign(x, y));
	const mark = (p: number, q: number) => (seen[`${p},${q}`] = sign(p, q));
	const passed = $derived(Object.values(seen).filter((v) => v === 0).length);
	mark(1, 1);

	let api = $state.raw<{ wake(): void; renew(): void } | null>(null);
	function choose(v: TestName) {
		which = v;
		seen = {};
		all = false;
		mark(x, y);
		api?.renew();
	}
	const snap = (v: number, m: number) => clamp(Math.round(v * 2) / 2, -m, m) + 0;
	function to(p: number, q: number) {
		[p, q] = [snap(p, X), snap(q, Y)];
		if (p === x && q === y) return;
		// mark the places in between too, so that a quick stroke leaves no gaps
		const n = Math.max(1, Math.round(Math.max(Math.abs(p - x), Math.abs(q - y)) * 2));
		const [x0, y0] = [x, y];
		for (let i = 1; i <= n; i++) mark(snap(x0 + ((p - x0) * i) / n, X), snap(y0 + ((q - y0) * i) / n, Y));
		[x, y] = [p, q];
		api?.wake();
	}

	function setup(ctx: SceneContext) {
		const { scene, THREE, reducedMotion, onFrame, beforeRender, invalidate, project, container, canvas } = ctx;
		const LESS = 'blue';
		const MORE = 'rose';
		function picture() {
			const test = T;
			const B = new Board(ctx, { X: [-X, X], Y: [-Y, Y], u: 1, size: narrow ? 0.82 : 0.92 });
			scene.add(B.g);
			// the answers of all the points of the sheet at once
			const [w, h] = [2 * X + 1.1, 2 * Y + 1.1];
			const kinds: Record<TestName, string> = {
				circle: 'f = q.x * q.x + q.y * q.y - 4.0; g = 2.0 * q;',
				line: 'f = 2.0 * q.x + q.y - 3.0; g = vec2(2.0, 1.0);',
				bowl: 'f = q.y - q.x * q.x; g = vec2(-2.0 * q.x, 1.0);',
				leaf: 'f = q.x * q.x * q.x + q.y * q.y * q.y - 3.0 * q.x * q.y; g = 3.0 * (q * q - q.yx);'
			};
			const U = { uTime: { value: 0 }, uFade: { value: 0 }, uFront: { value: 0 }, uSharp: { value: 1 }, uLess: { value: shaderColor(LESS) }, uMore: { value: shaderColor(MORE) }, uOn: { value: shaderColor('gold') } };
			const field = new THREE.Mesh(
				new THREE.PlaneGeometry(w, h),
				new THREE.ShaderMaterial({
					transparent: true,
					depthWrite: false,
					blending: glowBlending(),
					uniforms: U,
					defines: dayDefine(),
					vertexShader: `varying vec2 q; void main() { q = (uv - 0.5) * vec2(${w.toFixed(3)}, ${h.toFixed(3)}); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
					fragmentShader: /* glsl */ `
						uniform float uTime, uFade, uFront, uSharp;
						uniform vec3 uLess, uMore, uOn;
						varying vec2 q;
						${lightGLSL}
						void main() {
							float f; vec2 g;
							${kinds[which]}
							// how far it is to the shape, roughly, and on which side of it
							float d = f / (length(g) + 0.25), r = length(q);
							float there = smoothstep(uFront, uFront - 0.7, r), front = exp(-pow(max(uFront - r, 0.0) / 0.45, 2.0)) * step(r, uFront + 0.2);
							vec2 e = smoothstep(vec2(${(w / 2).toFixed(2)}, ${(h / 2).toFixed(2)}), vec2(${(w / 2 - 0.7).toFixed(2)}, ${(h / 2 - 0.7).toFixed(2)}), abs(q));
							float edge = e.x * e.y, s = 0.5 + 0.5 * sin(uTime * 0.8 + q.x * 1.7 + q.y * 1.3), near = exp(-abs(d) / 0.45), on = exp(-pow(d / uSharp, 2.0));
							vec3 side = mix(uLess, uMore, smoothstep(-0.02, 0.02, d));
							#ifdef DAY
							float a = (0.15 + 0.04 * s + 0.16 * near) * uFade;
							gl_FragColor = vec4(mix(side, uOn, on * 0.9), (a + on * 0.3 * uFade + 0.16 * front * uFade) * there * edge);
							#else
							vec3 c = side * side * (0.13 + 0.06 * s + 0.2 * near) * uFade * (1.0 - 0.8 * on) + uOn * uOn * on * (0.30 + 0.35 * (1.0 - uSharp)) * min(1.0, 2.0 * uFade) + vec3(0.5, 0.6, 1.0) * front * 0.16 * uFade;
							gl_FragColor = light(c * there * edge);
							#endif
						}`
				})
			);
			field.rotation.x = -Math.PI / 2;
			field.position.y = 0.012;
			field.renderOrder = 1.2;
			B.g.add(field);
			const FR = B.front();
			const shape = new Thread(400, { width: 2.7, halo: 17, waves: 1, soft: test.closed ? 0 : 0.04, tone: 'gold', order: 3.5 }).lay(
				evenly((s, o) => {
					const [p, q] = test.curve(s, X + 0.55, Y + 0.55);
					return B.P(p, q, 0, o);
				})
			);
			FR.add(shape.mesh);
			const places = Array.from({ length: (4 * X + 1) * (4 * Y + 1) }, (_, i) => [((i % (4 * X + 1)) - 2 * X) / 2 + 0, (Math.floor(i / (4 * X + 1)) - 2 * Y) / 2 + 0]);
			const [off, on] = [new Beads(places.length, 0.055, MORE, LESS, 4), new Beads(places.length, 0.085, 'gold', 'gold', 4.1)];
			FR.add(off.g, on.g);
			const kept = places.map(() => new Follow(0, 10));
			const lights = (['gold', LESS, MORE] as const).map((c) => new Spark(c, 0.125, 8));
			lights.forEach((l) => FR.add(l));
			const [fp, fq] = [new Follow(x, 16), new Follow(y, 16)];
			const say = [0, -1, 1].map((v) => new Follow(s === v ? 1 : 0, 12));
			const tag = new Tag(ctx, '', { size: narrow ? 1.05 : 1.2, plate: true });
			const warm = new Follow(0, 14);
			let [time, gone] = [all ? 9 : 0, new Follow(all ? 1 : 0, 5)];
			const touch = new Touch(ctx, {
				label: t('the point that is asked; drag it, or use the arrow keys', 'نقطه‌ای که از آن می‌پرسیم؛ آن را بکشید یا از کلیدهای جهت‌نما استفاده کنید'),
				round: true,
				drag: (px, py, begin) => {
					const q = B.under(px, py);
					if (!begin && q) to(q[0], q[1]);
				},
				key: (dx, dy) => to(x + dx / 2, y + dy / 2),
				value: () => ({ now: x, min: -X, max: X, text: `(${x}, ${y})` })
			});
			return {
				step(dt: number) {
					const run = all && time < 6;
					if (all) time = reducedMotion ? 9 : Math.min(9, time + dt);
					const more = [gone.step(all ? 1 : 0, dt, reducedMotion), fp.step(x, dt, reducedMotion), fq.step(y, dt, reducedMotion), warm.step(touch.hot || touch.held ? 1 : 0, dt, reducedMotion), ...[0, -1, 1].map((v, i) => say[i].step(s === v ? 1 : 0, dt, reducedMotion)), ...places.map(([p, q], i) => kept[i].step(`${p},${q}` in seen ? 1 : 0, dt, reducedMotion))].some(Boolean);
					if (!all && gone.x === 0) time = 0;
					return run || more;
				},
				pose() {
					fit(ctx, [-1, 1].flatMap((a) => [-1, 1].map((b) => B.P(a * (X + 0.5), b * (Y + 0.5)))), { up: 63, side: -2, left: 6, right: 6, top: 10, bottom: 2 });
					// (the number of a crossing makes room while the light stands on it)
					const here = (n: number, i: number) => Math.hypot(n - (i ? fq.x : fp.x), i ? fp.x : fq.x);
					B.place({ lit: (n, i) => clamp(1 - 2 * Math.abs(n - (i ? fq.x : fp.x))) * 0.8, named: (n, i) => seg(here(n, i), 0.15, 0.55) });
					U.uFront.value = (Math.hypot(X, Y) + 1.4) * seg(time, 0, 2.6);
					U.uSharp.value = lerp(1.0, 0.12, seg(time, 1.7, 3.2));
					U.uFade.value = gone.x * lerp(1, 0.5, seg(time, 1.7, 3.4));
					field.visible = gone.x > 0.003 && time > 0;
					shape.at(seg(time, 2.3, 4.4), 1.25 * gone.x);
					places.forEach(([p, q], i) => {
						const v = sign(p, q);
						const k = kept[i].x;
						off.set(i, B.P(p, q), v ? k * (1 - 0.6 * gone.x) : 0, v > 0 ? 1 : 0);
						on.set(i, B.P(p, q), v ? 0 : k);
					});
					lights.forEach((l, i) => {
						l.position.copy(B.P(fp.x, fq.x));
						l.fade(say[i].x);
						l.scale.setScalar(1 + 0.2 * warm.x);
					});
					const at = B.g.localToWorld(B.P(fp.x, fq.x));
					const c = project(at);
					tag.write(address(texNum(x), texNum(y)));
					const half = tag.h.el.offsetWidth / 2;
					tag.h.position.copy(at);
					tag.show(1, clamp(c.x + (c.x > container.clientWidth - 2 * half - 24 ? -1 : 1) * (half + 12), half + 4, container.clientWidth - half - 4) - c.x, c.y < 34 ? 19 : -19);
				},
				touch() {
					touch.over(lights[0], 0, 0, true, 46);
				},
				tap(px: number, py: number) {
					const q = B.under(px, py);
					if (q && Math.abs(q[0]) < X + 0.5 && Math.abs(q[1]) < Y + 0.5) to(q[0], q[1]);
				},
				dispose() {
					B.dispose();
					tag.h.remove();
					touch.remove();
					disposeTree(B.g);
					scene.remove(B.g);
				}
			};
		}
		let now = picture();
		now.pose();
		onFrame((_, dt) => {
			const moving = now.step(Math.min(dt, 0.05));
			now.pose();
			return moving ? true : reducedMotion ? false : undefined;
		});
		beforeRender(() => now.touch());
		canvas.addEventListener('click', (e) => {
			const r = canvas.getBoundingClientRect();
			now.tap(e.clientX - r.left, e.clientY - r.top);
		});
		api = {
			wake: invalidate,
			renew: () =>
				change(ctx, () => {
					now.dispose();
					now = picture();
					now.pose();
				})
		};
		return { dispose: () => (api = null) };
	}

	const eq = $derived.by(() => {
		const [left, right] = [T.sum(x, y), T.other(x, y)];
		// (where the two sides agree, their value is written only once)
		return s === 0 ? left + right.replace(/^[-\d.]+/, '') : `${left} ${s < 0 ? '<' : '>'} ${right}`;
	});
	const verdict = $derived(
		s === 0
			? t('The two sides agree: this point is on the shape.', 'دو طرف با هم برابرند: این نقطه عضوِ شکل است.')
			: s < 0
				? t('The left side is smaller: not on the shape.', 'طرفِ چپ کمتر است: این نقطه عضوِ شکل نیست.')
				: t('The left side is larger: not on the shape.', 'طرفِ چپ بیشتر است: این نقطه عضوِ شکل نیست.')
	);
</script>

<div bind:clientWidth={W}>
	{#key narrow}
		<Scene3D {setup} height={narrow ? 330 : 400} camera={{ position: [0, 8, 9], fov: 24 }} controls={false} label={t('The plane; every point asked so far has a light in the colour of its answer', 'صفحه؛ هر نقطه‌ای که از آن پرسیده‌ایم به رنگِ جوابش روشن است')} />
	{/key}
</div>
<div class="readout" aria-live="polite">
	<div class="eq" class:on={s === 0} class:less={s < 0} class:more={s > 0}>{@html renderMathInText(`\\(${eq}\\)`)}</div>
	<div class="sub">{@html renderMathInText(`${t('The question is', 'سؤال این است:')} \\(${T.tex}\\). ${verdict}`)}</div>
</div>
<Controls>
	<Segmented
		bind:value={() => which, choose}
		label={t('Equation', 'معادله')}
		options={[
			{ value: 'circle', label: '\u2066x² + y² = 4\u2069' },
			{ value: 'line', label: '\u20662x + y = 3\u2069' },
			{ value: 'bowl', label: '\u2066y = x²\u2069' },
			{ value: 'leaf', label: '\u2066x³ + y³ = 3xy\u2069' }
		]}
	/>
	<Button
		variant={passed > 2 && !all ? 'gold' : 'ghost'}
		active={all}
		onclick={() => {
			all = !all;
			api?.wake();
		}}>{t('Ask every point', 'از همهٔ نقطه‌ها بپرسید')}</Button
	>
</Controls>

<style>
	.readout {
		text-align: center;
		padding: 0.4rem 1rem 0.8rem;
	}
	.eq {
		font-size: 1.15rem;
	}
	.eq.on {
		color: var(--gold-bright);
	}
	.eq.less {
		color: var(--blue);
	}
	.eq.more {
		color: var(--rose);
	}
	.sub {
		margin-top: 0.3rem;
		font-size: 0.95rem;
		color: var(--ink-dim);
		text-wrap: balance;
	}
	@container (max-width: 480px) {
		.sub {
			min-height: 3.2em;
		}
	}
</style>
