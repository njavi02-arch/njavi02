# Builds the Private Label V2 sections: src/*.liquid + schema below -> out/*.liquid
import json,re
O='/tmp/w/v2/out/'
def S(t,i,l,d=None,**k):
    r={'type':t,'id':i,'label':l}
    if d is not None: r['default']=d
    r.update(k); return r
def tone(d): return S('select','tono','Color de fondo',d,options=[{'value':v,'label':l} for v,l in(('marfil','Marfil'),('crema','Crema'),('piedra','Piedra'),('verde','Verde oscuro'),('negro','Negro'))])
H=lambda i='titulo',l='Título':S('inline_richtext',i,l)
T=lambda i,l:S('text',i,l)
A=lambda i,l,**k:S('textarea',i,l,**k)
I=lambda i='imagen',l='Imagen':S('image_picker',i,l)
U=lambda i='enlace',l='Destino del botón':T(i,l)
F=S('text','ancla','Ancla (para enlaces internos)')
IT=lambda i='titulo_ingles',l='El título está en inglés':S('checkbox',i,l,False)
NOTE=A('nota','Nota al pie')
sch={
'hero':dict(name='PL · Portada',settings=[S('video','video','Vídeo de portada'),I('imagen','Imagen de respaldo'),T('marca','Línea de marca'),T('linea1','Título, línea 1'),T('linea2','Título, línea 2'),IT(),A('texto','Subtítulo'),T('boton1','Botón principal'),T('enlace1','Destino del botón principal'),T('boton2','Botón secundario'),T('enlace2','Destino del botón secundario'),S('range','sombra','Intensidad del degradado',70,min=30,max=95,step=5,unit='%'),S('font_picker','fuente','Tipografía de títulos','cormorant_garamond_n4'),T('servicio_nombre','Nombre del servicio para buscadores'),A('servicio_texto','Descripción del servicio para buscadores')]),
'intro':dict(name='PL · Presentación',settings=[tone('marfil'),I(),S('select','lado','Lado de la imagen','derecha',options=[{'value':'izquierda','label':'Izquierda'},{'value':'derecha','label':'Derecha'}]),H(),A('texto','Texto'),T('boton','Texto del enlace'),U(),NOTE,F]),
'servicios':dict(name='PL · Servicios',settings=[tone('marfil'),H(),A('texto','Texto'),NOTE,F],max_blocks=8,blocks=[dict(type='servicio',name='Servicio',settings=[I(),T('titulo','Nombre'),A('texto','Descripción'),T('boton','Texto del enlace'),T('servicio','Servicio que se preselecciona')])]),
'envases':dict(name='PL · Envases',settings=[I(),H(),A('texto','Texto'),NOTE,T('boton','Texto del enlace'),U(),F],max_blocks=16,blocks=[dict(type='envase',name='Envase',settings=[T('titulo','Nombre'),T('texto','Detalle')])]),
'matchas':dict(name='PL · Matchas',settings=[tone('crema'),H(),A('texto','Texto'),NOTE,F],max_blocks=14,blocks=[dict(type='matcha',name='Matcha',settings=[T('titulo','Nombre'),T('texto','Descripción'),T('estado','Estado'),T('ficha','Ficha de la tienda (de ahí sale la foto)'),I('imagen','Otra foto (opcional)')])]),
'film':dict(name='PL · Vídeo',settings=[tone('marfil'),S('video','video','Vídeo'),I('imagen','Imagen de respaldo'),H(),IT(),A('texto','Subtítulo'),T('boton','Botón'),U(),NOTE,F]),
'sectores':dict(name='PL · Sectores',settings=[tone('marfil'),H(),A('texto','Texto'),NOTE,F],max_blocks=30,blocks=[dict(type='foto',name='Foto (abre un grupo)',settings=[I(),T('titulo','Nombre del grupo'),S('range','foco','Punto de interés horizontal',50,min=0,max=100,step=5,unit='%'),S('range','foco_y','Punto de interés vertical',50,min=0,max=100,step=5,unit='%')]),dict(type='sector',name='Sector',settings=[T('titulo','Sector'),A('texto','Explicación')])]),
'proceso':dict(name='PL · Proceso',settings=[tone('verde'),H(),A('texto','Texto'),NOTE,F],max_blocks=8,blocks=[dict(type='paso',name='Paso',settings=[T('titulo','Título'),A('texto','Texto')])]),
'studio':dict(name='PL · Studio',limit=1,settings=[S('select','idioma','Idioma de los controles','auto',options=[{'value':'auto','label':'El de la tienda'},{'value':'es','label':'Español'},{'value':'en','label':'English'}]),T('marca','Línea de marca'),H(),A('texto','Texto'),
 S('header','x','Opciones. Una por línea: Nombre | nota') ,A('servicios','Servicios'),A('familias','1. Matcha'),A('formatos','2. Formatos'),A('envases','3. Envases: clave | nombre | nota',info='Claves con dibujo: tarro, lata, cristal, bolsa, premium. Sin dibujo: cliente, otro.'),A('personaliza','4. Personalización: clave | nombre',info='Claves: etiqueta, completa, diseno, propio, corporativo, nada.'),A('colores','5. Colores: color | nombre'),A('volumen','6. Unidades'),A('frecuencia','7. Frecuencia'),A('sectores','8. Sectores'),A('gracias','Mensaje al recibir la solicitud'),F]),
'faq':dict(name='PL · Preguntas',settings=[tone('crema'),H(),A('texto','Texto'),F],max_blocks=30,blocks=[dict(type='pregunta',name='Pregunta',settings=[T('titulo','Pregunta'),A('texto','Respuesta')])]),
'cierre':dict(name='PL · Cierre',settings=[tone('verde'),I(),H(),IT(),A('texto','Texto'),T('boton','Botón'),U(),A('contacto','Texto junto al correo de la tienda'),NOTE,F]),
}
for k,s in sch.items():
    for x in s['settings']:
        if x['type']=='header': x['content']=x.pop('label'); x.pop('id')
    s['presets']=[{'name':s['name']}]
    t=open(f'src/{k}.liquid').read()
    if k!='hero': t="{{ 'kohi-pl2.css' | asset_url | stylesheet_tag }}\n"+t
    n=0;pre=[]
    t=re.sub(r"\[\[(.*?)\|\|(.*?)\]\]",lambda m:"{%% if en %%}%s{%% else %%}%s{%% endif %%}"%(m.group(2),m.group(1)),t,flags=re.S)
    open(O+f'kohi-pl-{k}.liquid','w').write(t.rstrip()+'\n{% schema %}\n'+json.dumps(s,ensure_ascii=False,indent=2)+'\n{% endschema %}\n')
exec(open('content.py').read())
