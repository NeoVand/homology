// node ep06/cost4.mjs scene@t : where the time goes: nothing at all, the depth pictures only, the colours, the mirror
import { launch } from '../../film2/eng.mjs'; import { lens, eye } from '../cam4k.mjs';
const b = await launch(); const [n, t] = process.argv[2].split('@'), c = await lens(b, 1), p = await c.newPage(); await p.goto('http://localhost:5300/v6?s=' + n); await p.waitForFunction(() => window.at && window.ready !== false, null, { timeout: 60000 }); const e = await eye(c, p, 1); await p.evaluate((t) => window.at({ t }), +t); await e.shot(50);
await p.evaluate(() => { window.MM = []; window.stage.scene.traverseVisible((m) => { if (m.isMesh || m.isPoints || m.isLineSegments) { m.om = m.layers.mask; const f = m.material.fragmentShader ?? ''; m.kind = m.material.colorWrite === false ? 'pre' : m.material.uniforms?.uSea ? 'stuff' : (m.onBeforeRender + '').includes('busy') ? 'water' : 'other'; window.MM.push(m); } }); });
const time = async (k = 4) => { let S = 0; for (let i = 0; i < k; i++) { await p.evaluate((t) => window.at({ t }), +t + (i + 1) / 60); const T = Date.now(); await e.shot(90); S += Date.now() - T; } return (S / k) | 0; };
const hide = (K) => p.evaluate((K) => { let c = 0; window.MM.forEach((m) => { const h = K.includes(m.kind); if (h) c++; m.layers.mask = h ? 0 : m.om; }); return c; }, K);
console.log('all', await time()); for (const K of [['pre'], ['stuff'], ['water'], ['other'], ['pre', 'stuff'], ['pre', 'stuff', 'water', 'other']]) console.log('without', K.join('+'), await hide(K), await time());
await b.close();
