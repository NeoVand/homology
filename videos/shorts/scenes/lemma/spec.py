import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('8'); FILM='8'; MUSIC=886; TAIL=3
PARTS=[('new','lemma-24',0,9,.9),F('take two words and count','it\'s two',.9),F('that\'s called the edit','was only two',.9),('new','lemma-24',10,-1,0)]
NUM={}
CAPS="""How far is it|from a *glemma*|to a *gllama*?
Take two words,|and count how many letters|you have to change,|to turn one into the other.|Lemma, and llama.|This letter, and this one.|So from a lemma to a llama,|it’s *gtwo*.
That’s called|the *gedit distance*.|Is that a joke?|No, that’s a distance.|Between two different words,|it’s never zero.|It’s the same|there and back.|And a detour is never shorter.|Go by way of comma.|From lemma to comma,|it’s *ttwo*,|and from comma to llama,|it’s *tthree*.|That makes five,|and the direct way|was only *gtwo*.
And that’s how|a spell checker|guesses which word|you meant.|It looks for|the *gclosest* one."""
