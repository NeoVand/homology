// The boundary of a boundary, read line by line (Figure 0.9.7). A lemma of five lines; `signs` false leaves the minus out, and the lemma fails.
import { t } from '$lib/i18n';
/** corners 0, 1, 2; an edge [a, b] runs from a to b; ∂[0,1,2] = [1,2] − [0,2] + [0,1] */
export const EDGES: [number, number, 1 | -1][] = [
	[1, 2, 1],
	[0, 2, -1],
	[0, 1, 1]
];
/** how often every corner is left over when the boundary has been taken twice */
export function twice(signs = true): [number, number, number] {
	const n: [number, number, number] = [0, 0, 0];
	for (const [a, b, s] of EDGES) {
		n[b] += signs ? s : 1;
		n[a] -= signs ? s : 1;
	}
	return n;
}
export interface Line {
	/** what stands on the page; math in \( \) */
	page: string;
	/** what the reader asks and answers with the pencil */
	pencil: string;
	/** which of the two readings it matters for */
	uses?: boolean;
}
export const lines = (signs: boolean): Line[] => {
	const m = signs ? '-' : '+';
	return [
		{ page: t('Let \\([0,1,2]\\) be a triangle with the corners \\(0\\), \\(1\\) and \\(2\\).', 'فرض کنید \\([0,1,2]\\) مثلثی با رأس‌های \\(0\\) و \\(1\\) و \\(2\\) باشد.'), pencil: t('Who is on the stage? One triangle. The numbers are only names for its corners.', 'چه کسانی روی صحنه‌اند؟ یک مثلث. عددها فقط اسمِ رأس‌ها هستند.') },
		{ page: t(`Its boundary is \\(\\partial[0,1,2] = [1,2] ${m} [0,2] + [0,1]\\).`, `مرزش \\(\\partial[0,1,2] = [1,2] ${m} [0,2] + [0,1]\\) است.`), pencil: signs ? t('Every edge has an arrow, from the smaller number to the larger one. We walk once round, from \\(0\\) to \\(1\\) to \\(2\\) and home to \\(0\\). On the last edge we walk against its arrow. That is the minus.', 'هر یال یک پیکان دارد، از عددِ کوچک‌تر به بزرگ‌تر. یک بار دور می‌زنیم، از \\(0\\) به \\(1\\) به \\(2\\) و برگشت به \\(0\\). روی یالِ آخر خلافِ پیکانش می‌رویم. منفی یعنی همین.') : t('Now all three edges are taken along their arrows. That is no walk round the triangle any more: at the end one would have to jump.', 'حالا هر سه یال را در جهتِ پیکانشان گرفته‌ایم. این دیگر دور زدنِ مثلث نیست: جایی باید بپرید.'), uses: true },
		{ page: t('The boundary of an edge is its end minus its start: \\(\\partial[a,b] = b - a\\).', 'مرزِ یال، انتهایش است منهای ابتدایش: \\(\\partial[a,b] = b - a\\).'), pencil: t('A definition. No belief is needed, only an example: \\(\\partial[1,2] = 2 - 1\\). These are corners and not numbers, so please do not calculate.', 'این تعریف است. باور لازم ندارد، فقط یک مثال می‌خواهد: \\(\\partial[1,2] = 2 - 1\\). این‌ها رأس‌اند نه عدد، پس لطفاً حسابشان نکنید.') },
		{ page: t(`So \\(\\partial\\partial[0,1,2] = (2-1) ${m} (2-0) + (1-0)\\).`, `پس \\(\\partial\\partial[0,1,2] = (2-1) ${m} (2-0) + (1-0)\\).`), pencil: t('How did we get here? Line 3 was used three times, once in every term of line 2.', 'چطور به اینجا رسیدیم؟ خطِ ۳ را سه بار به کار بردیم، برای هر جملهٔ خطِ ۲ یک بار.') },
		signs
			? { page: t('Every corner appears twice, once with plus and once with minus. So \\(\\partial\\partial[0,1,2] = 0\\). ∎', 'هر رأس دو بار آمده، یک بار با مثبت و یک بار با منفی. پس \\(\\partial\\partial[0,1,2] = 0\\). ∎'), pencil: t('Check it: \\(2\\) and \\(-2\\), \\(-1\\) and \\(1\\), \\(0\\) and \\(-0\\). Every corner is the end of one step and the start of the next.', 'وارسی کنید: \\(2\\) و \\(-2\\)، \\(-1\\) و \\(1\\)، \\(0\\) و \\(-0\\). هر رأس آخرِ یک قدم است و اولِ قدمِ بعدی.'), uses: true }
			: { page: t('Every corner appears twice, but \\(2\\) comes with plus both times, and \\(0\\) with minus. What is left is twice \\(2\\) minus twice \\(0\\).', 'هر رأس دو بار آمده، ولی \\(2\\) هر دو بار با مثبت و \\(0\\) هر دو بار با منفی. آنچه می‌ماند دو تا \\(2\\) است منهای دو تا \\(0\\).'), pencil: t('So this is where the minus was needed. Without it the last line is wrong, and the lemma falls.', 'پس منفی همین‌جا لازم بود. بدونِ آن خطِ آخر غلط است و لم فرو می‌ریزد.'), uses: true }
	];
};
