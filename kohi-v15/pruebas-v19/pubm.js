const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();const d=require('./pd.json').map(x=>x.u);
const us=['/',...['kc-catalogo','kc-formatos','kc-profesional','kc-suscripcion'].map(v=>d.find(u=>u.includes(v))).filter(Boolean),d.find(u=>u.startsWith('/pages/matcha/')),'/policies/shipping-policy'].filter(Boolean);
await Promise.all([0,1].map(async k=>{const c=await b.newContext({...devices['iPhone 13'],defaultBrowserType:undefined});const p=await c.newPage();let e=[];p.on('pageerror',x=>e.push(String(x).slice(0,100)));
for(const u of us.filter((_,i)=>i%2==k)){e=[];const r=await p.goto('https://kohiycha.com'+u,{timeout:40000});await p.waitForTimeout(600);
console.log(u,r.status(),await p.evaluate(()=>JSON.stringify({over:document.documentElement.scrollWidth-innerWidth,h1:document.querySelectorAll('h1').length,cartForms:document.querySelectorAll('form[action*="/cart/add"]').length,add:[...document.querySelectorAll('button,a')].filter(x=>x.offsetParent&&/añadir al carrito|comprar ahora|finalizar/i.test(x.innerText)).length})),e.join())}
if(k==0){await p.goto('https://kohiycha.com/');await p.screenshot({path:'pubm.png'})}}));await b.close()})()
