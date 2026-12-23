import json,glob,os
for f in sum((glob.glob('/tmp/claude-tool-results/*/*'+k+'*') for k in ('tywyyccngzfi','nocihidnftcb','rohmcuxsyuqz','havfegvuljkd')),[]):
    try:d=json.load(open(f))
    except Exception:continue
    t=(d.get('data') or {}).get('theme')
    if not t:continue
    for n in t['files']['nodes']:
        c=(n['body'] or {}).get('content')
        if c is None:continue
        p='t/'+n['filename'];os.makedirs(os.path.dirname(p),exist_ok=True);open(p,'w').write(c)
    print(len(t['files']['nodes']),t['files']['pageInfo'])
