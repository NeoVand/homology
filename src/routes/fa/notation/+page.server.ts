import { notationPage } from '$lib/pages/loads.server';

export const prerender = true;
export const load = () => notationPage('fa');
