# stop.py STATE.json [prefix …] : cancels what was started with this state and isn't finished (only names with one of the prefixes, if given)
import sys,json; A=sys.argv[1:]; src=open('cloud.py').read().split('\n'); i=next(j for j,l in enumerate(src) if '__main__' in l); exec('\n'.join(src[:i]))
S=json.load(open(A[0])); ids=[[n,i] for n,i in S['calls'].items() if n not in S.get('sec',{}) and (len(A)<2 or any(n.startswith(p) for p in A[1:]))]; print(len(ids),'unfinished')
r={}
for k in range(0,len(ids),40): r.update(call('POST','/poll',json={'ids':[i for _,i in ids[k:k+40]]}).json())
live=[i for n,i in ids if r.get(i) is None]; print(len(live),'still running or waiting')
for k in range(0,len(live),40): call('POST','/cancel',json={'ids':live[k:k+40]})
print('cancelled')
