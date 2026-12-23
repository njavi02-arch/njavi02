const {request}=require('playwright');
(async()=>{const c=await request.newContext({baseURL:'https://kohiycha.com'});
const w=()=>new Promise(r=>setTimeout(r,2500));
const add=async(n,id,q,extra={})=>{const r=await c.post('/cart/add.js',{data:{items:[{id,quantity:q,...extra}]}});const t=await r.text();let j={};try{j=JSON.parse(t)}catch(e){}console.log(n,r.status(),j.description||j.message||(j.items||[]).map(i=>i.title+' x'+i.quantity));await w()};
await add('60 kg de golpe (hay 50)',59705964396927,60);
let k=await(await c.get('/cart.js')).json();console.log('cesta',k.items.map(i=>i.title+' x'+i.quantity),k.total_price);await w();
await add('mas 30 g',59705945522559,1);
k=await(await c.get('/cart.js')).json();console.log('cesta',k.items.map(i=>i.title+' x'+i.quantity),k.total_price);await w();
await c.post('/cart/clear.js');await w();
await add('producto antiguo 30 g',59646171840895,1);await add('reserva a granel',59705732333951,10);await add('trio en borrador',59706465583487,1);
const m=await c.get('/products/matcha-premium-30-g');const h=await m.text();console.log('tema publicado, ficha',m.status(),'boton compra real:',/type="submit"[^>]*name="add"|name="add"[^>]*/.test(h),'theme',(h.match(/"id":(\d{12}),"role"|Shopify.theme = \{[^}]*/)||[''])[0].slice(0,120));
})()
