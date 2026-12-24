// The explanations. Notes.tokens(src) cuts code into pieces, Notes.token(...) explains one piece,
// Notes.read(line) says a whole line or expression in plain English. No page access here, so it can be tested alone.
const Notes = (() => {
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const q = s => `<code>${esc(s)}</code>`;

// word: [what it does, what happens underneath, example, result]
const WORDS = {
import: ['Fetches a toolbox that Python does not open by default.', 'Python finds the file with that name, runs it once, and keeps the result in memory under the name you typed.', 'import random', 'now random.choice works'],
from: ['Takes one tool out of a toolbox.', 'Python loads the whole toolbox, then copies one name out of it for you.', 'from random import choice', 'now choice works by itself'],
for: ['Repeats the indented lines below it, once for each item.', '<ol><li>Take the next item.</li><li>Put it in the loop\'s box.</li><li>Run the indented lines.</li><li>Go back to step 1. Stop when nothing is left.</li></ol>', 'for x in [5, 6]:\n    print(x)', '5\n6'],
while: ['Repeats the indented lines for as long as something stays true.', 'Python checks the question, runs the lines, then jumps back up and checks again. If the answer never becomes False, it never stops.', 'while n < 3:\n    n = n + 1', 'n ends up as 3'],
if: ['Runs the indented lines only when the answer to a question is yes.', 'Python works the question out to one of two values, <code>True</code> or <code>False</code>. On <code>False</code> it jumps past the indented lines.', 'if 2 == 2:\n    print("same")', 'same'],
elif: ['Asks another question if the one before it was a no.', 'Python only gets here when every <code>if</code> above it came out <code>False</code>.', 'elif n == 2:', ''],
else: ['Runs its lines when the answer above was no.', 'Exactly one side runs: the <code>if</code> lines or the <code>else</code> lines, never both.', 'else:\n    print("different")', ''],
def: ['Makes your own instruction, called a function, and gives it a name.', 'Python does <b>not</b> run the lines inside yet. It stores them under the name. They run each time you write the name with brackets after it.', 'def double(n):\n    return n * 2\nprint(double(4))', '8'],
return: ['Hands an answer back and leaves the function.', 'The function stops at this line. The place that called it is replaced by the answer, as if you had typed the answer there.', 'def five():\n    return 5\nprint(five() + 1)', '6'],
and: ['True only when both sides are true.', 'If the left side is false, Python does not bother looking at the right side.', 'True and False', 'False'],
or: ['True when at least one side is true.', 'If the left side is true, Python does not bother looking at the right side.', 'True or False', 'True'],
not: ['Flips yes to no, and no to yes.', 'It turns <code>True</code> into <code>False</code> and the other way round.', 'not True', 'False'],
True: ['The value for "yes".', 'One of only two values a yes-or-no question can give. It has a capital T.', '2 == 2', 'True'],
False: ['The value for "no".', 'One of only two values a yes-or-no question can give. It has a capital F.', '2 == 3', 'False'],
None: ['The value for "nothing here".', 'A function with no <code>return</code> gives this back.', 'print(None)', 'None']
};
const BUILT = {
print: ['Shows something in the output.', '<ol><li>Work out everything between the brackets.</li><li>Turn each thing into text.</li><li>Put a space between them.</li><li>Send it to the screen and start a new line.</li></ol>', 'print("the", 2)', 'the 2'],
len: ['Counts how many things are inside.', 'A list keeps its own length written down, so Python reads that number and does not count again.', 'len(["the", "cat", "sat"])', '3'],
range: ['Counts for you: 0, 1, 2 and so on. It stops <b>before</b> the number you give it.', 'It does not build a long list. It remembers where it is and hands over one number each time the loop asks.', 'for i in range(3):\n    print(i)', '0\n1\n2'],
sum: ['Adds up all the numbers.', 'It starts a running total at 0, then adds each number to it, one at a time.', 'sum([2, 1, 1])', '4'],
list: ['Makes a list. Given a dictionary, it takes just the keys.', 'It walks through what you gave it and puts each item in the next slot of a new list.', 'list({"cat": 2, "dog": 1})', "['cat', 'dog']"],
dict: ['Makes a dictionary: a set of labels, each with a value.', 'The same thing as writing <code>{}</code>.', 'dict()', '{}'],
str: ['Turns something into text.', 'The number 5 and the text "5" are stored in different ways. This builds the text version.', 'str(5) + "!"', '5!'],
int: ['Turns something into a whole number.', 'It reads the digits in the text, or chops off everything after the decimal point.', 'int("7") + 1', '8'],
float: ['Turns something into a number with a decimal point.', 'Computers store these in a fixed number of digits, so tiny rounding errors are normal.', 'float("0.5")', '0.5'],
round: ['Rounds a number. The second number says how many decimal places to keep.', 'It finds the nearest number with that many decimals.', 'round(0.3333, 2)', '0.33'],
max: ['Finds the biggest.', 'It keeps the biggest so far and swaps it whenever it meets a bigger one.', 'max([3, 9, 4])', '9'],
min: ['Finds the smallest.', 'It keeps the smallest so far and swaps it whenever it meets a smaller one.', 'min([3, 9, 4])', '3'],
sorted: ['Gives you a new list in order.', 'It compares items and rearranges a copy. The original stays as it was.', 'sorted([3, 1, 2])', '[1, 2, 3]'],
set: ['Keeps one of each thing and drops repeats.', 'Before adding an item, it checks if that item is already in there.', 'len(set(["the", "cat", "the"]))', '2'],
type: ['Tells you what kind of thing something is.', 'Every value in Python carries a tag saying its kind. This reads the tag.', 'type("hi")', "<class 'str'>"],
abs: ['Drops the minus sign.', 'It gives the distance from zero.', 'abs(-3)', '3'],
enumerate: ['Gives you each item together with its position.', 'It counts from 0 while walking through the list.', 'for i, w in enumerate(["a", "b"]):\n    print(i, w)', '0 a\n1 b'],
input: ['Asks a person to type something. It does not work in this lesson.', 'The program stops and waits for the Enter key.', 'name = input("Name? ")', '']
};
const DOT = {
split: ['Cuts text into a list of words.', '<ol><li>Read the text one letter at a time.</li><li>At a space, finish the current word and put it in the list.</li><li>Carry on to the end.</li></ol>The original text is not changed.', '"the cat sat".split()', "['the', 'cat', 'sat']"],
append: ['Adds one item to the end of a list.', 'A list keeps some spare slots at its end. Python puts the item in the next one. When the slots run out, it moves the list to a bigger space first. The list itself changes, so you don\'t need an <code>=</code>.', 'pets = ["cat"]\npets.append("dog")\nprint(pets)', "['cat', 'dog']"],
choice: ['Picks one item at random. Every slot has the same chance.', '<ol><li>Make a random position between 0 and the last one.</li><li>Hand back the item in that slot.</li></ol>An item that is in the list twice has two slots, so it wins twice as often.', 'random.choice(["cat", "cat", "dog"])', 'cat, about 2 times in 3'],
choices: ['Picks at random, where some items are more likely than others. It always gives back a list, even for one pick.', '<ol><li>Lay the weights end to end, like pieces of a ruler.</li><li>Pick a random point along the ruler.</li><li>See which piece it landed on.</li></ol>Bigger weight, longer piece, more hits.', 'random.choices(["cat", "dog"], [9, 1])', "['cat'], about 9 times in 10"],
get: ['Looks up a label in a dictionary. If it is not there, you get the second thing instead.', '<ol><li>Look for the label.</li><li>Found it: hand back its value.</li><li>Not there: hand back the spare value.</li></ol>Square brackets would stop with an error in that last case.', 'counts = {"cat": 2}\ncounts.get("dog", 0)', '0'],
values: ['Gives you just the values from a dictionary, without the labels.', 'It walks through the dictionary and passes over the label side.', '{"cat": 2, "dog": 1}.values()', '2 and 1'],
keys: ['Gives you just the labels from a dictionary.', 'It walks through the dictionary and passes over the value side.', '{"cat": 2, "dog": 1}.keys()', 'cat and dog'],
items: ['Gives you each label together with its value.', 'It hands over one pair at a time, which suits a loop.', 'for word, n in counts.items():', ''],
lower: ['Makes a copy of the text in small letters.', 'To Python, "The" and "the" are different words, because T and t are stored as different numbers.', '"The".lower()', 'the'],
upper: ['Makes a copy of the text in capitals.', 'The original text is not changed.', '"hi".upper()', 'HI'],
replace: ['Makes a copy of the text with one thing swapped for another.', 'It scans for each match and builds a new text as it goes.', '"cat".replace("c", "h")', 'hat'],
join: ['Glues a list of words into one text.', 'The text before the dot goes between each pair.', '" ".join(["the", "cat"])', 'the cat'],
strip: ['Trims spaces off both ends of some text.', 'It makes a new text. The original is not changed.', '"  hi ".strip()', 'hi'],
count: ['Counts how many times something appears.', 'It checks every item and adds 1 for each match.', '["a", "b", "a"].count("a")', '2']
};
const ARGS = {
end: ['What <code>print</code> puts after its text. Normally that is a new line.', 'A new line is a real, invisible character. Swapping it for a space keeps everything on one line.', 'print("the", end=" ")\nprint("cat")', 'the cat'],
weights: ['How strongly to favour each item. It needs one number per item, in the same order.', 'Only the sizes compared with each other matter. 2 and 1 behave just like 200 and 100.', 'random.choices(["a", "b"], weights=[2, 1])', "['a'], about 2 times in 3"],
k: ['How many picks to make.', 'Each pick starts fresh, so the same item can come up again.', 'random.choices(["a", "b"], k=3)', "['b', 'a', 'b']"]
};
const OPS = {
'+': ['Adds two numbers, or glues two texts together.', 'Python looks at what kind of things are on each side, then decides between adding and gluing. A text and a number together is an error.', '2 + 1', '3'],
'-': ['Takes the right number away from the left one.', 'A minus sign directly in front of a number, like <code>-1</code>, means a negative number.', '6 - 1', '5'],
'*': ['Multiplies.', 'With a text and a number, it repeats the text.', '4 * 3', '12'],
'/': ['Divides the left number by the right one.', 'The answer always has a decimal point, even when it divides evenly. Dividing by 0 is an error.', '2 / 4', '0.5'],
'//': ['Divides and throws away the part after the decimal point.', 'It rounds down to a whole number.', '7 // 2', '3'],
'%': ['Gives what is left over after dividing.', 'It takes out as many whole groups as it can, and keeps the rest.', '7 % 2', '1'],
'**': ['Raises to a power: multiplies a number by itself that many times.', 'Powers stretch gaps between numbers. A power above 1 makes the big ones win by more. A power below 1 pulls them closer together.', '8 ** 2', '64'],
'==': ['Asks "are these two the same?"', 'Python compares both sides and turns the question into <code>True</code> or <code>False</code>. For text it checks letter by letter, and capitals count as different.', '"the" == "the"', 'True'],
'!=': ['Asks "are these two different?"', 'It gives the opposite answer to <code>==</code>.', '2 != 3', 'True'],
'<': ['Asks "is the left one smaller?"', 'The answer is <code>True</code> or <code>False</code>.', '2 < 3', 'True'],
'>': ['Asks "is the left one bigger?"', 'The answer is <code>True</code> or <code>False</code>.', '2 > 3', 'False'],
'<=': ['Asks "is the left one smaller, or the same?"', 'The answer is <code>True</code> or <code>False</code>.', '3 <= 3', 'True'],
'>=': ['Asks "is the left one bigger, or the same?"', 'The answer is <code>True</code> or <code>False</code>.', '3 >= 4', 'False'],
'+=': ['Adds to what is already in the box.', '<code>n += 1</code> is a shorter way to write <code>n = n + 1</code>.', 'n = 4\nn += 1', 'n is now 5'],
',': ['Separates one thing from the next.', 'It is how Python knows where one item ends and another starts.', '[1, 2, 3]', 'three items'],
'.': ['Reaches inside the thing on its left to use one of its tools.', 'Each kind of thing carries its own tools. Text has <code>.split()</code>, lists have <code>.append()</code>.', '"the cat".split()', "['the', 'cat']"]
};
const RE = /(#[^\n]*)|([fF]?"(?:[^"\\\n]|\\.)*"?|[fF]?'(?:[^'\\\n]|\\.)*'?)|(\d+(?:\.\d+)?)|([A-Za-z_]\w*)|(\*\*|\/\/|[=!<>+\-*\/]=|[-+*\/%=<>()\[\]{},:.])|(\n)|([ \t]+)|(.)/gu;
const KIND = ['', 'com', 'str', 'num', 'name', 'op', 'nl', 'sp', 'bad'];
function tokens(src) {
  const out = []; let line = 0, col = 0; const stack = [];
  for (const m of src.matchAll(RE)) {
    const k = KIND[m.findIndex((x, i) => i && x !== undefined)], t = { k, s: m[0], at: m.index, line, col };
    const last = out.findLast(x => x.k !== 'sp');
    t.prev = last && last.k !== 'nl' ? last : null;
    if (k === 'sp' && col === 0) t.k = 'indent';
    if (k === 'op') {
      if ('([{'.includes(t.s)) {
        const p = t.prev, after = p && (p.k === 'name' && !WORDS[p.s] || p.s === ')' || p.s === ']' || p.k === 'str');
        t.role = t.s === '(' ? (after ? 'call' : 'group') : t.s === '[' ? (after ? 'index' : 'list') : 'dict';
        stack.push(t);
      } else if (')]}'.includes(t.s)) { const o = stack.pop(); if (o) { t.role = o.role; t.open = o; o.close = t; } }
    }
    t.in = t.k === 'op' && ')]}'.includes(t.s) ? null : stack.at(-1) === t ? stack.at(-2) : stack.at(-1);
    out.push(t);
    if (k === 'nl') { line++; col = 0; } else col += t.s.length;
  }
  out.forEach((t, i) => { t.next = out.slice(i + 1).find(x => x.k !== 'sp') || null; });
  return out;
}
const mk = (title, a) => ({ title, what: a[0], under: a[1], eg: a[2], res: a[3] });

// Explain one piece. vars holds each name's kind and value after the last run.
function token(ts, t, vars = {}) {
  const s = t.s, p = t.prev, n = t.next;
  if (t.k === 'sp' || t.k === 'nl' || t.k === 'bad') return null;
  if (t.k === 'com') return mk('A note', ['A note for people. Python skips everything after the <code>#</code>.', 'These letters are thrown away before your code runs, so they cannot break anything.', '# this does nothing', '']);
  if (t.k === 'indent') return mk('Spaces at the start', ['These spaces say "I belong to the line above that ends in a colon".', `This line is ${s.length} spaces in, which is ${s.length / 4 === 1 ? 'one step' : (s.length / 4) + ' steps'}. When the spaces stop, the block is over.`, 'for i in range(2):\n    print("in the loop")\nprint("after it")', 'in the loop\nin the loop\nafter it']);
  if (t.k === 'num') return mk(s, [s.includes('.') ? 'A number with a decimal point, called a float.' : 'A whole number, called an integer.', t.in?.role === 'index' && p === t.in && /[[]/.test(p.s) ? 'It is used as a position here. Positions start at 0, so 0 is the first item.' : 'There are no quotes, so Python can do sums with it. With quotes it would only be text.', s.includes('.') ? '0.5 + 0.5' : '2 + 1', s.includes('.') ? '1.0' : '3']);
  if (t.k === 'str') return mk('A string', ['Text. Python keeps the letters exactly as they are and does not try to run them.', `The quotes mark where it starts and ends, and are not part of it. Each letter is stored as a number. ${s.length > 2 && /^"[ -~]/.test(s) ? `The first one here, ${q(s[1])}, is number ${s.charCodeAt(1)}.` : ''}`, 'len("cat")', '3']);
  if (t.k === 'op') {
    if (s === '(' || s === ')') return t.role === 'call' ? mk('( )', [`Round brackets after a name mean "do it now". What is between them is what you hand over.`, 'Python works out what is inside first, then starts the instruction with it. Empty brackets still matter: without them, nothing runs.', 'print("hi")', 'hi']) : mk('( )', ['Do this part of the sum first.', 'Same as in maths. Without them, multiplying and dividing go before adding.', '(1 + 2) * 3', '9']);
    if ((s === '[' || s === ']') && t.role === 'index' && ts.some(x => x.s === ':' && x.in === (t.open || t))) return mk('[ : ]', ['Takes a slice: several things in a row, as a new list.', '<ol><li>Go to the position before the colon.</li><li>Copy items one by one.</li><li>Stop just <b>before</b> the position after the colon.</li></ol>With nothing before the colon it starts at the beginning. With nothing after it, it runs to the end.', 'pets = ["cat", "dog", "fish"]\npets[0:2]', "['cat', 'dog']"]);
    if (s === '[' || s === ']') return t.role === 'index' ? mk('[ ]', ['Square brackets after a name mean "get me one thing out of it".', 'For a list, you give a position. The slots sit side by side in memory, so Python jumps straight to the right one. For a dictionary, you give a label.', 'pets = ["cat", "dog"]\npets[1]', 'dog']) : mk('[ ]', ['Makes a list: things kept in order. With nothing inside, the list starts out empty.', 'Python sets aside a row of slots. Each slot holds a note of where the real item lives in memory.', 'pets = ["cat", "dog"]', 'a list of 2']);
    if (s === '{' || s === '}') return mk('{ }', ['Makes a dictionary: labels, each with a value. With nothing inside, it starts out empty.', 'Python turns each label into a number, called a hash, and that number says where to store it. So it can find a label without searching through all of them.', 'counts = {"cat": 2}\ncounts["cat"]', '2']);
    if (s === ':') return t.in?.role === 'dict' ? mk(':', ['Joins a label to its value.', 'The label is on the left. The value is on the right. A comma separates one pair from the next.', '{"cat": 2, "dog": 1}', 'cat is 2, dog is 1']) : t.in ? mk(':', ['Takes a slice: everything from one position up to another.', 'It stops <b>before</b> the second position, just like <code>range</code>.', '["a", "b", "c"][0:2]', "['a', 'b']"]) : mk(':', ['Says "the lines that belong to this come next".', 'The lines after it must start with four more spaces.', 'if 1 == 1:\n    print("yes")', 'yes']);
    if (s === '=') return t.in?.role === 'call' ? mk('= (a setting)', ['Sets an option of the instruction you are calling.', 'No box is made here. It only says which setting you mean.', 'print("the", end=" ")', '']) : mk('=', ['Puts what is on the right into the box named on the left.', '<ol><li>Work out the right side completely.</li><li>Stick the name on the left onto the result.</li></ol>It is an action, not a claim that two things are equal. If the name was already in use, it moves to the new thing.', 'n = 2\nn = n + 1\nprint(n)', '3']);
    if (s === '-' && (!p || p.k === 'op' && !')]'.includes(p.s))) return mk('-', ['Makes the number negative.', 'As a position in a list, it counts from the end: -1 is the last item and -2 is the one before it.', '["a", "b"][-1]', 'b']);
    return OPS[s] ? mk(s, OPS[s]) : null;
  }
  if (p?.s === '.') return DOT[s] ? mk('.' + s, DOT[s]) : mk('.' + s, [`A tool that belongs to the thing before the dot.`, 'Ask Claude below for the details.', '', '']);
  if (s === 'in') { const line = ts.filter(x => x.line === t.line && x.at < t.at); return line.some(x => x.s === 'for') ? mk('in', ['Says where the loop gets its items from.', 'Python asks the thing on the right for its next item, over and over, until it says there are no more.', 'for word in ["the", "cat"]:', '']) : mk('in', ['Asks "is this inside that?"', 'For a list, Python checks the items one by one. For a dictionary, it checks the labels.', '"cat" in ["the", "cat"]', 'True']); }
  if (WORDS[s]) return mk(s, WORDS[s]);
  if (ARGS[s] && n?.s === '=' && t.in?.role === 'call') return mk(s, ARGS[s]);
  // A name the learner's own code creates
  const src = ts.map(x => x.s).join(''), has = r => new RegExp(r, 'm').test(src), v = vars[s];
  const now = v ? `After your last run it held ${q(v.v)}.` : '';
  if (has(`^\\s*import +${s}\\b`)) return mk(s, ['The toolbox for anything to do with chance.'.replace(/^.*$/, x => s === 'random' ? x : 'A toolbox you imported.'), 'Computers cannot really be random. This does a long sum whose answers look random, starting from something that is different on each run.', 'random.choice(["cat", "dog"])', 'cat or dog']);
  if (has(`^\\s*def +${s}\\b`)) return mk(s, [p?.s === 'def' ? 'The name you are giving to this function.' : 'Runs the function you made with this name.', p?.s === 'def' ? 'You choose the name. Writing it with brackets later makes the lines run.' : 'Python jumps up to the <code>def</code>, runs the lines there, then comes back here with the answer.', '', '']);
  const made = has(`^\\s*${s}\\s*=(?!=)`) || has(`\\bfor +${s} +in\\b`);
  if (has(`^\\s*def +\\w+\\([^)]*\\b${s}\\b`) && (t.in?.prev?.prev?.s === 'def' || !v || !made)) return mk(s, ['The name for whatever gets handed to the function. It is called a parameter.', 'It is a blank until the function is called. Each call fills it in again, and it is gone once the function ends.', 'def shout(word):\n    print(word.upper())\nshout("hi")', 'HI']);
  if (has(`\\bfor +${s} +in\\b`)) return mk(s, [`The loop's box. It holds a different item each time round.`, `You choose the name. Python refills it at the start of every turn. ${now}`, '', '']);
  if (has(`^\\s*${s}\\s*=(?!=)`)) return mk(s, [`A name you made up, for ${v ? `a ${({ str: 'piece of text', list: 'list', dict: 'dictionary', int: 'whole number', float: 'decimal number' })[v.t] || 'value'}` : 'something your code stores'}.`, v ? now : 'The name is a label stuck on a value in memory. Run your code to see what is in it.', '', '']);
  if (BUILT[s]) return mk(s, BUILT[s]);
  return mk(s, ['Python does not know this name yet.', 'It is not a built-in word, and nothing in your code puts anything in it. Check the spelling.', '', '']);
}

// Split "a, b(c, d)" at the outer commas only
function parts(s) { const out = ['']; let d = 0, str = ''; for (const c of s) { if (str) { if (c === str) str = ''; } else if (c === '"' || c === "'") str = c; else if ('([{'.includes(c)) d++; else if (')]}'.includes(c)) d--; if (c === ',' && !d && !str) out.push(''); else out[out.length - 1] += c; } return out.map(x => x.trim()).filter(Boolean); }
const count = n => /\d/.test(n) ? `${n} items` : `as many items as ${q(n)} says`;
const N = '([A-Za-z_]\\w*)', rx = s => new RegExp('^' + s.replaceAll('N', N) + '$');
const EXPR = [
  [/^"[^"]*"$|^'[^']*'$/, m => m[0].length === 3 && m[0][1] === ' ' ? 'a space' : `the text ${q(m[0].length > 44 ? m[0].slice(0, 40) + '…' + m[0].at(-1) : m[0])}`],
  [/^-?\d+(\.\d+)?$/, m => `the number ${m[0]}`],
  [/^\[\]$/, () => 'a new, empty list'], [/^\{\}$/, () => 'a new, empty dictionary'],
  [/^\{(.+)\}$/, m => `a dictionary with ${parts(m[1]).length} labels: ${parts(m[1]).map(q).join(', ')}`],
  [/^\[(.+)\]$/, m => `a list of ${parts(m[1]).length === 1 ? 'one thing' : parts(m[1]).length + ' things'}`],
  [rx('N\\[N \\+ 1\\]'), m => `the item in ${q(m[1])} one place after position ${q(m[2])}`],
  [rx('N\\[N:N \\+ (N|\\d+)\\]'), m => `${count(m[4])} from ${q(m[1])}, starting at position ${q(m[2])}`],
  [rx('N\\[-(\\d+):\\]'), m => m[2] === '1' ? `the last item in ${q(m[1])}, as a list` : `the last ${m[2]} items in ${q(m[1])}`],
  [rx('N\\[(\\d+):(\\d+)\\]'), m => `the items in ${q(m[1])} from position ${m[2]} up to, but not including, position ${m[3]}`],
  [rx('N\\[(\\d+):\\]'), m => `everything in ${q(m[1])} from position ${m[2]} onwards`],
  [rx('N\\[:(\\d+)\\]'), m => `the first ${m[2] === '1' ? 'item' : m[2] + ' items'} in ${q(m[1])}${m[2] === '1' ? ', as a list' : ''}`],
  [rx('N\\[N \\+ (N|\\d+)\\]'), m => `the item in ${q(m[1])} that is ${/\d/.test(m[3]) ? m[3] : q(m[3])} places after position ${q(m[2])}`],
  [/^" "\.join\((.+)\)$/, m => `${say(m[1])}, glued into one text with spaces between`],
  [rx('round\\((.+), (\\d+)\\)'), m => `${say(m[1])}, rounded to ${m[2]} decimal places`],
  [rx('N / len\\(N\\)'), m => `${q(m[1])} divided by how many items are in ${q(m[2])}`],
  [rx('len\\(N\\) - N \\+ 1'), m => `the number of items in ${q(m[1])}, minus ${q(m[2])}, plus 1`],
  [rx('len\\(N\\) - (N|[2-9])'), m => `the number of items in ${q(m[1])}, minus ${/\d/.test(m[2]) ? m[2] : q(m[2])}`],
  [rx('N\\[(-?\\d+)\\]'), m => m[2] === '-1' ? `the last item in ${q(m[1])}` : `the item at position ${m[2]} in ${q(m[1])}, counting from 0`],
  [rx('N\\[("[^"]*")\\]'), m => `the value stored under ${q(m[2])} in ${q(m[1])}`],
  [rx('N\\[N\\]'), m => m[2] === 'i' ? `the item at position ${q('i')} in ${q(m[1])}` : `the value stored under ${q(m[2])} in ${q(m[1])}`],
  [rx('len\\(N\\) - 1'), m => `one less than the number of items in ${q(m[1])}`],
  [rx('len\\(N\\)'), m => `how many items are in ${q(m[1])}`],
  [rx('sum\\(N\\.values\\(\\)\\)'), m => `all the numbers in ${q(m[1])} added together`],
  [rx('N\\.values\\(\\)'), m => `just the values from ${q(m[1])}`],
  [rx('N\\.split\\(\\)'), m => `the text in ${q(m[1])}, cut at the spaces into a list of words`],
  [rx('N\\.get\\((.+), 0\\)'), m => `the number stored under ${q(m[2])} in ${q(m[1])}, or 0 if it is not there yet`],
  [rx('N\\.get\\((.+), 0\\) \\+ 1'), m => `the number stored under ${q(m[2])} so far (0 if it is new), plus 1`],
  [rx('random\\.choice\\(N\\)'), m => `one item picked at random from ${q(m[1])}`],
  [rx('random\\.choices\\(list\\(N\\), N\\)\\[0\\]'), m => `one label from ${q(m[1])}, picked at random but favouring the ones with bigger ${q(m[2])}. The <code>[0]</code> takes the pick out of its list`],
  [rx('random\\.choices\\(list\\(N\\), N\\)'), m => `a list holding one random label from ${q(m[1])}, favouring bigger ${q(m[2])}`],
  [rx('list\\(N\\)'), m => `the labels from ${q(m[1])}, as a list`],
  [rx('range\\((.+)\\)'), m => `the numbers from 0 up to, but not including, ${say(m[1])}`],
  [/^\(?1 \/ ([A-Za-z_]\w*)\)?$/, m => `1 divided by ${q(m[1])}. A small ${q(m[1])} makes this big`],
  [/^(.+) \*\* \((.+)\)$/, m => `${say(m[1])}, raised to the power of ${say(m[2])}`],
  [/^([^()]+) \/ ([^()]+)$/, m => `${say(m[1])}, divided by ${say(m[2])}`],
  [/^([^()"]+) ([+-]) ([^()"]+)$/, m => `${say(m[1])} ${m[2] === '+' ? 'plus' : 'minus'} ${say(m[3])}`],
  [/^([^=]+) == ([^=]+)$/, m => `a yes-or-no question: is ${say(m[1])} the same as ${say(m[2])}?`],
  [rx('N'), m => WORDS[m[1]] || DOT[m[1]] || BUILT[m[1]] ? null : `what is in ${q(m[1])}`],
  [rx('N\\(([^()]*)\\)'), m => BUILT[m[1]] ? null : `the answer you get from running ${q(m[1])}${m[2] ? ` with ${parts(m[2]).map(say).join(' and ')}` : ''}`]
];
function known(e) { e = e.trim(); for (const [r, f] of EXPR) { const m = e.match(r); if (m) { const x = f(m); if (x) return x; } } return null; }
function say(e) { return known(e) || q(e.trim()); }
const cap = s => s && s[0].toUpperCase() + s.slice(1);
const LINES = [
  [/^#/, () => 'A note for people. Python skips it.'],
  [/^import (\w+)$/, m => `Fetch the ${q(m[1])} toolbox so the code below can use it.`],
  [/^def (\w+)\((.*)\):$/, m => `Make a function called ${q(m[1])}${m[2] ? ` that needs ${parts(m[2]).map(q).join(' and ')}` : ''}. The indented lines below are its instructions.`],
  [/^return (.+)$/, m => `Stop here and hand back ${say(m[1])}.`],
  [/^for (\w+) in range\(len\((\w+)\) - 1\):$/, m => `Visit each position in ${q(m[2])}, stopping before the last one. Each time, put the position number in ${q(m[1])} and run the indented lines.`],
  [/^for (\w+) in range\(len\((\w+)\) - (\w+)\):$/, m => `Visit each position in ${q(m[2])}, stopping ${/\d/.test(m[3]) ? m[3] : q(m[3])} places early so there is always a word left to look at. Each time, put the position number in ${q(m[1])} and run the indented lines.`],
  [/^for (\w+) in range\((\d+), (\d+)\):$/, m => `Count from ${m[2]} up to, but not including, ${m[3]}. Each time, put the number in ${q(m[1])} and run the indented lines.`],
  [/^for (\w+) in range\((\d+)\):$/, m => `Run the indented lines ${m[2]} times. ${q(m[1])} keeps count, starting from 0.`],
  [/^for (\w+) in range\((.+)\):$/, m => `Count from 0 up to, but not including, ${say(m[2])}. Each time, put the number in ${q(m[1])} and run the indented lines.`],
  [/^for (\w+) in (.+):$/, m => `Go through ${q(m[2])} one item at a time. Each time, put the item in ${q(m[1])} and run the indented lines.`],
  [/^if (.+) == (\[\]|\{\}):$/, m => `Is ${q(m[1])} empty? If yes, run the indented lines. If no, skip them.`],
  [/^if (\w+)\[(\w+):\2 \+ (\w+)\] == (\w+):$/, m => `Take ${count(m[3])} from ${q(m[1])}, starting at position ${q(m[2])}. Are they the same as the ones in ${q(m[4])}, in the same order? If yes, run the indented lines. If no, skip them.`],
  [/^if (.+) == (.+):$/, m => `Is ${say(m[1])} the same as ${say(m[2])}? If yes, run the indented lines. If no, skip them.`],
  [/^print\((.*)\)$/, m => { const a = parts(m[1]), e = a.findIndex(x => /^end\s*=/.test(x)), end = e >= 0 ? a.splice(e, 1)[0] : ''; return `Show ${a.map(say).join(', then ')}.${end ? ` Finish with ${say(end.replace(/^end\s*=\s*/, ''))} instead of starting a new line.` : ''}`; }],
  [/^(\w+)\.append\((.+)\)$/, m => `Work out ${say(m[2])}. Add the result to the end of ${q(m[1])}.`],
  [/^(\w+)\[(\w+)\] = \1\.get\(\2, 0\) \+ 1$/, m => `Add 1 to the count for ${q(m[2])} in ${q(m[1])}. If it is not there yet, start from 0.`],
  [/^(\w+)\[(.+?)\] = (.+)$/, m => /[(+*\/]/.test(m[3]) ? `Work out ${say(m[3])}. Store it in ${q(m[1])} under ${q(m[2])}.` : `Store ${say(m[3])} in ${q(m[1])} under ${q(m[2])}.`],
  [/^(\w+) = \1 \+ 1$/, m => `Add 1 to the number in ${q(m[1])}.`],
  [/^(\w+) = (.+)$/, m => /^["'[{\d]|^\w+$/.test(m[2]) && !/^" "\.join/.test(m[2]) ? `Put ${say(m[2])} in the box named ${q(m[1])}.` : `Work out ${say(m[2])}. Put it in the box named ${q(m[1])}.`]
];
// A whole line, or a piece of one. Returns null when there is no plain reading for it.
function read(line) {
  line = line.trim(); if (!line) return null;
  if (line[0] !== '#') line = line.replace(/\s+#[^"]*$/, '');
  for (const [r, f] of LINES) { const m = line.match(r); if (m) return f(m).replace(/\.\./g, '.').replace(/\?\./g, '?'); }
  const e = known(line); return e ? cap(e) + (/[?.]$/.test(e) ? '' : '.') : null;
}
// Pseudocode: the same steps without Python's punctuation. Plain text, so escape it before showing it.
const PEX = [
  [/^"[^"]*"$|^'[^']*'$/, m => m[0].length > 44 ? m[0].slice(0, 40) + '…' + m[0].at(-1) : m[0]],
  [/^-?\d+(\.\d+)?$/, m => m[0]], [/^\[\]$/, () => 'an empty list'], [/^\{\}$/, () => 'an empty dictionary'],
  [/^\{(.+)\}$/, m => 'a dictionary with ' + parts(m[1]).map(x => x.replace(/\s*:\s*/, ' = ')).join(', ')],
  [/^\[(.+)\]$/, m => 'a list of ' + parts(m[1]).map(ps).join(', ')],
  [rx('N\\[N \\+ 1\\]'), m => `the item after position ${m[2]} in ${m[1]}`],
  [rx('N\\[-1\\]'), m => `the last item in ${m[1]}`],
  [rx('N\\[N:N \\+ (N|\\d+)\\]'), m => `the ${m[4]} items from position ${m[2]} in ${m[1]}`],
  [rx('N\\[-(\\d+):\\]'), m => `the last ${m[2] === '1' ? 'item' : m[2] + ' items'} in ${m[1]}`],
  [rx('N\\[(\\d+):(\\d+)\\]'), m => `the items from position ${m[2]} up to, not including, ${m[3]} in ${m[1]}`],
  [rx('N\\[(\\d+):\\]'), m => `everything from position ${m[2]} onwards in ${m[1]}`],
  [rx('N\\[:(\\d+)\\]'), m => `the first ${m[2] === '1' ? 'item' : m[2] + ' items'} in ${m[1]}, as a list`],
  [rx('N\\[N \\+ (N|\\d+)\\]'), m => `the item ${m[3]} places after position ${m[2]} in ${m[1]}`],
  [/^" "\.join\((.+)\)$/, m => `${ps(m[1])}, joined with spaces`],
  [rx('round\\((.+), (\\d+)\\)'), m => `${ps(m[1])}, rounded to ${m[2]} decimal places`],
  [rx('N / len\\(N\\)'), m => `${m[1]} divided by the number of items in ${m[2]}`],
  [rx('len\\(N\\) - N \\+ 1'), m => `(number of items in ${m[1]}) minus ${m[2]} plus 1`],
  [rx('len\\(N\\) - (N|[2-9])'), m => `(number of items in ${m[1]}) minus ${m[2]}`],
  [rx('N\\[(\\d+|i)\\]'), m => `the item at position ${m[2]} in ${m[1]}`],
  [rx('N\\[(N|"[^"]*")\\]'), m => `the value for ${m[2]} in ${m[1]}`],
  [rx('len\\(N\\) - 1'), m => `(number of items in ${m[1]}) minus 1`],
  [rx('len\\(N\\)'), m => `the number of items in ${m[1]}`],
  [rx('sum\\(N\\.values\\(\\)\\)'), m => `the total of all values in ${m[1]}`],
  [rx('N\\.values\\(\\)'), m => `all values in ${m[1]}`],
  [rx('N\\.split\\(\\)'), m => `${m[1]} cut into separate words`],
  [rx('N\\.get\\((.+), 0\\)'), m => `the value for ${m[2]} in ${m[1]} (0 if missing)`],
  [rx('N\\.get\\((.+), 0\\) \\+ 1'), m => `the value for ${m[2]} in ${m[1]} (0 if missing) plus 1`],
  [rx('random\\.choice\\(N\\)'), m => `a random item from ${m[1]}`],
  [rx('random\\.choices\\(list\\(N\\), N\\)(\\[0\\])?'), m => `${m[3] ? 'a' : 'a list with one'} random label from ${m[1]}, favouring bigger ${m[2]}`],
  [rx('list\\(N\\)'), m => `all labels in ${m[1]}`],
  [rx('range\\((.+)\\)'), m => `the numbers from 0 up to, not including, ${ps(m[1])}`],
  [/^\((.+)\)$/, m => { const x = pse(m[1]); return x && `(${x})`; }],
  [/^(.+) \*\* (\(.+\))$/, m => `${ps(m[1])}, to the power of ${ps(m[2])}`],
  [/^([^()]+) \/ ([^()]+)$/, m => `${ps(m[1])} divided by ${ps(m[2])}`],
  [/^([^()"]+) ([+-]) ([^()"]+)$/, m => `${ps(m[1])} ${m[2] === '+' ? 'plus' : 'minus'} ${ps(m[3])}`],
  [/^([^=]+) == (\[\]|\{\})$/, m => `${m[1]} is empty`],
  [/^([^=]+) == ([^=]+)$/, m => `${ps(m[1])} is the same as ${ps(m[2])}`],
  [rx('N'), m => WORDS[m[1]] || DOT[m[1]] || BUILT[m[1]] ? null : m[1]],
  [rx('N\\(([^()]*)\\)'), m => BUILT[m[1]] ? null : `the answer from ${m[1]}${m[2] ? ' using ' + parts(m[2]).map(ps).join(' and ') : ''}`]
];
function pse(e) { e = e.trim(); for (const [r, f] of PEX) { const m = e.match(r); if (m) { const x = f(m); if (x) return x; } } return null; }
function ps(e) { return pse(e) || e.trim(); }
const PLINES = [
  [/^#\s*(.*)$/, m => `NOTE: ${m[1]}`],
  [/^import (\w+)$/, m => `OPEN the ${m[1]} toolbox`],
  [/^def (\w+)\((.*)\):$/, m => `DEFINE ${m[1]}${m[2] ? ', which is given ' + parts(m[2]).join(' and ') : ''}:`],
  [/^return (.+)$/, m => `GIVE BACK ${ps(m[1])}`],
  [/^for (\w+) in range\(len\((\w+)\) - 1\):$/, m => `FOR each position ${m[1]} in ${m[2]}, except the last:`],
  [/^for (\w+) in range\(len\((\w+)\)\):$/, m => `FOR each position ${m[1]} in ${m[2]}:`],
  [/^for (\w+) in range\(len\((\w+)\) - (\w+)\):$/, m => `FOR each position ${m[1]} in ${m[2]}, except the last ${m[3]}:`],
  [/^for (\w+) in range\((\d+), (\d+)\):$/, m => `FOR each number ${m[1]} from ${m[2]} up to, not including, ${m[3]}:`],
  [/^for (\w+) in range\((\d+)\):$/, m => `REPEAT ${m[2]} times:`],
  [/^for (\w+) in range\((.+)\):$/, m => `FOR each number ${m[1]} from 0 up to, not including, ${ps(m[2])}:`],
  [/^for (\w+) in (.+):$/, m => `FOR each ${m[1]} in ${ps(m[2])}:`],
  [/^if (\w+)\[(\w+):\2 \+ (\w+)\] == (\w+):$/, m => `IF the ${m[3]} items from position ${m[2]} in ${m[1]} are the same as ${m[4]}:`],
  [/^if (.+):$/, m => `IF ${ps(m[1])}:`], [/^else:$/, () => 'OTHERWISE:'],
  [/^print\((.*)\)$/, m => { const a = parts(m[1]), e = a.findIndex(x => /^end\s*=/.test(x)); if (e >= 0) a.splice(e, 1); return `SHOW ${a.map(ps).join(', then ')}${e >= 0 ? ', and stay on the same line' : ''}`; }],
  [/^(\w+)\.append\((.+)\)$/, m => `ADD ${ps(m[2])} to the end of ${m[1]}`],
  [/^(\w+)\[(\w+)\] = \1\.get\(\2, 0\) \+ 1$/, m => `ADD 1 to the count for ${m[2]} in ${m[1]} (start at 0 if new)`],
  [/^(\w+)\[(.+?)\] = (.+)$/, m => `SET the value for ${m[2]} in ${m[1]} to ${ps(m[3])}`],
  [/^(\w+) = \1 \+ 1$/, m => `ADD 1 to ${m[1]}`],
  [/^(\w+) = (.+)$/, m => `SET ${m[1]} to ${ps(m[2])}`]
];
// One line or expression as pseudocode, or null if there is no good reading
function pseudo(line) {
  line = line.trim(); if (!line) return null;
  if (line[0] !== '#') line = line.replace(/\s+#[^"]*$/, '');
  for (const [r, f] of PLINES) { const m = line.match(r); if (m) return f(m); }
  return pse(line);
}
// What several highlighted lines do as a team. The most specific match comes first.
const TEAMS = [
  [/def next_word\(sentence, temperature\)[\s\S]*random\.choices/, () => 'Given the sentence so far, choose the next word. Look back two words. If that pair was never seen, look back one. If that fails too, pick any word. Otherwise turn the counts into weights and pick one.'],
  [/def share_seen_once[\s\S]*once \/ len/, () => 'Cut the text into every group of this many words, count each group, and work out what share of them turned up only once.'],
  [/def count_after\((pair|recent)\)[\s\S]*\.get\(/, m => `A reusable tool. Give it ${m[1] === 'pair' ? 'two words' : 'any number of words'} in a row, and it counts which words came straight after them.`],
  [/for turn in range\((\d+)\):[\s\S]*\.append\(next_word\(/, m => `Choose a next word, add it to the end of the sentence, and repeat ${m[1]} times. This is the part that writes.`],
  [/for i in range[\s\S]*group = " "[\s\S]*\.get\(/, () => 'Cut out every group of words this long and keep a running count of how often each one appears.'],
  [/for group in counts:[\s\S]*once \+ 1/, () => 'Go through the groups and count the ones that turned up exactly once.'],
  [/for i in range[\s\S]*if words\[i:i \+ \w+\] == (\w+):[\s\S]*\.get\(/, m => `Look through the text for the words held in ${q(m[1])}. Each time they turn up together, add one to the count of the word after them.`],
  [/for i in range[\s\S]*if words\[i:i \+ \w+\] == (\w+):[\s\S]*print\(/, m => `Look through the text for the words held in ${q(m[1])}. Each time they turn up together, show the word after them.`],
  [/def next_word\(word, temperature\)[\s\S]*random\.choices/, () => 'Given a word, choose what comes next. Count what followed it, turn those counts into weights using the temperature, then pick one. If nothing ever followed it, pick any word.'],
  [/def next_word\((\w+)\)[\s\S]*random\.choice\(followers\)/, () => 'Given a word, collect every word that ever came after it, then pick one at random. If there are none, pick any word.'],
  [/def (\w+)\((\w+)\):[\s\S]*words\[i \+ 1\][\s\S]*\.get\(/, m => `A reusable tool. Give it a word, and it counts which words came straight after that word.`],
  [/for turn in range\((\d+)\):[\s\S]*print\((\w+)[\s\S]*next_word\(/, m => `Show a word, choose the next one, and repeat ${m[1]} times. This is the part that writes the sentence.`],
  [/for i in range[\s\S]*if words\[i\] == ([^:]+):[\s\S]*words\[i \+ 1\][\s\S]*\.get\(/, m => `Look through the text for ${m[1][0] === '"' ? q(m[1]) : `the word held in ${q(m[1])}`}. Each time it turns up, add one to the count of the word after it.`],
  [/for i in range[\s\S]*if words\[i\] == ([^:]+):[\s\S]*append\(words\[i \+ 1\]\)/, m => `Look through the text for ${m[1][0] === '"' ? q(m[1]) : `the word held in ${q(m[1])}`}. Each time it turns up, put the word after it into a list.`],
  [/for i in range[\s\S]*if words\[i\] == ([^:]+):[\s\S]*print\(words\[i \+ 1\]\)/, m => `Look through the text for ${q(m[1])}. Each time it turns up, show the word after it.`],
  [/for word in words:[\s\S]*\.get\(/, () => 'Read every word and keep a running count of how often each one appears.'],
  [/for (\w+) in counts:[\s\S]*\/ total/, () => 'Turn each count into a chance by dividing it by the total.'],
  [/for (\w+) in counts:[\s\S]*\*\* \(1 \/ temperature\)/, () => 'Turn each count into a weight. The temperature decides how much the big counts win by.'],
  [/memory = .*\n\s*words = memory\.split\(\)/, () => 'Store some text, then cut it into a list of words.']
];
function team(src) { for (const [r, f] of TEAMS) { const m = src.match(r); if (m) return f(m); } return null; }
// Which other lines use a name this line creates, as line numbers starting at 1
function reused(src, n) {
  const l = src.split('\n')[n] || '', m = l.match(/^\s*(?:def|for)\s+(\w+)/) || l.match(/^\s*(\w+)\s*=(?!=)/);
  if (!m) return null;
  const at = new Set(tokens(src).filter(t => t.k === 'name' && t.s === m[1] && t.line !== n && t.prev?.s !== '.').map(t => t.line + 1));
  return { name: m[1], lines: [...at] };
}
return { tokens, token, read, pseudo, team, reused, esc };
})();
if (typeof module !== 'undefined') module.exports = Notes;
