// The real code path (no trial customers) against an imitation of Shopify's Customer Account API.
const {chromium}=require('playwright');const serve=require('./serve');
(async()=>{const s=await serve({trial:false});const b=await chromium.launch();const c=await b.newContext();const db={};const dig=t=>String(t.length)+'-'+[...t].reduce((a,x)=>(a*31+x.charCodeAt(0))|0,7);let down=false,expired=false,race=null,writes=0;
await c.route(/shopify\.com/,async r=>{const u=r.request().url();if(!u.includes('/customer/api/'))return r.abort();if(down)return r.abort();const who=r.request().headers().authorization;if(expired)return r.fulfill({status:401,headers:{'access-control-allow-origin':'*'},body:''});if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*'}});
 const {query,variables:v}=JSON.parse(r.request().postData());const me=(db[who]??={});const id='gid://shopify/Customer/'+who;let data;
 if(query.startsWith('query Guardado'))data={customer:{id,metafields:v.ids.map(({key})=>me[key]?{key,value:me[key],compareDigest:dig(me[key])}:null)}};
 else if(query.startsWith('mutation Guardar')){if(race){race(me);race=null}writes++;const bad=v.metafields.find(f=>f.ownerId!==id);const st=v.metafields.find(f=>(me[f.key]?dig(me[f.key]):null)!==f.compareDigest);if(!bad&&!st)for(const f of v.metafields)me[f.key]=f.value;data={metafieldsSet:{userErrors:bad?[{code:'INVALID',message:'x'}]:st?[{code:'STALE_OBJECT',message:'s'}]:[]}}}
 else data={customer:{id,firstName:who,lastName:'',creationDate:new Date().toISOString(),tags:[],emailAddress:{emailAddress:'a@example.com',marketingState:'NOT_SUBSCRIBED'},phoneNumber:null,defaultAddress:null,addresses:{nodes:[]},orders:{nodes:[],pageInfo:{hasNextPage:false}},subscriptionContracts:{nodes:[]},storeCreditAccounts:{nodes:[]},creditCards:{nodes:[]},metafields:[],metafield:null}};
 await r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({data})})});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));let ok=0,n=0;const t=(name,x)=>{n++;if(x)ok++;console.log(x?'ok':'FALLA',name)};
const add=h=>p.evaluate(h=>{const b=document.createElement('button');b.dataset.kqFav=h;document.querySelector('main').append(b);b.click();return new Promise(r=>setTimeout(r,400))},h);
const favs=()=>p.evaluate(()=>KohiCuenta.favourites().map(x=>x.h).sort().join());
const as=async w=>{await p.evaluate(w=>w?sessionStorage.setItem('kohi-avisos-token',JSON.stringify({access:w,until:Date.now()+3e6,end:Date.now()+3e6,refresh:'r',id:'i'})):sessionStorage.removeItem('kohi-avisos-token'),w);await p.reload();await p.waitForTimeout(700)};
await p.goto(s.url);await p.waitForTimeout(400);await add('uno');t('sin entrar no llama a Shopify',Object.keys(db).length===0&&await favs()==='uno');
await as('ANA');t('lo guardado sin entrar pasa a la cuenta',/uno/.test(db.ANA?.favoritos||''));
await add('dos');t('se sube al momento',/dos/.test(db.ANA.favoritos));
race=me=>{const d=JSON.parse(me.favoritos);d.movil={t:Date.now(),a:Date.now()};me.favoritos=JSON.stringify(d)};await add('tres');t('dos dispositivos a la vez: no se pierde nada',/movil/.test(db.ANA.favoritos)&&/tres/.test(db.ANA.favoritos)&&await favs()==='dos,movil,tres,uno');
await as('BEA');t('otra cuenta en el mismo navegador no ve ni recibe lo de la primera',await favs()===''&&!/uno|dos/.test(db.BEA?.favoritos||''));
await add('bea');t('y no toca la primera',!/bea/.test(db.ANA.favoritos)&&/bea/.test(db.BEA.favoritos));
down=true;await add('cae');t('sin conexión queda en el dispositivo',!/cae/.test(db.BEA.favoritos)&&/cae/.test(await favs()));down=false;await as('BEA');t('y se sube al volver',/cae/.test(db.BEA.favoritos));
expired=true;await p.evaluate(()=>location.hash='pedidos');await p.reload();await p.waitForTimeout(700);const x=await p.innerText('[data-vista]');t('sesión caducada pide entrar otra vez',/sesión ha terminado|Entrar/.test(x));expired=false;
t('sin selector de clientes ni páginas privadas',!await p.locator('[data-prueba]').count()&&!/Ritual Club|valoraciones/i.test(await p.innerText('.kq-nav')));
await p.evaluate(()=>location.hash='club');await p.waitForTimeout(400);t('el club no se abre por su dirección',!/Ritual Premium/.test(await p.innerText('[data-vista]')));
t('sin errores',!errs.length);console.log(ok+'/'+n,errs.join());await b.close();s.close()})()
