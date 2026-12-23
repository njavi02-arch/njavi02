import json,re,sys
sys.path.insert(0,'/tmp/v15');from j import load
R='/tmp/v15/t/'
def rd(p):return open(R+p).read()
def wr(p,s):open(R+p,'w').write(s)
def sub(p,*prs):
    s=rd(p)
    for a,b in prs:
        assert s.count(a)>=1,(p,a[:80]); s=s.replace(a,b,1)
    wr(p,s)
H="/*\n * KOHI & CHA. This file may be updated by the Shopify admin theme editor.\n */\n"
def wj(p,d):wr(p,H+json.dumps(d,ensure_ascii=False,indent=2)+'\n')
# states
sub('snippets/kohi-lanz-estado.liquid',("  assign state = 'proximo'\n","  assign state = 'proximo'\n  assign papers = entry.documentacion.value\n"),("  echo state","  comment\n    A name that claims something without papers (ecológico, japonés) is not shown to anybody.\n  endcomment\n  if papers == 'Pendiente'\n    assign state = 'oculto'\n  endif\n  echo state"),
 ("oculto, proximo,","oculto (also with documentacion = Pendiente), proximo,"))
sub('snippets/kohi-offer-state.liquid',("  if state == 'open'\n    assign matched","  comment\n    The commercial state (metafield kohi_catalogo.estado) closes every way of buying unless it is one of the two that sell.\n  endcomment\n  assign said = item.metafields.kohi_catalogo.estado.value\n  if said != blank and said != 'Disponible' and said != 'Exclusivo digital'\n    assign state = 'hold'\n  endif\n  if state == 'open'\n    assign matched"))
sub('snippets/kohi-route.liquid',("    when 'catalogo'\n","    when 'coleccion'\n      assign kc_suffix = 'kc-coleccion'\n      assign kc_shelf = 'the-matcha-collection'\n    when 'flavours'\n      assign kc_suffix = 'kc-flavours'\n      assign kc_shelf = 'matcha-flavours'\n    when 'performance'\n      assign kc_suffix = 'kc-performance'\n      assign kc_shelf = 'matcha-performance'\n    when 'essentials'\n      assign kc_suffix = 'kc-essentials'\n      assign kc_shelf = 'ritual-essentials'\n    when 'catalogo'\n"),
 ("  assign kc_suffix = ''\n","  assign kc_suffix = ''\n  assign kc_shelf = ''\n"),
 ("  assign kc_page = pages[destination]\n","  assign kc_page = pages[destination]\n  # A family is its Shopify collection once it is published in the shop; until then, its view\n  if kc_shelf != blank\n    assign kc_page = blank\n    assign kc_range = collections[kc_shelf]\n  endif\n"),
 ("{%- if kc_page != blank and","{%- if kc_shelf != blank and kc_range.url != blank -%}\n  {{- kc_range.url -}}\n{%- elsif kc_page != blank and"))
# notices
sub('snippets/kohi-avisos-app.liquid',
 ("{%- for entry in metaobjects.kohi_lanzamiento.values -%}{{ sep }}","{%- for entry in metaobjects.kohi_lanzamiento.values -%}{%- if entry.documentacion.value == 'Pendiente' -%}{%- continue -%}{%- endif -%}{{ sep }}"),
 ("{%- assign sep = ',' -%}{%- endfor -%} }}</script>","{%- assign sep = ',' -%}{%- endfor -%}{%- assign extras = 'kohi-cha-otras-variedades=Otras variedades de matcha,kohi-cha-matcha-recipe-book=The Matcha Recipe Book,kohi-cha-28-day-matcha-ritual=The 28 Day Ritual,kohi-cha-art-of-matcha=The Art of Matcha,kohi-cha-digital-ritual-pack=The Complete Ritual Collection,kohi-cha-matcha-masterclass=The Matcha Masterclass' | split: ',' -%}{%- for extra in extras -%}{%- assign bit = extra | split: '=' -%}{{ sep }}{{ bit[0] | json }}:{\"n\":{{ bit[1] | json }},\"f\":[]}{%- assign sep = ',' -%}{%- endfor -%} }}</script>"),
 ('value="aviso" data-etiquetas','value="aviso,solo-avisos" data-etiquetas'),
 ("los demás lanzamientos.</span></label>","los demás lanzamientos.</span></label>\n    <label class=\"kl-check\" data-paso=\"correo\"><input type=\"checkbox\" data-novedades> <span>También quiero recibir recetas, novedades y ofertas. Es opcional.</span></label>"))
sub('assets/kohi-avisos.js',("$('etiquetas').value = ['aviso', ","$('etiquetas').value = ['aviso', $('novedades').checked ? 'newsletter' : 'solo-avisos', "),
 ("  $('mas').addEventListener('change', label);","  $('mas').addEventListener('change', label);\n  $('novedades').addEventListener('change', label);"),
 ("    $('mas').checked = false;","    $('mas').checked = false;\n    $('novedades').checked = false;"),
 (" + 'dummy'","") if False else ("  const tagOf","  const tagOf"))
sub('assets/kohi-avisos.css',("  .kl-dialog > [data-paso='permiso']","  .kl-dialog > [data-paso='permiso']") if False else (".kl-dialog > [data-paso='correo'] { order: 1; margin-block-start: 20px; }",".kl-dialog > [data-paso='correo'] { order: 1; margin-block-start: 20px; }\n.kl-dialog > label[data-paso='correo'] { order: 2; margin: 0; }"))
# launches list by collection
sub('sections/kohi-lanzamientos.liquid',
 ("        assign total = 0\n","        assign total = 0\n        assign marks = '|' | append: slug | append: '|'\n"),
 ("{%- if entry.familia.value == family -%}","{%- if entry.coleccion.value == family or entry.familia.value == family -%}"),
 ("              {%- assign total = total | plus: 1 -%}\n","              {%- assign total = total | plus: 1 -%}\n              {%- assign old = entry.familia.value | handleize -%}{%- assign mark = '|' | append: old | append: '|' -%}\n              {%- unless marks contains mark -%}{%- assign marks = marks | append: old | append: '|' -%}{%- endunless -%}\n"),
 ('<p>{{ part[1] | strip | escape }}</p></div>','<p>{{ part[1] | strip | escape }}{%- assign way = part[2] | strip -%}{%- if way != blank %} <a class="kl-link" href="{% render \'kohi-route\', destination: way %}">Ver la colección</a>{% endif -%}</p></div>\n          {%- assign olds = marks | split: \'|\' -%}{%- for old in olds -%}{%- if old != blank and old != slug -%}<i id="{{ old }}" class="kl-mark"></i>{%- endif -%}{%- endfor -%}'),
 ("{% render 'kohi-lanz-premium', id: section.id %}","{% render 'kohi-interes', from: 'lanzamientos' %}\n{% render 'kohi-lanz-premium', id: section.id %}"),
 ('"info": "Matcha Lattes | Frase corta"','"info": "Matcha Flavours | Frase corta | flavours. Lo último es la página a la que lleva."'))
s=rd('assets/kohi-avisos.css');wr('assets/kohi-avisos.css',s+"\n.kl-mark { display: block; height: 0; scroll-margin-block-start: 140px; }\n")
# launch page: words without papers, noindex
sub('sections/kohi-lanzamiento.liquid',("<details><summary>Ingredientes</summary><p>{{ entry.ingredientes.value | escape }}</p>","<details><summary>Ingredientes</summary><p>{{ entry.ingredientes.value | remove: ' ecológico' | escape }}</p>"))
# premium band / links
sub('snippets/kohi-lanz-premium.liquid',("{% render 'kohi-route', destination: 'suscripcion' %}\">Suscripción","{% render 'kohi-route', destination: 'suscripcion' %}\">Ritual Club"),("{% render 'kohi-route', destination: 'catalogo' %}#familia-packs","{% render 'kohi-route', destination: 'promociones' %}"))
# view-nav
sub('snippets/kohi-view-nav.liquid',("kc-lanzamientos,kc-mis-lanzamientos'","kc-lanzamientos,kc-mis-lanzamientos,kc-coleccion,kc-flavours,kc-performance,kc-essentials'"),("Mis próximos lanzamientos' | split","Mis próximos lanzamientos,The Matcha Collection,Matcha Flavours,Matcha Performance,Ritual Essentials' | split"),(",Suscripciones,Crea",",Ritual Club,Crea"),("'Matcha,Ritual,","'Matcha Premium,Ritual,"))
# meta
sub('snippets/meta-tags.liquid',("      if kc_twin != blank and kc_twin.published_at","      case template.suffix\n        when 'kc-coleccion'\n          assign kc_range = collections['the-matcha-collection']\n        when 'kc-flavours'\n          assign kc_range = collections['matcha-flavours']\n        when 'kc-performance'\n          assign kc_range = collections['matcha-performance']\n        when 'kc-protein'\n          assign kc_range = collections['matcha-performance']\n        when 'kc-essentials'\n          assign kc_range = collections['ritual-essentials']\n      endcase\n      if kc_range.url != blank\n        assign kc_canonical = request.origin | append: kc_range.url\n      elsif template.suffix == 'kc-protein'\n        assign kc_canonical = canonical_url | split: '?' | first | append: '?view=kc-performance'\n      endif\n      if kc_twin != blank and kc_twin.published_at"),
 ("        assign og_title = 'Suscripción de matcha: precios y entregas'\n        assign kc_description = 'Recibe","        assign og_title = 'Ritual Club: tu Matcha Premium por suscripción'\n        assign kc_description = 'Recibe"),
 ("        assign og_title = 'Próximos lanzamientos de matcha y lattes'\n        assign kc_description = 'Los matchas, lattes y packs que estamos preparando. Pide que te avisemos el día que se puedan comprar.'","        assign og_title = 'Próximos lanzamientos: Flavours, Performance y más'\n        assign kc_description = 'Matcha con mango, coco, fresa o vainilla, matcha con proteína y más. Elige los que te interesan y te avisamos cuando se puedan comprar.'"),
 ("      when 'kc-protein'\n        assign og_title","      when 'kc-coleccion'\n        assign og_title = 'The Matcha Collection: matcha ceremonial y culinario'\n        assign kc_description = 'La colección permanente de KOHI & CHA. Conoce cada matcha y pide que te avisemos cuando puedas comprarlo.'\n      when 'kc-flavours'\n        assign og_title = 'Matcha Flavours: mango, coco, fresa y vainilla'\n        assign kc_description = 'Los próximos matcha para latte de KOHI & CHA. Elige tu sabor y te avisamos el día que se pueda comprar.'\n      when 'kc-performance'\n        assign og_title = 'Matcha Performance: matcha con proteína o colágeno'\n        assign kc_description = 'La próxima gama de KOHI & CHA para preparar en shaker. Cinco sabores con proteína de arroz y uno con colágeno marino.'\n      when 'kc-essentials'\n        assign og_title = 'Ritual Essentials: accesorios y guías de matcha'\n        assign kc_description = 'Vaso térmico, guías digitales, recetario y Mystery Matcha. Lo que acompaña a tu ritual en KOHI & CHA.'\n      when 'kc-protein'\n        assign og_title"),
 ('{% elsif settings.kc_legal_ready != true %}',"{% elsif request.page_type == 'metaobject' and metaobject.documentacion.value == 'Pendiente' %}<meta name=\"robots\" content=\"noindex,follow\">{% elsif request.page_type == 'product' and product.metafields.kohi_catalogo.estado.value == 'No mostrar' %}<meta name=\"robots\" content=\"noindex,follow\">{% elsif settings.kc_legal_ready != true %}"))
# search
sub('snippets/kohi-busca.liquid',("Suscripciones|suscripcion|suscripcion","The Matcha Collection|coleccion|coleccion collection matcha ceremonial culinario;Matcha Flavours|flavours|flavours sabores latte lattes mango coco fresa vainilla proximamente;Matcha Performance|performance|performance protein proteina collagen colageno kiwi naranja melocoton maracuya proximamente;Ritual Essentials|essentials|essentials accesorios vaso termico thermowave regalo guias rituales;Ritual Club|suscripcion|ritual club suscripcion suscripciones"),
 ("ingredientes certificado ecologico;","ingredientes certificado;"),("profesional cafeteria","profesional professional vending marca blanca distribuidor herbolario cafeteria"),("append: entry.familia.value | append: ' ' | append: entry.sabor","append: entry.familia.value | append: ' ' | append: entry.coleccion.value | append: ' ' | append: entry.sabor"),("envio envios gastos portes plazo entrega canarias baleares","envio envios gastos portes plazo entrega peninsula baleares"))
# catalogue: the trial shop stays in its own page
sub('sections/kohi-catalog.liquid',("{%- if settings.kc_demo_on -%}{% render 'kohi-prueba-tienda' %}{%- endif -%}\n<div data-kt-native>","<div>"),("Catalogue. In the private preview it is the trial shop; once the theme is live, each family lists","Catalogue by family. Each one lists"))
sub('assets/kohi-prueba.js',("kc-catalogo\">Ver todo el catálogo","kc-tienda\">Ver todo el catálogo"))
# menu
m=rd('snippets/kohi-menu.liquid')
a=m.index("{% assign paths");b=m.index("  {% if mobile %}\n    <li class=\"menu-drawer__list-item--flat\">\n      <a")
m=m[:a]+"""{% assign paths = 'inicio,formatos,coleccion,suscripcion,lanzamientos,essentials,professional' | split: ',' %}
{% for path in paths %}
  {% capture label %}{% case path %}{% when 'inicio' %}Inicio{% when 'formatos' %}Comprar Matcha{% when 'coleccion' %}Colección Matcha{% when 'suscripcion' %}Ritual Club{% when 'lanzamientos' %}Próximos lanzamientos{% when 'essentials' %}Accesorios y rituales{% else %}Profesionales{% endcase %}{% endcapture %}
  {% capture destination_url %}{% if path == 'inicio' %}{{ routes.root_url }}{% elsif path == 'formatos' %}{% render 'kohi-route', destination: path %}#premium{% else %}{% render 'kohi-route', destination: path %}{% endif %}{% endcapture %}
"""+m[b:]
m=m.replace("path == 'catalogo'","path == 'formatos'")
m=m.replace("""      </a>
    </li>
  {% else %}""","""      </a>
      {% if path == 'lanzamientos' %}<div class="kc-nav-sub"><a class="kc-menu-entry" href="{% render 'kohi-route', destination: 'flavours' %}">Matcha Flavours</a><a class="kc-menu-entry" href="{% render 'kohi-route', destination: 'performance' %}">Matcha Performance</a></div>{% endif %}
    </li>
  {% else %}""",1)
a=m.index("  {% capture shop %}");b=m.index("  <li class=\"menu-drawer__list-item--flat\">\n    <details class=\"kc-nav-more\">\n      <summary>Descubre KOHI")
m=m[:a]+m[b:]
m=m.replace("Encuentra tu matcha ideal</a>","Encuentra tu matcha ideal</a>\n        <a class=\"kc-menu-entry\" href=\"{% render 'kohi-route', destination: 'catalogo' %}\">Todo el catálogo</a>",1)
m+="""{% stylesheet %}
  .kc-nav-sub { display: grid; padding: 0 0 8px 16px; }
  .kc-nav-sub a { display: flex; align-items: center; min-height: 44px; color: inherit; text-decoration: none; }
  @media screen and (min-width: 1200px) { .menu-list__list-item.menu-list__list-item.kc-nav-home { display: flex; } }
{% endstylesheet %}
"""
wr('snippets/kohi-menu.liquid',m)
# mega
g=rd('snippets/kohi-mega.liquid')
a=g.index("{%- capture shop -%}");b=g.index("{%- capture tea -%}");g=g[:a]+g[b:]
a=g.index("      {%- assign rows = ");b=g.index("      {%- for row in rows -%}")
g=g[:a]+"      {%- assign rows = 'Matcha Premium|De 30 g a 1 kg|8ad388592266_user-a8us9nbgnaaqiazo7omk17zv52b0a96dbede4264ae5eefa3c2c503dbmntdatafilesmuestras_premium_de_matcha_en_frascos.png|premium;The Matcha Collection|La colección permanente|77cf19eb6762_kohi-cha-ceremonial-catalogo-referencia.webp|coleccion;Matcha Flavours|Próximamente|kohi-v46-lattes.webp|flavours;Matcha Performance|Próximamente|7e3511b3e74e_kohi-protein-kiwi.webp|performance' | split: ';' -%}\n"+g[b:]
a=g.index("          assign link = shop");b=g.index("        -%}\n        <li><a href=\"{{ link }}\">")
g=g[:a]+"""          if part[3] == 'premium'
            assign link = tea | append: '#premium'
          else
            capture link
              render 'kohi-route', destination: part[3]
            endcapture
          endif
"""+g[b:]
a=g.index("      <div><p>Matcha</p>");b=g.index("      <div><p>Te ayudamos a elegir</p>");c=g.index("    </div>\n  </nav>")
g=g[:a]+"""      <div><p>Elige tu formato</p><ul role="list">
        {%- assign sizes = settings.kc_prem_formats | newline_to_br | strip_newlines | split: '<br />' -%}
        {%- for row in sizes -%}
          {%- liquid
            assign part = row | split: '|'
            assign grams = part[0] | strip | plus: 0
            assign cents = part[1] | strip | remove: ',' | remove: '.' | plus: 0
            assign size = grams | append: '&nbsp;g'
            if grams >= 1000
              assign size = grams | divided_by: 1000 | append: '&nbsp;kg'
            endif
          -%}
          {%- if grams > 0 -%}<li><a href="{{ tea }}#premium">{{ size }}, {{ cents | money_without_currency }}&nbsp;€</a></li>{%- endif -%}
        {%- endfor -%}
        <li><a href="{% render 'kohi-route', destination: 'catalogo' %}">Todo el catálogo</a></li>
      </ul></div>
      <div><p>Te ayudamos a elegir</p><ul role="list">
        <li><a href="{{ tea }}#encuentra">Encuentra tu matcha ideal</a></li>
        <li><a href="{{ build }}">Crea tu ritual</a></li>
        <li><a href="{{ plans }}">Ritual Club{% unless settings.kc_club_live %}, próximamente{% endunless %}</a></li>
        <li><a href="{% render 'kohi-route', destination: 'como-preparar-matcha' %}">Cómo prepararlo</a></li>
        <li><a href="{% render 'kohi-route', destination: 'recetas-matcha' %}">Recetas</a></li>
        <li><a href="{% render 'kohi-route', destination: 'sobre-nosotros' %}">Nuestra esencia</a></li>
      </ul></div>
"""+g[c:]
wr('snippets/kohi-mega.liquid',g)
# footer
sub('sections/kohi-footer.liquid',("destination: 'formatos' %}\">Matcha</a>","destination: 'formatos' %}\">Matcha Premium</a>\n      <a href=\"{% render 'kohi-route', destination: 'coleccion' %}\">The Matcha Collection</a>\n      <a href=\"{% render 'kohi-route', destination: 'flavours' %}\">Matcha Flavours</a>\n      <a href=\"{% render 'kohi-route', destination: 'performance' %}\">Matcha Performance</a>\n      <a href=\"{% render 'kohi-route', destination: 'essentials' %}\">Ritual Essentials</a>"),
 ("      <a href=\"{% render 'kohi-route', destination: 'ediciones' %}\">Ediciones digitales</a>\n",""),("destination: 'suscripcion' %}\">Suscripción</a>","destination: 'suscripcion' %}\">Ritual Club</a>"),("      <a href=\"{{ routes.all_products_collection_url }}\">{{ 'kc.shop' | t }}</a>\n",""))
# seasonal shelf also without campaign
sub('sections/kohi-navidad.liquid',("{%- if state[0] == 'a' and settings.kc_pa_hero -%}","""{%- liquid
  assign season = false
  if state[0] == 'a' and settings.kc_pa_hero
    assign season = true
  endif
  assign show = season
  if s.rest
    assign show = true
    if season
      assign show = false
    endif
    assign code = ''
    assign pct = 0
    assign note = ship
  endif
-%}
{%- if show -%}"""),
 ('style="--kxm-wine:{{ settings.kc_pa_wine }};--kxm-ivory:{{ settings.kc_pa_bg }};--kxm-deep:{{ settings.kc_pa_fg }};--kxm-gold:{{ settings.kc_pa_gold }};--kxm-tea:{{ settings.kc_pa_matcha }};--kxm-focus:{{ s.focus }}%"','{% if s.rest %}style="--kxm-wine:#203d30;--kxm-ivory:#faf7f0;--kxm-deep:#352820;--kxm-gold:#b9ad99;--kxm-tea:#203d30"{% else %}style="--kxm-wine:{{ settings.kc_pa_wine }};--kxm-ivory:{{ settings.kc_pa_bg }};--kxm-deep:{{ settings.kc_pa_fg }};--kxm-gold:{{ settings.kc_pa_gold }};--kxm-tea:{{ settings.kc_pa_matcha }};--kxm-focus:{{ s.focus }}%"{% endif %}'),
 ('    <div class="kxm__top">','    {%- unless s.rest -%}<div class="kxm__top">'),
 ("    {%- if s.formats and rows.size > 0 -%}\n      <div class=\"kxm__shelf\" data-kp-only","    {%- endunless -%}\n    {%- if s.formats and rows.size > 0 -%}\n      <div class=\"kxm__shelf\"{% unless s.rest %} data-kp-only{% endunless %}"),
 ('  "limit": 1,\n  "settings": [\n','  "limit": 2,\n  "settings": [\n    { "type": "checkbox", "id": "rest", "label": "Solo los formatos, cuando no hay campaña", "info": "Con la campaña encendida no se muestra: los formatos ya salen en su portada." },\n'),
 ('aria-labelledby="kx-{{ section.id }}" ','aria-labelledby="kx-{% if s.rest %}shelf-{% endif %}{{ section.id }}" '))
sub('sections/kohi-navidad.liquid',("    <div class=\"kxm__shelf\"","    <div class=\"kxm__shelf\"") if False else ("KOHI · Portada de campaña","KOHI · Portada de campaña"))
# b2b
sub('sections/kohi-b2b.liquid',("gym=Gimnasio o centro wellness,otro","gym=Gimnasio o centro deportivo,vending=Operador de vending,otro"),("partner=Distribuir KOHI & CHA'","recurrente=Suministro recurrente,marca=Marca blanca,partner=Distribuir KOHI & CHA'"),("mix=Preparados latte o vending,","large=Más de 1 kg o formato grande,mix=Preparados para vending,"),
 ("Si encaja, preparamos la muestra o el presupuesto por escrito.","Si encaja, preparamos el presupuesto por escrito. Pedir una muestra no garantiza el envío: te decimos si es posible y en qué condiciones."))
