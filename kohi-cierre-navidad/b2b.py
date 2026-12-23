"""B2B frente a particular con los precios originales. Costes HIPOTETICOS salvo el matcha."""
import csv,sys
sys.argv.append('/dev/null'); 
KG,MERMA,ENV,CAJA,FIJO,PCT=40.172,1.02,1.50,1.00,.30,.016
def tr(g): return 5.50 if g<1000 else 6.30+max(0,g/1000-1)*.8
def m(neto,g,uds,iva,porte):   # neto y porte sin IVA
    ing=neto+porte; c=g/1000*KG*MERMA+ENV*uds+CAJA+tr(g)+ing*(1+iva)*PCT+FIJO
    return (ing-c)/ing*100
def floor(g,uds,iva,porte):
    q=30.0
    while m(q*g/1000,g,uds,iva,porte)<30: q+=.05
    return q
if __name__=='__main__':
    R=[]
    for iva in (.10,.21):
        P={30:14.90,100:19.90,250:32.90,500:49.90,1000:79.90}
        for g,p in P.items():
            for d in (0,.2):
                if g==1000 and d: continue
                x=p*(1-d); po=0 if x>=55 else 6.99
                R.append([f'Particular {g} g'+(' con 20 %' if d else ''),iva,round(x/(1+iva)/g*1000,2),round(m(x/(1+iva),g,1,iva,po/(1+iva)),1)])
        for kg in (1,2,3,4,5,10,20):
            f0=floor(kg*1000,kg,iva,0); f1=floor(kg*1000,kg,iva,6.99+(kg-1)*.8)
            R.append([f'Suelo pro {kg} kg al 30 %: portes incluidos {f0:.2f} / portes aparte {f1:.2f}',iva,'particular paga neto '+str(round(79.90/(1+iva),2)),''])
            for q in (71.90,69.90,65.90,62.90): R.append([f'Pro {kg} kg a {q}: incluidos / aparte',iva,round(m(q*kg,kg*1000,kg,iva,0),1),round(m(q*kg,kg*1000,kg,iva,6.99+(kg-1)*.8),1)])
        for q in (9.0,): R.append([f'Pro 30 g a 9 + IVA aparte; particular con 20 % paga neto {11.92/(1+iva):.2f}',iva,round(m(9,30,1,iva,0),1),round(m(9,30,1,iva,6.99),1)])
    for r in R: print(*r,sep=' | ')
    csv.writer(open('/mnt/project-files/kohi-cierre-navidad/b2b-precios-originales.csv','w',newline='',encoding='utf-8-sig'),delimiter=';').writerows([['caso','iva','valor_1','valor_2']]+R)
