import re,html
sv=lambda n:re.sub(r'id="g"',f'id="g-{n}"',open(f'page/{n}.svg').read()).replace('url(#g)',f'url(#g-{n})')
im=lambda n,alt:f'<img src="{n}.jpg" alt="{alt}" loading="lazy">'
def say(*L): return '<div class="say">'+''.join(f'<p><b>{"Neo" if w=="N" else "Ellie"}</b> {t}</p>' for w,t in L)+'</div>'
door=lambda t:f'<p class="door"><b>Comes back later</b> {t}</p>'
hist=lambda t:f'<p class="door"><b>History</b> {t}</p>'
# title, from, to (seconds), kind, picture(s), text
S=[
('How often have you been around?',0,75,'kept',im('pond','The pond at night with the walker and the bench'),
 '<p>The pond, the bench and the question stay. The three people get faces. The one on the bench holds a cup from the first picture on, and only the very last line of the film asks what is in it. New: right at the start we say where all this is going.</p>'
 +say(('E','There are two big words in the title of this course, homology and cohomology. Homology is about ways that come back to where they started. Cohomology is about whoever keeps count of them. By the end of this video, you’ll have met both of them, here at this pond.'))),
('How long is once around?',75,200,'kept',im('roll','The wheel lays its rim down on the ground'),
 '<p>A circle is everyone who is equally far from the middle; last time, the birds drew one. Then the wheel with the drop of paint, the magnifying glass and 2π times the radius, as before. New: the two people who caught this number.</p>'
 +say(('N','Archimedes couldn’t roll his circle, so he trapped it. He drew one polygon just inside and one just outside, with ninety-six corners each, and the way around the circle had to lie between the two. That gave him the first three digits, more than two thousand years ago.'),('E','And in 1424, Jamshid al-Kashi wanted it so exact that a circle as large as the universe would come out right to the width of a horse’s hair. He worked out sixteen decimal places by hand, and they’re all correct.'))
 +door('A circle is a stretch of line with its ends glued together, 2.2.')),
('Can a cat get under the rope?',200,285,'new',im('cat','A black cat creeps under a rope, 16 centimeters above the grass')+f'<figure>{sv("rope")}</figure>',
 '<p>The globe, the rope and the cat come from the first version of video 5 and haven’t been used since. New is the end, and it turns a funny puzzle into the thread of the film: the rope also floats sixteen centimeters above a pond with dents.</p>'
 +say(('N','Put a rope around the whole Earth, forty thousand kilometers of it. Now make it one meter longer, and lift it evenly everywhere. Could a cat get under it?'),('E','Sixteen centimeters, all the way around the world. So yes, the cat gets through. And if you do the same with a football, it’s sixteen centimeters again.'),('N','It’s even the same with a pond that has dents. The size drops out, and the shape drops out. All that counts is that the rope goes around once. Let’s keep that in mind, because we’ll need it again.'))
 +door('Curvature that always adds up to whole turns, 4.8.')),
('And how much is inside?',285,335,'new',im('pizza','A pizza, cut into slices and laid out as a rectangle'),
 '<p>The pizza from the first version of video 5. It fits here because it is the same trick as with the wheel: make the round thing straight, then hold a ruler to it.</p>'
 +say(('E','We made the rim straight, and then we could measure it. So let’s do that with the whole pizza. Cut it into slices and put them side by side, one up and one down. Half of the crust is at the top now, and the other half is at the bottom. The more slices we take, the straighter it gets, and in the end it’s a rectangle. It’s as high as the radius and as long as half the crust.'))),
('How far have you turned?',335,465,'rebuilt',im('radian','The radius, bent along the rim six times and a bit')+f'<figure>{sv("dial")}</figure>',
 '<p>“You say how far you’ve turned by saying how far you’ve walked” stays. New: the word radian, the radius bent along the rim, and one dial with both scales, on which we convert in both directions.</p>'
 +say(('N','Take the radius and bend it along the rim. The angle that belongs to it is called one radian. That’s a bit more than fifty-seven degrees, and it fits around the circle six times and a bit, because once around is two pi.'),('E','So to get from degrees to radians, you only ask what part of a whole turn it is. Ninety degrees is a quarter, so it’s a quarter of two pi, and that’s half of pi. And the other way around, pi is half a turn, so it’s a hundred and eighty degrees.'))
 +hist('The 360 comes from Babylon, from the people who counted in sixties on the clay tablet in video 5. The word radian was first printed in 1873, in an exam in Belfast, set by the brother of Lord Kelvin.')),
('So where are you?',465,580,'kept',f'<figure>{sv("bow")}</figure>',
 '<p>Cosine and sine as the two marks of your address, and Pythagoras taking a walk around the pond. This part stays as it is, only the walker is new. At the end, the picture on the circle turns into a bow, and that leads to the next part.</p>'
 +door('This line, (cos 2πt, sin 2πt), is the first loop of 2.3.')),
('The mistake on every calculator',580,650,'new',im('robe','A robe, and the word jyā written in Arabic letters')+im('calc','A pocket calculator with a golden sin button'),
 '<p>You remembered right: this story isn’t in any of the uploaded videos. The bow, the robe and the calculator are ready. New: the bow lies exactly on our circle, so you can see that half of its string really is the sine.</p>'
 +say(('N','In India, somebody looked at the circle and saw a bow with its string. Half of that string is exactly our number, and they called it jya, the bowstring.'),('E','In Arabic, they wrote the word down by its sound, and without the vowels. Hundreds of years later, somebody translated it into Latin, saw the same letters and read a different word, the fold of a robe. In Latin that’s sinus. So the most famous button on the calculator is a mistake, and it’s almost nine hundred years old.'),('N','And the cosine is simply the sine of whatever is missing to a right angle.'))),
('And when were you there?',650,740,'kept',im('spring','The walk pulled apart in time, two turns of a spring'),
 '<p>The clock, the spring and the two waves stay. They look good, and they answer your old question what t is.</p>'+door('This spring is the lift of a loop, 2.3.')),
('The one in the boat',740,860,'kept',im('boat','A young person in a rowing boat points a lamp across the water')+im('lamp','The lamp follows the walker around the pond'),
 '<p>The tree, the glove, the moon, the lamp that turns, and then we push and pull the path. This part stays. The boat gets a close view, and the one with the lamp gets a face, because this is the most important person in the film.</p>'+door('Turning with the walker is exactly what the angle form does, 4.4.')),
('Twice, three times, backwards',860,1000,'new',f'<figure>{sv("winding")}</figure>',
 '<p>This is what was missing. First the walker goes around twice, then three times, then backwards, and the lamp counts 2, 3 and −1. Then the path stays where it is, and the boat sails through it.</p>'
 +say(('N','Now leave the path as it is, and let the boat move. Every field has a number of its own, and whenever the boat crosses the path, the number changes by exactly one.'),('E','You’re using this all the time, by the way. When a computer draws a letter, it asks every point how often the outline goes around it. Zero means paper, and everything else is ink.'))
 +door('Loops as numbers you can add, 2.3. Two paths wound around each other, 3.7. The same number proves that every polynomial equation has a solution, 3.5.')),
('How often does the coin turn?',1000,1070,'new',f'<figure>{sv("coin")}</figure>',
 '<p>A puzzle that nearly everyone gets wrong, and it closes the circle to the rope.</p>'
 +say(('N','Here are two equal coins. One stays where it is, and the other one rolls around it once. How often does it turn on the way?'),('E','It’s twice. One turn because it rolls along the rim, and one more because the rim itself goes around once. In 1982 a question like this was in the college entrance exam in America. There were five answers to choose from, and all five were wrong. Three students wrote in, and three hundred thousand exams had to be scored again.'),('N','And that’s also why the rope didn’t care about the size of the Earth. Going around once costs one turn, and one turn costs two pi.'))),
('Where this is going',1070,1160,'rebuilt',f'<figure>{sv("crystal")}</figure>',
 '<p>Here the two big words come back and get a face each. Then the sphere and the torus, and the crystal, drawn new and exact.</p>'
 +say(('E','So now we can say who’s who. The path that comes back is what homology is about. The one who holds the lamp is what cohomology is about. And the winding number is what you get when the two of them meet.'),('N','On a sphere, nobody needs a lamp, because every path can be pulled together to a point. On a torus you need two of them, because there are two ways around.'),('E','And in this crystal, there’s a little loop in every hexagon, and they all go the same way. Wherever two hexagons touch, the loops run against each other and cancel. Add them all up, and only the rim is left. That’s the first thing we’re going to calculate in homology.'))
 +hist('David Thouless, Nobel Prize 2016, with his portrait. He showed that the steps in the crystal are whole numbers because something goes around.')+door('Loops that cancel and leave the rim, 3.1 and 3.2. The lamps of the torus, 4.2. The steps of the crystal, 4.8 and 5.3.')),
('Tea or coffee?',1160,1200,'kept','',
 '<p>The answer in one plain sentence, and the bag closes with a click. No toothbrush. Then the look goes back to the cup from the first picture. “Tea or coffee?” “Yes.” That is the door to the next video, in which “or” means something else than at home.</p>'),
]
assert S[0][1]==0 and S[-1][2]==1200 and all(a[2]==b[1] for a,b in zip(S,S[1:])); m=lambda t:f'{t//60}:{t%60:02d}'
kind={'kept':'stays','rebuilt':'rebuilt','new':'new'}; tot={k:sum(b-a for _,a,b,q,*_ in S if q==k) for k in kind}; print({k:m(v) for k,v in tot.items()})
bars=''.join(f'<a href="#p{i}" class="{k}" style="flex:{b-a} 1 0" title="{html.escape(t)}"><span>{m(a)}</span></a>' for i,(t,a,b,k,*_) in enumerate(S))
lst=''.join(f'<li class="{k}"><a href="#p{i}">{t}</a> <span>{m(b-a)}</span></li>' for i,(t,a,b,k,*_) in enumerate(S))
parts=''.join(f'<section class="part{"" if p else " bare"}" id="p{i}"><div class="pics">{p}</div><div class="txt"><p class="when {k}">{m(a)} to {m(b)}, {kind[k]}</p><h3>{t}</h3>{x}</div></section>' for i,(t,a,b,k,p,x) in enumerate(S))
N=[('The heads are balls without faces','Three real people, see the drafts above. Their movements stay.'),
('The history of the sine is missing','A part of its own, 9:40. It isn’t in any uploaded video.'),
('Only 0 and 1 as winding numbers','2, 3 and −1, and a whole map of numbers, 14:20.'),
('The swirls don’t match the hexagons','One loop in the middle of every hexagon, all the same way around, calculated instead of scattered, 17:50.'),
('Radians without the word','The word, the bent radius and a dial with both scales, 5:35.'),
('What a circle is, how long it is, how much is inside','Circle and rim from 1:15, the rope and the cat from 3:20, the pizza from 4:45.'),
('Nine minutes of space','11:28 becomes 20:00.'),
('Better links to what’s coming','Every part says where it comes back, with the chapter as a footnote.'),
('More interesting history','Archimedes, al-Kashi, Belfast 1873, the bowstring, the exam of 1982, Thouless.'),
('Not a word of homology or cohomology','In the first minute as a promise, and near the end each of them gets a face: the walker and the one with the lamp.'),
('The toothbrush','Gone. The film ends with the cup.')]
notes=''.join(f'<tr><td>{a}</td><td>{b}</td></tr>' for a,b in N)
T=open('tpl.html').read()
for k,v in dict(BARS=bars,LIST=lst,PARTS=parts,NOTES=notes,NEW=m(tot['new']+tot['rebuilt'])).items(): T=T.replace('{{'+k+'}}',v)
assert '{{' not in T; open('page/index.html','w').write(T); print(len(T))
