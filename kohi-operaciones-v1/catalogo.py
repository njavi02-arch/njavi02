"""Fuente unica del catalogo: lectura de Shopify del 23-12-2026."""
import csv,sys
V='https://kohiycha.com/products/'
R=[]
def a(t,h,precios,sku,papel,motivo,accion): R.append([t,h,precios,sku or 'sin SKU',papel,motivo,accion])
S='Falta abrir ventas: etiquetas NO_GO y REVISION_DOCUMENTAL'
for g,h,p,k in (('30 g','30-g','14,90','30'),('100 g','100-g','19,90','100'),('250 g','250-g','32,90','250'),('500 g','500-g','49,90','500'),('1 kg','1-kg','79,90','1000')):
    a(f'Matcha Premium · {g}',f'matcha-premium-{h}',p,f'KCH-PREM-{k}-RC','VENTA PARTICULAR',S,'Es la referencia buena. Se activa al abrir')
a('Matcha Premium · Trío 3 x 100 g','matcha-premium-trio-3-x-100-g','59,70','KCH-PREM-3X100-RC','SUSCRIPCIÓN','Solo sirve para el plan de 49,90 €','Mantener oculto hasta abrir suscripciones')
a('Matcha Premium, por gramos','kohi-cha-reserva-matcha-premium','0,40','KCH-GRANEL-1G','INVENTARIO INTERNO','Guarda los 50.000 g. No se vende','No activar, publicar ni borrar nunca')
D='Versión anterior sin existencias; no descuenta de los 50 kg'
a('KOHI & CHA Matcha Premium · 30 g','kohi-cha-matcha-premium-30g','12,00','KCH-MAT-30','DUPLICADO ANTIGUO',D,'Archivar cuando Javi lo apruebe')
a('KOHI & CHA Matcha Premium · 100, 250 y 500 g','kohi-cha-premium-tarros','15,90 / 19,90 / 32,90 / 49,90 / 79,90 / 499,50','KCH-MAT-500 (1 de 6)','DUPLICADO ANTIGUO',D,'Archivar cuando Javi lo apruebe')
a('KOHI & CHA Matcha Premium · 1 kg Profesional','kohi-cha-matcha-premium-1kg-profesional','89,90','KCH-MAT-1000-PRO','PROFESIONAL','Precio interno sin IVA; el último encargo dice 79,90 + IVA','Decidir tarifa; no enseñar en la web')
a('KOHI & CHA RED SMILE · Matcha Premium 1 kg','red-smile-matcha-premium-1kg','99,90','','MATERIA PRIMA','Bolsa original de los 50 kg; vendida aparte duplicaría existencias','Mantener oculto')
P='Sin existencias, sin SKU y sin documentos del proveedor'
def f(fam,l):
    for t,h,p in l: a('KOHI & CHA '+t,h,p,'','PRÓXIMAMENTE · '+fam,P,'Dejar en borrador con aviso de disponibilidad')
f('Matcha',[('Matcha Ceremonial','kohi-cha-matcha-ceremonial','17,90 a 679,50'),('Matcha Ceremonial Ecológico','kohi-cha-ceremonial-ecologico','19,90 a 974,50'),('Matcha Ceremonial Ecológico Top Grade','kohi-cha-ceremonial-ecologico-top-grade','24,90 a 1.594,50'),('Matcha Ceremonial Japonés Ecológico','kohi-cha-ceremonial-japones-ecologico','26,90 a 1.824,50'),('Matcha Collagen','kohi-cha-collagen','10,90 a 153,90'),('Matcha Culinario','kohi-cha-culinario','6,90 a 304,50'),('Matcha Japonés Ecológico','kohi-cha-japones-ecologico','22,90 a 1.174,50'),('Matcha Premium Ecológico','kohi-cha-premium-ecologico','16,90 a 704,50')])
f('Lattes',[('Matcha Latte Coco','kohi-cha-latte-coco','7,90 a 1.243,50'),('Matcha Latte Fresa','kohi-cha-latte-fresa','7,90 a 1.198,50'),('Matcha Latte Mango','kohi-cha-latte-mango','7,90 a 1.303,50'),('Matcha Latte Mix','kohi-cha-latte-mix','6,90 a 913,50'),('Matcha Latte Mix Ecológico','kohi-cha-latte-mix-ecologico','7,90 a 1.288,50'),('Matcha Latte Vainilla','kohi-cha-latte-vainilla','7,90 a 1.063,50')])
f('Protein',[('Matcha Protein Kiwi','kohi-cha-protein-kiwi','6,90 a 55,90'),('Matcha Protein Maracuyá','kohi-cha-protein-maracuya','6,90 a 54,90'),('Matcha Protein Melocotón','kohi-cha-protein-melocoton','6,90 a 50,90'),('Matcha Protein Naranja','kohi-cha-protein-naranja','6,90 a 50,90'),('Matcha Protein Vainilla y Fresa','kohi-cha-protein-vainilla-fresa','7,90 a 67,90')])
f('Vending',[('Vending Matcha','kohi-cha-vending-matcha','39,90'),('Vending Matcha Fresa','kohi-cha-vending-matcha-fresa','39,90'),('Vending Matcha Latte','kohi-cha-vending-matcha-latte','64,90'),('Vending Matcha Latte Fresa','kohi-cha-vending-matcha-latte-fresa','63,90'),('Vending Matcha Latte Vainilla','kohi-cha-vending-matcha-latte-vainilla','62,90'),('Vending Matcha Reducido en Azúcar','kohi-cha-vending-matcha-reducido-azucar','41,90'),('Vending Matcha Vainilla','kohi-cha-vending-matcha-vainilla','39,90')])
for t,h,p,k in (('The 28 Day Ritual','kohi-cha-28-day-matcha-ritual','12,90','KCH-DIG-RITUAL-028'),('The Art of Matcha','kohi-cha-art-of-matcha','7,90','KCH-DIG-ART-001'),('The Complete Ritual Collection','kohi-cha-digital-ritual-pack','24,90','KCH-DIG-COLLECTION-001'),('The Matcha Masterclass','kohi-cha-matcha-masterclass','19,90','KCH-DIG-MASTERCLASS-001'),('The Matcha Recipe Book','kohi-cha-matcha-recipe-book','9,90','KCH-DIG-RECIPE-001')):
    a('KOHI & CHA — '+t,h,p,k,'DIGITAL','Entrega del archivo sin configurar','Dejar en borrador hasta tener la entrega')
a('KOHI & CHA — Mystery Matcha','kohi-cha-mystery-matcha','12,90','','EN PREPARACIÓN','Contenido, precio y documentos pendientes','Dejar en borrador')
a('ThermoWave · Vaso térmico','kohi-cha-thermowave-vaso-termico','0,00','','EN PREPARACIÓN','Sin precio: a 0 € se regalaría','No activar sin precio')
assert len(R)==44,len(R)
w=csv.writer(open(sys.argv[1],'w',newline='',encoding='utf-8-sig'),delimiter=';')
w.writerow(['producto','enlace','precio_eur','sku','papel','por_que_esta_oculto','que_hacer']); w.writerows([[r[0],V+r[1],*r[2:]] for r in R])
