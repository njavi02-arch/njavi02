"""Margen por pedido. Conocido: matcha 40,17 EUR/kg y precios. Hipotesis: envase 1,50, caja 1,00, transporte 5,50 (6,30 en 1 kg), merma 2 %, comision 1,6 % + 0,30."""
import csv
P={30:14.9,100:19.9,250:32.9,500:49.9,1000:79.9};R=[]
for iva in(.10,.21):
  for g,p in P.items():
    for cod in(0,1):
      if cod and g==1000:continue
      v=round(p*(.8 if cod else 1),2);e=0 if v>=55 else 6.99;net=(v+e)/(1+iva)
      c=g*.04017*1.02+2.5+(6.3 if g==1000 else 5.5)+(v+e)*.016+.3
      R.append([f"{iva:.0%}",g,"NAVIDAD20" if cod else "sin código",v,e,round(net,2),round(c,2),round(net-c,2),round((net-c)/net*100,1)])
H=["IVA","formato_g","código","producto","envío cobrado","ingreso sin IVA","costes","queda","% sobre ingreso"]
csv.writer(open("/mnt/project-files/kohi-lanzamiento-v1/margenes-hipotesis.csv","w",encoding="utf-8-sig",newline=""),delimiter=";").writerows([H]+R)
for r in R:print(*r)
