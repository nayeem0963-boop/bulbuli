// Level 4: Lists & Dictionaries. Question format: see src/courses/README.md.
export default [
  {
    id: 'py-4-01', level: 4, topic: 'List indexes',
    question: `<p>What does the last line print?</p><pre><code>fruits = ["apple", "banana", "cherry"]
print(fruits[1])</code></pre>`,
    options: [
      'apple',
      'banana',
      'cherry',
      '1',
    ],
    correctIndex: 1,
    hint: 'The first item is at index 0.',
    lesson: `<h3>Lists</h3><pre><code>fruits = ["apple", "banana", "cherry"]
fruits[0]   # "apple"
fruits[1]   # "banana"
len(fruits) # 3</code></pre>`,
  },
  {
    id: 'py-4-02', level: 4, topic: 'Negative indexes',
    question: `<p>What does <code>fruits[-1]</code> give for the list above?</p>`,
    options: [
      'apple',
      'banana',
      'cherry',
      'It causes an error',
    ],
    correctIndex: 2,
    hint: 'A negative index counts from the end.',
    lesson: `<h3>Counting from the end</h3><pre><code>fruits[-1]  # last item: "cherry"
fruits[-2]  # "banana"</code></pre>`,
  },
  {
    id: 'py-4-03', level: 4, topic: 'append',
    question: `<p>Which line adds <code>"kiwi"</code> to the end of the list <code>fruits</code>?</p>`,
    options: [
      'fruits.append("kiwi")',
      'fruits.add("kiwi")',
      'fruits.push("kiwi")',
      'fruits.insert("kiwi")',
    ],
    correctIndex: 0,
    hint: 'You append to the end.',
    lesson: `<h3>Changing lists</h3><pre><code>fruits.append("kiwi")   # add to the end
fruits.remove("apple")   # remove by value
fruits.pop()             # remove the last item</code></pre>`,
  },
  {
    id: 'py-4-04', level: 4, topic: 'Dictionaries',
    question: `<p>What does the last line print?</p><pre><code>pet = {"name": "Mochi", "age": 2}
print(pet["name"])</code></pre>`,
    options: [
      'name',
      'Mochi',
      '{"name": "Mochi"}',
      '2',
    ],
    correctIndex: 1,
    hint: 'You look a value up by its key.',
    lesson: `<h3>Dictionaries</h3><p>A dictionary stores <strong>key: value</strong> pairs.</p><pre><code>pet = {"name": "Mochi", "age": 2}
pet["name"]        # "Mochi"
pet["age"] = 3     # change a value
pet["colour"] = "coral"  # add a new pair</code></pre>`,
  },
  {
    id: 'py-4-05', level: 4, topic: 'Membership',
    question: `<p>What does this print?</p><pre><code>print(3 in [1, 2, 3])</code></pre>`,
    options: [
      'False',
      '3',
      'True',
      'It causes an error',
    ],
    correctIndex: 2,
    hint: 'in asks "is it in there?"',
    lesson: `<h3>The in operator</h3><pre><code>3 in [1, 2, 3]       # True
"a" in "banana"      # True
"name" in pet        # checks dictionary keys</code></pre>`,
  },
  {
    id: 'py-4-06', level: 4, topic: 'Looping over a list',
    question: `<p>In this loop, what does <code>f</code> hold on each pass?</p><pre><code>for f in fruits:
    print(f)</code></pre>`,
    options: [
      'The position number',
      'The whole list',
      'The length of the list',
      'The next item in the list',
    ],
    correctIndex: 3,
    hint: 'The loop hands you one item at a time.',
    lesson: `<h3>Looping over items</h3><pre><code>for f in fruits:
    print(f)

for i, f in enumerate(fruits):
    print(i, f)  # position and item</code></pre>`,
  },
]
