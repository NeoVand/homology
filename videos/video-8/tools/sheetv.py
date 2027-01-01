# sheetv.py out name… : pictures side by side on a mid night blue, for looking
import sys; from PIL import Image
o,*N=sys.argv[1:]; H=620; I=[]
for n in N:
    i=Image.open(n+'.png').convert('RGBA'); b=Image.new('RGBA',i.size,(30,40,80,255)); b.alpha_composite(i); I.append(b.convert('RGB').resize((int(i.width*H/i.height),H),Image.LANCZOS))
rows=[[]]; w=0
for i in I:
    if w+i.width>2600: rows.append([]); w=0
    rows[-1].append(i); w+=i.width+6
W=max(sum(i.width+6 for i in r) for r in rows); S=Image.new('RGB',(W,len(rows)*(H+6)))
for k,r in enumerate(rows):
    x=0
    for i in r: S.paste(i,(x,k*(H+6))); x+=i.width+6
S.save(o,quality=86); print(S.size)
