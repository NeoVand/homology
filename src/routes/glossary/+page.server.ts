import { glossaryPage } from '$lib/pages/loads.server';

export const prerender = true;
export const load = () => glossaryPage('en');
