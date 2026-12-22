import { Liquid } from 'liquidjs'; import fs from 'fs';
const kc={club_state:'Ritual Club · En preparación',club_units:'Unidades',club_cups:'Tazas por semana',club_dose:'Gramos por taza',club_estimate:'Estimación para 13 semanas, sin mermas.',club_invalid:'Elige entre 1 y 99 tazas enteras.',club_distinct:'Productos distintos',account:'Mi cuenta',...JSON.parse(fs.readFileSync('es.json'))};
export function make(){
 const e=new Liquid({root:['../tema/snippets','stub'],partials:['../tema/snippets','stub'],extname:'.liquid',jsTruthy:false});
 e.registerTag('doc',{parse(t,r){while(r.length){const x=r.shift();if(x.name==='enddoc')return}},render(){}});
 e.registerFilter('t',(k,...a)=>{let s=kc[k.replace(/^kc\./,'')]??k;for(const [n,v] of a)s=s.replaceAll(`{{ ${n} }}`,v);return s});
 e.registerFilter('money',c=>(c/100).toFixed(2).replace('.',',')+' €');
 e.registerFilter('image_url',s=>s?.src??s); e.registerFilter('image_tag',(s,...a)=>`<img src="${s}" alt="">`); e.registerFilter('asset_url',s=>'/'+s);
 return e;}
const photo='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500"><rect width="400" height="500" fill="#c9cfb4"/></svg>');
export const V=(id,title,price,x={})=>({id,title,price,available:true,inventory_management:'shopify',inventory_policy:'deny',inventory_quantity:9,quantity_rule:{min:1,increment:1,max:null},selling_plan_allocations:[],requires_selling_plan:false,...x});
export const P=(id,title,variants,x={})=>{const p={id,title,handle:'kohi-cha-'+id,url:'/p/'+id,available:true,tags:['RITUAL_TRIMESTRAL'],variants,has_only_default_variant:false,featured_image:{src:photo},metafields:{kohi_packaging:{personalization_v1:{value:{approved:true,audiences:['Particular'],formats:['30 g','100 g','250 g','500 g']}},nutrition_review_v1:{value:{approved_for_publication:true}},catalog_v2:{value:{}}}},...x};p.selected_or_first_available_variant=variants[0];return p};
export const L=(product,variant,quantity,x={})=>({product,variant,quantity,requires_shipping:true,original_line_price:variant.price*quantity,final_line_price:variant.price*quantity,line_level_discount_allocations:[],line_level_total_discount:0,...x});
export const base={shop:{currency:'EUR',customer_accounts_enabled:true},routes:{account_url:'/account'},localization:{country:{iso_code:'ES',name:'España'}},settings:{kc_ship_on:true,kc_ship_goal:55,kc_ship_country:'ES'},customer:null};
export const cart=(items,x={})=>({items,total_price:items.reduce((a,i)=>a+i.final_line_price,0),currency:{iso_code:'EUR'},...x});
