// Level 2: Numbers & Text. Question format: see src/courses/README.md.
export default [
  {
    id: 'py-2-01', level: 2, topic: 'Division',
    question: `<p>What does this print?</p><pre><code>print(7 / 2)</code></pre>`,
    options: [
      '3.5',
      '3',
      '4',
      '2',
    ],
    correctIndex: 0,
    hint: 'A single slash always gives a decimal answer.',
    lesson: `<h3>Maths operators</h3><pre><code>7 + 2   # 9
7 - 2   # 5
7 * 2   # 14
7 / 2   # 3.5 (always a float)
7 // 2  # 3   (whole-number division)
7 % 2   # 1   (remainder)
2 ** 3  # 8   (power)</code></pre>`,
  },
  {
    id: 'py-2-02', level: 2, topic: 'Floor division',
    question: `<p>What does this print?</p><pre><code>print(7 // 2)</code></pre>`,
    options: [
      '3.5',
      '4',
      '3',
      '1',
    ],
    correctIndex: 2,
    hint: 'Two slashes drop the decimal part.',
    lesson: `<h3>// and %</h3><p><code>//</code> divides and rounds down to a whole number. <code>%</code> gives what is left over.</p><pre><code>7 // 2  # 3
7 % 2   # 1</code></pre>`,
  },
  {
    id: 'py-2-03', level: 2, topic: 'Powers',
    question: `<p>What does this print?</p><pre><code>print(2 ** 3)</code></pre>`,
    options: [
      '8',
      '6',
      '9',
      '23',
    ],
    correctIndex: 0,
    hint: 'Two stars mean "to the power of".',
    lesson: `<h3>Exponents</h3><pre><code>2 ** 3   # 2 x 2 x 2 = 8
10 ** 2  # 100</code></pre>`,
  },
  {
    id: 'py-2-04', level: 2, topic: 'f-strings',
    question: `<p>What does this print?</p><pre><code>name = "Mia"
print(f"Hi {name}!")</code></pre>`,
    options: [
      'Hi {name}!',
      'Hi Mia!',
      'f"Hi Mia!"',
      'Hi name!',
    ],
    correctIndex: 1,
    hint: 'The f in front lets you put variables inside curly braces.',
    lesson: `<h3>f-strings</h3><pre><code>name = "Mia"
score = 10
print(f"{name} scored {score}")  # Mia scored 10</code></pre><p>Put an <code>f</code> before the quotes and wrap variables in <code>{ }</code>.</p>`,
  },
  {
    id: 'py-2-05', level: 2, topic: 'len',
    question: `<p>What does this print?</p><pre><code>print(len("python"))</code></pre>`,
    options: [
      '5',
      '7',
      '6',
      '1',
    ],
    correctIndex: 2,
    hint: 'len counts the characters.',
    lesson: `<h3>len()</h3><pre><code>len("python")      # 6
len([1, 2, 3])   # 3</code></pre><p><code>len</code> works on text, lists and more.</p>`,
  },
  {
    id: 'py-2-06', level: 2, topic: 'String methods',
    question: `<p>What does this print?</p><pre><code>print("hello".upper())</code></pre>`,
    options: [
      'Hello',
      'hello',
      'hELLO',
      'HELLO',
    ],
    correctIndex: 3,
    hint: 'upper() makes every letter a capital.',
    lesson: `<h3>Text methods</h3><pre><code>"hello".upper()      # "HELLO"
"HELLO".lower()      # "hello"
"  hi  ".strip()     # "hi"
"a,b".split(",")     # ["a", "b"]</code></pre>`,
  },
]
