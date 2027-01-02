import subprocess,sys; from concurrent.futures import ThreadPoolExecutor
T="The very same picture as the reference, unchanged in composition, figures, light and colors, in much higher resolution with fine natural detail. "
def g(k): return subprocess.run([sys.executable,'art/edit.py',k+'4k','3840x2160','high',T,k+'.png'],capture_output=True,text=True).stdout.strip()
with ThreadPoolExecutor(3) as ex:
    for r in ex.map(g,sys.argv[1:]): print(r,flush=True)
