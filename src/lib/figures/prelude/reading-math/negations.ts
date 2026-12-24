// Step-by-step negations: push ¬ inward, one rule per step.
// \hole{…} paints the ¬ rose; \cyc{…} paints what just changed gold.

import { t } from '$lib/i18n';

export interface Rule {
	tex: string;
	name: string;
}

export const rules = (): Rule[] => [
	{ tex: String.raw`\neg\,\forall x\,P \;\equiv\; \exists x\,\neg P`, name: t('not all = some not', 'نه همه = بعضی نه') },
	{ tex: String.raw`\neg\,\exists x\,P \;\equiv\; \forall x\,\neg P`, name: t('not some = all not', 'نه حتی یکی = همه نه') },
	{ tex: String.raw`\neg(P\wedge Q) \;\equiv\; \neg P\vee\neg Q`, name: t('not both = at least one fails', 'نه هر دو = دست‌کم یکی نه') },
	{ tex: String.raw`\neg(P\vee Q) \;\equiv\; \neg P\wedge\neg Q`, name: t('not either = neither', 'نه این یا آن = هیچ‌کدام') },
	{ tex: String.raw`\neg(P\Rightarrow Q) \;\equiv\; P\wedge\neg Q`, name: t('a broken promise', 'قولِ شکسته') },
	{ tex: String.raw`\neg(a<b) \;\equiv\; a\ge b`, name: t('negate the basic fact', 'نقیضِ گزارهٔ ساده') }
];

export interface Step {
	/** `@@` marks where the line may be broken on a narrow screen */
	tex: string;
	/** index into rules, or -1 for "start" / "add ¬" */
	rule: number;
	note: string;
}

export interface Machine {
	id: string;
	label: string;
	steps: Step[];
	/** plain-English reading of the final line */
	english: string;
}

export const machines = (): Machine[] => [
	{
		id: 'partners',
		label: t('Partners', 'همتاها'),
		steps: [
			{ tex: String.raw`\forall x\ \exists y:\ x+y=0`, rule: -1, note: t('Start: “every \\(x\\) has a partner \\(y\\) with \\(x+y=0\\).”', 'آغاز: «هر \\(x\\) همتایی مانند \\(y\\) دارد که با آن \\(x+y=0\\) می‌شود.»') },
			{ tex: String.raw`\hole{\neg}\big(\forall x\ \exists y:\ x+y=0\big)`, rule: -1, note: t('Put “not” in front of the whole statement.', 'پیش از کلِ گزاره بگذارید «چنین نیست که».') },
			{ tex: String.raw`\cyc{\exists x}\ \hole{\neg}\big(\exists y:\ x+y=0\big)`, rule: 0, note: t('Push \\(\\neg\\) past \\(\\forall x\\): it flips to \\(\\exists x\\).', '\\(\\neg\\) را از \\(\\forall x\\) رد کنید: سور عوض می‌شود و \\(\\exists x\\) جایش می‌نشیند.') },
			{ tex: String.raw`\exists x\ \cyc{\forall y}\ \hole{\neg}\big(x+y=0\big)`, rule: 1, note: t('Push \\(\\neg\\) past \\(\\exists y\\): it flips to \\(\\forall y\\).', '\\(\\neg\\) را از \\(\\exists y\\) رد کنید: سور عوض می‌شود و \\(\\forall y\\) جایش می‌نشیند.') },
			{ tex: String.raw`\exists x\ \forall y:\ \cyc{x+y\neq0}`, rule: 5, note: t('Finally negate the basic fact: \\(\\neg(x+y=0)\\) is \\(x+y\\neq0\\).', 'در پایان گزارهٔ ساده را نقیض کنید: \\(\\neg(x+y=0)\\) همان \\(x+y\\neq0\\) است.') }
		],
		english: t(
			'There is an \\(x\\) such that no \\(y\\) at all makes \\(x+y=0\\). (Over \\(\\Z\\) this is false — as it should be, because the original was true.)',
			'\\(x\\)‌ای هست که با هیچ \\(y\\)‌ای \\(x+y=0\\) نمی‌شود. (این در \\(\\Z\\) نادرست است، و باید هم نادرست باشد، چون گزارهٔ اصلی درست بود.)'
		)
	},
	{
		id: 'loops',
		label: t('Loops on a sphere', 'طوقه‌های روی کره'),
		steps: [
			{ tex: String.raw`\forall\gamma:\ \gamma\ \text{${t('shrinks to a point', 'به نقطه جمع می‌شود')}}`, rule: -1, note: t('Start: “every loop \\(\\gamma\\) on the sphere can be shrunk to a point.”', 'آغاز: «هر طوقهٔ \\(\\gamma\\) روی کره را می‌شود تا یک نقطه جمع کرد.»') },
			{ tex: String.raw`\hole{\neg}\big(\forall\gamma:\ \gamma\ \text{${t('shrinks to a point', 'به نقطه جمع می‌شود')}}\big)`, rule: -1, note: t('Negate the whole statement.', 'کلِ گزاره را نقیض کنید.') },
			{ tex: String.raw`\cyc{\exists\gamma}:\ \hole{\neg}\big(\gamma\ \text{${t('shrinks to a point', 'به نقطه جمع می‌شود')}}\big)`, rule: 0, note: t('“Not every” becomes “some … not”.', '«نه هر» می‌شود «بعضی … نه».') }
		],
		english: t(
			'There is a loop on the sphere that cannot be shrunk to a point. (Not “no loop can be shrunk” — that is a much stronger, different claim.)',
			'طوقه‌ای روی کره هست که نمی‌شود آن را تا یک نقطه جمع کرد. (نه اینکه «هیچ طوقه‌ای را نمی‌شود جمع کرد»؛ آن ادعای دیگری است، و بسیار قوی‌تر.)'
		)
	},
	{
		id: 'squares',
		label: t('Even squares', 'توان دومِ زوج'),
		steps: [
			{ tex: String.raw`\forall n:\ \big(n\ \text{${t('even', 'زوج')}}\Rightarrow n^2\ \text{${t('even', 'زوج')}}\big)`, rule: -1, note: t('Start: “if \\(n\\) is even then \\(n^2\\) is even,” for every integer \\(n\\).', 'آغاز: «اگر \\(n\\) زوج باشد، آنگاه \\(n^2\\) زوج است»، برای هر عدد صحیح \\(n\\).') },
			{ tex: String.raw`\hole{\neg}\Big(\forall n:\ \big(n\ \text{${t('even', 'زوج')}}\Rightarrow n^2\ \text{${t('even', 'زوج')}}\big)\Big)`, rule: -1, note: t('Negate the whole statement.', 'کلِ گزاره را نقیض کنید.') },
			{ tex: String.raw`\cyc{\exists n}:\ \hole{\neg}\big(n\ \text{${t('even', 'زوج')}}\Rightarrow n^2\ \text{${t('even', 'زوج')}}\big)`, rule: 0, note: t('Push \\(\\neg\\) past the quantifier.', '\\(\\neg\\) را از سور رد کنید.') },
			{ tex: String.raw`\exists n:\ \big(n\ \text{${t('even', 'زوج')}}\ \cyc{\wedge}\ \hole{\neg}(n^2\ \text{${t('even', 'زوج')}})\big)`, rule: 4, note: t('A promise is broken exactly when the “if” holds and the “then” fails.', 'قول دقیقاً وقتی شکسته می‌شود که «اگر»ش برقرار باشد و «آنگاه»ش نه.') },
			{ tex: String.raw`\exists n:\ \big(n\ \text{${t('even', 'زوج')}}\ \wedge\ \cyc{n^2\ \text{${t('odd', 'فرد')}}}\big)`, rule: 5, note: t('Not even means odd.', 'زوج نبودن یعنی فرد بودن.') }
		],
		english: t(
			'There is an even number whose square is odd. (False — so the original statement is true.)',
			'عدد زوجی هست که توان دومش فرد است. (این نادرست است؛ پس گزارهٔ اصلی درست است.)'
		)
	},
	{
		id: 'both',
		label: t('Both positive', 'هر دو مثبت'),
		steps: [
			{ tex: String.raw`x>0\ \wedge\ y>0`, rule: -1, note: t('Start: “\\(x\\) and \\(y\\) are both positive.”', 'آغاز: «\\(x\\) و \\(y\\) هر دو مثبت‌اند.»') },
			{ tex: String.raw`\hole{\neg}\big(x>0\ \wedge\ y>0\big)`, rule: -1, note: t('Negate it.', 'نقیضش کنید.') },
			{ tex: String.raw`\hole{\neg}(x>0)\ \cyc{\vee}\ \hole{\neg}(y>0)`, rule: 2, note: t('De Morgan: “not both” means “at least one fails”.', 'دمورگان: «نه هر دو» یعنی «دست‌کم یکی نه».') },
			{ tex: String.raw`\cyc{x\le0}\ \vee\ \cyc{y\le0}`, rule: 5, note: t('Negate each basic fact: not \\(>\\) is \\(\\le\\).', 'هر دو گزارهٔ ساده را نقیض کنید: نقیضِ \\(>\\) می‌شود \\(\\le\\).') }
		],
		english: t(
			'At least one of \\(x\\), \\(y\\) is zero or negative. (Not “both are negative”!)',
			'دست‌کم یکی از \\(x\\) و \\(y\\) صفر یا منفی است. (نه اینکه «هر دو منفی‌اند»!)'
		)
	},
	{
		id: 'continuity',
		label: t('Continuity (boss level)', 'پیوستگی (غولِ مرحلهٔ آخر)'),
		steps: [
			{
				tex: String.raw`\forall\varepsilon>0\ \exists\delta>0\ \forall x:@@\ \big(\abs{x-a}<\delta\Rightarrow\abs{f(x)-f(a)}<\varepsilon\big)`,
				rule: -1,
				note: t('Start: the definition of “\\(f\\) is continuous at \\(a\\).” You do not need to understand it yet — just push the \\(\\neg\\) through.', 'آغاز: تعریفِ «\\(f\\) در \\(a\\) پیوسته است». لازم نیست هنوز آن را بفهمید؛ فقط \\(\\neg\\) را قدم‌به‌قدم به درون ببرید.')
			},
			{
				tex: String.raw`\hole{\neg}\Big(\forall\varepsilon>0\ \exists\delta>0\ \forall x:@@\ \big(\abs{x-a}<\delta\Rightarrow\abs{f(x)-f(a)}<\varepsilon\big)\Big)`,
				rule: -1,
				note: t('Negate the whole statement.', 'کلِ گزاره را نقیض کنید.')
			},
			{
				tex: String.raw`\cyc{\exists\varepsilon>0}\ \hole{\neg}\Big(\exists\delta>0\ \forall x:@@\ \big(\abs{x-a}<\delta\Rightarrow\abs{f(x)-f(a)}<\varepsilon\big)\Big)`,
				rule: 0,
				note: t('Flip \\(\\forall\\varepsilon\\) to \\(\\exists\\varepsilon\\). The condition \\(\\varepsilon>0\\) stays as it is!', '\\(\\forall\\varepsilon\\) را به \\(\\exists\\varepsilon\\) تبدیل کنید. شرطِ \\(\\varepsilon>0\\) دست نمی‌خورد!')
			},
			{
				tex: String.raw`\exists\varepsilon>0\ \cyc{\forall\delta>0}\ \hole{\neg}\Big(\forall x:@@\ \big(\abs{x-a}<\delta\Rightarrow\abs{f(x)-f(a)}<\varepsilon\big)\Big)`,
				rule: 1,
				note: t('Flip \\(\\exists\\delta\\) to \\(\\forall\\delta\\).', '\\(\\exists\\delta\\) را به \\(\\forall\\delta\\) تبدیل کنید.')
			},
			{
				tex: String.raw`\exists\varepsilon>0\ \forall\delta>0\ \cyc{\exists x}:@@\ \hole{\neg}\big(\abs{x-a}<\delta\Rightarrow\abs{f(x)-f(a)}<\varepsilon\big)`,
				rule: 0,
				note: t('Flip \\(\\forall x\\) to \\(\\exists x\\).', '\\(\\forall x\\) را به \\(\\exists x\\) تبدیل کنید.')
			},
			{
				tex: String.raw`\exists\varepsilon>0\ \forall\delta>0\ \exists x:@@\ \big(\abs{x-a}<\delta\ \cyc{\wedge}\ \hole{\neg}(\abs{f(x)-f(a)}<\varepsilon)\big)`,
				rule: 4,
				note: t('Negate the promise: its “if” holds and its “then” fails.', 'قول را نقیض کنید: «اگر»ش برقرار است و «آنگاه»ش نه.')
			},
			{
				tex: String.raw`\exists\varepsilon>0\ \forall\delta>0\ \exists x:@@\ \big(\abs{x-a}<\delta\ \wedge\ \cyc{\abs{f(x)-f(a)}\ge\varepsilon}\big)`,
				rule: 5,
				note: t('Negate the basic fact: not \\(<\\) is \\(\\ge\\).', 'گزارهٔ ساده را نقیض کنید: نقیضِ \\(<\\) می‌شود \\(\\ge\\).')
			}
		],
		english: t(
			'There is a tolerance \\(\\varepsilon>0\\) such that, however small you choose \\(\\delta>0\\), some \\(x\\) within \\(\\delta\\) of \\(a\\) has \\(f(x)\\) at least \\(\\varepsilon\\) away from \\(f(a)\\). In short, \\(f\\) is not continuous at \\(a\\); a sudden jump there is the simplest way for this to happen.',
			'رواداری‌ای مانند \\(\\varepsilon>0\\) هست که \\(\\delta>0\\) را هرقدر هم کوچک بگیرید، \\(x\\)‌ای به فاصلهٔ کمتر از \\(\\delta\\) از \\(a\\) پیدا می‌شود که \\(f(x)\\) دست‌کم به اندازهٔ \\(\\varepsilon\\) از \\(f(a)\\) دور است. خلاصه: \\(f\\) در \\(a\\) پیوسته نیست؛ و ساده‌ترین راهِ پیش آمدنِ چنین وضعی یک جهشِ ناگهانی در همان نقطه است.'
		)
	}
];
