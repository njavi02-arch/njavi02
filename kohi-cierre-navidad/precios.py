"""Escenarios de precio de 1 kg y 500 g. Costes HIPOTETICOS salvo el matcha (2.008,60 EUR / 50 kg)."""
import csv,sys
KG,MERMA,ENV,CAJA,FIJO,PCT=40.172,1.02,1.50,1.00,.30,.016
def tr(g): return 5.50 if g<1000 else 6.30+max(0,g/1000-1)*.8
def m(pvp,g,uds,iva,neto=False,porte=None):
    porte=(0 if pvp>=55 else 6.99) if porte is None else porte
    cobro=(pvp+porte)*(1+iva if neto else 1); ing=cobro/(1+iva)
    c=g/1000*KG*MERMA+ENV*uds+CAJA+tr(g)+cobro*PCT+FIJO
    return round(ing-c,2),round((ing-c)/ing*100,1)
C=[('1 kg hoy 79,90',79.90,1000,1),('1 kg 119,90',119.90,1000,1),('1 kg 119,90 con 20 % = 95,92',95.92,1000,1),('1 kg 119,90 con 15 % = 101,92',101.92,1000,1),
('2 x 500 g hoy = 99,80',99.80,1000,2),('2 x 500 g hoy con 20 % = 79,84',79.84,1000,2),('4 x 250 g con 20 % = 105,28',105.28,1000,4),
('500 g hoy 49,90',49.90,500,1),('500 g hoy con 20 % = 39,92',39.92,500,1),('500 g a 64,90',64.90,500,1),('500 g a 64,90 con 20 % = 51,92',51.92,500,1),('2 x 500 g a 64,90 con 20 % = 103,84',103.84,1000,2),
('3x2 de 30 g',29.80,90,3),('3x2 de 100 g',39.80,300,3),('3x2 de 250 g',65.80,750,3),('3x2 de 500 g',99.80,1500,3),
('Suscripción 30 g a 9',9.0,30,1),('30 g a 12',12.0,30,1),('30 g a 12 con 20 % = 9,60',9.60,30,1),('30 g a 14,90 con 20 % = 11,92',11.92,30,1),('100 g con 20 % = 15,92',15.92,100,1),('250 g con 20 % = 26,32',26.32,250,1)]
R=[]
for n,p,g,u in C:
    a,b=m(p,g,u,.10),m(p,g,u,.21); R.append([n,p,round(p/1.10/g*1000,2),round(p/1.21/g*1000,2),a[0],a[1],b[0],b[1]])
for kg in (1,4,5,10,20):
    for q in (79.90,75.90,71.90,67.90):
        a=m(q*kg,kg*1000,kg,.10,True,0); b=m(q*kg,kg*1000,kg,.21,True,0); R.append([f'Profesional {kg} kg a {q} + IVA, portes incluidos',q*kg,q,q,a[0],a[1],b[0],b[1]])
w=csv.writer(open(sys.argv[1],'w',newline='',encoding='utf-8-sig'),delimiter=';'); w.writerow('caso;precio;neto_por_kg_iva10;neto_por_kg_iva21;contribucion_iva10;margen_iva10_%;contribucion_iva21;margen_iva21_%'.split(';')); w.writerows(R)
for r in R: print(*r,sep=' | ')
