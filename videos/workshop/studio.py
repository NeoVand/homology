#!/usr/bin/env python3
"""The whole film studio, kept in this repository without storing anything twice.
  studio.py save STUDIO       writes studio/manifest.tsv (path, where its content lies here) and copies into studio/files what lies nowhere else
  studio.py restore DIR       builds the studio again in DIR (then: npm install, npm exec vite dev -- --port 5300)
  (files above 4 MiB are kept compressed as .xz and unpacked again by restore)
  studio.py check STUDIO      says what in the studio isn't saved yet
Never saved: pictures of the user and anything in NEVER."""
import sys, os, subprocess, shutil, lzma
V = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); ROOT = os.path.dirname(V); ST = os.path.join(V, 'studio'); NEVER = ('ref_user', 'llama-proof'); SKIP = ('node_modules', '.svelte-kit', '/build/', '.git/')
def git(*a, inp=None): return subprocess.run(['git', '-C', ROOT, *a], input=inp, capture_output=True, text=True, check=True).stdout
def files(d):
    for r, D, F in os.walk(d):
        D[:] = [x for x in D if x not in ('node_modules', '.svelte-kit', 'build', '.git')]
        for f in F:
            p = os.path.join(r, f)
            if not any(n in p for n in NEVER) and not os.path.islink(p): yield os.path.relpath(p, d)
def here():
    H = {}
    for l in git('ls-files', '-s').splitlines():
        m, p = l.split('\t'); h = m.split()[1]
        if h not in H or p.startswith('videos/'): H.setdefault(h, p)
    return H
def main(cmd, d):
    d = os.path.abspath(d)
    if cmd == 'restore':
        n = 0
        for l in open(os.path.join(ST, 'manifest.tsv')):
            p, src = l.rstrip('\n').split('\t'); t = os.path.join(d, p); os.makedirs(os.path.dirname(t), exist_ok=True); (open(t, 'wb').write(lzma.open(os.path.join(ROOT, src)).read()) if src.endswith('.xz') and not p.endswith('.xz') else shutil.copyfile(os.path.join(ROOT, src), t)); n += 1
        print(n, 'files in', d); return
    L = sorted(files(d)); H = git('hash-object', '--stdin-paths', inp='\n'.join(os.path.join(d, p) for p in L)).split(); K = here(); xz = lambda p, h: os.path.join(ST, 'files', f'{p}.{h[:8]}.xz'); K.update({h: os.path.relpath(xz(p, h), ROOT) for p, h in zip(L, H) if h not in K and os.path.exists(xz(p, h))}); new = [(p, h) for p, h in zip(L, H) if h not in K]
    if cmd == 'check': print(len(L), 'files,', len(new), 'not saved'); print('\n'.join(p for p, _ in new[:40])); return
    os.makedirs(os.path.join(ST, 'files'), exist_ok=True); size = 0; done = {}
    for p, h in new:
        if h in done: continue
        big = os.path.getsize(os.path.join(d, p)) > 4 << 20; t = xz(p, h) if big else os.path.join(ST, 'files', p); os.makedirs(os.path.dirname(t), exist_ok=True); (subprocess.run(f'xz -T3 -3 -c "{os.path.join(d, p)}" > "{t}"', shell=True, check=True) if big else shutil.copyfile(os.path.join(d, p), t)); done[h] = os.path.relpath(t, ROOT); size += os.path.getsize(t)
    with open(os.path.join(ST, 'manifest.tsv'), 'w') as f: f.writelines(f'{p}\t{K.get(h) or done[h]}\n' for p, h in zip(L, H))
    print(len(L), 'files in the manifest,', len(done), 'copied,', size >> 20, 'MiB')
main(*sys.argv[1:3])
