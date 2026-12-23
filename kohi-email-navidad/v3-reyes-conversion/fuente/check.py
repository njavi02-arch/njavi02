"""Comprueba los HTML: python3 check.py CARPETA"""
import glob,re,sys,html,os
from urllib.parse import urlsplit,parse_qs,unquote
D=sys.argv[1]; urls={}; bad=0
for f in sorted(glob.glob(D+'/html-*/*.html')):
    s=open(f).read(); n='/'.join(f.split('/')[-2:]); er=[]
    L=[html.unescape(u) for u in re.findall(r'<a href="([^"]*)"',s)]
    nat=[u for u in L if '/discount/' in u]
    for u in nat:
        c=urlsplit(u).path.split('/')[-1]; d=parse_qs(urlsplit(u).query)
        if c!='NAVIDAD20' or list(d)!=['redirect'] or f'codigo={c}' not in d['redirect'][0] or '1-kg' in u: er.append('enlace nativo '+u)
    # el destino real va codificado dentro de redirect
    L=['https://kohiycha.com'+unquote(u.split('redirect=')[1]) if '/discount/' in u else u for u in L]
    plat='shopify' if 'html-shopify' in f else 'acumbamail'
    for u in L:
        if u.startswith(('mailto:','{{','*|')): continue
        q=parse_qs(urlsplit(u).query)
        if any(k not in q for k in('utm_source','utm_medium','utm_campaign','utm_content')) or q['utm_source']!=[plat]: er.append('utm '+u)
        p=urlsplit(u); b=p.path+('?view='+q['view'][0] if 'view' in q else '')+('#'+p.fragment if p.fragment else ''); urls.setdefault(b,set()).add(q.get('codigo',['-'])[0])
    for t in re.findall(r'<img [^>]+>',s):
        if 'alt=' not in t or 'width=' not in t: er.append('img '+t[:80])
        if not re.search(r'src="https://cdn\.shopify\.com/',t): er.append('src '+t[:90])
    if re.search(r'10 ?(%|&nbsp;%)|RITUAL10|bienvenida',s.replace('100 %','').replace('100&nbsp;%','')): er.append('menciona el 10 %')
    ids=[parse_qs(urlsplit(u).query)['utm_content'][0] for u in L if 'utm_content' in u]; dup={i for i in ids if ids.count(i)>1 and not i.endswith(('formato-30','formato-100','formato-250','formato-500','formato-1000'))}
    if dup: er.append(f'utm repetido {dup}')
    if re.search(r'<script|javascript:|\son\w+=',s): er.append('js')
    need=['{{ unsubscribe_url }}','{{ open_tracking }}'] if plat=='shopify' else ['*|UNSUBSCRIBE_URL|*','*|BROWSER_VIEW|*']
    er+=['falta '+x for x in need if x not in s]
    if re.search(r'\d [€%]',re.sub(r'<title>.*?</title>|<div style="display:none.*?</div>|alt="[^"]*"','',s,flags=re.S)): er.append('espacio partible')
    if s.count('<table')!=s.count('</table>') or s.count('<td')!=s.count('</td>'): er.append('etiquetas')
    kb=len(s.encode())/1024; bad+=len(er)
    print(f'{n:44} {kb:5.1f} KB  {len(L)} enlaces, {len(nat)} con descuento nativo  {"OK" if not er and kb<102 else er}')
print('errores:',bad)
for k in sorted(urls): print(k,sorted(urls[k]))
