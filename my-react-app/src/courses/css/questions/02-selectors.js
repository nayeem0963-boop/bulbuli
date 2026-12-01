// Level 2: Selectors. Question format: see src/courses/README.md.
export default [
  {
    id: 'css-2-01', level: 2, topic: 'Element selector',
    question: `<p>What does this rule style?</p><pre><code>h2 {
  color: teal;
}</code></pre>`,
    options: [
      'The element with id "h2"',
      'Elements with class "h2"',
      'Every <h2> element',
      'Only the first <h2>',
    ],
    correctIndex: 2,
    hint: 'A bare name with no dot or hash is an element (tag) name.',
    lesson: `<h3>Element selectors</h3><p>A plain tag name selects <strong>every</strong> element of that type.</p><pre><code>p { margin: 0; }   /* all paragraphs */
a { color: navy; } /* all links */</code></pre>`,
  },
  {
    id: 'css-2-02', level: 2, topic: 'Class selector',
    question: `<p>Which selector targets every element with <code>class="card"</code>?</p>`,
    options: [
      '#card',
      'card',
      '*card',
      '.card',
    ],
    correctIndex: 3,
    hint: 'Classes start with a dot.',
    lesson: `<h3>Classes</h3><p>Give elements a <code>class</code> in HTML, then select it with a dot in CSS. Many elements can share one class, and one element can have several.</p><pre><code>&lt;p class="note big"&gt;Hi&lt;/p&gt;

.note { color: gray; }
.big { font-size: 2rem; }</code></pre>`,
  },
  {
    id: 'css-2-03', level: 2, topic: 'ID selector',
    question: `<p>Which selector targets the one element with <code>id="main"</code>?</p>`,
    options: [
      '#main',
      '.main',
      'main',
      '@main',
    ],
    correctIndex: 0,
    hint: 'IDs start with a hash symbol.',
    lesson: `<h3>IDs</h3><p>An <code>id</code> must be unique on a page. Select it with <code>#</code>.</p><pre><code>&lt;main id="main"&gt;…&lt;/main&gt;

#main { max-width: 60rem; }</code></pre><p class="tip">💡 Prefer classes for styling. IDs are handy for links and scripts.</p>`,
  },
  {
    id: 'css-2-04', level: 2, topic: 'Descendant selector',
    question: `<p>What does this selector match?</p><pre><code>nav a {
  text-decoration: none;
}</code></pre>`,
    options: [
      'Every <nav> inside a link',
      'Every <a> inside a <nav>, at any depth',
      'Links that come right after a <nav>',
      'Elements with the classes nav and a',
    ],
    correctIndex: 1,
    hint: 'A space between two selectors means "inside".',
    lesson: `<h3>Combinators</h3><p>A <strong>space</strong> selects descendants. A <code>&gt;</code> selects only direct children.</p><pre><code>nav a { … }   /* any link inside nav */
nav &gt; a { … } /* only direct children */</code></pre>`,
  },
  {
    id: 'css-2-05', level: 2, topic: 'Grouping selectors',
    question: `<p>How do you give <code>h1</code> and <code>h2</code> the same style in one rule?</p>`,
    options: [
      'h1 h2 { … }',
      'h1 + h2 { … }',
      'h1, h2 { … }',
      'h1 & h2 { … }',
    ],
    correctIndex: 2,
    hint: 'Separate selectors in a list with a comma.',
    lesson: `<h3>Selector lists</h3><p>A comma means "or": the rule applies to every selector in the list.</p><pre><code>h1, h2, h3 {
  font-family: Georgia, serif;
}</code></pre><p class="tip">💡 Without the commas, <code>h1 h2</code> would mean an h2 <em>inside</em> an h1.</p>`,
  },
  {
    id: 'css-2-06', level: 2, topic: 'Hover state',
    question: `<p>Which selector styles a button only while the pointer is over it?</p>`,
    options: [
      'button:hover',
      'button.hover',
      'button#hover',
      'button::hover',
    ],
    correctIndex: 0,
    hint: 'Pseudo-classes start with a single colon.',
    lesson: `<h3>Pseudo-classes</h3><p>A pseudo-class selects an element in a particular <em>state</em>.</p><pre><code>button:hover { background: gold; }
a:focus-visible { outline: 3px solid navy; }
li:first-child { font-weight: bold; }</code></pre>`,
  },
]
