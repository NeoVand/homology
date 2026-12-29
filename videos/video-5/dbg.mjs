import { launch } from '../../film2/eng.mjs';
const b = await launch(), p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('console', (m) => { const x = m.text(); if (/error|shader|THREE|warn/i.test(x)) console.log(x.slice(0, 900)); }); p.on('pageerror', (e) => console.log('PE', e.message.slice(0, 400)));
await p.goto('http://localhost:5300/v5?s=' + process.argv[2]); await p.waitForTimeout(4000); await b.close();
