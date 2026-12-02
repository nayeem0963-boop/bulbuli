// Level 2: Values & Operators. Question format: see src/courses/README.md.
export default [
  {
    id: 'js-2-01', level: 2, topic: 'typeof',
    question: `<p>What does this evaluate to?</p><pre><code>typeof 3.5</code></pre>`,
    options: [
      '"float"',
      '"decimal"',
      '"number"',
      '"integer"',
    ],
    correctIndex: 2,
    hint: 'JavaScript has one number type for whole numbers and decimals.',
    lesson: `<h3>Types</h3><pre><code>typeof 42        // "number"
typeof 3.5       // "number"
typeof "hi"      // "string"
typeof true      // "boolean"
typeof undefined // "undefined"</code></pre>`,
  },
  {
    id: 'js-2-02', level: 2, topic: 'Template literals',
    question: `<p>Which one is a template literal that puts the variable <code>name</code> inside the text?</p>`,
    options: [
      '"Hello, ${name}!"',
      '\'Hello, name!\'',
      '"Hello, " name',
      '`Hello, ${name}!`',
    ],
    correctIndex: 3,
    hint: 'Template literals use backticks.',
    lesson: `<h3>Template literals</h3><pre><code>const name = "Sam";
console.log(\`Hello, \${name}!\`); // Hello, Sam!</code></pre><p>Only backticks (<code>\`</code>) understand <code>\${…}</code>. In ordinary quotes it is just text.</p>`,
  },
  {
    id: 'js-2-03', level: 2, topic: 'Strict equality',
    question: `<p>What does this evaluate to?</p><pre><code>5 === "5"</code></pre>`,
    options: [
      'false',
      'true',
      '"5"',
      'undefined',
    ],
    correctIndex: 0,
    hint: 'Triple equals compares the value and the type.',
    lesson: `<h3>=== vs ==</h3><p><code>===</code> checks value and type. <code>==</code> converts types first and gives surprising answers, so prefer <code>===</code>.</p><pre><code>5 === 5    // true
5 === "5"  // false
5 == "5"   // true (avoid)</code></pre>`,
  },
  {
    id: 'js-2-04', level: 2, topic: 'Remainder',
    question: `<p>What does this evaluate to?</p><pre><code>10 % 3</code></pre>`,
    options: [
      '3',
      '1',
      '0',
      '3.33',
    ],
    correctIndex: 1,
    hint: 'The % operator gives what is left over after dividing.',
    lesson: `<h3>The remainder operator</h3><p>10 divided by 3 is 3 with 1 left over. Handy for checking even numbers.</p><pre><code>10 % 3  // 1
8 % 2   // 0, so 8 is even</code></pre>`,
  },
  {
    id: 'js-2-05', level: 2, topic: 'Strings and +',
    question: `<p>What does this evaluate to?</p><pre><code>"2" + 3</code></pre>`,
    options: [
      '5',
      '"5"',
      '"23"',
      'NaN',
    ],
    correctIndex: 2,
    hint: 'If either side is a string, + joins them as text.',
    lesson: `<h3>Adding text</h3><pre><code>"2" + 3   // "23"  (joined as text)
2 + 3     // 5
"2" * 3   // 6    (* only works on numbers)</code></pre>`,
  },
  {
    id: 'js-2-06', level: 2, topic: 'NaN',
    question: `<p>What does this evaluate to?</p><pre><code>Number("abc")</code></pre>`,
    options: [
      'NaN',
      '0',
      '"abc"',
      'undefined',
    ],
    correctIndex: 0,
    hint: 'You cannot turn "abc" into a number.',
    lesson: `<h3>Not a Number</h3><p><code>NaN</code> means "not a number". It appears when a calculation cannot produce a real number.</p><pre><code>Number("12")   // 12
Number("abc")  // NaN
Number.isNaN(NaN) // true</code></pre>`,
  },
]
