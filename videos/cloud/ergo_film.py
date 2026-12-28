"""
Ergo film service: renders the videos in 4K on many machines at once, in your own Modal account.

Start it once, on the computer where Modal is set up:

    modal deploy ergo_film.py

It prints a web address and a key. The key stays in the file ~/.ergo-film-key on your computer.
Whoever has the address and the key can run render jobs in this one app, so keep the key to yourself.
It costs nothing while no film is being rendered.

To switch it off for good:   modal app stop ergo-film
"""
import glob, os, pathlib, secrets, subprocess, sys, time

import modal

ROOT = "/tmp/claude-0/s/522685247607/scratchpad"  # the studio finds its files under the same path as at home
VOL = "/vol"

if modal.is_local():
    if tuple(int(x) for x in modal.__version__.split(".")[:2]) < (1, 0):
        sys.exit(f"\nThis Modal ({modal.__version__}) is too old. Please run:  pip install -U modal   and try again.\n")
    f = pathlib.Path.home() / ".ergo-film-key"
    if not f.exists():
        f.write_text(secrets.token_hex(24))
        f.chmod(0o600)
    KEY = f.read_text().strip()
    copied = ""
    try:
        subprocess.run(["pbcopy"], input=KEY.encode(), check=True, stderr=subprocess.DEVNULL)
        copied = "   (already copied, just paste it)"
    except Exception:
        pass
    print(f"\n  Key for the secure form:  {KEY}{copied}\n")
    key = modal.Secret.from_dict({"ERGO_KEY": KEY})
else:
    key = modal.Secret.from_dict({})

app = modal.App("ergo-film")
store = modal.Volume.from_name("ergo-film", create_if_missing=True, version=2)
base = modal.Image.debian_slim(python_version="3.12")
web_image = base.pip_install("fastapi[standard]")
film_image = (
    base.apt_install("curl", "ca-certificates", "ffmpeg", "xz-utils", "procps", "fonts-liberation", "fonts-dejavu")
    .run_commands("curl -fsSL https://deb.nodesource.com/setup_22.x | bash -", "apt-get install -y nodejs")
    .env({"PLAYWRIGHT_BROWSERS_PATH": "/opt/pw-browsers"})
    .run_commands("npm install -g playwright@1.63.0", "playwright install --with-deps chromium")
    .pip_install("numpy", "scipy", "opencv-python-headless")
)


def work(bundle: str, cmd: str, out: list, run: str, name: str) -> dict:
    """unpacks the studio, runs one command in it, and keeps the files that match `out`"""
    t0 = time.time()
    mark = pathlib.Path(ROOT) / f".{bundle}"
    if not mark.exists():
        store.reload()
        parts = sorted(glob.glob(f"{VOL}/bundle/{bundle}/*"))
        if not parts:
            return {"name": name, "code": -1, "log": f"no bundle {bundle}", "files": []}
        os.makedirs(ROOT, exist_ok=True)
        r = subprocess.run(["bash", "-c", 'cat "$@" | tar -xzf - -C /', "_", *parts], capture_output=True, text=True)
        if r.returncode:
            return {"name": name, "code": -2, "log": r.stderr[-3000:], "files": []}
        mark.touch()
    r = subprocess.run(["bash", "-c", cmd], cwd=ROOT, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, env={**os.environ, "RUN": f"{VOL}/run/{run}"})
    files = []
    for g in out:
        for p in sorted(glob.glob(os.path.join(ROOT, g))):
            q = f"{VOL}/run/{run}/{os.path.basename(p)}"
            os.makedirs(os.path.dirname(q), exist_ok=True)
            subprocess.run(["cp", p, q], check=True)
            files.append([os.path.basename(p), os.path.getsize(p)])
    if files:
        store.commit()
    return {"name": name, "code": r.returncode, "log": r.stdout[-6000:], "files": files, "seconds": round(time.time() - t0, 1)}


@app.function(image=film_image, volumes={VOL: store}, cpu=2.0, memory=6144, timeout=3600, max_containers=80, scaledown_window=60)
def small(bundle: str, cmd: str, out: list, run: str, name: str) -> dict:
    return work(bundle, cmd, out, run, name)


@app.function(image=film_image, volumes={VOL: store}, cpu=8.0, memory=32768, timeout=7200, max_containers=8, scaledown_window=60)
def big(bundle: str, cmd: str, out: list, run: str, name: str) -> dict:
    store.reload()  # sees the pieces that the small machines have filmed
    return work(bundle, cmd, out, run, name)


@app.function(image=web_image, volumes={VOL: store}, secrets=[key], cpu=0.5, memory=2048, timeout=600, max_containers=6, scaledown_window=300)
@modal.asgi_app()
def web():
    import hmac
    import re
    import shutil

    from fastapi import Depends, FastAPI, HTTPException, Request
    from fastapi.responses import Response

    def door(req: Request):
        given = req.headers.get("authorization", "").removeprefix("Bearer ").strip()
        if not hmac.compare_digest(given.encode(), os.environ["ERGO_KEY"].encode()):
            raise HTTPException(401, "the key is missing or wrong")

    def plain(s: str) -> str:
        if not re.fullmatch(r"[A-Za-z0-9_-][A-Za-z0-9._-]{0,120}", s):
            raise HTTPException(400, "bad name")
        return s

    api = FastAPI(dependencies=[Depends(door)], docs_url=None, redoc_url=None, openapi_url=None)

    @api.get("/ping")
    def ping():
        return {"ok": True, "modal": modal.__version__}

    @api.put("/bundle/{name}/{part}")
    async def put(name: str, part: int, req: Request):
        body = await req.body()
        p = f"{VOL}/bundle/{plain(name)}/{part:04d}"
        os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, "wb") as fh:
            fh.write(body)
        await store.commit.aio()
        return {"bytes": len(body)}

    @api.post("/run")
    def run(job: dict):
        """{bundle, run, size, jobs: [{name, cmd, out}]}  ->  the numbers of the calls"""
        fn = {"small": small, "big": big}[job.get("size", "small")]
        b, r = plain(job["bundle"]), plain(job["run"])
        return {"calls": [[j["name"], fn.spawn(b, j["cmd"], j.get("out", []), r, j["name"]).object_id] for j in job["jobs"]]}

    @api.post("/poll")
    def poll(q: dict):
        res = {}
        for i in q["ids"]:
            try:
                res[i] = modal.FunctionCall.from_id(i).get(timeout=0)
            except Exception as e:
                if type(e) in (TimeoutError, modal.exception.TimeoutError):  # still running
                    res[i] = None
                else:  # the job itself broke down (it ran out of time or memory, or its result is gone)
                    res[i] = {"code": -9, "log": f"{type(e).__name__}: {e}"[:2000], "files": []}
        return res

    @api.post("/cancel")
    def cancel(q: dict):
        for i in q["ids"]:
            modal.FunctionCall.from_id(i).cancel()
        return {"ok": True}

    @api.get("/list/{run}")
    def ls(run: str):
        store.reload()
        return {os.path.basename(p): os.path.getsize(p) for p in sorted(glob.glob(f"{VOL}/run/{plain(run)}/*"))}

    @api.get("/file/{run}/{name}")
    def get(run: str, name: str, start: int = 0, size: int = 32 << 20):
        store.reload()
        p = f"{VOL}/run/{plain(run)}/{plain(name)}"
        if not os.path.exists(p):
            raise HTTPException(404, "no such file")
        with open(p, "rb") as fh:
            fh.seek(start)
            data = fh.read(min(size, 64 << 20))
        return Response(data, media_type="application/octet-stream", headers={"x-total": str(os.path.getsize(p))})

    @api.delete("/{kind}/{name}")
    def drop(kind: str, name: str):
        if kind not in ("run", "bundle"):
            raise HTTPException(400, "run or bundle")
        store.reload()
        shutil.rmtree(f"{VOL}/{kind}/{plain(name)}", ignore_errors=True)
        store.commit()
        return {"ok": True}

    return api
