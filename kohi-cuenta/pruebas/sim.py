"""Perfiles SINTÉTICOS (inventados por reglas, con semilla fija). No son personas ni un estudio de mercado.
Cada perfil recorre sus tareas. Un problema le afecta si sus rasgos cumplen la condición del problema.
Estados: corregido = fallo real encontrado al revisar y arreglado; previsto y comprobado = riesgo que el diseño ya evitaba y que se ha probado; pendiente = sigue ahí."""
import random,csv,json,collections,sys
R=random.Random(22122026)
def mk(seg,n,**fix):
    for _ in range(n):
        d=dict(seg=seg,movil=R.random()<.62,digital=R.choice([1,2,2,3,3]),pantalla=R.choice([360,375,390,412]),vista=R.random()<.18,pedidos=R.choice([1,2,4]),fav=R.random()<.45,susc=False,desc=R.random()<.2,edad=R.randint(22,72),prisa=R.random()<.4,conoce=R.randint(1,3),precio=R.random()<.4)
        d.update({k:(v() if callable(v) else v) for k,v in fix.items()}); yield d
A=[*mk('nuevo',30,pedidos=0),*mk('habitual',30,pedidos=lambda:R.randint(3,9)),*mk('móvil',25,movil=True),*mk('descuentos',20,desc=True,precio=True),*mk('suscripción',20,susc=True),*mk('recompra',15,pedidos=lambda:R.randint(2,6)),*mk('poca experiencia digital',10,digital=1,edad=lambda:R.randint(58,79))]
B=[*mk('primera vez',25,conoce=1,pedidos=0),*mk('compara precio',15,precio=True),*mk('ya toma matcha',15,conoce=3),*mk('regalo',12,conoce=1),*mk('móvil con prisa',15,movil=True,prisa=True),*mk('suscripción',10,susc=True),*mk('poca experiencia digital',8,digital=1,edad=lambda:R.randint(58,79))]
m=lambda p:p['movil']
# id, texto, condición, gravedad 1-3, arreglado?, comprobación
PA=[
('El área no arrancaba al abrirla: el guion principal se ejecutaba antes que su base',lambda p:True,3,1,'Pantalla de inicio cargada en la vista privada'),
('No se sabía dónde estaba «Mi cuenta»: el icono salía dentro de un recuadro beige',lambda p:p['digital']<3,2,1,'Captura de cabecera'),
('Casilla de «Volver a comprar» deformada: no se veía si estaba marcada',lambda p:p['pedidos']>0,3,1,'Corregido en kohi-cuenta.css'),
('Con el móvil, el corazón de la cabecera tocaba el nombre de la marca',lambda p:m(p) and p['pantalla']<480,2,1,'Por debajo de 480 px el corazón pasa al menú'),
('Cliente nuevo: paneles vacíos sin siguiente paso',lambda p:p['pedidos']==0,2,2,'Prueba «cliente nuevo»: cada panel vacío propone una acción'),
('Repetir un pedido con un producto que ya no se vende',lambda p:p['pedidos']>1,2,2,'Prueba: la línea se marca y no se añade'),
('Precio de hoy distinto al del pedido antiguo',lambda p:p['pedidos']>1 and p['precio'],2,2,'Prueba: avisa y usa el precio de hoy'),
('Favoritos guardados sin cuenta que se perdían al entrar',lambda p:p['fav'],3,2,'Prueba: se unen a la cuenta'),
('Dos dispositivos a la vez se pisaban los favoritos',lambda p:p['fav'] and p['digital']==3,2,2,'Prueba con dos dispositivos simultáneos'),
('Si falla la conexión, no se sabía si se había guardado',lambda p:m(p) and p['prisa'],2,2,'Prueba de fallo y recuperación'),
('Cancelar la suscripción sin entender qué se pierde o cuándo acaba',lambda p:p['susc'],3,2,'Prueba: pide confirmación y dice la fecha'),
('No quedaba claro si un descuento está activo',lambda p:p['desc'],2,2,'Solo se listan los que Shopify devuelve; si no hay, lo dice'),
('Texto pequeño en avisos y etiquetas',lambda p:p['vista'] or p['edad']>64,1,2,'Solo etiquetas y barra inferior usan 12 px'),
('Botones pequeños para el dedo',lambda p:m(p) and (p['edad']>60 or p['digital']==1),2,2,'Sin botones por debajo de 40 px en la pantalla de inicio a 390 px'),
('Menú de 18 apartados: cuesta encontrar el que se busca',lambda p:p['digital']==1,2,2,'Agrupado en cuatro bloques y accesos rápidos en el móvil'),
('Borrar una lista por error',lambda p:p['fav'] and p['prisa'],2,2,'Prueba: «Deshacer» tras borrar'),
('No sabe entrar con el código que llega al correo',lambda p:p['digital']==1,3,0,'Falta que Javi entre una vez con su correo'),
('Busca su saldo y no aparece',lambda p:p['desc'] and p['precio'],2,0,'Preparado; falta dar el permiso de lectura'),
('Espera puntos o niveles',lambda p:p['desc'],1,0,'Club sin activar por decisión; la pantalla lo dice'),
('No puede descargar una factura',lambda p:p['pedidos']>3 and p['digital']==3,1,0,'El área no ofrece la descarga; hay que decidir cómo se emiten'),
]
PB=[
('La ficha solo enseñaba el tarro: no se veía el polvo, el gesto ni la taza',lambda p:p['conoce']<3,3,1,'Galería de diez pasos'),
('No sabe prepararlo y teme que le salga mal',lambda p:p['conoce']==1,3,1,'Lámina de cuatro pasos, vídeo y sección «Cómo prepararlo»'),
('No sabe qué formato elegir',lambda p:p['conoce']<3 or p['precio'],3,1,'Tabla con precio, precio por gramo y tazas; elegir ahí cambia el precio'),
('Duda de cuántas tazas salen',lambda p:p['precio'],2,1,'Panel de tazas y tabla'),
('El sitio decía 50 ml y la imagen nueva 60 ml',lambda p:p['conoce']==1 and p['prisa'] is False,1,1,'Unificado en 60 ml para el matcha con agua'),
('En el móvil no se lee la letra pequeña de las láminas',lambda p:m(p),2,1,'El texto se repite fuera de la imagen; además se puede ampliar'),
('Bolsas cortadas en «Próximos lanzamientos»',lambda p:not m(p),2,1,'Foto cuadrada'),
('La misma foto dos veces en la página del ritual',lambda p:p['conoce']==1,1,1,'Una pasa a ser el vídeo del batido'),
('No distingue compra puntual y suscripción',lambda p:p['susc'] or p['digital']==1,2,2,'Selector con precio de cada una y pregunta propia'),
('Pierde el botón de compra al bajar',lambda p:m(p),3,2,'Barra fija con formato, precio y botón'),
('Los campos de té podrían parecer propios',lambda p:p['conoce']==3,2,2,'Nota «Imagen de ambientación» en galería, ficha y portada'),
('Quiere saber de dónde es el té',lambda p:p['conoce']==3,3,0,'Falta la documentación de origen'),
('Quiere ver el tarro o la bolsa de su formato',lambda p:p['seg']=='regalo' or p['conoce']<3 and not p['prisa'],3,0,'Solo hay foto real del tarro de 30 g'),
('Busca opiniones de otros clientes',lambda p:p['conoce']==1,2,0,'No hay ventas todavía; no se inventan'),
('Llega dispuesto a pagar y no puede',lambda p:p['prisa'],3,0,'Tienda sin activar a propósito'),
('Portada más larga con el bloque nuevo',lambda p:m(p) and p['prisa'],1,0,'Aceptado: tres piezas y botón directo a la ficha'),
]
def run(P,prob,out):
    rows=[];c=collections.Counter();d=collections.Counter()
    for i,p in enumerate(P,1):
        hit=[k for k,x in enumerate(prob) if x[1](p)]; real=[k for k in hit if prob[k][3]!=2]
        for k in hit:
            c[k]+=1
            if not x_ok(prob[k]): d[k]+=1
        hit.sort(key=lambda k:-prob[k][2])
        rest=[k for k in hit if not x_ok(prob[k])]
        rows.append({'perfil':f'S{i:03d}','grupo':p['seg'],'edad':p['edad'],'móvil':'sí' if m(p) else 'no','experiencia digital (1-3)':p['digital'],'problemas antes':len(real),'problemas después':len(rest),'principal antes':next((prob[k][0] for k in hit if k in real),''),'principal después':prob[rest[0]][0] if rest else ''})
    with open(out+'.csv','w',newline='',encoding='utf-8-sig') as f:
        w=csv.DictWriter(f,rows[0]);w.writeheader();w.writerows(rows)
    t=sorted(range(len(prob)),key=lambda k:-c[k]*prob[k][2])
    res=dict(aviso='Simulación interna con perfiles inventados. No son opiniones ni datos de clientes.',perfiles=len(P),media_problemas_antes=round(sum(r['problemas antes'] for r in rows)/len(P),1),media_problemas_despues=round(sum(r['problemas después'] for r in rows)/len(P),1),problemas=[dict(problema=prob[k][0],afecta=c[k],gravedad=prob[k][2],estado={1:'corregido',2:'previsto y comprobado',0:'pendiente'}[prob[k][3]],comprobacion=prob[k][4]) for k in t])
    json.dump(res,open(out+'.json','w'),ensure_ascii=False,indent=1); print(len(P),res['media_problemas_antes'],res['media_problemas_despues']); [print(x['afecta'],x['gravedad'],x['estado'],x['problema']) for x in res['problemas']]
x_ok=lambda x:x[3]
run(A,PA,'/mnt/project-files/kohi-cuenta/150-perfiles-simulados'); run(B,PB,'/mnt/project-files/kohi-fichas/100-perfiles-simulados')
