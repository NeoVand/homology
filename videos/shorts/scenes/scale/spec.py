import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('5'); FILM='5'; MUSIC=890; TAIL=3
PARTS=[('new','scale-24',0,-1,.9),F('start with a single tile','is peter tait',.8),F("he's bald",'to his chest',.8),F('they have nothing','their average gray',.8),F('look too coarsely','the engraving counts',.9),F("and now it's leopold",'comparing scratches',.9),F('look too closely','see what we see',.9),F('go through all the scales','scales in a row',.9),F('what stays for a long','we call noise',0)]
NUM={'200,000': 'two hundred thousand'}
CAPS="""Who looks|most like *gDescartes*?|That depends on|how closely you look.
Start with a single tile.|Then every portrait|is just one shade of gray.|And now the closest one|to Descartes|is *tPeter Tait*.
He’s bald,|and his beard|goes down to his chest.
They have nothing in common|except their average gray.
Look too coarsely,|and everybody looks alike.|So let’s go the other way,|and take 200,000 tiles,|so fine that every single line|of the engraving counts.
And now|it’s *rLeopold Vietoris*,|with short hair|and a mustache.|We aren’t comparing|faces anymore.|We’re comparing scratches.
Look too closely,|and nobody|looks like anybody.|Somewhere in between,|the numbers see|what we see.
Go through all the scales,|one after the other,|and keep an eye|on what *gstays*.|Look, the neighbors|come and go,|but *vLeibniz* stays|for four scales in a row.
What stays for a long time,|we *gtrust*.|What comes and goes,|we call noise."""
