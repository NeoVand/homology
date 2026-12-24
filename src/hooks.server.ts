import type { Handle } from '@sveltejs/kit';
import { langOfRoute, setServerLang } from '$lib/i18n';

// <html lang dir> are part of app.html, outside the reach of any component.
export const handle: Handle = ({ event, resolve }) => {
	const lang = langOfRoute(event.route.id);
	setServerLang(lang);
	return resolve(event, {
		transformPageChunk: ({ html }) => html.replace('%lang%', lang).replace('%dir%', lang === 'fa' ? 'rtl' : 'ltr')
	});
};
