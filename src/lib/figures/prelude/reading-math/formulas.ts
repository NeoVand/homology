// Data for the formula decoder: each formula is a TeX template whose @i
// placeholders are filled with token i (see FormulaPicker), plus a spoken reading and a meaning for every token.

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
				say: t('H', 'اچ'),
				mean: t('**Homology**: it takes a shape and gives back an algebraic object, a group, that keeps a record of the holes.', '**همولوژی** (Homology): شکل را می‌گیرد و یک چیزِ جبری، یک گروه، پس می‌دهد که حسابِ حفره‌های آن شکل را نگه داشته است.'),
				where: 'homology/homology-groups'
			},
			{
				tex: 'n',
				say: t('sub n', 'اِنِ'),
				mean: t('A subscript naming the **dimension** we ask about: \\(n=0\\) counts pieces, \\(n=1\\) counts loops around holes, \\(n=2\\) counts hollow cavities.', 'اندیس پایین می‌گوید داریم دربارهٔ کدام **بُعد** سؤال می‌کنیم: با \\(n=0\\) تکه‌ها را می‌شماریم، با \\(n=1\\) حلقه‌هایی را که دورِ حفره‌ها می‌گردند، و با \\(n=2\\) محفظه‌های توخالی را.')
			},
			{
				tex: '(X)',
				say: t('of X', 'ایکس'),
				mean: t('The **space** being studied: a circle, a sphere, a doughnut, a cloud of data points. The parentheses say “applied to \\(X\\)”. Together, \\(H_n(X)\\) is usually read “the \\(n\\)-th homology of \\(X\\)”.', '**فضایی** که به آن نگاه می‌کنیم: یک دایره، یک کره، یک دونات، یا ابری از نقطه‌های داده. پرانتز یعنی داریم دربارهٔ \\(X\\) حرف می‌زنیم. به کلِ \\(H_n(X)\\) معمولاً می‌گویند «همولوژیِ اِن‌اُمِ ایکس».')
			},
			{
				tex: '=',
				say: t('is', 'می‌شود'),
				mean: t('Here “is defined to be”: this equation is the **definition** of homology. (Some authors would write \\(:=\\).)', 'اینجا یعنی «طبق تعریف برابر است با»: این تساوی **تعریفِ** همولوژی است. (بعضی‌ها \\(:=\\) می‌نویسند.)')
			},
			{
				tex: '\\ker',
				say: t('the kernel of', 'هستهٔ'),
				mean: t('The **kernel** of a map: everything the map crushes to zero. Here: the loops (and the “cycles” of higher dimensions), which are the things that have no boundary.', '**هستهٔ** (kernel) یک نگاشت: همهٔ چیزهایی که نگاشت صفرشان می‌کند. اینجا: حلقه‌ها (و «دور»های بُعدهای بالاتر)، یعنی چیزهایی که مرز ندارند.'),
				where: 'foundations/groups'
			},
			{
				tex: '\\partial_n',
				say: t('boundary n', 'مرزِ اِن'),
				mean: t('The **boundary map** in dimension \\(n\\) (\\(\\partial\\) is a curly d, read “boundary” or “partial”). It sends each \\(n\\)-dimensional piece to its edge.', '**نگاشت مرزی** در بُعد \\(n\\)، که هر تکهٔ \\(n\\)-بعدی را به لبه‌اش می‌فرستد. (\\(\\partial\\) یک d است که خم شده؛ اینجا «مرز» می‌خوانیمش و در مشتق‌ها «رُند».)'),
				where: 'homology/chains'
			},
			{
				tex: '/',
				say: t('modulo', 'به پیمانهٔ'),
				mean: t('A **quotient**: declare certain things to be the same (the idea of §1.2). Two cycles count as the same hole if they differ by a boundary.', 'یک **خارج‌قسمت**: چیزهایی را یکی می‌گیریم (فکرِ §۱.۲). اگر فرقِ دو دور یک مرز باشد، هر دو را یک حفره حساب می‌کنیم.'),
				where: 'foundations/equivalence'
			},
			{
				tex: '\\im',
				say: t('the image of', 'نگارهٔ'),
				mean: t('The **image** of a map: everything it actually reaches. Here: the cycles that are the rim of a piece of the shape itself, one dimension up, and so go round no hole.', '**نگارهٔ** (image) یک نگاشت: همهٔ چیزهایی که نگاشت واقعاً به آن‌ها می‌رسد. اینجا: دورهایی که لبهٔ یک تکه از خودِ شکل‌اند، تکه‌ای که یک بُعد بیشتر دارد، و برای همین دورِ هیچ حفره‌ای نمی‌گردند.'),
				where: 'foundations/groups'
			},
			{
				tex: '\\partial_{n+1}',
				say: t('boundary n plus one', 'مرزِ اِن به‌علاوهٔ یک'),
				mean: t('The boundary map one dimension higher: it takes \\((n+1)\\)-dimensional pieces to their \\(n\\)-dimensional edges.', 'همان نگاشت مرزی، یک بُعد بالاتر: تکه‌های \\((n+1)\\)-بعدی را به لبه‌های \\(n\\)-بعدی‌شان می‌فرستد.'),
				where: 'homology/chains'
			}
		],
		gloss: t('The \\(n\\)-dimensional holes of \\(X\\) are the \\(n\\)-dimensional cycles (things with no boundary), where two cycles count as the same when they differ by a boundary.', 'حفره‌های \\(n\\)-بعدیِ \\(X\\) همان دورهای \\(n\\)-بعدی‌اند (چیزهایی که مرز ندارند)، با این قرار که دو دور را یکی بگیریم اگر فرقشان یک مرز باشد.')
	},
	{
		id: 'function',
		label: t('A function', 'یک تابع'),
		template: '@0 @1 @2 @3 @4,\\quad @5 @6 @7',
		tokens: [
			{ tex: 'f', say: t('f', 'اِف'), mean: t('The **name** of the function.', '**اسمِ** تابع.') },
			{ tex: '\\colon', say: t('from', 'از'), mean: t('The colon announces where the function goes from and to.', 'بعد از دونقطه می‌گوییم تابع از کجا به کجا می‌رود.') },
			{ tex: '\\R', say: t('R', 'آر'), mean: t('The **domain**: the real numbers \\(\\R\\), where inputs come from.', '**دامنه**: ورودی‌ها از اینجا می‌آیند، یعنی از عددهای حقیقی، \\(\\R\\).'), where: 'foundations/sets-and-functions' },
			{ tex: '\\to', say: t('to', 'به'), mean: t('The plain arrow goes between **sets**: from the domain to the codomain.', 'پیکانِ ساده بینِ **مجموعه‌ها** می‌نشیند: از دامنه به هم‌دامنه.') },
			{ tex: '\\R', say: t('R,', 'آر،'), mean: t('The **codomain**: where outputs are allowed to land (again the real numbers).', '**هم‌دامنه**: خروجی‌ها اجازه دارند اینجا باشند (باز هم عددهای حقیقی).'), where: 'foundations/sets-and-functions' },
			{ tex: 'x', say: t('x', 'ایکس'), mean: t('A typical **input**, a real number.', 'یک **ورودیِ** دلخواه، یعنی یک عدد حقیقی.') },
			{ tex: '\\mapsto', say: t('maps to', 'می‌رود به'), mean: t('The barred arrow goes between **elements**: it says where one input goes.', 'این پیکانِ ته‌بسته بینِ **عضوها** می‌نشیند و می‌گوید هر ورودی به کجا می‌رود.') },
			{ tex: 'x^2', say: t('x squared', 'ایکس به توان دو'), mean: t('The **output** for the input \\(x\\): its square.', '**خروجی** برای ورودیِ \\(x\\): توان دومش.') }
		],
		gloss: t('A function \\(f\\) from the real numbers to the real numbers that sends each number to its square.', 'تابعی به اسمِ \\(f\\) از عددهای حقیقی به عددهای حقیقی، که هر عدد را به توان دومش می‌برد.')
	},
	{
		id: 'set',
		label: t('A set', 'یک مجموعه'),
		template: '@0 @1 @2 @3 @4 @5 @6 @7',
		tokens: [
			{ tex: '\\{', say: t('the set of all', 'مجموعهٔ همهٔ'), mean: t('A curly brace opens a **set**.', 'با این آکولاد یک **مجموعه** شروع می‌شود.'), where: 'foundations/sets-and-functions' },
			{ tex: 'n', say: t('n', 'اِن‌هایِ'), mean: t('The name for a typical element we are about to describe.', 'اسمِ یک عضوِ نمونه که الان می‌گوییم چه شرطی دارد.') },
			{ tex: '\\in', say: t('in', 'عضوِ'), mean: t('**Is an element of**.', '**عضوِ … است**. («متعلق است به» هم می‌خوانند.)') },
			{ tex: '\\Z', say: t('Z', 'زِد'), mean: t('The **integers** \\(\\dots,-2,-1,0,1,2,\\dots\\): where \\(n\\) is taken from.', '**عددهای صحیح** \\(\\dots,-2,-1,0,1,2,\\dots\\)؛ \\(n\\) را از بینِ این‌ها برمی‌داریم.') },
			{ tex: '\\mid', say: t('such that', 'که'), mean: t('The bar reads “**such that**”; what follows is the condition. (Some books use a colon.)', 'این خط را «**که**» یا «**به‌طوری که**» می‌خوانند، و بعدش شرط می‌آید. (بعضی کتاب‌ها دونقطه می‌گذارند.)') },
			{ tex: 'n = 2k', say: t('n equals 2k', 'اِن مساوی است با دو کا'), mean: t('The condition: \\(n\\) is twice something…', 'شرط: \\(n\\) دو برابرِ یک چیزی است…') },
			{ tex: `\\text{ ${t('for some', 'برای یک')} } k\\in\\Z`, say: t('for some integer k', 'برای یک عدد صحیحِ کا'), mean: t('…where that something is an integer. “For some” is the quantifier \\(\\exists\\).', '… و آن چیز عدد صحیح است. این «برای یک» همان سورِ \\(\\exists\\) است.') },
			{ tex: '\\}', say: '', mean: t('The closing brace ends the set. It is not read aloud.', 'با آکولادِ بسته مجموعه تمام می‌شود. آن را نمی‌خوانند.') }
		],
		gloss: t('The set of all integers that are twice an integer: the even numbers \\(\\{\\dots,-4,-2,0,2,4,\\dots\\}\\).', 'مجموعهٔ همهٔ عددهای صحیحی که دو برابرِ یک عدد صحیح‌اند، یعنی عددهای زوج: \\(\\{\\dots,-4,-2,0,2,4,\\dots\\}\\).')
	},
	{
		id: 'quantifiers',
		label: t('A duel of quantifiers', 'دوئلِ سورها'),
		template: '@0 @1 @2 @3\\ @4 @5 @6 @7 @8',
		tokens: [
			{ tex: '\\forall', say: t('for every', 'به‌ازای هر'), mean: t('The **universal quantifier**: “for every” (an upside-down A, for “all”).', '**سور عمومی**: «به‌ازای هر» یا «برای هر» (یک A وارونه، از کلمهٔ انگلیسیِ all به معنیِ «همه»).') },
			{ tex: 'x', say: t('x', 'ایکسِ'), mean: t('The variable this quantifier speaks about.', 'متغیری که این سور درباره‌اش حرف می‌زند.') },
			{ tex: '\\in', say: t('in', 'عضوِ'), mean: t('**Is an element of**.', '**عضوِ … است**. («متعلق است به» هم می‌خوانند.)') },
			{ tex: '\\Z', say: t('Z', 'زِد،'), mean: t('The integers.', 'عددهای صحیح.') },
			{ tex: '\\exists', say: t('there is', 'وجود دارد'), mean: t('The **existential quantifier**: “there exists” (a backwards E). Because it comes after \\(\\forall x\\), the \\(y\\) may depend on \\(x\\).', '**سور وجودی**: «وجود دارد» (یک E پشت‌ورو، از exists). چون بعد از \\(\\forall x\\) آمده، \\(y\\) می‌تواند به \\(x\\) بستگی داشته باشد.') },
			{ tex: 'y', say: t('y', 'ایگرگی'), mean: t('The variable this quantifier speaks about.', 'متغیری که این سور درباره‌اش حرف می‌زند.') },
			{ tex: '\\in', say: t('in', 'عضوِ'), mean: t('**Is an element of**.', '**عضوِ … است**. («متعلق است به» هم می‌خوانند.)') },
			{ tex: '\\Z\\colon', say: t('Z such that', 'زِد که'), mean: t('The integers; the colon reads “such that”.', 'عددهای صحیح؛ دونقطه را «که» یا «به‌طوری که» می‌خوانند.') },
			{ tex: 'x+y=0', say: t('x plus y equals zero', 'ایکس به‌علاوهٔ ایگرگ می‌شود صفر'), mean: t('The property \\(y\\) must have. Here \\(y=-x\\) works, so the statement is true.', 'ویژگی‌ای که \\(y\\) باید داشته باشد. اینجا \\(y=-x\\) جواب می‌دهد، پس گزاره درست است.') }
		],
		gloss: t('Every integer has a partner that adds up with it to zero. (True: take \\(y=-x\\).)', 'هر عدد صحیح جفتی دارد که جمعِ آن دو صفر می‌شود. (درست است: \\(y=-x\\) را بردارید.)')
	},
	{
		id: 'kernel',
		label: t('A kernel', 'یک هسته'),
		template: '@0 @1 @2 @3 @4 @5 @6 @7 @8 @9',
		tokens: [
			{ tex: '\\ker', say: t('the kernel of', 'هستهٔ'), mean: t('The **kernel** of a map: what it sends to zero.', '**هستهٔ** یک نگاشت: همهٔ چیزهایی که به صفر می‌فرستد.'), where: 'foundations/groups' },
			{ tex: '\\varphi', say: t('phi', 'فی'), mean: t('A Greek letter phi naming a **map** (Greek letters often name maps).', 'حرف یونانیِ فی که اینجا اسمِ یک **نگاشت** است (اسمِ نگاشت‌ها را خیلی وقت‌ها حرف یونانی می‌گذارند).') },
			{ tex: '=', say: t('is', 'می‌شود'), mean: t('Here, as often, “is by definition”.', 'اینجا هم، مثل خیلی جاها، یعنی «طبق تعریف برابر است با».') },
			{ tex: '\\{', say: t('the set of all', 'مجموعهٔ همهٔ'), mean: t('Opens a set.', 'یک مجموعه شروع می‌شود.') },
			{ tex: 'g', say: t('g', 'جی‌هایِ'), mean: t('A typical element.', 'یک عضوِ نمونه.') },
			{ tex: '\\in', say: t('in', 'عضوِ'), mean: t('**Is an element of**.', '**عضوِ … است**. («متعلق است به» هم می‌خوانند.)') },
			{ tex: 'G', say: t('G', 'جیِ بزرگ'), mean: t('A **group** \\(G\\), the domain of \\(\\varphi\\).', 'یک **گروه** به اسمِ \\(G\\)، که دامنهٔ \\(\\varphi\\) است. (می‌گویند «جیِ بزرگ» تا با آن یکی «جی» قاطی نشود.)'), where: 'foundations/groups' },
			{ tex: '\\mid', say: t('such that', 'که'), mean: t('“Such that.”', '«که» یا «به‌طوری که».') },
			{ tex: '\\varphi(g)=0', say: t('phi of g is zero', 'فیِ جی می‌شود صفر'), mean: t('The condition: \\(\\varphi\\) sends \\(g\\) to zero.', 'شرط: \\(\\varphi\\) عضوِ \\(g\\) را به صفر می‌فرستد.') },
			{ tex: '\\}', say: '', mean: t('Closes the set. It is not read aloud.', 'مجموعه تمام شد. این را نمی‌خوانند.') }
		],
		gloss: t('The kernel of \\(\\varphi\\) is the set of all elements \\(g\\) of \\(G\\) that \\(\\varphi\\) sends to zero.', 'هستهٔ \\(\\varphi\\) مجموعهٔ همهٔ آن عضوهای \\(G\\) است که \\(\\varphi\\) به صفر می‌فرستد.')
	}
];
