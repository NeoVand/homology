# lookt.py name columns [scene:]time … : look.sh, but with times of the film
import sys,json,subprocess
S={n:(a,b) for n,a,b in json.load(open('scenes.json'))}; J=[]
for x in sys.argv[3:]:
    t=float(x.split(':')[-1]); n=x.split(':')[0] if ':' in x else [k for k,(a,b) in S.items() if a<=t<b][-1]; a,b=S[n]; J.append(f'{n}@{round((t-a)/(b-a),4):g}')
print(subprocess.run(['bash','look.sh',sys.argv[1],sys.argv[2],*J],capture_output=True,text=True).stdout[-900:])
