"""Abre cada enlace de un HTML y dice dónde acaba: python3 links3.py ARCHIVO. En los nativos comprueba también la cookie del descuento."""
import re,sys,html,time,subprocess
from urllib.parse import urlsplit,parse_qs,unquote
s=open(sys.argv[1]).read(); print('| Sitio | Destino final | Respuesta | 20 % |\n|---|---|---|---|'); seen={}
for u in re.findall(r'<a href="(http[^"]+)"',s):
    u=html.unescape(u); nat='/discount/' in u
    dest=unquote(u.split('redirect=')[1]) if nat else u.split('kohiycha.com')[1]
    w=re.search(r'utm_content=\w*?_([\w-]+)',dest)[1]; short=re.sub(r'[?&]utm_[^#]*','',dest)
    if (short,nat) in seen: print(f'| {w} | {short} | mismo destino que {seen[short,nat]} | {"igual" if nat else "-"} |'); continue
    seen[short,nat]=w; base,_,anc=u.partition('#')
    for wait in (0,12,25):
        time.sleep(wait)
        r=subprocess.run(['curl','-sL','-m','25','-c','/tmp/ck','-w','\n%{url_effective} %{http_code}',base],capture_output=True,text=True).stdout
        body,tail=r.rsplit('\n',1); fin,code=tail.rsplit(' ',1)
        if code!='429': break
    ck='NAVIDAD20' if 'NAVIDAD20' in open('/tmp/ck').read() else 'no'
    okd=fin.split('kohiycha.com')[1]==(dest.split('#')[0])
    print(f'| {w} | {short} | {code}{", UTM intactas" if okd else ", acaba en "+fin}{"" if not anc else (", sección encontrada" if f"id={chr(34)}{anc}{chr(34)}" in body else ", SIN sección")} | {ck if nat else "-"} |',flush=True)
    open('/tmp/ck','w').close(); time.sleep(3.5)
bad=0; im=sorted(set(re.findall(r'src="(https://cdn[^"]+)"',s)))
for i in im:
    c=subprocess.run(['curl','-s','-o','/dev/null','-w','%{http_code}',i],capture_output=True,text=True).stdout; bad+=c!='200'
print(f'\nImágenes: {len(im)-bad} de {len(im)} responden bien.')
