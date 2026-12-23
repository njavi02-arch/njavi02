import re,json
IMG='shopify://shop_images/'
R=lambda f:open(f).read()
def W(f,s): open(f,'w').write(s)
s=R('sections/kohi-familias.liquid')
a=s.index('<section'); b=s.index('{% stylesheet %}')
s='''{%- comment -%}
  Families of the shop on the home page: one photograph, one name, the lowest price and one tap. A family is hidden
  while it has no tea that can be shown, and its price is read from the catalogue (kohi_producto).
  @example templates/index.json
{%- endcomment -%}
<section class="kc kc-fam" aria-labelledby="kc-fam-{{ section.id }}">
  <header><h2 id="kc-fam-{{ section.id }}">{% render 'kohi-title', text: section.settings.title %}</h2><a href="{% render 'kohi-route', destination: 'catalogo' %}">Ver todos los matchas</a></header>
  <ul role="list">
    {%- for block in section.blocks -%}
      {%- liquid
        assign b = block.settings
        assign low = 0
        assign many = 0
        assign ready = false
        for entry in metaobjects.kohi_producto.values
          assign mine = entry.familias.value
          if mine contains b.family
            capture state
              render 'kohi-prod-estado', entry: entry
            endcapture
            assign state = state | strip
            if state != 'oculto'
              assign many = many | plus: 1
              assign rows = entry.formatos.value
              assign cents = rows[0][2]
              if low == 0 or cents < low
                assign low = cents
              endif
              if state == 'venta'
                assign ready = true
              endif
            endif
          endif
        endfor
        if many == 0
          continue
        endif
      -%}
      {%- capture link -%}{% render 'kohi-route', destination: b.path %}{%- endcapture -%}
      <li {{ block.shopify_attributes }}><a href="{{ link }}"><span class="kc-fam__pic">{% if b.photo != blank %}{{ b.photo | image_url: width: 1080 | image_tag: loading: 'lazy', widths: '240,360,480,720,1080', sizes: '(min-width: 990px) 31vw, 46vw', alt: '' }}{% endif %}</span><strong>{{ b.title | escape }}</strong><span>{{ b.copy | escape }}</span><small>Desde {{ low | money_without_currency }}&nbsp;€. {% if ready %}Disponible{% else %}Agotado temporalmente{% endif %}</small></a></li>
    {%- endfor -%}
  </ul>
</section>
'''+s[b:]
s=s.replace(".kc-fam h2 { margin: 0 0 clamp(18px, 2vw, 32px);",".kc-fam header { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 6px 24px; margin-block-end: clamp(18px, 2vw, 32px); }\n  .kc-fam header a { min-height: 44px; align-content: center; text-decoration: underline; text-underline-offset: 0.3em; }\n  .kc-fam h2 { margin: 0;")
s=s.replace("repeat(6, minmax(0, 1fr)); gap: clamp(12px, 1.4vw, 24px)","repeat(3, minmax(0, 1fr)); gap: clamp(28px, 3vw, 52px) clamp(12px, 1.6vw, 28px)")
s=s.replace(".kc-fam a > span:last-child:not(.kc-fam__pic) { display: block; margin-block-start: 4px; font-size: 0.9375rem; line-height: 1.4; }",".kc-fam li a > span:not(.kc-fam__pic) { display: block; max-width: 34ch; margin-block-start: 4px; line-height: 1.45; }\n  .kc-fam small { display: block; margin-block-start: 6px; font-size: 0.9375rem; font-variant-numeric: tabular-nums; }")
s=re.sub(r"    \.kc-fam ul \{ grid-template-columns: none.*?\n    \.kc-fam li \{.*?\n","    .kc-fam ul { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 26px 12px; }\n    .kc-fam__pic { aspect-ratio: 1; }\n    .kc-fam small { font-size: 0.875rem; }\n",s,flags=re.S)
s=s.replace('''    { "type": "url", "id": "link", "label": "Destino" }''','''    { "type": "text", "id": "family", "label": "Familia del catálogo", "info": "Igual que en el campo Familias de cada producto." },
    { "type": "text", "id": "path", "label": "Destino", "info": "ceremonial, ecologico, japones, culinario, flavours o collagen" }''')
W('sections/kohi-familias.liquid',s)

s=R('sections/kohi-escaparate.liquid')
b=s.index('{% stylesheet %}')
s='''{%- comment -%}
  The only launch of the home: Matcha Performance, with its flavours, one waiting list for all and a notice for each.
  Flavours are read from the launches of that collection, so nothing here has to be kept by hand.
  @example templates/index.json
{%- endcomment -%}
{%- liquid
  assign s = section.settings
  assign entries = metaobjects.kohi_lanzamiento.values | sort: 'orden'
-%}
<section class="kc kl kpf" aria-labelledby="kpf-{{ section.id }}">
  <div class="kpf-top">
    <div class="kpf-text">
      <p class="kpf-over">{{ s.over | escape }}</p>
      <h2 id="kpf-{{ section.id }}">{{ s.title | escape }}</h2>
      <p>{{ s.copy | escape }}</p>
      <button type="button" class="kc-btn" data-seguir="*" aria-pressed="false"><span data-texto>Unirme a la lista de espera</span></button>
      <a href="{% render 'kohi-route', destination: 'performance' %}">Conocer Matcha Performance</a>
    </div>
    {%- if s.photo != blank -%}<div class="kpf-pic">{{ s.photo | image_url: width: 1800 | image_tag: loading: 'lazy', widths: '480,750,1080,1440,1800', sizes: '(min-width: 990px) 58vw, 100vw', alt: s.alt }}</div>{%- endif -%}
  </div>
  <ul role="list">
    {%- for entry in entries -%}
      {%- if entry.coleccion.value == 'Matcha Performance' and entry.foto.value != blank -%}
        {%- capture state -%}{% render 'kohi-lanz-estado', entry: entry %}{%- endcapture -%}
        {%- if state == 'oculto' or state == 'pendiente' -%}{%- continue -%}{%- endif -%}
        <li><a href="{% render 'kohi-lanz-url', entry: entry %}"><span>{{ entry.foto.value | image_url: width: 600 | image_tag: loading: 'lazy', widths: '160,240,360,480,600', sizes: '(min-width: 990px) 18vw, 42vw', alt: '' }}</span>{{ entry.sabor.value | escape }}</a><button type="button" data-seguir="{{ entry.system.handle }}" aria-pressed="false"><span data-texto>Avísame</span><span class="visually-hidden">: {{ entry.nombre.value | escape }}</span></button></li>
      {%- endif -%}
    {%- endfor -%}
  </ul>
</section>
{% render 'kohi-avisos-app' %}
{% stylesheet %}
  .kc.kpf { background: #101d17; color: #f4f1e8; padding: 0 0 clamp(36px, 4.4vw, 72px); }
  .kpf-top { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); align-items: stretch; }
  .kpf-text { align-self: center; padding: clamp(36px, 4.6vw, 76px) clamp(24px, 4vw, 64px) clamp(36px, 4.6vw, 76px) var(--kc-rail); }
  .kc.kpf .kpf-text > .kpf-over { margin: 0 0 14px; color: inherit; font: 500 1rem/1.4 var(--font-body--family); }
  .kc.kpf h2 { margin: 0; color: inherit; font: 500 clamp(3rem, 1.6rem + 5vw, 6.25rem)/0.95 var(--font-body--family); letter-spacing: -0.045em; }
  .kc.kpf .kpf-text > p { max-width: 40ch; margin: 18px 0 0; color: inherit; font-size: 1.0625rem; line-height: 1.6; }
  .kc.kpf .kc-btn { margin: 26px 0 0; border-color: #f4f1e8; background: #f4f1e8; color: #101d17; }
  .kc.kpf .kc-btn:is(:hover, [aria-pressed='true']) { background: transparent; color: #f4f1e8; }
  .kpf-text > a { display: flex; align-items: center; width: fit-content; min-height: 44px; margin-block-start: 8px; color: inherit; text-underline-offset: 0.3em; }
  .kpf-pic { min-height: clamp(20rem, 38vw, 36rem); }
  .kpf-pic img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .kpf ul { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: clamp(10px, 1.2vw, 20px); margin: clamp(20px, 2.4vw, 40px) 0 0; padding: 0 var(--kc-rail); list-style: none; }
  .kpf li a { display: block; color: inherit; font-weight: 500; text-decoration: none; }
  .kpf li a:hover { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 0.25em; }
  .kpf li a > span { display: block; aspect-ratio: 4 / 5; margin-block-end: 10px; overflow: hidden; background: #1c3026; }
  .kpf li img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .kpf li button { min-height: 44px; padding: 0; border: 0; background: none; color: inherit; font: inherit; text-align: start; text-decoration: underline; text-underline-offset: 0.3em; cursor: pointer; }
  .kpf :is(a, button):focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
  @media screen and (max-width: 989px) {
    .kpf-top { grid-template-columns: minmax(0, 1fr); }
    .kpf-pic { order: -1; min-height: 0; aspect-ratio: 4 / 3; }
    .kpf-text { padding: 26px var(--kc-rail) 8px; }
    .kc.kpf .kc-btn { width: 100%; }
    .kpf ul { grid-template-columns: none; grid-auto-flow: column; grid-auto-columns: 42%; padding-block-end: 8px; overflow-x: auto; scroll-snap-type: x proximity; scroll-padding-inline: var(--kc-rail); scrollbar-width: none; }
    .kpf li { scroll-snap-align: start; }
  }
{% endstylesheet %}
{% schema %}
{
  "name": "KOHI · Próximo lanzamiento",
  "settings": [
    { "type": "text", "id": "over", "label": "Línea de arriba" },
    { "type": "text", "id": "title", "label": "Título" },
    { "type": "textarea", "id": "copy", "label": "Texto" },
    { "type": "image_picker", "id": "photo", "label": "Foto" },
    { "type": "text", "id": "alt", "label": "Qué se ve" }
  ],
  "presets": [{ "name": "KOHI · Próximo lanzamiento" }]
}
{% endschema %}
'''
W('sections/kohi-escaparate.liquid',s)

raw=R('templates/index.json'); head=re.match(r'\s*/\*.*?\*/\s*',raw,flags=re.S); head=head[0] if head else ''
d=json.loads(raw[len(head):])
S=d['sections']
fam=[('f1','31210a887e83_gemini_generated_image_664a851ce2a07ede.webp','Matcha Ceremonial','Para batir con agua y tomar solo.','ceremonial'),
('f2','kohi-v20-brote.webp','Matcha Ecológico','Del cuenco al latte de cada mañana.','ecologico'),
('f3','kohi-v20-cuenco-vertical.webp','Matcha Japonés','Uno para el cuenco, otro para todo lo demás.','japones'),
('f4','52235021a365_gemini_generated_image_ad30c0b1aa1457b6.webp','Matcha Culinario','Intenso, para repostería y cocina.','culinario'),
('f5','kohi-v46-lattes.webp','Matcha Lattes & Flavours','Vainilla, fresa, mango, coco o al natural.','flavours'),
('f6','0bf97292f03c_kohi-cha-collagen-catalogo-referencia.webp','Matcha Collagen','Con colágeno marino. Contiene pescado.','collagen')]
S['kc_family']={"type":"kohi-familias","blocks":{k:{"type":"door","settings":{"photo":IMG+p,"title":t,"copy":c,"family":t,"path":r}} for k,p,t,c,r in fam},"block_order":[f[0] for f in fam],"settings":{"title":"Elige tu *matcha*"}}
S['kc_proximos']={"type":"kohi-escaparate","settings":{"over":"KOHI & CHA. MATCHA PERFORMANCE","title":"Coming Soon.","copy":"Matcha con proteína de arroz, en cinco sabores. Agua, shaker y listo. Todavía no tiene fecha: te escribimos el día que se pueda comprar.","photo":IMG+"c68ad46ac36d_gemini_generated_image_1faa8b07701f4ee2.webp","alt":"Persona con ropa cómoda y una bebida fría de matcha"}}
del S['kc_coleccion']
o=d['order']; [o.remove(x) for x in ('kc_family','kc_proximos','kc_coleccion')]
i=o.index('kc_formatos')+1; o[i:i]=['kc_family']; i=o.index('kc_member')+1; o[i:i]=['kc_proximos']
def links(t):
    return (t.replace('/?view=kc-catalogo#familia-lattes','/?view=kc-flavours').replace('/?view=kc-catalogo#familia-digital','/?view=kc-essentials#digital').replace('/?view=kc-catalogo#familia-accesorios','/?view=kc-essentials#accesorios'))
W('templates/index.json',head+links(json.dumps(d,ensure_ascii=False,indent=2)))
W('templates/index.kc-campana.json',links(R('templates/index.kc-campana.json')))
print(o)
