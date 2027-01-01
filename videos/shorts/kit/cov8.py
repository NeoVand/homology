import json,subprocess,sys,concurrent.futures as cf
N=dict(rail='1-black-llama-in-scotland',cards='2-four-cards',head='3-back-of-your-own-head',father='4-his-father-begged-him',coats='5-dangerous-coats',lemma='6-from-lemma-to-llama',hat='7-a-hat-and-a-saddle',stone='8-take-one-stone-away',alaska='9-past-alaska',map='10-the-map-that-cheats',why='11-keep-asking-why',key='12-two-towns',einstein='13-only-curious',chess='14-is-the-bishop-right',iff='15-two-fs')
Y=lambda x:f'<span class="y">{x}</span>'; R=lambda x:f'<span class="r">{x}</span>'; T=lambda x:f'<span class="t">{x}</span>'; V=lambda x:f'<span class="v">{x}</span>'
C=dict(rail=(['A black',Y('llama?')],'are you sure?',220,120,230),cards=([Y('4')+' cards'],'nearly everybody gets it wrong',250,140,370,1.22),head=(["That’s "+Y('you')],'if you look straight ahead',230,150,330),father=([R('Leave it')],'a father warns his son',250,150,190),
 coats=(['Deadly',Y('coats?')],'',220,130,420),lemma=(['How '+Y('far?')],'from a lemma to a llama',260,120,350,1.08),hat=(['Another',Y('world')],'from a sheet of paper',220,130,330),stone=(['One '+Y('stone')],'and the lights go out',230,140,290,1.03),alaska=(['Past',Y('Alaska?')],'from New York to Tokyo',225,110,420),
 map=(['It '+R('cheats')],'and it has to',260,140,330),why=(['Why? '+Y('Why?')],'only three ways it can end',215,90,300),key=(['One '+Y('key')],'or one for every lock?',260,150,0),einstein=([Y('60')+' years'],'too early',240,120,330),chess=(['Your own',Y('rules?')],'',230,140,240),iff=([R('Typo?')],'',290,150,260,1.25))
def go(i): 
    w,l,fs,top,by,bz=(*C[i],1)[:6]; o=f'upload/short-8-{N[i]}-thumbnail.jpg'; r=subprocess.run(['node','kit/thumb.mjs',o,json.dumps(dict(words=w,line=l,fs=fs,top=top,bg=f'k/cov/{i}/0000.png',by=by,bz=bz,ls=86))],capture_output=True,text=True); return i,r.stdout.strip()[-30:],r.stderr[:200]
if __name__=='__main__':
    L=sys.argv[1:] or list(C)
    with cf.ThreadPoolExecutor(4) as p: [print(*r) for r in p.map(go,L)]
    open('k/l.txt','w').write(''.join(f"file '$W/upload/short-8-{N[i]}-thumbnail.jpg'\n" for i in C)); subprocess.run('ffmpeg -v error -y -r 1 -f concat -safe 0 -i k/l.txt -vf scale=300:-1,tile=8x2:padding=4 -frames:v 1 -q:v 3 k/f1.jpg',shell=True)
