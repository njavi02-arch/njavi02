const {chromium,devices}=require('playwright');
(async()=>{
const [,,mode,path,grams,shot,checkout]=process.argv;
const b=await chromium.launch();const c=await b.newContext({...(mode==='m'?devices['iPhone 13']:{viewport:{width:1366,height:850}}),locale:'es-ES'});
await c.request.get('https://kohiycha.com/?preview_theme_id=206351401343');
const pg=await c.newPage();const net=[];
pg.on('pageerror',e=>net.push('JSERR '+e.message.slice(0,150)));
pg.on('response',r=>{const u=r.url();if(/kohiycha\.com\/(cart|discount|checkouts)/.test(u)&&!/\.(js|css)\?v/.test(u))net.push(r.request().method()+' '+r.status()+' '+u.slice(20,80))});
await pg.goto('https://kohiycha.com'+path,{waitUntil:'load'});await pg.waitForTimeout(2500);
await pg.addStyleTag({content:'#PBarNextFrameWrapper{display:none!important}'});const ban=pg.locator('#shopify-pc__banner__btn-decline');if(await ban.isVisible().catch(()=>0)){await ban.click({timeout:5000});await pg.waitForTimeout(500)}
const sel=path.startsWith('/products')?'product-form-component button[name=add], product-form-component button[type=submit]':`form[data-name="Matcha Premium de ${grams.replace(' ','\u00a0')}"] button[type=submit], form[data-name="Matcha Premium de ${grams}"] button[type=submit]`;
const btn=pg.locator(sel).locator('visible=true').first();
console.log('BTN',(await btn.innerText().catch(()=>'-')).replace(/\n/g,' '));
const t=Date.now();await btn.click({timeout:6000}).catch(e=>net.push('CLICK '+e.message.slice(0,200)));
await pg.waitForFunction(()=>document.querySelector('dialog[open]')?.innerText.length>50,null,{timeout:8000}).catch(()=>net.push('NO DRAWER'));
console.log('drawer ms',Date.now()-t);await pg.waitForTimeout(1500);
console.log(net.join('\n'));
const cart=await pg.evaluate(async()=>{const k=await(await fetch('/cart.js')).json();return{n:k.items.map(i=>[i.title,i.quantity,i.price,i.final_line_price]),total:k.total_price,off:k.total_discount,codes:k.discount_codes}});
console.log(JSON.stringify(cart));
console.log('DRAWER',await pg.evaluate(()=>document.querySelector('dialog[open]')?.innerText.replace(/\n+/g,' | ').slice(0,1500)));
await pg.screenshot({path:shot+'.png'});
if(checkout){await pg.locator('dialog[open] [name=checkout]').first().click();await pg.waitForLoadState('load');await pg.waitForTimeout(6000);console.log('CHECKOUT',pg.url().slice(0,70),(await pg.locator('body').innerText()).replace(/\n+/g,' | ').slice(0,2500));await pg.screenshot({path:shot+'-ck.png',fullPage:true})}
await b.close()})()
