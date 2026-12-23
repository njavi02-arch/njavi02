import re,json
R=lambda f:open(f).read()
def W(f,s): open(f,'w').write(s)
def sub(f,*pairs):
    s=R(f)
    for a,b in pairs:
        assert a in s,(f,a[:80]); s=s.replace(a,b)
    W(f,s)
IMG='shopify://shop_images/'
sub('sections/kohi-producto.liquid',('Te escribimos una sola vez, cuando vuelva.','Te escribimos cuando vuelva.'))
# --- templates
def tpl(name,st,both=True,typ='kohi-tienda'):
    d=json.dumps({"sections":{"lista":{"type":typ,"settings":st}},"order":["lista"]},ensure_ascii=False,indent=2)
    W(f'templates/index.{name}.json',d)
    if both: W(f'templates/collection.{name}.json',d)
allm=dict(family='',look='coleccion',title='Todos nuestros *matchas*',copy='Elige por familia. Matcha Premium está disponible; los demás están agotados temporalmente y puedes pedir que te avisemos.',photo=IMG+'de0111f1e966_gemini_generated_image_7561d83cd339a451.webp',alt='Matcha en polvo, hojas de té, cuenco y batidor de bambú',note='El envase puede variar según el formato: tarro hasta 250 g y bolsa de 1 kg. Los precios incluyen IVA.')
tpl('kc-catalogo',allm,False); tpl('kc-coleccion',allm)
N='El envase puede variar según el formato: tarro hasta 250 g y bolsa de 1 kg. Los precios incluyen IVA.'
tpl('kc-ceremonial',dict(family='Matcha Ceremonial',look='coleccion',title='Matcha *Ceremonial*',copy='Para batir con agua y tomar solo, en cuenco y sin prisa. Textura fina y sabor suave.',photo=IMG+'19ff3261d390_gemini_generated_image_6cb68be86632a2a2.webp',alt='Unas manos baten matcha en un cuenco con un batidor de bambú',note=N))
tpl('kc-ecologico',dict(family='Matcha Ecológico',look='coleccion',title='Matcha *Ecológico*',copy='Del ceremonial más delicado al latte de cada mañana.',photo=IMG+'kohi-v20-brote.webp',alt='Brote de té con gotas de rocío. Imagen de ambientación',note=N))
tpl('kc-japones',dict(family='Matcha Japonés',look='coleccion',title='Matcha *Japonés*',copy='Uno para el cuenco y otro para todo lo demás.',photo=IMG+'kohi-v20-cuenco-vertical.webp',alt='Cuenco de matcha, batidor y cuchara de bambú sobre una mesa de madera',note=N))
tpl('kc-culinario',dict(family='Matcha Culinario',look='coleccion',title='Matcha *Culinario*',copy='Intenso, para que el sabor se note en bizcochos, galletas, cremas y helados.',photo=IMG+'be43f6b7c248_gemini_generated_image_412c8a7f56d89d62.webp',alt='Pastelitos de matcha recién terminados en un obrador',note=N))
tpl('kc-flavours',dict(family='Matcha Lattes & Flavours',look='flavours',title='Matcha con *mucho sabor*',copy='Vainilla, fresa, mango, coco o al natural. Tú pones la leche.',photo=IMG+'kohi-v46-lattes.webp',alt='Cuatro matcha latte con hielo: fresa, mango, vainilla y coco. Sugerencia de presentación',note='El sabor viene de los aromas: la fruta de las fotos es una sugerencia de presentación. '+N))
tpl('kc-collagen',dict(family='Matcha Collagen',look='coleccion',title='Matcha *Collagen*',copy='Matcha y colágeno marino en la misma mezcla. Se prepara en shaker, con agua. Contiene pescado.',photo=IMG+'cf0b747ab0d4_gemini_generated_image_aedfdbc990558a27.webp',alt='Vaso de matcha con hielo sobre piedra clara',note=N))
perf=dict(collection_name='Matcha Performance',look='performance',title='Matcha Performance. *Coming Soon.*',copy='Matcha con proteína de arroz en cinco sabores. Agua, shaker y listo. Es nuestro próximo lanzamiento y todavía no tiene fecha: elige tu sabor y te escribimos el día que se pueda comprar.',pick='Unirme a la lista de espera',photo=IMG+'c68ad46ac36d_gemini_generated_image_1faa8b07701f4ee2.webp',alt='Persona con ropa cómoda y una bebida fría de matcha',badge='Próximo lanzamiento',ask='Avísame del lanzamiento',note='Imágenes del envase previsto. El definitivo puede variar según el formato.')
tpl('kc-performance',perf,True,'kohi-coleccion'); tpl('kc-lanzamientos',perf,False,'kohi-coleccion')
# --- state of launches: only Protein is a launch
sub('snippets/kohi-lanz-estado.liquid',("  echo state\n","""  comment
    Only Matcha Protein is a launch. The other teas have their page in kohi_producto, so their old entries stay out of
    every list; accessories and special editions are ordinary references that wait for stock.
  endcomment
  case entry.familia.value
    when 'Matcha Protein'
    when 'Accesorios', 'Ediciones especiales'
      if state == 'proximo'
        assign state = 'pendiente'
      endif
    else
      assign state = 'oculto'
  endcase
  echo state
"""),("oculto (also with documentacion = Pendiente), proximo,","oculto (also with documentacion = Pendiente), proximo, pendiente (waits for stock, not a launch),"))
sub('snippets/kohi-prox-card.liquid',("{%- elsif state == 'abierto'","{%- elsif state == 'pendiente' -%}Pendiente de disponibilidad{%- elsif state == 'abierto'"))
sub('snippets/kohi-lanz-card.liquid',
 ("{%- when 'anticipado' -%}Acceso anticipado{%- else -%}Próximamente","{%- when 'anticipado' -%}Acceso anticipado{%- when 'agotado' -%}Agotado temporalmente{%- when 'pendiente' -%}Pendiente de disponibilidad{%- else -%}Próximo lanzamiento"),
 ('<span data-texto>Avísame</span><span class="visually-hidden"> de {{ name | escape }}</span>','<span data-texto>Avísame</span><span class="visually-hidden">: {{ name | escape }}</span>'),
 ('@param {object} entry - Metaobject kohi_lanzamiento','@param {object} entry - Metaobject kohi_lanzamiento or kohi_producto'))
# --- launch page
s=R('sections/kohi-lanzamiento.liquid')
s=s.replace("""{%- if state == 'oculto' -%}
  <div""","""{%- assign moved = metaobjects.kohi_producto[handle].system.url -%}
{%- if moved != blank -%}
  <div class="kc kl-none"><h1>{{ name | escape }} ya está en la tienda</h1><p><a class="kc-btn" href="{{ moved }}">Ver la ficha</a></p></div>
  <script>location.replace({{ moved | json }});</script>
{%- elsif state == 'oculto' -%}
  <div""",1).replace("{%- else -%}Próximamente{%- endcase","{%- when 'pendiente' -%}Pendiente de disponibilidad{%- else -%}Próximo lanzamiento{%- endcase").replace('Ver los próximos lanzamientos','Ver Matcha Performance').replace('Este lanzamiento ya no está en la lista','Esta ficha ya no está en la tienda')
s=s.replace('<button type="button" class="kl-link" data-seguir="*" aria-pressed="false"><span data-texto>Avísame de todos los próximos lanzamientos</span></button>',"{%- if state != 'pendiente' -%}<button type=\"button\" class=\"kl-link\" data-seguir=\"*\" aria-pressed=\"false\"><span data-texto>Avísame de todos los sabores</span></button>{%- endif -%}")
s=s.replace("{%- if other_state == 'oculto' -%}","{%- if other_state == 'oculto' or other_state == 'pendiente' -%}").replace('También en camino','Los otros sabores')
W('sections/kohi-lanzamiento.liquid',s)
# --- picker of launches
sub('snippets/kohi-interes.liquid',("assign groups = 'Matcha Flavours,Matcha Performance,The Matcha Collection,Ritual Essentials' | split: ','","assign groups = 'Matcha Performance' | split: ','"),
 ("    {%- if group == 'The Matcha Collection' -%}<label><input type=\"checkbox\" value=\"otras-variedades\" data-ki-uno><span>Otras variedades</span></label>{%- endif -%}\n",""),
 ("remove_first: 'Matcha Latte ' | remove_first: 'Matcha '","remove_first: 'Matcha Protein '"),
 ('Marca todos los que te interesen. Te escribimos el día que se puedan comprar, y así sabemos cuáles preparar antes.','Marca todos los sabores que te interesen. Te escribimos el día que se puedan comprar.'),
 ('<legend>{{ group }}</legend>','<legend>Lista de espera de Matcha Protein</legend>'),('>Avisadme<','>Unirme a la lista de espera<'))
# --- purchase gate: waiting for stock no longer blocks by itself; stock and approvals do
sub('snippets/kohi-offer-state.liquid',("if said != blank and said != 'Disponible' and said != 'Exclusivo digital'","if said != blank and said != 'Disponible' and said != 'Exclusivo digital' and said != 'Pendiente de reposición'"),("unless it is one of the two that sell.","unless it is one that sells.\n    \"Pendiente de reposición\" is one of them: Shopify's own stock keeps it closed, and it opens when stock comes in."))
sub('snippets/kohi-estado.liquid',("echo 'Pendiente de reposición'\n    when 'Consulta","if item != blank and item.available != true\n        echo 'Agotado temporalmente'\n      endif\n    when 'Consulta"),("        echo 'Pendiente de reposición'\n      elsif","        echo 'Agotado temporalmente'\n      elsif"),("echo 'Próximamente disponible'","echo 'Próximo lanzamiento'"))
# --- routes
sub('snippets/kohi-route.liquid',("    when 'coleccion'\n      assign kc_suffix = 'kc-coleccion'\n      assign kc_shelf = 'the-matcha-collection'\n    when 'flavours'","""    when 'coleccion', 'catalogo'
      assign kc_suffix = 'kc-catalogo'
      assign kc_shelf = 'the-matcha-collection'
    when 'ceremonial'
      assign kc_suffix = 'kc-ceremonial'
      assign kc_shelf = 'kohi-cha-matcha-ceremoniales'
    when 'ecologico'
      assign kc_suffix = 'kc-ecologico'
      assign kc_shelf = 'kohi-cha-matcha-ecologicos'
    when 'japones'
      assign kc_suffix = 'kc-japones'
      assign kc_shelf = 'matcha-japones'
    when 'culinario'
      assign kc_suffix = 'kc-culinario'
      assign kc_shelf = 'kohi-cha-matcha-culinarios'
    when 'collagen'
      assign kc_suffix = 'kc-collagen'
      assign kc_shelf = 'matcha-collagen'
    when 'flavours'"""),
 ("when 'performance', 'protein'","when 'performance', 'protein', 'lanzamientos'"),("    when 'catalogo'\n      assign kc_suffix = 'kc-catalogo'\n",""),("    when 'lanzamientos'\n      assign kc_suffix = 'kc-lanzamientos'\n",""))
# --- menu
s=R('snippets/kohi-menu.liquid')
s=s.replace("'inicio,formatos,coleccion,suscripcion,lanzamientos,essentials,professional'","'inicio,formatos,coleccion,suscripcion,essentials,professional,performance'").replace("{% when 'lanzamientos' %}Próximos lanzamientos","{% when 'performance' %}Matcha Performance")
s=re.sub(r"\{% if path == 'lanzamientos' %\}<div.*?</div>\{% endif %\}","""{% if path == 'coleccion' %}<div class="kc-nav-sub">{% assign families = 'Matcha Ceremonial|ceremonial,Matcha Ecológico|ecologico,Matcha Japonés|japones,Matcha Culinario|culinario,Matcha Lattes & Flavours|flavours,Matcha Collagen|collagen' | split: ',' %}{% for row in families %}{% assign bit = row | split: '|' %}{% capture many %}{% render 'kohi-fam-hay', family: bit[0] %}{% endcapture %}{% if many != '0' %}<a class="kc-menu-entry" href="{% render 'kohi-route', destination: bit[1] %}">{{ bit[0] | remove_first: 'Matcha ' | escape }}</a>{% endif %}{% endfor %}</div>{% endif %}""",s)
s=s.replace('<span class="menu-drawer__menu-item-text wrap-text">{{ label | escape }}</span>','<span class="menu-drawer__menu-item-text wrap-text">{{ label | escape }}{% if path == \'performance\' %} <small class="kc-soon">Coming Soon</small>{% endif %}</span>')
s=s.replace('        <a class="kc-menu-entry" href="{% render \'kohi-route\', destination: \'catalogo\' %}">Todo el catálogo</a>\n','').replace('Mis próximos lanzamientos','Mis avisos')
s=s.replace(".kc-nav-sub { display: grid; padding: 0 0 8px 16px; }",".kc-nav-sub { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 12px; padding: 0 0 8px 16px; }\n  .kc-soon { margin-inline-start: 8px; font-size: 0.875rem; opacity: 0.8; }")
W('snippets/kohi-menu.liquid',s)
# --- mega
s=R('snippets/kohi-mega.liquid')
s=s.replace('The Matcha Collection|La colección permanente|77cf19eb6762_kohi-cha-ceremonial-catalogo-referencia.webp|coleccion;Matcha Flavours|Próximamente|kohi-v46-lattes.webp|flavours;Matcha Performance|Próximamente|','Matcha Ceremonial|Para tomarlo solo|77cf19eb6762_kohi-cha-ceremonial-catalogo-referencia.webp|ceremonial;Lattes & Flavours|Vainilla, fresa, mango y coco|kohi-v46-lattes.webp|flavours;Matcha Performance|Coming Soon|')
s=s.replace('<strong>{{ part[0] }}</strong>','<strong>{{ part[0] | escape }}</strong>')
s=s.replace("""        <li><a href="{% render 'kohi-route', destination: 'catalogo' %}">Todo el catálogo</a></li>
      </ul></div>
      <div><p>Te ayudamos a elegir</p>""","""      </ul></div>
      <div><p>Familias</p><ul role="list">
        {%- assign families = 'Matcha Ceremonial|ceremonial,Matcha Ecológico|ecologico,Matcha Japonés|japones,Matcha Culinario|culinario,Matcha Lattes & Flavours|flavours,Matcha Collagen|collagen' | split: ',' -%}
        {%- for row in families -%}{%- assign bit = row | split: '|' -%}{%- capture many -%}{% render 'kohi-fam-hay', family: bit[0] %}{%- endcapture -%}{%- if many != '0' -%}<li><a href="{% render 'kohi-route', destination: bit[1] %}">{{ bit[0] | remove_first: 'Matcha ' | escape }}</a></li>{%- endif -%}{%- endfor -%}
        <li><a href="{% render 'kohi-route', destination: 'catalogo' %}">Ver todos</a></li>
      </ul></div>
      <div><p>Te ayudamos</p>""")
s=s.replace('<p>Elige tu formato</p>','<p>Matcha Premium</p>').replace('grid-template-columns: minmax(0, 7fr) minmax(0, 4fr)','grid-template-columns: minmax(0, 6fr) minmax(0, 5fr)').replace('.kc-mega__lists { display: grid; grid-template-columns: repeat(2,','.kc-mega__lists { display: grid; grid-template-columns: repeat(3,')
s=s.replace("""        <li><a href="{% render 'kohi-route', destination: 'sobre-nosotros' %}">Nuestra esencia</a></li>\n""","")
W('snippets/kohi-mega.liquid',s)
sub('snippets/kohi-mega-panel.liquid',('Matcha Protein, próximamente','Matcha Performance, Coming Soon'))
# --- search
s=R('snippets/kohi-busca.liquid')
s=re.sub(r"The Matcha Collection\|coleccion\|[^;]*;Matcha Flavours\|flavours\|[^;]*;Matcha Performance\|performance\|[^;]*;","Todos los matchas|catalogo|catalogo tienda coleccion collection matcha todos;Matcha Ceremonial|ceremonial|matcha ceremonial agua cuenco;Matcha Culinario|culinario|matcha culinario cocina reposteria postres;Matcha Lattes & Flavours|flavours|flavours sabores latte lattes mango coco fresa vainilla;Matcha Collagen|collagen|matcha collagen colageno;Matcha Performance|performance|performance protein proteina kiwi naranja melocoton maracuya lanzamiento;",s)
a=s.index("    {%- assign launches = metaobjects.kohi_lanzamiento.values"); b=s.index("    {%- assign recipes = ")
block=s[a:b]
prod=block.replace('launches','teas').replace('kohi_lanzamiento','kohi_producto').replace("entry.familia.value | append: ' ' | append: entry.coleccion.value","entry.familias.value | join: ' '").replace("| append: entry.familias.value | join: ' '","| append: kin")
prod=prod.replace("        assign text =","        assign kin = entry.familias.value | join: ' '\n        assign text =").replace("'kohi-lanz-estado'","'kohi-prod-estado'").replace("{% render 'kohi-lanz-url', entry: entry %}","{{ entry.system.url }}")
prod=re.sub(r"\{% if state == 'disponible' or state == 'abierto' %\}Disponible\{% else %\}Próximamente\{% endif %\}","{% assign rows = entry.formatos.value %}Desde {{ rows[0][2] | money_without_currency }}&nbsp;€{% if state != 'venta' %}. Agotado{% endif %}",prod)
block=block.replace('{% else %}Próximamente{% endif %}',"{% elsif state == 'pendiente' %}Pendiente de disponibilidad{% else %}Próximo lanzamiento{% endif %}")
s=s[:a]+prod+block+s[b:]
W('snippets/kohi-busca.liquid',s)
# --- find your ritual
sub('sections/kohi-find-ritual.liquid',("                assign entry = metaobjects.kohi_lanzamiento[key]\n","                assign entry = metaobjects.kohi_producto[key]\n"),
 ('Próximamente. Avísame','Agotado temporalmente. Ver ficha'),('Las referencias con «Próximamente» todavía no se venden.','Las referencias agotadas tienen su ficha y su aviso.'),('en Próximos lanzamientos. Matcha','en Contenido > Producto del catálogo. Matcha'))
sub('sections/kohi-receta.liquid',("assign launch = metaobjects.kohi_lanzamiento[handle]","assign launch = metaobjects.kohi_producto[handle] | default: metaobjects.kohi_lanzamiento[handle]"))
# --- essentials
sub('sections/kohi-essentials.liquid',(", badge: 'Próximamente disponible'",", badge: 'Pendiente de disponibilidad'"))
# --- my notices
sub('sections/kohi-mis-lanzamientos.liquid',("Mis próximos lanzamientos</h1>","Mis avisos</h1>"),('Ver los próximos lanzamientos</a>','Ver Matcha Performance</a>'),('Todos los próximos lanzamientos</b> También los que todavía no sigues uno a uno.','Todos los lanzamientos</b> También los que todavía no sigues uno a uno.'),
 ('Todavía no sigues ningún lanzamiento.','Todavía no sigues ningún producto.'),('<p>Lo que estamos preparando.</p>','<p>Productos agotados y próximos lanzamientos.</p>'),
 ("      {%- endfor -%}\n    </ul></section>","""      {%- endfor -%}
      {%- assign teas = metaobjects.kohi_producto.values | sort: 'orden' -%}
      {%- for entry in teas -%}
        {%- capture state -%}{% render 'kohi-prod-estado', entry: entry %}{%- endcapture -%}
        {%- if state == 'venta' -%}{%- assign state = 'disponible' -%}{%- endif -%}
        {%- unless state == 'oculto' -%}{% render 'kohi-lanz-card', entry: entry, state: state, sizes: '(min-width: 990px) 30vw, 60vw' %}{%- endunless -%}
      {%- endfor -%}
    </ul></section>"""))
# --- names for the notices window
s=R('snippets/kohi-avisos-app.liquid')
s=s.replace("{%- for entry in metaobjects.kohi_lanzamiento.values -%}{%- if entry.documentacion.value == 'Pendiente' -%}{%- continue -%}{%- endif -%}","{%- for entry in metaobjects.kohi_producto.values -%}{%- capture state -%}{% render 'kohi-prod-estado', entry: entry %}{%- endcapture -%}{%- if state == 'oculto' -%}{%- continue -%}{%- endif -%}{{ sep }}{{ entry.system.handle | json }}:{\"n\":{{ entry.nombre.value | json }},\"r\":1,\"f\":[{%- for row in entry.formatos.value -%}{{ row[0] | json }}{%- unless forloop.last -%},{%- endunless -%}{%- endfor -%}]}{%- assign sep = ',' -%}{%- endfor -%}{%- for entry in metaobjects.kohi_lanzamiento.values -%}{%- capture state -%}{% render 'kohi-lanz-estado', entry: entry %}{%- endcapture -%}{%- if state == 'oculto' -%}{%- continue -%}{%- endif -%}",1)
s=s.replace('Ver mis próximos lanzamientos</a>','Ver mis avisos</a>').replace('Avísame también de los demás lanzamientos.','Avísame también de los próximos lanzamientos.')
W('snippets/kohi-avisos-app.liquid',s)
sub('assets/kohi-avisos.js',("open(now.target === ALL ? 'Avísame de todos los lanzamientos' : 'Avísame cuando esté disponible',","open(now.target === ALL ? 'Avísame de todos los lanzamientos' : set.names[now.target]?.r ? 'Avísame cuando vuelva a estar disponible' : 'Avísame cuando esté disponible',"),
 ("`Avísame de ${nameOf(now.target)}`","`Aviso de ${nameOf(now.target)}`"),("'Te avisaremos cuando tu próximo matcha favorito esté disponible.'","`Te escribiremos cuando se pueda comprar ${nameOf(now.target)}.`"))
# --- account
sub('snippets/kohi-cuenta-datos.liquid',("{%- for entry in metaobjects.kohi_lanzamiento.values -%}","""{%- for entry in metaobjects.kohi_producto.values -%}
  {%- capture state -%}{% render 'kohi-prod-estado', entry: entry %}{%- endcapture -%}
  {%- if state != 'agotado' -%}{%- continue -%}{%- endif -%}
  {%- assign photo = entry.foto_ambiente.value | default: entry.foto.value -%}{%- assign kin = entry.familias.value | first -%}
  {{ sep }}{"h":{{ entry.system.handle | json }},"n":{{ entry.nombre.value | json }},"k":{{ kin | json }},"d":{{ entry.frase.value | json }},"img":{% if photo %}{{ photo | image_url: width: 900 | json }}{% else %}""{% endif %},"url":{{ entry.system.url | json }},"s":"agotado","v":[]}
  {%- assign sep = ',' -%}
{%- endfor -%}
{%- for entry in metaobjects.kohi_lanzamiento.values -%}"""),("or state == 'disponible' or state == 'abierto' -%}","or state == 'disponible' or state == 'abierto' or state == 'pendiente' -%}"))
sub('assets/kohi-cuenta.js',("'proximo' ? 'Próximamente' : open(item).length ? '' : 'Agotado')","'proximo' ? 'Próximo lanzamiento' : open(item).length ? '' : 'Agotado temporalmente')"),("item?.s === 'proximo' ? bell(item) : ''}${tools}","item?.s === 'proximo' || (item?.s === 'agotado' && !item.v?.length) ? bell(item) : ''}${tools}"))
# --- old catalogue section: link text
sub('sections/kohi-catalog.liquid',("Ver los próximos lanzamientos","Ver Matcha Performance, nuestro próximo lanzamiento"))
# --- footer
s=R('sections/kohi-footer.liquid')
s=s.replace("""      <a href="{% render 'kohi-route', destination: 'coleccion' %}">The Matcha Collection</a>
      <a href="{% render 'kohi-route', destination: 'flavours' %}">Matcha Flavours</a>
      <a href="{% render 'kohi-route', destination: 'performance' %}">Matcha Performance</a>
      <a href="{% render 'kohi-route', destination: 'essentials' %}">Ritual Essentials</a>
      <a href="{% render 'kohi-route', destination: 'catalogo' %}">Catálogo completo</a>""","""      <a href="{% render 'kohi-route', destination: 'catalogo' %}">Todos los matchas</a>
      <a href="{% render 'kohi-route', destination: 'flavours' %}">Matcha Lattes &amp; Flavours</a>
      <a href="{% render 'kohi-route', destination: 'essentials' %}">Accesorios y rituales</a>
      <a href="{% render 'kohi-route', destination: 'performance' %}">Matcha Performance, Coming Soon</a>""").replace("""      <a href="{% render 'kohi-route', destination: 'lanzamientos' %}">Próximos lanzamientos</a>\n""","").replace('Mis próximos lanzamientos','Mis avisos')
W('sections/kohi-footer.liquid',s)
# --- breadcrumbs and titles
s=R('snippets/kohi-view-nav.liquid')
s=s.replace("kc-coleccion,kc-flavours,kc-performance,kc-essentials'","kc-coleccion,kc-flavours,kc-performance,kc-essentials,kc-ceremonial,kc-ecologico,kc-japones,kc-culinario,kc-collagen'").replace("Próximos lanzamientos,Mis próximos lanzamientos,The Matcha Collection,Matcha Flavours,Matcha Performance,Ritual Essentials'","Matcha Performance,Mis avisos,Todos los matchas,Matcha Lattes & Flavours,Matcha Performance,Accesorios y rituales,Matcha Ceremonial,Matcha Ecológico,Matcha Japonés,Matcha Culinario,Matcha Collagen'").replace('Catálogo{% else %}Información legal','Todos los matchas{% else %}Información legal')
s=s.replace("""    <a href="{% render 'kohi-route', destination: 'lanzamientos' %}">Próximos lanzamientos</a>""","""    {% if metaobject.familias != blank %}<a href="{% render 'kohi-route', destination: 'catalogo' %}">Todos los matchas</a>{% elsif metaobject.familia.value == 'Matcha Protein' %}<a href="{% render 'kohi-route', destination: 'performance' %}">Matcha Performance</a>{% else %}<a href="{% render 'kohi-route', destination: 'essentials' %}">Accesorios y rituales</a>{% endif %}""")
W('snippets/kohi-view-nav.liquid',s)
s=R('snippets/meta-tags.liquid')
new="""      when 'kc-ceremonial'
        assign og_title = 'Matcha ceremonial para tomar solo'
        assign kc_description = 'Matcha ceremonial de textura fina y sabor suave, para batir con agua. Formatos de 30 g a 1 kg, precios y preparación.'
      when 'kc-ecologico'
        assign og_title = 'Matcha ecológico: ceremonial, premium y latte'
        assign kc_description = 'La gama ecológica de KOHI & CHA, de 30 g a 1 kg. Precios, ingredientes y preparación.'
      when 'kc-japones'
        assign og_title = 'Matcha japonés'
        assign kc_description = 'Matcha japonés de KOHI & CHA para tomar solo, con leche o en la cocina. Formatos y precios.'
      when 'kc-culinario'
        assign og_title = 'Matcha culinario para repostería'
        assign kc_description = 'Matcha intenso para bizcochos, galletas, cremas y helados. Formatos de 30 g a 1 kg y precios.'
      when 'kc-collagen'
        assign og_title = 'Matcha con colágeno marino'
        assign kc_description = 'Matcha y colágeno marino en una mezcla para preparar en shaker con agua. Contiene pescado. Formatos y precios.'
"""
for k,t,d in [('kc-lanzamientos','Matcha Performance: nuestro próximo lanzamiento','Matcha con proteína de arroz en cinco sabores. Elige el tuyo y te avisamos el día que se pueda comprar.'),('kc-coleccion','Todos los matchas de KOHI & CHA','Matcha Premium, ceremonial, culinario, lattes y collagen. Compara formatos y precios.'),('kc-flavours','Matcha latte de vainilla, fresa, mango y coco','Preparados de matcha para latte, fríos o calientes. Elige sabor, compara formatos y precios.'),('kc-performance','Matcha Performance: nuestro próximo lanzamiento','Matcha con proteína de arroz en cinco sabores. Elige el tuyo y te avisamos el día que se pueda comprar.'),('kc-catalogo','Todos los matchas de KOHI & CHA','Matcha Premium, ceremonial, culinario, lattes y collagen. Compara formatos y precios.'),('kc-protein','Matcha Performance: nuestro próximo lanzamiento','Matcha con proteína de arroz en cinco sabores, en preparación.')]:
    s,n=re.subn(rf"(      when '{k}'\n        assign og_title = )'[^\n]*'\n(        assign kc_description = )'[^\n]*'",lambda m:f"{m[1]}'{t}'\n{m[2]}'{d}'",s); assert n==1,k
s=s.replace("      when 'kc-cesta'\n",new+"      when 'kc-cesta'\n",1).replace("'Mis próximos lanzamientos'","'Mis avisos'")
s=s.replace("        when 'kc-flavours'\n          assign kc_range","""        when 'kc-ceremonial'
          assign kc_range = collections['kohi-cha-matcha-ceremoniales']
        when 'kc-ecologico'
          assign kc_range = collections['kohi-cha-matcha-ecologicos']
        when 'kc-japones'
          assign kc_range = collections['matcha-japones']
        when 'kc-culinario'
          assign kc_range = collections['kohi-cha-matcha-culinarios']
        when 'kc-collagen'
          assign kc_range = collections['matcha-collagen']
        when 'kc-flavours'\n          assign kc_range""",1).replace("when 'kc-coleccion'\n          assign kc_range","when 'kc-coleccion', 'kc-catalogo'\n          assign kc_range",1).replace("elsif template.suffix == 'kc-protein'","elsif template.suffix == 'kc-coleccion'\n        assign kc_canonical = canonical_url | split: '?' | first | append: '?view=kc-catalogo'\n      elsif template.suffix == 'kc-protein' or template.suffix == 'kc-lanzamientos'",1)
W('snippets/meta-tags.liquid',s)
# --- links to old anchors
for f in ('sections/kohi-product-experience.liquid','snippets/kohi-cart-next.liquid'): sub(f,("destination: 'catalogo' %}#familia-packs","destination: 'formatos' %}#premium"))
