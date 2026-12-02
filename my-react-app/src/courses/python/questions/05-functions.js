// Level 5: Functions. Question format: see src/courses/README.md.
export default [
  {
    id: 'py-5-01', level: 5, topic: 'def',
    question: `<p>Which line starts the definition of a function named <code>greet</code>?</p>`,
    options: [
      'function greet():',
      'define greet():',
      'def greet():',
      'func greet() {',
    ],
    correctIndex: 2,
    hint: 'The keyword is short for "define".',
    lesson: `<h3>Functions</h3><pre><code>def greet():
    print("Hi!")

greet()  # call it</code></pre><p>The body of a function is indented.</p>`,
  },
  {
    id: 'py-5-02', level: 5, topic: 'return',
    question: `<p>What does the last line give?</p><pre><code>def double(n):
    return n * 2

double(4)</code></pre>`,
    options: [
      '4',
      'None',
      '"n * 2"',
      '8',
    ],
    correctIndex: 3,
    hint: 'return sends a value back to the caller.',
    lesson: `<h3>return</h3><pre><code>def double(n):
    return n * 2

result = double(4)  # 8</code></pre>`,
  },
  {
    id: 'py-5-03', level: 5, topic: 'Default arguments',
    question: `<p>What does <code>hi()</code> return?</p><pre><code>def hi(name="friend"):
    return "Hi " + name</code></pre>`,
    options: [
      '"Hi friend"',
      '"Hi name"',
      'An error: a value is missing',
      '"Hi "',
    ],
    correctIndex: 0,
    hint: 'The default is used when no argument is given.',
    lesson: `<h3>Default values</h3><pre><code>hi()         # "Hi friend"
hi("Sam")    # "Hi Sam"</code></pre>`,
  },
  {
    id: 'py-5-04', level: 5, topic: 'None',
    question: `<p>What does a function return if it has no <code>return</code> statement?</p>`,
    options: [
      '0',
      'An empty string',
      'False',
      'None',
    ],
    correctIndex: 3,
    hint: 'Python has a special value meaning "nothing".',
    lesson: `<h3>None</h3><pre><code>def shout():
    print("hey")

result = shout()
print(result)  # None</code></pre><p><code>None</code> is Python's way of saying "no value".</p>`,
  },
  {
    id: 'py-5-05', level: 5, topic: 'Scope',
    question: `<p>A variable is created inside a function. Can code outside the function use it?</p>`,
    options: [
      'No, it only exists inside the function',
      'Yes, always',
      'Only if it holds a number',
      'Only after calling print',
    ],
    correctIndex: 0,
    hint: 'Variables are local to the function that creates them.',
    lesson: `<h3>Local variables</h3><pre><code>def test():
    secret = 42

test()
print(secret)  # NameError</code></pre><p>To get a value out of a function, <code>return</code> it.</p>`,
  },
  {
    id: 'py-5-06', level: 5, topic: 'Arguments',
    question: `<p>In the call <code>add(2, 3)</code>, what are <code>2</code> and <code>3</code> called?</p>`,
    options: [
      'Parameters',
      'Arguments',
      'Keywords',
      'Return values',
    ],
    correctIndex: 1,
    hint: 'Parameters are the names in the definition. These are the actual values you pass in.',
    lesson: `<h3>Parameters and arguments</h3><pre><code>def add(a, b):   # a and b are parameters
    return a + b

add(2, 3)        # 2 and 3 are arguments</code></pre>`,
  },
]
