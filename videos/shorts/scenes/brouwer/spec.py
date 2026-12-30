import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('1'); FILM='1'; MUSIC=395; TAIL=3
PARTS=[('new','brouwer-24',0,-1,1.0),F('take a disk and','exactly where it started',.9),F("and there's no way around",'fixed point theorem',1.0),F('john nash used this','up in economics',0)]
NUM={}
CAPS="""Stir this|as much as you like.|*gOne point* always ends up|exactly where it started.
Take a disk,|and move all its points around|continuously,|any way you like,|without leaving the disk.|At least *gone* of them|ends up exactly|where it started.
And there’s no way around it.|This is Brouwer’s|fixed point theorem.
John Nash used this theorem|to prove|that every finite game|has an equilibrium.|So a fact about|the points of a disk|ends up in economics."""
