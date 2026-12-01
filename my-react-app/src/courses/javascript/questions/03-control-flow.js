// Level 3: Control Flow. Question format: see src/courses/README.md.
export default [
  {
    id: 'js-3-01', level: 3, topic: 'if statements',
    question: `<p>When does this block run?</p><pre><code>if (score &gt;= 50) {
  console.log("Pass");
}</code></pre>`,
    options: [
      'When score is 50 or more',
      'Only when score is exactly 50',
      'When score is less than 50',
      'Never',
    ],
    correctIndex: 0,
    hint: '>= means "greater than or equal to".',
    lesson: `<h3>Decisions</h3><pre><code>if (age &gt;= 13) {
  console.log("Welcome!");
}</code></pre><p>The code in the braces runs only when the condition is true.</p>`,
  },
  {
    id: 'js-3-02', level: 3, topic: 'Logical AND',
    question: `<p>What does this evaluate to?</p><pre><code>true &amp;&amp; false</code></pre>`,
    options: [
      'true',
      'undefined',
      'false',
      'null',
    ],
    correctIndex: 2,
    hint: '&& needs both sides to be true.',
    lesson: `<h3>&& and ||</h3><pre><code>true &amp;&amp; false  // false (both must be true)
true || false  // true  (one is enough)
!true          // false (not)</code></pre>`,
  },
  {
    id: 'js-3-03', level: 3, topic: 'else',
    question: `<p>Which keyword runs code when the <code>if</code> condition is false?</p>`,
    options: [
      'then',
      'else',
      'or',
      'default',
    ],
    correctIndex: 1,
    hint: 'If this, otherwise…',
    lesson: `<h3>if … else</h3><pre><code>if (raining) {
  console.log("Take an umbrella");
} else {
  console.log("Wear sunglasses");
}</code></pre>`,
  },
  {
    id: 'js-3-04', level: 3, topic: 'for loops',
    question: `<p>What does this print?</p><pre><code>for (let i = 0; i &lt; 3; i++) {
  console.log(i);
}</code></pre>`,
    options: [
      '1 2 3',
      '0 1 2 3',
      '3 3 3',
      '0 1 2',
    ],
    correctIndex: 3,
    hint: 'i starts at 0, and the loop stops before i reaches 3.',
    lesson: `<h3>for loops</h3><p>A for loop has three parts: where to <strong>start</strong>, when to <strong>keep going</strong>, and how to <strong>step</strong>.</p><pre><code>for (let i = 0; i &lt; 3; i++) { … }
//       start     keep going  step</code></pre>`,
  },
  {
    id: 'js-3-05', level: 3, topic: 'while loops',
    question: `<p>What must happen inside a <code>while</code> loop to stop it running forever?</p>`,
    options: [
      'Nothing, it always stops by itself',
      'The loop must use const',
      'It must call console.log',
      'Something must eventually make the condition false',
    ],
    correctIndex: 3,
    hint: 'The loop repeats as long as its condition stays true.',
    lesson: `<h3>while</h3><pre><code>let n = 3;
while (n &gt; 0) {
  console.log(n);
  n = n - 1; // without this the loop never ends
}</code></pre>`,
  },
  {
    id: 'js-3-06', level: 3, topic: 'Falsy values',
    question: `<p>Which of these is falsy (treated as false in an <code>if</code>)?</p>`,
    options: [
      '"0"',
      '0',
      '[]',
      '"false"',
    ],
    correctIndex: 1,
    hint: 'Numbers, empty text and a few special values can be falsy. The others here are non-empty text or an array.',
    lesson: `<h3>Truthy and falsy</h3><p>Falsy values: <code>false</code>, <code>0</code>, <code>""</code> (empty text), <code>null</code>, <code>undefined</code>, <code>NaN</code>. Everything else is truthy, including <code>"0"</code> and <code>[]</code>.</p>`,
  },
]
