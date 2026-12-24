// Annotated reading list for §3.8 (FurtherReading items), in the language of the moment.
import { isolateMath, t } from '$lib/i18n';

export interface Reading {
	title: string;
	author: string;
	url?: string;
	note: string;
	kind?: 'book' | 'paper' | 'notes' | 'video' | 'web' | 'interactive';
	free?: boolean;
}

export const readings = (): Reading[] => [
	{
		title: 'Barcodes: The Persistent Topology of Data',
		author: 'Robert Ghrist, Bulletin of the AMS 45 (2008) 61–75',
		url: 'https://www.ams.org/journals/bull/2008-45-01/S0273-0979-07-01191-3/',
		note: t(
			'The best short introduction: Čech and Rips complexes, persistence, barcodes, and the story of the natural-image Klein bottle. Readable with this chapter and some linear algebra.',
			'بهترین معرفیِ کوتاه: همبافت‌های چِک و ریپس، پایایی، بارکد و داستانِ بطری کلاینِ عکس‌های طبیعی. با همین فصل و کمی جبر خطی می‌توان آن را خواند.'
		),
		kind: 'paper',
		free: true
	},
	{
		title: 'Computational Topology: An Introduction',
		author: 'Herbert Edelsbrunner & John Harer, American Mathematical Society (2010)',
		url: 'https://doi.org/10.1090/mbk/069',
		note: t(
			'The standard textbook of the subject, by two of its founders: complexes, the reduction algorithm and its pairing lemma, the elder rule, stability. Advanced undergraduate to graduate.',
			'کتاب درسیِ اصلیِ این رشته، به قلم دو تن از بنیان‌گذارانش: همبافت‌ها، الگوریتم کاهش و لمِ جفت‌سازی‌اش، قاعدهٔ ارشدیت و پایداری. در سطح سال‌های آخر کارشناسی تا تحصیلات تکمیلی.'
		),
		kind: 'book'
	},
	{
		title: 'Persistent homology — a survey',
		author: 'Herbert Edelsbrunner & John Harer, Contemporary Mathematics 453 (2008)',
		url: 'https://webhomes.maths.ed.ac.uk/~v1ranick/papers/edelhare.pdf',
		note: t(
			'Two of the founders on where persistence came from and how it works: the three independent discoveries, the algebra, the reduction algorithm and early applications to proteins and networks. A gentler start than their textbook.',
			'دو تن از بنیان‌گذاران می‌گویند پایایی از کجا آمد و چگونه کار می‌کند: سه کشفِ مستقل، جبرِ ماجرا، الگوریتم کاهش و نخستین کاربردها در پروتئین‌ها و شبکه‌ها. برای آغاز از کتابشان آسان‌تر است.'
		),
		kind: 'paper',
		free: true
	},
	{
		title: 'A roadmap for the computation of persistent homology',
		author: 'Nina Otter, Mason Porter, Ulrike Tillmann, Peter Grindrod & Heather Harrington, EPJ Data Science 6 (2017)',
		url: 'https://arxiv.org/abs/1506.08903',
		note: t(
			'A practitioner’s guide from data to barcode — filtrations, algorithms, software — with a benchmark of the main libraries and a tutorial.',
			'راهنمایی عملی از داده تا بارکد: پالایش‌ها، الگوریتم‌ها و نرم‌افزارها، همراه با سنجشِ سرعتِ کتابخانه‌های اصلی و یک خودآموز.'
		),
		kind: 'paper',
		free: true
	},
	{
		title: 'An introduction to topological data analysis: fundamental and practical aspects for data scientists',
		author: 'Frédéric Chazal & Bertrand Michel, Frontiers in Artificial Intelligence (2021)',
		url: 'https://arxiv.org/abs/1710.04019',
		note: t(
			'Rips and Čech complexes, the nerve theorem and stability with precise constants (note their diameter convention for Rips), statistics of diagrams, and Python examples with GUDHI.',
			isolateMath('همبافت‌های ریپس و چِک، قضیهٔ عصب و پایداری با ثابت‌های دقیق (توجه کنید که برای ریپس قرارداد قطر را به کار می‌برند)، آمارِ نمودارها و مثال‌هایی به زبان پایتون با GUDHI.')
		),
		kind: 'paper',
		free: true
	},
	{
		title: 'Topology and data',
		author: 'Gunnar Carlsson, Bulletin of the AMS 46 (2009) 255–308',
		url: 'https://www.ams.org/journals/bull/2009-46-02/S0273-0979-09-01249-X/',
		note: t(
			'The manifesto of topological data analysis by one of its founders: why topology suits data, persistence, and the image-patch study in detail. More demanding than Ghrist’s survey.',
			'بیانیهٔ تحلیل توپولوژیک داده‌ها از یکی از بنیان‌گذارانش: چرا توپولوژی به کارِ داده می‌آید، پایایی چیست، و پژوهشِ تکه‌های عکس با همهٔ جزئیات. از مقالهٔ گریست دشوارتر است.'
		),
		kind: 'paper',
		free: true
	},
	{
		title: 'What is … persistent homology?',
		author: 'Shmuel Weinberger, Notices of the AMS 58 (2011) 36–39',
		url: 'https://www.ams.org/notices/201101/rtx110100036p.pdf',
		note: t(
			'Four pages of intuition from a pure mathematician: Seurat’s dots, barcodes, the stability theorem, and a glimpse of uses inside pure mathematics.',
			'چهار صفحه شهود از یک ریاضی‌دانِ محض: نقطه‌های سورا، بارکد، قضیهٔ پایداری و نگاهی گذرا به کاربردها در خودِ ریاضیاتِ محض.'
		),
		kind: 'paper',
		free: true
	},
	{
		title: 'Introduction to Persistent Homology (video)',
		author: 'Matthew Wright (2016)',
		url: 'https://www.youtube.com/watch?v=2PSqWBIrn90',
		note: t(
			'An animated introduction for viewers with no algebraic topology, drawing the growing complex and the barcode side by side — like Figure 3.8.6 in motion. It accompanies a three-page paper in the SoCG 2016 proceedings.',
			isolateMath('معرفیِ پویانمایی‌شده برای بیننده‌ای که توپولوژی جبری نمی‌داند. همبافتِ در حال رشد و بارکد را کنار هم می‌کشد، مثل شکل ۳.۸.۶ در حال حرکت. همراهِ مقاله‌ای سه‌صفحه‌ای در مجموعه‌مقالاتِ همایش SoCG در سال ۲۰۱۶ است.')
		),
		kind: 'video',
		free: true
	},
	{
		title: 'Ripser',
		author: 'Ulrich Bauer; paper in the Journal of Applied and Computational Topology 5 (2021) 391–423',
		url: 'https://github.com/Ripser/ripser',
		note: t(
			'The fast, compact program for Vietoris–Rips barcodes, built on clearing, cohomology and implicit matrices. Try it in the browser at live.ripser.org.',
			isolateMath('برنامه‌ای تندوتیز و کوچک برای بارکدهای ویتوریس–ریپس که بر پاک‌سازی، کوهمولوژی و ماتریس‌های ضمنی استوار است. در مرورگر هم می‌توانید امتحانش کنید: live.ripser.org.')
		),
		kind: 'interactive',
		free: true
	},
	{
		title: 'GUDHI',
		author: 'The GUDHI project (Inria)',
		url: 'https://gudhi.inria.fr/',
		note: t(
			'An open-source C++ library with a Python interface for topological data analysis: Rips, Čech, alpha and cubical complexes, persistence, bottleneck distances, and many tutorials.',
			isolateMath('کتابخانه‌ای متن‌باز به زبان C++ با رابط پایتون برای تحلیل توپولوژیک داده‌ها: همبافت‌های ریپس، چِک، آلفا و مکعبی، پایایی، فاصلهٔ گلوگاهی و خودآموزهای فراوان.')
		),
		kind: 'interactive',
		free: true
	}
];
