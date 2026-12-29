# mkjoin.py TAG out.txt : the join command for the user's Mac, for TAG-4k.part-1…n ; finds the parts by size and content. Tests it here with stand-ins for the Mac's programs
import sys,glob,hashlib,os,subprocess,tempfile,shutil
T,out=sys.argv[1:3]; P=sorted(glob.glob(T+'-4k.part-?')); n=len(P); W=hashlib.md5(); L=[]; Z=[]
for p in P:
    m=hashlib.md5()
    with open(p,'rb') as f:
        while b:=f.read(1<<22): m.update(b); W.update(b)
    L.append(m.hexdigest()); Z.append(os.path.getsize(p))
size=' -o '.join(f'-size {z}c' for z in dict.fromkeys(Z)); size=f'\\( {size} \\)'
s=f"""/bin/bash <<'END'
cd ~/Downloads || exit
out={T}-4k.mp4; files=()
list=$(/usr/bin/find . -maxdepth 2 -type f {size} -exec /sbin/md5 -r {{}} +)
for p in {' '.join(f'{i+1}:{h}' for i,h in enumerate(L))}; do
  f=$(echo "$list" | /usr/bin/grep "^${{p#*:}}" | /usr/bin/head -1 | /usr/bin/cut -c34-)
  if [ -n "$f" ]; then echo "part ${{p%%:*}}: found, $f"; files+=("$f")
  else echo "part ${{p%%:*}}: MISSING, please download {T}-4k.part-${{p%%:*}}"; fi
done
/bin/rm -f "$out"
if [ ${{#files[@]}} -eq {n} ]; then
  /bin/cat "${{files[@]}}" > "$out"
  if [ "$(/sbin/md5 -q "$out")" = {W.hexdigest()} ]; then echo "COMPLETE: $out"; else echo "NOT COMPLETE, is the disk full?"; fi
else
  echo "Nothing joined yet. Your parts and their sizes:"; /usr/bin/wc -c {T}*part-*
fi
END
"""
open(out,'w').write(s); d=tempfile.mkdtemp(dir='.'); os.mkdir(d+'/Downloads')
for i,p in enumerate(P): os.link(p,f'{d}/Downloads/part ({i}).bin')
open(d+'/md5','w').write('#!/bin/bash\nif [ "$1" = -q ]; then md5sum "$2" | cut -c1-32; else shift; md5sum "$@" | sed "s/  / /"; fi\n'); os.chmod(d+'/md5',0o755)
t=s.replace('/sbin/md5',os.path.abspath(d)+'/md5'); print(subprocess.run(['bash','-c',t],env={**os.environ,'HOME':os.path.abspath(d)},capture_output=True,text=True).stdout); shutil.rmtree(d)
