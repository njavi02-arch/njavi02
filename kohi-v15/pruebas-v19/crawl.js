const {chromium,devices}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const T='206409892223';
const mob=process.argv[2]=='m';
const c=await b.newContext(mob?{...devices['iPhone 13'],defaultBrowserType:undefined}:{viewport:{width:1440,height:900}});const p=await c.newPage();
let errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,140)));
await p.goto('https://kohiycha.com/?preview_theme_id='+T,{waitUntil:'domcontentloaded'});
const id=await p.evaluate(()=>window.Shopify&&Shopify.theme&&Shopify.theme.id);console.log('tema',id);
const seen=new Set(),q=['/'],out=[];
const norm=h=>{try{const u=new URL(h,'https://kohiycha.com');if(u.hostname!='kohiycha.com')return null;if(/\/(account|cart|cdn|customer_auth|policies|checkout|search)/.test(u.pathname))return null;u.hash='';u.searchParams.delete('preview_theme_id');u.searchParams.delete('codigo');u.searchParams.delete('pb');return u.pathname+u.search}catch{return null}};
while(q.length&&out.length<110){const u=q.shift();if(seen.has(u))continue;seen.add(u);errs=[];let r;try{r=await p.goto('https://kohiycha.com'+u,{waitUntil:'load',timeout:40000})}catch(e){out.push({u,err:String(e).slice(0,80)});continue}
await p.waitForTimeout(500);
const d=await p.evaluate(()=>{const t=document.body.innerText;const im=[...document.images];const ids=[...document.querySelectorAll('[id]')].map(e=>e.id);const v=e=>e.offsetParent!==null;
return{t:document.title.trim().replace(/\s+/g,' '),h1:document.querySelectorAll('h1').length,desc:(document.querySelector('meta[name=description]')||{}).content||'',canon:(document.querySelector('link[rel=canonical]')||{}).href,robots:(document.querySelector('meta[name=robots]')||{}).content,over:document.documentElement.scrollWidth-innerWidth,noalt:im.filter(i=>!i.hasAttribute('alt')).length,liq:/Liquid error|translation missing/i.test(document.documentElement.innerHTML),ld:[...document.querySelectorAll('script[type="application/ld+json"]')].map(s=>{try{const j=JSON.parse(s.textContent);return j['@type']||(j['@graph']||[]).map(x=>x['@type']).join('+')}catch(e){return 'ROTO'}}),dead:[...document.querySelectorAll('main a')].filter(a=>v(a)&&(!a.getAttribute('href')||a.getAttribute('href')=='#')).map(a=>a.innerText.trim().slice(0,40)),noname:[...document.querySelectorAll('button,a')].filter(e=>v(e)&&!(e.innerText.trim()||e.getAttribute('aria-label')||e.querySelector('img[alt]:not([alt=""])')||e.title||e.getAttribute('aria-labelledby')||e.querySelector('.visually-hidden'))).length,words:/Próximamente|lorem|undefined|\bNaN\b|\[object/.exec(t)?.[0],links:[...document.querySelectorAll('a[href]')].map(a=>a.href)}});
for(const l of d.links){const n=norm(l);if(n&&!seen.has(n))q.push(n)}delete d.links;out.push({u,s:r.status(),...d,errs})}
fs.writeFileSync(mob?'m.json':'d.json',JSON.stringify(out,null,1));console.log(out.length);await b.close()})()
