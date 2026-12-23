import json
TR='No contiene alérgenos como ingrediente. En la planta donde se elabora también se trabaja con cereales con gluten, pescado, leche y sulfitos.'
TRC='Contiene pescado. En la planta donde se elabora también se trabaja con cereales con gluten, leche y sulfitos.'
V12='El fabricante indica 12 meses con el envase cerrado. La fecha de cada bolsa está en su etiqueta.'
V24=V12.replace('12','24'); V15=V12.replace('12','15')
CH='Té cultivado en China y envasado en Letonia.'
n=lambda *a: json.dumps(dict(zip('energy_kj energy_kcal fat_g saturates_g carbohydrate_g sugars_g fibre_g protein_g salt_g'.split(),a)))
MIX=n(1609,384,1.1,0,88.2,73.4,.8,5.5,.2); FL=n(1474,351,1,0,80.3,65.9,.7,5.4,.2)
B={'matcha-ceremonial':(790958276991,CH,TR,V12,None,'SKU 34 v04, 26-08-2026'),
'ceremonial-ecologico':(790958309759,CH,TR,V12,None,'SKU 45 v02, 26-08-2026, control LV-BIO-02'),
'ceremonial-ecologico-top-grade':(790958342527,CH,TR,V12,None,'SKU 46 v03, 29-04-2026, control LV-BIO-02'),
'premium-ecologico':(790958375295,CH,TR,V12,None,'SKU 44 v03, 26-08-2026, control LV-BIO-02'),
'ceremonial-japones-ecologico':(790958408063,'Té de Yame, Japón, envasado en Letonia.',TR,V12,None,'SKU 49 v04, 23-09-2026, control LV-BIO-02'),
'japones-ecologico':(790958440831,'Té de la prefectura de Kagoshima, Japón, envasado en Letonia.',TR,V12,None,'SKU 31 v05, 23-09-2026, control LV-BIO-02'),
'culinario':(790958473599,CH,TR,V12,None,'SKU 48 v03, 26-08-2026'),
'latte-mix':(790958506367,'Matcha de China. Mezclado y envasado en Letonia.',TR,V24,MIX,'SKU 30 v06, 30-10-2026'),
'latte-mix-ecologico':(790958539135,'Matcha de China. Mezclado y envasado en Letonia.',TR,V24,MIX,'SKU 50 v05, 11-12-2026, control LV-BIO-02'),
'latte-vainilla':(790958571903,'Matcha de China. Mezclado y envasado en Letonia.',TR,V24,FL,'SKU 41 v04, 30-10-2026'),
'latte-fresa':(790958604671,'Matcha de China. Mezclado y envasado en Letonia.',TR,V24,FL,'SKU 43 v04, 30-10-2026'),
'latte-mango':(790958637439,'Matcha de China. Mezclado y envasado en Letonia.',TR,V24,n(1448,345,1,0,78.8,64.4,.7,5.4,.2),'SKU 42 v04, 30-10-2026'),
'latte-coco':(790958670207,'Matcha de China. Mezclado y envasado en Letonia.',TR,V24,FL,'SKU 40 v05, 30-10-2026'),
'collagen':(790958702975,'Ingredientes de China e Italia. Mezclado y envasado en Letonia.',TRC,V15,n(1572.6,372.4,1.4,.1,18.6,.4,0,70.7,.4),'SKU 65 v02, 27-08-2026')}
q='mutation {'
for i,(h,(id,o,t,v,nu,f)) in enumerate(B.items()):
    F=[('procedencia',o),('trazas',t),('vida_util',v),('fuente_tecnica','Ficha pública AllReasons '+f)]+([('nutricion',nu)] if nu else [])
    q+=f' a{i}:metaobjectUpdate(id:"gid://shopify/Metaobject/{id}",metaobject:{{fields:['+','.join('{key:"%s",value:%s}'%(k,json.dumps(x,ensure_ascii=False)) for k,x in F)+']}){userErrors{message}}'
open('/tmp/v15/tec.gql','w').write(q+' }')
