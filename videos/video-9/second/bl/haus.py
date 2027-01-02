# haus.py : one single house from the city, for the table
import sys; sys.argv=['x','1735','dry']; src=open('city.py').read(); exec(compile(src[:src.index("LOD=0; cathedral(.56,-.53)")],'city','exec'))
K.P.clear(); rng=np.random.default_rng(21); HERO=[(0,0,9)]; house(0,0,0,.20,.24,.34,style='step',along=False); K.save('haus',lit=['pane'],power=2.4,rays=256,grid=.008,dist=.2,fine=(),emit=lambda v:np.clip((v-.16)/.26,0,1)*(.35+v*v))
