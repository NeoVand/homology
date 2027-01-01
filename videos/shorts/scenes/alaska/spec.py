import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('8'); FILM='8'; MUSIC=640; TAIL=3
PARTS=[('new','alaska-24',0,11,.9),F('on a ball the straightest','the equator',.9),('new','alaska-24',12,-1,.9),F('on a flight from new york','heading for alaska',0)]
NUM={}
CAPS="""Why does a flight|from New York to Tokyo|go past *gAlaska*?
On a ball,|the straightest lines|are the *ggreat circles*,|like the equator.
Pull a string tight|between the two cities|on a globe,|and that’s where it goes.
On a flight|from New York to Tokyo,|take the ball,|or you’ll wonder why the pilot|is heading for Alaska."""
