const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13'],locale:'es-ES'});await c.request.get('https://kohiycha.com/?preview_theme_id=206351401343');
const pg=await c.newPage();await pg.goto('https://kohiycha.com/',{waitUntil:'load'});
const st=()=>pg.evaluate(()=>({banner:!!document.querySelector('#shopify-pc__banner')?.getClientRects().length,pop:!!document.querySelector('[data-kp]:not([hidden])')}));
await pg.addStyleTag({content:'#PBarNextFrameWrapper{display:none!important}'});
await pg.waitForTimeout(9000);console.log('9 s sin responder a cookies',await st());
await pg.locator('#shopify-pc__banner__btn-decline').click({timeout:5000}).catch(e=>console.log(e.message.slice(0,100)));
await pg.waitForTimeout(6500);console.log('tras rechazar',await st());
await pg.screenshot({path:'pop.png',scale:'css'});
await pg.locator('[data-kp-go]').first().click();await pg.waitForLoadState('load');await pg.waitForTimeout(2500);
console.log('boton ventana ->',pg.url(),JSON.stringify(await pg.evaluate(async()=>(await(await fetch('/cart.js')).json()).discount_codes)));
await pg.goto('https://kohiycha.com/');await pg.waitForTimeout(1500);console.log('CTA portada',await pg.locator('.kxm__go .kc-btn').getAttribute('href'));
await pg.locator('.kxm__go .kc-btn').click();await pg.waitForTimeout(1500);console.log('h2 formatos arriba a',await pg.evaluate(()=>Math.round(document.querySelector('.kxm__shelf h2').getBoundingClientRect().top)));
await pg.screenshot({path:"home-m.png",scale:"css"});
await b.close()})()
