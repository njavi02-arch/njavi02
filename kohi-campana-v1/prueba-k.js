const {chromium,devices}=require('playwright');(async()=>{
const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13'],locale:'es-ES'});const p=await c.newPage();
const r=await p.goto('https://kohiycha.com/products/matcha-premium-100-g?preview_theme_id=206351401343&codigo=NAVIDAD20&utm_source=email',{waitUntil:'load',timeout:45000});
console.log(r.status(),await p.title());if(r.status()!=200){await b.close();return}
await p.waitForTimeout(3000);
for(const t of ['Rechazar','Rechazar todo','Solo necesarias'])await p.getByRole('button',{name:t}).first().click({timeout:1500}).then(()=>console.log('cookies',t)).catch(()=>{});
await p.addStyleTag({content:'#preview-bar-iframe,#PBarNextFrameWrapper,[id*=PBar]{display:none!important}'});
await p.screenshot({path:'k1.png'});
await p.getByRole('button',{name:/Añadir al carrito/}).first().click({timeout:8000}).catch(e=>console.log(e.message.slice(0,200)));
await p.waitForTimeout(6000);await p.screenshot({path:'k2.png'});
await p.locator('#cart-drawer dialog[open] [name=checkout]').first().click({timeout:8000}).catch(e=>console.log(e.message.slice(0,200)));
await p.waitForTimeout(12000);console.log(p.url().replace(/\?.*/,'').slice(0,60),await p.title(),await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));
await p.screenshot({path:'k3.png',fullPage:true});
console.log((await p.evaluate(()=>document.body.innerText)).replace(/\s+/g,' ').slice(0,900));
await b.close()})()
