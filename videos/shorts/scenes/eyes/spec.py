import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('7'); FILM='7'; MUSIC=461; TAIL=3
PARTS=[F('two researchers in england','from there to here',.9),F('the people who are good','on the page',0)]
NUM={}
CAPS="""Two researchers in England|have recorded|where people look|when they read a proof.|You’d expect|that mathematicians|go straight down the page,|only faster.|But their eyes *gkeep jumping*,|back to the line before,|and forward again.|They’re asking all the time,|how did we get|from there to here?
The people who are good at this|don’t race through it.|They *ggo back more often*.|If a page takes you an hour,|*gyou’re not slow*.|That’s how much there is|on the page."""
