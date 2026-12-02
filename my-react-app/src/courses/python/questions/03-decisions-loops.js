// Level 3: Decisions & Loops. Question format: see src/courses/README.md.
export default [
  {
    id: 'py-3-01', level: 3, topic: 'if statements',
    question: `<p>What must come at the end of the first line of an <code>if</code> statement?</p>`,
    options: [
      'A semicolon (;)',
      'A colon (:), followed by an indented block',
      'Curly braces { }',
      'The word then',
    ],
    correctIndex: 1,
    hint: 'Python uses a colon and indentation instead of braces.',
    lesson: `<h3>if, elif, else</h3><pre><code>score = 72
if score &gt;= 90:
    print("A")
elif score &gt;= 70:
    print("B")
else:
    print("Try again")</code></pre>`,
  },
  {
    id: 'py-3-02', level: 3, topic: 'Comparing values',
    question: `<p>Which expression tests whether <code>x</code> equals 5?</p>`,
    options: [
      'x = 5',
      'x equals 5',
      'x => 5',
      'x == 5',
    ],
    correctIndex: 3,
    hint: 'One = stores a value. Two of them compare.',
    lesson: `<h3>= or ==?</h3><p><code>=</code> assigns. <code>==</code> compares and gives <code>True</code> or <code>False</code>.</p><pre><code>x = 5
print(x == 5)  # True
print(x != 5)  # False</code></pre>`,
  },
  {
    id: 'py-3-03', level: 3, topic: 'and / or',
    question: `<p>What does this print?</p><pre><code>print(True and False)</code></pre>`,
    options: [
      'True',
      'None',
      'False',
      'It causes an error',
    ],
    correctIndex: 2,
    hint: 'and needs both sides to be True.',
    lesson: `<h3>Combining conditions</h3><pre><code>True and False   # False (both needed)
True or False    # True  (one is enough)
not True         # False</code></pre>`,
  },
  {
    id: 'py-3-04', level: 3, topic: 'range',
    question: `<p>What does this print?</p><pre><code>for i in range(3):
    print(i)</code></pre>`,
    options: [
      '1, 2, 3',
      '0, 1, 2, 3',
      '0, 1, 2 (one per line)',
      '3, 3, 3',
    ],
    correctIndex: 2,
    hint: 'range(3) starts at 0 and stops before 3.',
    lesson: `<h3>for loops</h3><pre><code>for i in range(3):
    print(i)
# 0
# 1
# 2</code></pre><p><code>range(1, 4)</code> would give 1, 2, 3.</p>`,
  },
  {
    id: 'py-3-05', level: 3, topic: 'while loops',
    question: `<p>What does this print?</p><pre><code>n = 3
while n &gt; 0:
    print(n)
    n -= 1</code></pre>`,
    options: [
      '3, 2, 1, 0',
      '0, 1, 2',
      'Nothing, because it never starts',
      '3, 2, 1 (one per line)',
    ],
    correctIndex: 3,
    hint: 'The loop stops as soon as n is no longer greater than 0.',
    lesson: `<h3>while</h3><p>A <code>while</code> loop repeats as long as its condition is true. Something inside must change it, or the loop never ends.</p><pre><code>n = 3
while n &gt; 0:
    print(n)
    n -= 1  # same as n = n - 1</code></pre>`,
  },
  {
    id: 'py-3-06', level: 3, topic: 'break',
    question: `<p>What does <code>break</code> do inside a loop?</p>`,
    options: [
      'Skips to the next item',
      'Stops the loop immediately',
      'Restarts the loop',
      'Deletes the loop variable',
    ],
    correctIndex: 1,
    hint: 'It breaks out of the loop.',
    lesson: `<h3>break and continue</h3><pre><code>for n in range(10):
    if n == 3:
        break      # stop the loop
    print(n)
# 0 1 2</code></pre><p><code>continue</code> skips to the next item instead.</p>`,
  },
]
