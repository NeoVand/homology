// seam.mjs scene:t … : is a picture the same, whether the film ran up to it or started there?  (difference in the text only)
import fs from 'node:fs'; import {launch} from '../../film2/eng.mjs'; import {lens,eye} from '../cam4k.mjs';
const D=+(process.env.D??1), b=await launch(), css=(process.env.CSS??'').split('|'); fs.mkdirSync('look/seam',{recursive:true});
for(const j of process.argv.slice(2)) for(const [ci,c] of css.entries()){ const [n,t]=[j.split(':')[0],+j.split(':')[1]], S=[]; for(const run of [240,0]){ const cx=await lens(b,D), p=await cx.newPage(); await p.goto('http://localhost:5300/v4?s='+n); await p.waitForFunction(()=>window.at&&window.ready,null,{timeout:30000}); if(c) await p.addStyleTag({content:c}); const e=await eye(cx,p,D); const T=await p.evaluate(()=>stage.a)+t; for(let f=run;f>=0;f-=f>20?20:1){ await p.evaluate(t=>window.at({t}),T-f/60); await e.shot(50); } S.push(await e.shot(100)); await cx.close(); }
 const [x,y]=S.map((s,i)=>{ const f=`look/seam/${n}-${ci}-${i}.jpg`; fs.writeFileSync(f,s); return f; }); console.log(n,t,c||'as it is',x); }
await b.close();
