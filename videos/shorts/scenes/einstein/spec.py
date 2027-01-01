import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('8'); FILM='8'; MUSIC=675; TAIL=3
PARTS=[('new','einstein-24',0,-1,.9),F('in 1854 bernhard','they belonged',0)]
NUM={'1854': '1854', '1919': '1919'}
CAPS="""He was only curious.|And *gsixty years later*,|Einstein needed exactly|what he had found.
In 1854, Bernhard Riemann|asked what would happen|if a space was curved|in one place,|and nearly flat in another.|Back then,|that was *gpure curiosity*.|And sixty years later,|Albert Einstein|needed exactly that.|The sun *gbends the space*|around it.|So light that passes|close to the sun|has to take|a curved way.|In 1919, during an eclipse,|people could see it.|The stars beside the sun|weren’t quite|where they belonged."""
