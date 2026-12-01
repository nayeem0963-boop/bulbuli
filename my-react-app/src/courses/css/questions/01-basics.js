// Level 1: CSS Basics. Question format: see src/courses/README.md.
export default [
  {
    id: 'css-1-01', level: 1, topic: 'What CSS does',
    question: `<p>What does CSS control on a web page?</p>`,
    options: [
      'The data stored on a server',
      'How the content looks: colours, fonts and layout',
      'Which pages exist on a website',
      'Whether a visitor is logged in',
    ],
    correctIndex: 1,
    hint: 'HTML gives the page its structure. CSS styles it.',
    lesson: `<h3>CSS styles HTML</h3><p><strong>CSS</strong> (Cascading Style Sheets) tells the browser how HTML should look: colours, fonts, spacing and layout.</p><pre><code>h1 {
  color: teal;
  font-size: 2rem;
}</code></pre><p class="tip">💡 Without CSS the page still works. It just looks plain.</p>`,
  },
  {
    id: 'css-1-02', level: 1, topic: 'Parts of a rule',
    question: `<p>Look at this CSS rule:</p><pre><code>p {
  color: blue;
}</code></pre><p>What is <code>color</code>?</p>`,
    options: [
      'The property',
      'The selector',
      'The value',
      'The declaration block',
    ],
    correctIndex: 0,
    hint: 'A declaration is "property: value;". Which side of the colon is color on?',
    lesson: `<h3>Anatomy of a rule</h3><pre><code>selector {
  property: value;
}</code></pre><ul><li><strong>Selector</strong>: which elements to style (<code>p</code>).</li><li><strong>Property</strong>: what to change (<code>color</code>).</li><li><strong>Value</strong>: what to change it to (<code>blue</code>).</li></ul><p>The part inside <code>{ }</code> is the <strong>declaration block</strong>.</p>`,
  },
  {
    id: 'css-1-03', level: 1, topic: 'Linking a stylesheet',
    question: `<p>Which line, placed in the <code>&lt;head&gt;</code>, links an external stylesheet called <code>style.css</code>?</p>`,
    options: [
      '<script src="style.css"></script>',
      '<style src="style.css">',
      '<css href="style.css">',
      '<link rel="stylesheet" href="style.css">',
    ],
    correctIndex: 3,
    hint: 'The link element describes a relationship (rel) to another file.',
    lesson: `<h3>Three ways to add CSS</h3><ul><li><strong>External</strong>: <code>&lt;link rel="stylesheet" href="style.css"&gt;</code> in the head. Best for real sites.</li><li><strong>Internal</strong>: a <code>&lt;style&gt;</code> block in the head.</li><li><strong>Inline</strong>: a <code>style="…"</code> attribute on one element.</li></ul><pre><code>&lt;link rel="stylesheet" href="style.css"&gt;</code></pre>`,
  },
  {
    id: 'css-1-04', level: 1, topic: 'Comments',
    question: `<p>Which one is a valid CSS comment?</p>`,
    options: [
      '// remember to change this',
      '<!-- remember to change this -->',
      '/* remember to change this */',
      '# remember to change this',
    ],
    correctIndex: 2,
    hint: 'CSS comments look like the C language.',
    lesson: `<h3>Comments</h3><p>CSS comments start with <code>/*</code> and end with <code>*/</code>. They can span many lines. The browser ignores them.</p><pre><code>/* Page colours */
body {
  background: white; /* the page */
}</code></pre><p class="tip">💡 <code>//</code> works in JavaScript but not in CSS.</p>`,
  },
  {
    id: 'css-1-05', level: 1, topic: 'Ending a declaration',
    question: `<p>What character ends each declaration inside the curly braces?</p>`,
    options: [
      'A comma (,)',
      'A semicolon (;)',
      'A full stop (.)',
      'A colon (:)',
    ],
    correctIndex: 1,
    hint: 'The colon sits between the property and the value. Something else ends the whole declaration.',
    lesson: `<h3>Semicolons</h3><p>Each declaration ends with a semicolon. If you forget one, the next declaration may be ignored.</p><pre><code>p {
  color: navy;
  font-size: 1.2rem;
}</code></pre>`,
  },
  {
    id: 'css-1-06', level: 1, topic: 'Why external CSS',
    question: `<p>Why is one external stylesheet usually better than <code>style</code> attributes on every element?</p>`,
    options: [
      'It makes JavaScript run faster',
      'Inline styles are not allowed in HTML',
      'It is the only way CSS can work',
      'One file can style many pages, so a change is made in one place',
    ],
    correctIndex: 3,
    hint: 'Think about changing a colour on a 50-page site.',
    lesson: `<h3>Keep style out of the markup</h3><p>With an external stylesheet, every page shares the same rules. Change the button colour once and the whole site updates.</p><p>Inline styles still work, but they are hard to reuse and hard to override.</p>`,
  },
]
