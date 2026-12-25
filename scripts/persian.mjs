// Checks the spelling conventions of docs/PERSIAN.md in the Persian text of the
// book, and compares the formulas of a Persian page with those of the English one.
//
//   node scripts/persian.mjs                 every Persian page, glossary and figure
//   node scripts/persian.mjs <file…>         only these files
//   node scripts/persian.mjs --formulas …    also list formulas found in one edition only
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const args = process.argv.slice(2);
const withFormulas = args.includes('--formulas');
let files = args.filter((a) => !a.startsWith('--'));
const walk = (dir) => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]));
if (!files.length) files = walk('src').filter((f) => /\.(svelte|ts)$/.test(f) && !/\.test\.ts$|util\/text\.ts$/.test(f));

const FA = '\u0600-\u06FF';
const LETTER = '\u0621-\u064A\u066E-\u06D3';
const Z = '\u200c';
const E = `(?![${LETTER}\u064B-\u0652\u0654${Z}])`;
const B = `(?<![${LETTER}\u064B-\u0652\u0654${Z}])`;
const rules = [
	[/[يكةى]/, 'Arabic letter: use ی, ک, ه'],
	[/ۀ/, 'write هٔ (two characters), not ۀ'],
	[/[٠-٩]/, 'Arabic digit: use ۰–۹'],
	[new RegExp(`ه${Z}ی${E}(?= [${LETTER}])`), 'ezafe after silent ه is هٔ'],
	[new RegExp(`${B}ن?می [${LETTER}]`), 'half-space after می / نمی'],
	[new RegExp(`${B}ن?می(?!${Z})(?:شو|کن|ده|توان|گوی|دان(?:یم|ید|ند|م|د)|ساز|گیر|بین|خواه|رس|رو|مان|آی|شمار|گرد)`), 'half-space after می / نمی'],
	[new RegExp(`[${LETTER}] ها(?:ی|یی|یش|یشان|یمان)?${E}`), 'half-space before ها'],
	[new RegExp(`[${LETTER}] (?:تر|ترین)${E}`), 'half-space before تر / ترین'],
	[/(?<=[\u0600-\u06FF]) +[،؛؟!:.»](?!\S*\w)/, 'space before a punctuation mark'],
	[/« | »/, 'space inside «»'],
	[/[،؛](?=[\u0621-\u064A\u066E-\u06D3])/, 'no space after a punctuation mark'],
	[new RegExp(`[${LETTER}\u064B-\u0654] ?[,;?]`), 'Latin punctuation: use ، ؛ ؟'],
	[new RegExp(`[${LETTER}]["“”]|["“”][${LETTER}]`), 'Latin quotation marks: use « »', 'markup'],
	[new RegExp(`(?<![\\w.\\-/#\u2066]|[=+−×<>≤≥∘∖] ?)\\d+(?:\\.\\d+)?(?![\\w\u2069])(?=[^\\w]{0,2}[${LETTER}])|(?<=[${LETTER}] )\\d+(?![\\w.])`), 'Latin digits in Persian prose'],
	[/[\u0621-\u06D3]  +[\u0621-\u06D3]/, 'double space'],
	[new RegExp(`${B}(?:می${Z}باش(?:د|ند)|می${Z}بایست|بایستی|توسط|پیرامونِ?)${E}`), 'stiff word (see “The voice”)'],
	[new RegExp(`${B}آن${Z}گاه${E}`), 'write آنگاه, joined'],
	[new RegExp(`${B}طوقه(?!»)`), 'loop is حلقه'],
	[new RegExp(`${B}رویه(?:ٔ|${Z}ای|${Z}ها|ای)?${E}`), 'surface is سطح'],
	[new RegExp(`${B}خم(?:ی|${Z}ها|ِ)?${E}(?! ?(?:کرد|کن|ش|می|نمی|و ))`), 'curve is منحنی'],
	[new RegExp(`${B}واژه(?!${Z}نامه)`), 'word is کلمه'],
	[new RegExp(`${B}(?:کاواک|رایانه|وبگاه|درس${Z}نامه)|${B}فروکاس`), 'word of the first edition (see “Terms”)'],
	[new RegExp(`${B}درست وقتی${E}`), 'exactly when: اگر و تنها اگر, or «فقط وقتی … که»'],
	[new RegExp(`${B}(?:هنگامی که|به شمار می${Z}(?:آی|رو)|جان به در|از این رو${E}|بدین|این${Z}گونه|چنین است که|گفتنی است|شایان)`), 'stiff phrase (see “The voice”)'],
	[/[\u200e\u200f]/, 'stray direction mark'],
	[new RegExp(`${Z}(?=[\\s،؛؟.!:»)]|$)|(?<=\\s)${Z}`), 'half-space at the edge of a word']
];

const blank = (s) => s.replace(/[^\n]/g, ' ');
let count = 0;
const say = (file, line, msg, text) => {
	count++;
	console.log(`${file}:${line}  ${msg}\n      ${text.trim()}`);
};

function mask(src, svelte) {
	let s = src.replace(/<!--[\s\S]*?-->/g, blank).replace(/(^|[^:'"\\])\/\/[^\n]*/g, (m, a) => a + blank(m.slice(a.length)));
	s = s.replace(/\/\*[\s\S]*?\*\//g, blank).replace(/<style[\s\S]*?<\/style>/g, blank);
	s = s.replace(/\\{1,2}\(([\s\S]*?)\\{1,2}\)/g, (m) => (/\n/.test(m) ? m.replace(/[^\n]/g, '¤') : '¤'.repeat(m.length))).replace(/\\\[([\s\S]*?)\\\]/g, blank);
	// tags: keep only attribute values that hold Persian
	if (svelte) s = s.replace(/<\/?[a-zA-Z][^<>]*>/g, (m) => (new RegExp(`[${FA}]`).test(m) ? m : m.replace(/[^\n]/g, '¤')));
	return s;
}

const formulas = (src) => {
	const s = src.replace(/<!--[\s\S]*?-->/g, '');
	return [...s.matchAll(/\\\(([\s\S]*?)\\\)|\\\[([\s\S]*?)\\\]/g)].map((m) =>
		(m[1] ?? m[2])
			.replace(/\\(text|textit|textbf|textrm|mbox)\s*\{(?:[^{}]|\{[^{}]*\})*\}/g, (m) => [...m.matchAll(/\$([^$]*)\$/g)].map((x) => x[1].replace('\\scriptstyle ', '')).join(''))
			.replace(/\s+/g, '')
			.replace(/[.,;:]$/, '')
	);
};

for (const f of files) {
	const src = readFileSync(f, 'utf8');
	if (!new RegExp(`[${LETTER}]`).test(src)) continue;
	const lines = mask(src, f.endsWith('.svelte')).split('\n');
	const shown = src.split('\n');
	lines.forEach((l, i) => {
		if (!new RegExp(`[${LETTER}]`).test(l)) return;
		for (const [re, msg, only] of rules) {
			if (only === 'markup' && /['"`]\s*[,)}]|=\{?"|: '/.test(shown[i])) continue;
			const m = re.exec(l);
			if (m) say(relative('.', f), i + 1, msg, '…' + shown[i].slice(Math.max(0, m.index - 25), m.index + 30) + '…');
		}
	});
	const en = f.replace('src/routes/fa/', 'src/routes/');
	if (withFormulas && en !== f && existsSync(en) && !src.includes('AwaitingTranslation')) {
		const a = formulas(readFileSync(en, 'utf8'));
		const b = formulas(src);
		const only = (x, y) => [...new Set(x)].filter((t) => !y.includes(t));
		const [e, p] = [only(a, b), only(b, a)];
		console.log(`\n${relative('.', f)}: ${a.length} formulas in English, ${b.length} in Persian`);
		if (p.length) console.log('  only in Persian:\n    ' + p.join('\n    '));
		if (e.length) console.log('  only in English:\n    ' + e.join('\n    '));
	}
}
console.log(count ? `\n${count} to look at` : 'spelling conventions: nothing to report');
process.exitCode = count ? 1 : 0;
