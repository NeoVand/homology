// dz.mjs scene t x y : the place x,y at 3x, and beside it what changes when the camera's near plane moves
import fs from 'node:fs'; import {launch} from '../film2/eng.mjs'; import {lens} from './cam4k.mjs';
const b=await launch(); const A=process.argv.slice(2), J=[]; for(let i=0;i<A.length;i+=4) J.push(A.slice(i,i+4));
await Promise.all(J.map(async([s,t,x,y],n)=>{ const c=await lens(b,1),p=await c.newPage(); await p.goto('http://localhost:5300/'+(process.env.V??'v2')+'?s='+s); await p.waitForFunction(()=>window.at&&window.ready,null,{timeout:60000});
 const u=await p.evaluate(([t,x,y])=>{ const S=stage; window.at({t}); window.at({t}); const c=S.r.domElement, grab=()=>{ const k=document.createElement('canvas'); k.width=k.height=240; k.getContext('2d').drawImage(c,x-120,y-120,240,240,0,0,240,240); return k; }; const a=grab(), n=S.cam.near; S.cam.near=n*1.37; S.cam.updateProjectionMatrix(); S.r.render(S.scene,S.cam); const b=grab(); S.cam.near=n; S.cam.updateProjectionMatrix();
  const o=document.createElement('canvas'); o.width=1440; o.height=720; const g=o.getContext('2d'); g.imageSmoothingEnabled=false; g.drawImage(a,0,0,720,720); const P=a.getContext('2d').getImageData(0,0,240,240),Q=b.getContext('2d').getImageData(0,0,240,240); for(let i=0;i<P.data.length;i++) if(i%4<3) P.data[i]=Math.min(255,6*Math.abs(P.data[i]-Q.data[i])); a.getContext('2d').putImageData(P,0,0); g.drawImage(a,720,0,720,720); return o.toDataURL('image/png'); },[+t,+x,+y]);
 fs.writeFileSync(`p2/zf/d${n}.png`,Buffer.from(u.split(',')[1],'base64')); }));
await b.close();
