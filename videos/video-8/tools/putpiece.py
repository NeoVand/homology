# putpiece.py : puts a piece made here on the shelf of the film (through a small bundle and a job that only hands it over)
import os,sys,subprocess,json,time
sys.argv=['x']; os.environ.update(FILMQ='film-v8.json',CLOUDST='cloud-v8-6q.json',QUIET='900'); src=open('cloud.py').read().split('\n'); k=next(i for i,l in enumerate(src) if l.startswith("if __name__")); exec('\n'.join(src[:k]))
F=['series/v8/vseg/full-five-01.mkv','series/v8/vseg/full-five-01.done']; f='jbp.tgz'; subprocess.run(['tar','-czf',f,'-C','/',*[(S0+'/'+p)[1:] for p in F]],check=True); b=open(f,'rb').read(); os.remove(f); print(subprocess.run(['grep','-n','^TR','cloud.py'],capture_output=True,text=True).stdout)
f='jbp.tgz'; subprocess.run(['tar','-czf',f,TR,'-C','/',*[(S0+'/'+p)[1:] for p in F]],check=True); b=open(f,'rb').read(); os.remove(f); B=f"{st['bundle']}-p{int(time.time())}"; C=24<<20
for i in range(0,len(b),C): call('PUT',f'/bundle/{B}/{i//C}',data=b[i:i+C])
r=call('POST','/run',json={'bundle':B,'run':st['run'],'size':'small','jobs':[{'name':'put','cmd':'ls -la series/v8/vseg','out':F}]}).json(); st['calls'].update({n:i for n,i in r['calls']}); save(); wait(['put'])
print({k:v for k,v in call('GET',f"/list/{st['run']}").json().items() if 'five-01' in k or 'five-00' in k})
