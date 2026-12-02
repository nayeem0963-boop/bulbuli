// Level 1: First Steps. Question format: see src/courses/README.md.
export default [
  {
    id: 'py-1-01', level: 1, topic: 'What Python is',
    question: `<p>Which statement about Python is true?</p>`,
    options: [
      'It only works inside web browsers',
      'It is a markup language, like HTML',
      'It is a database',
      'It is a general-purpose programming language known for readable code',
    ],
    correctIndex: 3,
    hint: 'Python is used for websites, data, games, robots and much more.',
    lesson: `<h3>A friendly language</h3><p><strong>Python</strong> is a general-purpose programming language. Its code is designed to be easy to read, which is why many people learn it first.</p><p class="tip">💡 Python runs on your computer or a server. Unlike JavaScript, it does not run inside the browser.</p>`,
  },
  {
    id: 'py-1-02', level: 1, topic: 'print',
    question: `<p>Which line prints <code>Hello</code> on the screen?</p>`,
    options: [
      'print("Hello")',
      'Print("Hello")',
      'echo "Hello"',
      'console.log("Hello")',
    ],
    correctIndex: 0,
    hint: 'Python is case-sensitive, so the capital letter matters.',
    lesson: `<h3>print()</h3><pre><code>print("Hello")
print(2 + 3)  # 5</code></pre><p><code>print</code> must be written in lowercase.</p>`,
  },
  {
    id: 'py-1-03', level: 1, topic: 'Variables',
    question: `<p>What does this line do?</p><pre><code>age = 12</code></pre>`,
    options: [
      'Compares age with 12',
      'Stores the value 12 in a variable named age',
      'Prints the number 12',
      'Declares a constant that can never change',
    ],
    correctIndex: 1,
    hint: 'A single = puts a value into a name.',
    lesson: `<h3>Variables</h3><p>A variable is a name for a value. You create one by assigning to it with <code>=</code>; there is no keyword to type first.</p><pre><code>age = 12
name = "Mia"
age = age + 1  # now 13</code></pre>`,
  },
  {
    id: 'py-1-04', level: 1, topic: 'Comments',
    question: `<p>Which one is a Python comment?</p>`,
    options: [
      '// check the score',
      '<!-- check the score -->',
      '# check the score',
      '/* check the score */',
    ],
    correctIndex: 2,
    hint: 'Python comments start with a symbol also called a hash or number sign.',
    lesson: `<h3>Comments</h3><pre><code># this is a comment
score = 10  # so is this</code></pre><p>Python ignores everything after <code>#</code> on that line.</p>`,
  },
  {
    id: 'py-1-05', level: 1, topic: 'input',
    question: `<p>What does <code>input()</code> do?</p><pre><code>name = input("Your name? ")</code></pre>`,
    options: [
      'Prints the name on the screen',
      'Converts the text to a number',
      'Reads a file called name',
      'Waits for the user to type something and returns it as text',
    ],
    correctIndex: 3,
    hint: 'It asks a question and waits for an answer.',
    lesson: `<h3>Asking the user</h3><pre><code>name = input("Your name? ")
print("Hi", name)</code></pre><p class="tip">💡 <code>input()</code> always gives you text (a string), even if the user types digits.</p>`,
  },
  {
    id: 'py-1-06', level: 1, topic: 'Case sensitivity',
    question: `<p>Are the names <code>score</code> and <code>Score</code> the same variable in Python?</p>`,
    options: [
      'Yes, Python ignores capital letters',
      'Only inside functions',
      'No, names are case-sensitive, so they are different variables',
      'Only if both hold numbers',
    ],
    correctIndex: 2,
    hint: 'Python treats capital and small letters as different characters.',
    lesson: `<h3>Names matter</h3><pre><code>score = 5
Score = 9
print(score)  # 5</code></pre><p>Typing a name with the wrong capitals is one of the most common beginner errors.</p>`,
  },
]
