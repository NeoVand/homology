// strip.mjs scene out t1 t2 …  : stills at chosen moments, side by side
import fs from 'node:fs'; import {execSync} from 'node:child_process'; import {launch} from '../../film2/eng.mjs'; import {lens,eye} from '../cam4k.mjs';
const [,,s,out,...T]=process.argv, b=await launch(), c=await lens(b,2), p=await c.newPage(); p.on('console',m=>/error/i.test(m.text())&&console.log(m.text().slice(0,300))); await p.goto('http://localhost:5300/v3?s='+s); await p.waitForFunction(()=>window.at&&window.ready); const e=await eye(c,p,2), F=[];
for(const [i,t] of T.entries()){ await p.evaluate(t=>{window.at({t});window.at({t})},+t); await p.waitForTimeout(60); const f=`p/st-${s}-${i}.jpg`; fs.writeFileSync(f,await e.shot(95)); F.push(f); } await b.close();
const n=Math.min(3,F.length); execSync(`montage ${F.join(' ')} -resize 660x -tile ${n}x -geometry +3+3 ${out}`);
