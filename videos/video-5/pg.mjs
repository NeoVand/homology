import {createRequire} from 'module'; const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch(); const E=[];
for (const [n,w,h] of [['d',1360,900],['m',390,844]]) { const c=await b.newContext({viewport:{width:w,height:h}}); const p=await c.newPage(); p.on('pageerror',e=>E.push(n+' '+e.message)); p.on('console',m=>m.type()=='error'&&E.push(n+' '+m.text())); p.on('requestfailed',r=>!/ERR_ABORTED/.test(r.failure()?.errorText)&&E.push(n+' '+r.url()));
 await p.goto('http://127.0.0.1:5533/index.html'); await p.waitForTimeout(1200); await p.screenshot({path:`look/w/pg-${n}.png`}); await p.screenshot({path:`look/w/pg-${n}-full.png`,fullPage:true}); console.log(n,await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth,document.documentElement.scrollHeight,document.title])); }
console.log(E.length?E:'no errors'); await b.close();
