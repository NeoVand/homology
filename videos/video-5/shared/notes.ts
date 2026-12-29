// the footnotes: short, quiet lines at the bottom left that give a notation its name and say in which chapter it is taught
import katex from 'katex';
import { katexOptions } from '$lib/katex/macros.js';
import N from './notes.json';
export type Note = [number, number, string[], string | null, number?, number?];
export const notes = N as unknown as Note[];
const tex = (s: string) => s.replace(/\$([^$]+)\$/g, (_, m) => `<span class="m">${katex.renderToString(m, { ...katexOptions, displayMode: false, throwOnError: true, strict: false, output: 'html' } as any)}</span>`);
/** one footnote as an element of its own, laid out at 1920 × 1080: a short thin rule, one or two lines, the chapter in gold */
export function noteEl(n: Note): HTMLDivElement {
	const e = document.createElement('div'), L = n[2]; e.className = 'fn'; if (n[4]) e.style.left = n[4] + 'px'; if (n[5]) e.classList.add('pad'); e.innerHTML = `<i></i>${L.map((l, i) => `<p>${tex(l)}${i === L.length - 1 && n[3] ? `<b>${n[3]}</b>` : ''}</p>`).join('')}`; return e;
}
export const fnCss = `.fn{position:absolute;left:92px;bottom:36px;visibility:visible;font:400 31px/38px 'EB Garamond',Georgia,serif;color:#b9c3de;white-space:nowrap}.fn *{visibility:visible}.fn.pad{isolation:isolate}.fn.pad::before{content:'';position:absolute;z-index:-1;left:-190px;right:-170px;top:-70px;bottom:-110px;background:radial-gradient(closest-side,rgba(6,9,24,.96) 52%,rgba(6,9,24,.72) 74%,rgba(6,9,24,0));}.fn i{display:block;width:64px;height:1.5px;background:#f3c46c;opacity:.55;margin:0 0 9px 1px}.fn p{margin:0}.fn .m{color:#c6cee4}.fn .m .katex{font-size:.94em}.fn b{font-weight:400;font-style:italic;color:#d3b070;margin-left:.85em}`;
