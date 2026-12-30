import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('2'); FILM='2'; MUSIC=545; TAIL=3
PARTS=[('new','khwarizmi-24',0,-1,1.0),F('in the early ninth','solving equations',.9),F('one of the two moves','word algebra comes from',1.0),F("we're looking for a number",'thirty nine together',.9),F('he solved it with tiles',"side is eight",.9),F('then x plus five','x is three',1.0),F("that's where he stopped",'he stopped',.5),F('eight times eight is','sixty four too',.8),F('so x plus five can also','x is minus thirteen',1.0),F('a second answer','other side of zero',0)]
NUM={'39':'thirty nine','10x':'ten x','25':'twenty five','64':'sixty four','8':'eight','5':'five','3':'three','13':'thirteen','al-Khwarizmi':'al khwarizmi'}
CAPS="""This man gave *galgebra* its name.|And he solved equations|with tiles.
In the early ninth century,|in Baghdad,|Muhammad ibn Musa|al-Khwarizmi|wrote a book|about solving equations.
One of the two moves|in its title is *gal-jabr*,|and that’s where|the word algebra comes from.
We’re looking for a number.|Its square, and ten times|the number itself,|make 39 together.
He solved it with tiles.|Here’s a square with side x.|Cut the 10x into two strips,|five wide,|and lay them along two sides.|It’s almost a square.|Only a corner is missing,|five by five.
25.|So let’s fill it in.|And whatever we do on one side,|we do on the other.|39 plus 25 is 64.
Now it’s a whole square,|and it has 64 tiles,|so its side is 8.|Then x plus 5 is 8,|and *gx is 3*.
That’s where he stopped.
8 times 8 is 64,|but *vminus 8 times minus 8*|is 64, too.|So x plus 5|can also be minus 8,|and then *vx is minus 13*.
A second answer.|And it was there all along,|on the *gother side of zero*."""
