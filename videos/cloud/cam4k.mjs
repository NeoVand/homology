// the camera: opens a page of the studio in 1080p or in true 4K. In 4K the page keeps its double resolution for good, and lines that the shaders draw
// "so many pixels wide" are drawn twice as many, so that the film looks the same, only sharper.
const patch=D=>{ Object.defineProperty(window,'devicePixelRatio',{get:()=>D}); for(const G of [WebGL2RenderingContext,WebGLRenderingContext]){ const f=G.prototype.shaderSource; G.prototype.shaderSource=function(s,src){ if(src.includes('fwidth')&&!src.includes('uPx')){ const L=src.split('\n'); let i=L.findLastIndex(l=>/^\s*(#version|#extension|precision )/.test(l)); L.splice(i+1,0,`#define fwidth(x) (${D}.0*fwidth(x))`); src=L.join('\n'); window.__wide=(window.__wide??0)+1; } return f.call(this,s,src); }; } };
export async function lens(b,D){
  const c=await b.newContext({viewport:{width:1920,height:1080},deviceScaleFactor:D}); await c.addInitScript(()=>localStorage.setItem('hc-theme','night'));
  if(D>1) await c.addInitScript(patch,D);
  return c; }
export async function eye(c,p,D){ const cdp=await c.newCDPSession(p); if(D>1) await cdp.send('Emulation.setDeviceMetricsOverride',{width:1920,height:1080,deviceScaleFactor:D,mobile:false}); return { shot:async(q=97)=>Buffer.from((await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:q,...(D>1?{}:{clip:{x:0,y:0,width:1920,height:1080,scale:1}})})).data,'base64') }; }
// the same patch for pages that open their own window (the figures of the book, the walls)
export function sharp(b,D){ if(D>1){ const nc=b.newContext.bind(b); b.newContext=async o=>{ const c=await nc(o); await c.addInitScript(patch,D); return c; }; } return b; }
