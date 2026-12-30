// node kit/gold.mjs KEY … : the golden portraits of the films as pictures with a clear ground → thumb/out/gold_KEY.png
import { createRequire } from 'node:module'; const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'); import fs from 'fs';
const b=await chromium.launch(), p=await b.newPage(); await p.goto('http://localhost:5300/v4s_hair'); await p.waitForFunction(()=>window.ready);
for(const k of process.argv.slice(2)){ const u=await p.evaluate(async k=>{ const m=await import('/src/routes/v1/who.ts'); const f=m.golden??m.gold??Object.values(m).find(f=>typeof f==='function'&&f.length===1); return await f(k); },k); fs.writeFileSync(`thumb/out/gold_${k}.png`,Buffer.from(u.split(',')[1],'base64')); console.log(k,u.length); } await b.close();
