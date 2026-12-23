import json,re,csv
O=[('CER-ECO-TOP','Matcha Ceremonial Ecológico Top Grade','C','P'),('CER-JP-ECO','Matcha Ceremonial Japonés Ecológico','C','P'),('MAT-JP-ECO','Matcha Japonés Ecológico','C','P'),('CER-ECO','Matcha Ceremonial Ecológico','C','P'),('PRE-ECO','Matcha Premium Ecológico','C','P'),('CER','Matcha Ceremonial','C','P'),('CUL','Matcha Culinario','C','P'),
('COL','Matcha Collagen','F','P'),('PROT-KIWI','Matcha Protein Kiwi','F','P'),('PROT-NAR','Matcha Protein Naranja','F','P'),('PROT-MEL','Matcha Protein Melocotón','F','P'),('PROT-MAR','Matcha Protein Maracuyá','F','P'),('PROT-VAIN-FRESA','Matcha Protein Vainilla y Fresa','F','P'),
('LAT-MIX-ECO','Matcha Latte Mix Ecológico','L','P'),('LAT-MIX','Matcha Latte Mix','L','P'),('LAT-COCO','Matcha Latte Coco','L','P'),('LAT-MANGO','Matcha Latte Mango','L','P'),('LAT-FRESA','Matcha Latte Fresa','L','P'),('LAT-VAIN','Matcha Latte Vainilla','L','P'),
('VEND-MAT-RED','Vending Matcha Reducido en Azúcar','B','B'),('VEND-MAT-VAIN','Vending Matcha Vainilla','B','B'),('VEND-MAT-FRESA','Vending Matcha Fresa','B','B'),('VEND-MAT','Vending Matcha','B','B'),('VEND-LAT-VAIN','Vending Matcha Latte Vainilla','B','B'),('VEND-LAT-FRESA','Vending Matcha Latte Fresa','B','B'),('VEND-LAT','Vending Matcha Latte','B','B'),
('RED-SMILE','RED SMILE · Matcha Premium 1 kg','B','B'),('MAT-1000-PRO','Matcha Premium · 1 kg Profesional','B','B'),('GRANEL','Reserva Matcha Premium','I','N'),('MYST','Mystery Matcha','E','P'),('ACC-TW','ThermoWave','E','P'),
('DIG-RITUAL','The 28 Day Ritual','E','D'),('DIG-RECIPE','The Matcha Recipe Book','E','D'),('DIG-ART','The Art of Matcha','E','D'),('DIG-COLLECTION','The Complete Ritual Collection','E','D'),('DIG-MASTERCLASS','The Matcha Masterclass','E','D'),
('PREM-3X100','Matcha Premium · Trío 3 × 100 g','A','S'),('PREM-1000','Matcha Premium · 1 kg','A','S'),('PREM-500','Matcha Premium · 500 g','A','S'),('PREM-250','Matcha Premium · 250 g','A','S'),('PREM-100','Matcha Premium · 100 g','A','S'),('PREM-30','Matcha Premium · 30 g','A','S')]
FAM=dict(A='Matcha Premium',C='The Matcha Collection',L='Matcha Flavours',F='Matcha Performance',B='Professional',E='Ritual Essentials',I='Uso interno')
EST=dict(P='Próximo lanzamiento',B='Consulta profesional',N='No mostrar',D='Exclusivo digital',S='Disponible')
CAP={'PREM-30-RC':1666,'PREM-100-RC':500,'PREM-250-RC':200,'PREM-500-RC':100,'PREM-1000-RC':50,'PREM-3X100-RC':166,'GRANEL-1G':50000}
COLR=dict(NEG='Negro',AZM='Azul marino',VER='Verde militar',ROS='Rosa',BLA='Blanco')
G=dict([('30','30 g'),('50','50 g'),('100','100 g'),('250','250 g'),('500','500 g'),('1000','1 kg'),('5000','5 kg'),('15000','15 kg')])
R=[]
for l in open('/tmp/v15/d/rows.txt'):
    i,s,p=l.split();i=('59' if i[0]=='7' else '596')+i
    if s=='MAT-30':n,f,e='Matcha Premium · 30 g (antiguo)','A','N'
    elif re.fullmatch(r'MAT-\d+',s):n,f,e='Matcha Premium · 100, 250 y 500 g (antiguo)','A','N'
    else:n,f,e=next((o[1:] for o in O if s.startswith(o[0])))
    t=s.replace('-RC','').replace('-PRO','').split('-')[-1]
    fm='3 × 100 g' if '3X100' in s else '1 g' if 'GRANEL' in s else 'Digital' if 'DIG' in s else COLR.get(t) or G[t]
    R.append(dict(producto=n,familia=FAM[f],estado=EST[e],formato=fm,sku='KCH-'+s,precio=p.replace('.',','),stock='sin control' if 'DIG' in s else CAP.get(s,0),procede='Reserva compartida' if s in CAP else 'Digital' if 'DIG' in s else 'Sin existencias',id=i))
if __name__=='__main__':
    print(len(R),len({r['sku'] for r in R}),len({r['producto'] for r in R}),{len(r['id']) for r in R})
    from collections import Counter
    print(Counter(r['estado'] for r in R)); print(Counter(k[1] for k in {(r['producto'],r['familia']) for r in R}))
    ids=set(re.findall(r'\b59\d{12}\b',open('/home/user/njavi02/kohi-v46/tema/snippets/kohi-prueba-datos.liquid').read()));m={r['id'] for r in R};print('not in old list',m-ids,'missing',ids-m)
    json.dump([r['id'] for r in R],open('/tmp/v15/d/ids.json','w'))
    with open('/mnt/project-files/kohi-v15/44-productos-130-variantes.csv','w',newline='',encoding='utf-8-sig') as h:
        w=csv.DictWriter(h,['producto','familia','estado','formato','sku','precio','stock','procede'],extrasaction='ignore',delimiter=';');w.writeheader();w.writerows(sorted(R,key=lambda r:(list(FAM.values()).index(r['familia']),r['producto'])))
