# the words on the screen: short phrases, each a picture of its own with a clear ground -> s1/cap/NN.png, caps.json
import json,re,sys
W=json.load(open('s1/words.json'))
C="""These two lines|look exactly the same.|But this one is *v5* blocks long,|and that one is *g7*.|How can that be?|The taxi drives *g7* blocks,|and the bird flies *v5*.|But wait.|Let it turn more often,|a bit up, a bit across,|a bit up again.|The more often it turns,|the closer it gets|to the bird’s line.|In the end, I can’t tell|the two apart anymore.|So shouldn’t its *g7* blocks|slowly turn into *v5*?|Let’s add up what it drives.|Take all the pieces|that go *gacross*,|and let them drop|to the ground.|Side by side,|they make exactly *g4*,|because in the end, the taxi|has to get four blocks over.|And all the pieces|that go *tup*|make exactly *t3*.|You can cut them|as small as you like,|and their sum doesn’t change.|Being close to the bird’s line|is no help.|To be as short as the bird,|you have to go|the way the bird goes,|and the taxi never does.|Not for a single moment.""".split('|')
N={'5':'five','7':'seven','4':'four','3':'three'}; i=0; O=[]
for c in C:
    p=re.sub(r'\*[gvt]([^*]+)\*',r'\1',c); T=[N.get(x,x) for x in re.findall(r"[a-z0-9']+",p.lower().replace('’',"'"))]; assert [w[0] for w in W[i:i+len(T)]]==T,(c,W[i:i+len(T)]); O.append([W[i][1],W[i+len(T)-1][2],c]); i+=len(T)
assert i==len(W)
for a,b in zip(O,O[1:]): a[1]=min(a[1]+.55,b[0]-.06) if b[0]-a[1]>.12 else b[0]-.06
O[-1][1]+=.5
for o in O: o[0]=max(0,o[0]-.06)
col=dict(g='#f3c46c',v='#b0a2ff',t='#5fd6cf'); H=[re.sub(r'\*([gvt])([^*]+)\*',lambda m:f'<b style="color:{col[m[1]]}">{m[2]}</b>',o[2]) for o in O]
json.dump(dict(html=H,t=[o[:2] for o in O]),open('s1/caps.json','w')); print(len(O),'shortest',min(round(o[1]-o[0],2) for o in O))
