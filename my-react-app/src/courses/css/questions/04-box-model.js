// Level 4: The Box Model. Question format: see src/courses/README.md.
export default [
  {
    id: 'css-4-01', level: 4, topic: 'Box layers',
    question: `<p>From the inside out, what is the order of the box model layers?</p>`,
    options: [
      'Margin, border, padding, content',
      'Content, margin, padding, border',
      'Border, content, margin, padding',
      'Content, padding, border, margin',
    ],
    correctIndex: 3,
    hint: 'Padding hugs the content. Margin is the outermost space.',
    lesson: `<h3>The box model</h3><p>Every element is a box with four layers, from the inside out:</p><ol><li><strong>Content</strong>: the text or image.</li><li><strong>Padding</strong>: space around the content, inside the border.</li><li><strong>Border</strong>: the edge.</li><li><strong>Margin</strong>: space outside the border, between boxes.</li></ol>`,
  },
  {
    id: 'css-4-02', level: 4, topic: 'Padding or margin',
    question: `<p>Which adds space <em>inside</em> an element, between its content and its border?</p>`,
    options: [
      'margin',
      'padding',
      'gap',
      'outline',
    ],
    correctIndex: 1,
    hint: 'Margin is on the outside.',
    lesson: `<h3>Padding vs margin</h3><pre><code>.card {
  padding: 1rem; /* inside the border */
  margin: 1rem;  /* outside the border */
}</code></pre><p>A background colour fills the padding but not the margin.</p>`,
  },
  {
    id: 'css-4-03', level: 4, topic: 'Shorthand padding',
    question: `<p>What does this set?</p><pre><code>padding: 10px 20px;</code></pre>`,
    options: [
      '10px on every side',
      '20px top and bottom, 10px left and right',
      '10px top and bottom, 20px left and right',
      '10px top and 20px right only',
    ],
    correctIndex: 2,
    hint: 'With two values: vertical first, then horizontal.',
    lesson: `<h3>Shorthand order</h3><pre><code>padding: 10px;              /* all four sides */
padding: 10px 20px;        /* top+bottom, left+right */
padding: 1px 2px 3px 4px;  /* top, right, bottom, left (clockwise) */</code></pre><p class="tip">💡 Margin uses the same shorthand.</p>`,
  },
  {
    id: 'css-4-04', level: 4, topic: 'box-sizing',
    question: `<p>With <code>box-sizing: border-box</code>, what does <code>width: 200px</code> include?</p>`,
    options: [
      'The content, padding and border',
      'Only the content',
      'The content and the margin',
      'The margin and the border only',
    ],
    correctIndex: 0,
    hint: 'Border-box means the width stretches out to the border.',
    lesson: `<h3>border-box</h3><p>By default (<code>content-box</code>) padding and border are added <em>on top of</em> the width, which makes sums awkward. <code>border-box</code> keeps the total at the width you set.</p><pre><code>*, *::before, *::after {
  box-sizing: border-box;
}</code></pre>`,
  },
  {
    id: 'css-4-05', level: 4, topic: 'Border shorthand',
    question: `<p>Which is a valid border shorthand?</p>`,
    options: [
      'border: 2px solid black;',
      'border: solid-2px black;',
      'border: black 2px thick;',
      'border = 2px solid black;',
    ],
    correctIndex: 0,
    hint: 'Width, style, colour.',
    lesson: `<h3>Borders</h3><pre><code>border: 2px solid black;
border-radius: 8px;  /* rounded corners */</code></pre><p>If you leave out the style (<code>solid</code>), no border shows.</p>`,
  },
  {
    id: 'css-4-06', level: 4, topic: 'Centring a block',
    question: `<p>How do you horizontally centre a block element that has a set width?</p>`,
    options: [
      'text-align: auto;',
      'center: true;',
      'margin: 0 auto;',
      'padding: auto;',
    ],
    correctIndex: 2,
    hint: 'Automatic left and right margins share the leftover space equally.',
    lesson: `<h3>margin: auto</h3><pre><code>.page {
  max-width: 40rem;
  margin: 0 auto;
}</code></pre><p>The <code>0</code> is top and bottom; <code>auto</code> is left and right.</p>`,
  },
]
