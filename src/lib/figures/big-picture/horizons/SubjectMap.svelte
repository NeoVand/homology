<script lang="ts">
	// Figure: a constellation of the fields that grew out of homology. Click a
	// star for a paragraph and references. The sky is drawn twice, once broad and
	// once upright for narrow plates, and the plate's width decides which is shown.
	import { both } from '$lib/theme';
	import { t } from '$lib/i18n';
	import Svg from '$lib/components/svg/Svg.svelte';

	type Group = 'core' | 'pure' | 'applied' | 'physics';
	interface Node {
		id: string;
		label: string;
		/** place on the broad sky and on the upright one */
		x: number;
		y: number;
		p: [number, number];
		group: Group;
		text: string;
		refs: { title: string; url?: string; free?: boolean }[];
	}
	const nodes = $derived<Node[]>([
		{
			id: 'core',
			label: t('Homology & cohomology', 'همولوژی و کوهمولوژی'),
			x: 500,
			y: 320,
			p: [180, 178],
			group: 'core',
			text: t(
				'Where this book lives: chains and cochains, cycles modulo boundaries, and the long exact sequences, products and dualities that make them computable. Every other star on this map is reached from here.',
				'خانهٔ این کتاب: زنجیرها و هم‌زنجیرها، دورها به پیمانهٔ مرزها، و دنباله‌های دقیق بلند، ضرب‌ها و دوگانی‌هایی که همه را محاسبه‌پذیر می‌کنند. راهِ هر ستارهٔ دیگرِ این نقشه از اینجا می‌گذرد.'
			),
			refs: [{ title: 'Hatcher, Algebraic Topology', url: 'https://pi.math.cornell.edu/~hatcher/AT/AT.pdf', free: true }]
		},
		{
			id: 'homalg',
			label: t('Homological algebra', 'جبر همولوژیک'),
			x: 330,
			y: 180,
			p: [62, 148],
			group: 'pure',
			text: t(
				'The algebra of chain complexes, exact sequences and derived functors such as Ext and Tor, extracted from topology in the 1940s and now used across algebra, geometry and representation theory (§5.2).',
				'جبرِ همبافت‌های زنجیری، دنباله‌های دقیق و تابعگون‌های مشتق‌شده‌ای مانند Ext و Tor، که در دههٔ ۱۹۴۰ از دل توپولوژی بیرون آمد و امروز در سراسر جبر، هندسه و نظریهٔ نمایش به کار می‌رود (فصل ۵.۲).'
			),
			refs: [{ title: 'Weibel, An Introduction to Homological Algebra (CUP 1994)' }, { title: 'Chow, You Could Have Invented Spectral Sequences', url: 'https://www.ams.org/notices/200601/fea-chow.pdf', free: true }]
		},
		{
			id: 'cat',
			label: t('Category theory', 'نظریهٔ رسته‌ها'),
			x: 130,
			y: 95,
			p: [62, 42],
			group: 'pure',
			text: t(
				'Objects, arrows, functors and natural transformations — invented by Eilenberg and Mac Lane to say precisely what “natural” means in homology, and now a common language for mathematics and parts of computer science (§5.1).',
				'شیءها، پیکان‌ها، تابعگون‌ها و تبدیل‌های طبیعی. آیلنبرگ و مک‌لین این نظریه را ساختند تا دقیق بگویند «طبیعی» در همولوژی یعنی چه؛ امروز زبان مشترکِ ریاضیات و بخش‌هایی از علوم کامپیوتر است (فصل ۵.۱).'
			),
			refs: [{ title: 'Leinster, Basic Category Theory', url: 'https://arxiv.org/abs/1612.09375', free: true }, { title: 'Riehl, Category Theory in Context', url: 'https://emilyriehl.github.io/files/context.pdf', free: true }]
		},
		{
			id: 'homotopy',
			label: t('Homotopy theory', 'نظریهٔ هموتوپی'),
			x: 560,
			y: 105,
			p: [180, 42],
			group: 'pure',
			text: t(
				'Spaces up to deformation, studied through the homotopy groups πₙ. They are far harder than homology: the homotopy groups of spheres are still not known in general. Modern homotopy theory works with spectra, the objects that represent cohomology theories.',
				'فضاها با چشم‌پوشی از تغییر شکل، که از راه گروه‌های هموتوپی بررسی می‌شوند. این گروه‌ها بسیار سخت‌تر از همولوژی‌اند: گروه‌های هموتوپیِ کره‌ها هنوز در حالت کلی معلوم نیستند. نظریهٔ هموتوپیِ امروز با طیف‌ها کار می‌کند، شیءهایی که نظریه‌های کوهمولوژی را نمایش می‌دهند.'
			),
			refs: [{ title: 'Hatcher, Algebraic Topology, Chapter 4', url: 'https://pi.math.cornell.edu/~hatcher/AT/AT.pdf', free: true }]
		},
		{
			id: 'gencoh',
			label: t('K-theory & cobordism', '\u200FK-نظریه و کوبوردیسم'),
			x: 820,
			y: 120,
			p: [298, 42],
			group: 'pure',
			text: t(
				'Generalized cohomology theories: all the Eilenberg–Steenrod axioms except dimension. Topological K-theory (Atiyah and Hirzebruch, 1961) is built from vector bundles; cobordism (Thom, 1954) from manifolds. Each is represented by a spectrum.',
				'نظریه‌های کوهمولوژی تعمیم‌یافته: همهٔ اصول آیلنبرگ–استینرود جز اصل بُعد. K-نظریهٔ توپولوژیکی (عطیه و هیرتسبروخ، ۱۹۶۱) از کلاف‌های برداری ساخته می‌شود و کوبوردیسم (توم، ۱۹۵۴) از خمینه‌ها. هر کدام را یک طیف نمایش می‌دهد.'
			),
			refs: [{ title: 'Hatcher, Vector Bundles and K-Theory', url: 'https://pi.math.cornell.edu/~hatcher/VBKT/VBpage.html', free: true }, { title: 'Atiyah, K-Theory (1967 lecture notes)' }]
		},
		{
			id: 'sheaf',
			label: t('Sheaves & algebraic geometry', 'بافه‌ها و هندسهٔ جبری'),
			x: 122,
			y: 285,
			p: [62, 256],
			group: 'pure',
			text: t(
				'Grothendieck recast cohomology as the derived functors of “global sections” (Tôhoku, 1957), and it became the backbone of algebraic geometry. Étale cohomology led to Deligne’s proof of the Weil conjectures (1974).',
				'گروتندیک کوهمولوژی را از نو به‌صورت تابعگون‌های مشتق‌شدهٔ «مقطع‌های سراسری» تعریف کرد (مقالهٔ توهوکو، ۱۹۵۷) و کوهمولوژی ستون فقرات هندسهٔ جبری شد. کوهمولوژی اِتال به اثبات دلین از حدس‌های وی انجامید (۱۹۷۴).'
			),
			refs: [{ title: 'Vakil, The Rising Sea: Foundations of Algebraic Geometry', url: 'https://math.stanford.edu/~vakil/216blog/', free: true }]
		},
		{
			id: 'charclass',
			label: t('Characteristic classes & index theory', 'رده‌های مشخصه و نظریهٔ شاخص'),
			x: 735,
			y: 245,
			p: [298, 148],
			group: 'pure',
			text: t(
				'Cohomology classes that measure how a vector bundle twists — Stiefel–Whitney, Euler, Chern, Pontryagin (§4.8). The Atiyah–Singer index theorem (1963) computes analytic invariants of differential operators from them.',
				'رده‌های کوهمولوژی که پیچ‌خوردگیِ یک کلاف برداری را اندازه می‌گیرند: اشتیفل–ویتنی، اویلر، چرن، پونتریاگین (فصل ۴.۸). قضیهٔ شاخصِ عطیه–سینگر (۱۹۶۳) ناورداهای تحلیلیِ عملگرهای دیفرانسیل را از روی آن‌ها حساب می‌کند.'
			),
			refs: [{ title: 'Milnor and Stasheff, Characteristic Classes (Princeton 1974)' }]
		},
		{
			id: 'hodge',
			label: t('Hodge theory', 'نظریهٔ هاج'),
			x: 380,
			y: 470,
			p: [180, 372],
			group: 'pure',
			text: t(
				'Every de Rham class on a closed oriented Riemannian manifold has exactly one harmonic representative (Hodge, 1941). On graphs and complexes the same statement is a least-squares problem for the Hodge Laplacian (§5.3).',
				'هر ردهٔ درام روی یک خمینهٔ ریمانیِ بسته و جهت‌دار دقیقاً یک نمایندهٔ همساز دارد (هاج، ۱۹۴۱). روی گراف‌ها و همبافت‌ها همین حکم مسئله‌ای کمترین‌مربعات برای لاپلاسی هاج است (فصل ۵.۳).'
			),
			refs: [{ title: 'Lim, Hodge Laplacians on Graphs', url: 'https://arxiv.org/abs/1507.05379', free: true }]
		},
		{
			id: 'knots',
			label: t('Knot homologies & Floer theory', 'همولوژی‌های گره و نظریهٔ فلور'),
			x: 640,
			y: 460,
			p: [180, 272],
			group: 'pure',
			text: t(
				'Khovanov homology (2000) assigns to a knot a homology theory whose graded Euler characteristic is the Jones polynomial — a categorification; it detects the unknot (Kronheimer–Mrowka, 2011). Floer homologies, an infinite-dimensional Morse theory, play a similar role for 3- and 4-manifolds.',
				'همولوژی خووانوف (۲۰۰۰) به هر گره همولوژی‌ای نسبت می‌دهد که مشخصهٔ اویلرِ مدرجش چندجمله‌ای جونز است، یعنی چندجمله‌ای را رسته‌ای می‌کند؛ گرهِ بدیهی را هم تشخیص می‌دهد (کرون‌هایمر و مروفکا، ۲۰۱۱). همولوژی‌های فلور، نوعی نظریهٔ مورسِ بی‌نهایت‌بعدی، همین نقش را برای خمینه‌های سه‌بعدی و چهاربعدی دارند.'
			),
			refs: [{ title: 'Bar-Natan, On Khovanov’s categorification of the Jones polynomial', url: 'https://arxiv.org/abs/math/0201043', free: true }, { title: 'Khovanov, A categorification of the Jones polynomial', url: 'https://arxiv.org/abs/math/9908171', free: true }]
		},
		{
			id: 'groupcoh',
			label: t('Group cohomology & number theory', 'کوهمولوژی گروه‌ها و نظریهٔ اعداد'),
			x: 170,
			y: 445,
			p: [62, 364],
			group: 'pure',
			text: t(
				'Cohomology of groups — Ext over a group ring — classifies group extensions; even “carrying” in school arithmetic is a 2-cocycle (Isaksen, 2002). Galois cohomology is a basic tool of modern number theory.',
				'کوهمولوژیِ گروه‌ها، یعنی Ext روی حلقهٔ گروهی، گسترش‌های یک گروه را رده‌بندی می‌کند؛ حتی «ده‌بر‌یک» در حسابِ مدرسه یک ۲-هم‌دور است (آیزاکسن، ۲۰۰۲). کوهمولوژی گالوا از ابزارهای پایهٔ نظریهٔ اعداد امروز است.'
			),
			refs: [{ title: 'Brown, Cohomology of Groups (Springer GTM 87)' }, { title: 'Isaksen, A cohomological viewpoint on elementary school arithmetic (Amer. Math. Monthly 2002)' }]
		},
		{
			id: 'tda',
			label: t('Persistent homology & TDA', 'همولوژی پایا و تحلیل داده'),
			x: 520,
			y: 635,
			p: [180, 574],
			group: 'applied',
			text: t(
				'Homology across scales, recorded as barcodes, and stable under noise (§3.8). Applied to proteins, materials, images, voting maps and more; persistent cohomology gives circular coordinates for data (§5.3).',
				'همولوژی در همهٔ مقیاس‌ها، ثبت‌شده در بارکدها و پایدار در برابر نویز (فصل ۳.۸). روی پروتئین‌ها، مواد، تصویرها، نقشه‌های رأی‌گیری و بسیاری چیزهای دیگر به کار رفته است؛ کوهمولوژی پایا به داده‌ها مختصات دایره‌ای می‌دهد (فصل ۵.۳).'
			),
			refs: [{ title: 'Ghrist, Barcodes: the persistent topology of data', url: 'https://www.ams.org/journals/bull/2008-45-01/S0273-0979-07-01191-3/', free: true }, { title: 'Otter et al., A roadmap for the computation of persistent homology', url: 'https://arxiv.org/abs/1506.08903', free: true }]
		},
		{
			id: 'sensors',
			label: t('Sensor networks', 'شبکه‌های حسگر'),
			x: 395,
			y: 580,
			p: [62, 568],
			group: 'applied',
			text: t(
				'Sensors that only know which neighbours they can hear can still certify, using homology of a Rips complex, that a region is covered without gaps (de Silva and Ghrist, 2007).',
				'حسگرهایی که فقط می‌دانند صدای کدام همسایه‌ها را می‌شنوند باز هم می‌توانند، به کمک همولوژیِ یک همبافت ریپس، گواهی دهند که ناحیه‌ای بی‌هیچ شکافی پوشیده است (د سیلوا و گریست، ۲۰۰۷).'
			),
			refs: [{ title: 'de Silva and Ghrist, Coverage in sensor networks via persistent homology', url: 'https://msp.org/agt/2007/7-1/p16.xhtml' }]
		},
		{
			id: 'neuro',
			label: t('Neuroscience', 'علوم اعصاب'),
			x: 650,
			y: 580,
			p: [298, 468],
			group: 'applied',
			text: t(
				'Topology of the correlations between neurons can reveal geometric structure that ordinary statistics misses (Giusti, Pastalkova, Curto and Itskov, 2015).',
				'توپولوژیِ هم‌بستگی‌های میان نورون‌ها می‌تواند ساختاری هندسی را آشکار کند که آمارِ معمولی نمی‌بیند (جوستی، پاستالکووا، کورتو و ایتسکوف، ۲۰۱۵).'
			),
			refs: [{ title: 'Giusti et al., Clique topology reveals intrinsic geometric structure in neural correlations, PNAS 112 (2015), 13455–13460' }]
		},
		{
			id: 'robots',
			label: t('Robotics & motion planning', 'رباتیک و برنامه‌ریزی حرکت'),
			x: 780,
			y: 635,
			p: [298, 568],
			group: 'applied',
			text: t(
				'A robot’s possible positions form a configuration space. Farber’s topological complexity (2003) uses cohomology to bound how many continuous rules any motion planner needs; for a space as simple as a circle, one rule is never enough.',
				'وضعیت‌های ممکنِ یک ربات فضایی می‌سازند به نام فضای پیکربندی. پیچیدگی توپولوژیکیِ فاربر (۲۰۰۳) با کوهمولوژی کرانی به دست می‌دهد برای اینکه هر برنامه‌ریز حرکت دست‌کم به چند قاعدهٔ پیوسته نیاز دارد؛ حتی برای فضایی به سادگیِ دایره، یک قاعده هرگز بس نیست.'
			),
			refs: [{ title: 'Farber, Topological complexity of motion planning', url: 'https://arxiv.org/abs/math/0111197', free: true }]
		},
		{
			id: 'rank',
			label: t('Rankings & networks', 'رتبه‌بندی و شبکه‌ها'),
			x: 95,
			y: 590,
			p: [62, 468],
			group: 'applied',
			text: t(
				'HodgeRank splits pairwise comparisons into a global ranking plus local and global inconsistencies, using the Hodge decomposition on a graph (Jiang, Lim, Yao and Ye, 2011).',
				'روشِ HodgeRank مقایسه‌های دوبه‌دو را، با تجزیهٔ هاج روی یک گراف، به یک رتبه‌بندیِ سراسری و ناسازگاری‌های موضعی و سراسری تقسیم می‌کند (جیانگ، لیم، یائو و یه، ۲۰۱۱).'
			),
			refs: [{ title: 'Jiang, Lim, Yao and Ye, Statistical ranking and combinatorial Hodge theory', url: 'https://arxiv.org/abs/0811.1067', free: true }]
		},
		{
			id: 'dec',
			label: t('Geometry processing', 'پردازش هندسی'),
			x: 250,
			y: 635,
			p: [180, 472],
			group: 'applied',
			text: t(
				'Cochains are discrete differential forms (§4.1–4.4), and the resulting “discrete exterior calculus” runs simulations, mesh processing and computer graphics.',
				'هم‌زنجیرها فرم‌های دیفرانسیلِ گسسته‌اند (فصل‌های ۴.۱ تا ۴.۴) و «حسابان خارجیِ گسسته» که از این نگاه بیرون می‌آید در شبیه‌سازی، پردازش مش‌ها و گرافیک رایانه‌ای به کار می‌رود.'
			),
			refs: [{ title: 'Crane, Discrete Differential Geometry: An Applied Introduction', url: 'https://www.cs.cmu.edu/~kmcrane/Projects/DDG/paper.pdf', free: true }]
		},
		{
			id: 'phases',
			label: t('Topological phases of matter', 'فازهای توپولوژیکیِ ماده'),
			x: 855,
			y: 385,
			p: [298, 256],
			group: 'physics',
			text: t(
				'Materials whose properties are protected by topology. In the integer quantum Hall effect the Hall conductance is a Chern number (Thouless, Kohmoto, Nightingale and den Nijs, 1982); topological insulators and superconductors are organised by K-theory (Kitaev’s “periodic table”, 2009).',
				'موادی که توپولوژی از ویژگی‌هایشان محافظت می‌کند. در اثر کوانتومیِ صحیحِ هال، رسانندگیِ هال یک عدد چرن است (تاولس، کوموتو، نایتینگل و دن نایس، ۱۹۸۲)؛ عایق‌ها و ابررساناهای توپولوژیکی را K-نظریه مرتب می‌کند («جدول تناوبی» کیتایف، ۲۰۰۹).'
			),
			refs: [{ title: 'Kitaev, Periodic table for topological insulators and superconductors', url: 'https://arxiv.org/abs/0901.2686', free: true }]
		},
		{
			id: 'tqft',
			label: t('Topological quantum field theory', 'نظریهٔ میدان‌های کوانتومیِ توپولوژیکی'),
			x: 860,
			y: 535,
			p: [298, 364],
			group: 'physics',
			text: t(
				'Atiyah (1988) axiomatised topological quantum field theories as rules that assign vector spaces to manifolds and linear maps to cobordisms between them — in category language, functors. Physicists also describe “anomalies” of quantum field theories with cohomology and cobordism invariants.',
				'عطیه (۱۹۸۸) برای نظریه‌های میدان‌های کوانتومیِ توپولوژیکی اصول موضوعه نوشت: قاعده‌هایی که به خمینه‌ها فضای برداری و به کوبوردیسم‌های میانشان نگاشت خطی نسبت می‌دهند؛ به زبان رسته‌ها، تابعگون. فیزیک‌دان‌ها «ناهنجاری»های نظریه‌های میدان کوانتومی را هم با ناورداهای کوهمولوژی و کوبوردیسم توصیف می‌کنند.'
			),
			refs: [{ title: 'Atiyah, Topological quantum field theory (Publ. Math. IHÉS 68, 1988)' }]
		}
	]);
	/** a link, and how far the middle of its line is pushed sideways, on the broad and on the upright sky */
	const links: [string, string, number?, number?][] = [
		['core', 'homalg'],
		['core', 'homotopy'],
		['core', 'gencoh'],
		['core', 'sheaf'],
		['core', 'charclass'],
		['core', 'hodge', 0, -59],
		['core', 'knots'],
		['core', 'groupcoh'],
		['core', 'tda', 0, 60],
		['core', 'phases'],
		['homalg', 'cat'],
		['homalg', 'sheaf'],
		['homalg', 'groupcoh', 0, -46],
		['cat', 'homotopy'],
		['homotopy', 'gencoh'],
		['gencoh', 'charclass'],
		['gencoh', 'phases', 28, -58],
		['gencoh', 'tqft', 125, 48],
		['charclass', 'phases'],
		['hodge', 'rank'],
		['hodge', 'dec'],
		['tda', 'sensors'],
		['tda', 'neuro'],
		['tda', 'robots'],
		['knots', 'tqft'],
		['tqft', 'phases']
	];
	const byId = $derived(new Map(nodes.map((n) => [n.id, n])));
	const colors: Record<Group, string> = { core: both('#f2d08f'), pure: both('#b3a4ff'), applied: both('#5fd6cf'), physics: both('#f28db6') };
	const groupNames = $derived<Record<Group, string>>({
		core: t('This book', 'این کتاب'),
		pure: t('Pure mathematics', 'ریاضیات محض'),
		applied: t('Applications', 'کاربردها'),
		physics: t('Physics', 'فیزیک')
	});

	let active = $state('core');
	const cur = $derived(byId.get(active)!);
	const neighbours = $derived(new Set(links.filter(([a, b]) => a === active || b === active).flatMap(([a, b]) => [a, b])));

	// a fixed field of faint background stars, on a unit square
	const stars = Array.from({ length: 90 }, (_, i) => {
		const r = (k: number) => {
			const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
			return x - Math.floor(x);
		};
		return { x: r(1), y: r(2), s: 0.4 + r(3) * 1.3, o: 0.15 + r(4) * 0.45 };
	});

	/** break a label into lines of at most about `max` letters */
	function wrap(s: string, max: number): string[] {
		const out: string[] = [];
		for (const w of s.split(' ')) {
			const last = out.at(-1);
			if (last !== undefined && (last + ' ' + w).length <= max) out[out.length - 1] = last + ' ' + w;
			else out.push(w);
		}
		return out;
	}
	const place = (n: Node, upright: boolean): [number, number] => (upright ? n.p : [n.x, n.y]);
	function path(l: (typeof links)[number], upright: boolean): string {
		const [ax, ay] = place(byId.get(l[0])!, upright);
		const [bx, by] = place(byId.get(l[1])!, upright);
		const aside = l[upright ? 3 : 2] ?? 0;
		return `M ${ax} ${ay} Q ${(ax + bx) / 2 + 2 * aside} ${(ay + by) / 2} ${bx} ${by}`;
	}
</script>

{#snippet sky(upright: boolean)}
	{@const W = upright ? 360 : 1000}
	{@const H = upright ? 632 : 625}
	<Svg
		viewBox="0 {upright ? 0 : 55} {W} {H}"
		maxHeight={upright ? 760 : 560}
		label={t('A constellation of fields that grew out of homology; select a star to read about it', 'صورتِ فلکیِ رشته‌هایی که از همولوژی روییده‌اند؛ ستاره‌ای را انتخاب کنید تا درباره‌اش بخوانید')}
	>
		{#each stars as s, i (i)}
			<circle cx={s.x * W} cy={(upright ? 0 : 55) + s.y * H} r={s.s} fill="#fff6dc" opacity={s.o} />
		{/each}
		{#each links as l (l[0] + l[1])}
			<path d={path(l, upright)} class="link" class:lit={l[0] === active || l[1] === active} />
		{/each}
		{#each nodes as n (n.id)}
			{@const on = n.id === active}
			{@const [x, y] = place(n, upright)}
			{@const big = n.group === 'core'}
			<g
				class="star"
				class:on
				class:near={neighbours.has(n.id)}
				role="button"
				tabindex="0"
				aria-label={n.label}
				aria-pressed={on}
				onclick={() => (active = n.id)}
				onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), (active = n.id))}
			>
				<circle cx={x} cy={y} r={(big ? 26 : 18) * (upright ? 0.8 : 1)} fill={colors[n.group]} class="halo" />
				<circle cx={x} cy={y} r={big ? 9 : 6} fill={colors[n.group]} class="core" />
				<circle cx={x} cy={upright ? y + 16 : y + 8} r={upright ? 36 : 32} class="hit" />
				{#each upright ? wrap(n.label, 15) : [n.label] as line, k (k)}
					<text
						x={x}
						y={y + (upright ? (big ? 30 : 25) + 14 * k : big ? 44 : 34)}
						text-anchor="middle"
						class="lbl"
						class:small={upright}
						style={on ? `fill:${colors[n.group]} !important` : ''}>{line}</text
					>
				{/each}
			</g>
		{/each}
	</Svg>
{/snippet}

<div class="map">
	<div class="broad">{@render sky(false)}</div>
	<div class="upright">{@render sky(true)}</div>
	<div class="detail" aria-live="polite">
		<div class="dhead">
			<span class="dot" style="background:{colors[cur.group]}"></span>
			<span class="dtitle">{cur.label}</span>
			<span class="dgroup ui">{groupNames[cur.group]}</span>
		</div>
		<p>{cur.text}</p>
		<ul class="refs ui">
			{#each cur.refs as r (r.title)}
				<li>
					<bdi lang="en" dir="ltr">{#if r.url}<a href={r.url} target="_blank" rel="noopener noreferrer">{r.title}</a>{:else}{r.title}{/if}</bdi>
					{#if r.free}<span class="free">({t('free', 'رایگان')})</span>{/if}
				</li>
			{/each}
		</ul>
	</div>
	<div class="legend ui">
		{#each Object.entries(groupNames) as [g, name] (g)}
			<span><i style="background:{colors[g as Group]}"></i>{name}</span>
		{/each}
	</div>
</div>

<style>
	.map {
		padding-top: 0.6rem;
	}
	.broad {
		padding: 0 0.6rem;
	}
	.upright {
		display: none;
	}
	@container figure (max-width: 40rem) {
		.broad {
			display: none;
		}
		.upright {
			display: block;
		}
	}
	.link {
		fill: none;
		stroke: rgba(242, 208, 143, 0.2);
		stroke-width: 1.2;
		transition: all 0.3s var(--ease);
	}
	.link.lit {
		stroke: rgba(242, 208, 143, 0.6);
		stroke-width: 1.8;
	}
	.star {
		cursor: pointer;
		outline: none;
	}
	.star .halo {
		opacity: 0.12;
		transition: opacity 0.3s;
	}
	.star.near .halo {
		opacity: 0.22;
	}
	.star.on .halo {
		opacity: 0.4;
	}
	.star .core {
		stroke: #fff6dc;
		stroke-width: 1.2;
	}
	.star:hover .halo,
	.star:focus-visible .halo {
		opacity: 0.45;
	}
	.hit {
		fill: transparent;
	}
	.lbl {
		font-family: var(--font-ui) !important;
		font-size: 15px !important;
		fill: var(--ink-dim) !important;
		letter-spacing: 0.01em;
		transition: fill 0.3s;
		paint-order: stroke;
		stroke: rgba(8, 12, 26, 0.92);
		stroke-width: 7px;
		stroke-linejoin: round;
	}
	.lbl.small {
		font-size: 12px !important;
		stroke-width: 5px;
	}
	.star.on .lbl {
		font-weight: 650;
	}
	.detail {
		margin: 0.6rem 1rem 0.4rem;
		padding: 0.8rem 1rem 0.4rem;
		border-radius: 12px;
		border: 1px solid var(--line-faint);
		background: rgba(5, 9, 18, 0.5);
		min-height: 9.5rem;
	}
	.dhead {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		flex-wrap: wrap;
	}
	.dot {
		width: 0.7rem;
		height: 0.7rem;
		border-radius: 50%;
		box-shadow: 0 0 10px currentColor;
	}
	.dtitle {
		font-family: var(--font-elegant);
		font-size: 1.25rem;
		font-weight: 600;
		color: var(--ink-bright);
	}
	.dgroup {
		font-size: 0.68rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--ink-dim);
	}
	.free {
		color: var(--ink-dim);
	}
	.detail p {
		margin: 0.4rem 0 0.4rem;
		font-size: 0.95rem;
	}
	.refs {
		margin: 0 0 0.4rem !important;
		padding-inline-start: 1.1rem !important;
		font-size: 0.8rem;
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem 1.2rem;
		justify-content: center;
		font-size: 0.74rem;
		color: var(--ink-dim);
		padding: 0 1rem 0.8rem;
	}
	.legend i {
		display: inline-block;
		width: 0.6rem;
		height: 0.6rem;
		border-radius: 50%;
		margin-inline-end: 0.35rem;
	}
</style>
