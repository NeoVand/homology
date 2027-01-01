# motion.py film.mp4 … : does everything that moves run smoothly? Looks at every single picture (four films or parts at once). Prints the moments in which something jumps (one step is more than twice as large as the steps around it) or stands still in the middle of a movement
import sys, cv2, numpy as np
from concurrent.futures import ProcessPoolExecutor
def one(f):
    cv2.setNumThreads(1); c = cv2.VideoCapture(f); fps = c.get(cv2.CAP_PROP_FPS) or 60; p = None; b = []
    while True:
        ok, x = c.read()
        if not ok: break
        g = cv2.resize(x[::2, ::2], (480, 270), interpolation=cv2.INTER_AREA).astype(np.int16)
        if p is not None: b.append(np.abs(g - p).max(2).reshape(27, 10, 48, 10).mean((1, 3)))
        p = g
    B = np.array(b); m = B.reshape(len(B), -1).max(1); J = []; S = []
    for i in range(4, len(m) - 4):
        A, Z = np.median(m[i-4:i]), np.median(m[i+1:i+5])
        if m[i] > 4 and m[i] > 2 * max(A, Z): y, x = divmod(int(B[i].argmax()), 48); J.append((round((i + 1) / fps, 2), round(float(m[i])), x * 40 + 20, y * 40 + 20))
        if min(A, Z) > 2 and m[i] < .3 * min(A, Z): S.append(round((i + 1) / fps, 2))
    return f, J, S
if __name__ == '__main__':
    with ProcessPoolExecutor(4) as ex:
        for f, J, S in ex.map(one, sys.argv[1:]): print(f.split('/')[-1], 'jumps', len(J), J[:12], 'stops', len(S), S[:12])
