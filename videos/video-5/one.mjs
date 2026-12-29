// one.mjs scene t out.png : one still of a scene without any text, 1280x720 (for the closing board)
import fs from 'node:fs'; import {execFileSync} from 'node:child_process'; import {launch} from '../../film2/eng.mjs'; import {lens,eye} from '../cam4k.mjs';
const [,,n,t,out]=process.argv, D=2, b=await launch(), c=await lens(b,D), p=await c.newPage(); await p.goto('http://localhost:5300/v5?s='+n); await p.waitForFunction(()=>window.at&&window.ready,null,{timeout:40000}); const e=await eye(c,p,D);
await p.evaluate(()=>{ stage.items?.forEach?.(()=>0); const s=document.createElement('style'); s.textContent='.katex,.katex *,.word{visibility:hidden!important}'; document.head.append(s); }); for(let i=0;i<2;i++) await p.evaluate(t=>window.at({t}),+t);
fs.writeFileSync(out+'.jpg',await e.shot(98)); execFileSync('convert',[out+'.jpg','-resize','1280x720',out]); fs.rmSync(out+'.jpg'); await b.close();
