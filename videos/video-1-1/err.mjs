// err.mjs scene … : does a scene build, and what goes wrong if not
import {launch} from '../../film2/eng.mjs'; const B0=await launch(), b=await B0.newContext(); await b.addInitScript(()=>localStorage.setItem('hc-theme','night'));
for(const n of process.argv.slice(2)){ const p=await b.newPage(); p.on('pageerror',e=>console.log(n,'ERR',String(e.stack??e).slice(0,700))); p.on('console',m=>m.type()==='error'&&console.log(n,'con',m.text().slice(0,500))); await p.goto('http://localhost:5300/v11?s='+n); await p.waitForFunction(()=>window.at&&window.ready,null,{timeout:20000}).then(()=>console.log(n,'ok'),()=>console.log(n,'not ready')); await p.close(); }
await B0.close();
