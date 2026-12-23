"""SIMULACION. 100 perfiles sinteticos (lanzamiento V1.0). Reglas escritas a mano, sin personas reales. Semilla fija.
Un perfil puede tener varias dificultades. Los porcentajes describen estas reglas, no ventas ni conversion."""
import random, csv, collections
random.seed(20261224)
SEG=[("Habitual del matcha",15),("Nunca ha probado matcha",20),("Regalo de Navidad",15),("Sensible al precio",15),("Cliente premium",10),("Compra con el móvil",10),("Bienestar",8),("Recurrente",7)]
#          movil sin_batidor quiere_aprender lee_origen pide_opiniones llega_por_correo mira_envio islas
P={"Nunca ha probado matcha":(.75,.75,.8,.2,.6,.4,.6,.05),"Habitual del matcha":(.6,.05,.1,.5,.4,.5,.5,.05),
"Sensible al precio":(.8,.4,.3,.1,.5,.5,.95,.05),"Cliente premium":(.55,.2,.3,.7,.5,.4,.3,.05),
"Regalo de Navidad":(.7,.5,.4,.3,.4,.6,.7,.05),"Bienestar":(.7,.4,.4,.3,.4,.3,.5,.05),
"Compra con el móvil":(1,.4,.4,.2,.4,.5,.6,.05),"_":(.45,.05,.05,.5,.3,.4,.6,.05),"Recurrente":(.7,.2,.2,.3,.4,.4,.6,.05)}
T=["movil","sin_batidor","quiere_aprender","lee_origen","pide_opiniones","llega_por_correo","mira_envio","canarias_ceuta_melilla"]
F={"Nunca ha probado matcha":[30,30,30,100],"Habitual del matcha":[100,100,250,500],"Sensible al precio":[30,100,250,250],"Cliente premium":[30,100],"Regalo de Navidad":[30,30,100],"Bienestar":[100,250],"Compra con el móvil":[30,100,100,250],"_":[500,1000,1000],"Recurrente":[30,100]}
PR={30:14.90,100:19.90,250:32.90,500:49.90,1000:79.90}
people=[];n=0
for s,q in SEG:
    for _ in range(q):
        n+=1;d={t:random.random()<p for t,p in zip(T,P[s])};f=random.choice(F[s])
        d.update(id=f"SIM-{n:03d}",segmento=s,formato=f,con_codigo=round(PR[f]*(.8 if f<1000 else 1)+1e-9,2));d["envio"]=0 if d["con_codigo"]>=55 else 6.99
        d["total"]=round(d["con_codigo"]+d["envio"],2);people.append(d)
S=lambda *x:lambda p:p["segmento"] in x
R,A,X="Resuelta","Atenuada","Pendiente"
B=[ # codigo, dificultad, a quien afecta, gravedad (3 impide comprar), estado, prueba o motivo
("C1","El botón no añade el matcha a la cesta",lambda p:1,3,R,"Los cinco formatos añadidos en móvil y ordenador"),
("C2","Añade y no ve que haya pasado nada: la cesta no se abría",lambda p:1,2,R,"auto_open_cart_drawer encendido; cesta abierta en unos 2 s"),
("C3","El 20 % se anuncia pero hay que escribirlo a mano",lambda p:p["llega_por_correo"] or p["movil"],2,R,"El código entra con el producto; comprobado en el pago"),
("C4","Ve el precio sin descuento y no sabe cuánto pagará",lambda p:p["segmento"] in("Sensible al precio","Regalo de Navidad","Nunca ha probado matcha"),2,R,"Precio anterior y final en portada, formatos y ficha"),
("C5","Descubre el envío de 6,99 € al final",lambda p:p["mira_envio"] and p["envio"]>0,2,R,"Tarifa junto a los formatos y en la cesta"),
("C6","El enlace del correo cae en la portada y tiene que buscar el formato",lambda p:p["llega_por_correo"],2,R,"Cada formato tiene su enlace; el botón de la portada baja a los formatos"),
("C7","La ventana de promoción y la de cookies le tapan la compra",lambda p:p["movil"],2,R,"La promoción espera a la respuesta de cookies y no salta en las páginas de compra"),
("C8","No sabe qué tamaño elegir",S("Nunca ha probado matcha","Sensible al precio","Bienestar"),2,R,"Tazas, días y precio por taza en cada formato"),
("C9","Elige suscripción y no puede contratarla",S("Recurrente"),3,A,"Opción retirada de la ficha hasta que funcione; queda el aviso de apertura"),
("P1","El envío pesa mucho en un pedido pequeño",lambda p:p["envio"]>0 and p["con_codigo"]<20,3,X,"Javi mantiene 6,99 €; la cesta sugiere un formato para llegar a 55 €"),
("P2","El regalo no llega antes de Reyes o no sabe la fecha",S("Regalo de Navidad"),3,X,"El pago estimaba del 30 de diciembre al 4 de enero el 23-12; no se promete en la web"),
("P3","No ve el envase real del formato",lambda p:p["formato"]!=30,2,X,"Faltan fotos de 100 g, 250 g, 500 g y 1 kg"),
("P4","No hay opiniones de compradores",lambda p:p["pide_opiniones"],2,X,"No se inventan; llegarán con ventas reales"),
("P5","No tiene batidor y la tienda no vende ninguno",lambda p:p["sin_batidor"],1,X,"La guía explica cómo hacerlo sin batidor; falta un kit"),
("P6","Busca el origen y no hay documento",lambda p:p["lee_origen"],2,X,"Falta el documento del proveedor"),
("P7","En el pago pone «Mi tienda»",lambda p:1,1,R,"Cambiado hoy a KOHI & CHA; comprobado en Shopify"),
("P8","Vive en Canarias, Ceuta o Melilla y puede tener impuestos",lambda p:p["canarias_ceuta_melilla"],2,A,"Explicado en Envíos; Shopify cobra la misma tarifa, falta confirmarla con el transportista"),
("P9","Quiere pagar con PayPal o Bizum y no están",lambda p:p["movil"] and int(p["id"][4:])%4==0,1,X,"Tarjeta, Apple Pay, Google Pay, Shop Pay y Klarna sí; PayPal y Bizum dependen de Javi"),
("P10","Busca quién vende y lee «razón social pendiente»",S("Cliente premium","Nunca ha probado matcha"),3,X,"Falta la razón social")]
W={"antes":{R:1,A:1,X:1},"despues":{R:0,A:.5,X:1}}
def st(p,w):
    v=[b[3]*W[w][b[4]] for b in B if b[2](p)]
    return ("No puede o no quiere comprar" if any(x>=3 for x in v) else "Compra con dudas" if sum(v)>=4 else "Llega sin tropiezos"),sum(v)
o="/mnt/project-files/kohi-lanzamiento-v1/";rows=[]
for p in people:
    a,x=st(p,"antes");b,y=st(p,"despues")
    rows.append({"tipo_de_dato":"SIMULACIÓN","id":p["id"],"segmento":p["segmento"],"formato_g":p["formato"],"precio_con_codigo":p["con_codigo"],"envio":p["envio"],"total":p["total"],**{t:"sí" if p[t] else "no" for t in T},"dificultades":" ".join(q[0] for q in B if q[2](p)),"resultado_antes":a,"resultado_despues":b,"friccion_antes":x,"friccion_despues":y})
with open(o+"SIMULACION-100-perfiles.csv","w",newline="",encoding="utf-8-sig") as f:
    w=csv.DictWriter(f,rows[0].keys(),delimiter=";");w.writeheader();w.writerows(rows)
imp=sorted(((sum(bool(q[2](p)) for p in people)*q[3],q) for q in B),key=lambda z:-z[0])
with open(o+"SIMULACION-dificultades.csv","w",newline="",encoding="utf-8-sig") as f:
    w=csv.writer(f,delimiter=";");w.writerow(["tipo_de_dato","codigo","dificultad","perfiles_de_100","gravedad_1_a_3","estado","prueba_o_motivo"])
    for i,q in imp:w.writerow(["SIMULACIÓN",q[0],q[1],i//q[3],q[3],q[4],q[5]])
for i,q in imp:print(q[0],i//q[3],q[3],q[4],q[1])
for k in("antes","despues"):print(k,collections.Counter(r["resultado_"+k] for r in rows))
for s,_ in SEG:print(s,dict(collections.Counter(r["resultado_despues"] for r in rows if r["segmento"]==s)))
