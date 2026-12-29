<script lang="ts">
	// Descartes's theorem as a sum that one can see (from the fourth film). The faces at one corner are laid flat in a dial,
	// and a piece of the full turn is missing. Then every corner gives its missing piece, and whatever the solid, the
	// pieces fill two dials: two full turns.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { Spark, V } from '$lib/three/glassware';
	import { disposeTree } from '$lib/three/materials';
	import { Follow, TAU, lerp, seg } from '$lib/three/motion';
	import { Panels, Wedge, facing, stand } from '$lib/three/panels';
	import { Beads } from '$lib/three/rings';
	import { Tag } from '$lib/three/tags';
	import { Thread } from '$lib/three/thread';
	import { change, frame, turnable } from '$lib/three/touch';
	import { Wire } from '$lib/three/wire';
	import { num, t } from '$lib/i18n';
	import { cornerOf, wholes } from './corner';
	import { rng } from './graph';
	import { solidName } from './names';
	import { angleDefects, crooked, edgesOf, normalized, solids, type Polyhedron } from './polyhedra';

	const KINDS = ['tetrahedron', 'cube', 'octahedron', 'dodecahedron', 'icosahedron'];
	let which = $state('cube');
	let way = $state(0);
	let W = $state(800);
	const narrow = $derived(W < 560);

	// (the same crooked solid for every reader at first)
	let odd = $state.raw<Polyhedron>(crooked(rng(11)));
	const degrees = (x: number) => (x * 360) / TAU;
	const body = $derived.by(() => {
		const P = normalized(which === 'crooked' ? odd : solids[which].make(), 1);
		const missing = angleDefects(P);
		// the corner that is laid flat: one whose gap is easy to see
		const v = which === 'crooked' ? missing.reduce((b, x, i) => (Math.abs(x - 1.75) < Math.abs(missing[b] - 1.75) ? i : b), 0) : 0;
		// (it gives the first piece)
		const order = [v, ...P.verts.map((_, i) => i).filter((i) => i !== v)];
		const whole = wholes(order.map((i) => degrees(missing[i])), 720);
		const c = cornerOf(P, v);
		return { P, v, order, missing: order.map((i) => missing[i]), whole, c, angles: wholes(c.angles.map(degrees), 360 - whole[0]) };
	});

	let api = $state.raw<{ wake(): void; renew(): void } | null>(null);
	let playing = $state(false);
	$effect(() => {
		void way;
		api?.wake();
	});
	function choose(k: string) {
		which = k;
		playing = false;
		way = 0;
		api?.renew();
	}
	function another() {
		odd = crooked(Math.random);
		choose('crooked');
	}

	/** when the faces of the one corner lie flat, and when all the others start to give their pieces */
	const [FLAT, REST] = [0.2, 0.32];

	function setup(ctx: SceneContext) {
		const { scene, THREE, camera, reducedMotion, onFrame, invalidate } = ctx;
		const turn = turnable(ctx, { low: -0.8, high: 0.8 });
		turn.cursor();
		const R = 1.02;
		const home = narrow ? V(0, 1.45, 0) : V(-2.75, 0.2, 0);
		const D = narrow ? [V(-1.18, -1.45, 0), V(1.18, -1.45, 0)] : [V(1.05, 0.2, 0), V(3.62, 0.2, 0)];
		const rims = D.map((d) => {
			const l = new Thread(160, { width: 1.2, halo: 9, waves: 1, closed: true, tone: 'blue' }).lay((x, o) => o.set(d.x + R * Math.cos(x * TAU), d.y + R * Math.sin(x * TAU), 0));
			scene.add(l.mesh);
			return l;
		});
		const sums = D.map((d) => {
			const n = new Tag(ctx, '360^\\circ', { size: narrow ? 1.05 : 1.25, color: 'var(--gold-bright)' });
			n.h.position.copy(d).y -= R;
			return n;
		});
		const x = new Follow(way, 14);
		let time = 0;

		function solid() {
			const { P, v, order, missing, whole, c, angles } = body;
			const g = new THREE.Group();
			g.position.copy(home);
			scene.add(g);
			const at = P.verts.map((p) => V(...p).multiplyScalar(narrow ? 1.35 : 1.5));
			const glass = new Panels(P.faces, { opacity: 0.95, front: true, write: true }).put(at);
			const net = new Wire(at, edgesOf(P), { width: 1.7, halo: 11, tone: 'blue', lift: 0.012, order: 4 });
			const n = at.length;
			const beads = new Beads(n, n > 10 ? 0.07 : 0.085, 'gold', 'rose');
			g.add(glass, net.mesh, beads.g);
			// it shows us the corner
			const dir = at[v].clone().normalize();
			const q0 = new THREE.Quaternion().setFromUnitVectors(dir, V(0.3, 0.42, 1).normalize());
			const own = c.ids.map((id) => {
				const f = P.faces[id];
				const i = f.indexOf(v);
				const [a, b] = [f[(i + 1) % f.length], f[(i + f.length - 1) % f.length]].map((j) => at[j].clone().sub(at[v]));
				const w = new Wedge(0.42, 'gold', 4.5, 40);
				const G = new THREE.Group();
				G.add(w);
				g.add(G);
				stand(G, at[v], a, b, dir);
				return { w, G, by: a.angleTo(b) };
			});
			const flat = c.angles.map((by, i) => {
				const w = new Wedge(R, 'gold', 5, 40);
				scene.add(w);
				const name = new Tag(ctx, `${angles[i]}^\\circ`, { size: narrow ? 0.85 : 0.95, plate: true });
				return { w, by, name, from: TAU / 4 + c.angles.slice(0, i).reduce((s, q) => s + q, 0) };
			});
			// the missing pieces, one after the other, against the clock from the top; one that does not fit any more goes on in the second dial
			const pieces: { w: Wedge; i: number; dial: number; from: number; by: number }[] = [];
			let sum = 0;
			missing.forEach((by, i) => {
				let left = by;
				while (left > 1e-4) {
					const dial = Math.min(1, Math.floor(sum / TAU + 1e-6));
					const part = Math.min(left, (dial + 1) * TAU - sum);
					const w = new Wedge(R, 'rose', 5.1, 40);
					scene.add(w);
					pieces.push({ w, i, dial, from: TAU / 4 - (sum - dial * TAU) - part, by: part });
					sum += part;
					left -= part;
					if (part < 1e-6) break;
				}
			});
			const first = new Tag(ctx, `${whole[0]}^\\circ`, { size: narrow ? 0.95 : 1.1, color: 'var(--rose)', plate: true });
			const roomy = missing[0] > 1.4;
			first.h.position.copy(D[0]).add(V(Math.cos(TAU / 4 - missing[0] / 2), Math.sin(TAU / 4 - missing[0] / 2)).multiplyScalar(R * (roomy ? 0.6 : 1.3)));
			const Y = new THREE.Quaternion();
			const X = new THREE.Quaternion();
			const p = V();
			return {
				pose() {
					const u = x.x;
					Y.setFromAxisAngle(V(0, 1), turn.side + 0.1 + 0.05 * Math.sin(0.8 * time));
					X.setFromAxisAngle(V(1), turn.up);
					g.quaternion.copy(X).multiply(Y).multiply(q0);
					g.updateMatrixWorld(true);
					net.fade(1);
					at.forEach((q, i) => beads.set(i, q, 1, 1));
					const gone = 1 - seg(u, 0.25, REST);
					own.forEach(({ w, G, by }) => w.set(0, by, gone * facing(camera, G)));
					// the faces round the corner come over and are laid flat
					const here = g.localToWorld(at[v].clone());
					const y = seg(u, 0.01, 0.13);
					const h = Math.sin(Math.PI * y);
					flat.forEach(({ w, by, name, from }) => {
						w.set(0, by, seg(u, 0.01, 0.05) * gone);
						w.position.copy(here).lerp(D[0], y).add(V(0, 0.5 * h, 0.9 * h + 0.02));
						w.rotation.z = from;
						w.scale.setScalar(lerp(0.42, 1, y));
						name.h.position.copy(D[0]).add(V(0.64 * R * Math.cos(from + by / 2), 0.64 * R * Math.sin(from + by / 2)));
						name.show(seg(u, 0.12, 0.15) * gone * seg(by, 0.45, 0.6));
					});
					// and every corner gives its piece
					const last = pieces[pieces.length - 1].i;
					const step = (0.98 - REST - 0.16) / last;
					pieces.forEach(({ w, i, dial, from, by }) => {
						if (!i) {
							const o = seg(u, 0.14, FLAT);
							w.position.copy(D[0]).z = 0.02;
							w.rotation.z = from + by * (1 - o);
							w.set(0, by * o, o > 0 ? 1 : 0);
							return;
						}
						const z = REST + step * (i - 1);
						const k = seg(u, z, z + 0.16);
						const lift = Math.sin(Math.PI * k);
						g.localToWorld(p.copy(at[order[i]]).multiplyScalar(1.06));
						w.set(0, by, seg(u, z, z + 0.04));
						w.position.copy(p).lerp(D[dial], k).add(V(0, 0.5 * lift, 0.9 * lift + 0.02));
						w.rotation.z = from + (1 - k) * 1.2;
						w.scale.setScalar(lerp(0.12, 1, k));
					});
					first.show(seg(u, 0.18, 0.22) * (1 - seg(u, REST - 0.02, REST + 0.04)));
				},
				dispose() {
					for (const f of [...flat.map((q) => q.name), first]) f.h.remove();
					for (const w of [...flat.map((q) => q.w), ...pieces.map((q) => q.w), g]) {
						disposeTree(w);
						scene.remove(w);
					}
				}
			};
		}

		let now = solid();
		function pose() {
			frame(ctx, narrow ? { w: 5, h: 6.5, y: 0 } : { w: 9.8, h: 4.5 });
			rims.forEach((l) => l.at(1, 0.75));
			sums.forEach((n) => n.show(seg(x.x, 0.96, 1), 0, narrow ? 17 : 22));
			now.pose();
		}
		pose();
		onFrame((_, dt) => {
			dt = Math.min(dt, 0.05);
			if (!reducedMotion) time += dt;
			const moving = x.step(way, dt, reducedMotion);
			pose();
			return moving || turn.held ? true : reducedMotion ? false : undefined;
		});
		api = {
			wake: invalidate,
			renew: () =>
				change(ctx, () => {
					now.dispose();
					x.put(way);
					turn.side = turn.up = 0;
					now = solid();
					pose();
				})
		};
		return { dispose: () => (api = null) };
	}

	const eq = $derived.by(() => {
		const { whole, angles } = body;
		const rose = (n: number) => `\\hole{${n}^\\circ}`;
		if (way < REST) {
			const same = angles.every((a) => a === angles[0]);
			return `\\(360^\\circ - ${same ? `${angles.length}\\cdot ${angles[0]}^\\circ` : `(${angles.map((a) => `${a}^\\circ`).join(' + ')})`} = ${rose(whole[0])}\\)`;
		}
		const same = whole.every((a) => a === whole[0]);
		return `\\(${same ? `${whole.length}\\cdot ${rose(whole[0])}` : whole.map(rose).join(' + ')} = \\cyc{720^\\circ}\\)`;
	});
	const sub = $derived(
		way < REST
			? t('One corner, laid flat: a piece of the full turn is missing.', 'یک گوشه، پهن شده: تکه‌ای از دورِ کامل کم است.')
			: t(`All ${num(body.whole.length)} corners give their missing pieces, and together they make two full turns.`, `هر ${num(body.whole.length)} گوشه کسریِ خودش را می‌دهد و روی هم دو دورِ کامل می‌شود.`)
	);
</script>

<div bind:clientWidth={W}>
	{#key narrow}
		<Scene3D
			{setup}
			height={narrow ? 460 : 370}
			camera={{ position: [0, 0, 14], fov: 24 }}
			controls={false}
			label={t('A solid beside two empty dials; the missing angles of its corners fly over and fill them', 'یک جسم کنارِ دو صفحهٔ گردِ خالی؛ کسریِ گوشه‌هایش پرواز می‌کنند و آن‌ها را پر می‌کنند')}
		/>
	{/key}
</div>
<div class="readout" aria-live={playing ? 'off' : 'polite'}>
	<div class="eq">{@html renderMathInText(eq)}</div>
	<div class="sub">{sub}</div>
</div>
<Controls>
	<Segmented
		bind:value={() => which, choose}
		label={t('Choose a solid', 'یک جسم انتخاب کنید')}
		options={[...KINDS.map((k) => ({ value: k, label: solidName(k) })), { value: 'crooked', label: t('A crooked one', 'یک جسمِ کج') }]}
	/>
	{#if which === 'crooked'}<Button onclick={another}>{t('Another one', 'یکی دیگر')}</Button>{/if}
	<Timeline bind:value={way} bind:playing duration={9} from={t('one corner', 'یک گوشه')} to={t('all of them', 'همه')} label={t('Lay the missing pieces together', 'کسری‌ها را کنارِ هم بگذارید')} />
</Controls>

<style>
	.readout {
		text-align: center;
		padding: 0.4rem 1rem 0.8rem;
	}
	.eq {
		font-size: 1.15rem;
		color: var(--ink-bright);
	}
	.sub {
		margin-top: 0.3rem;
		font-size: 0.95rem;
		color: var(--ink-dim);
		text-wrap: balance;
	}
	@container (max-width: 480px) {
		.eq {
			font-size: 1.02rem;
		}
		.sub {
			min-height: 3.2em;
		}
	}
</style>
