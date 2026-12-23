"""SIMULACION. 200 perfiles sinteticos. Reglas escritas a mano, sin personas reales. Semilla fija."""
import random, csv, collections, json
random.seed(2026)
SEG=[("Consumidor nuevo",40),("Consumidor habitual",40),("Interesado en bienestar",30),("Cliente de marcas premium",30),("Sensible al precio",20),("Posible suscriptor",20),("Comprador profesional",20)]
P={ # probability that a profile of the segment has the trait
#            movil regalo sin_utensilio lee_origen lee_eco pide_opiniones ritual receta cuenta islas
"Consumidor nuevo":(.75,.15,.7,.25,.2,.6,.7,.4,.1,.05),
"Consumidor habitual":(.65,.05,.05,.5,.25,.4,.1,.4,.5,.05),
"Interesado en bienestar":(.7,.05,.5,.6,.6,.5,.5,.5,.2,.05),
"Cliente de marcas premium":(.6,.4,.3,.6,.3,.45,.3,.2,.3,.05),
"Sensible al precio":(.8,.05,.4,.1,.1,.6,.3,.3,.1,.05),
"Posible suscriptor":(.7,0,.2,.3,.2,.4,.2,.3,.8,.05),
"Comprador profesional":(.35,0,0,.8,.4,.3,.1,.2,.3,.05)}
T=["movil","regalo","sin_utensilio","lee_origen","lee_eco","pide_opiniones","quiere_aprender","busca_recetas","usa_cuenta","canarias_ceuta_melilla"]
FMT={"Consumidor nuevo":[30,30,30,100],"Consumidor habitual":[100,100,250,500],"Interesado en bienestar":[30,100,100],"Cliente de marcas premium":[30,30,100],"Sensible al precio":[30,100,250,250],"Posible suscriptor":[30,100,250],"Comprador profesional":[500,1000,1000]}
PR={30:12.0,100:19.9,250:32.9,500:49.9,1000:79.9}
people=[];n=0
for s,q in SEG:
    for _ in range(q):
        n+=1; d={t:random.random()<p for t,p in zip(T,P[s])}
        f=random.choice(FMT[s]); u=1
        if s=="Sensible al precio" and random.random()<.2:u=2
        d.update(id=f"SIM-{n:03d}",segmento=s,formato=f,unidades=u,precio=round(PR[f]*u,2),dispositivo="móvil" if d["movil"] else "ordenador")
        people.append(d)
pro=lambda p:p["segmento"]=="Comprador profesional"
sub=lambda p:p["segmento"]=="Posible suscriptor"
# code, text, who, severity (1 molesta, 2 hace dudar, 3 impide lo que venia a hacer), state after tonight, evidence
B=[
("A1","No encuentra las recetas ni la historia de la marca en el menú",lambda p:p["busca_recetas"] or p["quiere_aprender"],2,"Resuelta","Menú con «Recetas» y «Nuestro universo»"),
("A2","Tarjetas de producto de la portada que no llevaban a ninguna página",lambda p:p["segmento"]in("Consumidor nuevo","Cliente de marcas premium","Interesado en bienestar"),3,"Resuelta","sections/kohi-find-ritual.liquid"),
("A3","No sabe cuánto paga en total hasta el final (envío)",lambda p:not pro(p) and p["precio"]<55,2,"Resuelta","«En tu casa» en la ficha y en cada plan"),
("A4","No ve cómo devolver junto al botón de compra",lambda p:p["segmento"]in("Consumidor nuevo","Cliente de marcas premium","Sensible al precio"),2,"Resuelta","«Devoluciones» en la ficha"),
("A5","La guía no explica cantidades ni qué hacer si sale mal",lambda p:p["quiere_aprender"],2,"Resuelta","Cómo preparar matcha: 5 bebidas y 7 dudas"),
("A6","No puede comparar formatos por taza",lambda p:p["segmento"]in("Consumidor nuevo","Sensible al precio","Consumidor habitual"),2,"Resuelta","Precio por taza en cada formato"),
("A7","El plan que le interesa no se puede contratar y nadie le avisa",sub,3,"Atenuada","Aviso de apertura en Suscripciones; contratar sigue pendiente"),
("A8","Su cuenta está vacía y no le propone nada",lambda p:p["usa_cuenta"],1,"Resuelta","Lanzamientos en la entrada de la cuenta"),
("A9","Lee un origen que después no se puede demostrar",lambda p:p["lee_origen"],2,"Atenuada","Texto retirado de la web; falta el documento del proveedor"),
("B1","El envío de 6,99 € pesa demasiado en un pedido pequeño",lambda p:not pro(p) and p["precio"]<=33,3,"Pendiente","Decisión de Javi: umbral o tarifa"),
("B2","No hay opiniones de compradores",lambda p:p["pide_opiniones"],2,"Pendiente","No se pueden inventar; llegarán con las primeras ventas"),
("B3","No tiene batidor y la tienda no lo vende",lambda p:p["sin_utensilio"],2,"Pendiente","Falta un kit de inicio en el catálogo"),
("B4","No puede añadir mensaje ni envoltorio de regalo",lambda p:p["regalo"],2,"Pendiente","Servicio sin aprobar"),
("B5","No ve el envase real del formato que compra",lambda p:p["formato"]!=30,2,"Pendiente","Solo hay foto del tarro de 30 g"),
("B6","Tiene que pedir la tarifa profesional",pro,2,"Pendiente","Tarifa sin aprobar"),
("B7","Busca un certificado ecológico y no está",lambda p:p["lee_eco"],2,"Pendiente","Faltan certificados"),
("B8","Vive en Canarias, Ceuta o Melilla y puede tener impuestos al recibir",lambda p:p["canarias_ceuta_melilla"],2,"Atenuada","Explicado en Envíos; enlace nuevo en la ficha. Falta comprobar si 6,99 € cubre el transporte"),
("B9","No encuentra ayuda para empezar cuando su carrito está vacío",lambda p:p["segmento"]=="Consumidor nuevo",1,"Resuelta","Carrito vacío con guía de preparación"),
]
W={"antes":{"Resuelta":1,"Atenuada":1,"Pendiente":1},"despues":{"Resuelta":0,"Atenuada":.5,"Pendiente":1}}
def state(p,w):
    sev=[b[3]*W[w][b[4]] for b in B if b[2](p)]
    return ("Se queda sin lo que buscaba" if any(x>=3 for x in sev) else "Compra con dudas" if sum(sev)>=3 else "Llega sin tropiezos"),sum(sev)
rows=[]
for p in people:
    a,x=state(p,"antes");b,y=state(p,"despues")
    rows.append({"tipo_de_dato":"SIMULACIÓN","id":p["id"],"segmento":p["segmento"],"dispositivo":p["dispositivo"],"formato_g":p["formato"],"unidades":p["unidades"],"precio":p["precio"],**{t:"sí" if p[t] else "no" for t in T[1:]},"dificultades":" ".join(b_[0] for b_ in B if b_[2](p)),"friccion_antes":x,"friccion_despues":y,"resultado_antes":a,"resultado_despues":b})
o="/mnt/project-files/kohi-noche-v20/"
with open(o+"SIMULACION-200-perfiles.csv","w",newline="",encoding="utf-8-sig") as f:
    w=csv.DictWriter(f,rows[0].keys(),delimiter=";");w.writeheader();w.writerows(rows)
imp=[]
for c,t,who,s,st,ev in B:
    k=sum(who(p) for p in people);imp.append((k*s,c,t,k,s,st,ev))
imp.sort(reverse=True)
with open(o+"SIMULACION-dificultades.csv","w",newline="",encoding="utf-8-sig") as f:
    w=csv.writer(f,delimiter=";");w.writerow(["tipo_de_dato","codigo","dificultad","perfiles_afectados_de_200","gravedad_1_a_3","impacto","estado","prueba_o_motivo"])
    for i in imp:w.writerow(["SIMULACIÓN",i[1],i[2],i[3],i[4],i[0],i[5],i[6]])
for i in imp:print(i[0],i[1],i[3],i[4],i[5],i[2])
for k in("antes","despues"):print(k,collections.Counter(r["resultado_"+k] for r in rows),sum(r["friccion_"+k] for r in rows)/200)
for s,q in SEG:print(s,[collections.Counter(r["resultado_"+k] for r in rows if r["segmento"]==s) for k in("antes","despues")])
