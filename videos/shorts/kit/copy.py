# python3 kit/copy.py v4/s_11.ts v4s_corner/_gap.ts 'old=>new' … : a scene file of a film, copied next to a short, with other places for its things
import sys; R='film/v1/src/routes/'; s=open(R+sys.argv[1]).read(); v=sys.argv[1].split('/')[0]; s=s.replace("from './","from '../"+v+"/")
for q in sys.argv[3:]:
    a,b=q.split('@@',1); assert s.count(a)>=1,a; s=s.replace(a,b)
open(R+sys.argv[2],'w').write(s)
