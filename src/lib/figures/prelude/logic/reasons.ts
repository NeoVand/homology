// What the building of reasons stands for (the figure “Take one stone away”): Euclid's own way to the angle sum of a triangle, in the
// first book of the Elements. Which proof there uses what is written down below, and what falls with which stone is worked out from it.
import { t } from '$lib/i18n';

export type Part = 'lookout' | 'hall' | 'arch';
/** from the bottom to the top, and the proposition of Euclid behind each (the corollary is ours) */
export const PARTS: Part[] = ['arch', 'hall', 'lookout'];
export const PROPOSITION: Record<Part, number> = { arch: 29, hall: 32, lookout: 33.5 };

/**
 * Euclid, Elements I: what each proof cites. Numbers are propositions, P1 to P5 the postulates. The references are those of Heath's
 * edition; P4 stands where he writes it out (I.14, I.15, I.28). Only what the angle sum leads back to. 33.5 is the four-sided shape.
 */
export const EUCLID: Record<number, (number | `P${1 | 2 | 3 | 4 | 5}`)[]> = {
	1: ['P1', 'P3'],
	2: ['P1', 'P2', 'P3', 1],
	3: ['P3', 2],
	4: [],
	5: ['P1', 'P2', 3, 4],
	7: ['P1', 5],
	8: [7],
	9: ['P1', 1, 3, 8],
	10: [1, 4, 9],
	11: ['P1', 1, 3, 8],
	13: [11],
	15: ['P4', 13],
	16: ['P1', 'P2', 3, 4, 10, 15],
	20: ['P1', 'P2', 3, 5, 19],
	18: ['P1', 3, 5, 16],
	19: [5, 18],
	22: ['P1', 'P3', 3, 20],
	23: ['P1', 8, 22],
	27: [16],
	28: ['P4', 13, 15, 27],
	29: ['P5', 13, 15],
	31: ['P1', 'P2', 23, 27],
	32: ['P2', 13, 29, 31],
	33.5: ['P1', 32]
};

/** the postulates that a proposition stands on, all the way down */
export function grounds(n: number): Set<number> {
	const [out, seen] = [new Set<number>(), new Set<number>()];
	const go = (k: number) => {
		if (seen.has(k)) return;
		seen.add(k);
		for (const x of EUCLID[k]) typeof x === 'number' ? go(x) : out.add(+x[1]);
	};
	go(n);
	return out;
}
/** what loses its proof when foundation stone i (0 to 4) is taken away, from the bottom to the top */
export const falls = (i: number): Part[] => PARTS.filter((p) => grounds(PROPOSITION[p]).has(i + 1));

export interface Sentence {
	kind: string;
	says: string;
	why: string;
}
export const parts = (): Record<Part | 'plan', Sentence> => ({
	lookout: {
		kind: t('Corollary', 'نتیجه'),
		says: t('The four angles of a four-sided shape add up to \\(360°\\).', 'جمعِ چهار زاویهٔ چهارضلعی \\(360°\\) است.'),
		why: t('Cut it into two triangles. Each of them brings \\(180°\\).', 'آن را به دو مثلث ببُرید. زاویه‌های هر کدام روی هم \\(180°\\) می‌شوند.')
	},
	hall: {
		kind: t('Theorem', 'قضیه'),
		says: t('The three angles of a triangle add up to \\(180°\\).', 'جمعِ سه زاویهٔ مثلث \\(180°\\) است.'),
		why: t(
			'Draw the parallel through the top corner. By the lemma, the two lower angles turn up again beside the third one. Together they make half a turn.',
			'از رأسِ بالا خطی موازیِ ضلعِ پایین بکشید. طبقِ لم، دو زاویهٔ پایینی دو طرفِ زاویهٔ سوم هم پیدا می‌شوند. هر سه با هم نیم‌دور می‌سازند.'
		)
	},
	arch: {
		kind: t('Lemma', 'لم'),
		says: t('Two lines are parallel, and a third one crosses them. Then it makes the same angle with both.', 'اگر دو خط موازی باشند و خطِ سومی هر دو را قطع کند، با هر دو یک زاویه می‌سازد.'),
		why: t(
			'If the angles were different, the two on one side would add up to less than two right angles. By the fifth sentence, the lines would meet there. But parallels never meet.',
			'اگر این زاویه‌ها فرق داشتند، در یک طرف جمعِ دو زاویهٔ داخلی از دو قائمه کمتر می‌شد. آن‌وقت طبقِ جملهٔ پنجم دو خط در همان طرف به هم می‌رسیدند. ولی خط‌های موازی هیچ‌وقت به هم نمی‌رسند.'
		)
	},
	plan: {
		kind: t('Definition', 'تعریف'),
		says: t('Two lines in a plane are called parallel if they never meet.', 'به دو خطِ صفحه موازی می‌گوییم اگر هیچ‌وقت به هم نرسند.'),
		why: t(
			'A definition is a plan. It says exactly what is meant, and nothing more. There is nothing to prove, and it needs no ground.',
			'تعریف مثلِ نقشهٔ ساختمان است. فقط دقیق می‌گوید منظور چیست. چیزی برای ثابت کردن ندارد، و زمینی هم لازم ندارد.'
		)
	}
});

/** the five postulates, in the words of the chapter, and where the building needs each of them */
export const stones = (): { says: string; need: string }[] => [
	{
		says: t('From any point to any other one can draw a straight line.', 'از هر نقطه به هر نقطهٔ دیگر می‌شود یک خطِ راست کشید.'),
		need: t('Every proof in this building begins with a drawing, and the first thing one draws is a line from one point to another.', 'هر اثباتی در این ساختمان با یک شکل شروع می‌شود، و اولین چیزی که می‌کشیم خطی است از یک نقطه به نقطهٔ دیگر.')
	},
	{
		says: t('A straight line can be made longer at both ends.', 'هر خطِ راستی را می‌شود از دو سرش ادامه داد.'),
		need: t('The fifth sentence speaks of lines that are made long enough. That one may make them longer is the second sentence.', 'جملهٔ پنجم از خط‌هایی حرف می‌زند که به‌اندازهٔ کافی ادامه‌شان داده‌ایم. اینکه اصلاً می‌شود ادامه‌شان داد حرفِ جملهٔ دوم است.')
	},
	{
		says: t('Around any point one can draw a circle of any size.', 'دورِ هر نقطه‌ای می‌شود دایره‌ای به هر اندازه کشید.'),
		need: t('The lemma counts in right angles, and Euclid builds every right angle with circles.', 'لم با زاویهٔ قائمه حساب می‌کند، و اقلیدس هر زاویهٔ قائمه‌ای را به کمکِ دایره می‌سازد.')
	},
	{
		says: t('All right angles are equal.', 'همهٔ زاویه‌های قائمه با هم برابرند.'),
		need: t('“Less than two right angles” only says something if all right angles are equally large. So even the fifth sentence leans on the fourth.', '«از دو قائمه کمتر» فقط وقتی معنی دارد که همهٔ قائمه‌ها یک اندازه باشند. پس حتی جملهٔ پنجم هم به جملهٔ چهارم تکیه دارد.')
	},
	{
		says: t(
			'If a line crosses two others, and on one side the two angles inside add up to less than two right angles, then these two lines meet on that side if they are made long enough.',
			'اگر خطی دو خطِ دیگر را قطع کند و در یک طرفش جمعِ دو زاویهٔ داخلی از دو قائمه کمتر باشد، آن دو خط، اگر به‌اندازهٔ کافی ادامه‌شان بدهیم، در همان طرف به هم می‌رسند.'
		),
		need: t('The lemma stands on it directly: it is the one place in the proof that says when two lines meet.', 'لم یک‌راست روی همین ایستاده: تنها جای اثبات است که می‌گوید دو خط کِی به هم می‌رسند.')
	}
];
