import { json } from '@sveltejs/kit';
import { glossaryJson } from '$lib/pages/loads.server';

export const prerender = true;
export const GET = () => json(glossaryJson('fa'));
