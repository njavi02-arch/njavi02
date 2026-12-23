import re,json
s=open('/tmp/w/pl/src/kohi-pl-pagina.liquid').read()
def quoted(m): return m.group(0)
# inside '...' filter arguments Liquid tags are not allowed: lift them to variables
n=0;pre=[]
def lift(m):
    global n; n+=1
    pre.append("{%%- capture kt%d -%%}{%%- if en -%%}%s{%%- else -%%}%s{%%- endif -%%}{%%- endcapture -%%}"%(n,m.group(2),m.group(1))); return 'kt%d'%n
s=re.sub(r"'\[\[(.*?)\|\|(.*?)\]\]'",lift,s,flags=re.S)
s=re.sub(r"\[\[(.*?)\|\|(.*?)\]\]",lambda m:"{%% if en %%}%s{%% else %%}%s{%% endif %%}"%(m.group(2),m.group(1)),s,flags=re.S)
k="{{ 'kohi-pl.css'"; s=s.replace(k,'\n'.join(pre)+'\n'+k,1)
s=s.replace("Words between || are Spanish and English and are expanded on build.","Spanish and English live together in this file and follow the language of the shop.")
assert '[[' not in s and '||' not in s
o='/tmp/w/pl/out/'
open(o+'kohi-pl-pagina.liquid','w').write(s)
for f in('kohi-pl.css','kohi-pl.js'): open(o+f,'w').write(open('/tmp/w/pl/src/'+f).read())
for f,l in(('page.private-label.json','auto'),('index.kc-private-label.json','es'),('index.kc-private-label-en.json','en')):
    json.dump({"sections":{"main":{"type":"kohi-pl-pagina","settings":{"language":l}}},"order":["main"]},open(o+f,'w'),indent=2)
print(len(s))
