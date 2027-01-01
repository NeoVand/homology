import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('8'); FILM='8'; MUSIC=1331; TAIL=3
PARTS=[('new','cards-24',0,-1,.8),F('it begins with a promise','was kept',2.2),F('the one with the rain','back the promise is broken',0)]
NUM={}
CAPS="""Here’s a test|with *gfour cards*,|and nearly everybody|gets it wrong.
It begins with a promise.|When it rains,|the street gets wet.|And here are four days.|Each card has the weather|on one side,|and the street|on the other.|Which cards|do you *ghave to* turn over,|to find out whether|that promise was kept?
The one with the rain,|of course.|If there’s a dry street|behind it,|the promise is broken.|And then, I’d take the one|with the *rwet street*.|Nearly everybody does.|Peter Wason, a psychologist,|tried it out in the sixties.|But that’s the converse.|Behind a wet street,|there may be rain,|or there may be|our neighbor with the car.|Both are fine,|because nobody has promised|that only rain|makes a street wet.|Then it’s the *tdry street*.|That’s the contrapositive.|If the street is dry,|then it can’t have rained.|And if it says rain|on the back,|the promise is broken."""
