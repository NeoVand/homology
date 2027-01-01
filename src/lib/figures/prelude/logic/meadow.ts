// Llamas, animals and a teapot: an implication, its converse and its contrapositive, and who breaks which (from the eighth film).
import { t } from '$lib/i18n';

export type Sentence = 'itself' | 'converse' | 'contrapositive';
export interface Somebody {
	/** the picture: static/pictures/logic/<pic>.webp */
	pic: string;
	name: string;
	llama: boolean;
	animal: boolean;
	/** middle and height in the wide picture (940 × 430) and in the narrow one (340 × 432) */
	wide: [number, number, number];
	narrow: [number, number, number];
}

export const everybody = (): Somebody[] => {
	const one = (pic: string, name: string, wide: Somebody['wide'], narrow: Somebody['narrow'], kind: 'llama' | 'animal' | 'thing' = 'animal'): Somebody => ({
		pic,
		name,
		wide,
		narrow,
		llama: kind === 'llama',
		animal: kind !== 'thing'
	});
	return [
		one('head-llama1', t('the white llama', 'لامای سفید'), [148, 192, 103], [102, 108, 72], 'llama'),
		one('head-llama2', t('the brown llama', 'لامای قهوه‌ای'), [242, 184, 107], [170, 104, 74], 'llama'),
		one('head-llama3', t('the black llama', 'لامای سیاه'), [336, 192, 103], [238, 108, 72], 'llama'),
		one('head-alpaca', t('the alpaca', 'آلپاکا'), [474, 192, 96], [283, 220, 54]),
		one('head-cat', t('the cat', 'گربه'), [612, 144, 102], [114, 284, 52]),
		one('head-penguin', t('the penguin', 'پنگوئن'), [312, 57, 64], [121, 34, 35]),
		one('head-owl', t('the owl', 'جغد'), [404, 57, 70], [170, 29, 37]),
		one('head-fox', t('the fox', 'روباه'), [501, 78, 82], [218, 34, 38]),
		one('head-elephant', t('the elephant', 'فیل'), [668, 255, 88], [210, 224, 54]),
		one('head-dog', t('the dog', 'سگ'), [566, 277, 90], [135, 222, 56]),
		one('head-horse', t('the horse', 'اسب'), [474, 323, 100], [66, 220, 62]),
		one('head-tortoise', t('the tortoise', 'لاک‌پشت'), [368, 364, 66], [177, 292, 44]),
		one('head-frog', t('the frog', 'قورباغه'), [266, 360, 60], [237, 288, 40]),
		one('teapot', t('the teapot', 'قوری'), [858, 290, 124], [284, 382, 88], 'thing')
	];
};

/** the sentence “if P, then Q” about one of them: P and Q */
export const parts = (s: Sentence, x: { llama: boolean; animal: boolean }): [boolean, boolean] =>
	s === 'itself' ? [x.llama, x.animal] : s === 'converse' ? [x.animal, x.llama] : [!x.animal, !x.llama];
/** it keeps the promise, breaks it, or the sentence does not speak of it at all */
export function verdict(s: Sentence, x: { llama: boolean; animal: boolean }): 'keeps' | 'breaks' | 'silent' {
	const [p, q] = parts(s, x);
	return !p ? 'silent' : q ? 'keeps' : 'breaks';
}
