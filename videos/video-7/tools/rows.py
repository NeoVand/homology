# where the lines of text stand (px of 1080): bottom of the letters that have no descender, from the brightness of the right half
import cv2,sys,numpy as np
for f in sys.argv[1:]:
    im=cv2.imread(f); im=cv2.resize(im,(1920,1080)) if im.shape[0]!=1080 else im; g=im[:,960:1880].max(2).astype(int); r=(g>150).sum(1); on=False; o=[]
    for y,v in enumerate(r):
        if v>6 and not on: a=y; on=True
        if v<=6 and on: on=False; o.append((a,y))
    print(f.split('/')[-1],o,'left',int(np.where((im[300:460,900:1300].max(2)>150).any(0))[0][0])+900)
