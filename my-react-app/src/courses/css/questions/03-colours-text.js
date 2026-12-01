// Level 3: Colours & Text. Question format: see src/courses/README.md.
export default [
  {
    id: 'css-3-01', level: 3, topic: 'Hex colours',
    question: `<p>Which colour is <code>#ff0000</code>?</p>`,
    options: [
      'Red',
      'Green',
      'Blue',
      'White',
    ],
    correctIndex: 0,
    hint: 'The three pairs are red, green and blue. ff is the maximum.',
    lesson: `<h3>Hex colours</h3><p><code>#rrggbb</code>: two hex digits each for red, green and blue, from <code>00</code> (none) to <code>ff</code> (full).</p><pre><code>#ff0000  /* red */
#00ff00  /* green */
#0000ff  /* blue */
#ffffff  /* white */</code></pre>`,
  },
  {
    id: 'css-3-02', level: 3, topic: 'RGB colours',
    question: `<p>In <code>rgb(0, 0, 255)</code>, which channel is at full strength?</p>`,
    options: [
      'Red',
      'Green',
      'Blue',
      'Alpha (see-through)',
    ],
    correctIndex: 2,
    hint: 'The order is red, green, blue.',
    lesson: `<h3>rgb()</h3><p><code>rgb(red, green, blue)</code> uses numbers from 0 to 255.</p><pre><code>color: rgb(0, 0, 255);      /* blue */
color: rgb(0 0 0 / 50%);    /* half see-through black */</code></pre>`,
  },
  {
    id: 'css-3-03', level: 3, topic: 'Relative font sizes',
    question: `<p>Which unit scales with the user's chosen base font size?</p>`,
    options: [
      'px',
      'rem',
      'cm',
      'in',
    ],
    correctIndex: 1,
    hint: 'One of these is short for "root em".',
    lesson: `<h3>px or rem?</h3><p><code>px</code> is a fixed size. <code>rem</code> is relative to the page's base font size (usually 16px), so text grows when a user raises their browser's default size.</p><pre><code>body { font-size: 1rem; }
h1 { font-size: 2.5rem; }</code></pre>`,
  },
  {
    id: 'css-3-04', level: 3, topic: 'Aligning text',
    question: `<p>Which declaration centres text inside its box?</p>`,
    options: [
      'align: center;',
      'text-position: center;',
      'font-align: center;',
      'text-align: center;',
    ],
    correctIndex: 3,
    hint: 'The property name starts with the word "text".',
    lesson: `<h3>text-align</h3><p>Values: <code>left</code>, <code>right</code>, <code>center</code>, <code>justify</code>.</p><pre><code>h1 { text-align: center; }</code></pre>`,
  },
  {
    id: 'css-3-05', level: 3, topic: 'Line height',
    question: `<p>What does a larger <code>line-height</code> do?</p>`,
    options: [
      'Makes the letters bigger',
      'Makes the text bold',
      'Changes the text colour',
      'Adds more space between lines of text',
    ],
    correctIndex: 3,
    hint: 'Think about the gap between lines in a paragraph.',
    lesson: `<h3>Readable paragraphs</h3><p>A unitless <code>line-height</code> is a multiple of the font size. Around <code>1.5</code> is comfortable for body text.</p><pre><code>p {
  font-size: 1rem;
  line-height: 1.5;
}</code></pre>`,
  },
  {
    id: 'css-3-06', level: 3, topic: 'Colour contrast',
    question: `<p>Why should text and its background have strong contrast?</p>`,
    options: [
      'So the page loads faster',
      'So it is easy to read, including for people with low vision',
      'Because browsers refuse low-contrast pages',
      'So colours match the logo',
    ],
    correctIndex: 1,
    hint: 'This is about readability and accessibility.',
    lesson: `<h3>Contrast matters</h3><p>Light grey text on white may look elegant, but many people cannot read it. Accessibility guidelines ask for a contrast ratio of at least 4.5 to 1 for normal text.</p><p class="tip">💡 Browser developer tools can check a colour pair's contrast ratio for you.</p>`,
  },
]
