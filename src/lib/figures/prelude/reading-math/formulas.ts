// Data for the formula decoder (the definition of homology is not among them: it has a figure of its own, house.ts). Each formula is a TeX template whose @i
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
