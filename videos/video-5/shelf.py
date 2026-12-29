import json,requests,sys
st=json.load(open(sys.argv[1])); H=open('cloud.host').read().strip(); L=requests.get(f"https://{H}/list/{st['run']}",timeout=100).json(); d={x[4:-5] for x in L if x.startswith('mid-') and x.endswith('.done')}
S=json.load(open('ep05/scenes.json')); miss={}
for n,a,b in S:
    k=-(-(round(b*60)-round(a*60))//300); m=[i for i in range(k) if f'{n}-{i:02d}' not in d]; 
    if m: miss[n]=m
ids=list(st['calls'].items()); r={}
for i in range(0,len(ids),40): r.update(requests.post(f'https://{H}/poll',json={'ids':[v for _,v in ids[i:i+40]]},timeout=100).json())
print(len(d),'missing',miss,'| no clip:',[n for n,_,_ in S if n+'.mp4' not in L],'| open calls',len([1 for k,v in ids if r.get(v) is None]))
