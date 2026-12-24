// Data for the formula decoder: each formula is a TeX template whose @i
// placeholders are filled with token i (wrapped in \htmlClass so it can be
// hovered), plus a spoken reading and a meaning for every token.

import { t } from '$lib/i18n';

export interface Token {
	/** TeX of the token */
	tex: string;
	/** how to say it aloud (a phrase of the spoken sentence); empty for a silent symbol */
	say: string;
	/** what it means here; may contain \( \) math */
	mean: string;
	/** chapter id where the idea is introduced */
	where?: string;
}

export interface Formula {
	id: string;
	label: string;
	template: string;
	tokens: Token[];
	/** one-sentence gloss of the whole formula; may contain \( \) math */
	gloss: string;
}

export const formulas = (): Formula[] => [
	{
		id: 'destination',
		label: t('The destination', 'مقصد'),
		template: '@0_{@1}@2 @3 @4@5 @6 @7@8',
		tokens: [
			{
				tex: 'H',
				say: t('H', 'اِچ'),
				mean: t('**Homology**: a machine that takes a shape and produces an algebraic object, a group, that records its holes.', '**همولوژی** (Homology): دستگاهی که شکلی را می‌گیرد و چیزی جبری، یک گروه، می‌سازد که حفره‌های آن شکل را ثبت می‌کند.'),
				where: 'homology/homology-groups'
			},
			{
				tex: 'n',
				say: t('sub n', 'اِنِ'),
				mean: t('A subscript naming the **dimension** we ask about: \\(n=0\\) counts pieces, \\(n=1\\) counts loops around holes, \\(n=2\\) counts hollow cavities.', 'اندیسی در پایین که **بُعدِ** موردِ پرسش را می‌گوید: \\(n=0\\) تکه‌ها را می‌شمارد، \\(n=1\\) طوقه‌های گردِ حفره‌ها را، و \\(n=2\\) کاواک‌های توخالی را.')
			},
			{
				tex: '(X)',
				say: t('of X', 'ایکس'),
				mean: t('The **space** being studied: a circle, a sphere, a doughnut, a cloud of data points. The parentheses say “applied to \\(X\\)”. Together, \\(H_n(X)\\) is usually read “the \\(n\\)-th homology of \\(X\\)”.', '**فضایی** که بررسی می‌کنیم: یک دایره، یک کره، یک دونات، ابری از نقطه‌های داده. پرانتزها می‌گویند «روی \\(X\\)». کلِ \\(H_n(X)\\) را معمولاً می‌خوانند «همولوژیِ اِن‌اُمِ ایکس».')
			},
			{
				tex: '=',
				say: t('is', 'برابر است با'),
				mean: t('Here “is defined to be”: this equation is the **definition** of homology. (Some authors would write \\(:=\\).)', 'اینجا یعنی «بنا به تعریف برابر است با»: این تساوی **تعریفِ** همولوژی است. (بعضی نویسنده‌ها \\(:=\\) می‌نویسند.)')
			},
			{
				tex: '\\ker',
				say: t('the kernel of', 'هستهٔ'),
				mean: t('The **kernel** of a map: everything the map sends to zero — what it crushes. Here: the loops (and higher “cycles”) that have no boundary.', '**هستهٔ** (kernel) یک نگاشت: هر چه نگاشت به صفر می‌فرستد، یعنی هر چه را له می‌کند. اینجا: طوقه‌هایی (و «دورهایی» در بُعدهای بالاتر) که مرز ندارند.'),
				where: 'foundations/groups'
			},
			{
				tex: '\\partial_n',
				say: t('boundary n', 'مرزِ اِن'),
				mean: t('The **boundary map** in dimension \\(n\\) (\\(\\partial\\) is a curly d, read “boundary” or “partial”). It sends each \\(n\\)-dimensional piece to its edge.', '**نگاشت مرزی** در بُعد \\(n\\) (\\(\\partial\\) یک d خمیده است؛ اینجا «مرز» خوانده می‌شود و در مشتق‌ها «رُند»). هر تکهٔ \\(n\\)-بعدی را به لبه‌اش می‌فرستد.'),
				where: 'homology/chains'
			},
			{
				tex: '/',
				say: t('modulo', 'به پیمانهٔ'),
				mean: t('A **quotient**: declare certain things to be the same (the idea of §1.2). Two cycles count as the same hole if they differ by a boundary.', 'یک **خارج‌قسمت**: چیزهایی را یکسان اعلام می‌کنیم (ایدهٔ §۱.۲). دو دور یک حفره به شمار می‌آیند اگر تفاوتشان یک مرز باشد.'),
				where: 'foundations/equivalence'
			},
			{
				tex: '\\im',
				say: t('the image of', 'نگارهٔ'),
				mean: t('The **image** of a map: everything it actually reaches. Here: the cycles that are boundaries of something one dimension up — the ones that enclose nothing interesting.', '**نگارهٔ** (image) یک نگاشت: هر چه نگاشت واقعاً به آن می‌رسد. اینجا: دورهایی که مرزِ چیزی یک بُعد بالاترند؛ همان‌هایی که چیز جالبی را در بر نمی‌گیرند.'),
				where: 'foundations/groups'
			},
			{
				tex: '\\partial_{n+1}',
				say: t('boundary n plus one', 'مرزِ اِن به‌علاوهٔ یک'),
				mean: t('The boundary map one dimension higher: it takes \\((n+1)\\)-dimensional pieces to their \\(n\\)-dimensional edges.', 'نگاشت مرزی، یک بُعد بالاتر: تکه‌های \\((n+1)\\)-بعدی را به لبه‌های \\(n\\)-بعدی‌شان می‌برد.'),
				where: 'homology/chains'
			}
		],
		gloss: t('The \\(n\\)-dimensional holes of \\(X\\) are the \\(n\\)-dimensional cycles (things with no boundary), where two cycles count as the same when they differ by a boundary.', 'حفره‌های \\(n\\)-بعدیِ \\(X\\) همان دورهای \\(n\\)-بعدی‌اند (چیزهایی که مرز ندارند)، با این قرار که دو دور یکی به شمار می‌آیند هرگاه تفاوتشان یک مرز باشد.')
	},
	{
		id: 'function',
		label: t('A function', 'یک تابع'),
		template: '@0 @1 @2 @3 @4,\\quad @5 @6 @7',
		tokens: [
			{ tex: 'f', say: t('f', 'اِف'), mean: t('The **name** of the function.', '**نامِ** تابع.') },
			{ tex: '\\colon', say: t('from', 'از'), mean: t('The colon announces where the function goes from and to.', 'دونقطه خبر می‌دهد که تابع از کجا به کجا می‌رود.') },
			{ tex: '\\R', say: t('R', 'آر'), mean: t('The **domain**: the real numbers \\(\\R\\), where inputs come from.', '**دامنه**: عددهای حقیقی، \\(\\R\\)، که ورودی‌ها از آن می‌آیند.'), where: 'foundations/sets-and-functions' },
			{ tex: '\\to', say: t('to', 'به'), mean: t('The plain arrow goes between **sets**: from the domain to the codomain.', 'پیکانِ ساده میان **مجموعه‌ها** می‌نشیند: از دامنه به هم‌دامنه.') },
			{ tex: '\\R', say: t('R,', 'آر،'), mean: t('The **codomain**: where outputs are allowed to land (again the real numbers).', '**هم‌دامنه**: جایی که خروجی‌ها اجازه دارند در آن فرود بیایند (باز هم عددهای حقیقی).'), where: 'foundations/sets-and-functions' },
			{ tex: 'x', say: t('x', 'ایکس'), mean: t('A typical **input**, a real number.', 'یک **ورودیِ** نمونه، عددی حقیقی.') },
			{ tex: '\\mapsto', say: t('maps to', 'می‌رود به'), mean: t('The barred arrow goes between **elements**: it says where one input goes.', 'پیکانِ دُم‌دار میان **عضوها** می‌نشیند: می‌گوید یک ورودی به کجا می‌رود.') },
			{ tex: 'x^2', say: t('x squared', 'ایکس به توان دو'), mean: t('The **output** for the input \\(x\\): its square.', '**خروجیِ** متناظر با ورودیِ \\(x\\): توان دومِ آن.') }
		],
		gloss: t('A function \\(f\\) from the real numbers to the real numbers that sends each number to its square.', 'تابعی به نام \\(f\\) از عددهای حقیقی به عددهای حقیقی، که هر عدد را به توان دومش می‌فرستد.')
	},
	{
		id: 'set',
		label: t('A set', 'یک مجموعه'),
		template: '@0 @1 @2 @3 @4 @5 @6 @7',
		tokens: [
			{ tex: '\\{', say: t('the set of all', 'مجموعهٔ همهٔ'), mean: t('A curly brace opens a **set**.', 'آکولاد یک **مجموعه** را باز می‌کند.'), where: 'foundations/sets-and-functions' },
			{ tex: 'n', say: t('n', 'اِن‌هایِ'), mean: t('The name for a typical element we are about to describe.', 'نامِ عضو نمونه‌ای که می‌خواهیم توصیفش کنیم.') },
			{ tex: '\\in', say: t('in', 'عضوِ'), mean: t('**Is an element of**.', '**عضوِ … است**؛ «متعلق است به» هم می‌خوانند.') },
			{ tex: '\\Z', say: t('Z', 'زِد'), mean: t('The **integers** \\(\\dots,-2,-1,0,1,2,\\dots\\): where \\(n\\) is taken from.', '**عددهای صحیح** \\(\\dots,-2,-1,0,1,2,\\dots\\)؛ \\(n\\) را از میان این‌ها برمی‌داریم.') },
			{ tex: '\\mid', say: t('such that', 'که'), mean: t('The bar reads “**such that**”; what follows is the condition. (Some books use a colon.)', 'این خط را «**که**» یا «**به‌طوری که**» می‌خوانند؛ آنچه پس از آن می‌آید شرط است. (بعضی کتاب‌ها دونقطه می‌گذارند.)') },
			{ tex: 'n = 2k', say: t('n equals 2k', 'اِن برابر است با دو کا'), mean: t('The condition: \\(n\\) is twice something…', 'شرط: \\(n\\) دو برابرِ چیزی است…') },
			{ tex: `\\text{ ${t('for some', 'برای یک')} } k\\in\\Z`, say: t('for some integer k', 'برای عددی صحیح مانند کا'), mean: t('…where that something is an integer. “For some” is the quantifier \\(\\exists\\).', '… و آن چیز عددی صحیح است. در «برای عددی مانندِ …» همان سورِ \\(\\exists\\) پنهان است.') },
			{ tex: '\\}', say: '', mean: t('The closing brace ends the set. It is not read aloud.', 'آکولادِ بسته مجموعه را تمام می‌کند. آن را نمی‌خوانند.') }
		],
		gloss: t('The set of all integers that are twice an integer: the even numbers \\(\\{\\dots,-4,-2,0,2,4,\\dots\\}\\).', 'مجموعهٔ همهٔ عددهای صحیحی که دو برابرِ یک عدد صحیح‌اند: عددهای زوج، \\(\\{\\dots,-4,-2,0,2,4,\\dots\\}\\).')
	},
	{
		id: 'quantifiers',
		label: t('A duel of quantifiers', 'دوئل سورها'),
		template: '@0 @1 @2 @3\\ @4 @5 @6 @7 @8',
		tokens: [
			{ tex: '\\forall', say: t('for every', 'به‌ازای هر'), mean: t('The **universal quantifier**: “for every” (an upside-down A, for “all”).', '**سور عمومی**: «به‌ازای هر» (یک A وارونه، از واژهٔ انگلیسیِ all به معنای «همه»).') },
			{ tex: 'x', say: t('x', 'ایکس'), mean: t('The variable it governs.', 'متغیری که این سور بر آن حکم می‌راند.') },
			{ tex: '\\in', say: t('in', 'عضوِ'), mean: t('**Is an element of**.', '**عضوِ … است**؛ «متعلق است به» هم می‌خوانند.') },
			{ tex: '\\Z', say: t('Z', 'زِد،'), mean: t('The integers.', 'عددهای صحیح.') },
			{ tex: '\\exists', say: t('there is', 'وجود دارد'), mean: t('The **existential quantifier**: “there exists” (a backwards E). Because it comes after \\(\\forall x\\), the \\(y\\) may depend on \\(x\\).', '**سور وجودی**: «وجود دارد» (یک E پشت‌ورو، از exists). چون پس از \\(\\forall x\\) آمده است، \\(y\\) می‌تواند به \\(x\\) بستگی داشته باشد.') },
			{ tex: 'y', say: t('y', 'ایگرگی'), mean: t('The variable it governs.', 'متغیری که این سور بر آن حکم می‌راند.') },
			{ tex: '\\in', say: t('in', 'عضوِ'), mean: t('**Is an element of**.', '**عضوِ … است**؛ «متعلق است به» هم می‌خوانند.') },
			{ tex: '\\Z\\colon', say: t('Z such that', 'زِد که'), mean: t('The integers; the colon reads “such that”.', 'عددهای صحیح؛ دونقطه را «که» یا «به‌طوری که» می‌خوانند.') },
			{ tex: 'x+y=0', say: t('x plus y equals zero', 'ایکس به‌علاوهٔ ایگرگ برابر است با صفر'), mean: t('The property \\(y\\) must have. Here \\(y=-x\\) works, so the statement is true.', 'ویژگی‌ای که \\(y\\) باید داشته باشد. اینجا \\(y=-x\\) جواب می‌دهد، پس گزاره درست است.') }
		],
		gloss: t('Every integer has a partner that adds up with it to zero. (True: take \\(y=-x\\).)', 'هر عدد صحیح همتایی دارد که جمعش با آن صفر می‌شود. (درست است: \\(y=-x\\) را بردارید.)')
	},
	{
		id: 'kernel',
		label: t('A kernel', 'یک هسته'),
		template: '@0 @1 @2 @3 @4 @5 @6 @7 @8 @9',
		tokens: [
			{ tex: '\\ker', say: t('the kernel of', 'هستهٔ'), mean: t('The **kernel** of a map: what it sends to zero.', '**هستهٔ** یک نگاشت: آنچه به صفر می‌فرستد.'), where: 'foundations/groups' },
			{ tex: '\\varphi', say: t('phi', 'فی'), mean: t('A Greek letter phi naming a **map** (Greek letters often name maps).', 'حرف یونانیِ فی، که نامِ یک **نگاشت** است (نگاشت‌ها را خیلی وقت‌ها با حرف‌های یونانی نام می‌گذارند).') },
			{ tex: '=', say: t('is', 'برابر است با'), mean: t('Here, as often, “is by definition”.', 'اینجا هم، مثل خیلی جاها، یعنی «بنا به تعریف برابر است با».') },
			{ tex: '\\{', say: t('the set of all', 'مجموعهٔ همهٔ'), mean: t('Opens a set.', 'مجموعه‌ای را باز می‌کند.') },
			{ tex: 'g', say: t('g', 'جی‌هایِ'), mean: t('A typical element.', 'یک عضوِ نمونه.') },
			{ tex: '\\in', say: t('in', 'عضوِ'), mean: t('**Is an element of**.', '**عضوِ … است**؛ «متعلق است به» هم می‌خوانند.') },
			{ tex: 'G', say: t('G', 'جیِ بزرگ'), mean: t('A **group** \\(G\\), the domain of \\(\\varphi\\).', '**گروه** \\(G\\)، دامنهٔ \\(\\varphi\\). (برای آنکه با «جی» کوچک قاطی نشود، می‌گویند «جیِ بزرگ».)'), where: 'foundations/groups' },
			{ tex: '\\mid', say: t('such that', 'که'), mean: t('“Such that.”', '«که» یا «به‌طوری که».') },
			{ tex: '\\varphi(g)=0', say: t('phi of g is zero', 'فیِ جی برابر است با صفر'), mean: t('The condition: \\(\\varphi\\) sends \\(g\\) to zero.', 'شرط: \\(\\varphi\\) عضوِ \\(g\\) را به صفر می‌فرستد.') },
			{ tex: '\\}', say: '', mean: t('Closes the set. It is not read aloud.', 'مجموعه را می‌بندد. آن را نمی‌خوانند.') }
		],
		gloss: t('The kernel of \\(\\varphi\\) is the set of all elements \\(g\\) of \\(G\\) that \\(\\varphi\\) sends to zero.', 'هستهٔ \\(\\varphi\\) مجموعهٔ همهٔ عضوهایی مانند \\(g\\) از \\(G\\) است که \\(\\varphi\\) آن‌ها را به صفر می‌فرستد.')
	}
];

/** Build the full TeX with every token wrapped (and the active one marked). */
export function buildTeX(f: Formula, active: number | null): string {
	return f.template.replace(/@(\d+)/g, (_, d: string) => {
		const i = Number(d);
		return `\\htmlClass{tk tk-${i}${i === active ? ' on' : ''}}{${f.tokens[i].tex}}`;
	});
}
