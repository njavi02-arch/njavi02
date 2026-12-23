const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const m of ['m','d']){const c=await b.newContext({...(m==='m'?devices['iPhone 13']:{viewport:{width:1366,height:850}}),locale:'es-ES'});
await c.request.get('https://kohiycha.com/?preview_theme_id=206351401343');
await Promise.all([['h','/'],['f','/?view=kc-formatos#premium'],['p','/products/matcha-premium-30-g'],['c','/?view=kc-catalogo'],['k','/cart']].map(async([n,p])=>{const pg=await c.newPage();await pg.goto('https://kohiycha.com'+p,{waitUntil:'load'});await pg.addStyleTag({content:'#PBarNextFrameWrapper,#shopify-pc__banner{display:none!important}'});await pg.waitForTimeout(1500);
const t={h:'.kxm__shelf',f:'#premium',c:'.kg-card'}[n];if(t)await pg.locator(t).locator('visible=true').first().scrollIntoViewIfNeeded().catch(()=>{});await pg.waitForTimeout(700);
if(t&&n!=='c')await pg.locator(t).locator('visible=true').first().screenshot({path:`g-${m}-${n}.png`,scale:'css'}).catch(e=>console.log(n,e.message.slice(0,90)));else await pg.screenshot({path:`g-${m}-${n}.png`,scale:'css'})}))}
await b.close()})()
