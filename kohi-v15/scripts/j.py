import json,re,sys
def load(p):
    s=open(p).read();return json.loads(re.sub(r'^\s*/\*.*?\*/','',s,flags=re.S))
if __name__=='__main__':
    d=load(sys.argv[1]);
    for k in d['order']:
        s=d['sections'][k]
        if s.get('disabled') and len(sys.argv)<3:continue
        print('##',k,json.dumps(s,ensure_ascii=False))
