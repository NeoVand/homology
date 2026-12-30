# video 6: "How often did you go around?" One line of thought: a walk around a pond at night. The place forgets the rounds, the length is no help as soon as somebody wobbles,
# but whoever looks at the walker from the middle has turned a whole number of times, and a whole number can't change a little.
# M = Neo, A = Ellie; a number = seconds of silence after the turn
SECTION_PAUSE=3.0
T=[
('open',[
('M',"You're walking around a pond at night, with a lantern in your hand. When you get back to the bench where you started, somebody is sitting there, and they'd like to know how often you've been around. But all they can see is that you're here now.",1.2),
('A',"Last time, we packed a ruler, and it's no help at all. From the bench to the bench, the distance is zero. It's zero after one round, it's zero after ten, and it's zero if you've never left.",.5),
('M',"So a ruler knows where you are, but it doesn't know how you got there. That's what the last piece in our bag is for. It looks like something from school, a circle, an angle, a sine and a cosine. But at the end of it, there's a number that behaves differently from every number we've packed so far. And with that number, topology begins.",.8),
('A',"So let's take it step by step. First, how long is once around? Then, where are you, when you've walked a part of the way? And then, how often did you go around, even if you didn't walk in a nice circle at all?"),
]),
('wheel',[
('M',"The easiest way to measure something round is to make it straight. Take a wheel, and put a drop of paint on its rim. Then roll it along the ground, until the drop touches the ground again. Now the whole rim has been laid down as a straight line, and you can hold a ruler to it.",1.6),
('A',"It's a bit more than three times as long as the wheel is wide. Three point one four one five nine, and so on, and that number is called pi.",.5),
('M',"And it's the same number for a coin, and for a Ferris wheel. Why should it be?",.8),
('A',"Because a large circle is only a small one under a magnifying glass. The glass makes everything longer by the same factor, the way across, and the way around. So the one still fits into the other exactly as often as before.",1.0),
('M',"The way from the middle to the rim is called the radius, and the way across is twice as long. So the way around is two pi times the radius. And for a circle with radius one, it's simply two pi, a little more than six."),
]),
('angle',[
('A',"Let's say our pond has the radius one. One what doesn't matter, it could be a hundred steps. Then there's a very simple way to say how far you've turned. You just say how far you've walked. Half the way around is pi. A quarter of the way is half of pi. And once around is two pi.",.8),
('M',"At school, once around was three hundred and sixty degrees. That's a number that people agreed on, a long time ago, and it's handy, because you can divide it by almost anything. But nobody had to agree on two pi. It's just how long the way is. So from now on, an angle is a length, the length you walk on a circle with radius one.",.8),
('A',"And there's something else that's nice about it. This number doesn't have to stop after one round. Keep walking, and it goes on to four pi, and to six pi. And if you turn back, it gets smaller again. So the answer to our question is hiding in there. But only for someone who has been counting the whole time."),
]),
('where',[
('M',"The one on the bench hasn't. They only see where you are. So let's find out how much that tells them. You've walked a part of the way, and we'd like to have your address.",.6),
('A',"We put the zero in the middle of the pond. Then the bench is at one, zero, one to the right, and not up or down at all. And now you walk. On the line that goes across, we mark how far to the right you are. And on the line that goes up, we mark how far up you are. Those two marks are your address, and they move while you're walking.",1.6),
('M',"They have names. The first one is called the cosine of the way you've walked, and the second one is called the sine. And that's all they are. They look like formulas that somebody has to work out, but they're really the answer to a question. I've walked this far around, so where am I?",1.0),
('A',"After a quarter of the way, you're at the very top. The cosine is zero, and the sine is one. After half the way, you're on the far left, at minus one, and zero. And after an eighth of the way, right in the middle between the bench and the top, both numbers are equal. But how large are they?",1.2),
('M',"For that, we do need the ruler. The way across, the way up, and the line back to the middle make a triangle with a right angle, and its long side is one, because everybody at the edge of the pond is one away from the middle. So the two squares together are always one. If both are equal, each of them is a half, and the number itself is the root of a half, a bit more than zero point seven.",.8),
('A',"So cosine squared plus sine squared is one. Many people had to learn that by heart. But it's just the theorem of Pythagoras, taking a walk around a pond."),
]),
('time',[
('M',"Now back to the one on the bench. After one round, the two marks are exactly where they were at the start. And after two rounds, they are again. The address repeats itself, over and over. So if all you know is the place, then there's no way to tell how often.",.6),
('A',"Then we've thrown something away that we should have kept. We've only looked at where you were, and not at when.",.6),
('M',"So let's put a clock next to the pond. When you set off, it shows zero, and when you're done, it shows one. And whatever it shows in between, we call that T. If you walk around once, at an even pace, then at a half you've walked half of two pi, and at a quarter, a quarter of it. So at the time T, you've walked two pi times T, and your address is the cosine of that, and the sine of that.",1.4),
('A',"And now we give every moment a place of its own. We take the circle, and pull it apart along the time. The start stays where it is, and the later it is, the further it moves to the right.",3.0),
('M',"It's a spring. And on a spring, you can count. One round has one turn. If you go around twice before the clock shows one, it has two turns. With three rounds, it has three. And if you walk in the other direction, it's wound the other way.",1.2),
('A',"If you look at it from the front, all the moments lie on top of each other. That's the circle again, and that's what the one on the bench sees. But look at it from the side, and you see how high up you were at every moment. That's where the famous wave comes from. It's the sine, and from above, it's the cosine. It's one and the same walk, seen from two sides."),
]),
('wobble',[
('M',"But wait. Nobody walks like that. You take a wide curve around a tree. You drop a glove, and you go back for it. You stop, and you look at the moon. That's not a circle anymore, and it's longer than two pi, so the length doesn't tell us anything. How often did you go around now?",1.0),
('A',"Let's ask somebody else. Not the one on the bench, but someone who's sitting in a boat, in the middle of the pond, and who always points a lamp at you. They don't know how far you've walked. But they do know how far they've turned.",2.2),
('M',"When you go back for your glove, the lamp turns back, too, and that part cancels out. When you walk around the tree, the lamp hardly notices. And when you're back at the bench, it points in the same direction as in the beginning. So all in all, it has made a whole number of turns. One, or two, or none at all. But never one and a half.",1.2),
('A',"And now you can see what's so different about that number. A length can get a little longer, and an angle can get a little wider. But a whole number can't change a little. So take the path, and push it, and pull it, as much as you like, as long as nothing tears. The length changes all the time. The number of turns doesn't move. It would have to jump, and it has no reason to.",2.4),
('M',"It's called the winding number."),
]),
('jump',[
('A',"Is there nothing at all that can change it?",.6),
('M',"One thing. You can pull the path across the boat. Then, for a moment, you're exactly where the lamp is, and the one who's holding it doesn't know where to point. And right after that, the number is a different one. It was one, and now it's zero.",1.4),
('A',"So it isn't only about the path. It's about the path, and a point that it isn't allowed to touch. And for a second boat, out here, it's zero from the start. That lamp swings a little to one side, and a little to the other, but it never goes all the way around.",1.0),
('M',"That's the first number we've found that you can't get rid of by bending, or by stretching. And in a way, that's what this whole course is about. We're looking for more numbers like that one, for spheres, and for a torus, and for shapes that nobody can see.",.8),
('A',"And they're real. Remember the crystal from the first video, where the electricity only comes in whole steps. Every sample is a little dirty, and every one is a little different, and still, those steps are right to one part in a billion. Now you can guess why. Deep down, something is going around there, and it can't go around one and a half times."),
]),
('end',[
('M',"So how often did you go around? The place can't tell you, and the length can't either. But whoever keeps looking at you from the middle only has to count their own turns."),
('A',"And that's the last piece. Numbers, and letters. Primes. An address for every point. A ruler. And a way around. The bag is full.",.7),
('M',"I'm sitting on it. It won't close.",.7),
('A',"That's the toothbrush. So the review is over, and from here on, we build. Everything from today is in the book, and the link is below. There's just one thing we should talk about before the first stone. A page of mathematics isn't written like a page of a novel, and there are words on it that look quite harmless, but they mean something else than they do at home.",.5),
('M',"Which ones? Would you like tea or coffee?",.7),
('A',"Yes."),
]),
]
if __name__=='__main__':
    n=sum(len(x[1].split()) for _,L in T for x in L); print(n,'words, about %.1f min'%(n/152+sum((x[2] if len(x)>2 else .35) for _,L in T for x in L)/60+SECTION_PAUSE*len(T)/60)); import re
    for _,L in T:
        for x in L:
            assert '—' not in x[1] and '–' not in x[1]
            if re.search(r'\b(wow|obviously|subscribe|in this video|amazing)\b',x[1].lower()): print('!!',x[1][:60])
