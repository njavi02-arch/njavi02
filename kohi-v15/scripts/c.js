const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();const T='206420279679',B='https://kohiycha.com';
await Promise.all([['m',{...devices['iPhone 13']}],['d',{viewport:{width:1366,height:900}}]].map(async([k,o])=>{delete o.defaultBrowserType;const c=await b.newContext(o);const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message.slice(0,120)));
await p.goto(B+'/?preview_theme_id='+T,{waitUntil:'domcontentloaded'});
const clean=()=>p.evaluate(()=>{document.querySelector('#PBarNextFrameWrapper')?.remove();for(const e of document.querySelectorAll('#shopify-pc__banner,[id^=shopify-pc]'))e.remove()});
await p.goto(B+'/?view=kc-cuenta#gestiones',{waitUntil:'domcontentloaded'});await p.waitForTimeout(3500);await clean();
console.log(k,'fuera',(await p.innerText('[data-vista]')).replace(/\n+/g,' | ').slice(0,250));
await p.selectOption('[data-prueba-quien]','camino').catch(e=>console.log('sel',e.message.slice(0,80)));await p.waitForTimeout(2500);await p.evaluate(()=>{location.hash='#gestiones'});await p.waitForTimeout(1500);await clean();
console.log(k,'dentro',await p.$$eval('[data-vista] .kq-lines>li',l=>l.map(x=>x.querySelector('.kq-order__state')?.innerText+' :: '+[...x.querySelectorAll('.kq-do a,.kq-do button')].map(a=>a.innerText+'→'+(a.getAttribute('href')||'btn')).join(' ; ')+' :: '+[...x.querySelectorAll('.kq-steps li')].map(s=>s.dataset.paso).join(','))), 'over',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));
await p.screenshot({path:`/tmp/v22/pv/${k}-cuenta.png`});
await p.evaluate(()=>{location.hash='#pedido/1061'});await p.waitForTimeout(1200);console.log(k,'pedido',await p.$$eval('[data-vista] section',s=>s.map(x=>x.innerText).filter(t=>/^Gestiones/.test(t))[0]?.replace(/\n+/g,' | ')));
await p.evaluate(()=>{location.hash='#gestiones'});await p.waitForTimeout(1000);await p.getByRole('link',{name:'Pedir la cancelación'}).first().click();await p.waitForTimeout(2500);await clean();
console.log(k,'form',p.url().replace(B,''),await p.$eval('#kg-order',e=>e.value),await p.$eval('#kg-type',e=>e.value));
await p.screenshot({path:`/tmp/v22/pv/${k}-form.png`});
for(const v of ['kc-gestion','kc-devolver']){await p.goto(B+'/?view='+v,{waitUntil:'domcontentloaded'});await p.waitForTimeout(1200);await clean();await p.addStyleTag({content:'.page-wrapper,html,body{height:auto!important;overflow:visible!important}'});for(let y=0;y<9;y++){await p.mouse.move(300,400);await p.evaluate(()=>{(document.scrollingElement).scrollBy(0,600);document.querySelector('.page-wrapper')?.scrollBy(0,600)});await p.waitForTimeout(200)}await p.screenshot({path:`/tmp/v22/pv/${k}-${v}.jpg`,type:'jpeg',quality:70,fullPage:true,scale:'css'});}
console.log(k,'errores',er.filter(e=>!/captcha/i.test(e)).join('|')||'ninguno');
}));await b.close()})()
