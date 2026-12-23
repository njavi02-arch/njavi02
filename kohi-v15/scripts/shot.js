// node shot.js out path [mobile] ; preview of the work theme, full page
const {chromium}=require('playwright');const T=process.env.T||'206405370239';
(async()=>{const jobs=process.argv.slice(2);const b=await chromium.launch();
await Promise.all([[1440,900,'pc'],[390,844,'mv']].map(async([w,h,n],i)=>{const c=await b.newContext({viewport:{width:w,height:h},locale:'es-ES',isMobile:n=='mv',hasTouch:n=='mv'});const p=await c.newPage();
await p.addInitScript(()=>{try{sessionStorage.setItem('x','1')}catch(e){}});
await p.goto('https://kohiycha.com/?preview_theme_id='+T,{waitUntil:'domcontentloaded'});await p.waitForTimeout(2500+i*2000);
for(const j of jobs){const [o,u]=j.split('=>');const err=[];const f=e=>err.push(e.message.slice(0,150));p.on('pageerror',f);const r=await p.goto('https://kohiycha.com'+u,{waitUntil:'load'}).catch(e=>null);
await p.addStyleTag({content:'#PBarNextFrameWrapper,#preview-bar-iframe,.kc-anuncio,dialog.ka,[id*=shopify-pc]{display:none!important}'});await p.waitForTimeout(2500);
await p.evaluate(async()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());for(let y=0;y<document.body.scrollHeight;y+=700){scrollTo(0,y);await new Promise(r=>setTimeout(r,120))}scrollTo(0,0)});await p.waitForTimeout(700);
const m=await p.evaluate(()=>({t:document.title,H:document.body.scrollHeight,over:document.documentElement.scrollWidth-innerWidth,theme:Shopify.theme.id,bad:[...document.images].filter(i=>i.complete&&!i.naturalWidth&&i.src).length,h1:document.querySelectorAll('h1').length}));
await p.screenshot({path:`${o}-${n}.png`,fullPage:true});console.log(n,u,r&&r.status(),JSON.stringify(m),err.join('|'));p.off('pageerror',f);await p.waitForTimeout(2500)}await c.close()}));await b.close()})()
