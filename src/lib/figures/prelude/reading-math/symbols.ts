// The book's symbol dictionary and its Greek letters, with how to say them.

import { t } from '$lib/i18n';

export type Cat = 'logic' | 'sets' | 'maps' | 'same' | 'numbers' | 'later';

export interface Sym {
	tex: string;
	say: string;
	mean: string;
	cat: Cat;
	where?: string;
}

export const categories = (): { value: Cat | 'all'; label: string }[] => [
	{ value: 'all', label: t('All', 'همه') },
	{ value: 'logic', label: t('Logic', 'منطق') },
	{ value: 'sets', label: t('Sets', 'مجموعه‌ها') },
	{ value: 'maps', label: t('Functions', 'تابع‌ها') },
	{ value: 'same', label: t('Sameness', 'یکی بودن') },
	{ value: 'numbers', label: t('Numbers', 'عددها') },
	{ value: 'later', label: t('Coming later', 'برای بعد') }
];

export const symbols = (): Sym[] => [
	{ tex: '\\wedge', say: t('and', 'و'), mean: t('Both statements hold.', 'هر دو گزاره برقرارند.'), cat: 'logic', where: 'prelude/reading-math' },
	{ tex: '\\vee', say: t('or', 'یا'), mean: t('At least one holds (inclusive “or”). Between spaces, the wedge sum \\(X\\vee Y\\) of §2.2.', 'دست‌کم یکی برقرار است («یا»ی غیرانحصاری). بینِ دو فضا، جمع گوه‌ایِ \\(X\\vee Y\\) در §۲.۲.'), cat: 'logic', where: 'prelude/reading-math' },
	{ tex: '\\neg', say: t('not', 'نقیضِ؛ چنین نیست که'), mean: t('The statement fails.', 'گزاره برقرار نیست.'), cat: 'logic', where: 'prelude/reading-math' },
	{ tex: '\\Rightarrow', say: t('implies; if … then', 'نتیجه می‌دهد؛ اگر … آنگاه'), mean: t('A promise: whenever the left holds, so does the right.', 'یک قول: هر وقت سمت چپی برقرار باشد، سمت راستی هم برقرار است.'), cat: 'logic', where: 'prelude/reading-math' },
	{ tex: '\\Longleftrightarrow', say: t('if and only if', 'اگر و تنها اگر'), mean: t('Both directions: the two statements are equivalent.', 'از هر دو طرف: دو گزاره هم‌ارزند.'), cat: 'logic', where: 'prelude/reading-math' },
	{ tex: '\\forall', say: t('for all', 'به‌ازای هر'), mean: t('For every element (an upside-down A).', 'برای هر عضو (یک A وارونه).'), cat: 'logic', where: 'prelude/reading-math' },
	{ tex: '\\exists', say: t('there exists', 'وجود دارد'), mean: t('For at least one element (a backwards E).', 'برای دست‌کم یک عضو (یک E پشت‌ورو).'), cat: 'logic', where: 'prelude/reading-math' },
	{ tex: '\\exists!', say: t('there exists exactly one', 'دقیقاً یکی وجود دارد'), mean: t('One, and only one.', 'یکی هست و بیشتر از یکی نیست.'), cat: 'logic', where: 'prelude/reading-math' },
	{ tex: '\\blacksquare', say: t('(end of proof)', '(پایان اثبات)'), mean: t('The proof is finished. Also written □ or “QED”.', 'اثبات تمام شد. به‌جایش □ یا «QED» هم می‌نویسند.'), cat: 'logic', where: 'prelude/reading-math' },
	{ tex: '\\in', say: t('is an element of; in', 'عضوِ … است؛ متعلق است به'), mean: t('\\(x\\in X\\): \\(x\\) is one of the things in \\(X\\).', '\\(x\\in X\\) یعنی \\(x\\) یکی از چیزهای داخلِ \\(X\\) است.'), cat: 'sets', where: 'foundations/sets-and-functions' },
	{ tex: '\\notin', say: t('is not in', 'عضوِ … نیست'), mean: t('Not an element.', 'عضو نیست.'), cat: 'sets', where: 'foundations/sets-and-functions' },
	{ tex: '\\subseteq', say: t('is a subset of', 'زیرمجموعهٔ … است'), mean: t('Everything in the left is in the right.', 'هرچه در سمت چپی هست در سمت راستی هم هست.'), cat: 'sets', where: 'foundations/sets-and-functions' },
	{ tex: '\\varnothing', say: t('the empty set', 'مجموعهٔ تهی'), mean: t('The set with no elements.', 'مجموعه‌ای که هیچ عضوی ندارد.'), cat: 'sets', where: 'foundations/sets-and-functions' },
	{ tex: '\\cup', say: t('union', 'اجتماع'), mean: t('Everything in either set.', 'هرچه دست‌کم در یکی از دو مجموعه هست.'), cat: 'sets', where: 'foundations/sets-and-functions' },
	{ tex: '\\cap', say: t('intersect', 'اشتراک'), mean: t('What two sets share.', 'هرچه در هر دو مجموعه هست.'), cat: 'sets', where: 'foundations/sets-and-functions' },
	{ tex: '\\setminus', say: t('minus', 'منهای'), mean: t('\\(A\\setminus B\\): \\(A\\) with \\(B\\)’s elements removed.', '\\(A\\setminus B\\) یعنی \\(A\\)، وقتی عضوهای \\(B\\) را از آن برداشته باشیم.'), cat: 'sets', where: 'foundations/sets-and-functions' },
	{ tex: '\\times', say: t('cross', 'ضرب در'), mean: t('Cartesian product: all ordered pairs.', 'حاصل‌ضرب دکارتی: همهٔ زوج‌های مرتب.'), cat: 'sets', where: 'foundations/sets-and-functions' },
	{ tex: '\\{x \\mid P(x)\\}', say: t('the set of x such that P of x', 'مجموعهٔ ایکس‌هایی که پیِ ایکس برایشان برقرار است'), mean: t('Set-builder notation.', 'ساختنِ مجموعه با یک شرط.'), cat: 'sets', where: 'foundations/sets-and-functions' },
	{ tex: '\\lvert X\\rvert', say: t('the size of X', 'تعداد عضوهای ایکس'), mean: t('Number of elements. (If \\(x\\) is a number, \\(\\lvert x\\rvert\\) is its absolute value.)', 'تعداد عضوها. (اگر \\(x\\) عدد باشد، \\(\\lvert x\\rvert\\) قدر مطلقِ آن است.)'), cat: 'sets', where: 'foundations/sets-and-functions' },
	{ tex: 'f\\colon X\\to Y', say: t('f from X to Y', 'اِف از ایکس به ایگرگ'), mean: t('A function with domain \\(X\\), codomain \\(Y\\).', 'تابعی با دامنهٔ \\(X\\) و هم‌دامنهٔ \\(Y\\).'), cat: 'maps', where: 'foundations/sets-and-functions' },
	{ tex: 'x\\mapsto x^2', say: t('x maps to x squared', 'ایکس می‌رود به ایکس به توان دو'), mean: t('Where one element goes.', 'می‌گوید هر عضو به کجا می‌رود.'), cat: 'maps', where: 'foundations/sets-and-functions' },
	{ tex: 'g\\circ f', say: t('g after f', 'جی اُ اِف'), mean: t('Do \\(f\\) first, then \\(g\\).', 'اول \\(f\\)، بعد \\(g\\).'), cat: 'maps', where: 'foundations/sets-and-functions' },
	{ tex: 'f^{-1}(B)', say: t('the preimage of B', 'پیش‌نگارهٔ بی'), mean: t('Everything that lands in \\(B\\). Needs no inverse.', 'هر نقطه‌ای که سر از \\(B\\) درمی‌آورد. لازم نیست تابع وارون داشته باشد.'), cat: 'maps', where: 'foundations/sets-and-functions' },
	{ tex: '\\id_X', say: t('the identity on X', 'همانیِ ایکس'), mean: t('The map that changes nothing.', 'نگاشتی که به هیچ‌چیز دست نمی‌زند.'), cat: 'maps', where: 'foundations/sets-and-functions' },
	{ tex: '\\hookrightarrow', say: t('injects into', 'یک‌به‌یک می‌رود به'), mean: t('An injective map (often an inclusion).', 'یک نگاشتِ یک‌به‌یک (بیشترِ وقت‌ها نگاشت شمول).'), cat: 'maps', where: 'foundations/sets-and-functions' },
	{ tex: '\\twoheadrightarrow', say: t('surjects onto', 'پوشا می‌رود به'), mean: t('A surjective map.', 'یک نگاشتِ پوشا.'), cat: 'maps', where: 'foundations/sets-and-functions' },
	{ tex: '=', say: t('equals', 'مساوی است با؛ می‌شود'), mean: t('Literally the same thing.', 'خودِ همان چیز.'), cat: 'same' },
	{ tex: ':=', say: t('is defined to be', 'طبق تعریف برابر است با'), mean: t('This claims nothing. It gives a name: the left side is a new name for the right side.', 'ادعایی نمی‌کنیم، فقط اسم می‌گذاریم: سمت چپ اسمِ تازهٔ سمت راست است.'), cat: 'same', where: 'prelude/reading-math' },
	{ tex: '\\cong', say: t('is isomorphic (homeomorphic) to', 'یک‌ریخت (همسان‌ریخت) است با'), mean: t('The same structure, via a perfect matching that respects it: isomorphic groups (§1.3), homeomorphic spaces (§2.1).', 'همه‌چیزشان با هم جفت می‌شود و ساختارشان یکی است: گروه‌های یک‌ریخت (§۱.۳)، فضاهای همسان‌ریخت (§۲.۱).'), cat: 'same', where: 'foundations/groups' },
	{ tex: '\\simeq', say: t('is homotopy equivalent to', 'هم‌ارز هموتوپی است با'), mean: t('The same up to continuous deformation.', 'یکی، به شرطی که تغییر شکلِ پیوسته را حساب نکنیم.'), cat: 'same', where: 'topology/homotopy' },
	{ tex: '\\sim', say: t('is equivalent to; twiddle', 'در رابطه است با؛ هم‌ارز است با'), mean: t('Declared the same by a chosen rule (an equivalence relation).', 'قرار گذاشته‌ایم که یکی حسابشان کنیم (یک رابطهٔ هم‌ارزی). اسمِ خودِ علامت تیلداست.'), cat: 'same', where: 'foundations/equivalence' },
	{ tex: '\\equiv', say: t('is congruent to', 'هم‌نهشت است با'), mean: t('\\(a\\equiv b \\pmod n\\): \\(n\\) divides \\(a-b\\). Between two statements: they say the same thing.', '\\(a\\equiv b \\pmod n\\) یعنی \\(a-b\\) بر \\(n\\) بخش‌پذیر است. بینِ دو گزاره: هر دو یک حرف را می‌زنند.'), cat: 'same', where: 'foundations/equivalence' },
	{ tex: '\\N', say: t('N', 'اِن'), mean: t('Natural numbers \\(0,1,2,\\dots\\)', 'عددهای طبیعی \\(0,1,2,\\dots\\)'), cat: 'numbers', where: 'foundations/sets-and-functions' },
	{ tex: '\\Z', say: t('Z', 'زِد'), mean: t('Integers \\(\\dots,-1,0,1,\\dots\\) (German *Zahlen*).', 'عددهای صحیح \\(\\dots,-1,0,1,\\dots\\) (اولِ کلمهٔ آلمانیِ *Zahlen*، یعنی «عددها»).'), cat: 'numbers', where: 'foundations/sets-and-functions' },
	{ tex: '\\Q', say: t('Q', 'کیو'), mean: t('Rational numbers (fractions).', 'عددهای گویا (کسرها).'), cat: 'numbers', where: 'foundations/sets-and-functions' },
	{ tex: '\\R', say: t('R', 'آر'), mean: t('Real numbers: the whole number line.', 'عددهای حقیقی: همهٔ محورِ عددها.'), cat: 'numbers', where: 'foundations/sets-and-functions' },
	{ tex: '\\Z/n', say: t('Z mod n', 'زِد به پیمانهٔ اِن'), mean: t('Integers modulo \\(n\\): clock arithmetic.', 'عددهای صحیح به پیمانهٔ \\(n\\): حساب ساعت.'), cat: 'numbers', where: 'foundations/equivalence' },
	{ tex: 'n\\mid m', say: t('n divides m', 'اِن اِم را عاد می‌کند'), mean: t('\\(m\\) is a whole multiple of \\(n\\).', '\\(m\\) مضربِ \\(n\\) است.'), cat: 'numbers', where: 'foundations/equivalence' },
	{ tex: '\\textstyle\\sum_{i=1}^{n}', say: t('the sum from i equals 1 to n', 'سیگما، آی از یک تا اِن'), mean: t('Add up the terms for \\(i=1,2,\\dots,n\\).', 'جمله‌ها را برای \\(i=1,2,\\dots,n\\) با هم جمع کنید.'), cat: 'numbers' },
	{ tex: '\\oplus', say: t('direct sum', 'جمع مستقیم'), mean: t('Put two groups side by side.', 'دو گروه را کنار هم بگذارید.'), cat: 'later', where: 'foundations/abelian-groups' },
	{ tex: '\\ker', say: t('kernel', 'هستهٔ'), mean: t('What a map sends to zero.', 'هرچه نگاشت به صفر می‌فرستد.'), cat: 'later', where: 'foundations/groups' },
	{ tex: '\\im', say: t('image', 'نگارهٔ'), mean: t('What a map reaches.', 'هرچه نگاشت به آن می‌رسد.'), cat: 'later', where: 'foundations/groups' },
	{ tex: '\\partial', say: t('boundary (or partial)', 'مرزِ (در مشتق‌ها: رُند)'), mean: t('The boundary map of homology.', 'نگاشت مرزیِ همولوژی.'), cat: 'later', where: 'homology/chains' },
	{ tex: '\\delta', say: t('delta; coboundary', 'دلتا؛ هم‌مرزِ'), mean: t('The coboundary map of cohomology.', 'نگاشت هم‌مرزیِ کوهمولوژی.'), cat: 'later', where: 'cohomology/cochains' },
	{ tex: 'H_n', say: t('H n', 'اچ اِن'), mean: t('Homology in dimension \\(n\\) (subscript).', 'همولوژی در بُعد \\(n\\) (اندیسِ پایین).'), cat: 'later', where: 'homology/homology-groups' },
	{ tex: 'H^n', say: t('H upper n', 'اچ بالا اِن'), mean: t('Cohomology in dimension \\(n\\) (superscript).', 'کوهمولوژی در بُعد \\(n\\) (اندیسِ بالا).'), cat: 'later', where: 'cohomology/cohomology-groups' },
	{ tex: 'f_*', say: t('f lower star', 'اِف ستاره'), mean: t('What a map does to homology: pushes forward.', 'کارِ نگاشت با همولوژی: رو به جلو می‌برد.'), cat: 'later', where: 'homology/invariance' },
	{ tex: 'f^*', say: t('f upper star', 'اِف ستارهٔ بالا'), mean: t('What a map does to cohomology: pulls back.', 'کارِ نگاشت با کوهمولوژی: برمی‌گرداند.'), cat: 'later', where: 'cohomology/cohomology-groups' }
];

export interface Greek {
	lower: string;
	upper: string;
	/** the capital is drawn exactly like a Latin letter, so hardly anybody uses it as a symbol */
	latin?: string;
	/** other printed shapes of the same letter */
	variants?: string[];
	/** the English name, which also identifies the letter */
	name: string;
	/** the name in the language being read */
	title: string;
	/** how to say it; in Persian, the other name one hears, if there is one */
	say: string;
	role: string;
	/** false: the letter has no job in this book; `role` says where it does work */
	used: boolean;
}

// The whole alphabet, in order. Roles are the ones the letters play in this
// book; a letter the book never needs says what it is used for elsewhere.
export const greek = (): Greek[] => [
	{ lower: '\\alpha', upper: '\\Alpha', latin: 'A', name: 'alpha', title: t('alpha', 'آلفا'), say: t('AL-fuh', ''), role: t('paths and loops; with \\(\\beta\\), a pair of cohomology classes or forms', 'مسیرها و حلقه‌ها؛ همراه با \\(\\beta\\)، دو ردهٔ کوهمولوژی یا دو فرم'), used: true },
	{ lower: '\\beta', upper: '\\Beta', latin: 'B', name: 'beta', title: t('beta', 'بتا'), say: t('BAY-tuh', ''), role: t('loops; \\(\\beta_k\\) for Betti numbers in data science', 'حلقه‌ها؛ در علم داده، \\(\\beta_k\\) برای عددهای بتی'), used: true },
	{ lower: '\\gamma', upper: '\\Gamma', name: 'gamma', title: t('gamma', 'گاما'), say: t('GAM-uh', ''), role: t('\\(\\gamma\\): a path or loop, \\(\\gamma\\colon[0,1]\\to X\\); \\(\\Gamma(X;F)\\): the global sections of a sheaf', '\\(\\gamma\\): یک مسیر یا حلقه، \\(\\gamma\\colon[0,1]\\to X\\)؛ \\(\\Gamma(X;F)\\): مقطع‌های سراسریِ یک بافه'), used: true },
	{ lower: '\\delta', upper: '\\Delta', name: 'delta', title: t('delta', 'دلتا'), say: t('DEL-tuh', ''), role: t('\\(\\delta\\): the coboundary, or a small distance; \\(\\Delta^n\\): the standard simplex', '\\(\\delta\\): عملگر هم‌مرزی، یا یک فاصلهٔ کوچک؛ \\(\\Delta^n\\): سادک استاندارد'), used: true },
	{ lower: '\\varepsilon', upper: '\\Epsilon', latin: 'E', variants: ['\\epsilon'], name: 'epsilon', title: t('epsilon', 'اپسیلون'), say: t('EP-sih-lon', ''), role: t('a small positive number', 'یک عدد مثبتِ کوچک'), used: true },
	{ lower: '\\zeta', upper: '\\Zeta', latin: 'Z', name: 'zeta', title: t('zeta', 'زتا'), say: t('ZAY-tuh', ''), role: t('a root of unity, as in §4.7; elsewhere, the Riemann zeta function \\(\\zeta(s)\\)', 'یک ریشهٔ واحد، مثل §۴.۷؛ جاهای دیگر، تابع زتای ریمان، \\(\\zeta(s)\\)'), used: true },
	{ lower: '\\eta', upper: '\\Eta', latin: 'H', name: 'eta', title: t('eta', 'اِتا'), say: t('AY-tuh', ''), role: t('a second form or loop, next to \\(\\omega\\) or \\(\\rho\\); natural transformations \\(\\eta\\colon F\\Rightarrow G\\)', 'یک فرم یا حلقهٔ دیگر، کنارِ \\(\\omega\\) یا \\(\\rho\\)؛ تبدیل‌های طبیعی، \\(\\eta\\colon F\\Rightarrow G\\)'), used: true },
	{ lower: '\\theta', upper: '\\Theta', variants: ['\\vartheta'], name: 'theta', title: t('theta', 'تتا'), say: t('THAY-tuh', ''), role: t('angles, and the angle form \\(d\\theta\\)', 'زاویه‌ها، و فرم زاویه، \\(d\\theta\\)'), used: true },
	{ lower: '\\iota', upper: '\\Iota', latin: 'I', name: 'iota', title: t('iota', 'یوتا'), say: t('eye-OH-tuh', ''), role: t('inclusion maps \\(\\iota\\colon A\\hookrightarrow X\\) in some books (this one mostly writes \\(i\\))', 'در بعضی کتاب‌ها نگاشت‌های شمول، \\(\\iota\\colon A\\hookrightarrow X\\) (در این کتاب بیشتر \\(i\\) می‌نویسیم)'), used: true },
	{ lower: '\\kappa', upper: '\\Kappa', latin: 'K', variants: ['\\varkappa'], name: 'kappa', title: t('kappa', 'کاپا'), say: t('KAP-uh', ''), role: t('the curvature \\(\\kappa\\) of a curve', 'انحنای یک منحنی، \\(\\kappa\\)'), used: true },
	{ lower: '\\lambda', upper: '\\Lambda', name: 'lambda', title: t('lambda', 'لاندا'), say: t('LAM-duh', 'یا لامبدا'), role: t('\\(\\lambda\\): numbers that scale (scalars), and the longitude of a knot (§3.7); \\(\\Lambda\\): an exterior algebra, as in \\(\\Lambda[\\alpha,\\beta]\\)', '\\(\\lambda\\): عددهایی که با آن‌ها بزرگ و کوچک می‌کنیم (اسکالرها)، و حلقهٔ طولیِ یک گره (§۳.۷)؛ \\(\\Lambda\\): یک جبر خارجی، مثل \\(\\Lambda[\\alpha,\\beta]\\)'), used: true },
	{ lower: '\\mu', upper: '\\Mu', latin: 'M', name: 'mu', title: t('mu', 'مو'), say: t('myoo', 'یا میو'), role: t('the meridian of a knot (§3.7); the magnetic constant \\(\\mu_0\\); elsewhere, measures', 'نصف‌النهارِ یک گره (§۳.۷)؛ ثابت مغناطیسی، \\(\\mu_0\\)؛ جاهای دیگر، اندازه‌ها'), used: true },
	{ lower: '\\nu', upper: '\\Nu', latin: 'N', name: 'nu', title: t('nu', 'نو'), say: t('nyoo', 'یا نیو'), role: t('the whole number \\(\\nu\\) of the quantum Hall effect. Careful: \\(\\nu\\) looks like a v', 'عدد صحیحِ \\(\\nu\\) در اثر کوانتومی هال. حواستان باشد: \\(\\nu\\) شبیه v است'), used: true },
	{ lower: '\\xi', upper: '\\Xi', name: 'xi', title: t('xi', 'کسی'), say: t('ksee (or zye)', 'یا زای'), role: t('an element of a dual space, as in §5.1; elsewhere, a vector bundle \\(\\xi\\), or a spare variable when \\(x\\) is taken', 'عضوی از یک فضای دوگان، مثل §۵.۱؛ جاهای دیگر، کلاف برداریِ \\(\\xi\\)، یا متغیرِ زاپاس وقتی \\(x\\) را قبلاً خرج کرده‌ایم'), used: true },
	{ lower: '\\omicron', upper: '\\Omicron', latin: 'O', name: 'omicron', title: t('omicron', 'اُمیکرون'), say: t('OM-ih-kron', ''), role: t('almost never used anywhere: both forms look exactly like o and O', 'تقریباً هیچ‌جا به کار نمی‌رود: کوچک و بزرگش عینِ o و O است'), used: false },
	{ lower: '\\pi', upper: '\\Pi', variants: ['\\varpi'], name: 'pi', title: t('pi', 'پی'), say: t('pie', ''), role: t('\\(\\pi\\): \\(3.14159\\ldots\\), projections, and \\(\\pi_1\\), the fundamental group; \\(\\Pi\\): a product of many factors', '\\(\\pi\\): عددِ \\(3.14159\\ldots\\)، نگاشت‌های تصویر، و \\(\\pi_1\\)، گروه بنیادی؛ \\(\\Pi\\): حاصل‌ضربِ چند عامل'), used: true },
	{ lower: '\\rho', upper: '\\Rho', latin: 'P', variants: ['\\varrho'], name: 'rho', title: t('rho', 'رو'), say: t('roh', ''), role: t('a rotation, or a loop; elsewhere, densities. Careful: \\(\\rho\\) is not a p', 'یک دوران، یا یک حلقه؛ جاهای دیگر، چگالی‌ها. حواستان باشد: \\(\\rho\\) همان p نیست'), used: true },
	{ lower: '\\sigma', upper: '\\Sigma', variants: ['\\varsigma'], name: 'sigma', title: t('sigma', 'سیگما'), say: t('SIG-muh', 'یا زیگما'), role: t('\\(\\sigma\\): a simplex; \\(\\Sigma\\): a sum, the surface \\(\\Sigma_g\\) of genus \\(g\\), or a suspension \\(\\Sigma X\\)', '\\(\\sigma\\): یک سادک؛ \\(\\Sigma\\): یک مجموع، سطحِ \\(\\Sigma_g\\) از گونهٔ \\(g\\)، یا تعلیقِ \\(\\Sigma X\\)'), used: true },
	{ lower: '\\tau', upper: '\\Tau', latin: 'T', name: 'tau', title: t('tau', 'تاو'), say: t('tow (rhymes with cow)', ''), role: t('another simplex, next to \\(\\sigma\\); \\(\\tau(f)\\), the Lefschetz number of a map', 'یک سادکِ دیگر، کنارِ \\(\\sigma\\)؛ \\(\\tau(f)\\)، عدد لفشتزِ یک نگاشت'), used: true },
	{ lower: '\\upsilon', upper: '\\Upsilon', name: 'upsilon', title: t('upsilon', 'اوپسیلون'), say: t('UP-sih-lon', ''), role: t('rarely used anywhere: \\(\\upsilon\\) is too easily read as v', 'کمتر جایی به کار می‌رود: \\(\\upsilon\\) را خیلی راحت با v اشتباه می‌گیرند'), used: false },
	{ lower: '\\varphi', upper: '\\Phi', variants: ['\\phi'], name: 'phi', title: t('phi', 'فی'), say: t('fie (or fee)', 'یا فای'), role: t('\\(\\varphi\\): maps, charts and cochains; \\(\\Phi\\): a map in the Mayer–Vietoris sequence', '\\(\\varphi\\): نگاشت‌ها، نقشه‌ها و هم‌زنجیرها؛ \\(\\Phi\\): نگاشتی در دنبالهٔ مایر–ویتوریس'), used: true },
	{ lower: '\\chi', upper: '\\Chi', latin: 'X', name: 'chi', title: t('chi', 'خی'), say: t('kye (rhymes with sky)', 'یا کای'), role: t('the Euler characteristic \\(\\chi(X)\\). Unlike an x, it dips below the line', 'مشخصهٔ اویلر، \\(\\chi(X)\\). برخلافِ x، پایش از خطِ زیرِ حرف‌ها پایین‌تر می‌رود'), used: true },
	{ lower: '\\psi', upper: '\\Psi', name: 'psi', title: t('psi', 'پسی'), say: t('sigh (or psy)', 'یا سای'), role: t('\\(\\psi\\): more maps; \\(\\Psi\\): the other Mayer–Vietoris map', '\\(\\psi\\): نگاشت‌های دیگر؛ \\(\\Psi\\): آن یکی نگاشتِ مایر–ویتوریس'), used: true },
	{ lower: '\\omega', upper: '\\Omega', name: 'omega', title: t('omega', 'اُمگا'), say: t('oh-MAY-guh', ''), role: t('\\(\\omega\\): a differential form; \\(\\Omega^k(M)\\): all \\(k\\)-forms on \\(M\\)', '\\(\\omega\\): یک فرم دیفرانسیل؛ \\(\\Omega^k(M)\\): همهٔ \\(k\\)-فرم‌های روی \\(M\\)'), used: true }
];
