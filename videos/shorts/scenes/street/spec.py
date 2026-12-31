import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('7'); FILM='7'; MUSIC=1462; TAIL=3
PARTS=[F('when it rains','washing the car',1.0),F('watch out for the short words','short words',.8),F("if you don't know what a kernel",'right over them',0)]
NUM={}
CAPS="""When it rains,|the street gets wet.|Now look out of the window.|The street is wet.|So *gdid it rain*?|Our neighbor|is *twashing the car*.
Watch out|for the *gshort words*.
If you don’t know|what a kernel is,|you notice it,|and you look it up.|The *rdangerous* ones|are so short|that you read right over them."""
