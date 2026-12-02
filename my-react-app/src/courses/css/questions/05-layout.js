// Level 5: Layout. Question format: see src/courses/README.md.
export default [
  {
    id: 'css-5-01', level: 5, topic: 'Block and inline',
    question: `<p>What is the difference between block and inline elements?</p>`,
    options: [
      'Block elements are invisible',
      'Block elements start on a new line and fill the width; inline elements flow within a line',
      'Inline elements cannot have a colour',
      'There is no difference',
    ],
    correctIndex: 1,
    hint: 'Compare a paragraph with a link in the middle of a sentence.',
    lesson: `<h3>display</h3><p><code>&lt;div&gt;</code>, <code>&lt;p&gt;</code> and <code>&lt;h1&gt;</code> are <strong>block</strong>. <code>&lt;a&gt;</code>, <code>&lt;span&gt;</code> and <code>&lt;strong&gt;</code> are <strong>inline</strong>. You can change this with the <code>display</code> property.</p>`,
  },
  {
    id: 'css-5-02', level: 5, topic: 'Flex container',
    question: `<p>Which declaration turns an element into a flex container?</p>`,
    options: [
      'flex: container;',
      'layout: flex;',
      'position: flex;',
      'display: flex;',
    ],
    correctIndex: 3,
    hint: 'It is set with display.',
    lesson: `<h3>Flexbox</h3><p>Flexbox lays a container's children out in a row (or column) and shares the space between them.</p><pre><code>.row {
  display: flex;
}</code></pre>`,
  },
  {
    id: 'css-5-03', level: 5, topic: 'Main axis spacing',
    question: `<p>In a row flex container, which property spaces the items along the horizontal (main) axis?</p>`,
    options: [
      'align-items',
      'flex-wrap',
      'justify-content',
      'text-align',
    ],
    correctIndex: 2,
    hint: 'Think "justify" for the main axis.',
    lesson: `<h3>justify-content</h3><pre><code>.row {
  display: flex;
  justify-content: space-between; /* flex-start, center, flex-end, space-around… */
}</code></pre>`,
  },
  {
    id: 'css-5-04', level: 5, topic: 'Cross axis alignment',
    question: `<p>Which declaration centres flex items vertically in a row container?</p>`,
    options: [
      'align-items: center;',
      'justify-content: vertical;',
      'vertical-align: flex;',
      'flex-direction: center;',
    ],
    correctIndex: 0,
    hint: 'Align-items works on the cross axis.',
    lesson: `<h3>align-items</h3><p>In a row, the cross axis is vertical.</p><pre><code>.row {
  display: flex;
  align-items: center;
}</code></pre><p class="tip">💡 To centre something both ways: <code>justify-content: center; align-items: center;</code>.</p>`,
  },
  {
    id: 'css-5-05', level: 5, topic: 'Gap',
    question: `<p>What does <code>gap</code> do in a flex container?</p>`,
    options: [
      'Hides items that do not fit',
      'Adds space between the items',
      'Makes items wrap onto new lines',
      'Aligns the text',
    ],
    correctIndex: 1,
    hint: 'It is spacing, but only between items, not around the outside.',
    lesson: `<h3>gap</h3><pre><code>.row {
  display: flex;
  gap: 1rem;
}</code></pre><p>It is simpler than adding margins to every child.</p>`,
  },
  {
    id: 'css-5-06', level: 5, topic: 'Absolute positioning',
    question: `<p>An element has <code>position: absolute</code>. What is it positioned relative to?</p>`,
    options: [
      'Always the browser window',
      'Its previous sibling',
      'Its nearest positioned ancestor, or the page if there is none',
      'The next heading',
    ],
    correctIndex: 2,
    hint: 'A "positioned" ancestor has position set to anything except static.',
    lesson: `<h3>position</h3><pre><code>.card { position: relative; }
.badge {
  position: absolute;
  top: 0;
  right: 0;
}</code></pre><p>Here the badge sits in the corner of the card, because the card is positioned.</p>`,
  },
]
