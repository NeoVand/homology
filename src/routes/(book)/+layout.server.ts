import { chapterIdFromRoute } from '$lib/content/toc';
import { chapterCitations } from '$lib/pages/loads.server';

export const load = ({ route }) => chapterCitations(chapterIdFromRoute(route.id), 'en');
