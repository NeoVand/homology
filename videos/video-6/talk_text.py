# video 6, second version: "How often did you go around?" One thread: going around once always costs two pi, whatever you go around. The wheel, the rope, the angle, the coin and the lamp all find it again,
# and whoever looks at the walker from the middle has turned a whole number of times. The path is what homology is about, the one with the lamp is what cohomology is about.
# M = Neo, A = Ellie; a number = seconds of silence after the turn
SECTION_PAUSE=2.6
T=[
('open',[
('M',"You're walking around a pond at night, with a lantern in your hand. When you get back to the bench where you started, somebody is sitting there with a cup of something hot, and they'd like to know how often you've been around. But all they can see is that you're here now.",1.2),
('A',"Last time, we packed a ruler, and it's no help at all. From the bench to the bench, the distance is zero. It's zero after one round, it's zero after ten, and it's zero if you've never left.",0.5),
('M',"So a ruler knows where you are, but it doesn't know how you got there. For that, we need something that looks like school at first, a circle, an angle, a sine and a cosine. But at the end of it, there's a number that behaves differently from every number we've packed so far. And with that number, topology begins.",0.8),
('A',"And it opens the door to the two big words in the title of this course. Homology is about ways that come back to where they started, like your walk around the pond. And cohomology is about whoever keeps count of them. By the end of this walk, you'll have met both of them, right here at the water.",0.8),
('M',"So let's take it step by step. First, how long is once around? Then, where are you, when you've walked a part of the way? And then, how often did you go around, even if you didn't walk in a nice circle at all?"),
]),
('wheel',[
('A',"A circle is simply everyone who's equally far from the same point. Last time, the birds drew one for us, when they all flew off and went five. That's easy to say, but it's hard to measure, because a ruler is straight, and a circle never is.",0.8),
('M',"So let's make it straight. Take a wheel, and put a drop of paint on its rim. Then roll it along the ground, until the drop touches the ground again. Now the whole rim has been laid down as a straight line, and you can hold a ruler to it.",1.6),
('A',"It's a bit more than three times as long as the wheel is wide. Three point one four one five nine, and so on, and that number is called pi.",0.5),
('M',"And it's the same number for a coin, and for a Ferris wheel. Why should it be?",0.8),
('A',"Because a large circle is only a small one under a magnifying glass. The glass makes everything longer by the same factor, the way across, and the way around. So the one still fits into the other exactly as often as before.",1),
('M',"The way from the middle to the rim is called the radius, and the way across is twice as long. So the way around is two pi times the radius. And for a circle with radius one, it's simply two pi, a little more than six."),
]),
('pi',[
('M',"Rolling a wheel only gets you so far, though. The wheel slips a little, and the ruler isn't perfect. More than two thousand years ago, Archimedes had a better idea. If you can't measure the circle, you can still trap it.",0.7),
('A',"He put one polygon inside of it, and another one around it. They're made of straight sides, so he could work out exactly how long they are. And the circle has to be longer than the one, and shorter than the other. With six corners, there's still a lot of room between them. With twelve, it gets tight. He went on until he had ninety-six corners, and then he knew the first digits, three point one four.",1.4),
('M',"And after him, people wanted more and more of them. In 1424, in Samarkand, Jamshid al-Kashi wanted pi so exactly that a circle as large as the whole universe would come out right to the width of a horse's hair. He worked out sixteen decimal places by hand, and every one of them is right.",0.8),
('A',"It never ends, and it never repeats. But as soon as anything goes around, it's there, even where nobody expects it."),
]),
('rope',[
('M',"Here's one that hardly anybody believes. Put a rope around the whole Earth, forty thousand kilometers of it. Now make it just one meter longer, and lift it up evenly, everywhere. How high does it float? Could a cat get under it?",2.2),
('A',"One meter, on forty thousand kilometers. You'd think that nobody would even notice. But it's sixteen centimeters, all the way around the world. So yes, the cat gets through, wherever it likes.",1.4),
('M',"And the reason is what we've just found out. The way around is two pi times the radius. So if the rope gets one meter longer, the radius grows by one meter divided by two pi, and that's sixteen centimeters. How large it was before doesn't matter at all. With a football, it's sixteen centimeters again.",1.4),
('A',"And it goes even further. Take a pond with bumps and dents, and walk around it, always one step away from the water. Your way is longer than the edge of the pond, and it's longer by two pi steps, whatever the pond looks like. You turn a little too far here, and you turn back a little there, but all in all, you've turned around once.",1.2),
('M',"So the size drops out, and the shape drops out. All that counts is that you've gone around once, and that costs two pi. Let's keep that in mind, because we'll need it again."),
]),
('pizza',[
('A',"And if we know how long the rim is, do we also know how much is inside? We've made a rim straight, and then we could measure it. So let's do that again, with something that has an inside. Let's order a pizza.",1),
('M',"Cut it into slices, and put them side by side, one up, and one down. Half of the crust is at the top now, and the other half is at the bottom. It's still quite bumpy. But if you take more slices, the bumps get flatter, and if you take even more, it's a rectangle.",2),
('A',"Only a mathematician would do that to a pizza. But now we can measure it. It's as high as the radius, and it's as long as half of the crust, and that's pi times the radius. So what's inside is pi times the radius squared. And nothing was stretched, and nothing was lost, except maybe the appetite."),
]),
('angle',[
('M',"Now let's go back to the pond, and walk only a part of the way. How do you say how far you've turned? At school, once around was three hundred and sixty degrees. That comes from Babylon, from the people who wrote the root of two on a piece of clay, and it's handy, because you can divide it by almost anything. But somebody had to choose it.",0.8),
('A',"There's another way that nobody had to choose. Take the radius, and bend it along the rim. It reaches this far, and the angle that belongs to it is called one radian. It's a bit more than fifty-seven degrees. Now do it again, and again. Two, three, four, five, six, and a bit. And the bit is what makes it two pi.",1.4),
('M',"So if our pond has the radius one, then an angle is simply how far you've walked. Once around is two pi. Half the way around is pi. And a quarter of the way is half of pi.",1),
('A',"And that's how you get from the one to the other. You only have to ask what part of a whole turn it is. Sixty degrees is a sixth of a whole turn, so it's a sixth of two pi, and that's a third of pi. And back again, a quarter of pi is an eighth of a whole turn, so it's an eighth of three hundred and sixty, and that's forty-five degrees.",1.6),
('M',"The word itself is quite young. It was first printed in 1873, in an exam in Belfast, by James Thomson. His brother was Lord Kelvin, who believed that atoms are little knots, and those knots will come back in this course.",1),
('A',"And there's something else that's nice about it. This number doesn't have to stop after one round. Keep walking, and it goes on to four pi, and to six pi. And if you turn back, it gets smaller again. So the answer to our question is hiding in there. But only for someone who has been counting the whole time."),
]),
('where',[
('M',"The one on the bench hasn't. They only see where you are. So let's find out how much that tells them. You've walked a part of the way, and we'd like to have your address.",0.6),
('A',"We put the zero in the middle of the pond. Then the bench is at one, zero, one to the right, and not up or down at all. And now you walk. On the line that goes across, we mark how far to the right you are. And on the line that goes up, we mark how far up you are. Those two marks are your address, and they move while you're walking.",1.6),
('M',"They have names. The first one is called the cosine of the way you've walked, and the second one is called the sine. And that's all they are. They look like formulas that somebody has to work out, but they're really the answer to a question. I've walked this far around, so where am I?",1),
('A',"After a quarter of the way, you're at the very top. The cosine is zero, and the sine is one. After half the way, you're on the far left, at minus one, and zero. And after an eighth of the way, right in the middle between the bench and the top, both numbers are equal. But how large are they?",1.2),
('M',"For that, we do need the ruler. The way across, the way up, and the line back to the middle make a triangle with a right angle, and its long side is one, because everybody at the edge of the pond is one away from the middle. So the two squares together are always one. If both are equal, each of them is a half, and the number itself is the root of a half, a bit more than zero point seven.",0.8),
('A',"So cosine squared plus sine squared is one. Many people had to learn that by heart. But it's just the theorem of Pythagoras, taking a walk around a pond."),
]),
('sine',[
('M',"But why is it called sine? That word has nothing to do with walking around a pond, and it got onto every calculator by mistake.",0.7),
('A',"In India, about fifteen hundred years ago, they looked at a circle, and they saw a bow. This piece of the rim is the wood, and this straight line is the string. And half of the string is exactly how far up you are, so that's our number. They simply called it the bowstring.",1.4),
('M',"When the scholars in Baghdad took it over, they wrote the word down by its sound, and without the vowels, because that's how you write in Arabic. And hundreds of years later, somebody translated their books into Latin, saw the same letters, and read a different word. The fold of a robe. In Latin, that's sinus.",1.6),
('A',"So the most famous button on the calculator is a typo, and it's almost nine hundred years old.",1.2),
('M',"And the cosine is only short for the sine of the rest. If you've walked a third of pi, then a sixth of pi is still missing to the top. And the sine of what's missing is your cosine."),
]),
('time',[
('M',"Now back to the one on the bench. After one round, the two marks are exactly where they were at the start. And after two rounds, they are again. The address repeats itself, over and over. So if all you know is the place, then there's no way to tell how often.",0.6),
('A',"Then we've thrown something away that we should have kept. We've only looked at where you were, and not at when.",0.6),
('M',"So let's put a clock next to the pond. When you set off, it shows zero, and when you're done, it shows one. And whatever it shows in between, we call that T. If you walk around once, at an even pace, then at a half you've walked half of two pi, and at a quarter, a quarter of it. So at the time T, you've walked two pi times T, and your address is the cosine of that, and the sine of that.",1.4),
('A',"And now we give every moment a place of its own. We take the circle, and pull it apart along the time. The start stays where it is, and the later it is, the further it moves to the right.",3),
('M',"It's a spring. And on a spring, you can count. One round has one turn. If you go around twice before the clock shows one, it has two turns. With three rounds, it has three. And if you walk in the other direction, it's wound the other way.",1.2),
('A',"If you look at it from the front, all the moments lie on top of each other. That's the circle again, and that's what the one on the bench sees. But look at it from the side, and you see how high up you were at every moment. That's where the famous wave comes from. It's the sine, and from above, it's the cosine. It's one and the same walk, seen from two sides."),
]),
('wobble',[
('M',"But wait. Nobody walks like that. You take a wide curve around a tree. You drop a glove, and you go back for it. You stop, and you look at the moon. That's not a circle anymore, and it's longer than two pi, so the length doesn't tell us anything. How often did you go around now?",1),
('A',"Let's ask somebody else. Not the one on the bench, but someone who's sitting in a boat, in the middle of the pond, and who always points a lamp at you. They don't know how far you've walked. But they do know how far they've turned.",2.2),
('M',"When you go back for your glove, the lamp turns back, too, and that part cancels out. When you walk around the tree, the lamp hardly notices. And when you're back at the bench, it points in the same direction as in the beginning. So all in all, it has made a whole number of turns. One, or two, or none at all. But never one and a half.",1.2),
('A',"And now you can see what's so different about that number. A length can get a little longer, and an angle can get a little wider. But a whole number can't change a little. So take the path, and push it, and pull it, as much as you like, as long as nothing tears. The length changes all the time. The number of turns doesn't move. It would have to jump, and it has no reason to.",2.4),
('M',"It's called the winding number."),
]),
('more',[
('A',"And how large can it get? Walk around the pond twice before you sit down, with as many curves as you like, and the lamp has made two turns. Walk around three times, and it's three. And if you walk the other way around, the lamp turns the other way, too, and we count minus one.",1.6),
('M',"By now, your path crosses itself all over the place, but the one in the boat never loses count. Is there nothing at all that could confuse them?",0.7),
('A',"One thing. You can pull the path across the boat. Then, for a moment, you're exactly where the lamp is, and the one who's holding it doesn't know where to point. And right after that, the number is a different one. It was one, and now it's zero.",1.2),
('M',"So the number doesn't belong to the path alone. It belongs to the path, and a point that the path isn't allowed to touch. And that means that we can also leave the path where it is, and let the boat move.",0.8),
('A',"Out here, it's zero. The lamp swings a little to one side, and a little to the other, but it never goes all the way around. Now the boat crosses the path, and it's one. It crosses it again, and it's two. And in here, it's three. Every field has a number of its own, and whenever you cross the path, the number changes by exactly one.",2),
('M',"You're using that all the time, by the way. When a computer draws a letter, all it knows is the outline. So it asks every single point, how often does the outline go around you? If the answer is zero, it stays paper. If it's anything else, it turns into ink."),
]),
('coin',[
('A',"Here's a little puzzle. These two coins are exactly the same size. One of them stays where it is, and the other one rolls around it, until it's back where it started. How often does it turn on the way?",3),
('M',"Both rims are equally long, so I'd say once.",0.6),
('A',"Then keep an eye on the arrow. Halfway around, it's already pointing up again. So by the end, it has turned twice.",1.6),
('M',"One turn, because it rolls along a rim that's as long as its own. And one more, because that rim goes around once. On a straight road, the second one would be missing.",1.2),
('A',"In 1982, a question like that was in the SAT, the exam for American colleges, with one coin that's three times as wide as the other. There were five answers to choose from, and all five of them were wrong. Three students wrote in, and three hundred thousand exams had to be scored again. The right answer is four. Three turns for the way, and one for going around.",1.4),
('M',"And that's our rope around the Earth once more. It doesn't matter what you walk around, or how large it is. Going around once always gives you one whole turn on top, and one whole turn is two pi."),
]),
('whither',[
('A',"So now we can say who's who. Your path, the one that comes back to the bench, that's what homology is about. And the one in the boat, who holds the lamp and keeps count, that's what cohomology is about. And the winding number is what you get when the two of them meet.",1.8),
('M',"And both of them can travel. On a sphere, nobody needs a lamp, because every path can be pulled together, until there's nothing left of it. On a torus, you need two lamps, because there are two different ways around, and neither of them can stand in for the other.",1.8),
('A',"And sometimes, a whole crowd of little loops is really just one large one. In this crystal, there's a loop in every single hexagon, and they all go around the same way. Wherever two hexagons touch, one loop runs up where the other one runs down, and they cancel. So if you add them all together, everything inside is gone, and only the rim is left. That's the first thing we're going to calculate in homology.",2),
('M',"You've seen this crystal before. In a strong magnetic field, the current runs along its rim, and it only comes in whole steps. Every sample is a little dirty, and still, those steps are right to one part in a billion. David Thouless and his colleagues found out why. Deep down, something is going around there, and it can't go around one and a half times."),
]),
('end',[
('M',"So how often did you go around? The place can't tell you, and the length can't either. But whoever keeps looking at you from the middle only has to count their own turns.",0.8),
('A',"And that was the last piece. Numbers, and letters. Primes. An address for every point. A ruler. And a way around. The bag is full, and it even closes.",0.9),
('M',"So the review is over, and from here on, we build. Everything from today is in the book, and the link is below. There's just one thing we should talk about before the first stone. A page of mathematics isn't written like a page of a novel, and there are words on it that look quite harmless, but they mean something else than they do at home.",0.6),
('A',"Which ones? And what's in that cup, is it tea or coffee?",0.8),
('M',"Yes."),
]),
]
if __name__=='__main__':
    n=sum(len(x[1].split()) for _,L in T for x in L); print(n,'words, about %.1f min'%(n/152+sum((x[2] if len(x)>2 else .35) for _,L in T for x in L)/60+SECTION_PAUSE*len(T)/60)); import re
    for _,L in T:
        for x in L:
            assert '—' not in x[1] and '–' not in x[1]
            if re.search(r'\b(wow|obviously|subscribe|in this video|amazing)\b',x[1].lower()): print('!!',x[1][:60])
