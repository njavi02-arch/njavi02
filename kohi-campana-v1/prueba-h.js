// UI test, one context per format: qty stepper, add, drawer +, remove
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const S=['30 g','100 g','250 g','500 g','1 kg'];const mode=process.argv[2];
await Promise.all(S.map(async(s,i)=>{await new Promise(r=>setTimeout(r,i*2500));const c=await b.newContext({...(mode==='m'?devices['iPhone 13']:{viewport:{width:1366,height:850}}),locale:'es-ES'});
await c.request.get('https://kohiycha.com/?preview_theme_id=206351401343');const pg=await c.newPage();const out=[s];
try{await pg.goto('https://kohiycha.com/?view=kc-formatos',{waitUntil:'load'});await pg.addStyleTag({content:'#PBarNextFrameWrapper,#shopify-pc__banner{display:none!important}'});await pg.waitForTimeout(1500);
const f=pg.locator(`form[data-name="Matcha Premium de ${s}"]`).first();
await f.locator('[data-step="1"]').click({timeout:8000});await f.locator('button[type=submit]').click();
await pg.waitForFunction(()=>document.querySelector('dialog[open]')?.innerText.includes('Finalizar compra'),null,{timeout:9000});
const cart=()=>pg.evaluate(async()=>{const k=await(await fetch('/cart.js')).json();return k.items.map(i=>i.title.slice(17)+' x'+i.quantity).join()+' '+k.total_price/100+' '+k.discount_codes.map(d=>d.code+':'+d.applicable)});
out.push(await cart());
await pg.locator('dialog[open] button[name=plus], dialog[open] .quantity-plus').first().click();await pg.waitForTimeout(3000);out.push(await cart());
out.push('grises:'+await pg.evaluate(()=>/a granel|por gramos/.test(document.querySelector('dialog[open]').innerText)));
await pg.locator('dialog[open] .cart-items__remove, dialog[open] button[aria-label*="liminar"], dialog[open] button[aria-label*="uitar"]').first().click();await pg.waitForTimeout(3000);out.push('tras quitar: '+await cart());
}catch(e){out.push('FALLO '+e.message.slice(0,160))}
console.log(out.join(' | '));await c.close()}));await b.close()})()
