import subprocess,concurrent.futures as cf
R='/tmp/claude-0/s/522685247607/scratchpad/series'; P="The very same picture, every contour at exactly the same place, same light, same colours, now in much higher resolution with fine sharp detail. Nothing added, nothing removed, no lettering."
def go(n): r=subprocess.run(['python3','ep08/art/edit.py',n,n+'4','3456x2304',P,'opaque'],capture_output=True,text=True,cwd=R); return (r.stdout+r.stderr)[-200:].strip()
with cf.ThreadPoolExecutor(5) as ex:
    for r in ex.map(go,['desk_night','pocket','cinema','bridge','meadow']): print(r,flush=True)
