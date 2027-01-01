import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('8'); FILM='8'; MUSIC=398; TAIL=3
PARTS=[('new','hat-24',0,13,.9),F('take a round sheet','like a saddle',.9),F('here\'s a line and','meet the first one',.9,440),('new','hat-24',14,-1,0)]
NUM={}
CAPS="""You can make a piece|of *ganother world*|out of a sheet of paper.
Take a round sheet of paper,|and cut a slice out.|Now there’s a gap.|Pull the two edges together,|and the sheet|can’t stay flat anymore.|It closes up, like a *that*.|And now|the other way around.|Cut the sheet open,|and put an extra slice *gin*.|Before, something was missing,|and now, there’s too much.|So it goes up here,|and down there,|like a *gsaddle*.
Here’s a line,|and here’s a point beside it.|In a world with so much room,|lines can run away|from each other.|Make the saddle|bigger and bigger,|and they only get|farther apart.|So there are *tmany lines*|through this point|that never meet the first one.
On a flat sheet,|there’s *gexactly one*.|So by counting these lines,|you can tell|what kind of world|you live in."""
