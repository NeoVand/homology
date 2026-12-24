// Candidate (set, operation) pairs for the "Group or impostor?" figure.
// Each verdict is written out by hand (and checked in groups.test.ts against
// brute force on finite sets or samples); `why` may contain \( … \) math.
import { t } from '$lib/i18n';
import { compose, D3 } from './d3';

export interface Verdict {
	/** true = holds, false = fails, null = does not even make sense */
	ok: boolean | null;
	why: string;
}

export interface Candidate {
	id: string;
	/** TeX for the set and the operation, e.g. "\\Z" and "+" */
	set: string;
	op: string;
	/** a short name in words */
	name: string;
	/** sample elements the reader can pick for the test bench */
	sample: number[];
	apply: (a: number, b: number) => number;
	inSet: (x: number) => boolean;
	/** TeX for one value */
	fmt: (x: number) => string;
	closure: Verdict;
	assoc: Verdict;
	identity: Verdict;
	inverses: Verdict;
	abelian: boolean | null;
	note: string;
}

const tol = (x: number, y: number) => Math.abs(x - y) < 1e-9;
const isInt = (x: number) => Number.isInteger(x);
const fmtNum = (x: number) => {
	if (isInt(x)) return x < 0 ? '-' + Math.abs(x) : String(x);
	const s = (Math.round(x * 1000) / 1000).toString();
	return s.startsWith('-') ? '-' + s.slice(1) : s;
};
const m = (a: number, n: number) => ((a % n) + n) % n;

/** a verdict whose reason answers in the language of the page */
const v = (ok: boolean | null, en: string, fa: string): Verdict => ({
	ok,
	get why() {
		return t(en, fa);
	}
});

export const candidates: Candidate[] = [
	{
		id: 'Z+',
		set: '\\Z',
		op: '+',
		get name() {
			return t('the integers under addition', 'عددهای صحیح با عمل جمع');
		},
		sample: [-7, -3, -1, 0, 1, 2, 5, 8],
		apply: (a, b) => a + b,
		inSet: isInt,
		fmt: fmtNum,
		closure: v(true, 'The sum of two integers is an integer.', 'حاصل‌جمع دو عدد صحیح عددی صحیح است.'),
		assoc: v(true, 'Brackets never matter when adding: \\((a+b)+c = a+(b+c)\\).', 'در جمع، جای پرانتزها هیچ‌وقت اهمیتی ندارد: \\((a+b)+c = a+(b+c)\\).'),
		identity: v(true, '\\(0\\) does nothing: \\(a + 0 = 0 + a = a\\).', '\\(0\\) هیچ کاری نمی‌کند: \\(a + 0 = 0 + a = a\\).'),
		inverses: v(true, 'The inverse of \\(a\\) is \\(-a\\), because \\(a + (-a) = 0\\).', 'وارونِ \\(a\\) عدد \\(-a\\) است، چون \\(a + (-a) = 0\\).'),
		abelian: true,
		get note() {
			return t('The most important group in this book.', 'مهم‌ترین گروه این کتاب.');
		}
	},
	{
		id: 'N+',
		set: '\\N',
		op: '+',
		get name() {
			return t('the natural numbers 0, 1, 2, … under addition', 'عددهای طبیعیِ ۰، ۱، ۲، … با عمل جمع');
		},
		sample: [0, 1, 2, 3, 5, 8],
		apply: (a, b) => a + b,
		inSet: (x) => isInt(x) && x >= 0,
		fmt: fmtNum,
		closure: v(true, 'Adding two natural numbers gives a natural number.', 'حاصل‌جمع دو عدد طبیعی عددی طبیعی است.'),
		assoc: v(true, 'Addition of numbers is always associative.', 'جمع عددها همیشه شرکت‌پذیر است.'),
		identity: v(true, '\\(0\\) is a natural number, and \\(a + 0 = a\\).', '\\(0\\) عددی طبیعی است و \\(a + 0 = a\\).'),
		inverses: v(false, 'Solving \\(3 + x = 0\\) needs \\(x = -3\\), which is not a natural number. Only \\(0\\) has an inverse.', 'جواب معادلهٔ \\(3 + x = 0\\) عدد \\(x = -3\\) است که طبیعی نیست. فقط \\(0\\) وارون دارد.'),
		abelian: true,
		get note() {
			return t('Counting without debts: you can add, but you cannot undo.', 'شمردن بدون بدهی: می‌توانید جمع کنید، اما نمی‌توانید کارتان را پس بگیرید.');
		}
	},
	{
		id: 'Z-',
		set: '\\Z',
		op: '-',
		get name() {
			return t('the integers under subtraction', 'عددهای صحیح با عمل تفریق');
		},
		sample: [-4, -1, 0, 1, 2, 3, 5],
		apply: (a, b) => a - b,
		inSet: isInt,
		fmt: fmtNum,
		closure: v(true, 'The difference of two integers is an integer.', 'تفاضل دو عدد صحیح عددی صحیح است.'),
		assoc: v(false, '\\((5-3)-1 = 1\\) but \\(5-(3-1) = 3\\): the brackets matter.', '\\((5-3)-1 = 1\\) ولی \\(5-(3-1) = 3\\): جای پرانتزها اهمیت دارد.'),
		identity: v(false, '\\(a - 0 = a\\), but \\(0 - a = -a\\), which is not \\(a\\) (unless \\(a = 0\\)). No element does nothing on both sides.', '\\(a - 0 = a\\)، ولی \\(0 - a = -a\\) که با \\(a\\) برابر نیست (مگر وقتی \\(a = 0\\)). هیچ عضوی از هر دو طرف بی‌اثر نیست.'),
		inverses: v(null, 'With no identity element, “inverse” has nothing to mean.', 'وقتی عضو همانی در کار نیست، «وارون» معنایی ندارد.'),
		abelian: false,
		get note() {
			return t('Subtraction is better seen as adding an inverse: \\(a - b = a + (-b)\\).', 'بهتر است تفریق را جمع کردن با وارون ببینیم: \\(a - b = a + (-b)\\).');
		}
	},
	{
		id: 'R+',
		set: '\\R',
		op: '+',
		get name() {
			return t('the real numbers under addition', 'عددهای حقیقی با عمل جمع');
		},
		sample: [-2.5, -1, -0.25, 0, 0.5, 1, 1.75, 3],
		apply: (a, b) => a + b,
		inSet: () => true,
		fmt: fmtNum,
		closure: v(true, 'The sum of two real numbers is a real number.', 'حاصل‌جمع دو عدد حقیقی عددی حقیقی است.'),
		assoc: v(true, 'Addition is associative.', 'جمع شرکت‌پذیر است.'),
		identity: v(true, 'The number \\(0\\) does nothing.', 'عدد \\(0\\) هیچ کاری نمی‌کند.'),
		inverses: v(true, 'The inverse of \\(a\\) is \\(-a\\).', 'وارونِ \\(a\\) عدد \\(-a\\) است.'),
		abelian: true,
		get note() {
			return t('A continuous cousin of \\(\\Z\\): it will reappear wrapped around a circle.', 'خویشاوندِ پیوستهٔ \\(\\Z\\): بعدتر آن را پیچیده به دور یک دایره دوباره می‌بینیم.');
		}
	},
	{
		id: 'Rx',
		set: '\\R',
		op: '\\times',
		get name() {
			return t('the real numbers under multiplication', 'عددهای حقیقی با عمل ضرب');
		},
		sample: [-2, -0.5, 0, 0.5, 1, 2, 3],
		apply: (a, b) => a * b,
		inSet: () => true,
		fmt: fmtNum,
		closure: v(true, 'The product of two real numbers is a real number.', 'حاصل‌ضرب دو عدد حقیقی عددی حقیقی است.'),
		assoc: v(true, 'Multiplication is associative: \\((ab)c = a(bc)\\).', 'ضرب شرکت‌پذیر است: \\((ab)c = a(bc)\\).'),
		identity: v(true, 'The number \\(1\\) does nothing: \\(1 \\cdot a = a \\cdot 1 = a\\).', 'عدد \\(1\\) هیچ کاری نمی‌کند: \\(1 \\cdot a = a \\cdot 1 = a\\).'),
		inverses: v(false, '\\(0 \\cdot x = 0\\) for every \\(x\\), never \\(1\\): zero has no inverse.', 'برای هر \\(x\\) داریم \\(0 \\cdot x = 0\\)، نه \\(1\\): صفر وارون ندارد.'),
		abelian: true,
		get note() {
			return t('One bad element spoils it. Remove it and see what happens.', 'یک عضو ناجور کار را خراب می‌کند. آن را بردارید و ببینید چه می‌شود.');
		}
	},
	{
		id: 'R*x',
		set: '\\R \\setminus \\{0\\}',
		op: '\\times',
		get name() {
			return t('the nonzero real numbers under multiplication', 'عددهای حقیقیِ ناصفر با عمل ضرب');
		},
		sample: [-2, -0.5, 0.25, 0.5, 1, 2, 4],
		apply: (a, b) => a * b,
		inSet: (x) => x !== 0,
		fmt: fmtNum,
		closure: v(true, 'A product of two nonzero numbers is never zero.', 'حاصل‌ضرب دو عدد ناصفر هیچ‌وقت صفر نمی‌شود.'),
		assoc: v(true, 'Multiplication is associative.', 'ضرب شرکت‌پذیر است.'),
		identity: v(true, 'The number \\(1\\) does nothing.', 'عدد \\(1\\) هیچ کاری نمی‌کند.'),
		inverses: v(true, 'The inverse of \\(a\\) is \\(1/a\\), which is nonzero.', 'وارونِ \\(a\\) عدد \\(1/a\\) است که صفر نیست.'),
		abelian: true,
		get note() {
			return t('Same numbers, different operation, different group.', 'همان عددها، عملی دیگر، گروهی دیگر.');
		}
	},
	{
		id: 'odd+',
		get set() {
			return t('\\text{odd integers}', '\\text{عددهای فرد}');
		},
		op: '+',
		get name() {
			return t('the odd integers under addition', 'عددهای صحیحِ فرد با عمل جمع');
		},
		sample: [-5, -3, -1, 1, 3, 5, 7],
		apply: (a, b) => a + b,
		inSet: (x) => isInt(x) && m(x, 2) === 1,
		fmt: fmtNum,
		closure: v(false, '\\(3 + 5 = 8\\) is even: adding two odd numbers leaves the set.', '\\(3 + 5 = 8\\) زوج است: جمع دو عدد فرد از مجموعه بیرون می‌افتد.'),
		assoc: v(true, 'Addition is associative (whenever the sums make sense).', 'جمع شرکت‌پذیر است (هرجا که حاصل‌جمع‌ها معنا داشته باشند).'),
		identity: v(false, 'The only number that does nothing under \\(+\\) is \\(0\\), and \\(0\\) is not odd.', 'تنها عددی که در جمع هیچ کاری نمی‌کند \\(0\\) است، و \\(0\\) فرد نیست.'),
		inverses: v(null, 'With no identity element, “inverse” has nothing to mean.', 'وقتی عضو همانی در کار نیست، «وارون» معنایی ندارد.'),
		abelian: true,
		get note() {
			return t('Compare the even integers, which do form a group.', 'با عددهای زوج مقایسه کنید: آن‌ها واقعاً گروه می‌سازند.');
		}
	},
	{
		id: 'pm1',
		set: '\\{+1, -1\\}',
		op: '\\times',
		get name() {
			return t('the two signs under multiplication', 'دو علامت مثبت و منفی با عمل ضرب');
		},
		sample: [1, -1],
		apply: (a, b) => a * b,
		inSet: (x) => x === 1 || x === -1,
		fmt: (x) => (x === 1 ? '+1' : '-1'),
		closure: v(true, 'All four products are \\(\\pm 1\\).', 'هر چهار حاصل‌ضرب \\(\\pm 1\\) می‌شوند.'),
		assoc: v(true, 'Multiplication is associative.', 'ضرب شرکت‌پذیر است.'),
		identity: v(true, 'The sign \\(+1\\) does nothing.', 'علامت \\(+1\\) هیچ کاری نمی‌کند.'),
		inverses: v(true, 'Each sign is its own inverse: \\((-1)(-1) = +1\\).', 'هر علامت وارونِ خودش است: \\((-1)(-1) = +1\\).'),
		abelian: true,
		get note() {
			return t('Two elements. Its table has the same pattern as \\(\\Z/2\\).', 'دو عضو دارد و الگوی جدولش همان الگوی \\(\\Z/2\\) است.');
		}
	},
	{
		id: 'Z6+',
		set: '\\Z/6',
		op: '+',
		get name() {
			return t('the integers mod 6 under addition', 'عددهای صحیح به پیمانهٔ ۶ با عمل جمع');
		},
		sample: [0, 1, 2, 3, 4, 5],
		apply: (a, b) => m(a + b, 6),
		inSet: (x) => isInt(x) && x >= 0 && x < 6,
		fmt: fmtNum,
		closure: v(true, 'Clock addition never leaves the clock.', 'جمع ساعتی هیچ‌وقت از ساعت بیرون نمی‌رود.'),
		assoc: v(true, 'It is inherited from ordinary addition: add, then reduce.', 'این را از جمع معمولی به ارث برده است: اول جمع کنید، بعد به پیمانهٔ ۶ ساده کنید.'),
		identity: v(true, 'The number \\(0\\) does nothing.', 'عدد \\(0\\) هیچ کاری نمی‌کند.'),
		inverses: v(true, 'The inverse of \\(a\\) is \\(6 - a\\) (and \\(0\\) is its own inverse).', 'وارونِ \\(a\\) عدد \\(6 - a\\) است (و \\(0\\) وارونِ خودش است).'),
		abelian: true,
		get note() {
			return t('A finite group: six elements.', 'گروهی متناهی، با شش عضو.');
		}
	},
	{
		id: 'Z6x',
		set: '\\Z/6 \\setminus \\{0\\}',
		op: '\\times',
		get name() {
			return t('the nonzero integers mod 6 under multiplication', 'عددهای صحیحِ ناصفر به پیمانهٔ ۶ با عمل ضرب');
		},
		sample: [1, 2, 3, 4, 5],
		apply: (a, b) => m(a * b, 6),
		inSet: (x) => isInt(x) && x >= 1 && x < 6,
		fmt: fmtNum,
		closure: v(false, '\\(2 \\cdot 3 = 6 = 0\\) in \\(\\Z/6\\), and \\(0\\) has been removed.', 'در \\(\\Z/6\\) داریم \\(2 \\cdot 3 = 6 = 0\\)، و \\(0\\) را کنار گذاشته‌ایم.'),
		assoc: v(true, 'Inherited from ordinary multiplication.', 'از ضرب معمولی به ارث رسیده است.'),
		identity: v(true, 'The number \\(1\\) does nothing.', 'عدد \\(1\\) هیچ کاری نمی‌کند.'),
		inverses: v(false, '\\(2 \\cdot x\\) is always \\(0\\), \\(2\\) or \\(4\\) in \\(\\Z/6\\), never \\(1\\): \\(2\\) has no inverse.', 'در \\(\\Z/6\\) حاصلِ \\(2 \\cdot x\\) همیشه \\(0\\) یا \\(2\\) یا \\(4\\) است و هیچ‌وقت \\(1\\) نمی‌شود: \\(2\\) وارون ندارد.'),
		abelian: true,
		get note() {
			return t('Compare with \\(\\Z/5 \\setminus \\{0\\}\\): \\(5\\) is prime, \\(6\\) is not.', 'با \\(\\Z/5 \\setminus \\{0\\}\\) مقایسه کنید: \\(5\\) اول است و \\(6\\) نیست.');
		}
	},
	{
		id: 'Z5x',
		set: '\\Z/5 \\setminus \\{0\\}',
		op: '\\times',
		get name() {
			return t('the nonzero integers mod 5 under multiplication', 'عددهای صحیحِ ناصفر به پیمانهٔ ۵ با عمل ضرب');
		},
		sample: [1, 2, 3, 4],
		apply: (a, b) => m(a * b, 5),
		inSet: (x) => isInt(x) && x >= 1 && x < 5,
		fmt: fmtNum,
		closure: v(true, '5 is prime, so a product of numbers not divisible by 5 is not divisible by 5.', '۵ اول است، پس اگر دو عدد بر ۵ بخش‌پذیر نباشند، حاصل‌ضربشان هم بر ۵ بخش‌پذیر نیست.'),
		assoc: v(true, 'Inherited from ordinary multiplication.', 'از ضرب معمولی به ارث رسیده است.'),
		identity: v(true, 'The number \\(1\\) does nothing.', 'عدد \\(1\\) هیچ کاری نمی‌کند.'),
		inverses: v(true, '\\(1\\cdot 1 = 1\\), \\(2 \\cdot 3 = 6 = 1\\), \\(4 \\cdot 4 = 16 = 1\\).', '\\(1\\cdot 1 = 1\\) و \\(2 \\cdot 3 = 6 = 1\\) و \\(4 \\cdot 4 = 16 = 1\\).'),
		abelian: true,
		get note() {
			return t('A group of four elements: the powers of 2 are 2, 4, 3, 1.', 'گروهی با چهار عضو: توان‌های ۲ به‌ترتیب ۲ و ۴ و ۳ و ۱ هستند.');
		}
	},
	{
		id: 'Zx',
		set: '\\Z',
		op: '\\times',
		get name() {
			return t('the integers under multiplication', 'عددهای صحیح با عمل ضرب');
		},
		sample: [-3, -1, 0, 1, 2, 3],
		apply: (a, b) => a * b,
		inSet: isInt,
		fmt: fmtNum,
		closure: v(true, 'The product of two integers is an integer.', 'حاصل‌ضرب دو عدد صحیح عددی صحیح است.'),
		assoc: v(true, 'Multiplication is associative.', 'ضرب شرکت‌پذیر است.'),
		identity: v(true, 'The number \\(1\\) does nothing.', 'عدد \\(1\\) هیچ کاری نمی‌کند.'),
		inverses: v(false, '\\(2 \\cdot x = 1\\) needs \\(x = \\tfrac12\\), which is not an integer.', 'برای \\(2 \\cdot x = 1\\) باید \\(x = \\tfrac12\\) باشد که صحیح نیست.'),
		abelian: true,
		get note() {
			return t('Only \\(1\\) and \\(-1\\) have inverses.', 'فقط \\(1\\) و \\(-1\\) وارون دارند.');
		}
	},
	{
		id: 'sq',
		get set() {
			return t('\\text{rotations of a square}', '\\text{چرخش‌های مربع}');
		},
		op: '\\circ',
		get name() {
			return t('turning a square by multiples of 90°', 'چرخاندن مربع به اندازهٔ مضرب‌های ۹۰ درجه');
		},
		sample: [0, 90, 180, 270],
		apply: (a, b) => m(a + b, 360),
		inSet: (x) => [0, 90, 180, 270].includes(x),
		fmt: (x) => `${x}^\\circ`,
		closure: v(true, 'Two quarter-turn multiples add up to a quarter-turn multiple (counting 360° as 0°).', 'جمع دو مضربِ ربع‌دور باز مضربی از ربع‌دور است (۳۶۰ درجه را ۰ می‌شماریم).'),
		assoc: v(true, 'Composing moves is always associative (it is composition of functions).', 'ترکیب حرکت‌ها همیشه شرکت‌پذیر است (چون ترکیب تابع‌هاست).'),
		identity: v(true, 'The rotation by \\(0^\\circ\\) does nothing.', 'چرخش به اندازهٔ \\(0^\\circ\\) هیچ کاری نمی‌کند.'),
		inverses: v(true, 'Undo a turn by turning back: \\(90^\\circ\\) is undone by \\(270^\\circ\\).', 'هر چرخش را با برگرداندنش خنثی کنید: \\(270^\\circ\\) چرخشِ \\(90^\\circ\\) را خنثی می‌کند.'),
		abelian: true,
		get note() {
			return t('Its table has exactly the pattern of \\(\\Z/4\\).', 'الگوی جدولش درست همان الگوی \\(\\Z/4\\) است.');
		}
	},
	{
		id: 'D3',
		set: 'D_3',
		op: '\\circ',
		get name() {
			return t('the six symmetries of a triangle', 'شش تقارن مثلث');
		},
		sample: [0, 1, 2, 3, 4, 5],
		apply: (a, b) => compose(a, b),
		inSet: (x) => isInt(x) && x >= 0 && x < 6,
		fmt: (x) => D3[x].tex,
		closure: v(true, 'Doing one symmetry and then another leaves the triangle in its slot.', 'اگر یک تقارن را انجام دهید و بعد یکی دیگر را، مثلث باز سر جایش در قالب است.'),
		assoc: v(true, 'Composition of moves (functions) is associative.', 'ترکیب حرکت‌ها (یعنی تابع‌ها) شرکت‌پذیر است.'),
		identity: v(true, 'The do-nothing move \\(e\\).', 'حرکتِ «هیچ کاری نکن»، یعنی \\(e\\).'),
		inverses: v(true, 'Rotations are undone by rotating back; each flip undoes itself.', 'هر چرخش با چرخاندن در جهت عکس خنثی می‌شود؛ هر پشت‌ورو کردن هم خودش را خنثی می‌کند.'),
		abelian: false,
		get note() {
			return t('Try \\(a = r\\), \\(b = f_1\\) on the test bench.', 'روی میز آزمایش \\(a = r\\) و \\(b = f_1\\) را امتحان کنید.');
		}
	}
];

export const sameValue = tol;
