# all phrases of fx5.py at once: which are missing or not unique
s=open('ep05/fx5.py').read(); s=s.replace("assert len(H)==1,(sc,p,len(H)); return","(None if len(H)==1 else print(sc,' '.join(p),len(H))); H=H or [0]; return"); s=s.replace("json.dump(C,open('v5/cues.json','w'))","0").replace("assert all(c['t']>=0 for c in C)","0"); exec(s)
