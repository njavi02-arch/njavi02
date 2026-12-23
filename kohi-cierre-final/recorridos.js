// 50 recorridos simulados. Cada perfil hace un camino distinto en un navegador real sobre la copia privada.
// No envia formularios, no paga y no crea pedidos.
const {chromium,devices}=require('playwright');const fs=require('fs');
const [,,part,of,out,only]=process.argv;const T='206369489279';const V=v=>'/?view=kc-'+v;
const A={30:'59646171840895',100:'59647817613695',250:'59647817646463',500:'59647992627583',1000:'59700421919103'};
const add=g=>['click',`[data-anadir*="${A[g]}"]`];const see=t=>['see',t];const no=t=>['no',t];const go=u=>['go',u];const cl=s=>['click',s];
const elig=g=>['js',`document.querySelector('input[name=formato][value="${A[g]}"]').click()`];
const cuenta=(q,h,...s)=>[go(V('cuenta')),['select','[data-prueba-quien]',q],['js',`location.hash='${h}'`],...s];
const J=[
['Habitual, 100 g con código','d',[go('/'),add(100),see('NAVIDAD20 aplicado'),see('22,91')]],
['Curioso, 30 g con código','m',[go('/'),add(30),see('NAVIDAD20 aplicado'),see('18,91')]],
['Familia, 250 g con código','m',[go('/'),add(250),see('33,31')]],
['Gran consumo, 500 g','d',[go('/'),add(500),see('46,91')]],
['Compra de 1 kg sin descuento','d',[go('/'),add(1000),see('79,90'),no('63,92')]],
['Dos tarros de 100 g','m',[go('/'),add(100),cl('dialog[open] [data-mas]'),see('38,83')]],
['Quita el código y paga entero','d',[go('/'),add(100),cl('dialog[open] [data-sin-codigo]'),see('26,89')]],
['Se arrepiente y vacía el carrito','m',[go('/'),add(30),cl('dialog[open] [data-vaciar]'),['wait',800],no('Finalizar compra · 18,91')]],
['Quita un producto','d',[go('/'),add(250),cl('dialog[open] [data-quitar]'),['wait',800],no('Finalizar compra · 33,31')]],
['Mezcla 500 g y 1 kg','d',[go('/'),add(500),cl('dialog[open] [data-cerrar]'),add(1000),see('NAVIDAD20'),see('119,82')]],
['Llega al envío gratis','d',[go('/'),add(1000),see('Envío'),see('ratis')]],
['Intenta superar 5 kg por cesta','d',[go('/'),add(1000),...Array(6).fill(['maybe','dialog[open] [data-mas]']),['max1kg',5]]],
['Elige formato en la ficha','m',[go(V('formatos')),elig(250),['wait',500],see('Añadir · 32,90')]],
['Ficha: tres unidades de 30 g','m',[go(V('formatos')),cl('[data-cantidad="1"]'),cl('[data-cantidad="1"]'),see('44,70')]],
['Ficha: 1 kg','d',[go(V('formatos')),elig(1000),['wait',500],see('Añadir (al carrito )?· 79,90')]],
['Prueba a suscribirse','d',[go(V('formatos')),['js',`document.querySelector('input[name=modo][value^=plan]').click()`],['wait',600],see('más el envío'),see('Condiciones y cómo cancelar')]],
['Mira los planes','m',[go(V('suscripcion')),see('todavía no se puede contratar'),see('9,00 €'),see('49,90 €'),no('Hasta un 40')]],
['Lee qué es Premium','d',[go(V('premium')),see('Llegará con la suscripción')]],
['Guarda un favorito y lo encuentra','m',[go(V('formatos')),cl('main [data-kq-fav="matcha-premium"]'),['wait',500],go(V('cuenta')+'#favoritos'),see('Se guardan en este dispositivo'),no('Aún no has guardado nada')]],
['Favoritos vacíos','d',cuenta('nuevo','favoritos',see('Aún no has guardado nada'))],
['Cliente habitual ve sus pedidos','d',cuenta('habitual','pedidos',see('Pedido #1052'),see('Volver a comprar'))],
['Repite una compra','m',cuenta('habitual','inicio',cl('[data-hacer=repetir]'),['wait',1200],see('Tu carrito|carrito'))],
['Pedido en camino','m',cuenta('camino','pedidos',see('camino'))],
['Suscriptor revisa su plan','d',cuenta('suscriptor','suscripciones',see('ancelar'),see('ausar'))],
['Sin suscripción','m',cuenta('nuevo','suscripciones',see('Todavía no se puede contratar'))],
['Consulta sus descuentos','m',cuenta('nuevo','descuentos',see('descuento'))],
['Busca saldo regalo','d',cuenta('habitual','saldo',see('aldo'))],
['Direcciones y datos','d',cuenta('habitual','direcciones',see('irecc'))],
['Fallo de conexión en la cuenta','d',[go(V('cuenta')),['js',`document.querySelector('[data-prueba-fallo]').click()`],['select','[data-prueba-quien]','habitual'],['wait',900],see('No hemos podido|intentarlo|conexión')]],
['Cliente inactivo vuelve','m',cuenta('inactivo','inicio',see('Bienvenido|ritual'))],
['Busca «latte»','d',[go('/'),['buscar','latte'],see('Matcha Latte Vainilla'),see('Próximamente')]],
['Busca «matcha» en el móvil','m',[go('/'),['buscar','matcha'],see('Matcha Ceremonial')]],
['Busca algo que no existe','d',[go('/'),['buscar','cafetera'],see('No se encontraron resultados')]],
['Pide aviso de un lanzamiento sin cuenta','m',[go('/pages/proximos-lanzamientos/kohi-cha-matcha-ceremonial'),cl('[data-seguir="kohi-cha-matcha-ceremonial"]'),['wait',900],see('cuenta|correo|avis')]],
['Explora lanzamientos','d',[go(V('lanzamientos')),see('Matcha Ceremonial'),see('Avísame'),no('cuenta atrás')]],
['Deportista mira Protein','m',[go(V('protein')),see('Kiwi'),see('óximamente|preparación'),no('Añadir al carrito')]],
['Encuentra su matcha con la guía','m',[go(V('formatos')+'#encuentra'),['guia'],see('Matcha Premium')]],
['Crea su ritual de 500 g','d',[go(V('crea')),['js',`document.querySelectorAll('input[name=size]')[3].click()`],['wait',500],see('Total \\/ 49,90|49,90')]],
['Cocina una receta para tres','m',[go('/pages/recetas-de-matcha/iced-matcha-latte'),cl('[data-kx-paso="1"]'),cl('[data-kx-paso="1"]'),see('6 g de matcha')]],
['Guarda una receta','d',[go('/pages/recetas-de-matcha/matcha-latte-en-casa'),cl('[data-kx-guardar]'),['wait',500],see('uardada')]],
['Principiante sin batidor','m',[go(V('ritual')),see('batid')]],
['Pregunta por el origen','d',[go(V('origen')),see('verificación|documentación'),no('origen japonés garantizado')]],
['Cafetería prepara una consulta','d',[go(V('profesional')),cl('a[href="#solicitud"]'),see('Cafeterías y baristas'),no('65,90')]],
['Hotel mira condiciones B2B','d',[go(V('legal-condiciones-profesionales')),see('Desde 4 kg'),no('65,90')]],
['Navega el menú del móvil','m',[go('/'),cl('summary[aria-label="Menú"]'),['wait',700],['click','header-drawer a:has-text("Recetas")'],['wait',2500],['url','kc-recetas']]],
['Residente en Canarias','m',[go(V('legal-envios')),see('Por ahora no enviamos'),see('Península y Baleares')]],
['Quiere devolver un pedido','m',[go(V('desistimiento')),['fill','#kw-name','Prueba'],['fill','#kw-order','1001'],['fill','#kw-email','prueba@example.com'],cl('[data-next]'),see('Confirmar desistimiento'),see('prueba@example.com')]],
['Se equivoca de correo al desistir','d',[go(V('desistimiento')),['fill','#kw-name','Prueba'],['fill','#kw-order','1001'],['fill','#kw-email','sin-arroba'],cl('[data-next]'),['wait',400],['hidden','[data-send]']]],
['Lee la promoción antes de comprar','d',[go(V('campana')),see('1 kg . 79,90 € . No incluido|No incluido'),no('63,92')]],
['Abre la ventana del 20 %','m',[go('/'),cl('[data-kp-open=barra]'),['wait',900],see('20 %'),see('NAVIDAD20|1 kg|500 g')]]
];
(async()=>{const b=await chromium.launch();const res=[];
for(let i=0;i<J.length;i++){if(only?!only.split(',').includes(String(i+1)):i%of!=part)continue;const [name,dev,steps]=J[i];
const c=await b.newContext(dev=='m'?{...devices['iPhone 13'],locale:'es-ES'}:{viewport:{width:1366,height:850},locale:'es-ES'});
await c.addInitScript(()=>document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='#PBarNextFrameWrapper,#shopify-pc__banner{display:none!important}';document.head.append(s)}));
const p=await c.newPage();p.setDefaultTimeout(6000);const errs=[];p.on('pageerror',e=>{if(!/captcha/.test(e.message))errs.push(e.message.slice(0,120))});let fail='';
const text=()=>p.evaluate(()=>((document.querySelector('dialog[open]')?.innerText||'')+' '+document.body.innerText).replace(/[\s\u00a0]+/g,' '));
try{let r=await c.request.get('https://kohiycha.com/?preview_theme_id='+T);
for(const [k,a,x] of steps){
if(k=='go'){let r=await p.goto('https://kohiycha.com'+a,{waitUntil:'load',timeout:25000});if(r.status()==429){await p.waitForTimeout(15000);r=await p.goto('https://kohiycha.com'+a,{waitUntil:'load'})}if(r.status()!=200)throw Error('HTTP '+r.status());await p.waitForTimeout(2000);if(!(await p.evaluate(()=>window.Shopify?.theme?.id==206369489279)))throw Error('no es la copia')}
else if(k=='click'){const l=p.locator(a).locator('visible=true').first();await l.click();await p.waitForTimeout(700)}
else if(k=='maybe'){const l=p.locator(a).locator('visible=true').first();if(await l.isEnabled().catch(()=>0))await l.click({timeout:2000}).catch(()=>{});await p.waitForTimeout(400)}
else if(k=='fill')await p.fill(a,x);else if(k=='select'){await p.selectOption(a,x);await p.waitForTimeout(900)}
else if(k=='js'){await p.evaluate(a);await p.waitForTimeout(700)}else if(k=='wait')await p.waitForTimeout(a);
else if(k=='see'){let ok=0;for(let n=0;n<8&&!ok;n++){ok=new RegExp(a).test(await text());if(!ok)await p.waitForTimeout(400)}if(!ok)throw Error('no se ve: '+a)}
else if(k=='no'){if(new RegExp(a).test(await text()))throw Error('aparece: '+a)}
else if(k=='url'){if(!p.url().includes(a))throw Error('url '+p.url())}
else if(k=='hidden'){if(await p.locator(a).first().isVisible())throw Error('visible '+a)}
else if(k=='buscar'){await p.locator('button[aria-label="Buscar"]').locator('visible=true').first().click();await p.waitForTimeout(700);await p.keyboard.type(a);await p.waitForTimeout(1500)}
else if(k=='guia'){for(let n=0;n<8;n++){const l=p.locator('#encuentra fieldset:not([hidden]) button[data-value]').locator('visible=true').first();if(!(await l.count()))break;await l.click();await p.waitForTimeout(500)}}
else if(k=='max1kg'){const n=await p.evaluate(()=>{const d=document.querySelector('dialog[open]');const m=d.querySelector('[data-mas]')?.parentElement.innerText.match(/\d+/);return m?+m[0]:0});if(n!=a)throw Error('unidades de 1 kg: '+n)}
}
const over=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(over>1)throw Error('desborda '+over)
}catch(e){fail=e.message.split('\n')[0].slice(0,160)}
if(fail&&only){fs.writeFileSync('/tmp/w/f'+(i+1)+'.txt',await text());await p.screenshot({path:'/tmp/w/f'+(i+1)+'.png'})}
res.push({n:i+1,perfil:name,dispositivo:dev=='m'?'móvil':'ordenador',resultado:fail||errs.length?'FALLA':'PASA',detalle:[fail,...new Set(errs)].filter(Boolean).join(' | ')});await c.close()}
fs.writeFileSync(out,JSON.stringify(res,null,1));for(const r of res)if(r.resultado!='PASA')console.log(r.n,r.perfil,r.detalle);console.log('hechos',res.length);await b.close()})()
