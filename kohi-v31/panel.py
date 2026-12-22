"""Panel de 100 consumidores FICTICIOS. Simulación por reglas, no estudio con personas.
Uso: python3 panel.py antes|despues   -> resultados_<fase>.json
Las reglas y los perfiles son idénticos en las dos fases. Solo cambia hechos.json."""
import json,sys,re,collections
fase=sys.argv[1]
H={k:v[fase] for k,v in json.load(open('hechos.json')).items()}
K='edad presupuesto dispositivo experiencia_online conocimiento motivacion necesidad sensibilidad_precio expectativa_visual objecion preparacion intensidad tazas_semana'.split()
P=[];seg=None
for l in open('perfiles.txt'):
    l=l.strip()
    if l.startswith('#'): s=l[1:].split('|'); seg,exig=s[0],float(s[2]); continue
    v=l.split('|'); d=dict(zip(K,v)); d.update(id=f'C{len(P)+1:03d}',segmento=seg,exigencia=exig,edad=int(v[0]),presupuesto=int(v[1]),tazas_semana=int(v[12])); P.append(d)
assert len(P)==100
# qué hecho resolvería la objeción de cada perfil
R=[('guia',r'no sé cuál|demasiad[ao]s (términos|opciones)|muchas referencias|entender los|quiere pagar grado|web larga|gustos'),
('receta_basica',r'batidor$|amargue|grumos|laborioso|pasos|dosis para'),
('precio_visible',r'no ve el precio|no hay precio|coste por taza|precio por gramo|precios bajo consulta|cuenta para ver|precio para grupos|cifra de ahorro|club sin precio|filtrar por precio|packs|promoción|solo para profesionales'),
('politicas',r'devoluciones|plazos|fecha de entrega|condiciones sin|condiciones de pausa|cargos recurrentes|aviso previo|condiciones comerciales|quién hay|contacto'),
('documentacion',r'origen|lote|ecológico|certificado|nutricional|ingredientes|azúcar|vegana|alérgeno|cosecha|ceremonial$|tras abrir|horneado|calidad real|ficha técnica|cafeína|profesional$'),
('intensidad',r'escala de intensidad|notas de cata|porcentaje|grado$'),
('producto_portada',r'portada no enseña|sin foto de producto|más vendido|qué hace único'),
('compra_abierta',r'no puede (reponer|pagar)|botón de compra|no contratable'),
('accesorios',r'accesorios|utensilios|conjunto'),
('calculadora_limpia',r'campos de negocio'),
('foto_real',r'envase|una foto|polvo'),
('regalo',r'regalo|sorpresa')]
def clave(o):
    for k,r in R:
        if re.search(r,o): return k
    return 'sin_cobertura'
# rúbrica: categoría -> [(hecho, peso)]; suma 100
C={'Elegancia':[('sistema_visual',45),('producto_portada',20),('calculadora_limpia',15),('foto_real',20)],
'Identidad de marca':[('sistema_visual',50),('historia_concreta',30),('producto_portada',20)],
'Tipografía':[('sistema_visual',85),('foto_real',15)],
'Fotografía':[('foto_ambiente',60),('foto_real',40)],
'Coherencia visual':[('sistema_visual',60),('tienda_util',20),('calculadora_limpia',20)],
'Calidad percibida':[('foto_ambiente',30),('sistema_visual',25),('documentacion',30),('producto_portada',15)],
'Exclusividad':[('sistema_visual',40),('foto_ambiente',20),('foto_real',20),('historia_concreta',20)],
'Navegación':[('menu_claro',40),('tienda_util',30),('sin_enlaces_vacios',30)],
'Comprensión del catálogo':[('gama_visible',35),('guia',25),('intensidad',20),('documentacion',20)],
'Claridad de precios':[('precio_visible',75),('envio_en_cesta',25)],
'Facilidad de compra':[('compra_abierta',50),('guia',20),('gama_visible',15),('politicas',15)],
'Experiencia móvil':[('movil_sin_desborde',50),('producto_portada',20),('guia',15),('tienda_util',15)],
'Fidelización':[('club_configurador',35),('recordatorio',20),('politicas',20),('compra_abierta',25)],
'Confianza':[('politicas',30),('documentacion',25),('contacto_general',15),('sin_afirmaciones_medicas',15),('historia_concreta',15)],
'Diferenciación':[('club_configurador',25),('guia',25),('historia_concreta',25),('sistema_visual',25)],
'Experiencia profesional':[('area_b2b',60),('ficha_tecnica',25),('precio_visible',15)]}
NC={'Cesta':'La cesta con artículos no se ha podido abrir en la tienda: no hay productos a la venta.','Venta cruzada':'Depende de una cesta con artículos.','Regalos':'Mystery Matcha tiene stock 0 y está bloqueado.','Suscripciones':'El configurador existe, pero no hay plan contratable.'}
PRIO={'principiante':['guia','receta_basica','gama_visible'],'habitual':['precio_visible','documentacion','compra_abierta'],'premium':['foto_real','historia_concreta','sistema_visual'],'bienestar':['documentacion','sin_afirmaciones_medicas','politicas'],'cafe':['intensidad','receta_basica','guia'],'precio':['precio_visible','politicas','envio_en_cesta'],'regalo':['regalo','politicas','accesorios'],'suscripcion':['club_configurador','politicas','compra_abierta'],'horeca':['area_b2b','ficha_tecnica','precio_visible'],'impulsivo':['producto_portada','compra_abierta','precio_visible']}
TXT=dict(guia='una guía para elegir',receta_basica='una preparación básica gratuita',precio_visible='precios visibles',politicas='las políticas de envío, devolución y cancelación',documentacion='origen, ingredientes y datos del producto documentados',intensidad='una comparación de intensidad',producto_portada='el producto en la portada',compra_abierta='poder comprar',accesorios='utensilios para prepararlo',calculadora_limpia='una calculadora sin campos de negocio',foto_real='fotografías reales del envase',regalo='opciones de regalo',historia_concreta='una historia con personas y lugares',sin_cobertura='una respuesta concreta a su duda',gama_visible='ver la gama completa',sistema_visual='la estética general',sin_afirmaciones_medicas='un tono sin promesas médicas',envio_en_cesta='el envío explicado en la cesta',club_configurador='el configurador del club',area_b2b='el área profesional',ficha_tecnica='la ficha técnica')
def prod(p):
    if p['segmento']=='horeca': return 'Matcha Premium 1 kg' if p['preparacion']!='cocina' else 'Matcha Culinario 1 kg'
    if p['preparacion']=='cocina' or p['intensidad']=='intenso': return 'Matcha Culinario'
    if p['preparacion']=='agua': return 'Matcha Ceremonial'
    if p['conocimiento']=='nulo' and p['intensidad']=='suave': return 'Latte Vainilla'
    return 'Matcha Premium'
out=[]
for p in P:
    o=clave(p['objecion']); prio=PRIO[p['segmento']]
    sc={}
    for c,w in C.items():
        b=0
        for h,x in w:
            m=1.0
            b+=x*H[h]*m
        falt=sum(1 for h in prio if h in dict(w) and H[h]<.5)
        sc[c]=max(0,min(100,round(b+p['exigencia']-4*falt)))
    resuelta=o!='sin_cobertura' and H.get(o,0)>=.7
    sat=sum(H[h] for h in prio)/3
    comp=sc['Facilidad de compra']; conf=sc['Confianza']
    valor=round(sum(sc.values())/len(sc))
    intent=max(0,min(100,round(.35*valor+.25*conf+.25*100*sat+(15 if resuelta else 0))))
    sc['Intención hipotética de compra']=intent
    sn=lambda c,a,b:a if c else b
    faltas=[h for h in prio if H[h]<.7]
    cambio=TXT[faltas[0]] if faltas else TXT[o]
    quien={'baja':'No es lo primero que miro','media':'Me importa','alta':'Me importa mucho','muy alta':'Es lo que decide'}[p['sensibilidad_precio']]
    hor=p['segmento']=='horeca'
    r=[f"Bonita y tranquila. Buscaba {p['necesidad']} y "+sn(H['producto_portada']>=.7,'veo el matcha y sus usos desde la portada.','la portada me habla de un universo, no de productos.'),
     sn(sc['Elegancia']+sc['Calidad percibida']>=135,'Sí.',sn(p['segmento']=='premium','A medias: la web sí, el envase no lo demuestra.','En estética sí; me faltan pruebas del producto.')),
     sn(H['producto_portada']>=.7,'Sí: matcha y preparados para latte.','Matcha, sí. Cuáles y en qué se distinguen, no.'),
     sn(conf>=70,'Sí.',f"No del todo. Echo en falta {TXT['politicas']}."),
     'Hoy no se puede. '+sn(intent>=55,'Volvería cuando abra la venta.','No sé si volvería.'),
     prod(p)+sn(H['guia']>=.7,' (es lo que me propone la guía o lo que ya buscaba).',' (lo supongo; nadie me ayuda a decidir).'),
     sn(H['intensidad']>=.7,'Sí, por uso e intensidad.',sn(p['conocimiento']=='alto','Las conozco por mi cuenta, no por la web.','No.')),
     sn(H['formatos_claros']>=.7,'Sí, por tazas y duración.','Entiendo las tazas, pero «En estudio» me confunde.'),
     f"No los veo, así que no puedo juzgarlos. {quien}.",
     sn(H['guia']>=.7 and H['tienda_util']>=.7,'Sí, casi todo.','Con rodeos: el catálogo aparece vacío.')if not hor else 'Sí, el área profesional está separada.',
     sn(p['segmento'] in('premium','habitual'),f"Las de ambiente, sí. Esperaba {p['expectativa_visual']}.",'Sí, dan ganas de probarlo.'),
     sn(p['edad']>=56,'Es elegante; agradecería algo más de tamaño en los textos pequeños.','Sí.'),
     sn(sc['Elegancia']>=65,'Sí.','Bastante, con zonas que parecen una herramienta de oficina.'),
     sn(H['menu_claro']>=.7,'Sí.',sn(p['dispositivo']=='móvil','En el móvil se entiende, pero el club está escondido.','Hay dos entradas parecidas: Catálogo y Matcha.')),
     'No la he podido probar con productos. Vacía, se entiende.',
     sn(p['segmento']in('regalo','premium')or p['conocimiento']=='nulo','Sí, un batidor o un cuenco, pero no hay.','Otro formato, quizá.'),
     sn(p['segmento']=='suscripcion','Sí, cuando publiquen precio y cancelación.',sn(p['tazas_semana']>=7 and not hor,'Quizá, si el ahorro es claro.','Ahora no.')),
     sn(p['segmento']in('suscripcion','habitual'),'La mecánica sí; la ventaja económica no está publicada.','En parte.'),
     sn(p['segmento']in('regalo','impulsivo','suscripcion','premium'),'Sí, como detalle.',sn(hor,'No.','Me es indiferente.')),
     sn(p['preparacion']=='cocina','Sí, por las recetas.',sn(p['presupuesto']>=45 and not hor,'Puede ser.','No; espero recetas básicas gratis.')),
     sn(p['conocimiento']in('nulo','bajo')and p['presupuesto']>=30,'Puede ser.','No.'),
     sn(p['segmento']in('bienestar','principiante')and p['tazas_semana']>=3,'Sí, me ayudaría a coger el hábito.','No.'),
     sn(H['calculadora_limpia']<.7,'Los campos de margen y coste de la calculadora.','Alguna repetición de enlaces.'),
     cambio[0].upper()+cambio[1:]+'.',
     p['objecion'][0].upper()+p['objecion'][1:]+sn(resuelta,' (ahora la web lo aborda).','.'),
     'Mostraría '+cambio+'.',
     sn(p['conocimiento']in('alto','medio'),'Datos de origen y cosecha: otras marcas los enseñan.','Que me digan qué elegir en menos de un minuto.'),
     sn(intent>=60,'Probablemente.','Todavía no.'),
     'Primero tendría que poder comprar. '+sn(p['tazas_semana']>=5,'Si me gusta, repetiría.','Dependería del sabor.'),
     f"{valor}/100"]
    assert len(r)==30
    ab='No hay productos a la venta' if o in('compra_abierta','precio_visible') else p['objecion'][0].upper()+p['objecion'][1:]
    out.append({**{k:p[k] for k in ['id','segmento']+K},'puntuaciones':sc,'respuestas':{str(i+1):x for i,x in enumerate(r)},'objecion_clave':o,'objecion_resuelta':resuelta,'punto_abandono':ab,'valoracion':valor,'intencion':intent})
med={c:round(sum(x['puntuaciones'][c] for x in out)/100,1) for c in out[0]['puntuaciones']}
segm={s:round(sum(x['valoracion'] for x in out if x['segmento']==s)/sum(x['segmento']==s for x in out),1) for s in PRIO}
res={'aviso':'SIMULACIÓN GENERADA POR IA. Perfiles ficticios. No es un estudio con personas ni una tasa de conversión.','fase':fase,'hechos':H,'medias':med,'no_puntuadas':NC,'por_segmento':segm,'objeciones':collections.Counter(x['objecion_clave'] for x in out).most_common(),'resueltas':sum(x['objecion_resuelta'] for x in out),'perfiles':out}
json.dump(res,open(f'resultados_{fase}.json','w'),ensure_ascii=False,indent=1)
print(fase,json.dumps(med,ensure_ascii=False)); print(segm); print(res['objeciones'],res['resueltas'])
print([x['objecion'] for x in out if x['objecion_clave']=='sin_cobertura'])
