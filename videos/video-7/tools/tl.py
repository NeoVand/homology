# tl.py section … : when each piece of a sentence is spoken
import json,sys
t=json.load(open('v7/talk.json'))['turns']
for s in sys.argv[1:]:
    print('##',s)
    for q in t:
        if q['scene']!=s: continue
        o=f"{q['who'][0]} "; last=None
        for i,(w,a,b) in enumerate(q['words']):
            if last is None or a-last>2.0 or (i and a-q['words'][i-1][2]>.28): o+=f' [{a:.1f}]'; last=a
            o+=' '+w
        print(o,f"[{q['words'][-1][2]:.1f}]")
