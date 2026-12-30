# keeps, of the filmed pieces of a short, those of the last run and the older ones that lie wholly outside it
import json,sys,os,re,glob; D='k/'+sys.argv[1]; N=json.load(open(D+'/now.json')); r=[tuple(map(int,re.findall(r'\d+',n))) for n in N]; a,b=min(x[0] for x in r),max(x[1] for x in r)
for f in glob.glob(D+'/seg/*.mkv'):
    n=os.path.basename(f); x,y=map(int,re.findall(r'\d+',n)[:2])
    if n not in N and x<b and y>a: os.remove(f); print('old',n)
