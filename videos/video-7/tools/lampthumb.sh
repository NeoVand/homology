#!/bin/bash
# lampthumb.sh A|B|C OUT : the integral lamp in the house layout, with its soft light on the pages
cd /tmp/claude-0/s/522685247607/scratchpad/series; K=$1; O=$2
X=478; Y=548; W=${3:-790}
R=$(../pyv/bin/python -c "
import cv2,numpy as np
im=cv2.imread('ep07/thumb/l${K}1t.png',-1); h,w=im.shape[:2]; print(h/w)")
EX=$(python3 - <<P
W,R,X,Y=$W,$R,$X,$Y; H=W*R; L=X-W/2; T=Y-H/2; px=lambda u:L+u*W; py=lambda v:T+v*H
# the light: from the rim of the shade (u .52-.77, v .385) down to the pages (u .33-.93, v .78)
a,b,c,d=px(.535),px(.755),px(.965),px(.335); y0,y1=py(.385),py(.80)
print(f"<svg width='1920' height='1080' style='left:0;top:0;'><defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#f4b650' stop-opacity='.56'/><stop offset='.45' stop-color='#d98f34' stop-opacity='.24'/><stop offset='1' stop-color='#d98f34' stop-opacity='.05'/></linearGradient><filter id='f' x='-20%' y='-10%' width='140%' height='120%'><feGaussianBlur stdDeviation='13 5'/></filter></defs><path d='M{a:.0f} {y0:.0f} L{b:.0f} {y0:.0f} L{c:.0f} {y1:.0f} L{d:.0f} {y1:.0f} Z' fill='url(#g)' filter='url(#f)'/></svg>")
P
)
node thumb.mjs $O "$(python3 -c "
import json,sys
print(json.dumps(dict(n='7',big=['How to read','<span style=\"color:#f0c674\">mathematics</span>'],it='',img='ep07/thumb/l${K}1t.png',x=$X,y=$Y,w=$W,fs=166,glow=.30,gap=279,lh=1.09,sg=4,extra=sys.argv[1])))" "$EX")"
