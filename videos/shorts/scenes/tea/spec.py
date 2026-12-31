import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('7'); FILM='7'; MUSIC=1; TAIL=3
PARTS=[F('would you like tea','fine as well',.9),F('when we talk we guess','the smallest ones',0)]
NUM={}
CAPS="""Would you like *gtea or coffee*?|If you say *gyes* at home,|nobody brings you anything.|On a page of mathematics,|yes is a perfectly good answer.|There, *gor* means|at least one of the two,|and if you’d like both,|that’s fine as well.
When we talk, we guess|what the other one means,|and if we guess wrong,|we ask.|On a page,|there’s *rnobody to ask*.|So people have agreed|on what every word|and every symbol means,|down to the *gsmallest ones*."""
