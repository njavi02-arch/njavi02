"""300 perfiles SIMULADOS (100 perfiles base x 3 situaciones de visita).
Es una lista de comprobacion ponderada: ordena problemas, no mide a personas reales.
Uso: python3 panel300.py perfiles.txt salida_dir"""
import csv,json,sys,re,collections
K='edad presupuesto dispositivo experiencia_online conocimiento motivacion necesidad sensibilidad_precio expectativa_visual objecion preparacion intensidad tazas_semana'.split()
base=[];seg=None
for l in open(sys.argv[1]):
    l=l.strip()
    if not l: continue
    if l[0]=='#': a=l[1:].split('|');seg,ex=a[0],float(a[2]);continue
    base.append({**dict(zip(K,l.split('|'))),'segmento':seg,'exigencia':ex})
SIT=[('con prisa, móvil',{'movil':1.4,'compra':1.2}),('con calma, ordenador',{'foto':1.3,'tipografia':1.2}),('segunda visita',{'confianza':1.4,'premium':1.3})]
# hecho: (antes de V28, despues de V28, comprobacion)
H={
'personalidad':(.55,.8,'Titulares editoriales con cursiva auténtica en portada, Premium, Origen e Historia'),
'movimiento':(.3,.8,'Apariciones, parallax, barra continua con pausa; se apaga con movimiento reducido'),
'tipografia':(.6,.85,'Peso 500, 14 px como mínimo en 12 páginas y 7 anchos'),
'foto':(.6,.75,'Dos vídeos y tres fotos sin usar incorporados; galería del ritual'),
'envase':(.35,.4,'Fotos de bolsa para formatos que se venden en tarro; aviso visible en la ficha'),
'compra':(.7,.8,'Precio y foto cambian con el formato; carrito probado con ratón y teclado, en modo de prueba'),
'venta':(.0,.0,'Productos en borrador y sin existencias: no se puede comprar'),
'premium':(.65,.75,'Precio, frecuencia y ahorro a la vista; aún no se puede contratar'),
'movil':(.7,.9,'Sin desbordes de 320 a 1440 px; descripciones completas en tarjetas'),
'alergenos':(.4,.9,'La descripción de la tarjeta ya no corta «Contiene PESCADO» o «LECHE»'),
'confianza':(.5,.5,'Faltan datos legales, políticas definitivas y documentos de origen'),
'formatos':(.6,.9,'Los comparadores ya incluyen 500 g y 1 kg'),
}
C={'Primera impresión':['personalidad','movimiento','foto'],'Personalidad de la marca':['personalidad','tipografia'],'Percepción de calidad':['foto','envase','tipografia'],'Dinamismo':['movimiento'],'Sofisticación':['tipografia','movimiento','personalidad'],'Claridad tipográfica':['tipografia','movil'],'Coherencia fotográfica':['foto','envase'],'Facilidad de compra':['compra','formatos','venta'],'Comprensión de Premium':['premium'],'Confianza':['confianza','envase','alergenos'],'Experiencia móvil':['movil','compra'],'Intención de volver':['personalidad','premium','confianza','venta']}
PES={'premium':{'envase':1.5,'foto':1.3},'bienestar':{'alergenos':1.6,'confianza':1.4},'suscripcion':{'premium':1.6},'horeca':{'formatos':1.5,'confianza':1.3},'precio':{'formatos':1.3,'compra':1.3},'regalo':{'envase':1.4,'foto':1.2},'impulsivo':{'venta':1.5,'movil':1.3},'principiante':{'compra':1.3},'habitual':{'formatos':1.3},'cafe':{'foto':1.2}}
rows=[];obj=collections.Counter()
for i,(p,(s,m)) in enumerate(((p,s) for p in base for s in SIT),1):
    w={h:PES.get(p['segmento'],{}).get(h,1)*m.get(h,1) for h in H}
    pt={}
    for n in (0,1):
        for c,hs in C.items():
            v=100*sum(H[h][n]*w[h] for h in hs)/sum(w[h] for h in hs)+p['exigencia']
            pt[c,n]=max(0,min(100,round(v)))
    freno=max(H,key=lambda h:(1-H[h][1])*w[h]); obj[freno]+=1
    second=sorted(H,key=lambda h:-(1-H[h][1])*w[h])[1]
    rows.append({'perfil':f'S{i:03d}','segmento':p['segmento'],'edad':p['edad'],'situación':s,'busca':p['necesidad'],'duda previa':p['objecion'],'primer freno':freno,'segundo freno':second,**{f'{c} (antes)':pt[c,0] for c in C},**{f'{c} (después)':pt[c,1] for c in C}})
assert len(rows)==300
o=sys.argv[2]
with open(o+'/evaluacion_300_simulados.csv','w',newline='',encoding='utf-8-sig') as f:
    d=csv.DictWriter(f,rows[0].keys());d.writeheader();d.writerows(rows)
seg2=collections.Counter(r['segundo freno'] for r in rows)
res={c:(round(sum(r[f'{c} (antes)'] for r in rows)/300),round(sum(r[f'{c} (después)'] for r in rows)/300)) for c in C}
json.dump({'aviso':'Simulación interna, no opiniones de clientes','medias':res,'primer_freno':obj,'segundo_freno':seg2,'comprobaciones':{k:v[2] for k,v in H.items()}},open(o+'/evaluacion_300_resumen.json','w'),ensure_ascii=False,indent=1)
print(res,obj,seg2,sep='\n')
