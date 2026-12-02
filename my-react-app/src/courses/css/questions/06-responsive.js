// Level 6: Responsive & Practical CSS. Question format: see src/courses/README.md.
export default [
  {
    id: 'css-6-01', level: 6, topic: 'Viewport meta tag',
    question: `<p>Which tag in the <code>&lt;head&gt;</code> helps a page scale properly on phones?</p>`,
    options: [
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta name="phone" content="on">',
      '<viewport mobile="true">',
      '<link rel="mobile">',
    ],
    correctIndex: 0,
    hint: 'It is a meta tag named after the visible area.',
    lesson: `<h3>Mobile-friendly pages</h3><p>Without the viewport tag, phones pretend to be wide desktops and shrink the page. Add it to every page:</p><pre><code>&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;</code></pre>`,
  },
  {
    id: 'css-6-02', level: 6, topic: 'Media queries',
    question: `<p>When do the rules inside this media query apply?</p><pre><code>@media (max-width: 600px) {
  …
}</code></pre>`,
    options: [
      'Only above 600px',
      'Only at exactly 600px',
      'When the viewport is 600px wide or narrower',
      'Only when printing',
    ],
    correctIndex: 2,
    hint: 'max-width is an upper limit.',
    lesson: `<h3>Responsive design</h3><p>Media queries apply rules only when a condition is true.</p><pre><code>.cards { display: flex; gap: 1rem; }

@media (max-width: 600px) {
  .cards { flex-direction: column; }
}</code></pre>`,
  },
  {
    id: 'css-6-03', level: 6, topic: 'Fluid images',
    question: `<p>Which rule stops an image from ever being wider than its container?</p>`,
    options: [
      'img { width: 200%; }',
      'img { overflow: hidden; }',
      'img { display: inline; }',
      'img { max-width: 100%; }',
    ],
    correctIndex: 3,
    hint: 'It limits the width but lets the image be smaller.',
    lesson: `<h3>Images that fit</h3><pre><code>img {
  max-width: 100%;
  height: auto;
}</code></pre><p><code>height: auto</code> keeps the shape correct as the width shrinks.</p>`,
  },
  {
    id: 'css-6-04', level: 6, topic: 'CSS variables',
    question: `<p>A stylesheet starts with:</p><pre><code>:root {
  --brand: teal;
}</code></pre><p>How do you use that variable?</p>`,
    options: [
      'color: $brand;',
      'color: var(--brand);',
      'color: brand();',
      'color: @brand;',
    ],
    correctIndex: 1,
    hint: 'Custom properties start with two dashes and are read with var().',
    lesson: `<h3>Custom properties</h3><p>Define a value once, reuse it everywhere, and change the theme in one place.</p><pre><code>:root { --brand: teal; }

h1 { color: var(--brand); }
button { background: var(--brand); }</code></pre>`,
  },
  {
    id: 'css-6-05', level: 6, topic: 'The cascade',
    question: `<p>Two rules with the same specificity target the same element. Which one wins?</p>`,
    options: [
      'The one that appears later in the stylesheet',
      'The one that appears first',
      'The shorter one',
      'The one with fewer properties',
    ],
    correctIndex: 0,
    hint: 'It is called the "cascade" because later rules cascade over earlier ones.',
    lesson: `<h3>Cascade and specificity</h3><p>When rules conflict the browser uses, in order: importance, <strong>specificity</strong> (ID beats class beats element), then <strong>source order</strong> (the last one wins).</p><pre><code>p { color: blue; }
p { color: red; }  /* red wins */</code></pre>`,
  },
  {
    id: 'css-6-06', level: 6, topic: 'Keep focus visible',
    question: `<p>Why should you not remove the focus outline with <code>outline: none</code> and nothing else?</p>`,
    options: [
      'It slows the page down',
      'It makes text bold',
      'It breaks flexbox layouts',
      'Keyboard users could no longer see which element is focused',
    ],
    correctIndex: 3,
    hint: 'Think about people who navigate with the Tab key.',
    lesson: `<h3>Focus styles</h3><p>The outline shows keyboard users where they are. If you restyle it, replace it with something equally clear.</p><pre><code>a:focus-visible {
  outline: 3px solid navy;
  outline-offset: 2px;
}</code></pre>`,
  },
]
