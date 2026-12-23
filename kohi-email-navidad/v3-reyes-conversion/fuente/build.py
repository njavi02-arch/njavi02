"""Genera la campaña: python3 build.py SALIDA [URL_BASE_IMAGENES]. Cada bloque devuelve (html, texto)."""
import html, os, re, sys
OUT=sys.argv[1]; CDN=sys.argv[2] if len(sys.argv)>2 else '../imagenes/'
WEB='https://kohiycha.com'
GREEN,SAND,IVORY,SAGE='#1b3126','#e9ddcc','#faf7f0','#dde0d0'
SAND2='#f1e9dc'
INK,SOFT,GOLD,GOLDT,WINE='#26332b','#55594d','#be9e64','#d9c08c','#6b1f2a'
SE="'Cormorant Garamond',Cormorant,Georgia,'Times New Roman',serif"
SA="Jost,'Century Gothic','Helvetica Neue',Helvetica,Arial,sans-serif"
CODE='NAVIDAD20'
DESC=20
# formato, clave, precio en Shopify, tazas de 2 g, para quien es. Cambiar un precio aqui cambia todos los correos.
BASE=[('30 g','30',14.90,15,'Para descubrirlo'),('100 g','100',19.90,50,'Para tu taza diaria'),('250 g','250',32.90,125,'Para compartir en casa'),('500 g','500',64.90,250,'Para tazas, lattes y recetas'),('1 kg','1-kg',119.90,500,'Para quien lo toma a todas horas')]
eur=lambda v:f'{v+1e-9:.2f}'.replace('.',',')
cut=lambda v:round(v*(100-DESC)/100+1e-9,2)
FMT=[(n,k,eur(v),eur(cut(v)),str(t),eur(cut(v)/t),eur(v/t),use) for n,k,v,t,use in BASE]
MIN=FMT[0][3]
HANDLE='/products/matcha-premium-%s'
e=html.escape
class Mail:
    def __init__(s,key,plat): s.key,s.plat=key,plat
    def u(s,path,where,code=None,anchor=''):
        q=[path.split('?')[1]] if '?' in path else []
        if code: q.append('codigo='+code)
        q+=['utm_source='+s.plat,'utm_medium=email','utm_campaign=navidad-2026','utm_content='+s.key+'_'+where]
        return WEB+path.split('?')[0]+'?'+'&'.join(q)+('#'+anchor if anchor else '')
    def buy(s,where,code=CODE): return s.u('/?view=kc-formatos',where,code,'premium')
    def fmt(s,g,code=CODE): return s.u(HANDLE%(g if g=='1-kg' else g+'-g'),'formato-'+g.replace('1-kg','1000'),code)
def bg(c): return f'background-color:{c};background-image:linear-gradient({c},{c})'
def img(f,alt,w,h,cls='full',st=''): return f'<img src="{CDN}{f}" width="{w}" height="{h}" alt="{e(alt)}" class="{cls}" style="display:block;width:{w}px;max-width:100%;height:auto;border:0;{st}">'
def a(u,inner,st='text-decoration:none'): return f'<a href="{e(u)}" target="_blank" style="{st}">{inner}</a>'
def btn(u,t,fill=GREEN,fg=IVORY,line=None,al='center'):
    line=line or fill
    return f'<table role="presentation" cellpadding="0" cellspacing="0" border="0"{" align="+chr(34)+"center"+chr(34) if al=="center" else ""} class="btn"><tr><td align="center" bgcolor="{fill}" style="{bg(fill)};border:1px solid {line};mso-padding-alt:17px 34px"><a href="{e(u)}" target="_blank" style="display:inline-block;padding:17px 34px;font:500 15px/20px {SA};letter-spacing:1.6px;color:{fg};text-decoration:none">{t}</a></td></tr></table>'
def h(t,size=42,c=INK,tag='h2',al='left',m='0',cls='h2'): return f'<{tag} class="{cls}" style="margin:{m};font:400 {size}px/{round(size*1.08)}px {SE};font-variant-numeric:lining-nums;color:{c};text-align:{al};mso-line-height-rule:exactly">{t}</{tag}>'
def p(t,c=INK,al='left',m='0',s=17,l=27): return f'<p style="margin:{m};font:400 {s}px/{l}px {SA};color:{c};text-align:{al}">{t}</p>'
def eye(t,c=GOLD,al='left',m='0 0 14px'): return p(t,c,al,m,16,22)
def row(inner,c,pad='0',cls='',al='left'): return f'<tr><td class="{cls}" align="{al}" bgcolor="{c}" style="{bg(c)};padding:{pad}">{inner}</td></tr>\n'
def star(kind): return f'<img src="{CDN}estrella-{kind}.png" width="200" height="20" alt="" style="display:block;margin:0 auto;border:0">'
def cols(pic,txt,c,right=False,pw=320,tpad='32px 36px'):
    d=' dir="rtl"' if right else ''
    return f'<tr><td bgcolor="{c}" style="{bg(c)}"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"{d}><tr><td class="st" dir="ltr" width="{pw}" valign="{"top" if pw==280 else "middle"}" style="width:{pw}px;font-size:0;line-height:0">{pic}</td><td class="st pad" dir="ltr" valign="middle" style="padding:{tpad}">{txt}</td></tr></table></td></tr>\n'

# ---------- bloques ----------
def head(m,tag='Edición de Navidad'):
    return row(a(m.u('/','logo'),img('kohi-cha-sello.png','KOHI & CHA',116,105,'','margin:0 auto'))+p(tag,'#7d6334','center','12px 0 0',16,22),IVORY,'26px 24px 22px'), 'KOHI & CHA\n'+tag+'\n'
def chip(c=INK,line='#a88548',al='center'): return f'<table role="presentation" cellpadding="0" cellspacing="0" border="0"{" align="+chr(34)+"center"+chr(34) if al=="center" else ""}><tr><td align="center" style="border:1px solid {line};padding:11px 26px;font:500 19px/24px {SA};letter-spacing:3px;color:{c}">{CODE}</td></tr></table>'
def hero(m,title,sub,cta,url,offer=True,alt='Tres tarros de Matcha Premium de KOHI & CHA junto a ramas de abeto, luces y paquetes de regalo',name='Christmas Matcha Days'):
    x=h(title,60,IVORY,'h1','center',cls='h1')+p(sub,'#e6e2d3','center','20px 0 0',18,28)
    if offer:
        x+=p(name,GOLDT,'center','30px 0 12px',19,26)+f'<img src="{CDN}menos-20-verde.png" width="320" height="122" alt="&minus;20 %" class="num" style="display:block;margin:0 auto;max-width:100%;height:auto;border:0;font:400 100px/120px {SE};color:{IVORY};text-align:center">'
        x+=p('en tu primera compra de Matcha Premium',IVORY,'center','16px 0 20px',18,28)+chip(IVORY,GOLD)
    x+='<div style="height:26px;line-height:26px">&nbsp;</div>'+btn(url,cta,GOLDT,GREEN)
    if offer: x+=p('Escribe el código al pagar.<br>Hasta el 31 de enero de 2027.','#d5d6c8','center','18px 0 0',15,23)
    x=row(x,GREEN,'50px 44px 20px','pad')+row(a(url.replace('_hero','_hero-foto'),img('hero-tarros-navidad.jpg',alt,640,565)),SAND)
    o=f'{name.upper()}\n-20 % en tu primera compra de Matcha Premium\nCódigo: {CODE}. Escríbelo al pagar. Hasta el 31 de enero de 2027.\n\n' if offer else ''
    return x, f'{strip(title).upper()}\n\n{strip(sub)}\n\n{o}{cta}: {url}\n'
def heroB(m,url):
    x=row(h('Regala calma.<br><em>Regala KOHI&nbsp;&amp;&nbsp;CHA.</em>',58,INK,'h1','center',cls='h1'),IVORY,'34px 30px 0','pad')
    x+=row(a(url.replace('_hero','_hero-foto'),img('hero-b-tarros-luz.jpg','Tres tarros de Matcha Premium de KOHI & CHA sobre mármol claro, con cinta burdeos y paquetes de regalo',640,470)),IVORY)
    t='En tu primera compra de Matcha Premium, en los cinco formatos.'
    left=f'<img src="{CDN}menos-20-verde.png" width="250" height="95" alt="&minus;20 %" class="num" style="display:block;max-width:100%;height:auto;border:0;font:400 90px/100px {SE};color:{IVORY}">'
    x+=cols(f'<div class="numbox" style="padding:40px 0 40px 40px">{left}</div>',eye('Christmas Matcha Days',GOLDT)+p(t,IVORY,m='0 0 20px')+btn(url,'ELEGIR MI FORMATO',GOLDT,GREEN,al='left')+p(f'Código {CODE}. Hasta el 31 de enero.','#d5d6c8',m='16px 0 0',s=15,l=22),GREEN,tpad='36px 32px 38px 16px')
    return x, f'REGALA CALMA. REGALA KOHI & CHA.\n\nCHRISTMAS MATCHA DAYS\n-20 % {t[0].lower()+t[1:]}\nCódigo {CODE}. Hasta el 31 de enero.\n\nELEGIR MI FORMATO: {url}\n'
def buybtn(u,n): return f'<table role="presentation" align="right" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" bgcolor="{GREEN}" style="{bg(GREEN)};mso-padding-alt:11px 18px"><a href="{e(u)}" target="_blank" class="bb" style="display:inline-block;padding:11px 18px;font:500 15px/22px {SA};color:{IVORY};text-decoration:none;white-space:nowrap">Comprar {n.replace(" ","&nbsp;")}</a></td></tr></table>'
def formats(m,title='Descubre tu formato ideal',intro='El mismo matcha, en cinco tamaños. Con 2 g por taza, elige según las veces que piensas volver a él.',code=CODE,only=None):
    x=cols('<div class="hm">'+a(m.buy('polvo',code),img('polvo-matcha.jpg','Matcha en polvo con una cuchara de bambú',280,280))+'</div>',h(title,42)+p(intro,SOFT,m='16px 0 0'),IVORY,True,280,'40px 28px 36px 40px')
    rows='';t=f'{title.upper()}\n{intro}\n\n'
    for n,g,full,cut,cups,per,perfull,use in FMT:
        if only and g not in only: continue
        u=m.fmt(g,code)
        price,line=(cut,f'{full} € sin código') if code else (full,f'{perfull} € por taza')
        info=f'{cups} tazas<br>{per} € por taza' if code else f'{cups} tazas'
        rows+=f'<tr><td class="fz" width="118" valign="middle" style="width:118px;border-top:1px solid #d8cdb8;padding:20px 0;font:400 38px/42px {SE};font-variant-numeric:lining-nums;font-feature-settings:&quot;lnum&quot;;color:{INK};white-space:nowrap">{a(u,n,f"color:{INK};text-decoration:none")}</td><td valign="middle" style="border-top:1px solid #d8cdb8;padding:20px 10px"><p style="margin:0;font:500 17px/24px {SA};color:{INK}">{use}</p><p style="margin:2px 0 0;font:400 15px/22px {SA};color:{SOFT}">{info}</p></td><td align="right" valign="middle" style="border-top:1px solid #d8cdb8;padding:20px 0;white-space:nowrap"><p style="margin:0;font:500 21px/26px {SA};color:{INK}">{price}&nbsp;€</p><p style="margin:2px 0 10px;font:400 14px/20px {SA};color:{SOFT}">{line}</p>{buybtn(u,n)}</td></tr>'
        t+=f'- {n}. {use}. {info.replace('<br>',', ')}. {price} €{" con "+CODE+" ("+full+" € sin código)" if code else ""}\n  {u}\n'
    note=f'Precios con IVA{" y el código "+CODE+" aplicado, en tu primera compra" if code else ""}. Envío a España, 6,99 €. Gratis en pedidos desde 55 €.'
    x+=row(f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">{rows}<tr><td colspan="3" style="border-top:1px solid #d8cdb8;padding:18px 0 0">{p(note,SOFT,s=15,l=23)}</td></tr></table>',IVORY,'0 40px 60px','pad2')
    return x,t+note+'\n'
WHY=[('Un solo ingrediente','Té verde matcha, 100 %. Nada más.'),('Equilibrado','Para tomarlo solo, con leche o en la cocina.'),('Rinde mucho','Con 2 g por taza, 100 g dan para unas 50 tazas.')]
def why(m):
    li=''.join(f'<p style="margin:22px 0 0;font:500 18px/26px {SA};color:{INK}">{k}</p>'+p(v,SOFT,m='2px 0 0',s=16,l=25) for k,v in WHY)
    x=cols(f'<div class="arch" style="padding:52px 0 52px 32px">{img("navidad-en-la-ciudad.jpg","Una mujer sonríe con un matcha latte con hielo en una calle decorada para Navidad",260,355,"archi")}</div>',h('Por qué este&nbsp;matcha',40)+li,IVORY,False,292,'44px 36px 44px 32px')
    return x,'POR QUÉ ESTE MATCHA\n'+'\n'.join(f'- {k}. {v}' for k,v in WHY)+'\n'
def experience(m,full=True):
    r,c=m.u('/?view=kc-recetas','recetas'),m.u('/?view=kc-ritual','preparar')
    ln=f'font:500 17px/26px {SA};color:#28533c;text-decoration:underline'
    x=''
    if full:
        x+=row(img('ritual-batir.jpg','Unas manos baten matcha en un cuenco de cerámica, junto a un batidor de bambú',640,487),SAGE)
        x+=row(h('Una experiencia,<br><em>no solo una bebida.</em>',50,INK,al='center')+p('Hay gestos pequeños que cambian una tarde. Abrir el tarro. Batir despacio. Sentarse con el cuenco caliente entre las manos.',INK,'center','20px 0 0',18,29),SAGE,'52px 64px 56px','pad')
    x+=cols(img('pausa-ventana.jpg','Una persona bebe matcha sentada junto a la ventana',320,480),h('Unos minutos<br>solo tuyos',38)+p('Agua caliente, un batidor y nada más que hacer. El matcha pide poco y, a cambio, te da una pausa de verdad.',m='16px 0 18px')+a(c,'Cómo prepararlo',ln),SAGE)
    x+=cols(img('latte.gif','Matcha vertido sobre leche con hielo en un vaso',320,384),h('Caliente,<br>o con hielo',38)+p('Solo, para notar todo su sabor. O con leche fría, cuando la casa está llena y la sobremesa se alarga.',m='16px 0 18px')+a(r,'Ver recetas',ln),SAGE,True)
    t=('UNA EXPERIENCIA, NO SOLO UNA BEBIDA\nHay gestos pequeños que cambian una tarde. Abrir el tarro. Batir despacio. Sentarse con el cuenco caliente entre las manos.\n\n' if full else '')+f'Unos minutos solo tuyos\nCómo prepararlo: {c}\n\nCaliente, o con hielo\nVer recetas: {r}\n'
    return x,t
def steps(m):
    c=m.u('/?view=kc-ritual','preparar')
    S=[('Mide','2 g de matcha, una cucharadita rasa. Tamízalo si puedes.'),('Añade agua','Unos 60 ml, entre 70 y 80 °C. Que no llegue a hervir.'),('Bate','En zigzag y con la muñeca suelta, hasta que haga espuma fina.')]
    x=row(img('ritual-batir.jpg','Unas manos baten matcha en un cuenco de cerámica, junto a un batidor de bambú',640,487),SAGE)
    b=''.join(f'<tr><td class="fz" width="200" valign="top" style="width:200px;border-top:1px solid #b9bfa6;padding:18px 0;font:400 30px/34px {SE};color:{INK}">{k}</td><td valign="top" style="border-top:1px solid #b9bfa6;padding:20px 0 18px 10px;font:400 17px/26px {SA};color:{INK}">{v}</td></tr>' for k,v in S)
    x+=row(h('Tu primera taza,<br><em>en tres gestos.</em>',50)+f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:30px 0 24px">{b}</table>'+a(c,'Ver la guía completa',f'font:500 17px/26px {SA};color:#28533c;text-decoration:underline'),SAGE,'52px 40px 56px','pad')
    return x,'TU PRIMERA TAZA, EN TRES GESTOS\n'+'\n'.join(f'- {k}: {v}' for k,v in S)+f'\nVer la guía completa: {c}\n'
def close(m,title,cta,url,sub='Envío a España, 6,99 €.<br>Gratis en pedidos desde 55 €.'):
    x=row(a(url.replace('_cierre','_cierre-foto'),img('cierre-tarro.jpg','Tarros de Matcha Premium de KOHI & CHA con luces de Navidad al fondo',640,457)),GREEN)
    x+=row(h(title,46,IVORY,al='center')+'<div style="height:30px;line-height:30px">&nbsp;</div>'+btn(url,cta,GOLDT,GREEN)+p(sub,'#d5d6c8','center','22px 0 44px',15,23)+star('verde'),GREEN,'26px 52px 44px','pad')
    return x,f'{strip(title)}\n\n{cta}: {url}\n{strip(sub)}\n'
def note(m,ttl,t,url,cta):
    x=row(h(ttl,46,INK,al='center')+p(t,INK,'center','18px 0 28px',18,29)+btn(url,cta),SAND,'40px 60px 60px','pad')
    return x,f'{strip(ttl)}\n{strip(t)}\n{cta}: {url}\n'
TERMS={'20':'Un 20 % de descuento con el código NAVIDAD20 en KOHI & CHA Matcha Premium (30 g, 100 g, 250 g, 500 g y 1 kg), en la primera compra de cada cliente particular. Un uso por cliente. Válido hasta el 31 de enero de 2027 a las 23:59, hora peninsular. No se aplica a otros productos, packs, suscripciones ni tarifas profesionales, y no se acumula con regalos, 3x2 ni otras promociones. No descuenta los gastos de envío.'}
def foot(m,terms):
    L=[('Tienda',m.u('/?view=kc-catalogo','pie-tienda')),('Matcha Premium',m.u('/?view=kc-formatos','pie-formatos',anchor='premium')),('Recetas',m.u('/?view=kc-recetas','pie-recetas')),('El ritual',m.u('/?view=kc-ritual','pie-ritual')),('Contacto',m.u('/pages/contact','pie-contacto'))]
    ls=f'color:#e6e2d3;text-decoration:underline;font:400 16px/30px {SA}'
    promo,priv=m.u('/?view=kc-legal-promociones','pie-condiciones'),m.u('/?view=kc-legal-privacidad','pie-privacidad')
    if m.plat=='shopify': baja,ver,track='{{ unsubscribe_url }}','','{{ open_tracking }}'
    else: baja,ver,track='*|UNSUBSCRIBE_URL|*','*|BROWSER_VIEW|*',''
    q=f'color:#c9ccbd;text-decoration:underline'
    small=lambda t,mm='0 0 14px':p(t,'#c9ccbd','left',mm,14,22)
    t=' '.join(TERMS[k] for k in terms)
    x=row('<p style="margin:0 0 22px;text-align:left">'+' &nbsp;&nbsp; '.join(a(u,n.replace(' ','&nbsp;'),ls) for n,u in L)+'</p>'
      +(small(f'{e(t)} {a(promo,"Condiciones de las promociones",q)}.') if t else '')
      +small('Recibes este correo porque te suscribiste a las novedades de KOHI &amp; CHA. '+'<br>'+a(baja,'Darme&nbsp;de&nbsp;baja',q)+' &nbsp; '+a(priv,'Privacidad',q)+(' &nbsp; '+a(ver,'Ver&nbsp;en&nbsp;el&nbsp;navegador',q) if ver else ''))
      +small(f'KOHI &amp; CHA. {a("mailto:kohiycha.tienda@gmail.com","kohiycha.tienda@gmail.com",q)}','0'),'#13241b','34px 40px 40px','pad')
    return x+track, ' | '.join(n for n,_ in L)+'\n'+'\n'.join(f'{n}: {u}' for n,u in L)+f'\n\n{t}\n{"Condiciones: "+promo if t else ""}\n\nRecibes este correo porque te suscribiste a las novedades de KOHI & CHA.\nDarme de baja: {baja}\nPrivacidad: {priv}\nKOHI & CHA. kohiycha.tienda@gmail.com\n'
def strip(t): return html.unescape(re.sub(r'<[^>]+>','',t.replace('<br>',' ')))

CL='Esta Navidad, descubre una nueva&nbsp;forma de disfrutar&nbsp;del&nbsp;matcha.'
MAILS=[
('01-principal','a','Esta Navidad, tu Matcha Premium con un 20 %',f'Cinco formatos, desde {MIN} € con el código NAVIDAD20.',lambda m:[head(m),hero(m,'Esta Navidad, regálate un&nbsp;momento.','Descubre el ritual KOHI &amp; CHA y convierte tus pequeñas pausas en algo extraordinario.','ELEGIR MI FORMATO',m.buy('hero')),formats(m),why(m),experience(m),close(m,CL,'COMPRAR MATCHA PREMIUM',m.buy('cierre')),foot(m,['20'])]),
('02-variante-b','b','Esta Navidad, tu Matcha Premium con un 20 %',f'Cinco formatos, desde {MIN} € con el código NAVIDAD20.',lambda m:[head(m),heroB(m,m.buy('hero')),formats(m),why(m),experience(m),close(m,CL,'COMPRAR MATCHA PREMIUM',m.buy('cierre')),foot(m,['20'])]),
('03-clientes','clientes','Tú ya conoces el ritual','Esta Navidad, compártelo con alguien.',lambda m:[head(m),hero(m,'Tú ya conoces el ritual. Compártelo.','Hay regalos que se guardan y regalos que se repiten cada mañana.','ELEGIR UN REGALO',m.buy('hero',None),False),formats(m,'Para regalar, o&nbsp;para&nbsp;reponer','El mismo matcha que ya tienes en casa, en cinco tamaños.',None),note(m,'Un 20 % para quien aún no&nbsp;lo&nbsp;ha&nbsp;probado',f'¿Alguien siempre te pregunta por tu matcha? Pásale el código <b style="font-weight:500">{CODE}</b>. Tendrá un 20 % en su primera compra de Matcha Premium, hasta el 31 de enero.',m.buy('codigo',None),'VER MATCHA PREMIUM'),experience(m,False),close(m,'Que esta Navidad no&nbsp;falte&nbsp;en&nbsp;tu&nbsp;cocina.','COMPRAR MATCHA PREMIUM',m.buy('cierre',None)),foot(m,['20'])]),
('04-nuevos','nuevos','Tu primer matcha, con un 20 %','Te contamos por qué formato empezar y cómo prepararlo.',lambda m:[head(m),hero(m,'Tu primer matcha empieza en&nbsp;Navidad.','Té verde molido muy fino, que se bate con agua y se bebe entero. Así de sencillo es empezar.','EMPEZAR MI RITUAL',m.buy('hero')),formats(m,'¿Por cuál empiezo?',f'Con 30 g tienes para 15 tazas y descubres si es lo tuyo. Si ya sabes que lo tomarás a diario, con 100 g cada taza te sale a {FMT[1][5]} €.',only=('30','100','250')),steps(m),why(m),close(m,'Tu primer ritual te&nbsp;está&nbsp;esperando.','ELEGIR MI MATCHA',m.buy('cierre')),foot(m,['20'])]),
('05-seguimiento','seguimiento','¿Te ayudamos a elegir tu matcha?','Tu 20 % sigue disponible hasta el 31 de enero.',lambda m:[head(m,'Matcha Premium'),(row(a(m.buy('hero-foto'),img('cuaderno-vela.jpg','Cuenco de matcha junto a un cuaderno abierto y una vela',640,438)),IVORY)+row(h('Tu 20 % sigue aquí, <em>sin&nbsp;prisa.</em>',52,INK,'h1','center',cls='h1')+p('Quizá solo te faltaba saber qué tamaño elegir. Aquí tienes la respuesta corta: 30 g para probar, 100 g para cada día y 250 g si en casa sois varios.',INK,'center','20px 0 28px',18,29)+btn(m.buy('hero'),'USAR MI 20 %')+p(f'Código {CODE}, en tu primera compra. Hasta el 31 de enero de 2027.',SOFT,'center','18px 0 0',15,23),IVORY,'48px 56px 50px','pad'),f'TU 20 % SIGUE AQUÍ, SIN PRISA\n30 g para probar, 100 g para cada día y 250 g si en casa sois varios.\nCódigo {CODE}, en tu primera compra. Hasta el 31 de enero de 2027.\nUSAR MI 20 %: {m.buy("hero")}\n'),formats(m,'La respuesta corta','Precio con tu código y lo que cuesta cada taza de 2 g.',only=('30','100','250')),experience(m,False),close(m,'Cuando te apetezca, tu momento está listo.','COMPRAR MATCHA PREMIUM',m.buy('cierre')),foot(m,['20'])]),
('06-reyes','reyes','Estos Reyes, regala un ritual',f'Matcha Premium desde {MIN} € con tu 20 % de primera compra.',lambda m:[head(m,'Edición de Reyes'),hero(m,'Estos Reyes, regálate un&nbsp;momento.','Descubre el ritual KOHI &amp; CHA y convierte tus pequeñas pausas en algo extraordinario.','ELEGIR MI FORMATO',m.buy('hero'),name='Días de Matcha'),formats(m),why(m),experience(m),close(m,CL.replace('Esta Navidad','Este año'),'COMPRAR MATCHA PREMIUM',m.buy('cierre')),foot(m,['20'])]),
]
CSS='''body,table,td,a{-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%}table,td{mso-table-lspace:0;mso-table-rspace:0;border-collapse:collapse}img{-ms-interpolation-mode:bicubic}body{margin:0!important;padding:0!important;width:100%!important}a[x-apple-data-detectors]{color:inherit!important;text-decoration:none!important}
@media only screen and (max-width:639px){.wrap{width:100%!important}.full,.full img{width:100%!important;height:auto!important}.st{display:block!important;width:100%!important;box-sizing:border-box!important}.pad{padding-left:24px!important;padding-right:24px!important}.pad2{padding-left:24px!important;padding-right:24px!important}.h1{font-size:42px!important;line-height:46px!important}.h2{font-size:38px!important;line-height:42px!important}.st.pad{padding-top:32px!important;padding-bottom:44px!important}.arch{padding:44px 24px 0!important}.archi{width:240px!important;margin:0 auto!important}.fz{width:80px!important;font-size:30px!important}.bb{padding:11px 12px!important}.hm{display:none!important}.num{width:300px!important;height:auto!important}.numbox .num{width:250px!important}.numbox{padding:36px 24px 0!important}}'''
def doc(subj,pre,body,track=''):
    pad='&#847;&zwnj;&nbsp;'*70
    return f'''<!DOCTYPE html>
<html lang="es" xmlns="http://www.w3.org/1999/xhtml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="format-detection" content="telephone=no,date=no,address=no,email=no">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light only">
<title>{e(subj)}</title>
<!--[if mso]><xml><o:OfficeDocumentSettings><o:AllowPNG/><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml><style>h1,h2,p.h3{{font-family:Georgia,serif!important}}p,td,a{{font-family:Arial,sans-serif}}</style><![endif]-->
<!--[if !mso]><!--><link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400&amp;family=Jost:wght@400;500&amp;display=swap" rel="stylesheet"><!--<![endif]-->
<style>{CSS}</style>
</head>
<body style="margin:0;padding:0;background-color:#efe9dd">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:#faf7f0">{e(pre)}{pad}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#efe9dd"><tr><td align="center">
<table role="presentation" class="wrap" width="640" cellpadding="0" cellspacing="0" border="0" style="width:640px;max-width:640px;margin:0 auto">
{body}</table>
</td></tr></table>
{track}
</body>
</html>
'''
if __name__=='__main__':
    for plat,folder in (('shopify','html-shopify'),('acumbamail','html-acumbamail')):
        os.makedirs(f'{OUT}/{folder}',exist_ok=True); os.makedirs(f'{OUT}/texto-plano-{plat}',exist_ok=True)
        for name,key,subj,pre,make in MAILS:
            m=Mail(key,plat); B=make(m); tr='{{ open_tracking }}' if plat=='shopify' else ''
            body=re.sub(r'(?<=\d) (?=[€%])','&nbsp;',''.join(b[0] for b in B).replace('{{ open_tracking }}',''))
            open(f'{OUT}/{folder}/{name}.html','w').write(doc(subj,pre,body,tr))
            open(f'{OUT}/texto-plano-{plat}/{name}.txt','w').write(f'Asunto: {subj}\nPreencabezado: {pre}\n\n'+'\n----------\n\n'.join(b[1] for b in B))
