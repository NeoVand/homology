// flick.mjs scene t n [fps] [W] : n pictures in a row; where does something flash? (bright for one picture, or gone for one) → numbers and a map
import {launch} from '../../film2/eng.mjs'; import fs from 'node:fs'; import {execFileSync} from 'node:child_process';
const [,,S,T,N='12',F='30',W='1920']=process.argv; const b=await launch(),c=await b.newContext({viewport:{width:1920,height:1080},deviceScaleFactor:+W/1920}); await c.addInitScript(()=>localStorage.setItem('hc-theme','night')); const p=await c.newPage(); await p.goto('http://localhost:5300/v9c?s='+S); await p.waitForFunction(()=>window.at&&window.ready,null,{timeout:60000}); const d=`v9c/tmpj/fl_${S}`; fs.mkdirSync(d,{recursive:true});
for(let i=-1;i<+N;i++){ await p.evaluate(t=>{ window.at({t}); const g=document.querySelector('.gl canvas').getContext('webgl2'); g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4)); },+T+Math.max(0,i)/+F); if(i>=0) await p.screenshot({path:`${d}/${String(i).padStart(3,'0')}.png`}); } await b.close();
console.log(execFileSync('../pyv/bin/python',['-c',`
import cv2,glob,numpy as np
f=sorted(glob.glob('${d}/*.png'))[:${N}]; I=[cv2.imread(x).astype(np.int16) for x in f]; M=np.zeros(I[0].shape[:2]); C=[]
for a,b,c in zip(I,I[1:],I[2:]):
    lo=np.minimum(a,c).min(2); q=np.minimum(np.abs(b-a),np.abs(b-c)).max(2)*(np.sign(b-a)==np.sign(b-c)).any(2); M=np.maximum(M,q); C.append(int((q>40).sum()))
print('flashing dots per picture (>40):',C); ys,xs=np.where(M>40); print('total',len(ys)); 
if len(ys): print('box',xs.min(),ys.min(),xs.max(),ys.max())
cv2.imwrite('${d}/map.jpg',np.clip(M*3,0,255).astype(np.uint8))
`]).toString()); for(const x of fs.readdirSync(d)) if(x.endsWith('.png')&&+N>4) fs.unlinkSync(d+'/'+x);
