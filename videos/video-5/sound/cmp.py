import json,re
A=json.load(open('talk-est.json')); B=json.load(open('talk.json')); R=re.compile
print('est',A.get('end'),'real',B['end'],len(A['turns']),len(B['turns']))
S=json.load(open('../ep05/scenes.json'))
wa=[(q['scene'],w) for q in A['turns'] for w in q['words']]; wb=[(q['scene'],w) for q in B['turns'] for w in q['words']]; assert [w[0] for _,w in wa]==[w[0] for _,w in wb]
import bisect
ta=[w[1] for _,w in wa]; tb=[w[1] for _,w in wb]
def m(t):
    i=bisect.bisect(ta,t)-1; i=max(0,min(i,len(ta)-2)); f=(t-ta[i])/(ta[i+1]-ta[i]); return tb[i]+f*(tb[i+1]-tb[i])
for x in S:
    a,b=x[1],x[2]; print(x[0],round(a,1),round(b-a,1),'->',round(m(a),1),round(m(b)-m(a),1),f'{(m(b)-m(a))/(b-a):.2f}',end=' | ')
