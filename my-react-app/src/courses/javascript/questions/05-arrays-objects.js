// Level 5: Arrays & Objects. Question format: see src/courses/README.md.
export default [
  {
    id: 'js-5-01', level: 5, topic: 'Array indexes',
    question: `<p>What does the last line give?</p><pre><code>const a = ["x", "y", "z"];
a[1]</code></pre>`,
    options: [
      '"x"',
      '"y"',
      '"z"',
      '1',
    ],
    correctIndex: 1,
    hint: 'Counting starts at 0.',
    lesson: `<h3>Arrays</h3><p>An array is an ordered list. The first item is at index <code>0</code>.</p><pre><code>const a = ["x", "y", "z"];
a[0] // "x"
a[2] // "z"</code></pre>`,
  },
  {
    id: 'js-5-02', level: 5, topic: 'Array length',
    question: `<p>What is <code>[4, 5, 6].length</code>?</p>`,
    options: [
      '2',
      '4',
      '6',
      '3',
    ],
    correctIndex: 3,
    hint: 'It counts the items, not their values.',
    lesson: `<h3>length</h3><pre><code>const pets = ["cat", "dog"];
pets.length         // 2
pets[pets.length - 1] // the last item: "dog"</code></pre>`,
  },
  {
    id: 'js-5-03', level: 5, topic: 'push',
    question: `<p>Which method adds an item to the end of an array?</p>`,
    options: [
      'array.add(item)',
      'array.append(item)',
      'array.push(item)',
      'array.end(item)',
    ],
    correctIndex: 2,
    hint: 'It pushes onto the end.',
    lesson: `<h3>Changing arrays</h3><pre><code>const list = [1, 2];
list.push(3);   // [1, 2, 3]
list.pop();     // removes 3</code></pre>`,
  },
  {
    id: 'js-5-04', level: 5, topic: 'map',
    question: `<p>What does this return?</p><pre><code>[1, 2, 3].map(n =&gt; n * 2)</code></pre>`,
    options: [
      '[2, 4, 6]',
      '[1, 2, 3]',
      '6',
      '[2, 3, 4]',
    ],
    correctIndex: 0,
    hint: 'map runs the function on every item and collects the results.',
    lesson: `<h3>map</h3><p><code>map</code> makes a new array by transforming each item. The original array is unchanged.</p>`,
  },
  {
    id: 'js-5-05', level: 5, topic: 'Object properties',
    question: `<p>Given this object, how do you read the name?</p><pre><code>const pet = { name: "Mochi", age: 2 };</code></pre>`,
    options: [
      'pet(name)',
      'pet.name',
      'pet->name',
      'pet[name()]',
    ],
    correctIndex: 1,
    hint: 'Use a dot between the object and the key.',
    lesson: `<h3>Objects</h3><p>An object stores values under names (keys).</p><pre><code>const pet = { name: "Mochi", age: 2 };
pet.name       // "Mochi"
pet["age"]     // 2
pet.age = 3;   // change a value</code></pre>`,
  },
  {
    id: 'js-5-06', level: 5, topic: 'filter',
    question: `<p>What does this return?</p><pre><code>[1, 2, 3, 4].filter(n =&gt; n &gt; 2)</code></pre>`,
    options: [
      '[1, 2]',
      '[3]',
      '[3, 4]',
      'true',
    ],
    correctIndex: 2,
    hint: 'filter keeps the items for which the function returns true.',
    lesson: `<h3>filter</h3><p><code>filter</code> builds a new array with only the items that pass the test.</p><pre><code>const scores = [40, 75, 90];
scores.filter(s =&gt; s &gt;= 50) // [75, 90]</code></pre>`,
  },
]
