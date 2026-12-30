#!/usr/bin/env python3
"""The film shelf and the film machines, for the shorts. Needs only python and `requests`.

    export FILM_HOST=…            # the address of the film service (you were told it; never write it into the repository)
    python shelf.py ping
    python shelf.py list  RUN                      what lies on a shelf
    python shelf.py fetch RUN NAME TO              bring a file here (24 MB at a time)
    python shelf.py put   RUN FILE [FILE …]        lay files on a shelf of your own (its name starts with shorts-)
    python shelf.py run   RUN JOBS.json [FILE …]   send files along and run commands on machines in the cloud, all at once
                                                   JOBS.json: [{"name": "s1", "cmd": "…", "out": ["s1.mp4"]}, …]

The key is added to every request by the network settings of the environment. You never see it and never need it.
Every command runs in a folder of its own, /shorts/<bundle>, with the files you sent. $VOL is /vol/run : the finished 4K films lie
there and can be read directly, for example $VOL/v5-318239a50d-full/video5-4k.mp4 . Results named in "out" are laid on your shelf RUN.
"""
import sys, os, json, time, io, tarfile, hashlib, concurrent.futures as cf
import requests

HOST = os.environ.get('FILM_HOST') or sys.exit('FILM_HOST is not set')
C = 24 << 20


def call(m, path, **k):
    for i in range(6):
        try:
            r = requests.request(m, f'https://{HOST}{path}', timeout=170, **k)
            if r.status_code in (400, 401, 404): sys.exit(f'{r.status_code} {r.text[:300]}')
            if r.ok: return r
            e = f'{r.status_code} {r.text[:160]}'
        except requests.RequestException as x: e = type(x).__name__
        print('again:', path, e, flush=True); time.sleep(3 * 2 ** i)
    sys.exit('no answer: ' + path)


def mine(run):
    if not run.startswith('shorts-'): sys.exit('a shelf that you write to must have a name that starts with shorts-')


def fetch(run, name, to):
    size = call('GET', f'/list/{run}').json()[name]
    with open(to + '.part', 'wb') as f, cf.ThreadPoolExecutor(3) as ex:
        for d in ex.map(lambda o: call('GET', f'/file/{run}/{name}?start={o}&size={C}').content, range(0, size, C)): f.write(d)
    assert os.path.getsize(to + '.part') == size; os.rename(to + '.part', to); print(to, size >> 20, 'MB')


class Send(io.RawIOBase):
    """cuts the packed files into pieces of 24 MB and sends each as soon as it is full"""
    def __init__(s, bundle): s.b, s.buf, s.k = bundle, bytearray(), 0
    def writable(s): return True
    def write(s, d):
        s.buf += d
        while len(s.buf) >= C: s.go(bytes(s.buf[:C])); del s.buf[:C]
        return len(d)
    def go(s, d): call('PUT', f'/bundle/{s.b}/{s.k:04d}', data=d); s.k += 1; print('.', end='', flush=True)
    def end(s): s.go(bytes(s.buf)) if s.buf or not s.k else None; print()


def bundle(files):
    h = hashlib.sha1(); [h.update(f'{f}{os.path.getmtime(f)}{os.path.getsize(f)}'.encode()) for f in files]
    b = f'shorts-{h.hexdigest()[:10]}-{int(time.time())}'; s = Send(b)
    with tarfile.open(fileobj=s, mode='w|gz', compresslevel=1) as t:
        i = tarfile.TarInfo(f'shorts/{b}/.keep'); t.addfile(i, io.BytesIO(b''))
        for f in files: t.add(f, f'shorts/{b}/{os.path.basename(f)}')
    s.end(); return b


def run(name, jobs, files=(), size='small'):
    mine(name); b = bundle(list(files)); d = f'/shorts/{b}'
    J = [{'name': j['name'], 'cmd': f"cd {d} && export VOL=/vol/run && {j['cmd']}", 'out': [f'{d}/{o}' for o in j.get('out', [])]} for j in jobs]
    ids = dict(call('POST', '/run', json={'bundle': b, 'run': name, 'size': size, 'jobs': J}).json()['calls']); left = set(ids); bad = []; t0 = time.time()
    while left:
        time.sleep(6); r = call('POST', '/poll', json={'ids': [ids[n] for n in left]}).json()
        for n in sorted(left):
            x = r.get(ids[n])
            if x is None: continue
            left.discard(n); ok = x['code'] == 0; print(f'{time.time() - t0:.0f}s', n, 'ok' if ok else 'FAILED', x.get('seconds'), 's', [f[0] for f in x['files']], '' if ok else x['log'][-900:], flush=True)
            if not ok: bad.append(n)
    if bad: sys.exit('failed: ' + ' '.join(bad))


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['ping']: print(call('GET', '/ping').json())
    elif a[:1] == ['list']: [print(f'{v / 1048576:9.1f} MB  {k}') for k, v in sorted(call('GET', f'/list/{a[1]}').json().items())]
    elif a[:1] == ['fetch']: fetch(*a[1:4])
    elif a[:1] == ['put']: run(a[1], [{'name': 'put', 'cmd': 'ls -la', 'out': [os.path.basename(f) for f in a[2:]]}], a[2:])
    elif a[:1] == ['run']: run(a[1], json.load(open(a[2])), a[3:])
    else: print(__doc__)
