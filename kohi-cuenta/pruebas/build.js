const {Liquid}=require('liquidjs'),fs=require('fs');const T='/home/user/t36/';
const e=new Liquid({root:[T+'snippets'],extname:'.liquid',strictFilters:false,strictVariables:false});
for(const t of ['schema','stylesheet','doc'])e.registerTag(t,{parse(tk,rem){let x;while((x=rem.shift())&&!(x.kind===4&&x.name==='end'+t));},render(){return ''}});
e.registerFilter('json',v=>JSON.stringify(v===undefined?null:v));e.registerFilter('image_url',v=>typeof v==='string'?v:'');
e.registerFilter('asset_url',v=>'/'+v);e.registerFilter('stylesheet_tag',v=>`<link rel="stylesheet" href="${v}">`);
e.registerFilter('inline_asset_content',()=>'<svg viewBox="0 0 18 18" fill="none" stroke="currentColor"><path d="m2 2 14 14M16 2 2 16"/></svg>');
e.registerFilter('handleize',v=>v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-'));
const tpl=JSON.parse(fs.readFileSync(T+'templates/index.kc-cuenta.json')).sections.cuenta;
const cdn='https://cdn.shopify.com/s/files/1/1057/6651/9167/files/';const img=v=>v&&v.replace('shopify://shop_images/',cdn);
const blocks=tpl.block_order.map(k=>({settings:{...tpl.blocks[k].settings,photo:img(tpl.blocks[k].settings.photo)}}));
const settings=(over)=>({kc_demo_on:true,kc_lanz_client:'x',kc_prem_dose:2,kc_club_live:false,kc_lanz_consent:'Quiero recibir por correo novedades y ofertas de KOHI & CHA. Puedo dejar de recibirlas cuando quiera.',kc_cuenta_ventajas:'',...over});
module.exports=async(trial,over={})=>{
 let s=fs.readFileSync(T+'sections/kohi-cuenta.liquid','utf8').replace("{% render 'kohi-avisos-app' %}",'');
 const ctx={settings:settings(over),section:{settings:{photo:img(tpl.settings.photo)},blocks},shop:{id:105766519167},routes:{root_url:'/',cart_url:'/cart'},request:{design_mode:false,origin:''},content_for_header:trial?'Shopify.previewMode = true':'',pages:{},metaobjects:{kohi_lanzamiento:{values:[]}},collections:{all:{products:over.products||[]}}};
 // Shopify evaluates and/or right to left like liquidjs; paginate is only a wrapper here
 e.registerTag('paginate',{parse(tk,rem){this.t=[];const st=this.liquid.parser.parseStream(rem).on('tag:endpaginate',()=>st.stop()).on('template',x=>this.t.push(x));st.start()},*render(c,em){yield this.liquid.renderer.renderTemplates(this.t,c,em)}});
 const body=await e.parseAndRender(s,ctx);const app=await e.parseAndRender(fs.readFileSync(T+'snippets/kohi-cuenta-app.liquid','utf8'),{...ctx,trial});
 let d=fs.readFileSync(T+'snippets/kohi-prueba-datos.liquid','utf8');d=d.slice(d.indexOf('['));d=d.slice(0,d.lastIndexOf(']')+1);
 let items=JSON.parse(d);
 for(const i of items) if(!['matcha-premium'].includes(i.h)&&/ceremonial|ecologico|collagen|culinario|latte|protein|thermo|mystery/.test(i.h)&&i.f[0]!=='professional'&&!i.pack&&!over.allOpen){ if(i.s==='prueba')i.s='proximo'; i.l='/pages/proximos-lanzamientos/'+i.h;}
 const shop=trial?`<div data-kc-prueba hidden><script type="application/json" data-config>{"cdn":"${cdn}"}</script><script type="application/json" data-catalogo>${JSON.stringify(items).replace(/</g,'\\u003c')}</script></div>`:'';
 return `<!doctype html><html lang="es"${trial?' class="kt-on"':''}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>@font-face{font-family:Cormorant;src:url(/cormorant.woff2)}@font-face{font-family:Jost;src:url(/jost.woff2)}body{margin:0;background:#faf7f0;--kc-ink:#352820;--kc-paper:#faf7f0;--kc-linen:#ebe2d5;--kc-line:rgb(53 40 32/.2);--kc-tea:#203d30;--kc-book:Cormorant,serif;--font-body--family:Jost,sans-serif;--kc-rail:clamp(18px,15vw,240px)}@media(max-width:989px){body{--kc-rail:18px}}.visually-hidden{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}*{box-sizing:border-box}</style></head><body><header id="header-group"><a href="/?view=kc-cuenta#favoritos">Fav<span data-kq-count></span></a></header><main id="MainContent" data-template="index">${body}</main>${app}${shop}</body></html>`};
if(require.main===module)module.exports(true).then(h=>{fs.writeFileSync('t.html',h);console.log(h.length)});
