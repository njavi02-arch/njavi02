import sys,json;sys.path.insert(0,'/tmp/v15')
import re
from j import load
R='/tmp/v15/t/'
H="/*\n * KOHI & CHA. This file may be updated by the Shopify admin theme editor.\n */\n"
def wj(p,d):open(R+p,'w').write(H+json.dumps(d,ensure_ascii=False,indent=2)+'\n')
IMG='shopify://shop_images/'
def page(sid,typ,st,**kw):return {"sections":{sid:{"type":typ,**kw,"settings":st}},"order":[sid]}
note="Imágenes del envase previsto. El definitivo puede variar según el formato."
col={"collection_name":"The Matcha Collection","look":"coleccion","title":"The Matcha *Collection*","copy":"Nuestra colección permanente: el matcha para tomar solo, y el que aguanta la leche, el horno y la nata. Estamos preparando la primera entrega.","pick":"Elegir mis avisos","photo":IMG+"kohi-v20-salon-te.webp","alt":"Salón de té con luz natural","badge":"Próximamente disponible","ask":"Avísame cuando esté disponible","others":"Hay más variedades *en camino*","others_copy":"Son {n}. Te contaremos cuáles son cuando tengamos su documentación completa: preferimos no adelantar nada que no podamos demostrar.","note":note}
fla={"collection_name":"Matcha Flavours","look":"flavours","title":"Matcha con *mucho sabor*","copy":"Mango, coco, fresa y vainilla, para tu matcha latte. Todavía no se pueden comprar: elige el tuyo y te avisamos.","pick":"Elegir mis sabores","photo":IMG+"kohi-v46-lattes.webp","alt":"Matcha latte con hielo de varios sabores","badge":"Coming Soon","ask":"Avísame del lanzamiento","others":"","others_copy":"","note":"El sabor viene de los aromas: la fruta de las fotos es una sugerencia de presentación. "+note}
per={"collection_name":"Matcha Performance","look":"performance","title":"Agua, shaker *y listo*","copy":"Matcha con proteína de arroz en cinco sabores, y una mezcla con colágeno marino. Es otra forma de tomar matcha, y llegará más adelante.","pick":"Elegir mis avisos","photo":IMG+"c68ad46ac36d_gemini_generated_image_1faa8b07701f4ee2.webp","alt":"Persona con ropa cómoda y una bebida fría de matcha","badge":"Coming Soon","ask":"Avísame del lanzamiento","others":"","others_copy":"","note":note}
ess_b=[("libro","kohi-cha-matcha-recipe-book","The Matcha Recipe Book","Recetas con matcha, con cantidades y pasos.","kohi-v46-recetario-portada.webp"),("dias","kohi-cha-28-day-matcha-ritual","The 28 Day Ritual","Una guía de cuatro semanas para coger el hábito.","kohi-v46-28-dias-portada.webp"),("arte","kohi-cha-art-of-matcha","The Art of Matcha","Preparación, utensilios y cultura del té.","kohi-portada-art-of-matcha.jpg"),("curso","kohi-cha-matcha-masterclass","The Matcha Masterclass","Clase en vídeo para prepararlo en casa.","kohi-portada-masterclass.jpg"),("pack","kohi-cha-digital-ritual-pack","The Complete Ritual Collection","Las guías digitales, reunidas.","kohi-portada-complete-collection.jpg")]
ess=page("lista","kohi-essentials",{"title":"Lo que acompaña *a tu taza*","copy":"Accesorios, guías digitales y alguna sorpresa. Cada cosa por separado, para que sepas qué llega a casa y qué se queda en la pantalla.","photo":IMG+"kohi-v46-utensilios.webp","alt":"Cuenco, batidor y cuchara de bambú para preparar matcha","tools":"El batidor, el cuenco y la cuchara de las fotos no los vendemos todavía. Un espumador de mano también sirve.","gifts":"Regalos *de campaña*","gifts_copy":"Ahora mismo no hay ningún regalo activo. Cuando lo haya, lo verás en el carrito, a 0 €, antes de pagar."},
 blocks={i:{"type":"digital","settings":{"product":k,"key":k,"name":n,"copy":c,"cover":IMG+v}} for i,k,n,c,v in ess_b},block_order=[b[0] for b in ess_b])
for n,st in(('coleccion',col),('flavours',fla),('performance',per)):
    st={k:v for k,v in st.items() if v!=""}
    d=page("lista","kohi-coleccion",st);wj(f'templates/index.kc-{n}.json',d);wj(f'templates/collection.kc-{n}.json',d)
wj('templates/index.kc-essentials.json',ess);wj('templates/collection.kc-essentials.json',ess)
# launches
d=load(R+'templates/index.kc-lanzamientos.json')
s=d['sections']['lista']['settings']
s['copy']="Nuevos sabores, una gama para preparar en shaker y la colección permanente. Elige lo que te interesa y te escribimos el día que se pueda comprar."
s['families']="Matcha Flavours | Tú pones la leche. | flavours\nMatcha Performance | Con proteína de arroz o colágeno marino. | performance\nThe Matcha Collection | La colección permanente. | coleccion\nRitual Essentials | Para acompañar la taza. | essentials"
d['sections']['kc_news']['disabled']=True
wj('templates/index.kc-lanzamientos.json',d)
# catalogue
d=load(R+'templates/index.kc-catalogo.json');b=d['sections']['catalogo']['blocks']
S='Próximamente'
def up(k,**v):
    for a,x in v.items():
        if x is None:b[k]['settings'].pop(a,None)
        else:b[k]['settings'][a]=x
up('matcha',name='Matcha Premium',collection='matcha-premium',copy='De 30 g a 1 kg, y el trío de 100 g.',anchor='premium',parts=None,status='Ver formatos y precios',image=IMG+'8ad388592266_user-a8us9nbgnaaqiazo7omk17zv52b0a96dbede4264ae5eefa3c2c503dbmntdatafilesmuestras_premium_de_matcha_en_frascos.png')
b['coleccion']={"type":"family","settings":{"name":"The Matcha Collection","image":IMG+"77cf19eb6762_kohi-cha-ceremonial-catalogo-referencia.webp","status":"Próximamente disponible","copy":"La colección permanente.","destination":"coleccion"}}
up('lattes',name='Matcha Flavours',collection=None,parts=None,anchor=None,status=S,copy='Mango, coco, fresa, vainilla y latte natural.',destination='flavours')
up('protein',name='Matcha Performance',collection=None,status=S,copy='Con proteína de arroz o colágeno marino.',destination='performance')
up('club',name='Ritual Club',collection=None,status=S)
up('accesorios',name='Accesorios y sorpresas',collection=None,status=S,copy='Vaso térmico ThermoWave y Mystery Matcha.',destination='essentials',anchor='accesorios')
up('digital',name='Ediciones digitales',collection=None,status=S,destination='essentials',anchor='digital')
up('professional',name='KOHI & CHA Professional',copy='Hostelería, tiendas, vending y distribución.')
up('packs',name='Trío y packs',collection=None,status='Ver formatos y precios',copy='Tres tarros de 100 g para repartir o regalar.',destination='formatos',anchor='premium')
d['sections']['catalogo']['block_order']=['matcha','packs','club','coleccion','lattes','protein','accesorios','digital','professional']
d['sections']['catalogo']['settings']['copy']='Lo que puedes comprar, lo que viene después y lo que preparamos para negocios.'
wj('templates/index.kc-catalogo.json',d)
# professional
d=load(R+'templates/index.kc-profesional.json')
k=[x for x in d['sections'] if d['sections'][x]['type']=='kohi-professional-studio'][0];q=d['sections'][k]
q['blocks']['vending']={"type":"sector","settings":{"title":"Vending","photo":IMG+"cf0b747ab0d4_gemini_generated_image_aedfdbc990558a27.webp","alt":"Matcha latte frío en un vaso","copy":"<p>Preparados para máquina: Matcha, Matcha Vainilla, Matcha Fresa, Matcha Latte, Matcha Latte Vainilla y Matcha Latte Fresa. Dinos qué máquina usas y cuántos servicios haces, y te contestamos con precio y disponibilidad.</p>","applications":"Oficinas · Hoteles · Centros deportivos"}}
q['blocks']['marca']={"type":"sector","settings":{"title":"Marca blanca y grandes formatos","photo":IMG+"4356721daba9_gemini_generated_image_1736ad4e6f653360.webp","alt":"Textura del matcha en polvo","copy":"<p>Matcha con tu marca, suministro recurrente o formatos grandes para obrador. Lo estudiamos caso por caso: cantidades, plazos y documentación se acuerdan por escrito.</p>","applications":"Tu envase · Reposición programada · Compra por volumen"}}
q['block_order']=q['block_order'][:6]+['vending']+q['block_order'][6:]+['marca']
d['sections']['solicitud']['settings']['copy']="Presupuesto, muestras, documentación, suministro recurrente, marca blanca o acceso a tarifas. Una sola solicitud y te contestamos por correo."
wj('templates/index.kc-profesional.json',d)
d=load(R+'templates/index.kc-suscripcion.json')
d['sections']['planes']['settings']['title']="Ritual Club. *Tu matcha, cada mes.*"
wj('templates/index.kc-suscripcion.json',d)
# home
d=load(R+'templates/index.json');x=d['sections']
x['kc_promo']['settings']['more']='Ver los formatos' if False else 'Descubrir la colección'
x['kc_promo']['settings']['more_url']='/?view=kc-coleccion'
hb=x['hero_jVaWmY']['blocks'];hb['button_H9gpTf']['settings'].update(label='Comprar Matcha Premium',link='/?view=kc-formatos#premium');hb['kc_pro']['settings'].update(label='Descubrir Ritual Club')
x['kc_formatos']={"type":"kohi-navidad","settings":{"rest":True,"formats":True,"formats_title":"Matcha Premium, *en tu formato*","cta":"","more":"","offer":"","small":"","copy":"","eyebrow":"","title":""}}
if x['kc_promo']['settings'].get('formats_hints'):x['kc_formatos']['settings']['formats_hints']=x['kc_promo']['settings']['formats_hints']
m=x['kc_member']['settings'];m.update(eyebrow='Ritual Club',title='Tu matcha, cada mes, *a mejor precio.*',cta='Ver Ritual Club')
x['kc_coleccion']={"type":"kohi-escaparate","settings":{"mode":"coleccion","title":"The Matcha *Collection*","copy":"La colección permanente que acompañará a Matcha Premium. Un ceremonial para batir con agua y un culinario para cocinar. Elige el tuyo y te avisamos.","cta":"Ver la colección"}}
x['kc_proximos']={"type":"kohi-escaparate","settings":{"mode":"proximos","title":"Lo que viene *después*","copy":"Dos gamas en preparación. Sin fecha todavía: apúntate a la que te interese y te escribimos cuando se pueda comprar.","flavours":"Matcha para latte con mango, coco, fresa o vainilla.","performance":"Matcha para el shaker, con proteína de arroz o colágeno marino."}}
x['kc_negocio']={"type":"kohi-band","settings":{"layout":"half","photo":IMG+"064bf774f64b_kohi-v24-consult.webp","alt":"Reunión con muestras de matcha sobre la mesa","title":"Matcha *para tu negocio*","copy":"Hoteles, cafeterías, herbolarios, vending y distribución. Cuéntanos qué necesitas y te preparamos una propuesta.","cta":"Pedir una propuesta","link":"/?view=kc-profesional#solicitud","flip":True,"credit":""}}
for k in('kc_family','kc_choose','kc_house'):x[k]['disabled']=True
new=['kc_promo','hero_jVaWmY','kc_formatos','kc_member','kc_coleccion','kc_proximos','kc_descubre','kc_negocio','kc_news']
d['order']=new+[k for k in d['order'] if k not in new]
wj('templates/index.json',d)
p='sections/header-group.json';s=open(R+p).read();s=s.replace('"/?view=kc-catalogo"','"/?view=kc-formatos#premium"');open(R+p,'w').write(s)
p='snippets/kohi-route.liquid';s=open(R+p).read();a="    when 'protein'\n      assign kc_suffix = 'kc-protein'\n";assert a in s;s=s.replace(a,"").replace("when 'performance'","when 'performance', 'protein'");open(R+p,'w').write(s)
