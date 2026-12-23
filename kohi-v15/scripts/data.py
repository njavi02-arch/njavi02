import json
F={'Matcha Premium':'16189334847871 16189335437695 16189336027519 16189336584575 16189337043327 16189431447935 16178882478463 16179118637439',
'The Matcha Collection':'16179118145919 16179118670207 16179118801279 16179118735743 16179118834047 16179118866815 16179118932351',
'Matcha Flavours':'16179119522175 16179119489407 16179119554943 16179119620479 16179119391103 16179119423871',
'Matcha Performance':'16179120046463 16179120079231 16179120111999 16179120177535 16179120243071 16179119358335',
'Professional':'16179119718783 16179119849855 16179119915391 16179119980927 16179119948159 16179119751551 16179119784319 16178883264895 16183436247423',
'Ritual Essentials':'16188949692799 16187077230975 16187077329279 16187077394815 16187077427583 16188594684287 16188694364543',
'Uso interno':'16189307650431'}
S={'Matcha Premium':'Disponible','The Matcha Collection':'Próximo lanzamiento','Matcha Flavours':'Próximo lanzamiento','Matcha Performance':'Próximo lanzamiento','Professional':'Consulta profesional','Ritual Essentials':'Exclusivo digital','Uso interno':'No mostrar'}
X={'16178882478463':'No mostrar','16179118637439':'No mostrar','16188949692799':'Próximo lanzamiento','16187077230975':'Próximo lanzamiento'}
m=[];c=[]
for f,ids in F.items():
  for i in ids.split():
    c.append((i,f,X.get(i,S[f])))
    for k,v in(('familia',f),('estado',X.get(i,S[f]))):
      m.append(dict(ownerId='gid://shopify/Product/'+i,namespace='kohi_catalogo',key=k,type='single_line_text_field',value=v))
assert len(c)==44
json.dump(c,open('/tmp/v15/d/clas.json','w'))
for n in range(0,88,25): print(json.dumps({'m':m[n:n+25]},ensure_ascii=False,separators=(',',':'))); print()
