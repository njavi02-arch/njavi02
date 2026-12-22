"""Matriz de productos y variantes a partir de p.json y de los datos de la tienda de prueba."""
import json,re
from openpyxl import Workbook
from openpyxl.styles import Font,PatternFill,Alignment
from openpyxl.utils import get_column_letter
P=json.load(open('p.json'))
s=open('/home/user/t36/snippets/kohi-prueba-datos.liquid').read();D=json.loads(s[s.index('\n')+1:])
V={v['id']:(x,v) for x in D for v in x['v']}
NUEVO={59647817646463:32.9,59647992627583:49.9,59700421919103:79.9}
E={'prueba':'Se puede probar en la cesta de prueba','proximo':'Próximo lanzamiento','profesional':'Solo profesionales, precio a consultar','estudio':'Bloqueado: bolsa original en estudio','falta':'Pack pendiente de utensilios'}
W={'prueba':'Activar en Shopify, stock y etiquetado','proximo':'Validar lanzamiento','profesional':'Tarifa y canal profesional','estudio':'Decidir si se vende la bolsa original','falta':'Utensilios sin dar de alta'}
wb=Workbook()
def hoja(ws,cab,filas,an):
    ws.append(cab)
    for f in filas:ws.append(f)
    for c in ws[1]:c.font=Font(bold=True,color='FFFFFF');c.fill=PatternFill('solid',fgColor='203D30');c.alignment=Alignment(wrap_text=True,vertical='center')
    for i,a in enumerate(an,1):ws.column_dimensions[get_column_letter(i)].width=a
    for r in ws.iter_rows(min_row=2):
        for c in r:c.alignment=Alignment(wrap_text=True,vertical='top')
    ws.freeze_panes='C2';ws.auto_filter.ref=ws.dimensions
f1=[];f2=[];falta=[]
for p in P:
    vs=p['variants']['nodes'];x=None;n=0
    for v in vs:
        i=int(v['id'].split('/')[-1]);
        if i not in V:falta.append((p['title'],v['title']));continue
        x,d=V[i];ok='c' in d;n+=ok;sho=NUEVO.get(i,float(v['price']))
        prof=x['s']=='profesional';con='Consultar' in v['title']
        if ok:assert abs(d['c']/100-sho)<.001,(p['title'],v['title'],d,sho)
        f2.append([p['title'],d['t'],v['sku'] or 'Sin SKU',d['c']/100 if ok else None,sho,'Precio neto profesional, no se muestra' if prof else 'A consultar: el importe de Shopify es provisional' if con else 'Con IVA','Borrador',v['inventoryQuantity'],'Sí' if ok else 'No',E[x['s']] if ok or not con else 'A consultar',i])
    img=len([m for m in p['media']['nodes'] if m.get('image')])
    f1.append([p['title'],p['productType'],p['handle'],', '.join(x['f']),len(vs),n,img,sum(1 for v in vs if v['sku']),'Borrador',E[x['s']],W[x['s']],', '.join(c.get('title',c.get('handle')) for c in p['collections']['nodes']) or 'Ninguna','#/p/'+x['h']])
ws=wb.active;ws.title='Productos'
hoja(ws,['Producto','Tipo','Identificador','Vista en el catálogo','Variantes','Variantes que se pueden probar','Fotos','Variantes con SKU','Estado en Shopify','Estado en la tienda de prueba','Qué falta para vender','Colecciones','Ruta en la prueba'],f1,[44,18,36,20,10,14,8,12,12,30,32,40,38])
hoja(wb.create_sheet('Variantes'),['Producto','Formato','SKU','Precio en la prueba (€)','Precio en Shopify (€)','Nota del precio','Estado','Stock en Shopify','Se puede probar','Estado en la prueba','ID de variante'],f2,[44,18,24,14,14,34,12,12,12,34,20])
for r in wb['Variantes'].iter_rows(min_row=2,min_col=4,max_col=5):
    for c in r:c.number_format='0.00'
for r in wb['Variantes'].iter_rows(min_row=2,min_col=11,max_col=11):
    for c in r:c.number_format='0'
hoja(wb.create_sheet('Packs'),['Pack','Contenido','Precio de prueba (€)','Estado','Nota'],[[x['n'],', '.join(next(y['n'] for y in D if y['h']==h)+' 30 g' for h in x.get('pack',[])) or 'Sin componentes reales todavía',x['v'][0]['c']/100 if x['v'] else None,E[x['s']],'No existe como producto en Shopify'] for x in D if x['h'].startswith('pack-')],[28,60,14,34,36])
wb.save('/mnt/project-files/kohi-v43/kohi-catalogo-variantes.xlsx')
print(len(f1),len(f2),'probables',sum(f[8]=='Sí' for f in f2),'sin sku',sum(f[2]=='Sin SKU' for f in f2),'faltan',falta,'sin foto',[f[0] for f in f1 if not f[6]],'sin colección',sum(f[11]=='Ninguna' for f in f1))
