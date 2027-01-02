// flv.mjs scene t "js1" "js2" … : flashing dots (5 pictures, 30 per second) with each of these changes made after the scene has set itself
import {launch} from '../../film2/eng.mjs'; import fs from 'node:fs'; import {execFileSync} from 'node:child_process';
const [,,S,T,...J]=process.argv; const todo=J.map((j,i)=>[i,j]); async function run(){ const b=await launch(); while(todo.length){ const [i,j]=todo.shift(); const c=await b.newContext({viewport:{width:1920,height:1080},deviceScaleFactor:1}); await c.addInitScript(()=>localStorage.setItem('hc-theme','night')); const p=await c.newPage(); await p.goto('http://localhost:5300/v9c?s='+S); await p.waitForFunction(()=>window.at&&window.ready,null,{timeout:60000}); const d=`v9c/tmpj/fv_${i}`; fs.mkdirSync(d,{recursive:true}); await p.evaluate(j=>{ const s=window.stage; window.__c=window.__city; s.on(t=>{ const c=window.__city; eval(j); }); },j);
 for(let k=-1;k<5;k++){ await p.evaluate(t=>{ window.at({t}); const g=document.querySelector('.gl canvas').getContext('webgl2'); g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4)); },+T+Math.max(0,k)/30); if(k>=0) await p.screenshot({path:`${d}/${k}.png`}); } await c.close();
 console.log(j.slice(0,80),execFileSync('../pyv/bin/python',['-c',`
import cv2,glob,numpy as np
I=[cv2.imread(x).astype(np.int16) for x in sorted(glob.glob('${d}/*.png'))]; C=[]
for a,b,c in zip(I,I[1:],I[2:]):
    q=np.minimum(np.abs(b-a),np.abs(b-c)).max(2)*(np.sign(b-a)==np.sign(b-c)).any(2); C.append(int((q>40).sum()))
print(C)`]).toString().trim()); fs.rmSync(d,{recursive:true}); } await b.close(); }
await Promise.all([run(),run()]);
