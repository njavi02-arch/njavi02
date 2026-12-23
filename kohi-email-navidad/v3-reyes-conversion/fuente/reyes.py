"""Reyes V2 e inicio de año. python3 reyes.py SALIDA [URL_BASE_IMAGENES]. Usa build.py (misma carpeta) para estilos y bloques comunes."""
import os, re
from urllib.parse import quote
import build as B
from build import *

# Javi decidió el 23-12-2026 sacar el 1 kg del 20 %. NAVIDAD20 tiene que coincidir en Shopify antes de enviar.
KILO_CON_DTO=False
REC='100'                      # formato recomendado
CAMP={'reyes':'reyes-2027','enero':'enero-2027'}
# Fotos reales de envases. Solo existe la de 30 g: al tener otra, añadir aquí su archivo (330x470) y aparece en la tabla.
FOTO={'30':'tarro-30.jpg'}

class Mail3(B.Mail):
    """Los enlaces con código usan el enlace nativo de Shopify: /discount/CODIGO?redirect=<ruta codificada>."""
    def u(s,path,where,code=None,anchor=''):
        q=[path.split('?')[1]] if '?' in path else []
        if code: q.append('codigo='+code)
        q+=['utm_source='+s.plat,'utm_medium=email','utm_campaign='+CAMP[s.key],'utm_content='+s.key+'_'+where]
        dest=path.split('?')[0]+'?'+'&'.join(q)
        return f'{WEB}/discount/{code}?redirect={quote(dest,safe="")}' if code else WEB+dest+('#'+anchor if anchor else '')
    def buy(s,where): return s.u('/?view=kc-formatos',where,CODE)
    def fmt(s,g,where='tabla'): return s.u(HANDLE%(g if g=='1-kg' else g+'-g'),f'{where}-'+g.replace('1-kg','1000'),None if g=='1-kg' and not KILO_CON_DTO else CODE)

F={k:dict(n=n,full=v,cut=v if k=='1-kg' and not KILO_CON_DTO else cut(v),cups=t) for n,k,v,t,_ in BASE}
WHICH='En los cinco formatos' if KILO_CON_DTO else 'En 30, 100, 250 y 500 g'
E_=lambda v:eur(v)+'&nbsp;€'
R,T=F[REC],F['30']
assert abs(R['cut']-T['cut']-4)<.001 and R['cups']-T['cups']==35, 'Revisar el texto de la recomendación: ha cambiado un precio'
KG=lambda f:f['cut']/f['cups']*50   # precio por 100 g (2 g por taza)
sp=lambda n:f'<div style="height:{n}px;line-height:{n}px;font-size:1px">&nbsp;</div>'
LN=f'font:500 17px/26px {SA};color:#28533c;text-decoration:underline'

def head3(m,tag):
    x=f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="left" width="110">{a(m.u("/","logo"),img("kohi-cha-sello.png","KOHI & CHA",84,76,""))}</td><td align="right" valign="middle" style="font:400 16px/22px {SA};color:#7d6334">{tag}</td></tr></table>'
    return row(x,IVORY,'14px 40px','pad2'),f'KOHI & CHA\n{tag}\n'

def hero3(m,title,sub,photo,alt,h_,dark=True):
    c,fg,mute,g2=(GREEN,IVORY,'#e6e2d3',GOLDT) if dark else (SAND,INK,INK,'#7d6334')
    n='menos-20-verde.png' if dark else 'menos-20.png'
    offer=f'''<table role="presentation" align="center" cellpadding="0" cellspacing="0" border="0"><tr><td valign="middle" class="n3p" style="padding:0 22px 0 0"><img src="{CDN}{n}" width="286" height="109" alt="&minus;20 %" class="n3" style="display:block;width:286px;height:auto;border:0;font:400 90px/109px {SE};color:{fg}"></td><td valign="middle" class="o3" style="border-left:1px solid {GOLD};padding:6px 0 6px 22px;font:400 18px/27px {SA};color:{fg};text-align:left">en tu primera compra<br>de Matcha&nbsp;Premium<br><span style="color:{g2}">desde {E_(T['cut'])}</span></td></tr></table>'''
    u=m.buy('hero')
    b=btn(u,'ELEGIR MI FORMATO',GOLDT if dark else GREEN,GREEN if dark else IVORY)
    x=h(title,72,fg,'h1','center',cls='h1 hx')+p(sub,mute,'center','20px 0 30px',18,28)+offer+sp(30)+b
    x+=p(f'El 20 % se aplica al entrar desde este botón, o con el código <b style="font-weight:500;letter-spacing:1px;color:{g2}">{CODE}</b>.<br>{WHICH}, hasta&nbsp;el&nbsp;31&nbsp;de&nbsp;enero.','#d5d6c8' if dark else SOFT,'center','18px 0 0',15,23)
    x=row(x,c,'50px 40px 10px','pad')+row(a(m.buy('hero-foto'),img(photo,alt,640,h_)),SAND if dark else IVORY)
    return x,f'{strip(title).upper()}\n\n{strip(sub)}\n\n-20 % en tu primera compra de Matcha Premium, desde {eur(T["cut"])} €\nELEGIR MI FORMATO: {u}\nEl 20 % se aplica al entrar desde este enlace. También con el código {CODE}. {WHICH}, hasta el 31 de enero de 2027.\n'

def featured(m):
    u,u30=m.fmt(REC,'recomendado'),m.fmt('30','probar')
    t=eye('Recomendado para empezar','#7d6334',m='0 0 10px')+h('100 gramos.<br>50 tazas.',46)
    t+=p('Por 4&nbsp;€ más que el de 30&nbsp;g, tienes 35 tazas más. Una al día, durante 50 días.',SOFT,m='14px 0 20px')
    t+=f'<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td valign="middle" class="fp" style="font:400 56px/56px {SE};font-variant-numeric:lining-nums;font-feature-settings:&quot;lnum&quot;;color:{INK};white-space:nowrap;padding:0 16px 0 0">{E_(R["cut"])}</td><td valign="middle" class="fl" style="font:400 15px/21px {SA};color:{SOFT};white-space:nowrap">con tu 20&nbsp;%<br>En tienda, {E_(R["full"])}</td></tr></table>'
    t+=p(f'{E_(R["cut"]/R["cups"])} por taza',INK,m='8px 0 22px',s=17,l=24)+btn(u,'COMPRAR 100&nbsp;G',al='left')
    x=cols(a(m.fmt(REC,'recomendado-foto'),img('polvo-matcha.jpg','Matcha en polvo muy fino, de color verde intenso, con una cuchara de bambú',300,300,'full sq')),t,SAND,True,300,'44px 20px 44px 40px').replace('valign="middle" style="width:300px','valign="middle" style="width:300px')
    s=f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td width="84" valign="middle">{a(m.fmt("30","probar-foto"),img("tarro-30.jpg","Tarro de Matcha Premium de KOHI & CHA de 30 g",66,94,""))}</td><td valign="middle" style="padding:0 0 0 12px"><p style="margin:0;font:400 25px/29px {SE};color:{INK}">¿Prefieres probarlo antes?</p>'+p(f'El tarro de 30&nbsp;g da para {T["cups"]} tazas y cuesta {E_(T["cut"])} con tu 20&nbsp;%. {a(u30,"Comprar&nbsp;30&nbsp;g","color:#28533c;font-weight:500;text-decoration:underline")}',SOFT,m='4px 0 0',s=16,l=25)+'</td></tr></table>'
    x+=row(s,SAND2,'22px 40px','pad2')
    return x,f'RECOMENDADO PARA EMPEZAR: 100 G, 50 TAZAS\nPor 4 € más que el de 30 g, tienes 35 tazas más. Una al día, durante 50 días.\n{eur(R["cut"])} € con tu 20 %. En tienda, {eur(R["full"])} €. {eur(R["cut"]/R["cups"])} € por taza.\nCOMPRAR 100 G: {u}\n\n¿Prefieres probarlo antes?\nEl tarro de 30 g da para {T["cups"]} tazas y cuesta {eur(T["cut"])} € con tu 20 %.\nComprar 30 g: {u30}\n'

def table(m):
    th=lambda t,al='left',cl='':f'<td class="{cl}" align="{al}" valign="bottom" style="padding:0 0 10px {"12px" if cl else "0"};font:400 14px/19px {SA};color:{SOFT}">{t}</td>'
    rows=f'<tr>{th("Formato","left","t3a",)}{th("Por taza")}{th("Con tu 20&nbsp;%")}<td></td></tr>'; low=min(f['cut']/f['cups'] for f in F.values()); t=f'CADA TAZA, DESDE {eur(low)} €\n'
    big=f'font:400 32px/34px {SE};font-variant-numeric:lining-nums;font-feature-settings:&quot;lnum&quot;;color:{INK};white-space:nowrap'
    sm=f'font:400 14px/20px {SA};color:{SOFT};white-space:nowrap'
    for k,f in F.items():
        u=m.fmt(k); hi=k==REC; c=SAND2 if hi else IVORY; dto=f['cut']<f['full']
        td=lambda inner,cl='',al='left',pd='14px 0':f'<td class="{cl}" align="{al}" valign="middle" bgcolor="{c}" style="{bg(c)};border-top:1px solid #d8cdb8;padding:{pd}">{inner}</td>'
        ship=' <span style="white-space:nowrap">Envío gratis</span>' if f['cut']>=55 else ''
        price=f'<div class="t3p" style="font:500 20px/26px {SA};color:{INK};white-space:nowrap">{E_(f["cut"])}</div><div class="t3s" style="{sm}">'+(f'En tienda, {E_(f["full"])}' if dto else 'Sin descuento')+'</div>'
        b=f'<table role="presentation" align="right" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" bgcolor="{GREEN}" style="{bg(GREEN)};mso-padding-alt:12px 18px"><a href="{e(u)}" target="_blank" class="t3b" aria-label="Comprar {f["n"]}" style="display:inline-block;padding:12px 18px;font:500 15px/20px {SA};color:{IVORY};text-decoration:none">Comprar</a></td></tr></table>'
        rows+='<tr>'+td(f'<div class="t3n" style="{big}">{f["n"].replace(" ","&nbsp;")}</div><div style="{sm}" class="t3s">{f["cups"]} tazas</div>','t3a',pd='14px 0 14px 12px')+td(f'<div class="t3n" style="{big}">{E_(f["cut"]/f["cups"])}</div><div class="t3s" style="{sm}">{"Recomendado" if hi else ship.strip()}</div>')+td(price)+td(b,'t3c','right','14px 12px 14px 0')+'</tr>'
        t+=f'- {f["n"]}, {f["cups"]} tazas: {eur(f["cut"]/f["cups"])} € por taza. {eur(f["cut"])} €'+(f' con tu 20 % (en tienda, {eur(f["full"])} €)' if dto else ' (sin descuento)')+('. Recomendado' if hi else '')+('. Envío gratis' if ship else '')+f'\n  {u}\n'
    combo=F['500']['cut']+R['cut']; assert combo>=55
    n1='Envío a Península y Baleares, 6,99&nbsp;€. Gratis desde 55&nbsp;€, con el descuento ya aplicado.'
    n2=f'Un ejemplo: 500&nbsp;g y 100&nbsp;g juntos son {E_(combo)}, con envío gratis.'
    n3='Precios con IVA, en tu primera compra. Tazas de 2&nbsp;g. Cada 100&nbsp;g salen a '+'; '.join(f'{E_(KG(f))} ({f["n"].replace(" ","&nbsp;")})' for f in F.values())+'.'
    x=row(h(f'Cada taza, desde&nbsp;{E_(low)}',46)+p('El mismo matcha en cinco tamaños. Elige según las veces que piensas volver&nbsp;a&nbsp;él.',SOFT,m='14px 0 28px'),IVORY,'56px 40px 0','pad2')
    x+=row(f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">{rows}<tr><td colspan="4" style="border-top:1px solid #d8cdb8;font-size:0;line-height:0">&nbsp;</td></tr></table>',IVORY,'0 28px','t3')
    x+=row(p(f'<b style="font-weight:500">{n1}</b><br>{n2}',INK,m='14px 0 0',s=16,l=25)+p(n3,SOFT,m='12px 0 0',s=14,l=21),IVORY,'0 40px 56px','pad2')
    return x,t+strip(n1)+'\n'+strip(n2)+'\n'+strip(n3)+'\n'

WHY3=[('Un solo ingrediente','Té verde matcha, 100&nbsp;%. Nada más.'),('Tu taza, lista en minutos','2&nbsp;g de matcha, 60&nbsp;ml de agua caliente y&nbsp;a&nbsp;batir.'),('Para tomarlo a tu manera','Con agua, con leche fría o en tus recetas.'),('Sin sorpresas al pagar','El precio, el descuento y el envío, a la vista en este&nbsp;correo.')]
def why3(m,pic,alt):
    li=''.join(f'<p style="margin:18px 0 0;font:500 18px/26px {SA};color:{INK}">{k}</p>'+p(v,SOFT,m='2px 0 0',s=16,l=25) for k,v in WHY3)
    x=cols(f'<div class="arch a3" style="padding:0 0 0 40px">{img(pic,alt,250,342,"archi")}</div>',h('Fácil de querer,<br>fácil de hacer',38)+li,IVORY,False,290,'0 36px 0 30px')
    return x+row(sp(48),IVORY),'FÁCIL DE QUERER, FÁCIL DE HACER\n'+'\n'.join(f'- {k}. {strip(v)}' for k,v in WHY3)+'\n'

def exp3(m,title,txt):
    r,c=m.u('/?view=kc-recetas','recetas'),m.u('/?view=kc-ritual','preparar')
    x=row(img('ritual-batir.jpg','Unas manos baten matcha en un cuenco de cerámica, junto a un batidor de bambú',640,487),SAGE)
    x+=row(h(title,52,INK,al='center')+p(txt,INK,'center','18px 0 0',18,29),SAGE,'46px 60px 40px','pad')
    cell=lambda pic,alt,k,u,l:f'<td width="50%" valign="top" style="width:50%;padding:0 8px" align="center">{a(u.replace("utm_content="+m.key+"_","utm_content="+m.key+"_foto-"),img(pic,alt,272,326,"full"))}<p style="margin:16px 0 4px;font:400 28px/32px {SE};color:{INK}">{k}</p>{a(u,l,LN)}</td>'
    x+=row(f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>{cell("pausa-corta.jpg","Una persona bebe matcha sentada junto a la ventana","Caliente",c,"Cómo prepararlo")}{cell("latte.gif","Matcha vertido sobre leche con hielo en un vaso","Con hielo",r,"Ver recetas")}</tr></table>',SAGE,'0 32px 52px','x3')
    return x,f'{strip(title).upper()}\n{strip(txt)}\n\nCaliente. Cómo prepararlo: {c}\nCon hielo. Ver recetas: {r}\n'

def close3(m,title,pic=None):
    u=m.fmt(REC,'cierre'); v=m.buy('cierre-formatos')
    x=row(a(m.fmt(REC,'cierre-foto'),img(*pic)),GREEN) if pic else ''
    x+=row(h(title,50,IVORY,al='center')+p(f'100&nbsp;g, 50 tazas, {E_(R["cut"])} con tu 20&nbsp;%.','#e6e2d3','center','16px 0 26px',18,28)+btn(u,'COMPRAR 100&nbsp;G',GOLDT,GREEN)+p(a(v,'Ver los cinco formatos',f'color:{IVORY};font-weight:500;text-decoration:underline'),IVORY,'center','20px 0 30px',17,26)+star('verde'),GREEN,('40px' if pic else '54px')+' 44px 40px','pad')
    return x,f'{strip(title)}\n100 g, 50 tazas, {eur(R["cut"])} € con tu 20 %.\nCOMPRAR 100 G: {u}\nVer los cinco formatos: {v}\n'

B.TERMS['20']+=' Envíos solo a Península y Baleares.'
if not KILO_CON_DTO: B.TERMS['20']=B.TERMS['20'].replace('100 g, 250 g, 500 g y 1 kg','100 g, 250 g y 500 g').replace('No se aplica a otros','No se aplica al formato de 1\u00a0kg, a otros')
CSS3='@media only screen and (max-width:639px){.hx{font-size:46px!important;line-height:48px!important}.n3{width:150px!important}.n3p{padding-right:12px!important}.o3{font-size:15px!important;line-height:23px!important;padding-left:12px!important;white-space:nowrap}.t3{padding-left:12px!important;padding-right:12px!important}.t3a{padding-left:8px!important}.t3c{padding-right:8px!important}.t3n{font-size:23px!important;line-height:28px!important}.t3p{font-size:17px!important;line-height:24px!important}.t3b{padding:13px 10px!important;font-size:14px!important}.t3s{font-size:12px!important;line-height:18px!important}.a3 .archi{width:210px!important}.x3{padding-left:16px!important;padding-right:16px!important}.a3{padding:0 24px!important}.sq{height:260px!important;object-fit:cover}}@media only screen and (max-width:374px){.t3s{white-space:normal!important}.n3{width:112px!important}.o3{font-size:14px!important;white-space:normal!important}.t3b{padding:13px 8px!important;font-size:13px!important}.t3n{font-size:21px!important}.hx{font-size:40px!important;line-height:43px!important}}@media only screen and (max-width:340px){.fp{font-size:44px!important}.fl{white-space:normal!important}.t3{padding-left:4px!important;padding-right:4px!important}.t3a{padding-left:4px!important}.t3c{padding-right:4px!important}.t3n{font-size:18px!important}.t3p{font-size:14px!important}.t3s{font-size:11px!important}.t3b{padding:13px 6px!important;font-size:12px!important}}'
MAILS3=[
('reyes-v2','reyes','Estos Reyes, regálate un momento',f'Matcha Premium desde {eur(T["cut"])} € con tu 20 % de primera compra.',lambda m:[head3(m,'Edición de Reyes'),
  hero3(m,'Estos Reyes, regálate un&nbsp;momento.','Cuando se acaba el roscón y la casa se queda en&nbsp;silencio, un&nbsp;cuenco&nbsp;de&nbsp;matcha para&nbsp;ti.','hero-reyes.jpg','Tres tarros de Matcha Premium de KOHI & CHA junto a ramas de abeto, luces y una cinta burdeos',520),
  featured(m),table(m),why3(m,'navidad-en-la-ciudad.jpg','Una mujer sonríe con un matcha latte con hielo en una calle con luces'),
  exp3(m,'Una experiencia,<br><em>no solo una bebida.</em>','Abrir el tarro. Batir despacio. Sentarse con el&nbsp;cuenco&nbsp;caliente&nbsp;entre&nbsp;las&nbsp;manos.'),
  close3(m,'El último regalo de Reyes puede&nbsp;ser&nbsp;tuyo.'),foot(m,['20'])]),
('inicio-de-ano','enero','Este año, guárdate un rato',f'Matcha Premium desde {eur(T["cut"])} € con tu 20 % de primera compra.',lambda m:[head3(m,'Edición de enero'),
  hero3(m,'Este año, guárdate un&nbsp;rato.','Un cuenco caliente, unos minutos y el móvil en otra habitación. Puede&nbsp;ser&nbsp;así&nbsp;de&nbsp;sencillo.','hero-enero.jpg','Tarros de Matcha Premium de KOHI & CHA de 30 g, en filas, con luz de mañana',502,False),
  featured(m),table(m),why3(m,'lectura-en-casa.jpg','Una mujer lee en un sofá junto a la ventana, con un cuenco de matcha en la mesa'),
  exp3(m,'Empieza el año<br><em>con un gesto tuyo.</em>','Abrir el tarro. Batir despacio. Sentarse con el&nbsp;cuenco&nbsp;caliente&nbsp;entre&nbsp;las&nbsp;manos.'),
  close3(m,'Tu rato de cada&nbsp;día empieza&nbsp;aquí.',('cuaderno-vela.jpg','Cuenco de matcha junto a un cuaderno abierto y una vela',640,438)),foot(m,['20'])]),
]
if __name__=='__main__':
    B.CSS=B.CSS+'\n'+CSS3
    for plat in ('shopify','acumbamail'):
        for d in (f'html-{plat}',f'texto-plano-{plat}'): os.makedirs(f'{OUT}/{d}',exist_ok=True)
        for name,key,subj,pre,make in MAILS3:
            bl=make(Mail3(key,plat)); tr='{{ open_tracking }}' if plat=='shopify' else ''
            body=re.sub(r'(?<=\d) (?=[€%])','&nbsp;',''.join(b[0] for b in bl).replace('{{ open_tracking }}',''))
            open(f'{OUT}/html-{plat}/{name}.html','w').write(doc(subj,pre,body,tr))
            open(f'{OUT}/texto-plano-{plat}/{name}.txt','w').write(f'Asunto: {subj}\nPreencabezado: {pre}\n\n'+'\n----------\n\n'.join(b[1] for b in bl))
