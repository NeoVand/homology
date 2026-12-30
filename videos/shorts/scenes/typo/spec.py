import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('6'); FILM='6'; MUSIC=638; TAIL=3
PARTS=[('new','typo-24',0,-1,1.0),F('in india about fifteen','is the string',.9,648),F('and half of the string','the bowstring',1.0),F('when the scholars in','write in arabic',.9),F('and hundreds of years','of a robe',.7),F("in latin that's sinus",'sinus',1.0),F('so the most famous','a typo',0)]
NUM={'900':'nine hundred','1500':'fifteen hundred'}
CAPS="""This button is a *gtypo*.|And it’s almost|900 years old.
In India,|about 1500 years ago,|they looked at a circle,|and they saw a *gbow*.|This piece of the rim|is the wood,|and this straight line|is the string.
And half of the string|is exactly how far up you are.|So that’s our number.|They simply called it|the *gbowstring*.
When the scholars in Baghdad|took it over,|they wrote the word down|by its sound,|and without the vowels,|because that’s|how you write in Arabic.
And hundreds of years later,|somebody translated|their books into Latin,|saw the same letters,|and read a *rdifferent word*.|The fold of a robe.
In Latin, that’s *gsinus*.
So the most famous button|on the calculator|is a typo."""
