# g3d.py : runs small own jobs on the film service (3D shapes from pictures).  g3d.py put FILE… -> a bundle; g3d.py run NAME 'cmd' out… ; g3d.py poll ; g3d.py get NAME to
import sys,json,time,subprocess,os,hashlib,requests
HOST=open('../cloud.host').read().strip(); SF='g3d.json'; st=json.load(open(SF)) if os.path.exists(SF) else {'calls':{}}
def call(m,p,**k):
    for i in range(5):
        r=requests.request(m,f'https://{HOST}{p}',timeout=170,**k)
        if r.ok: return r
        print(r.status_code,r.text[:200]); time.sleep(3)
    sys.exit('no')
save=lambda:json.dump(st,open(SF,'w')); c=sys.argv[1]
if c=='put':
    subprocess.run(['tar','-czf','b.tgz','-C','/tmp/claude-0/s/522685247607/scratchpad',*[os.path.relpath(os.path.abspath(f),'/tmp/claude-0/s/522685247607/scratchpad') for f in sys.argv[2:]]],check=True); b=open('b.tgz','rb').read(); os.remove('b.tgz'); st['bundle']='g3d-'+hashlib.sha1(b).hexdigest()[:10]; st['run']='g3d'; call('PUT',f"/bundle/{st['bundle']}/0",data=b); save(); print(st['bundle'],len(b)>>10,'KiB')
elif c=='run': r=call('POST','/run',json={'bundle':st['bundle'],'run':'g3d','size':os.environ.get('SIZE','big'),'jobs':[{'name':sys.argv[2],'cmd':sys.argv[3],'out':sys.argv[4:]}]}).json(); st['calls'].update({n:i for n,i in r['calls']}); save(); print('started',sys.argv[2])
elif c=='poll':
    r=call('POST','/poll',json={'ids':list(st['calls'].values())}).json()
    for n,i in st['calls'].items():
        x=r.get(i); print('==',n,'running' if x is None else f"code {x['code']} {x.get('seconds')}s {x['files']}\n{x['log'][-int(os.environ.get('LOG','1200')):]}")
elif c=='get':
    s=call('GET','/list/g3d').json()[sys.argv[2]]; C=24<<20
    with open(sys.argv[3],'wb') as f:
        for o in range(0,s,C): f.write(call('GET',f"/file/g3d/{sys.argv[2]}?start={o}&size={C}").content)
    print(sys.argv[3],s)
elif c=='forget': st['calls']={}; save()
