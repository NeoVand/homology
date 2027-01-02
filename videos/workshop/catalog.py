# catalog.py STUDIO : reads every module of the films (routes/v4 … v9) and finds the scenes that use it → jobs.json for catalog.mjs; with a second argument it writes ../LIBRARY.md from the pictures in ../library
import re,sys,json,glob,os
ST=sys.argv[1]; SKIP={'notes','kit','kit4','kit5','+page'}; J=[]; FILM={'v4':'4','v5':'5','v6':'6','v7':'7','v8':'8','v9':'9'}
for v in FILM:
    d=f'{ST}/src/routes/{v}'; use={}
    for f in sorted(glob.glob(d+'/s_*.ts')):
        s=open(f).read(); imp={m[2]:[x.strip().split(' as ')[-1].strip() for x in m[1].split(',')] for m in re.finditer(r"import\s*\{([^}]*)\}\s*from\s*'\./([\w]+)'",s)}
        H=[(m.start(),m[1]) for m in re.finditer(r'^\t(\w+): \{\s*$',s,re.M)]
        for i,(p,n) in enumerate(H):
            b=s[p:H[i+1][0] if i+1<len(H) else len(s)]
            for mod,names in imp.items():
                c=sum(len(re.findall(r'\b'+re.escape(x)+r'\b',b)) for x in names if x)
                if c and not n.startswith('z'): use.setdefault(mod,[]).append((c,n))
    for f in sorted(glob.glob(d+'/*.ts')):
        m=os.path.basename(f)[:-3]
        if m in SKIP or m.startswith('s_') or m.startswith('+'): continue
        s=open(f).read(); t=re.match(r'(?:\s*//[^\n]*\n|\s*import[^\n]*\n)*',s); head=' '.join(x.strip()[2:].strip() for x in s[:3000].split('\n') if x.strip().startswith('//'))[:520]; ex=re.findall(r'export (?:async )?(?:function|const|class) (\w+)',s)
        J.append({'v':v,'film':FILM[v],'mod':m,'what':head,'exports':ex,'scenes':[n for c,n in sorted(use.get(m,[]),reverse=True)][:6],'lines':s.count('\n')})
if len(sys.argv)<3: json.dump(J,open('jobs.json','w'),indent=0); print(len(J),'modules,',sum(not x['scenes'] for x in J),'not used by any scene directly')
else:
    o=['# The library: everything that has been built for the films, with a picture','','Before anything new is drawn: look here first. The code lies in `video-N/scenes/` (the whole studio comes back with `python3 workshop/studio.py restore DIR`), the pictures in `video-N/pictures/`.','Made by `workshop/catalog.py` and `catalog.mjs`; run them again after every film.','']
    for v in reversed(list(FILM)):
        o+=[f'## Film {FILM[v]}','','| | module | what it is | gives |','|---|---|---|---|']
        for x in J:
            if x['v']!=v: continue
            p=f"library/{v}-{x['mod']}.jpg"; pic=f'<img src="{p}" width="240">' if os.path.exists('../'+p) else ''
            o.append(f"| {pic} | `{v}/{x['mod']}.ts` | {x['what'].replace('|','/')} | {', '.join('`'+e+'`' for e in x['exports'][:8])}<br>seen in: {', '.join(x['scenes'][:4])} |")
        o.append('')
    miss=[f"{x['v']}/{x['mod']}" for x in J if not os.path.exists(f"../library/{x['v']}-{x['mod']}.jpg")]; print('WITHOUT A PICTURE (a trap, put one in):' if miss else 'every entry has a picture',*miss)
    open('../LIBRARY.md','w').write('\n'.join(o)); print('LIBRARY.md',len(J))
