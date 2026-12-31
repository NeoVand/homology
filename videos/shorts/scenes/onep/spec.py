import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('7'); FILM='7'; MUSIC=398; TAIL=3
PARTS=[('new','onep-24',0,-1,.9),F('alfred whitehead and bertrand','after page after page',.9),F("there's a small remark",'one equals two',.8),F('and addition only comes','occasionally useful',.9),F("you're never lost",'see the thought',0)]
NUM={'360': 'three hundred and sixty'}
CAPS="""These two needed|more than *g360 pages*,|just to get to|*gone plus one*.
Alfred Whitehead|and Bertrand Russell|wanted to take nothing|for granted,|not even what a number is.|They begin|with a few rules of logic,|and build everything else|from there.|And it looks like this.|Page, after page, after page.
There’s a small remark.|From this, it will follow,|once we’ve defined addition,|that *gone plus one equals two*.
And addition only comes|in the second volume.|There, it’s finally proved,|and right below it, it says:|The above proposition|is *goccasionally useful*.
You’re never lost|at a single step,|and you can’t see|where it’s going.|The gaps aren’t there|to annoy you.|They’re there so that you|can *gsee the thought*."""
