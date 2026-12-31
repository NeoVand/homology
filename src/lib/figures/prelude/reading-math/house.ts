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
		mean: t('It says which dimension we are asking about, and you may choose it. You know what to do with an \\(n\\): make it small. Take \\(1\\), and it is about walks.', 'می‌گوید دربارهٔ کدام بُعد سؤال می‌کنیم، و انتخابش با شماست. می‌دانید با \\(n\\) چه‌کار کنید: کوچکش کنید. بگیرید \\(1\\)، و حرف می‌شود حرفِ راه‌ها.'),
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
		mean: t('This is the door. Before it stands a new name, behind it what the name stands for. So the whole line is a definition: somebody gives a name to something. You do not have to ask whether it is true, only what it means.', 'این درِ خانه است. قبلش یک اسمِ تازه نوشته‌اند و بعدش چیزی را که آن اسم رویش است. پس کلِ این خط یک تعریف است: کسی روی چیزی اسم می‌گذارد. لازم نیست بپرسید درست است یا نه، فقط بپرسید یعنی چه.'),
		w: 98
	},
	{
		tex: '\\ker',
		say: t('the kernel of', 'هستهٔ'),
		kind: t('a collection', 'یک مجموعه'),
		year: '1931',
		who: t('Lev Pontryagin used the word', 'لِو پونتریاگین این کلمه را به کار برد'),
		mean: t('Short for **kernel**: everything that you can put into the rule and get nothing. The rule is the boundary. Put in a walk, and out come its two ends. But a walk that comes back to where it started has no ends, so it gives nothing. The walks that come back, they are the kernel.', 'کوتاه‌شدهٔ kernel، یعنی **هسته**: همهٔ چیزهایی که به قاعده می‌دهید و هیچ چیز پس نمی‌گیرید. قاعده همان مرز است. راهی به آن بدهید، دو سرش را پس می‌دهد. ولی راهی که به نقطهٔ شروعش برمی‌گردد سر ندارد، پس هیچ چیز پس نمی‌دهد. راه‌هایی که برمی‌گردند، همان هسته‌اند.'),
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
		mean: t('The six that has fallen over is really a d, written quickly and with a round back. Read it as **boundary**. It is a rule: put in a piece of a shape, and out comes its edge. A triangle goes in, and its three sides come out.', 'این شِشِ واژگون در واقع یک d است که تند و با پشتِ گرد نوشته‌اند. بخوانیدش **مرز**. یک قاعده است: تکه‌ای از یک شکل به آن بدهید تا لبه‌اش را پس بدهد. مثلث می‌رود تو، سه ضلعش می‌آید بیرون.'),
		where: 'homology/chains',
		w: 84
	},
	{
		tex: '/',
		say: t('modulo', 'به پیمانهٔ'),
		kind: t('an agreement', 'یک قرار'),
		year: '1801',
		who: t('Carl Friedrich Gauss: modulo', 'کارل فریدریش گاوس: به پیمانهٔ'),
		mean: t('An old friend. Two days of the week count as the same if they are whole weeks apart: the weeks simply do not matter. Here it is the edges of patches that do not matter. Two walks count as the same if they only differ by the edge of a patch.', 'یک آشنای قدیمی. دو روز را یکی حساب می‌کنیم اگر فاصله‌شان چند هفتهٔ کامل باشد: هفته‌ها مهم نیستند. اینجا لبهٔ وصله‌هاست که مهم نیست. دو راه را یکی حساب می‌کنیم اگر فرقشان فقط لبهٔ یک وصله باشد.'),
		where: 'foundations/equivalence',
		w: 52
	},
	{
		tex: '\\im',
		say: t('the image of', 'نگارهٔ'),
		kind: t('a collection', 'یک مجموعه'),
		year: '1956',
		who: t('beside the kernel in the book of Henri Cartan and Samuel Eilenberg', 'کنارِ هسته در کتابِ آنری کارتان و ساموئل آیلنبرگ'),
		mean: t('Short for **image**: everything that ever comes out of the rule. Put in a patch, any patch you like, and out comes the walk around it. These walks, the edges of patches, are the image.', 'کوتاه‌شدهٔ image، یعنی **نگاره**: همهٔ چیزهایی که اصلاً ممکن است از قاعده بیرون بیایند. وصله‌ای به آن بدهید، هر وصله‌ای که خواستید، و راهِ دورش را پس می‌گیرید. این راه‌ها، یعنی لبهٔ وصله‌ها، همان نگاره‌اند.'),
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
		mean: t('The same rule, one dimension up. A patch has one dimension more than a walk, and that is why it says \\(n+1\\) here.', 'همان قاعده، یک بُعد بالاتر. وصله یک بُعد از راه بیشتر دارد، و برای همین اینجا نوشته \\(n+1\\).'),
		where: 'homology/chains',
		w: 106
	}
];
