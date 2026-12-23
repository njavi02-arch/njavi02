const {chromium}=require('playwright');const path=require('path');
(async()=>{const [,,dir,out,names,mode]=process.argv;const b=await chromium.launch();
await Promise.all(names.split(',').flatMap(n=>[['escritorio',800,1],['movil',390,2]].map(async([k,w,d])=>{const c=await b.newContext({viewport:{width:w,height:900},deviceScaleFactor:mode==='final'?2:d,isMobile:k==='movil'});const p=await c.newPage();
await p.route('**/*',r=>{const u=r.request().url();return u.startsWith('file:')||u.startsWith('data:')?r.continue():r.abort()});
await p.goto('file://'+path.resolve(dir,n+'.html'));
if(mode==='gmail')await p.evaluate(()=>{document.querySelectorAll('[style]').forEach(e=>{e.setAttribute('style',e.getAttribute('style').replaceAll("'Cormorant Garamond',Cormorant,","").replaceAll("Jost,'Century Gothic',",""))})});
await p.evaluate(()=>{for(const n of [...document.body.childNodes])if(n.nodeType===3)n.remove()});await p.waitForTimeout(300);const over=await p.evaluate(()=>document.documentElement.scrollWidth);
await p.screenshot({path:`${out}/${n}-${k}.${mode==='final'?'jpg':'png'}`,fullPage:true,...(mode==='final'?{quality:86}:{})});console.log(n,k,'ancho',over,'de',w,await p.evaluate(()=>document.body.scrollHeight));await c.close()})));await b.close()})();
