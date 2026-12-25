// The letters and the words behind them: which word each symbol is short for.
// An English reader hears most of these words in the letter itself, a Persian
// reader does not, so the notation page lists them all.

import { t } from '$lib/i18n';

export interface Letter {
	tex: string;
	/** the word, and how many of its first letters the symbol keeps */
	word: string;
	keep: number;
	/** the language of the word */
	lang: 'en' | 'de' | 'fr' | 'name';
	/** what the symbol stands for; may hold inline math \( … \) */
	readonly means: string;
	chapter: string;
}

export interface LetterGroup {
	readonly title: string;
	letters: Letter[];
}

type Entry = [tex: string, word: string, keep: number, lang: Letter['lang'], en: string, fa: string, chapter: string];

const group = (en: string, fa: string, entries: Entry[]): LetterGroup => ({
	get title() {
		return t(en, fa);
	},
	letters: entries.map(([tex, word, keep, lang, e, f, chapter]) => ({
		tex,
		word,
		keep,
		lang,
		get means() {
			return t(e, f);
		},
		chapter
	}))
});

export const letters: LetterGroup[] = [
	group('Numbers', 'عددها', [
		['\\N', 'natural', 1, 'en', 'the natural numbers', '«طبیعی»: عددهای طبیعی', 'foundations/sets-and-functions'],
		['\\Z', 'Zahlen', 1, 'de', 'German for “numbers”: the integers', '«عددها»، به آلمانی: عددهای صحیح', 'foundations/sets-and-functions'],
		['\\Q', 'quotient', 1, 'en', 'the rational numbers, which are quotients', '«خارج‌قسمت»: عددهای گویا', 'foundations/sets-and-functions'],
		['\\R', 'real', 1, 'en', 'the real numbers', '«حقیقی»: عددهای حقیقی', 'foundations/sets-and-functions'],
		['\\C', 'complex', 1, 'en', 'the complex numbers', '«مختلط»: عددهای مختلط', 'homology/exact-sequences']
	]),
	group('Sets and functions', 'مجموعه‌ها و تابع‌ها', [
		['P', 'proposition', 1, 'en', 'a statement; \\(Q\\) is the next letter', '«گزاره»؛ \\(Q\\) هم حرفِ بعدی است', 'prelude/reading-math'],
		['I', 'interval', 1, 'en', 'the unit interval \\([0,1]\\)', '«بازه»: بازهٔ واحد، \\([0,1]\\)', 'foundations/sets-and-functions'],
		['A^c', 'complement', 1, 'en', 'everything outside \\(A\\)', '«متمم»: هرچه بیرونِ \\(A\\) است', 'foundations/sets-and-functions'],
		['f', 'function', 1, 'en', 'a function; \\(g\\) and \\(h\\) are the next letters', '«تابع»؛ \\(g\\) و \\(h\\) هم حرف‌های بعدی‌اند', 'foundations/sets-and-functions'],
		['\\id', 'identity', 2, 'en', 'the function that changes nothing', '«همانی»: تابعی که هیچ‌چیز را عوض نمی‌کند', 'foundations/sets-and-functions'],
		['i', 'inclusion', 1, 'en', 'a smaller set inside a bigger one', '«شمول»: مجموعه‌ای کوچک داخلِ مجموعه‌ای بزرگ‌تر', 'foundations/sets-and-functions'],
		['p', 'projection', 1, 'en', 'one coordinate of a product', '«تصویر»: یکی از مؤلفه‌های حاصل‌ضرب', 'foundations/sets-and-functions']
	]),
	group('Groups', 'گروه‌ها', [
		['r', 'rotation', 1, 'en', 'turning a triangle', '«چرخش»: چرخاندنِ مثلث', 'foundations/groups'],
		['D_3', 'dihedral', 1, 'en', '“two-faced”: turns and flips of a triangle', '«دووجهی»: چرخاندن‌ها و پشت‌ورو کردن‌های مثلث', 'foundations/groups'],
		['S_n', 'symmetric', 1, 'en', 'all rearrangements of \\(n\\) things', '«متقارن»: همهٔ جابه‌جایی‌های \\(n\\) چیز', 'foundations/groups'],
		['\\ker', 'kernel', 3, 'en', 'what a map sends to zero', '«هسته»: هرچه نگاشت به صفر می‌فرستد', 'foundations/groups'],
		['\\im', 'image', 2, 'en', 'what a map reaches', '«نگاره»: هرچه نگاشت به آن می‌رسد', 'foundations/groups']
	]),
	group('Shapes', 'شکل‌ها', [
		['V', 'vertex', 1, 'en', 'the number of corners', '«رأس»: تعداد گوشه‌ها', 'prelude/shape-of-a-question'],
		['E', 'edge', 1, 'en', 'the number of edges', '«یال»: تعداد یال‌ها', 'prelude/shape-of-a-question'],
		['F', 'face', 1, 'en', 'the number of faces', '«وجه»: تعداد وجه‌ها', 'prelude/shape-of-a-question'],
		['S^n', 'sphere', 1, 'en', 'a sphere; \\(S^1\\) is a circle', '«کره»؛ \\(S^1\\) دایره است', 'foundations/sets-and-functions'],
		['T^2', 'torus', 1, 'en', 'the surface of a doughnut', '«چنبره»: پوستهٔ دونات', 'foundations/sets-and-functions'],
		['D^n', 'disk', 1, 'en', 'a disk; \\(D^3\\) is a solid ball', '«قرص»؛ \\(D^3\\) گویِ توپُر است', 'topology/gluing'],
		['B(x,r)', 'ball', 1, 'en', 'all points closer to \\(x\\) than the radius \\(r\\)', '«گوی»: نقطه‌هایی که فاصله‌شان از \\(x\\) کمتر از شعاعِ \\(r\\) است', 'topology/spaces'],
		['d', 'distance', 1, 'en', 'how far apart two points are', '«فاصله»: فاصلهٔ دو نقطه از هم', 'topology/spaces'],
		['\\RP^2', 'projective', 1, 'en', 'the projective plane; \\(\\R\\) is for “real”', '«تصویری»: صفحهٔ تصویری؛ \\(\\R\\) هم یعنی «حقیقی»', 'topology/gluing'],
		['CX', 'cone', 1, 'en', 'the cone on \\(X\\)', '«مخروط»: مخروطِ روی \\(X\\)', 'topology/gluing'],
		['g', 'genus', 1, 'en', 'the number of handles of a surface', '«گونه»: تعداد دسته‌های یک سطح', 'topology/gluing'],
		['\\sigma', 'simplex', 1, 'en', 'sigma, the Greek s: a simplex', '«سادک»؛ سیگما همان حرفِ «اِس» در یونانی است', 'topology/simplicial-complexes']
	]),
	group('Homology and cohomology', 'همولوژی و کوهمولوژی', [
		['H_k', 'homology', 1, 'en', 'the \\(k\\)-dimensional holes', '«همولوژی»: حفره‌های \\(k\\)-بعدی', 'homology/homology-groups'],
		['b_k', 'Betti', 1, 'name', 'Enrico Betti: the number of holes', 'انریکو بتی: تعدادِ حفره‌ها', 'prelude/shape-of-a-question'],
		['C_k', 'chain', 1, 'en', 'sums of \\(k\\)-simplices', '«زنجیر»: جمع‌هایی از \\(k\\)-سادک‌ها', 'homology/chains'],
		['Z_k', 'Zyklus', 1, 'de', 'German for “cycle”: chains without a boundary', '«دور»، به آلمانی: زنجیرهای بی‌مرز', 'homology/homology-groups'],
		['B_k', 'boundary', 1, 'en', 'chains that are the boundary of something', '«مرز»: زنجیرهایی که مرزِ چیزی هستند', 'homology/homology-groups'],
		['[b', 'birth', 1, 'en', 'where a bar begins', '«تولد»: جایی که میلهٔ بارکد شروع می‌شود', 'homology/persistence'],
		['d)', 'death', 1, 'en', 'where a bar ends', '«مرگ»: جایی که میلهٔ بارکد تمام می‌شود', 'homology/persistence'],
		['\\Hom', 'homomorphism', 3, 'en', 'all homomorphisms from one group to another', '«هم‌ریختی»: همهٔ هم‌ریختی‌ها از گروهی به گروهِ دیگر', 'cohomology/cohomology-groups'],
		['\\Ext', 'extension', 3, 'en', 'ways to build a bigger group from two', '«توسیع»: راه‌های ساختنِ گروهی بزرگ‌تر از دو گروه', 'big-picture/homological-algebra'],
		['\\Tor', 'torsion', 3, 'en', 'the torsion of a group', '«تاب»: تابِ گروه‌ها', 'big-picture/homological-algebra'],
		['F(U)', 'faisceau', 1, 'fr', 'French for “sheaf”', '«بافه»، به فرانسوی', 'cohomology/sheaves'],
		['w_1', 'Whitney', 1, 'name', 'Hassler Whitney: the Stiefel–Whitney class', 'هسلر ویتنی: ردهٔ اشتیفل–ویتنی', 'cohomology/characteristic-classes'],
		['c_1', 'Chern', 1, 'name', 'Shiing-Shen Chern: the Chern class', 'شینگ-شن چرن: ردهٔ چرن', 'cohomology/characteristic-classes'],
		['K(X)', 'Klasse', 1, 'de', 'German for “class”: \\(K\\)-theory', '«رده»، به آلمانی: \\(K\\)-نظریه', 'big-picture/horizons']
	])
];
