// Level 6: Practical Python. Question format: see src/courses/README.md.
export default [
  {
    id: 'py-6-01', level: 6, topic: 'try / except',
    question: `<p>What is <code>try</code> / <code>except</code> used for?</p>`,
    options: [
      'Repeating code',
      'Handling errors so the program can carry on',
      'Importing modules',
      'Defining a class',
    ],
    correctIndex: 1,
    hint: 'Code in try might fail; except says what to do if it does.',
    lesson: `<h3>Handling errors</h3><pre><code>try:
    age = int(input("Age? "))
except ValueError:
    print("Please type a number")</code></pre>`,
  },
  {
    id: 'py-6-02', level: 6, topic: 'Errors',
    question: `<p>What happens when you run this?</p><pre><code>int("abc")</code></pre>`,
    options: [
      'It raises a ValueError',
      'It returns 0',
      'It returns "abc"',
      'It prints abc',
    ],
    correctIndex: 0,
    hint: '"abc" cannot be turned into a whole number.',
    lesson: `<h3>Common errors</h3><ul><li><code>ValueError</code>: right type, wrong value (<code>int("abc")</code>).</li><li><code>TypeError</code>: wrong type (<code>"a" + 1</code>).</li><li><code>NameError</code>: using a name that does not exist.</li></ul>`,
  },
  {
    id: 'py-6-03', level: 6, topic: 'import',
    question: `<p>Which line lets you use Python's <code>random</code> module?</p>`,
    options: [
      'import random',
      'use random',
      'include random',
      'require("random")',
    ],
    correctIndex: 0,
    hint: 'The keyword is import.',
    lesson: `<h3>Modules</h3><pre><code>import random

print(random.randint(1, 6))  # a dice roll</code></pre><p>Python comes with many modules, such as <code>math</code>, <code>random</code> and <code>datetime</code>.</p>`,
  },
  {
    id: 'py-6-04', level: 6, topic: 'Reading a traceback',
    question: `<p>A program crashes and shows a long error message (a traceback). Where is the most useful information?</p>`,
    options: [
      'On the very first line only',
      'Nowhere; tracebacks are random',
      'In the names of your variables',
      'On the last line, which names the error, and the line number just above it',
    ],
    correctIndex: 3,
    hint: 'Read from the bottom up.',
    lesson: `<h3>Don't panic at errors</h3><p>The <strong>last line</strong> tells you what went wrong. The lines above show <em>where</em>: the file and line number.</p><pre><code>Traceback (most recent call last):
  File "app.py", line 3, in &lt;module&gt;
    print(total)
NameError: name 'total' is not defined</code></pre>`,
  },
  {
    id: 'py-6-05', level: 6, topic: 'List comprehensions',
    question: `<p>What does this give?</p><pre><code>[n * 2 for n in [1, 2, 3]]</code></pre>`,
    options: [
      '[1, 2, 3]',
      '[2, 4, 6]',
      '[2, 3, 4]',
      '6',
    ],
    correctIndex: 1,
    hint: 'It builds a new list by doing something to each item.',
    lesson: `<h3>Comprehensions</h3><pre><code>squares = [n * n for n in range(5)]
# [0, 1, 4, 9, 16]

evens = [n for n in range(10) if n % 2 == 0]
# [0, 2, 4, 6, 8]</code></pre>`,
  },
  {
    id: 'py-6-06', level: 6, topic: 'Indentation',
    question: `<p>What does Python use to group the lines of a block of code?</p>`,
    options: [
      'Indentation',
      'Curly braces',
      'Semicolons',
      'The word end',
    ],
    correctIndex: 0,
    hint: 'The spaces at the start of a line matter.',
    lesson: `<h3>Indentation is syntax</h3><p>Lines that are indented the same amount belong together. Mixing up the indentation changes what the program does, or causes an <code>IndentationError</code>.</p><pre><code>if True:
    print("inside")
print("outside")</code></pre>`,
  },
]
