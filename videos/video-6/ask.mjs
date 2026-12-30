// node ep06/ask.mjs scene expression : what does the page say?
import { createRequire } from 'module'; const { chromium } = createRequire('/opt/')('playwright');
const b = await chromium.launch(), p = await b.newPage(); await p.goto(`http://localhost:5300/v6?s=${process.argv[2]}`); await p.waitForFunction('window.ready', null, { timeout: 40000 }).catch((e) => console.log('not ready')); console.log(JSON.stringify(await p.evaluate(process.argv[3]))); await b.close();
