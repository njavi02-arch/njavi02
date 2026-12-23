# Entries of kohi_producto: the 14 teas of the catalogue. Prices and SKU come from the saved Shopify export.
import json
SRC='/tmp/claude-tool-results/60d1d350-6640-552b-b3d2-816c57b36aa4/mcp-Shopify-graphql_query-bqpyplmbciqj-0fb6e7a3.txt'
P={p['handle']:p for p in json.load(open(SRC))['data']['products']['nodes']}
M='gid://shopify/MediaImage/'
CER,ECO,JP,CUL,LAT,COL='Matcha Ceremonial','Matcha Ecológico','Matcha Japonés','Matcha Culinario','Matcha Lattes & Flavours','Matcha Collagen'
KEEP='Bien cerrado, en un lugar fresco y seco, lejos de la luz y del calor. La etiqueta del envase es siempre la referencia.'
BOWL='Tamiza 2,5 g, añade 60 ml de agua caliente, sin que llegue a hervir, y bate hasta ver espuma. Si quieres, termina con leche o bebida vegetal.'
WARM='Disuelve 5 g en 30 ml de agua caliente, sin que llegue a hervir, y añade leche o bebida vegetal, fría o caliente.'
COLD='Disuelve 5 g en 60 ml de agua caliente y añade 200 ml de leche o bebida vegetal.'
PURE='Té verde (matcha) 100 %.'; PURE_E='Té verde (matcha) ecológico 100 %.'
CAF=['¿Lleva cafeína?','Sí. El té verde la contiene de forma natural.']
SUG=['¿Lleva azúcar?','No tiene azúcar añadido: es té verde molido y nada más.']
SUGY=['¿Lleva azúcar?','Sí. El azúcar de flor de coco es el primer ingrediente, así que no hace falta endulzarlo.']
MILK=['¿Ya lleva leche?','No está entre sus ingredientes. Tú eliges con cuál prepararlo. Las posibles trazas están pendientes de confirmar con el fabricante.']
def tea(h,pid,name,fams,order,line,copy,facts,prep,foto,doc='No hace falta',ing=PURE,al='',faq=(),scene=None,film=None,flavour='',dose=2.5,seo=None):
    p=P[h]; rows=[]
    for v in p['variants']['nodes']:
        t=v['title'].split(' · ')
        if t[0] in('30 g','100 g','250 g','1 kg'):
            g=1000 if t[0]=='1 kg' else int(t[0].split()[0])
            rows.append([t[0],t[1],round(float(v['price'])*100),v['sku'],int(g/dose) if dose else 0])
    assert len(rows)==4,(h,rows)
    s=p.get('seo') or {}
    f=dict(nombre=name,producto=f'gid://shopify/Product/{pid}',familias=json.dumps(fams,ensure_ascii=False),sabor=flavour,frase=line,descripcion=copy,
      formatos=json.dumps(rows,ensure_ascii=False,separators=(',',':')),caracteristicas=json.dumps(facts,ensure_ascii=False),ingredientes=ing,alergenos=al,preparacion=prep,conservacion=KEEP,
      faq=json.dumps([list(x) for x in faq],ensure_ascii=False),foto=M+foto,foto_ambiente=M+scene if scene else '',video='gid://shopify/Video/'+film if film else '',
      documentacion=doc,mostrar='true',orden=str(order),seo_titulo=(seo or s)['title'],seo_descripcion=(seo or s)['description'])
    return dict(handle=h,fields=[dict(key=k,value=v) for k,v in f.items() if v!=''])
F=lambda s,u,i,d='2,5 g por taza':[f'Sabor|{s}',f'Para|{u}',f'Intensidad|{i}',f'Dosis|{d}']
T=[
tea('kohi-cha-matcha-ceremonial',16179118145919,'Matcha Ceremonial',[CER],10,'Para la taza que se toma despacio.',
 'Un matcha de textura fina y sabor suave, con notas umami. Pide poca cosa: agua caliente sin llegar a hervir, un batidor y un par de minutos.\nTambién funciona en un latte ligero, si prefieres empezar por ahí.',
 F('Suave, con notas umami','Tomarlo solo, batido con agua','Suave'),BOWL,'74171250246015',film='74206039736703',
 faq=[['¿En qué se diferencia de Matcha Premium?','El ceremonial está pensado para tomarlo solo, con agua. Matcha Premium es más versátil: aguanta la leche y también la cocina.'],SUG,CAF]),
tea('kohi-cha-ceremonial-ecologico',16179118735743,'Matcha Ceremonial Ecológico',[CER,ECO],20,'Limpio, marcado y sin nada más.',
 'Té verde ecológico molido, de sabor limpio y con carácter. Está pensado para batirlo con agua y tomarlo solo, cuando apetece notar el matcha.',
 F('Limpio y marcado','Tomarlo solo, batido con agua','Equilibrada'),BOWL,'74171291631999',doc='Pendiente',ing=PURE_E,faq=[SUG,CAF]),
tea('kohi-cha-ceremonial-ecologico-top-grade',16179118834047,'Matcha Ceremonial Ecológico Top Grade',[CER,ECO],30,'Delicado, con un dulzor que viene de la hoja.',
 'El más delicado de nuestros ecológicos. Tiene un dulzor natural que se aprecia mejor solo, con agua, y sin prisa.',
 F('Delicado, con dulzor natural','Tomarlo solo, batido con agua','Suave'),BOWL,'74171296743807',doc='Pendiente',ing=PURE_E,faq=[SUG,CAF]),
tea('kohi-cha-premium-ecologico',16179118801279,'Matcha Premium Ecológico',[ECO],40,'El versátil, en ecológico.',
 'Suave y equilibrado. Es el que dejarías a mano en la cocina: solo por la mañana, con leche a media tarde o en una masa de galletas el domingo.',
 F('Suave y equilibrado','Agua, leche y repostería','Equilibrada'),'Tamiza 2,5 g, añade 30 ml de agua caliente, sin que llegue a hervir, y bate hasta deshacer los grumos. Termina con agua, leche o bebida vegetal.','74171294843263',doc='Pendiente',ing=PURE_E,faq=[SUG,CAF]),
tea('kohi-cha-ceremonial-japones-ecologico',16179118866815,'Matcha Ceremonial Japonés Ecológico',[CER,ECO,JP],50,'Para la preparación tradicional.',
 'Un matcha ecológico para batir con agua, en cuenco, como se ha hecho siempre.',
 ['Para|Tomarlo solo, en cuenco','Dosis|2,5 g por taza'],BOWL,'74171298677119',doc='Pendiente',ing=PURE_E,faq=[SUG,CAF]),
tea('kohi-cha-japones-ecologico',16179118932351,'Matcha Japonés Ecológico',[ECO,JP],60,'Sabor redondo y umami equilibrado.',
 'Un ecológico de sabor redondo que admite agua, leche y cocina sin perder el umami.',
 F('Redondo, umami equilibrado','Agua, leche y cocina','Equilibrada'),'Tamiza 2,5 g, añade 60 ml de agua caliente, sin que llegue a hervir, y bate hasta ver espuma.','74171299725695',doc='Pendiente',ing=PURE_E,faq=[SUG,CAF]),
tea('kohi-cha-culinario',16179118670207,'Matcha Culinario',[CUL],70,'Para que el sabor se note en el postre.',
 'Intenso y robusto. Un matcha suave se pierde entre la harina y la mantequilla; este aguanta el horno, la nata y el chocolate blanco.',
 ['Sabor|Intenso y robusto','Para|Bizcochos, galletas, cremas y helados','Intensidad|Intensa','Dosis|La que pida la receta'],'La cantidad depende de la receta. Tamízalo antes de mezclarlo con lo demás.','74171290878335',dose=0,
 faq=[['¿Se puede beber?','Sí, sobre todo con leche. Su sabor es más intenso que el de un ceremonial.'],['¿Cuánto pongo en un bizcocho?','Depende de la receta. Tamízalo siempre con la harina para que no queden grumos.'],SUG,CAF]),
tea('kohi-cha-latte-mix',16179119391103,'Matcha Latte Mix',[LAT],90,'El latte de matcha, sin más sabores.',
 'Matcha y azúcar de flor de coco. Disuélvelo en un poco de agua caliente y añade la leche que te guste, fría o caliente.',
 F('Matcha con un punto dulce','Latte frío o caliente','Suave','5 g por vaso'),WARM,'74171302216063',ing='Azúcar de flor de coco, té verde (matcha) 18 %.',film='74206039835007',flavour='Natural',dose=5,faq=[SUGY,MILK,CAF]),
tea('kohi-cha-latte-mix-ecologico',16179119423871,'Matcha Latte Mix Ecológico',[LAT,ECO],100,'El mismo latte, en ecológico.',
 'Matcha y azúcar de flor de coco, ambos ecológicos. Para quien quiere un latte sencillo y no complicarse por la mañana.',
 F('Matcha con un punto dulce','Latte frío o caliente','Suave','5 g por vaso'),'Disuelve 5 g en 60 ml de agua caliente, sin que llegue a hervir, y añade leche o bebida vegetal, fría o caliente.','74171305034111',doc='Pendiente',ing='Azúcar de flor de coco ecológico, té verde (matcha) ecológico 18 %.',flavour='Natural',dose=5,faq=[SUGY,MILK,CAF]),
tea('kohi-cha-latte-vainilla',16179119620479,'Matcha Latte Vainilla',[LAT],110,'Suave y fácil de preparar.',
 'La vainilla redondea el matcha y lo hace muy amable. Buen punto de partida si es tu primer latte.',
 F('Vainilla suave','Latte frío o caliente','Suave','5 g por vaso'),WARM,'74171281408383',ing='Azúcar de flor de coco, té verde (matcha) 18 %, aroma de vainilla.',scene='74203693351295',flavour='Vainilla',dose=5,faq=[SUGY,MILK,CAF]),
tea('kohi-cha-latte-fresa',16179119554943,'Matcha Latte Fresa',[LAT],120,'Con hielo sabe a verano.',
 'Matcha con aroma natural de fresa. Con hielo y leche queda en dos colores; caliente también funciona.',
 F('Fresa','Latte con hielo','Suave','5 g por vaso'),COLD,'74171310670207',ing='Azúcar de flor de coco, té verde (matcha) 18 %, aroma natural de fresa.',scene='74203693285759',flavour='Fresa',dose=5,faq=[SUGY,MILK,CAF]),
tea('kohi-cha-latte-mango',16179119522175,'Matcha Latte Mango',[LAT],130,'Para un vaso grande, con mucho hielo.',
 'Matcha con aroma de mango, pensado para servirlo frío. Prueba a hacerlo con bebida de avena o de coco.',
 F('Mango','Latte con hielo','Suave','5 g por vaso'),COLD,'74171308704127',ing='Azúcar de flor de coco, té verde (matcha) 18 %, aroma de mango.',scene='74203693318527',flavour='Mango',dose=5,faq=[SUGY,MILK,CAF]),
tea('kohi-cha-latte-coco',16179119489407,'Matcha Latte Coco',[LAT],140,'Verde por fuera, coco por dentro.',
 'Matcha, azúcar de flor de coco y aroma de coco. Solo tienes que añadir leche o bebida vegetal.',
 F('Coco','Latte frío o caliente','Suave','5 g por vaso'),WARM,'74171306770815',ing='Azúcar de flor de coco, té verde (matcha) 18 %, aroma de coco.',scene='74203693384063',flavour='Coco',dose=5,faq=[SUGY,MILK,CAF]),
tea('kohi-cha-collagen',16179119358335,'Matcha Collagen',[COL],80,'Matcha y colágeno marino, ya mezclados.',
 'Siete partes de colágeno marino hidrolizado y tres de matcha. Se prepara en shaker, con agua, y se toma al momento.',
 ['Para|Preparar en shaker, con agua','Dosis|5 g por vaso','Matcha|30 % de la mezcla'],'Pon 5 g y 100 ml de agua en un shaker. Agita y tómalo al momento.','74171271709055',ing='Péptidos de colágeno hidrolizado (piel de PESCADO) 70 %, té verde (matcha) 30 %.',al='Contiene PESCADO',dose=5,
 faq=[['¿Es apto para vegetarianos?','No. El colágeno procede de piel de pescado.'],['¿Lleva azúcar?','No está entre sus ingredientes.'],CAF]),
]
if __name__=='__main__':
    from collections import Counter
    C=Counter(x['value'] for t in T for x in t['fields']); sh={v:f'v{i}' for i,v in enumerate(k for k,n in C.items() if n>1 and len(k)>25)}
    j=lambda v:json.dumps(v,ensure_ascii=False)
    for n,part in enumerate((T[:7],T[7:])):
        us={}; body=[]
        for i,t in enumerate(part):
            fs=[]
            for x in t['fields']:
                v=x['value']
                if v in sh: us[sh[v]]=v
                fs.append('{key:"%s",value:%s}'%(x['key'],'$'+sh[v] if v in sh else j(v)))
            body.append('m%d:metaobjectUpsert(handle:{type:"kohi_producto",handle:"%s"},metaobject:{capabilities:{publishable:{status:ACTIVE}},fields:[%s]}){metaobject{handle} userErrors{field message}}'%(i,t['handle'],','.join(fs)))
        print('mutation('+','.join('$%s:String!'%k for k in us)+'){'+' '.join(body)+'}'); print(j(us)); print()
