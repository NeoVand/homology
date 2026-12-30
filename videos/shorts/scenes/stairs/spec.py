import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('1'); FILM='1'; MUSIC=452; TAIL=3
PARTS=[('new','stairs-24',0,-1,1.0),F('every flight goes up','where you started',1.1,459),F('nothing is wrong at any','a cohomology class',1.0),F('the same thing happens with','heights on a map',.9),F('cohomology measures exactly','local to global',0)]
NUM={}
CAPS="""You could climb this staircase|*gforever*,|and never get any higher.
Every flight goes up,|and every corner on its own|is perfectly possible.|But if you keep climbing,|you arrive back|where you started.
Nothing is wrong|at any single place.|It’s only wrong *gas a whole*.|And this is more than a drawing.|Roger Penrose,|who published it|with his father in 1958,|later pointed out|that the impossibility|is quite literally|a *gcohomology class*.
The same thing happens|with a network of sensors.|Every pair of neighbors agrees,|and still, the readings|don’t come from any one picture.|It happens with exchange rates,|and with heights on a map.
Cohomology measures|exactly what stands in the way.|It’s the mathematics|of going *gfrom local to global*."""
