import json,glob,os,subprocess,re
A=os.environ['RUN']; B=A+'/../v9b-8c7422d9d1-full'; F={}
for d in (A,B):
    for f in glob.glob(d+'/full-*-[0-9]*.mkv'): F[os.path.basename(f)[5:-4]]=f
bad=[]
from concurrent.futures import ThreadPoolExecutor as T
def ck(x):
    n,f=x
    try: j=json.load(open(f[:-3]+'done'))
    except Exception as e: return (n,'no done')
    if os.path.getsize(f)<1000: return (n,'empty')
    r=subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True); 
    try: k=round(float(r.stdout)*60)
    except: return (n,'unreadable',r.stderr[-80:])
    return None if abs(k-(j['e']-j['f']))<=1 else (n,k,j['e']-j['f'])
with T(12) as ex: R=[r for r in ex.map(ck,F.items()) if r]
print(len(F),'pieces; wrong:',R)
