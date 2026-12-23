"""Margen por combinacion de formato, descuento y envio. Costes HIPOTETICOS salvo el matcha (2.008,60 EUR / 50 kg)."""
import csv, itertools, sys
P={30:14.90,100:19.90,250:32.90,500:49.90,1000:79.90}
KG=40.172; MERMA=1.02; ENV=1.50; CAJA=1.00; FIJO=.30; PCT=.016; GRATIS=55; PORTE=6.99
def carrier(g,z): return 17.00 if z=='Canarias' else (5.50 if g<1000 else 6.30)
def m(items,desc,iva,zona='Península',portes=None,neto=False):
    g=sum(items); bruto=sum(P[i]*(1-(desc if i<1000 else 0)) for i in items) if not isinstance(desc,tuple) else desc[1]
    porte=portes if portes is not None else (0 if bruto>=GRATIS else PORTE)
    cobro=bruto+porte; ing=cobro if neto else cobro/(1+iva)
    c=g/1000*KG*MERMA+ENV*len(items)+CAJA+carrier(g,zona)+(cobro*(1+iva) if neto else cobro)*PCT+FIJO
    return round(cobro,2),round(ing-c,2),round((ing-c)/ing*100,1)
rows=[]
def add(n,estado,*a,**k):
    r10=m(*a[:2],.10,**k); r21=m(*a[:2],.21,**k); rows.append([n,estado,r10[0],r10[1],r10[2],r21[1],r21[2]])
for i in P: add(f'{i} g sin código','activo',[i],0)
for i in (30,100,250,500): add(f'{i} g con NAVIDAD20','activo',[i],.2)
for n in (1,2,3):
    pass
combos=[c for n in (2,3) for c in itertools.combinations_with_replacement(P,n) if sum(c)<=5000]
peor=[]
for c in combos:
    r=m(list(c),.2,.21); r2=m(list(c),.2,.10); peor.append((r[2],r[1],r2[2],r[0],c))
peor.sort()
add('500 g + 100 g con NAVIDAD20 (55,84 €, envío gratis)','activo',[500,100],.2)
add('5 x 1 kg (máximo por cesta)','activo',[1000]*5,0)
add('1 kg a Canarias, envío gratis','posible hoy',[1000],0,zona='Canarias')
add('100 g con NAVIDAD20 a Canarias','posible hoy',[100],.2,zona='Canarias')
add('30 g con NAVIDAD20 a Canarias','posible hoy',[30],.2,zona='Canarias')
add('Suscripción 30 g a 9 € + 6,99','creada, oculta',[30],('p',9.0))
add('Suscripción 100 g a 17,90 + 6,99','creada, oculta',[100],('p',17.90))
add('Suscripción 250 g a 29,90 + 6,99','creada, oculta',[250],('p',29.90))
add('Suscripción Trío a 49,90 + 6,99','creada, oculta',[100]*3,('p',49.90))
add('Hipótesis: 500 g con 20 % + 10 %','no permitido',[500],('p',49.90*.8*.9))
add('Hipótesis: 500 g + 100 g con 20 % + 10 %','no permitido',[500,100],('p',(69.8)*.8*.9))
add('Profesional 1 kg a 79,90 + IVA, portes aparte','propuesta',[1000],('p',79.90),portes=6.99,neto=True)
add('Profesional 1 kg a 79,90 + IVA, portes incluidos','propuesta',[1000],('p',79.90),portes=0,neto=True)
add('Profesional 30 g a 9 € + IVA, portes aparte','propuesta',[30],('p',9.0),portes=6.99,neto=True)
add('Profesional 30 g a 9 € + IVA, portes incluidos','propuesta',[30],('p',9.0),portes=0,neto=True)
w=csv.writer(open(sys.argv[1],'w',newline='',encoding='utf-8-sig'),delimiter=';')
w.writerow('caso;estado;cobrado;contribucion_iva10;margen_iva10_%;contribucion_iva21;margen_iva21_%'.split(';')); w.writerows(rows)
for r in rows: print(*r,sep=' | ')
print(len(combos),'cestas; pérdidas:',sum(p[1]<0 for p in peor),'; <30% IVA21:',sum(p[0]<30 for p in peor),'; <30% IVA10:',sum(p[2]<30 for p in peor)); print(*peor[:5],sep='\n')
