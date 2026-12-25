// The pages beside the chapters, in one place for the top bar and the drawer:
// where they are, what they are for, and their two-tone icon.

import { GlossaryIcon, JourneyMapIcon, NotationSquareIcon, OnePageIcon, PuzzleIcon, SourcesIcon } from '$lib/icons';
import { t } from '$lib/i18n';
import type { Duo } from '$lib/components/ui/DuoIcon.svelte';

export interface ShelfItem {
	path: string;
	duo: Duo;
	readonly name: string;
	readonly what: string;
}

export const mapItem: ShelfItem = {
	path: '/map/',
	duo: { icon: JourneyMapIcon, tone: 'var(--gold-bright)', fill: [0, 3], accent: [3, 4], motion: 'hop' },
	get name() {
		return t('Map of the journey', 'نقشهٔ سفر');
	},
	get what() {
		return t('Which chapter builds on which', 'هر فصل روی کدام فصل‌ها بنا شده');
	}
};

export const shelf: ShelfItem[] = [
	{
		path: '/cheatsheet/',
		duo: { icon: OnePageIcon, tone: 'var(--violet)', fill: [3], accent: [0, 1, 2], motion: 'write' },
		get name() {
			return t('The story on one page', 'خلاصهٔ یک‌صفحه‌ای');
		},
		get what() {
			return t('The key definitions and theorems', 'مهم‌ترین تعریف‌ها و قضیه‌ها');
		}
	},
	{
		path: '/glossary/',
		duo: { icon: GlossaryIcon, tone: 'var(--teal)', fill: [1], accent: [0], motion: 'write' },
		get name() {
			return t('Glossary', 'واژه‌نامه');
		},
		get what() {
			return t('Every term, in plain words', 'همهٔ اصطلاح‌ها، به زبان ساده');
		}
	},
	{
		path: '/notation/',
		duo: { icon: NotationSquareIcon, tone: 'var(--blue)', fill: [1], accent: [0], motion: 'write' },
		get name() {
			return t('Notation', 'نمادها');
		},
		get what() {
			return t('How to read every symbol', 'هر نماد را چطور بخوانیم');
		}
	},
	{
		path: '/problems/',
		duo: { icon: PuzzleIcon, tone: 'var(--rose)', fill: [0], accent: [], motion: 'tilt' },
		get name() {
			return t('Open problems', 'مسئله‌های باز');
		},
		get what() {
			return t('What nobody can answer yet', 'سؤال‌هایی که هنوز هیچ‌کس جوابشان را نمی‌داند');
		}
	},
	{
		path: '/sources/',
		duo: { icon: SourcesIcon, tone: 'var(--green)', fill: [0, 4], accent: [2, 4, 5], motion: 'lean' },
		get name() {
			return t('Sources', 'منابع');
		},
		get what() {
			return t('Books, papers and lectures to go on with', 'کتاب‌ها، مقاله‌ها و درس‌هایی برای ادامهٔ راه');
		}
	}
];
