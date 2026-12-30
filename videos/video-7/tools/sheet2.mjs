// typesets the printed page of video 7 (1000 × 1280) once, at 3.2 times its size, and writes down where every word and sign stands
import { createRequire } from 'module'; import fs from 'fs'; import { execFileSync } from 'child_process';
const S='/tmp/claude-0/s/522685247607/scratchpad', R=createRequire(S+'/film/v1/package.json'), katex=R('katex'), { chromium } = createRequire('/opt/')('playwright');
const K=(s,n='')=>`<span class="q" data-n="${n}">`+katex.renderToString(s,{output:'html',trust:true,strict:false})+'</span>', D=(s)=>katex.renderToString(s,{output:'html',displayMode:true,trust:true,strict:false});
const W=(t)=>t.split(' ').map((x)=>x.startsWith('$')?K(x.slice(1).replace(/[.,]$/,''),'n')+(x.match(/[.,]$/)?.[0]??''):`<span class="q">${x}</span>`).join(' ');
const CSS=`<!doctype html><meta charset=utf-8><link rel=stylesheet href="file://${S}/film/v1/node_modules/katex/dist/katex.min.css"><style>
@font-face{font-family:EBG;font-weight:400 800;src:url(file://${S}/film/v1/static/ebg/eb-garamond-latin-wght-normal.woff2)}
@font-face{font-family:EBG;font-style:italic;font-weight:400 800;src:url(file://${S}/film/v1/static/ebg/eb-garamond-latin-wght-italic.woff2)}
*{margin:0;padding:0;box-sizing:border-box} body{width:1000px;height:1280px;background:#fff;color:#000;font:42px/1.52 EBG;position:relative} .q{display:inline-block;white-space:nowrap}
.b{position:absolute;left:112px;width:790px} .h{font-weight:640;font-size:48px;letter-spacing:.01em;margin-bottom:16px} .katex{font-size:1.02em} .f{margin:38px 0 30px;text-align:center} .f .katex{font-size:1.36em} .f .katex-display{margin:0}
.sq{display:inline-block;width:25px;height:25px;border:3px solid #000;position:absolute;right:22px;bottom:19px}
</style><body>
`;
const V={ theorem: `<div class=b style="top:124px"><div class=h><span class="q" data-n="theorem">Theorem</span></div><div>${['Let $n points lie on a circle, and join each','of them to every other one by a straight line.','If no three lines meet in one point inside','the circle, then they divide the disk into'].map(W).join('<br>')}</div>
<div class=f>${D(String.raw`\htmlData{n=one}{1}\;\htmlData{n=plus1}{+}\;\htmlData{n=c2}{\binom{n}{2}}\;\htmlData{n=plus2}{+}\;\htmlData{n=c4}{\binom{n}{4}}`)}</div><div>${W('pieces.')}</div></div>
<div class=b style="top:856px"><div class=h><span class="q" data-n="proof">Proof</span></div><div style="position:relative">${['Every line adds one piece, and every crossing','adds one more. Any two points give one line,','and any four points give one crossing.'].map(W).join('<br>')}<span class="sq" data-n="qed"></span></div></div>
</body>`,
 goldbach: `<div class=b style="top:124px"><div class=h><span class="q" data-n="theorem">Theorem</span></div><div><span style="font-size:56px">${['Every even number','from four on','is the sum of two primes.'].map(W).join('<br>')}</span></div></div><div class=b style="top:590px"><div class=h><span class="q" data-n="proof">Proof</span></div></div></body>`,
 conjecture: `<div class=b style="top:124px"><div class=h><span class="q" data-n="theorem">Conjecture</span></div><div><span style="font-size:56px">${['Every even number','from four on','is the sum of two primes.'].map(W).join('<br>')}</span></div></div></body>` };
for (const k of ['goldbach','conjecture']) V[k]=V[k].replaceAll('<div class=h>','<div class=h style="font-size:60px">');
const name=process.argv[2]??'theorem', html=CSS+V[name];

fs.writeFileSync(S+'/series/ep07/cake/sheet.html',html);
const b=await chromium.launch(), p=await b.newPage({viewport:{width:1000,height:1280},deviceScaleFactor:3.2}); await p.goto('file://'+S+'/series/ep07/cake/sheet.html'); await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(300);
const M=await p.evaluate(()=>[...document.querySelectorAll('.q,[data-n]')].filter((e,i,a)=>!(e.classList.contains('q')&&e.dataset.n&&0)).map(e=>{ let r=e.getBoundingClientRect(); if(e.closest('.f')){ const L=[...e.querySelectorAll('*')].filter(x=>!x.children.length&&x.textContent.replace(/[\u200b\s]/g,'')).map(x=>x.getBoundingClientRect()); if(L.length) r={left:Math.min(...L.map(x=>x.left)),right:Math.max(...L.map(x=>x.right)),top:Math.min(...L.map(x=>x.top)),bottom:Math.max(...L.map(x=>x.bottom))}; } const t=e.classList.contains('q')?e.innerText.replace(/\s+/g,''):''; return {n:e.dataset.n||'',t:t.toLowerCase().replace(/[^a-z]/g,''),x0:+r.left.toFixed(1),y0:+r.top.toFixed(1),x1:+r.right.toFixed(1),y1:+r.bottom.toFixed(1)}; }));
await p.screenshot({path:S+'/series/ep07/cake/sheet.png'}); await b.close();
fs.writeFileSync(S+'/film/v1/src/routes/v7/sheet_places'+(name==='theorem'?'':'_'+name)+'.json',JSON.stringify(M)); execFileSync('convert',[S+'/series/ep07/cake/sheet.png','-colorspace','Gray','-quality','95',S+'/film/v1/static/v7/sheet_'+name+'.webp']); execFileSync('convert',[S+'/series/ep07/cake/sheet.png','-resize','1000x',S+'/series/ep07/cake/sheet.jpg']); console.log(M.length,M.filter(x=>x.n).map(x=>x.n+' '+x.x0+' '+x.y0+' '+x.x1+' '+x.y1).join('\n'));
