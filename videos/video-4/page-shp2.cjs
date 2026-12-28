const {chromium,devices}=require('playwright'); const [A,B,PORT]=process.argv.slice(2).map(Number);
(async()=>{ const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}); const p=await b.newPage({viewport:{width:900,height:800}}); const L=[]; p.on('pageerror',e=>L.push('ERR '+e.message)); p.on('requestfailed',r=>{ if(!/ABORTED/.test(r.failure().errorText)) L.push('FAIL '+r.url()); });
await p.goto('http://localhost:'+PORT+'/'); await p.waitForTimeout(800); const S=JSON.parse(require('fs').readFileSync('ep04/scenes.json')); const bad=[]; let n=0;
const r=await p.$('input[type=range]'); const info=()=>p.evaluate(()=>{ const v=[...document.querySelectorAll('video')].find(v=>v.style.zIndex==='0')||{}; return [(v.currentSrc||'').split('/').pop(),v.currentTime,v.paused,v.readyState] });
await p.click('#box'); 
for(let i=A;i<B;i++){ const t=S[i+1][1]-0.35; await r.evaluate((e,t)=>{ const f=(t-0)/1; e.value=String(f); e.dispatchEvent(new Event('input',{bubbles:true})); e.dispatchEvent(new Event('change',{bubbles:true})) },t);
 let ok=0; for(let k=0;k<50;k++){ await p.waitForTimeout(80); const q=await info(); if(q[0]===S[i+1][0]+'.mp4'&&q[1]>0&&!q[2]){ ok=1; break } } if(ok) n++; else bad.push([S[i][0],await info()]); }
console.log('changes ok',n,'bad',JSON.stringify(bad),L.slice(0,5)); await b.close(); })();
