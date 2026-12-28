// hop.mjs part/of scene:a:b … : every single picture between a and b, and where one differs suddenly from the next (jumps against the change just before and after)
import fs from 'node:fs'; import {launch} from '/tmp/claude-0/s/522685247607/scratchpad/film2/eng.mjs';
import {lens} from '/tmp/claude-0/s/522685247607/scratchpad/series/cam4k.mjs'; const [me,of]=process.argv[2].split('/').map(Number), J=process.argv.slice(3).map(x=>x.split(':')).filter((_,i)=>i%of===me), b=await launch(); fs.mkdirSync('p/hop',{recursive:true});
for(const [n,a,z] of J){ const cx=await lens(b,1), p=await cx.newPage(); await p.goto('http://localhost:5300/v4?s='+n); await p.waitForFunction(()=>window.ready,null,{timeout:30000}); await p.evaluate(t=>{window.at({t}); window.at({t});},+a); let i=0; for(let f=Math.round(a*60);f<=Math.round(z*60);f++){ await p.evaluate(t=>window.at({t}),f/60); await p.screenshot({path:`p/hop/${n}-${f}.jpg`,type:'jpeg',quality:90}); i++; } await cx.close(); }
await b.close();
