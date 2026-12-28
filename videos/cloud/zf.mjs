// zf.mjs step [scene …] : looks for surfaces that fight for the same depth. Every moment is drawn twice with another near plane of the camera:
// sound geometry gives the same picture, z-fighting does not. Writes p/zf.json and a picture of the worst moment of every scene that has any.
import fs from 'node:fs'; import {launch} from '../film2/eng.mjs'; import {lens} from './cam4k.mjs';
const step=+process.argv[2], W=process.argv.slice(3), V=process.env.V??'v2', EP=process.env.EP??'ep02/scenes.json', PORT=process.env.PORT??5300;
const S=JSON.parse(fs.readFileSync(EP)).filter(x=>!W.length||W.includes(x[0])), Q=S.slice().sort((a,b)=>(b[2]-b[1])-(a[2]-a[1])), out=[]; fs.mkdirSync('p2/zf',{recursive:true});
const b=await launch();
await Promise.all([...Array(+(process.env.NP??4))].map(async()=>{ while(Q.length){ const [s,a,e]=Q.shift(), c=await lens(b,1), p=await c.newPage(), E=[]; p.on('pageerror',x=>E.push(x.message.slice(0,200)));
 try{ await p.goto(`http://localhost:${PORT}/${V}?s=${s}`); await p.waitForFunction(()=>window.at&&window.ready,null,{timeout:90000});
  const T=[]; for(let t=a+.05;t<e;t+=step) T.push(+t.toFixed(3));
  const R=[]; for(let i=0;i<T.length;i+=6) R.push(...await p.evaluate(T=>{ const S=stage,g=S.r.getContext(),w=g.drawingBufferWidth,h=g.drawingBufferHeight; const shot=()=>{ const u=new Uint8Array(w*h*4); g.readPixels(0,0,w,h,g.RGBA,g.UNSIGNED_BYTE,u); return u; };
   return T.map(t=>{ window.at({t}); window.at({t}); const n=S.cam.near,f=S.cam.far, A=shot(); S.cam.near=n*1.37; S.cam.far=f*.93; S.cam.updateProjectionMatrix(); S.r.render(S.scene,S.cam); const B=shot(); /* two plates in the very same plane move together under a small change; a large one parts them */ S.cam.near=n*8; S.cam.far=f; S.cam.updateProjectionMatrix(); S.r.render(S.scene,S.cam); const C=shot(); S.cam.near=n; S.cam.far=f; S.cam.updateProjectionMatrix();
    const bw=Math.ceil(w/40), bl=new Map(); let N=0; for(let i=0;i<A.length;i+=4){ let d=0; for(let c=0;c<3;c++) d=Math.max(d,Math.abs(A[i+c]-B[i+c]),Math.abs(A[i+c]-C[i+c])); if(d>10){ N++; const x=(i/4)%w,y=h-1-((i/4)/w|0),k=(y/40|0)*bw+(x/40|0); bl.set(k,(bl.get(k)??0)+1); } }
    let m=0,mk=0; for(const [k,v] of bl) if(v>m){m=v;mk=k;} return [t,N,bl.size,m,(mk%bw)*40,(mk/bw|0)*40]; }); },T.slice(i,i+6)));
  const w=R.reduce((a,b)=>b[1]>a[1]?b:a); out.push([s,w,R]); if(w[1]>20){ await p.evaluate(t=>window.at({t}),w[0]); fs.writeFileSync(`p2/zf/${s}.jpg`,await p.screenshot({type:'jpeg',quality:92,clip:{x:0,y:0,width:1920,height:1080}})); }
  console.log(s.padEnd(12),'worst at',w[0],'pixels',w[1],'blocks',w[2],'most in one',w[3],'near',w[4],w[5],' moments over 20:',R.filter(x=>x[1]>20).length,'of',R.length);
 }catch(x){ E.push(x.message.slice(0,200)); } if(E.length) console.log(s,'ERROR',E[0]); await c.close(); } }));
fs.writeFileSync(`p/zf-${V}.json`,JSON.stringify(out)); await b.close();
