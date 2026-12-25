// Night and day. The book is drawn for the night; twin.js knows the day twin of every colour, and
// preprocess.js writes it into the styles and the markup. This file holds the switch, and the
// two ways a script asks for a colour:
//
//   both('#5fd6cf')   for anything CSS will draw (an attribute, a style): right at any time
//   now('#5fd6cf')    for a canvas, which must be given one colour: draw again when theme.day changes
import { browser } from '$app/environment';
import { dayText, pair, pairFor, palette, pick } from './twin.js';

const KEY = 'hc-theme';

/** `day` is true while the book is in its light edition (app.html sets it before the first paint: the reader's choice, else the device's) */
export const theme = $state({ day: browser && document.documentElement.dataset.theme === 'day' });

/** a night colour together with its twin, as one CSS colour */
export function both(night: string, day?: string): string {
	return day === undefined ? pairFor(night) : pair(night, day);
}

/** one plain colour, for right now: takes a colour, a name from the palette, or what both() gave */
export function now(c: string, day?: string): string {
	if (c in palette) return palette[c as keyof typeof palette][theme.day ? 1 : 0];
	if (c.includes('var(--')) return pick(c, theme.day);
	return theme.day ? (day ?? dayText(c, 'line')) : c;
}

/** a text with every pair in it reduced to the colour of the night */
export const plain = (s: string): string => pick(s, false);

function apply(day: boolean) {
	const root = document.documentElement;
	if (day) root.dataset.theme = 'day';
	else delete root.dataset.theme;
	document.querySelector('meta[name="theme-color"]')?.setAttribute('content', day ? '#fbf7ee' : '#060912');
	document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', day ? 'light' : 'dark');
	theme.day = day;
}

/** what the reader asked for last: the page follows a moment later, and may be asked again before that */
let wanted = theme.day;

/** true once the switch was used on this page (a choice made earlier, or in another tab, is in the storage) */
let chosen = false;
function choose(day: boolean) {
	chosen = true;
	try {
		localStorage.setItem(KEY, day ? 'day' : 'night');
	} catch {
		// private windows may refuse: the choice then lasts as long as the page
	}
}
function hasChosen(): boolean {
	try {
		return chosen || localStorage.getItem(KEY) !== null;
	} catch {
		return chosen;
	}
}
// until the reader uses the switch the book goes with the device, also while a page is open
if (browser)
	matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
		if (!hasChosen()) apply((wanted = e.matches));
	});

/** Change over, the new light spreading from the point (x, y) of the window. */
export function turnLight(x = innerWidth / 2, y = 0) {
	const day = (wanted = !wanted);
	choose(day);
	const root = document.documentElement;
	if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return apply(day);
	root.dataset.turning = '';
	const change = document.startViewTransition(() => apply(day));
	const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
	change.ready
		.then(() =>
			root.animate(
				{ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] },
				{ duration: 650, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' }
			)
		)
		.catch(() => {});
	change.finished.catch(() => {}).then(() => delete root.dataset.turning);
}
