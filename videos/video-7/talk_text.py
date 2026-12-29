# video 7: "Why does one page take an hour?" One line of thought: a formula is a shortened sentence, sentences have jobs, a job can only be done with a reason,
# and with that one can read the line that the whole course is heading for. DRAFT, not recorded.
# (who, what is said, silence after it); every section begins with what we see
SECTION_PAUSE=3.0
SEE=dict(
open='A small table beside the pond of video 6, two cups, one with tea and one with coffee, and a hand that takes both. The table sinks into the night, and one line of light is left: the definition of homology. Nothing else.',
sentence='The three squares of glass from video 5. The thirty-eight words stand as a paragraph, and while they are spoken each group of words flies into its sign, until the formula is left. Then the page of an old book, with al-Khwarizmi’s portrait, and a quill that writes two parallel lines.',
slow='Two pages side by side, both lit by the same candle. On the left the eye runs along the lines of a novel. On the right it stops at one line, and the line unfolds like a paper fan, wider than the page.',
jobs='The pond from above, the boat, the lamp, the golden path. Three boxes of glass come one after the other, gold for the definition, teal for the theorem, violet for the proof, and each is filled with the scene that we know.',
sofar='The comet of dots grows out of the night, one dot for every even number, while the first sums are laid with glass bars. Euler beside his letter. Then forty lights in a row go on, one after the other, and the forty-first stays dark: a square of 41 times 41 tiles.',
read='The line from the beginning, large. The sign that is spoken about comes forward and shows a small picture of what it is: a torus for X, a triangle and its three sides for the round d, the ring of seven days for the slash.',
stuck='The line once more. All its signs are calm now, and two of them glow, kernel and image. Each stands before a door with the number of its chapter.',
end='The page with its three boxes, folded shut, goes into the bag. Outside it has begun to rain, or somebody is watering the flowers. We only see the wet street.')
T=[
('open',[
('M',"Would you like tea or coffee? At home, that's a choice, and if you say yes, nobody brings you anything. On a page of mathematics, yes is a perfectly good answer. There, or means at least one of the two, and both is fine as well.",.8),
('A',"And that's not because mathematicians are difficult. Or at least, it's not only that. At home, we guess what somebody means, and mostly we guess right. On a page, there's nobody to ask. So people have agreed on what every word and every sign means, and once you know what they've agreed on, you can read.",.8),
('M',"Then let's read. This is the line that the whole course is heading for. It's the definition of homology, and it isn't much longer than a phone number. Try to say it aloud.",1.4),
('A',"H, and something small, of X, equals, and there I'm stuck. There's something that begins like the word kernel, and then there's a six that has fallen over.",.8),
('M',"That's where most people close the book, and they think that they haven't understood it. But nobody can understand a sentence that they haven't read yet. So let's learn that first. And at the end, you'll read this line aloud, from the first sign to the last."),
]),
('sentence',[
('A',"We begin with a line that we can already read. A squared plus B squared equals C squared. And now the same thing without any signs. Take a triangle with a right angle. Put a square on each of its two short sides, and a square on the long one. Then the two smaller squares together cover exactly as much as the large one.",1.2),
('M',"That was thirty-eight words, and the formula says it with eight signs. So a formula isn't a picture, and it isn't a secret code either. It's a sentence that somebody has shortened, because they had to write it again and again.",.8),
('A',"And for a very long time, nobody had thought of that. The book that gave algebra its name is about twelve hundred years old, and there's not a single sign in it. Al-Khwarizmi wrote everything out in words, even the numbers. The equals sign is a lot younger. A doctor from Wales came up with it in 1557, because he was tired of writing is equal to. He took two parallel lines, and he said why. No two things can be more equal.",1.0),
('M',"So behind every sign, there's a word that somebody got tired of. And if you want to read a formula, you do the opposite of what they did. You put the words back, one after the other, and you say them aloud."),
]),
('slow',[
('A',"But if it's all so short, why does one page take an hour?",.7),
('M',"Because everything on it is said only once. In a novel, you can miss a line, and the next page still makes sense. The rain, the coat, the bad mood, they all come back. Here, nothing comes back. One line holds as much as half a page of ordinary writing, and before you can use it, you have to unfold it. So if you need an hour, you're not slow. That's how much there is on the page.",1.0),
('A',"And most of that hour isn't reading. You stop after every sentence, you take a pencil, and you try it out on something that you know."),
]),
('jobs',[
('M',"It also helps to know what a sentence is for. There are three kinds that you'll meet on every page, and each of them wants something else from you. We can see all three at our pond.",.8),
('A',"The first kind gives something a name. Take a closed path, and a point that isn't on it. Somebody stands at that point, and keeps a lamp on a walker, who goes along the path once. How often the lamp has turned around, all in all, is called the winding number of the path. That's a definition. It can't be right or wrong, and you don't have to believe it. You only have to ask, do I know an example?",.8),
('M',"We do. Once around the pond, and it's one. Twice around, and it's two. A walk to the tree and back again, and it's zero.",1.0),
('A',"The second kind promises something. If you push and pull a closed path, and it never touches the point, then its winding number stays the same. That's a theorem, and a theorem has two halves. After the if, it says what's needed. After the then, it says what you get.",.8),
('M',"And it's always worth asking what happens without the first half. Here, we've seen it. If you pull the path across the boat, the number jumps. So the condition isn't small print. The whole promise hangs on it.",1.2),
('A',"And the third kind says why the promise is kept. The lamp always makes a whole number of turns. If the path moves a little, that number could only change a little. But a whole number can't change a little. So it doesn't change at all. That's a proof.",1.4),
('M',"So you've already read a definition, a theorem and a proof, at night, beside a pond, and it didn't hurt. On paper, each of them has a box, and a word at the top that tells you which one it is. With a definition, look for an example. With a theorem, ask what's needed, and what you get. And with a proof, look for the reason."),
]),
('sofar',[
('A',"And what if there's a promise, and nobody knows a reason? Here's one. Take any even number, from four on. It's always the sum of two primes. Four is two plus two. Six is three plus three. Eight is three plus five. And ten even works in two ways, three plus seven, and five plus five.",1.2),
('M',"For every even number, let's make a dot, and the more ways there are, the higher it goes. It looks like a comet, and it climbs and climbs. In 1742, Euler got a letter about this. He wrote back that he was completely sure of it, and that he couldn't prove it. And nobody has proved it since. Computers have tried all the even numbers up to four billion billion, and it has worked every single time.",.8),
('A',"But it isn't a theorem.",.5),
('M',"No. It's called a conjecture. That's a guess with very good manners.",.8),
('A',"But wait, isn't that a little stubborn? Four billion billion times, and it has never been wrong.",.7),
('M',"Then try another one. Take a number, multiply it by itself, add the number once more, and then add forty-one. If you start with zero, you get forty-one, and that's a prime. With one, you get forty-three. Then forty-seven, fifty-three, sixty-one, and they're all primes. It works forty times in a row, and by then, anybody would believe it. And then you try it with forty. You get one thousand six hundred and eighty-one, and that's forty-one times forty-one.",1.8),
('A',"So always, so far, isn't the same as always. And the only way from the one to the other is a reason."),
]),
('read',[
('M',"Now back to our line. We go from sign to sign, and we ask each of them only two things. What's your name, and what kind of thing are you?",.7),
('A',"H is the first letter of homology. X is a shape, any shape you like. Let's take a torus. So H of X is the homology of our torus. And the small N is a number that we can choose, zero, or one, or two. It says which dimension we're asking about.",.9),
('M',"The equals sign is the verb. On the left, there's a new name, and on the right, it says what the name stands for. So this is the first kind of sentence. It's a definition, and there's nothing here that you have to believe.",.9),
('A',"The six that has fallen over is really a round D. You read it as boundary, and it's a rule. You give it a piece of a shape, and it gives you the edge of that piece. A triangle goes in, and its three sides come out.",.9),
('M',"Then there are two short words. Ker stands for kernel, and im stands for image. Every rule like this one has both. The image is everything that can come out of it. And the kernel is everything that you can put in, and get nothing.",.9),
('A',"And the slanted line is an old friend. It's read as modulo, and we know it from the days of the week. There, two days counted as the same if they were seven days apart. Here, two things on the left count as the same, if the difference between them is one of the things on the right.",1.2),
('M',"And now all of it.",.6),
('A',"H N of X is the kernel of boundary N, modulo the image of boundary N plus one.",2.6),
]),
('stuck',[
('A',"But wait. Now I've read it, and I still couldn't tell anybody what it's good for.",.6),
('M',"No, and that's all right. That takes us another fourteen chapters. But look at what has changed. At the beginning, you were stuck at the whole line. Now you're stuck at two words, and you know their names, and in which chapter they're explained. That's what reading is like here. You get stuck all the time, but each time, it's in a smaller place.",1.0),
('A',"And it doesn't stop when you get better at it. People who've done this all their lives get stuck every day. They're only less surprised."),
]),
('end',[
('M',"So why does one page take an hour? Because every sign on it stands for a word, and nothing is said twice. You put the words back, you ask what each sentence is for, and whenever somebody says always, you ask for the reason.",.8),
('A',"And the long words aren't the dangerous ones. If you don't know what a kernel is, you notice it, and you look it up. The dangerous ones are so short that you read right over them. We've had one of them today, or. The next one is if.",.8),
('M',"When it rains, the street gets wet. Now look out of the window. The street is wet. So did it rain?",1.4),
('A',"Our neighbor is washing the car."),
]),
]
if __name__=='__main__':
    n=sum(len(x[1].split()) for _,L in T for x in L); print(n,'words, about %.1f min'%(n/152+sum((x[2] if len(x)>2 else .35) for _,L in T for x in L)/60+SECTION_PAUSE*len(T)/60)); import re
    for _,L in T:
        for x in L:
            assert '—' not in x[1] and '–' not in x[1]
            if re.search(r'\b(wow|obviously|subscribe|in this video|amazing|holes?)\b',x[1].lower()): print('!!',x[1][:60])
    print(len("Take a triangle with a right angle. Put a square on each of its two short sides, and a square on the long one. Then the two smaller squares together cover exactly as much as the large one.".split()))
    isprime=lambda n:n>1 and all(n%d for d in range(2,int(n**.5)+1))
    print(all(isprime(k*k+k+41) for k in range(40)),40*40+40+41==41*41)
