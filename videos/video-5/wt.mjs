// wt.mjs section "phrase" … : times of phrases
import fs from 'node:fs'; const D=JSON.parse(fs.readFileSync(process.env.TJ??'/tmp/claude-0/s/522685247607/scratchpad/film/v1/src/routes/v5/talk.json')); const [,,sec,...P]=process.argv; const W0=D.turns.filter(t=>t.scene===sec).flatMap(t=>t.words);
const W=W0.map(x=>[String(x.w??x[0]).toLowerCase().replace(/[^\w' ]/g,''),x.s??x.a??x.t??x[1]]); if(!P.length){ console.log(W.map(([a,b])=>`${(+b).toFixed(1)} ${a}`).join(' | ')); process.exit(); }
for(const p of P){ const q=p.toLowerCase().split(' '); W.forEach((_,i)=>{ if(q.every((x,j)=>W[i+j]?.[0]===x)) console.log(p,W[i][1]); }); }
