// several formats, quantities, removal, limit, wrong code, RITUAL10, shared stock (real cart, never checkout)
const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch();const c=await b.newContext({locale:'es-ES'});
await c.request.get('https://kohiycha.com/?preview_theme_id=206351401343');
const pg=await c.newPage();await pg.goto('https://kohiycha.com/?view=kc-formatos',{waitUntil:'load'});await pg.waitForTimeout(2000);
const J=(u,o,m)=>pg.evaluate(async([u,o,m])=>{const r=await fetch(u,o?{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(o)}:{});const t=await r.text();let j;try{j=JSON.parse(t)}catch(e){return r.status+' html'};return j.items&&!u.includes('add')?{s:r.status,items:j.items.map(i=>i.title.slice(17)+'x'+i.quantity),total:j.total_price,off:j.total_discount,codes:j.discount_codes}:{s:r.status,m:j.message||j.description||'ok'}},[u,o,m]);
const V={30:59705945522559,100:59705948832127,250:59705954664831,500:59705959547263,1000:59705964396927};
const log=async(n,p)=>{console.log(n,JSON.stringify(await p));await pg.waitForTimeout(900)};
await log('añadir los cinco',J('/cart/add.js',{items:Object.values(V).map(id=>({id,quantity:1}))}));
await log('cesta',J('/cart.js'));
await log('NAVIDAD20',J('/cart/update.js',{discount:'NAVIDAD20'}));
await log('NAVIDAD20+RITUAL10',J('/cart/update.js',{discount:'NAVIDAD20,RITUAL10'}));
await log('solo RITUAL10',J('/cart/update.js',{discount:'RITUAL10'}));
await log('RITUAL',J('/cart/update.js',{discount:'RITUAL'}));
await log('cantidad 30 g a 3',J('/cart/change.js',{id:String(V[30]),quantity:3}));
await log('quitar 1 kg',J('/cart/change.js',{id:String(V[1000]),quantity:0}));
await log('5 kg mas (tope)',J('/cart/add.js',{items:[{id:V[1000],quantity:5}]}));
await log('4 kg',J('/cart/add.js',{items:[{id:V[1000],quantity:4}]}));
await log('sin nuestro tope: 60 kg',J('/cart/add',null).then(()=>pg.evaluate(async(id)=>{const f=document.createElement('iframe');f.src='/robots.txt';document.body.append(f);await new Promise(r=>f.onload=r);const r=await f.contentWindow.fetch('/cart/add.js',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({items:[{id,quantity:60}]})});const j=await r.json();return{s:r.status,m:j.message||j.description||j.items?.map(i=>i.quantity)}},V[1000])));
await log('cesta',J('/cart.js'));
await log('producto antiguo',J('/cart/add.js',{items:[{id:59646171840895,quantity:1}]}));
await log('reserva a granel',J('/cart/add.js',{items:[{id:59705732333951,quantity:10}]}));
await log('trio (borrador)',J('/cart/add.js',{items:[{id:59706465583487,quantity:1}]}));
await log('vaciar',J('/cart/clear.js',{}));
await b.close()})()
