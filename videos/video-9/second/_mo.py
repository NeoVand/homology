import json,sys
for n in sys.argv[1:]:
    m=json.load(open(f'/tmp/claude-0/s/522685247607/scratchpad/series/v9b/mo/mo-{n}.json'))
    for w in ('jumps','blink'):
        g=[]
        for x in m[w]:
            if g and x[0]-g[-1][1]<8: g[-1][1]=x[0]; g[-1][2]=max(g[-1][2],x[1]); g[-1][3].append((x[2],x[3]))
            else: g.append([x[0],x[0],x[1],[(x[2],x[3])]])
        print(n,w,[(a,b,round(z),p[len(p)//2],len(p)) for a,b,z,p in g][:14])
