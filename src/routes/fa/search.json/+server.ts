import { json } from '@sveltejs/kit';
import { searchJson } from '$lib/pages/loads.server';

export const prerender = true;
export const GET = () => json(searchJson('fa'));
