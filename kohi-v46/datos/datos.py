"""Genera el catálogo de la tienda de prueba a partir de la lectura de Shopify (p.json)."""
import json,re
P={p['handle']:p for p in json.load(open('p.json'))}
CDN='https://cdn.shopify.com/s/files/1/1057/6651/9167/files/'
ED=[CDN+'b3429b0373ea_kohi-v25-texture.webp',CDN+'52a9f9975010_gemini_generated_image_391853821877df55.webp']
D={'kohi-cha-matcha-ceremonial':'De textura fina y sabor suave, con notas umami. Para batirlo con agua o en un latte ligero.',
'kohi-cha-ceremonial-ecologico':'De sabor limpio y marcado. Para tomarlo solo, batido con agua.',
'kohi-cha-ceremonial-ecologico-top-grade':'De perfil delicado y dulzor natural. Para las tazas que se toman despacio.',
'kohi-cha-ceremonial-japones-ecologico':'Para la preparación tradicional, batido con agua.',
'kohi-cha-collagen':'Colágeno marino hidrolizado (70 %) y matcha (30 %). Contiene PESCADO.',
'kohi-cha-culinario':'Intenso y robusto, para que el sabor se note en postres, masas y bebidas.',
'kohi-cha-japones-ecologico':'De sabor redondo y umami equilibrado.',
'kohi-cha-latte-coco':'Azúcar de flor de coco, matcha (18 %) y aroma de coco. Solo tienes que añadir leche o bebida vegetal.',
'kohi-cha-latte-fresa':'Azúcar de flor de coco, matcha (18 %) y aroma natural de fresa. Frío, con hielo, o caliente.',
'kohi-cha-latte-mango':'Azúcar de flor de coco, matcha (18 %) y aroma de mango. Pensado para servirlo con hielo.',
'kohi-cha-latte-mix':'Azúcar de flor de coco ecológico y matcha (18 %). El latte de matcha sin más sabores.',
'kohi-cha-latte-mix-ecologico':'Azúcar de flor de coco ecológico y matcha ecológico (18 %).',
'kohi-cha-latte-vainilla':'Azúcar de flor de coco, matcha (18 %) y aroma de vainilla. Suave y fácil de preparar.',
'kohi-cha-premium-ecologico':'De sabor suave, equilibrado y versátil: solo, con leche o en la cocina.',
'kohi-cha-matcha-premium-1kg-profesional':'Para cafeterías, restauración y obradores.',
'kohi-cha-protein-kiwi':'Proteína vegetal de arroz con matcha y sabor kiwi.','kohi-cha-protein-maracuya':'Proteína vegetal de arroz con matcha y sabor maracuyá.',
'kohi-cha-protein-melocoton':'Proteína vegetal de arroz con matcha y sabor melocotón.','kohi-cha-protein-naranja':'Proteína vegetal de arroz con matcha y sabor naranja.',
'kohi-cha-protein-vainilla-fresa':'Proteína vegetal de arroz con matcha y sabor vainilla y fresa.',
'kohi-cha-vending-matcha':'Base de matcha para máquinas. Necesita leche o bebida vegetal.','kohi-cha-vending-matcha-fresa':'Base sabor fresa para máquinas. Necesita leche o bebida vegetal.',
'kohi-cha-vending-matcha-vainilla':'Base sabor vainilla para máquinas. Necesita leche o bebida vegetal.','kohi-cha-vending-matcha-reducido-azucar':'Base para máquinas con menos dulzor. Necesita leche o bebida vegetal.',
'kohi-cha-vending-matcha-latte':'Preparado completo para máquinas con agua. Contiene LECHE.','kohi-cha-vending-matcha-latte-fresa':'Preparado completo sabor fresa para máquinas con agua. Contiene LECHE.',
'kohi-cha-vending-matcha-latte-vainilla':'Preparado completo sabor vainilla para máquinas con agua. Contiene LECHE.',
'kohi-cha-mystery-matcha':'Un matcha sorpresa de 30 g. Sabrás ingredientes y alérgenos antes de recibirlo.',
'kohi-cha-28-day-matcha-ritual':'Veintiocho días de técnica, aromas y pausa, a tu ritmo. Calendario interactivo y edición imprimible.',
'kohi-cha-art-of-matcha':'Utensilios, agua, temperatura y textura. Una guía de doce capítulos para afinar cada taza.',
'kohi-cha-digital-ritual-pack':'The 28 Day Ritual, The Matcha Recipe Book y The Art of Matcha, juntos.',
'kohi-cha-matcha-masterclass':'Elegir, medir, batir y servir, paso a paso. El programa y la portada son provisionales.',
'kohi-cha-matcha-recipe-book':'Treinta recetas en diez capítulos, del té con agua al latte de fresa y los postres de cuchara.'}
# Las familias salen de las colecciones reales de Shopify. La profesional manda sobre las demás.
COL=[('kohi-cha-professional-vending','professional'),('kohi-cha-packs','packs'),('kohi-cha-digital-experiences','digital'),('kohi-cha-lattes','lattes'),('kohi-cha-protein','protein'),('kohi-cha-accesorios','accesorios'),('kohi-cha-matcha','matcha'),('kohi-cha-ritual-club','matcha')]
TIPO={'Matcha':'Matcha','Té matcha':'Matcha','Lattes':'Latte','Protein':'Proteína','Vending':'Para máquinas','Té matcha profesional':'Matcha profesional','Matcha de descubrimiento':'Matcha sorpresa','Edición digital':'Edición digital'}
USO={'Té':'te','Latte':'latte','Cocina':'cocina','Shaker':'shaker','Máquina de vending':'maquina'}
BUSCA={'kohi-cha-matcha-recipe-book':'recetario libro recetas','kohi-cha-28-day-matcha-ritual':'reto 28 días calendario','kohi-cha-art-of-matcha':'guía','kohi-cha-digital-ritual-pack':'colección completa pack recetario reto guía','kohi-cha-matcha-masterclass':'curso vídeo','kohi-cha-mystery-matcha':'sorpresa regalo'}
META={}
for m in json.load(open('meta.json')):
    c=next((x['value'] for x in m['metafields']['nodes'] if x['key']=='catalog_v2'),None)
    META[m['handle']]={'c':json.loads(c) if c else {},'u':[USO[t[5:]] for t in m['tags'] if t.startswith('Uso: ')]}
def grams(t):
    m=re.match(r'(\d+) ?(kg|g)',t);return int(m[1])*(1000 if m[2]=='kg' else 1) if m else 0
NUEVO={250:3290,500:4990,1000:7990} # Precios de Javi (V43); Shopify conserva los suyos
def clean(t): return re.sub(r'\s*·\s*Consultar precio','',t).replace(' · ',', ').replace('Bolsa ZIP','bolsa').replace('Tarro','tarro')
def extra(h,fam):
    m=META[h];c=m['c'];o={}
    if m['u']:o['u']=m['u']
    if h in BUSCA:o['q']=BUSCA[h]
    g={'lattes':5,'matcha':2}.get(fam,0)
    if h=='kohi-cha-collagen':g=5
    if h=='kohi-cha-culinario':g=0
    if g:o['o']=g
    if c.get('ingredients'):
        o['x']={'ing':c['ingredients'],'al':c['allergens'] if 'Contiene' in c['allergens'] else '','or':c['tea_origin'],'env':c['packed_in'],'pr':c['preparation'],'co':c['storage'],'vida':c['shelf_life']}
    return o
out=[]
def add(p,name=None,variants=None,imgs=None,h=None):
    cs=[c['handle'] for c in p['collections']['nodes']]
    fam=next((f for c,f in COL if c in cs),'digital')
    if p['productType']=='Edición digital':fam='digital'
    st='prueba'
    if fam=='professional':st='profesional'
    if fam=='protein':st='proximo'
    if p['handle']=='kohi-cha-mystery-matcha':st='proximo'
    f=[fam]
    if p['handle']=='kohi-cha-digital-ritual-pack':f+=['packs']
    vs=[]
    for v in variants or p['variants']['nodes']:
        t=v['title']; 
        if t=='Default Title':t={'KCH-MAT-30':'30 g','KCH-MAT-1000-PRO':'1 kg'}.get(v['sku'],'Edición digital')
        quote='Consultar' in t; ok=st=='prueba' and not quote
        g=grams(t); c=round(float(v['price'])*100)
        if h=='matcha-premium' and g in NUEVO and not quote:c=NUEVO[g]
        vs.append({'id':int(v['id'].split('/')[-1]),'t':clean(t),'g':g,**({'c':c} if ok else {})})
    vs.sort(key=lambda v:v['g'])
    out.append({'h':h or p['handle'],'n':name or re.sub(r'^KOHI & CHA(?: —)? ','',p['title']).strip(),'f':f,'s':st,'d':D[p['handle']] if not h else 'Versátil y de sabor redondo. Para tomarlo solo, con leche o en la cocina.','i':imgs or [m['image']['url'].split('?')[0] for m in p['media']['nodes'] if m.get('image')],'v':vs,'k':TIPO[p['productType']],**extra(p['handle'],fam),**({'lat':1} if p['productType']=='Lattes' else {}),**({'dig':1} if fam=='digital' else {})})
a,b=P['kohi-cha-matcha-premium-30g'],P['kohi-cha-premium-tarros']
add(b,'Matcha Premium',a['variants']['nodes']+b['variants']['nodes'],[m['image']['url'].split('?')[0] for m in a['media']['nodes']]+[CDN+'kohi-v46-textura.webp',CDN+'kohi-v46-portada-movil.webp',CDN+'kohi-v46-utensilios.webp',ED[1]],'matcha-premium')
order=['Matcha','Lattes','Edición digital','Matcha de descubrimiento','Té matcha profesional','Vending','Protein']
for t in order:
    for p in P.values():
        if p['productType']==t and p['handle'] not in('kohi-cha-premium-tarros','red-smile-matcha-premium-1kg'):add(p)
for x in out:
    x['n']=x['n'].replace('Matcha Premium · 1 kg Profesional','Matcha Premium Profesional')
for x in out: x['i']=[u.replace(CDN,'') for u in x['i']]
# Fotografías V46: las guías abren con su presentación; los lattes la llevan detrás de su envase.
for x in out:
    g={'kohi-cha-matcha-recipe-book':'recetario','kohi-cha-28-day-matcha-ritual':'28-dias','kohi-cha-matcha-masterclass':'masterclass'}.get(x['h'])
    if g:x['i']=[f'kohi-v46-{g}-portada.webp',f'kohi-v46-{g}.webp']+x['i']
    s=x['h'].replace('kohi-cha-latte-','')
    if x['h']!=s and s in('fresa','mango','vainilla','coco'):x['i'].append(f'kohi-v46-latte-{s}.webp')
CO=[('Negro','negro',59702189228415),('Azul marino','azul',59702189261183),('Verde militar','verde',59702189293951),('Rosa','rosa',59702189326719),('Blanco','blanco',59702189359487)]
out.append({'h':'kohi-cha-thermowave-vaso-termico','n':'ThermoWave','k':'Vaso térmico','f':['accesorios'],'s':'precio','d':'Vaso térmico de acero inoxidable, con doble pared y tapa abatible. En cinco colores.','i':[f'kohi-thermowave-{f}.jpg' for _,f,_ in CO],'v':[{'id':i,'t':n,'g':0} for n,_,i in CO],'q':'accesorio taza viaje'})
packs=[{'h':'pack-latte','n':'Matcha Latte Experience','s':'prueba','d':'Vainilla, fresa y mango, un tarro de 30 g de cada uno. Composición de prueba: cuesta lo mismo que por separado.','pack':['kohi-cha-latte-vainilla','kohi-cha-latte-fresa','kohi-cha-latte-mango']},
{'h':'pack-primer','n':'Mi Primer Matcha','s':'falta','d':'Lo abriremos cuando tengamos los utensilios que lo completan.'},{'h':'pack-starter','n':'Starter Ritual','s':'falta','d':'Lo abriremos cuando tengamos los utensilios que lo completan.'},
{'h':'pack-daily','n':'Daily Matcha Ritual','s':'falta','d':'Lo abriremos cuando tengamos los utensilios que lo completan.'},{'h':'pack-gift','n':'The Gift Ritual','s':'falta','d':'Lo abriremos cuando tengamos los utensilios que lo completan.'}]
by={x['h']:x for x in out}
for k in packs:
    k['k']='Pack';k['f']=['packs'];k['i']=[by[h]['i'][0] for h in k.get('pack',[])] or (['kohi-v46-utensilios.webp'] if k['h']=='pack-starter' else []);k['v']=[]
    if k.get('pack'):k['v']=[{'id':1,'t':'3 × 30 g','g':90,'c':sum(by[h]['v'][0]['c'] for h in k['pack'])}]
    out.append(k)
s=json.dumps(out,ensure_ascii=False,separators=(',',':'))
ORDEN=['matcha','lattes','digital','packs','accesorios','protein','professional']
out.sort(key=lambda x:(ORDEN.index(x['f'][0]),x['s']!='prueba'))
s=json.dumps(out,ensure_ascii=False,separators=(',',':'))
open('/home/user/t36/snippets/kohi-prueba-datos.liquid','w').write("{%- comment -%} Catálogo de la tienda de prueba, leído de Shopify el 22/12/2026. Lo genera kohi-v46/datos/datos.py. Sin precios netos ni datos internos. {%- endcomment -%}\n"+s.replace('</','<\\/')+'\n')
print(len(s),len(out),sum(len(x['v']) for x in out),[x['n'] for x in out])
