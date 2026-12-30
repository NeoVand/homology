import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('5'); FILM='5'; MUSIC=1098; TAIL=3
PARTS=[('new','rat-24',0,8,1.0),F('the rat runs around','list of numbers',.9,1100),F('and a long list','what stays',1.0,1115),F('and what stayed was','a torus',1.3,1130),F('the box is flat','in two directions',.9),('new','rat-24',9,-1,.9),F('and the rat has','no idea',0)]
NUM={}
CAPS="""There’s a *gtorus*|in the brain of a rat.
The rat runs around in a box,|and researchers listen|to the cells|that tell it where it is.|At any moment,|each of these cells|is more or less active.|So every moment|is a long list of numbers.
And a long list of numbers|is an address.|So every moment is a *gpoint*,|and a run through the box|is a cloud in a space|that nobody can look into.|But you can calculate|the distances,|and let them grow,|and see what stays.
And what stayed|was a *gtorus*.
The box is flat.|But the map of it,|the one in the rat’s head,|closes up|in two directions.
If the rat keeps going|in one direction,|it comes back|to the same place on the map.
And the rat has no idea."""
