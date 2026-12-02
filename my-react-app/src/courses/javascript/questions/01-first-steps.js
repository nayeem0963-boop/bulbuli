// Level 1: First Steps. Question format: see src/courses/README.md.
export default [
  {
    id: 'js-1-01', level: 1, topic: 'What JavaScript does',
    question: `<p>What is JavaScript's main job on a web page?</p>`,
    options: [
      'Describing the structure of the content',
      'Adding behaviour: reacting to clicks, changing the page and running logic',
      'Choosing fonts and colours',
      'Storing images on a server',
    ],
    correctIndex: 1,
    hint: 'HTML is the skeleton and CSS is the clothes. What is left?',
    lesson: `<h3>The third layer</h3><p><strong>JavaScript</strong> makes pages interactive: it responds to clicks, checks forms, updates text and runs games.</p><p class="tip">💡 Despite the name, JavaScript has nothing to do with Java.</p>`,
  },
  {
    id: 'js-1-02', level: 1, topic: 'Printing to the console',
    question: `<p>Which statement prints a message to the browser console?</p>`,
    options: [
      'console.log("Hello");',
      'print("Hello");',
      'echo "Hello";',
      'log.console("Hello");',
    ],
    correctIndex: 0,
    hint: 'The console is an object, and log is something it can do.',
    lesson: `<h3>console.log</h3><p>Open the browser's developer tools and look at the Console tab to see the output. It is the quickest way to check what your code is doing.</p><pre><code>console.log("Hello");
console.log(2 + 3);   // 5</code></pre>`,
  },
  {
    id: 'js-1-03', level: 1, topic: 'Variables with let',
    question: `<p>Which keyword declares a variable whose value you can change later?</p>`,
    options: [
      'const',
      'set',
      'final',
      'let',
    ],
    correctIndex: 3,
    hint: 'Its name is a verb: "let x be…".',
    lesson: `<h3>let</h3><pre><code>let score = 0;
score = score + 10;
console.log(score); // 10</code></pre><p>A variable is a named box that holds a value.</p>`,
  },
  {
    id: 'js-1-04', level: 1, topic: 'Constants',
    question: `<p>What happens if you try to reassign a variable declared with <code>const</code>?</p><pre><code>const pi = 3.14;
pi = 3;</code></pre>`,
    options: [
      'The value quietly stays the same',
      'pi becomes 3',
      'JavaScript throws an error',
      'The page reloads',
    ],
    correctIndex: 2,
    hint: 'const means the binding cannot change.',
    lesson: `<h3>const</h3><p>Use <code>const</code> for values that should not be reassigned, and <code>let</code> for values that will change. Most variables can be <code>const</code>.</p><pre><code>const name = "Mochi";
name = "Sky"; // TypeError</code></pre>`,
  },
  {
    id: 'js-1-05', level: 1, topic: 'Comments',
    question: `<p>Which one is a JavaScript comment?</p>`,
    options: [
      '<!-- remember to test this -->',
      '// remember to test this',
      '# remember to test this',
      '** remember to test this',
    ],
    correctIndex: 1,
    hint: 'JavaScript comments look like two slashes.',
    lesson: `<h3>Comments</h3><pre><code>// a single-line comment

/* a comment that
   spans lines */</code></pre><p>The computer ignores comments. They are notes for people.</p>`,
  },
  {
    id: 'js-1-06', level: 1, topic: 'Strings',
    question: `<p>Which of these is a string?</p>`,
    options: [
      '42',
      'true',
      '[42]',
      '"42"',
    ],
    correctIndex: 3,
    hint: 'Strings are text, wrapped in quotes.',
    lesson: `<h3>Text values</h3><p>Wrap text in single quotes, double quotes or backticks.</p><pre><code>"hello"
'hello'
\`hello\`
"42"   // text, not a number</code></pre>`,
  },
]
