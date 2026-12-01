// Level 4: Functions. Question format: see src/courses/README.md.
export default [
  {
    id: 'js-4-01', level: 4, topic: 'Declaring a function',
    question: `<p>Which line declares a function named <code>greet</code>?</p>`,
    options: [
      'func greet() { … }',
      'def greet() { … }',
      'greet = function: { … }',
      'function greet() { … }',
    ],
    correctIndex: 3,
    hint: 'The keyword is spelled out in full.',
    lesson: `<h3>Functions</h3><p>A function is a reusable block of code with a name.</p><pre><code>function greet() {
  console.log("Hi!");
}

greet(); // call it</code></pre>`,
  },
  {
    id: 'js-4-02', level: 4, topic: 'Return values',
    question: `<p>What does <code>return</code> do in a function?</p>`,
    options: [
      'Prints the value on the screen',
      'Sends a value back to the code that called the function, and stops the function',
      'Repeats the function',
      'Declares a variable',
    ],
    correctIndex: 1,
    hint: 'The result of calling the function is whatever it returns.',
    lesson: `<h3>return</h3><pre><code>function double(n) {
  return n * 2;
}

const result = double(4); // 8</code></pre>`,
  },
  {
    id: 'js-4-03', level: 4, topic: 'Parameters',
    question: `<p>What does the last line return?</p><pre><code>function add(a, b) {
  return a + b;
}
add(2, 3);</code></pre>`,
    options: [
      '23',
      'undefined',
      '5',
      '"5"',
    ],
    correctIndex: 2,
    hint: 'Inside the function, a is 2 and b is 3.',
    lesson: `<h3>Parameters and arguments</h3><p><code>a</code> and <code>b</code> are <strong>parameters</strong>: names for the inputs. <code>2</code> and <code>3</code> are the <strong>arguments</strong> you pass in.</p>`,
  },
  {
    id: 'js-4-04', level: 4, topic: 'Arrow functions',
    question: `<p>Which one is an arrow function that doubles <code>x</code>?</p>`,
    options: [
      'const double = x => x * 2;',
      'const double = x -> x * 2;',
      'const double = (x) { x * 2 };',
      'const double => x * 2;',
    ],
    correctIndex: 0,
    hint: 'The arrow is made of = and >.',
    lesson: `<h3>Arrow functions</h3><pre><code>const double = x =&gt; x * 2;
const add = (a, b) =&gt; a + b;</code></pre><p>Short, and very common in array methods and event handlers.</p>`,
  },
  {
    id: 'js-4-05', level: 4, topic: 'Scope',
    question: `<p>A variable declared with <code>let</code> inside a function can be used…</p>`,
    options: [
      'Only inside that function',
      'Anywhere on the page',
      'Only in other functions',
      'Only after the page reloads',
    ],
    correctIndex: 0,
    hint: 'Variables are local to the place they are declared.',
    lesson: `<h3>Scope</h3><pre><code>function test() {
  let secret = 42;
}
test();
console.log(secret); // ReferenceError</code></pre><p>Keeping variables local avoids accidental clashes.</p>`,
  },
  {
    id: 'js-4-06', level: 4, topic: 'Default parameters',
    question: `<p>What does <code>hi()</code> return?</p><pre><code>function hi(name = "friend") {
  return "Hi " + name;
}</code></pre>`,
    options: [
      '"Hi undefined"',
      'An error',
      '"Hi friend"',
      '"Hi "',
    ],
    correctIndex: 2,
    hint: 'The default is used when no argument is passed.',
    lesson: `<h3>Default values</h3><pre><code>hi()        // "Hi friend"
hi("Sam")   // "Hi Sam"</code></pre>`,
  },
]
