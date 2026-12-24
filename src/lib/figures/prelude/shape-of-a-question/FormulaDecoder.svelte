<script lang="ts">
	import { isolateMath, num, t } from '$lib/i18n';
	// The destination formula, decoded piece by piece. Point at a piece, tap it or
	// step to it with the arrow keys to read what it means in plain words.
	import FormulaPicker from '$lib/components/ui/FormulaPicker.svelte';
	import { chapterById } from '$lib/content/toc';
	type Piece = 'H' | 'eq' | 'ker' | 'over' | 'im';
	let active = $state<Piece>('H');

	const info: Record<Piece, { title: string; body: string; chapters: string[] }> = $derived({
		H: {
			title: t('the n-dimensional holes of the shape X', isolateMath('حفره‌های n-بعدیِ شکل X')),
			body: t(
				'A list of all the essentially different n-dimensional holes of X, packaged so that holes can be added and compared. For n = 1 these are the loops that go around tunnels; for n = 2, the hollow cavities.',
				isolateMath(
					'فهرستِ همهٔ حفره‌های n-بعدیِ X که واقعاً با هم فرق دارند، به شکلی بسته‌بندی‌شده که می‌شود آن‌ها را با هم جمع کرد و سنجید. برای n = 1 این‌ها طوقه‌هایی هستند که دور تونل‌ها می‌گردند، و برای n = 2 کاواک‌های توخالی.'
				)
			),
			chapters: ['homology/homology-groups']
		},
		eq: {
			title: t('is defined to be', 'بنا به تعریف برابر است با'),
			body: t(
				'The left side is a new name; the right side says how to build it.',
				'سمت چپ یک نام تازه است؛ سمت راست می‌گوید چگونه باید آن را ساخت.'
			),
			chapters: ['prelude/reading-math']
		},
		ker: {
			title: t('the cycles: pieces with no boundary', 'دورها: چیزهایی که مرز ندارند'),
			body: t(
				'All the closed loops (and closed surfaces, and their higher cousins) you can draw on X out of its building blocks — anything whose boundary is empty. The ∂ is the “boundary” operator; “ker” collects what it sends to zero.',
				isolateMath(
					'همهٔ طوقه‌های بسته (و رویه‌های بسته، و خویشاوندانشان در بُعدهای بالاتر) که می‌شود از خشت‌های سازندهٔ X روی آن کشید: هر چیزی که مرزش تهی است. ∂ عملگرِ «مرز» است و ker هر چه را ∂ به صفر می‌فرستد گرد می‌آورد.'
				)
			),
			chapters: ['homology/chains']
		},
		over: {
			title: t('modulo: treat these as zero', 'به پیمانهٔ: این‌ها را صفر بگیرید'),
			body: t(
				'Divide out: two cycles count as the same when they differ by something on the right-hand side. This is the same move as calling 13 o’clock and 1 o’clock the same hour.',
				'تقسیم کنید: دو دور یکی به شمار می‌آیند، اگر تفاوتشان چیزی از سمت راست باشد. این همان کاری است که وقتی ساعتِ ۱۳ و ساعتِ ۱ را یکی می‌گیریم انجام می‌دهیم.'
			),
			chapters: ['foundations/equivalence', 'foundations/abelian-groups']
		},
		im: {
			title: t('the boundaries: cycles that enclose something', 'مرزها: دورهایی که چیزی را در بر می‌گیرند'),
			body: t(
				'All the cycles that are the edge of a filled-in piece of X, one dimension up. They enclose a region of the shape itself, so they surround no hole.',
				isolateMath(
					'همهٔ دورهایی که لبهٔ تکه‌ای توپُر از X هستند، تکه‌ای که یک بُعد بالاتر است. آن‌ها ناحیه‌ای از خودِ شکل را در بر می‌گیرند، پس دور هیچ حفره‌ای نمی‌گردند.'
				)
			),
			chapters: ['homology/cycles-and-boundaries']
		}
	});
	const order: Piece[] = ['H', 'eq', 'ker', 'over', 'im'];
	const parts = ['H_n(X)', '=', '\\ker \\partial_n', '\\big/', '\\im \\partial_{n+1}'];
	const tones = ['var(--rose)', 'var(--ink)', 'var(--gold-bright)', 'var(--ink)', 'var(--teal)'];
	const where = (ids: string[]) => ids.map((id) => `§${num(chapterById.get(id)?.num ?? '')} ${chapterById.get(id)?.title}`).join(t(' and ', ' و '));
</script>

<div class="decoder">
	<div class="formula">
		<FormulaPicker
			template={'@0\\, @1\\, @2\\,@3\\, @4'}
			{parts}
			{tones}
			names={order.map((p) => info[p].title)}
			bind:active={() => order.indexOf(active), (i) => (active = order[i])}
			label={t('The formula: H n of X equals the kernel of boundary n modulo the image of boundary n plus one, piece by piece', 'فرمول، تکه به تکه: H n از X برابر است با هستهٔ مرز n به پیمانهٔ نگارهٔ مرز n به‌علاوهٔ یک')}
		/>
	</div>
	<div class="explain">
		<div class="e-title p-{active}">{info[active].title}</div>
		<p>{info[active].body}</p>
		<div class="e-where ui">{t('explained fully in', 'شرح کامل در')} {where(info[active].chapters)}</div>
	</div>
</div>

<style>
	.decoder {
		padding: 1.6rem 1.2rem 1.2rem;
	}
	.formula {
		font-size: clamp(1.4rem, 1rem + 2.4vw, 2.4rem);
		margin-bottom: 0.9rem;
	}
	.p-H {
		color: var(--rose);
	}
	.p-ker {
		color: var(--gold-bright);
	}
	.p-im {
		color: var(--teal);
	}
	.p-eq,
	.p-over {
		color: var(--ink);
	}
	.explain {
		max-width: 36rem;
		margin: 0 auto;
		min-height: 9.5rem;
		text-align: center;
	}
	.e-title {
		font-family: var(--font-elegant);
		font-size: 1.35rem;
		font-weight: 600;
		margin-bottom: 0.4rem;
	}
	.explain p {
		margin: 0 0 0.6rem;
		color: var(--ink);
		font-size: 0.98rem;
		line-height: 1.6;
	}
	/* phones: keep the formula on one line instead of breaking at the slash */
	@container figure (max-width: 28rem) {
		.decoder {
			padding: 1.4rem 0.6rem 1rem;
		}
		.formula {
			font-size: 1.3rem;
		}
		.e-title {
			text-wrap: balance;
		}
	}
	.e-where {
		font-size: 0.72rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--ink-faint);
	}
</style>
