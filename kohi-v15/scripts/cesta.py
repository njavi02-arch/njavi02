# anonymous visitor on the PUBLIC store tries to add each of the 130 variants; every one must be refused
import json,sys,time,urllib.request,urllib.error,http.cookiejar
sys.path.insert(0,'/tmp/v15');import filas
j=http.cookiejar.CookieJar();o=urllib.request.build_opener(urllib.request.HTTPCookieProcessor(j));o.addheaders=[('User-Agent','Mozilla/5.0'),('Accept','application/json')]
out=[]
for r in filas.R:
    for k in range(6):
        try:
            q=o.open(urllib.request.Request('https://kohiycha.com/cart/add.js',data=json.dumps({'items':[{'id':int(r['id']),'quantity':1}]}).encode(),headers={'Content-Type':'application/json'}),timeout=30);c,b=q.status,q.read()[:200].decode('utf8','ignore')
        except urllib.error.HTTPError as e:c,b=e.code,e.read()[:200].decode('utf8','ignore')
        except Exception as e:c,b=0,str(e)
        if c in(429,0):time.sleep(20);continue
        break
    out.append([r['sku'],c,b]);json.dump(out,open('/tmp/v15/d/cesta.json','w'),ensure_ascii=False);time.sleep(4)
b=json.loads(o.open('https://kohiycha.com/cart.js').read());print(len(out),'cart items',b['item_count'])
