// The names of the solids of §2.6, in the language of the page. (Call it where the name is drawn.)
import { isolateMath, t } from '$lib/i18n';

export function solidName(k: string): string {
	switch (k) {
		case 'tetrahedron':
			return t('Tetrahedron', 'چهاروجهی');
		case 'cube':
			return t('Cube', 'مکعب');
		case 'octahedron':
			return t('Octahedron', 'هشت‌وجهی');
		case 'dodecahedron':
			return t('Dodecahedron', 'دوازده‌وجهی');
		case 'icosahedron':
			return t('Icosahedron', 'بیست‌وجهی');
		case 'prism':
			return t('Hexagonal prism', 'منشور شش‌ضلعی');
		case 'pyramid':
			return t('Square pyramid', 'هرم مربعی');
		default:
			return t('Football', 'توپ فوتبال');
	}
}

/** What its faces are. */
export function solidFaces(k: string): string {
	switch (k) {
		case 'tetrahedron':
			return t('Four triangles.', 'چهار مثلث.');
		case 'cube':
			return t('Six squares.', 'شش مربع.');
		case 'octahedron':
			return t('Eight triangles, four at each corner.', 'هشت مثلث که در هر گوشه چهار تایشان به هم می‌رسند.');
		case 'dodecahedron':
			return t('Twelve pentagons, three at each corner.', 'دوازده پنج‌ضلعی که در هر گوشه سه تایشان به هم می‌رسند.');
		case 'icosahedron':
			return t('Twenty triangles, five at each corner.', 'بیست مثلث که در هر گوشه پنج تایشان به هم می‌رسند.');
		case 'prism':
			return t('Two hexagons and six rectangles.', 'دو شش‌ضلعی و شش مستطیل.');
		case 'pyramid':
			return t('One square and four triangles.', 'یک مربع و چهار مثلث.');
		default:
			return t('Twelve pentagons and twenty hexagons, sewn together.', 'دوازده پنج‌ضلعی و بیست شش‌ضلعی که به هم دوخته شده‌اند.');
	}
}

/**
 * isolateMath for Persian sentences that also hold sums of bare numbers, "−1 + 2 − 1 = 0":
 * it leaves those alone, since they have no letters, and the browser would turn them round.
 */
export function isolateSums(fa: string): string {
	return isolateMath(fa).replace(/([\u0600-\u06ff:] )(−?\d+(?: [−+=] −?\d+)+)/g, '$1\u2066$2\u2069');
}
