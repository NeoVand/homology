// The films of the course on YouTube (channel: Ergo), and the chapter that each of them goes with.
// The pictures are in static/pictures/films. A new film: add it here, and it stands in its chapter.
import { localized } from '$lib/i18n';

export interface Film {
	/** as in its title: "1.1" */
	num: string;
	/** the id on YouTube */
	id: string;
	chapter: string;
	title: string;
	seconds: number;
}

export const PLAYLIST = 'https://www.youtube.com/playlist?list=PLAP--GTagcMM';

const source: Film[] = [
	{ num: '1', id: 'bV7uhcAoLoA', chapter: 'prelude/shape-of-a-question', title: 'Homology and Cohomology from Scratch: The Big Picture', seconds: 754 },
	{ num: '1.1', id: 'kFUJ4BT6SAs', chapter: 'prelude/shape-of-a-question', title: 'How to Use This Course: The Whole Road in Five Minutes', seconds: 296 },
	{ num: '2', id: 'fWeUT-0nh60', chapter: 'prelude/toolkit', title: 'Why Is Minus Times Minus Plus? Numbers and Letters', seconds: 716 },
	{ num: '3', id: 'zrEc3EF6Low', chapter: 'prelude/remainders', title: 'What Day Is It in 2¹⁰⁰ Days? Powers, Primes and Counting', seconds: 686 },
	{ num: '4', id: 'e6QmhckJ7FU', chapter: 'prelude/addresses', title: 'How Do You Tell Someone Where a Point Is? Coordinates, Graphs and Angles', seconds: 1140 },
	{ num: '5', id: 'x0r7YciC7mA', chapter: 'prelude/distance', title: 'How Far Is It for a Bird? Distance, from Pythagoras to a Ring Nobody Drew', seconds: 1216 },
	{ num: '6', id: 'iZpLi3ppUVs', chapter: 'prelude/circle', title: 'How Often Did You Go Around? π, Radians, Sine, Cosine and the Winding Number', seconds: 1278 },
	{ num: '7', id: '-a4hwp3YSb0', chapter: 'prelude/reading-math', title: 'How to Read Mathematics, Part 1: Why One Page Takes an Hour', seconds: 1494 },
	{ num: '8', id: 'b4Hnsq60vWI', chapter: 'prelude/logic', title: 'How to Read Mathematics, Part 2: What Does It All Stand On?', seconds: 1917 }
];

const fa: Record<string, Partial<Film>> = {
	'1': { title: 'همولوژی و کوهمولوژی از صفر: تصویرِ کلی' },
	'1.1': { title: 'از این دوره چطور استفاده کنیم؟ همهٔ راه در پنج دقیقه' },
	'2': { title: 'چرا منفی در منفی مثبت می‌شود؟ عددها و حرف‌ها' },
	'3': { title: '۲ به توانِ ۱۰۰ روزِ دیگر چندشنبه است؟ توان، عددهای اول و شمردن' },
	'4': { title: 'چطور بگوییم یک نقطه کجاست؟ مختصات، نمودار و زاویه' },
	'5': { title: 'برای یک پرنده چقدر راه است؟ فاصله، از فیثاغورس تا حلقه‌ای که هیچ‌کس نکشیده' },
	'6': { title: 'چند بار دور زدید؟ عددِ پی، رادیان، سینوس، کسینوس و عددِ پیچش' },
	'7': { title: 'ریاضی را چطور بخوانیم؟ بخشِ اول: چرا یک صفحه یک ساعت طول می‌کشد' },
	'8': { title: 'ریاضی را چطور بخوانیم؟ بخشِ دوم: همه‌اش روی چه ایستاده است؟' }
};

export const films: Film[] = source.map((f) => localized(f, fa[f.num]));
export const filmsOf = (chapter: string): Film[] => films.filter((f) => f.chapter === chapter);
export const posterOf = (f: Film): string => `/pictures/films/${f.num.replace('.', '-')}.webp`;
