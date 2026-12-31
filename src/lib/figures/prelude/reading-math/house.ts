// The house of nine windows (from the seventh film): the definition of homology, symbol by symbol. Behind every window there is a meaning, and people
// have been building on it for four hundred years. Each window answers two questions: what is your name, and what kind of thing are you?
import { t } from '$lib/i18n';

export interface Room {
	tex: string;
	/** how to say it: a phrase of the spoken sentence */
	say: string;
	kind: string;
	year: string;
	/** who put in the window */
	who: string;
	/** may contain \( \) math */
	mean: string;
	/** chapter id where it is explained */
	where?: string;
	/** how wide its place in the row is, in units of a house that is 760 wide */
	w: number;
	/** a word that one can name now, but not yet calculate with: its light is still weak */
	weak?: boolean;
}

export const rooms = (): Room[] => [
	{
		tex: 'H',
		say: t('H', 'اچ'),
		kind: t('a name', 'یک اسم'),
		year: '1895',
		who: t('Henri Poincaré', 'آنری پوانکاره'),
		mean: t('The first letter of **homology**, a word that Poincaré brought into topology. It takes a shape and tells you something about it that you can calculate with.', 'حرف اولِ **همولوژی** (Homology)، کلمه‌ای که پوانکاره به توپولوژی آورد. شکلی را می‌گیرد و دربارهٔ آن چیزی می‌گوید که می‌شود با آن حساب کرد.'),
		where: 'homology/homology-groups',
		w: 82
	},
	{
		tex: 'n',
		say: t('n', 'اِنِ'),
		kind: t('a number', 'یک عدد'),
		year: '1591',
		who: t('François Viète: letters for numbers', 'فرانسوا ویِت: حرف به‌جای عدد'),
		mean: t('It counts something: \\(1, 2, 3, \\dots\\) (what a natural number is, we shall say in 1.1). Here it says which dimension we are asking about, and you may choose it. Make it small: take \\(1\\).', 'چیزی را می‌شمارد: \\(1, 2, 3, \\dots\\) (اینکه عدد طبیعی دقیقاً چیست می‌ماند برای فصلِ ۱.۱). اینجا می‌گوید دربارهٔ کدام بُعد سؤال می‌کنیم، و انتخابش با شماست. کوچکش کنید: بگیرید \\(1\\).'),
		w: 54
	},
	{
		tex: '(X)',
		say: t('of X', 'ایکس'),
		kind: t('a shape', 'یک شکل'),
		year: '1637',
		who: t('René Descartes: the last letters of the alphabet', 'رنه دکارت: آخرین حرف‌های الفبا'),
		mean: t('Any shape you like. Let us take a torus. Then this is the homology of our torus.', 'هر شکلی که دوست دارید. بیایید چنبره را برداریم. پس این می‌شود همولوژیِ چنبرهٔ ما.'),
		where: 'topology/spaces',
		w: 90
	},
	{
		tex: '=',
		say: t('is', 'می‌شود'),
		kind: t('the verb', 'فعلِ جمله'),
		year: '1557',
		who: t('Robert Recorde', 'رابرت رکورد'),
		mean: t('This is the door. Before it stands a new name, behind it what the name stands for. So the whole line is a definition. It claims nothing, it only says what we are going to call something, and so there is nothing here that you have to believe.', 'این درِ خانه است. قبلش یک اسمِ تازه نوشته‌اند و بعدش چیزی را که آن اسم رویش است. پس کلِ این خط یک تعریف است. ادعایی نمی‌کند، فقط می‌گوید از این به بعد به چه چیزی چه می‌گوییم؛ پس اینجا چیزی نیست که لازم باشد باورش کنید.'),
		w: 98
	},
	{
		tex: '\\ker',
		say: t('the kernel of', 'هستهٔ'),
		kind: t('a collection', 'یک مجموعه'),
		year: '1931',
		who: t('Lev Pontryagin used the word', 'لِو پونتریاگین این کلمه را به کار برد'),
		mean: t('Short for **kernel**: everything that you can put into the rule “take the boundary” and get nothing. A walk round the pond, for example. It comes back to where it started, so it has no ends, and its boundary is nothing.', 'کوتاه‌شدهٔ kernel، یعنی **هسته**: همهٔ چیزهایی که به قاعدهٔ «مرزش را بگیر» می‌دهید و هیچ چیز پس نمی‌گیرید. مثلاً یک دور دورِ برکه. به همان‌جایی برمی‌گردد که شروع شده بود، پس سرِ آزاد ندارد و مرزش هیچ است.'),
		where: 'foundations/groups',
		w: 92,
		weak: true
	},
	{
		tex: '\\partial_n',
		say: t('boundary n,', 'مرزِ اِن،'),
		kind: t('a rule', 'یک قاعده'),
		year: '1770',
		who: t('the Marquis de Condorcet, for a derivative', 'مارکی دو کُندورسه، برای مشتق'),
		mean: t('The six that has fallen over is really a round d. Read it as **boundary**. Give this rule a piece of a shape, and it gives you the edge of that piece: a triangle goes in, and its three sides come out.', 'این شِشِ واژگون در واقع یک d گِرد است. اینجا می‌خوانیمش **مرز**. به این قاعده تکه‌ای از یک شکل بدهید تا لبهٔ آن تکه را پس بدهد: مثلث می‌رود تو، سه ضلعش می‌آید بیرون.'),
		where: 'homology/chains',
		w: 84
	},
	{
		tex: '/',
		say: t('modulo', 'به پیمانهٔ'),
		kind: t('an agreement', 'یک قرار'),
		year: '1801',
		who: t('Carl Friedrich Gauss: modulo', 'کارل فریدریش گاوس: به پیمانهٔ'),
		mean: t('An old friend. Two days of the week counted as the same if they were whole weeks apart. Here, two walks count as the same if they differ only by the edge of something.', 'یک آشنای قدیمی. دو روز را یکی حساب می‌کردیم اگر فاصله‌شان چند هفتهٔ کامل بود. اینجا دو راه را یکی حساب می‌کنیم اگر فرقشان فقط لبهٔ یک چیزی باشد.'),
		where: 'foundations/equivalence',
		w: 52
	},
	{
		tex: '\\im',
		say: t('the image of', 'نگارهٔ'),
		kind: t('a collection', 'یک مجموعه'),
		year: '1956',
		who: t('beside the kernel in the book of Henri Cartan and Samuel Eilenberg', 'کنارِ هسته در کتابِ آنری کارتان و ساموئل آیلنبرگ'),
		mean: t('Short for **image**: everything that can come out of the rule “take the boundary”. Here: every walk that is the edge of something.', 'کوتاه‌شدهٔ image، یعنی **نگاره**: همهٔ چیزهایی که ممکن است از قاعدهٔ «مرزش را بگیر» بیرون بیاید. اینجا یعنی همهٔ راه‌هایی که لبهٔ چیزی هستند.'),
		where: 'foundations/groups',
		w: 86,
		weak: true
	},
	{
		tex: '\\partial_{n+1}',
		say: t('boundary n plus one.', 'مرزِ اِن به‌علاوهٔ یک.'),
		kind: t('a rule', 'یک قاعده'),
		year: '1770',
		who: t('the same symbol once more', 'باز همان نماد'),
		mean: t('The same rule, one dimension up. It takes pieces with one dimension more, patches of a surface when \\(n = 1\\), and gives you their edges.', 'همان قاعده، یک بُعد بالاتر. تکه‌هایی را می‌گیرد که یک بُعد بیشتر دارند (وقتی \\(n = 1\\) باشد، وصله‌هایی از یک سطح) و لبه‌شان را پس می‌دهد.'),
		where: 'homology/chains',
		w: 106
	}
];
