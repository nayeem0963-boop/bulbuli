import"./modulepreload-polyfill-P2Xu9kJm.js";import{n as e,r as t,t as n}from"./shareMessages-Bx5M_sMt.js";import{a as r,i,n as a,r as o,s,t as c}from"./text-Bhi_Vh5m.js";var l=[{id:`html-1-01`,level:1,topic:`What is HTML?`,question:`<p>What is HTML's main job on a web page?</p>`,options:[`Choosing colours, fonts and layout`,`Describing the structure and meaning of the content`,`Running logic, like checking a password`,`Storing user accounts in a database`],correctIndex:1,hint:`HTML stands for HyperText Markup Language. Markup labels what each piece of content is.`,lesson:`
      <h3>HTML, CSS and JavaScript</h3>
      <p><strong>HTML</strong> (HyperText Markup Language) <em>marks up</em> content: it tells the browser "this is a heading", "this is a paragraph", "this is a link".</p>
      <table>
        <tr><th>Language</th><th>Job</th><th>Think of it as…</th></tr>
        <tr><td>HTML</td><td>Structure and meaning</td><td>The skeleton</td></tr>
        <tr><td>CSS</td><td>Colours, fonts, layout</td><td>The clothes</td></tr>
        <tr><td>JavaScript</td><td>Behaviour and logic</td><td>The muscles</td></tr>
      </table>
      <pre><code>&lt;h1&gt;My Recipes&lt;/h1&gt;
&lt;p&gt;Simple dishes anyone can cook.&lt;/p&gt;</code></pre>
      <p class="tip">💡 HTML is not a programming language: it has no loops or calculations. It is a <em>markup</em> language.</p>`},{id:`html-1-02`,level:1,topic:`DOCTYPE`,question:`<p>What does this line at the very top of an HTML file do?</p>
<pre><code>&lt;!DOCTYPE html&gt;</code></pre>`,options:[`Creates the page's main heading`,`Tells the browser the page uses modern HTML5`,`Links a CSS stylesheet`,`Sets the text shown in the browser tab`],correctIndex:1,hint:`It's a declaration about which version of HTML the document follows.`,lesson:`
      <h3>The DOCTYPE declaration</h3>
      <p><code>&lt;!DOCTYPE html&gt;</code> is <strong>not an HTML element</strong>. It is an instruction to the browser: <em>"read this page using the modern HTML rules."</em></p>
      <p>Without it, browsers fall back to <strong>"quirks mode"</strong>, an old compatibility mode where layouts can behave strangely.</p>
      <pre><code>&lt;!DOCTYPE html&gt;   &lt;!-- always line 1 --&gt;
&lt;html lang="en"&gt;
  ...
&lt;/html&gt;</code></pre>
      <ul>
        <li>It must be the <strong>very first line</strong> of the file.</li>
        <li>It is not case-sensitive, but <code>&lt;!DOCTYPE html&gt;</code> is the convention.</li>
        <li>It has no closing tag.</li>
      </ul>
      <p class="tip">💡 In many code editors, typing <code>!</code> and pressing Tab generates the whole starter skeleton, DOCTYPE included.</p>`},{id:`html-1-03`,level:1,topic:`<html> root`,question:`<p>Which element is the <strong>root</strong> that wraps all other content of an HTML page?</p>`,options:[`<body>`,`<root>`,`<html>`,`<head>`],correctIndex:2,hint:`It shares its name with the language itself.`,lesson:`
      <h3>The root element</h3>
      <p>Every HTML page is a tree of elements. The top of that tree, the <strong>root</strong>, is <code>&lt;html&gt;</code>. Everything except the DOCTYPE lives inside it.</p>
      <pre><code>&lt;!DOCTYPE html&gt;
&lt;html lang="en"&gt;
  &lt;head&gt; ... &lt;/head&gt;
  &lt;body&gt; ... &lt;/body&gt;
&lt;/html&gt;</code></pre>
      <p>The <code>lang="en"</code> attribute tells browsers, search engines and screen readers which language the page is written in.</p>
      <p class="tip">💡 <code>&lt;html&gt;</code> has exactly two children: <code>&lt;head&gt;</code> and <code>&lt;body&gt;</code>.</p>`},{id:`html-1-04`,level:1,topic:`<head> vs <body>`,question:`<p>Where should the <code>&lt;title&gt;</code> element go?</p>
<pre><code>&lt;html&gt;
  &lt;head&gt; ??? &lt;/head&gt;
  &lt;body&gt; ??? &lt;/body&gt;
&lt;/html&gt;</code></pre>`,options:[`Inside <body>`,`Inside <head>`,`After </html>`,`Inside an <h1>`],correctIndex:1,hint:`The title shows in the browser tab, not on the page itself. Where does information about the page go?`,lesson:`
      <h3>&lt;head&gt; vs &lt;body&gt;</h3>
      <table>
        <tr><th>&lt;head&gt;</th><th>&lt;body&gt;</th></tr>
        <tr><td>Information <em>about</em> the page</td><td>The content people <em>see</em></td></tr>
        <tr><td><code>&lt;title&gt;</code>, <code>&lt;meta&gt;</code>, <code>&lt;link&gt;</code>, <code>&lt;style&gt;</code></td><td>Headings, paragraphs, images, links, forms…</td></tr>
      </table>
      <pre><code>&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;title&gt;My First Page&lt;/title&gt;  &lt;!-- shows in the tab --&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;h1&gt;Welcome!&lt;/h1&gt;              &lt;!-- shows on the page --&gt;
&lt;/body&gt;</code></pre>
      <p class="tip">💡 The <code>&lt;title&gt;</code> is also what appears in search results and bookmarks, so make it descriptive.</p>`},{id:`html-1-05`,level:1,topic:`Tags & elements`,question:`<p>In <code>&lt;p&gt;Hello&lt;/p&gt;</code>, what do we call the <strong>complete unit</strong>: opening tag, content and closing tag together?</p>`,options:[`An attribute`,`A selector`,`An element`,`A comment`],correctIndex:2,hint:`Tags are the parts in angle brackets. The whole thing they build is something else.`,lesson:`
      <h3>Tags vs elements</h3>
      <pre><code>&lt;p&gt;Hello&lt;/p&gt;
│  │    └─ closing tag (note the /)
│  └─ content
└─ opening tag</code></pre>
      <ul>
        <li>A <strong>tag</strong> is the markup in angle brackets: <code>&lt;p&gt;</code> or <code>&lt;/p&gt;</code>.</li>
        <li>An <strong>element</strong> is the whole unit: opening tag + content + closing tag.</li>
        <li><strong>Void elements</strong> such as <code>&lt;br&gt;</code>, <code>&lt;img&gt;</code> and <code>&lt;input&gt;</code> have no content and no closing tag.</li>
      </ul>
      <p>Elements can contain other elements. That is called <strong>nesting</strong>:</p>
      <pre><code>&lt;p&gt;I love &lt;strong&gt;HTML&lt;/strong&gt;!&lt;/p&gt;</code></pre>
      <p class="tip">💡 Forgetting the <code>/</code> in a closing tag is one of the most common beginner bugs.</p>`},{id:`html-1-06`,level:1,topic:`Attribute syntax`,question:`<p>Which line uses <strong>correct</strong> attribute syntax?</p>`,options:[`<img src="cat.jpg" alt="A cat">`,`<img src: "cat.jpg">`,`<img "src"=cat.jpg>`,`<img (src="cat.jpg")>`],correctIndex:0,hint:`Attributes look like name="value", separated by spaces.`,lesson:`
      <h3>What are attributes?</h3>
      <p>Attributes add extra information to an element. They always go inside the <strong>opening tag</strong>.</p>
      <pre><code>&lt;tag name="value" another="value"&gt;</code></pre>
      <ul>
        <li><strong>name</strong>: the attribute, e.g. <code>src</code>, <code>href</code>, <code>class</code></li>
        <li><strong>=</strong>: an equals sign, not a colon</li>
        <li><strong>"value"</strong>: in quotes (double quotes are the convention)</li>
        <li>Several attributes are separated by <strong>spaces</strong></li>
      </ul>
      <pre><code>&lt;a href="https://example.com" title="Go to Example"&gt;Example&lt;/a&gt;
&lt;p class="intro" id="welcome"&gt;Hi!&lt;/p&gt;</code></pre>
      <p class="tip">💡 Some attributes are <strong>boolean</strong> and need no value: <code>&lt;input required&gt;</code> or <code>&lt;video controls&gt;</code>. You'll meet them again in Level 9.</p>`},{id:`html-1-07`,level:1,topic:`Comments`,question:`<p>Which of these is a correct <strong>HTML comment</strong>, ignored by the browser?</p>`,options:[`<comment>Main menu</comment>`,`// Main menu`,`/* Main menu */`,`<!-- Main menu -->`],correctIndex:3,hint:`It starts with an exclamation mark and two dashes inside an angle bracket.`,lesson:`
      <h3>HTML comments</h3>
      <p>A comment is a note for humans. The browser doesn't display it.</p>
      <pre><code>&lt;!-- Main menu starts here --&gt;
&lt;nav&gt; ... &lt;/nav&gt;</code></pre>
      <ul>
        <li>Starts with <code>&lt;!--</code> and ends with <code>--&gt;</code>.</li>
        <li>It can span several lines.</li>
        <li><code>//</code> and <code>/* */</code> are comments in JavaScript and CSS, <strong>not</strong> HTML. In HTML, <code>// Main menu</code> would appear as visible text.</li>
      </ul>
      <p class="tip">⚠️ Comments are still sent to the browser, and anyone can read them with "View Source". Never put passwords or secrets in them.</p>`},{id:`html-1-08`,level:1,topic:`Reading the document tree`,question:`<p>Read this page. Which statement is <strong>true</strong>?</p>
<pre><code>&lt;!DOCTYPE html&gt;
&lt;html lang="en"&gt;
  &lt;head&gt;
    &lt;title&gt;Pet Shop&lt;/title&gt;
  &lt;/head&gt;
  &lt;body&gt;
    &lt;h1&gt;Welcome&lt;/h1&gt;
    &lt;p&gt;We sell fish.&lt;/p&gt;
  &lt;/body&gt;
&lt;/html&gt;</code></pre>`,options:[`<h1> and <p> are both children of <body>`,`<title> is a child of <body>`,`<head> is nested inside <body>`,`<p> is the parent of <h1>`],correctIndex:0,hint:`Look at the indentation: which element directly wraps the heading and the paragraph?`,lesson:`
      <h3>Parents, children and siblings</h3>
      <p>Nested elements form a family tree:</p>
      <pre><code>html
├── head
│   └── title
└── body
    ├── h1
    └── p</code></pre>
      <ul>
        <li><strong>Parent</strong>: the element that directly wraps another. <code>&lt;body&gt;</code> is the parent of <code>&lt;h1&gt;</code>.</li>
        <li><strong>Child</strong>: an element directly inside another. <code>&lt;title&gt;</code> is a child of <code>&lt;head&gt;</code>.</li>
        <li><strong>Siblings</strong>: children of the same parent. <code>&lt;h1&gt;</code> and <code>&lt;p&gt;</code> are siblings.</li>
      </ul>
      <p class="tip">💡 Indent each child two spaces deeper than its parent. The browser doesn't care, but it makes the tree easy to read.</p>`}],u=[{id:`html-2-01`,level:2,topic:`Headings`,question:`<p>Which heading element is the <strong>most important</strong> (and largest by default)?</p>`,options:[`<h6>`,`<heading>`,`<h1>`,`<head>`],correctIndex:2,hint:`Headings are numbered by rank. Think "number one".`,lesson:`
      <h3>Headings: &lt;h1&gt; to &lt;h6&gt;</h3>
      <p>HTML has six heading levels. <code>&lt;h1&gt;</code> is the most important (and largest by default), and <code>&lt;h6&gt;</code> is the least.</p>
      <pre><code>&lt;h1&gt;Cooking Basics&lt;/h1&gt;       &lt;!-- page title --&gt;
&lt;h2&gt;Knife Skills&lt;/h2&gt;         &lt;!-- section --&gt;
&lt;h3&gt;Dicing an Onion&lt;/h3&gt;      &lt;!-- sub-section --&gt;</code></pre>
      <h3>Good habits</h3>
      <ul>
        <li>Use <strong>one</strong> <code>&lt;h1&gt;</code> per page for its main topic.</li>
        <li>Don't skip levels (go h1 → h2 → h3, not h1 → h4).</li>
        <li>Pick headings for <strong>meaning</strong>, not size. Change size with CSS.</li>
      </ul>
      <p class="tip">⚠️ Don't confuse <code>&lt;h1&gt;</code> (a heading on the page) with <code>&lt;head&gt;</code> (the invisible metadata section).</p>`},{id:`html-2-02`,level:2,topic:`Paragraphs & <br>`,question:`<p>How does this code render in the browser?</p>
<pre><code>&lt;p&gt;Roses are red&lt;br&gt;Violets are blue&lt;/p&gt;</code></pre>`,options:[`Two separate paragraphs with a big gap`,`One paragraph split across two lines`,`One line: "Roses are redViolets are blue"`,`An error, because <br> has no closing tag`],correctIndex:1,hint:`<br> stands for "break", and it stays inside the same paragraph.`,lesson:`
      <h3>Paragraphs: &lt;p&gt;</h3>
      <p><code>&lt;p&gt;</code> wraps a block of text. Browsers add space above and below each paragraph automatically.</p>
      <h3>Line breaks: &lt;br&gt;</h3>
      <p><code>&lt;br&gt;</code> forces a new line <em>inside</em> the same block. It is a <strong>void element</strong>: no content and no closing tag.</p>
      <h3>Whitespace collapses!</h3>
      <p>Pressing Enter in your code does <strong>not</strong> create a new line on the page. Browsers collapse extra spaces and line breaks into one space:</p>
      <pre><code>&lt;p&gt;Hello
      World&lt;/p&gt;   →  Hello World</code></pre>
      <p class="tip">💡 Use <code>&lt;br&gt;</code> for addresses or poems. For space between sections, use separate paragraphs or CSS instead.</p>`},{id:`html-2-03`,level:2,topic:`Horizontal rule <hr>`,question:`<p>What does <code>&lt;hr&gt;</code> mean in modern HTML?</p>`,options:[`A thematic break, such as a change of topic or scene`,`A hyperlink reference to another page`,`A header row in a table`,`Hidden text for screen readers`],correctIndex:0,hint:`Browsers draw it as a horizontal line, but HTML cares about what that line means.`,lesson:`
      <h3>&lt;hr&gt;: a thematic break</h3>
      <p><code>&lt;hr&gt;</code> separates two parts of content that are on different topics, like a scene change in a story. Browsers draw it as a horizontal line.</p>
      <pre><code>&lt;p&gt;…and that was the end of summer.&lt;/p&gt;
&lt;hr&gt;
&lt;p&gt;Winter arrived early that year…&lt;/p&gt;</code></pre>
      <ul>
        <li>It is a <strong>void element</strong>: no closing tag.</li>
        <li>Want a line purely for decoration? Use a CSS border instead.</li>
        <li>Old attributes like <code>size</code>, <code>noshade</code> and <code>color</code> are obsolete: style it with CSS.</li>
      </ul>`},{id:`html-2-04`,level:2,topic:`<strong> vs <b>`,question:`<p>You're writing: <em>"Warning: do not unplug the device during the update."</em> Which element marks the warning as having <strong>strong importance</strong>?</p>`,options:[`<b>`,`<strong>`,`<big>`,`<mark>`],correctIndex:1,hint:`One of these only makes text bold. Another says the text is important, seriously or urgently.`,lesson:`
      <h3>Meaning vs looks</h3>
      <table>
        <tr><th>Element</th><th>Meaning</th></tr>
        <tr><td><code>&lt;strong&gt;</code></td><td>Strong importance, seriousness or urgency</td></tr>
        <tr><td><code>&lt;b&gt;</code></td><td>Draws attention <em>without</em> extra importance (e.g. a product name in a review)</td></tr>
        <tr><td><code>&lt;mark&gt;</code></td><td>Highlighted because it's relevant right now (e.g. search matches)</td></tr>
      </table>
      <pre><code>&lt;p&gt;&lt;strong&gt;Warning:&lt;/strong&gt; do not unplug the device.&lt;/p&gt;</code></pre>
      <p>Both <code>&lt;strong&gt;</code> and <code>&lt;b&gt;</code> look bold by default, but only <code>&lt;strong&gt;</code> tells browsers and assistive tech the text matters.</p>
      <p class="tip">💡 <code>&lt;big&gt;</code> is obsolete. To make text bigger, use CSS.</p>`},{id:`html-2-05`,level:2,topic:`<em> emphasis`,question:`<p>Which element adds <strong>stress emphasis</strong> that changes how a sentence is read, as in: I <em>did</em> finish my homework!</p>`,options:[`<i>`,`<u>`,`<small>`,`<em>`],correctIndex:3,hint:`Its name is short for "emphasis".`,lesson:`
      <h3>&lt;em&gt; vs &lt;i&gt;</h3>
      <p><code>&lt;em&gt;</code> marks stress emphasis: the word you would say louder. Moving it changes the meaning:</p>
      <pre><code>&lt;p&gt;&lt;em&gt;I&lt;/em&gt; did finish my homework.&lt;/p&gt;   &lt;!-- me, not someone else --&gt;
&lt;p&gt;I &lt;em&gt;did&lt;/em&gt; finish my homework.&lt;/p&gt;   &lt;!-- it really happened --&gt;</code></pre>
      <p><code>&lt;i&gt;</code> looks the same (italic) but means "text in a different voice or mood": a foreign word, a technical term, a ship's name or a character's thought.</p>
      <pre><code>&lt;p&gt;The word &lt;i lang="fr"&gt;bonjour&lt;/i&gt; means hello.&lt;/p&gt;</code></pre>
      <p class="tip">💡 <code>&lt;u&gt;</code> is for unarticulated annotations (e.g. marking a misspelling). Avoid it for emphasis: underlined text looks like a link.</p>`},{id:`html-2-06`,level:2,topic:`Subscript & superscript`,question:`<p>Which markup writes the chemical formula for water, <strong>H₂O</strong>, correctly?</p>`,options:[`H<sup>2</sup>O`,`H<small>2</small>O`,`H<sub>2</sub>O`,`H<low>2</low>O`],correctIndex:2,hint:`The 2 sits below the line. "Sub" means below, as in submarine.`,lesson:`
      <h3>&lt;sub&gt; and &lt;sup&gt;</h3>
      <table>
        <tr><th>Element</th><th>Position</th><th>Examples</th></tr>
        <tr><td><code>&lt;sub&gt;</code></td><td>Below the line</td><td>H₂O, CO₂</td></tr>
        <tr><td><code>&lt;sup&gt;</code></td><td>Above the line</td><td>x², 1st, footnote¹</td></tr>
      </table>
      <pre><code>&lt;p&gt;Water is H&lt;sub&gt;2&lt;/sub&gt;O.&lt;/p&gt;
&lt;p&gt;Area = πr&lt;sup&gt;2&lt;/sup&gt;&lt;/p&gt;</code></pre>
      <p class="tip">💡 Use them only when the position changes the meaning (formulas, exponents). For pure decoration, use CSS.</p>`},{id:`html-2-07`,level:2,topic:`Quotations & citations`,question:`<p>Which element is meant for a <strong>long quotation</strong> from another source, shown as its own block?</p>`,options:[`<blockquote>`,`<q>`,`<cite>`,`<quote>`],correctIndex:0,hint:`It is a quote that forms a whole block of the page.`,lesson:`
      <h3>Quoting other people</h3>
      <table>
        <tr><th>Element</th><th>Use it for</th></tr>
        <tr><td><code>&lt;blockquote&gt;</code></td><td>A longer, block-level quotation</td></tr>
        <tr><td><code>&lt;q&gt;</code></td><td>A short quote inside a sentence (browsers add quotation marks)</td></tr>
        <tr><td><code>&lt;cite&gt;</code></td><td>The <em>title of a work</em>: a book, film, song or article</td></tr>
      </table>
      <pre><code>&lt;blockquote cite="https://example.com/speech"&gt;
  &lt;p&gt;The best way to learn to code is to build things.&lt;/p&gt;
&lt;/blockquote&gt;
&lt;p&gt;— from &lt;cite&gt;Learning in Public&lt;/cite&gt;&lt;/p&gt;

&lt;p&gt;She said &lt;q&gt;see you tomorrow&lt;/q&gt; and left.&lt;/p&gt;</code></pre>
      <p class="tip">💡 The <code>cite</code> <em>attribute</em> holds a URL for the source. It isn't shown on the page; the <code>&lt;cite&gt;</code> <em>element</em> is visible.</p>`},{id:`html-2-08`,level:2,topic:`Code & preformatted text`,question:`<p>You want to show a <strong>multi-line code example</strong> where every space and line break is kept exactly as typed. Which markup fits best?</p>`,options:[`<p> with a <br> at the end of every line`,`<kbd>…</kbd>`,`<code>…</code> on its own`,`<pre><code>…</code></pre>`],correctIndex:3,hint:`One element means "preformatted": it keeps whitespace. Another means "this is code".`,lesson:`
      <h3>Showing code</h3>
      <table>
        <tr><th>Element</th><th>Meaning</th></tr>
        <tr><td><code>&lt;code&gt;</code></td><td>A fragment of computer code (inline)</td></tr>
        <tr><td><code>&lt;pre&gt;</code></td><td>Preformatted: keeps spaces and line breaks, uses a monospace font</td></tr>
        <tr><td><code>&lt;kbd&gt;</code></td><td>Keyboard input, like <kbd>Ctrl</kbd> + <kbd>S</kbd></td></tr>
        <tr><td><code>&lt;samp&gt;</code></td><td>Sample output from a program</td></tr>
      </table>
      <pre><code>&lt;pre&gt;&lt;code&gt;function hello() {
  return "Hi!";
}&lt;/code&gt;&lt;/pre&gt;

&lt;p&gt;Press &lt;kbd&gt;Ctrl&lt;/kbd&gt; + &lt;kbd&gt;S&lt;/kbd&gt; to save.&lt;/p&gt;</code></pre>
      <p class="tip">⚠️ Inside <code>&lt;pre&gt;</code>, you still have to write <code>&amp;lt;</code> for <code>&lt;</code>, or the browser will treat it as a tag.</p>`}],d=[{id:`html-3-01`,level:3,topic:`Anchor <a>`,question:`<p>What will this code produce?</p>
<pre><code>&lt;a href="https://example.com"&gt;Visit&lt;/a&gt;</code></pre>`,options:[`An image linking to example.com`,`A button that downloads a file`,`Plain text that says https://example.com`,`A clickable link with the text "Visit"`],correctIndex:3,hint:`The "a" stands for anchor, and href holds the destination.`,lesson:`
      <h3>Anchor elements: &lt;a&gt;</h3>
      <p>The <code>&lt;a&gt;</code> element creates a hyperlink. <code>href</code> (hypertext reference) is where it goes, and the content between the tags is what the user clicks.</p>
      <pre><code>&lt;a href="https://example.com"&gt;Visit&lt;/a&gt;</code></pre>
      <h3>Kinds of href</h3>
      <ul>
        <li><code>href="https://site.com"</code>: another website</li>
        <li><code>href="about.html"</code>: another page on your site</li>
        <li><code>href="#contact"</code>: jump to <code>id="contact"</code> on this page</li>
        <li><code>href="mailto:hi@site.com"</code>: open an email app</li>
      </ul>
      <p class="tip">💡 Use descriptive link text. "Read our pricing guide" beats "click here" for both accessibility and search engines.</p>`},{id:`html-3-02`,level:3,topic:`Absolute URLs`,question:`<p>Which <code>href</code> value is an <strong>absolute URL</strong>?</p>`,options:[`about.html`,`../images/`,`https://developer.mozilla.org/`,`#top`],correctIndex:2,hint:`An absolute URL works the same from any page, because it includes the scheme and domain.`,lesson:`
      <h3>Absolute vs relative URLs</h3>
      <table>
        <tr><th>Type</th><th>Example</th><th>Meaning</th></tr>
        <tr><td>Absolute</td><td><code>https://example.com/about.html</code></td><td>Full address with scheme (<code>https://</code>) and domain</td></tr>
        <tr><td>Root-relative</td><td><code>/about.html</code></td><td>From the root of the current site</td></tr>
        <tr><td>Relative</td><td><code>about.html</code>, <code>../img/</code></td><td>From the folder of the current page</td></tr>
        <tr><td>Fragment</td><td><code>#top</code></td><td>A spot on the current page</td></tr>
      </table>
      <p class="tip">💡 Use absolute URLs for other websites, and relative URLs for pages on your own site, so your links still work if the domain changes.</p>`},{id:`html-3-03`,level:3,topic:`Relative paths`,question:`<p>Your site looks like this. Which link in <code>contact.html</code> goes to <code>index.html</code>?</p>
<pre><code>my-site/
├── index.html
└── pages/
    └── contact.html</code></pre>`,options:[`index.html`,`../index.html`,`pages/index.html`,`./pages/index.html`],correctIndex:1,hint:`You need to go up one folder from pages/ first.`,lesson:`
      <h3>Moving around folders</h3>
      <p>A relative path starts from the folder of the <strong>current page</strong>.</p>
      <table>
        <tr><th>Path</th><th>Means</th></tr>
        <tr><td><code>file.html</code> or <code>./file.html</code></td><td>Same folder</td></tr>
        <tr><td><code>folder/file.html</code></td><td>Go down into a folder</td></tr>
        <tr><td><code>../file.html</code></td><td>Go <strong>up</strong> one folder</td></tr>
        <tr><td><code>../../file.html</code></td><td>Go up two folders</td></tr>
      </table>
      <pre><code>&lt;!-- in pages/contact.html --&gt;
&lt;a href="../index.html"&gt;Home&lt;/a&gt;</code></pre>
      <p>Writing <code>index.html</code> there would look for <code>pages/index.html</code>, which doesn't exist: a broken link.</p>`},{id:`html-3-04`,level:3,topic:`Email links`,question:`<p>Which link opens the visitor's email app with a new message to <code>hello@example.com</code>?</p>`,options:[`<a href="mailto:hello@example.com">Email us</a>`,`<a href="email:hello@example.com">Email us</a>`,`<a href="@hello@example.com">Email us</a>`,`<a href="send:hello@example.com">Email us</a>`],correctIndex:0,hint:`The scheme is the same word as the old phrase "mail to".`,lesson:`
      <h3>mailto: and tel: links</h3>
      <pre><code>&lt;a href="mailto:hello@example.com"&gt;Email us&lt;/a&gt;
&lt;a href="mailto:hello@example.com?subject=Question"&gt;Ask a question&lt;/a&gt;
&lt;a href="tel:+8801700000000"&gt;Call us&lt;/a&gt;</code></pre>
      <ul>
        <li><code>mailto:</code> opens the default email app.</li>
        <li>You can pre-fill a subject with <code>?subject=…</code>.</li>
        <li><code>tel:</code> starts a phone call on mobile.</li>
      </ul>
      <p class="tip">💡 Show the address as visible text too. Some visitors have no email app set up, and they can still copy it.</p>`},{id:`html-3-05`,level:3,topic:`New tabs & rel`,question:`<p>Which link opens an external site in a <strong>new tab</strong> while also preventing the new page from reaching back to yours through <code>window.opener</code>?</p>`,options:[`<a href="https://example.com" target="_self" rel="noopener">`,`<a href="https://example.com" target="_blank" rel="opener">`,`<a href="https://example.com" new-tab="secure">`,`<a href="https://example.com" target="_blank" rel="noopener">`],correctIndex:3,hint:`You need one attribute for the new tab and one rel value that says "no opener".`,lesson:`
      <h3>Opening links in a new tab</h3>
      <pre><code>&lt;a href="https://developer.mozilla.org" target="_blank" rel="noopener noreferrer"&gt;
  MDN Docs (opens in a new tab)
&lt;/a&gt;</code></pre>
      <ul>
        <li><code>target="_blank"</code> opens the link in a new tab or window.</li>
        <li><code>target="_self"</code> (the default) opens it in the same tab.</li>
      </ul>
      <h3>Why rel="noopener"?</h3>
      <p>Without it, older browsers gave the new page access to your page through <code>window.opener</code>, so a malicious site could secretly redirect your tab to a fake login page ("tab-nabbing"). <code>noopener</code> cuts that link. Modern browsers apply it automatically for <code>_blank</code>, but writing it is a good habit. <code>noreferrer</code> also hides which page the visitor came from.</p>
      <p class="tip">💡 Use new tabs sparingly and tell users (e.g. "opens in a new tab"). <code>rel="opener"</code> does the opposite and deliberately keeps the connection.</p>`},{id:`html-3-06`,level:3,topic:`Fragment links & IDs`,question:`<p>Which link jumps to this heading on the <strong>same page</strong>?</p>
<pre><code>&lt;h2 id="faq"&gt;FAQ&lt;/h2&gt;</code></pre>`,options:[`<a href="faq">FAQ</a>`,`<a href="#faq">FAQ</a>`,`<a href=".faq">FAQ</a>`,`<a name="faq">FAQ</a>`],correctIndex:1,hint:`Fragment links start with the hash symbol.`,lesson:`
      <h3>Fragment links</h3>
      <p>A <code>#</code> followed by an element's <code>id</code> scrolls to that element.</p>
      <pre><code>&lt;nav&gt;
  &lt;a href="#faq"&gt;FAQ&lt;/a&gt;
&lt;/nav&gt;
…
&lt;h2 id="faq"&gt;Frequently asked questions&lt;/h2&gt;</code></pre>
      <ul>
        <li>The <code>id</code> must be <strong>unique</strong> on the page.</li>
        <li>IDs are case-sensitive: <code>#FAQ</code> won't find <code>id="faq"</code>.</li>
        <li>Link to a spot on another page with <code>help.html#faq</code>.</li>
        <li><code>href="#top"</code> (or <code>href="#"</code>) goes to the top of the page.</li>
      </ul>
      <p class="tip">💡 <code>.faq</code> is CSS syntax for a <em>class</em>; it doesn't work as a link target. <code>&lt;a name&gt;</code> is the obsolete way of making anchors.</p>`}],f=[{id:`html-4-01`,level:4,topic:`<img> src`,question:`<p>In this code, what does <code>src</code> tell the browser?</p>
<pre><code>&lt;img src="images/logo.png" alt="Company logo"&gt;</code></pre>`,options:[`The image's caption`,`The image's width and height`,`Where to find the image file`,`The text read by screen readers`],correctIndex:2,hint:`src is short for "source".`,lesson:`
      <h3>The &lt;img&gt; element</h3>
      <p><code>&lt;img&gt;</code> embeds a picture. Like <code>&lt;br&gt;</code>, it is a <strong>void element</strong>: no closing tag.</p>
      <pre><code>&lt;img src="images/logo.png" alt="Company logo"&gt;</code></pre>
      <h3>src = source</h3>
      <ul>
        <li><strong>Relative path:</strong> <code>src="images/logo.png"</code> looks in the <code>images</code> folder next to this HTML file.</li>
        <li><strong>Absolute URL:</strong> <code>src="https://example.com/logo.png"</code> loads it from the web.</li>
      </ul>
      <p class="tip">💡 Paths are case-sensitive on most web servers: <code>Logo.PNG</code> ≠ <code>logo.png</code>. A wrong path is the #1 cause of broken images.</p>`},{id:`html-4-02`,level:4,topic:`<img> alt`,question:`<p>Which attribute provides <strong>alternative text</strong> for an image, read by screen readers and shown if the image fails to load?</p>`,options:[`title`,`src`,`desc`,`alt`],correctIndex:3,hint:`It is short for "alternative".`,lesson:`
      <h3>The alt attribute</h3>
      <p><code>alt</code> describes what an image shows, in words.</p>
      <pre><code>&lt;img src="cat.jpg" alt="An orange cat asleep on a sofa"&gt;</code></pre>
      <h3>Why it matters</h3>
      <ul>
        <li><strong>Accessibility:</strong> screen readers read it aloud for blind and low-vision users.</li>
        <li><strong>Broken images:</strong> the browser shows the alt text instead.</li>
        <li><strong>Search engines</strong> use it to understand the image.</li>
      </ul>
      <h3>Writing good alt text</h3>
      <ul>
        <li>✅ <code>alt="Bar chart: sales doubled in 2025"</code> describes the meaning.</li>
        <li>❌ <code>alt="image"</code> or <code>alt="photo.jpg"</code> tells the user nothing.</li>
      </ul>
      <p class="tip">💡 <code>title</code> shows a tooltip on hover, but it is not a replacement for <code>alt</code>.</p>`},{id:`html-4-03`,level:4,topic:`Decorative images`,question:`<p>An image is <strong>purely decorative</strong> (a swirly divider) and adds no information. What's the best way to write its alt?</p>`,options:[`alt=""`,`alt="decorative swirl image"`,`Leave out the alt attribute entirely`,`alt="image"`],correctIndex:0,hint:`You want screen readers to skip it completely, but the attribute itself should still be there.`,lesson:`
      <h3>Empty alt for decoration</h3>
      <pre><code>&lt;img src="swirl.svg" alt=""&gt;</code></pre>
      <ul>
        <li><code>alt=""</code> (empty) tells screen readers: <em>skip this, it's decoration</em>.</li>
        <li>Leaving <code>alt</code> <strong>out</strong> is different: many screen readers then read the file name, like "swirl dot s v g".</li>
        <li>Words like "image of…" are redundant: screen readers already say it's an image.</li>
      </ul>
      <h3>Quick decision guide</h3>
      <ul>
        <li>Does the image carry information? Describe that information.</li>
        <li>Is it inside a link or button with no other text? Describe where it goes or what it does.</li>
        <li>Pure decoration? <code>alt=""</code>, or better, use a CSS background.</li>
      </ul>`},{id:`html-4-04`,level:4,topic:`Image size & responsiveness`,question:`<p>Why add <code>width</code> and <code>height</code> attributes to an <code>&lt;img&gt;</code>, even when CSS makes it resize for phones?</p>
<pre><code>&lt;img src="hero.jpg" alt="Mountains at sunrise" width="1200" height="800"&gt;</code></pre>`,options:[`They make the file download faster`,`They let the browser reserve the right space, so the layout doesn't jump while the image loads`,`They're required, or the image won't display`,`They crop the image to exactly that size`],correctIndex:1,hint:`Think about what happens to the text below an image while the image is still downloading.`,lesson:`
      <h3>Reserving space</h3>
      <p>Before an image downloads, the browser doesn't know how big it is. Without <code>width</code> and <code>height</code>, the text below jumps down when it arrives: annoying, and it can cause mis-clicks.</p>
      <p>With them, the browser knows the <strong>aspect ratio</strong> (here 3:2) and reserves the space.</p>
      <h3>Responsive images</h3>
      <pre><code>/* CSS: shrink on small screens, keep the ratio */
img { max-width: 100%; height: auto; }</code></pre>
      <pre><code>&lt;img src="hero-800.jpg"
     srcset="hero-800.jpg 800w, hero-1600.jpg 1600w"
     sizes="(max-width: 600px) 100vw, 800px"
     alt="Mountains at sunrise" width="800" height="533"
     loading="lazy"&gt;</code></pre>
      <ul>
        <li><code>srcset</code> + <code>sizes</code> let the browser download a smaller file on phones.</li>
        <li><code>loading="lazy"</code> waits to load images until they're near the screen.</li>
      </ul>
      <p class="tip">💡 The attributes take plain numbers (pixels), with no "px".</p>`},{id:`html-4-05`,level:4,topic:`Video & audio`,question:`<p>Which attribute adds the browser's play, pause and volume buttons?</p>
<pre><code>&lt;video src="intro.mp4" ???&gt;&lt;/video&gt;</code></pre>`,options:[`play`,`controls`,`buttons`,`player`],correctIndex:1,hint:`It's a boolean attribute. The word describes the buttons that let you control playback.`,lesson:`
      <h3>Embedding video</h3>
      <pre><code>&lt;video controls width="640" poster="thumb.jpg"&gt;
  &lt;source src="intro.webm" type="video/webm"&gt;
  &lt;source src="intro.mp4"  type="video/mp4"&gt;
  &lt;track kind="captions" src="intro.en.vtt" srclang="en" label="English"&gt;
  Sorry, your browser can't play this video.
&lt;/video&gt;</code></pre>
      <h3>Embedding audio</h3>
      <pre><code>&lt;audio controls src="podcast.mp3"&gt;&lt;/audio&gt;</code></pre>
      <h3>Useful attributes</h3>
      <ul>
        <li><code>controls</code>: shows play, pause, volume and more. Without it, users can't control the media!</li>
        <li><code>autoplay</code>: starts automatically. Browsers usually only allow this together with <code>muted</code>.</li>
        <li><code>loop</code>: restarts when finished. <code>poster</code> (video only): the image shown before playing.</li>
        <li><code>&lt;track&gt;</code> adds captions, so deaf users and people watching without sound can follow along.</li>
      </ul>
      <p class="tip">💡 With several <code>&lt;source&gt;</code> elements, the browser plays the first format it supports.</p>`},{id:`html-4-06`,level:4,topic:`Embedding with <iframe>`,question:`<p>You embed a map from another site with an <code>&lt;iframe&gt;</code>. Which attribute gives the frame an <strong>accessible name</strong> that screen readers announce?</p>`,options:[`alt`,`label`,`title`,`name`],correctIndex:2,hint:`It is a global attribute that, on an iframe, describes what the frame contains.`,lesson:`
      <h3>The &lt;iframe&gt; element</h3>
      <p>An <code>&lt;iframe&gt;</code> shows another web page inside yours: maps, videos, forms.</p>
      <pre><code>&lt;iframe
  src="https://maps.example.com/embed?shop=42"
  title="Map showing the location of our shop"
  width="600" height="400"
  loading="lazy"&gt;
&lt;/iframe&gt;</code></pre>
      <ul>
        <li><code>title</code> names the frame for screen-reader users ("Map showing…").</li>
        <li><code>alt</code> and <code>label</code> are not iframe attributes. <code>name</code> exists, but only to target the frame from links and forms.</li>
        <li><code>loading="lazy"</code> delays loading until the frame is near the screen.</li>
        <li><code>sandbox</code> restricts what the embedded page may do (scripts, forms, pop-ups). Use it for content you don't fully trust.</li>
      </ul>
      <p class="tip">⚠️ Many sites refuse to be framed for security reasons. If a frame stays blank, look for the site's official "Embed" or "Share" code.</p>`}],p=[{id:`html-5-01`,level:5,topic:`<ul> vs <ol>`,question:`<p>You're writing recipe steps where the <strong>order matters</strong>. Which list should you use?</p>`,options:[`<ul>`,`<ol>`,`<li>`,`<dl>`],correctIndex:1,hint:`One list type is "unordered" (bullets) and the other is "ordered" (numbers).`,lesson:`
      <h3>Unordered vs ordered lists</h3>
      <table>
        <tr><th>&lt;ul&gt; unordered</th><th>&lt;ol&gt; ordered</th></tr>
        <tr><td>Bullet points •</td><td>Numbers 1, 2, 3…</td></tr>
        <tr><td>Order doesn't matter</td><td>Order matters</td></tr>
        <tr><td>Shopping list, features</td><td>Steps, rankings, instructions</td></tr>
      </table>
      <pre><code>&lt;ul&gt;
  &lt;li&gt;Eggs&lt;/li&gt;
  &lt;li&gt;Milk&lt;/li&gt;
&lt;/ul&gt;

&lt;ol&gt;
  &lt;li&gt;Crack the eggs&lt;/li&gt;
  &lt;li&gt;Whisk with milk&lt;/li&gt;
&lt;/ol&gt;</code></pre>
      <p class="tip">💡 <code>&lt;ol&gt;</code> has useful attributes: <code>start="5"</code> begins counting at 5, <code>reversed</code> counts down, and <code>type="A"</code> uses letters.</p>`},{id:`html-5-02`,level:5,topic:`List items & nesting`,question:`<p>Which snippet <strong>correctly</strong> nests a sub-list under "Fruit"?</p>`,options:[`<ul><li>Fruit</li><ul><li>Apple</li></ul></ul>`,`<ul><li>Fruit</li><li><li>Apple</li></li></ul>`,`<ul>Fruit<ul>Apple</ul></ul>`,`<ul><li>Fruit<ul><li>Apple</li></ul></li></ul>`],correctIndex:3,hint:`The only direct child a <ul> may have is <li>. So where must the inner list go?`,lesson:`
      <h3>List items: &lt;li&gt;</h3>
      <p>The only element allowed as a direct child of <code>&lt;ul&gt;</code> or <code>&lt;ol&gt;</code> is <code>&lt;li&gt;</code>. Text or other tags placed straight inside the list are invalid.</p>
      <h3>Nesting lists</h3>
      <p>To make a sub-list, put a whole new list <strong>inside an &lt;li&gt;</strong>, before that item's closing tag:</p>
      <pre><code>&lt;ul&gt;
  &lt;li&gt;Fruit
    &lt;ul&gt;
      &lt;li&gt;Apple&lt;/li&gt;
      &lt;li&gt;Mango&lt;/li&gt;
    &lt;/ul&gt;
  &lt;/li&gt;
  &lt;li&gt;Vegetables&lt;/li&gt;
&lt;/ul&gt;</code></pre>
      <p class="tip">💡 You can mix types: an <code>&lt;ol&gt;</code> of steps can contain a <code>&lt;ul&gt;</code> of ingredients inside one step.</p>`},{id:`html-5-03`,level:5,topic:`Description lists`,question:`<p>You're building a <strong>glossary</strong>: a list of terms, each followed by its definition. Which elements are made for this?</p>`,options:[`<ul> and <li>`,`<table> and <td>`,`<dl>, <dt> and <dd>`,`<ol> and <dt>`],correctIndex:2,hint:`d for description, t for term, and d for… details of the term.`,lesson:`
      <h3>Description lists</h3>
      <pre><code>&lt;dl&gt;
  &lt;dt&gt;HTML&lt;/dt&gt;
  &lt;dd&gt;The language that structures web content.&lt;/dd&gt;

  &lt;dt&gt;CSS&lt;/dt&gt;
  &lt;dd&gt;The language that styles web content.&lt;/dd&gt;
&lt;/dl&gt;</code></pre>
      <ul>
        <li><code>&lt;dl&gt;</code>: the description list.</li>
        <li><code>&lt;dt&gt;</code>: a term (or name).</li>
        <li><code>&lt;dd&gt;</code>: its description (or value).</li>
      </ul>
      <p class="tip">💡 They also suit name–value data, like a product's specs: <em>Weight</em> → <em>1.2 kg</em>. A term can have several <code>&lt;dd&gt;</code>s.</p>`},{id:`html-5-04`,level:5,topic:`Table structure`,question:`<p>In a basic HTML table, what is the correct nesting order?</p>`,options:[`<table> → <tr> → <td>`,`<table> → <td> → <tr>`,`<tr> → <table> → <td>`,`<table> → <col> → <td>`],correctIndex:0,hint:`A table holds rows, and rows hold cells.`,lesson:`
      <h3>Building a table</h3>
      <pre><code>&lt;table&gt;
  &lt;tr&gt;               &lt;!-- table row --&gt;
    &lt;td&gt;Apples&lt;/td&gt;  &lt;!-- table data (a cell) --&gt;
    &lt;td&gt;৳120&lt;/td&gt;
  &lt;/tr&gt;
  &lt;tr&gt;
    &lt;td&gt;Mangoes&lt;/td&gt;
    &lt;td&gt;৳200&lt;/td&gt;
  &lt;/tr&gt;
&lt;/table&gt;</code></pre>
      <ul>
        <li><code>&lt;table&gt;</code> → <code>&lt;tr&gt;</code> (rows) → <code>&lt;td&gt;</code> (cells).</li>
        <li>A cell can stretch across columns with <code>colspan="2"</code>, or rows with <code>rowspan="2"</code>.</li>
      </ul>
      <p class="tip">⚠️ Tables are for <strong>tabular data</strong> (timetables, prices, scores), never for page layout. Use CSS for layout.</p>`},{id:`html-5-05`,level:5,topic:`Header cells <th>`,question:`<p>Which element marks a <strong>header cell</strong>, such as "Price" at the top of a column?</p>`,options:[`<thead>`,`<th>`,`<td>`,`<header>`],correctIndex:1,hint:`It looks like <td>, but h is for header.`,lesson:`
      <h3>Header cells: &lt;th&gt;</h3>
      <pre><code>&lt;table&gt;
  &lt;tr&gt;
    &lt;th scope="col"&gt;Fruit&lt;/th&gt;
    &lt;th scope="col"&gt;Price&lt;/th&gt;
  &lt;/tr&gt;
  &lt;tr&gt;
    &lt;th scope="row"&gt;Apples&lt;/th&gt;
    &lt;td&gt;৳120&lt;/td&gt;
  &lt;/tr&gt;
&lt;/table&gt;</code></pre>
      <ul>
        <li><code>&lt;th&gt;</code> is a single header <em>cell</em> (bold and centred by default).</li>
        <li><code>&lt;thead&gt;</code> is a <em>group of rows</em>, not a cell.</li>
        <li><code>scope="col"</code> or <code>scope="row"</code> says whether the header labels a column or a row, so screen readers can announce "Price: ৳120".</li>
      </ul>`},{id:`html-5-06`,level:5,topic:`thead, tbody & tfoot`,question:`<p>The last row of your table shows the <strong>totals</strong> for each column. Which element should group that row?</p>`,options:[`<caption>`,`<thead>`,`<tbody>`,`<tfoot>`],correctIndex:3,hint:`Totals sit at the foot of the table.`,lesson:`
      <h3>Row groups</h3>
      <pre><code>&lt;table&gt;
  &lt;thead&gt;
    &lt;tr&gt;&lt;th scope="col"&gt;Month&lt;/th&gt;&lt;th scope="col"&gt;Savings&lt;/th&gt;&lt;/tr&gt;
  &lt;/thead&gt;
  &lt;tbody&gt;
    &lt;tr&gt;&lt;td&gt;January&lt;/td&gt;&lt;td&gt;৳500&lt;/td&gt;&lt;/tr&gt;
    &lt;tr&gt;&lt;td&gt;February&lt;/td&gt;&lt;td&gt;৳800&lt;/td&gt;&lt;/tr&gt;
  &lt;/tbody&gt;
  &lt;tfoot&gt;
    &lt;tr&gt;&lt;th scope="row"&gt;Total&lt;/th&gt;&lt;td&gt;৳1300&lt;/td&gt;&lt;/tr&gt;
  &lt;/tfoot&gt;
&lt;/table&gt;</code></pre>
      <ul>
        <li><code>&lt;thead&gt;</code>: the heading row(s).</li>
        <li><code>&lt;tbody&gt;</code>: the main data. Browsers add one automatically if you leave it out.</li>
        <li><code>&lt;tfoot&gt;</code>: summary rows such as totals.</li>
      </ul>
      <p class="tip">💡 Row groups help with styling, and when a long table is printed, browsers can repeat the head and foot on every page.</p>`},{id:`html-5-07`,level:5,topic:`Table captions`,question:`<p>How do you give a table a <strong>visible title</strong> that screen readers also announce as the table's name?</p>`,options:[`An <h2> placed inside <table>`,`A title attribute on the first <td>`,`A <caption> as the first child of <table>`,`A <th> in the last row`],correctIndex:2,hint:`Photos have captions. Tables have an element with the same name.`,lesson:`
      <h3>The &lt;caption&gt; element</h3>
      <pre><code>&lt;table&gt;
  &lt;caption&gt;Class 5 exam results, 2026&lt;/caption&gt;
  &lt;thead&gt; … &lt;/thead&gt;
  &lt;tbody&gt; … &lt;/tbody&gt;
&lt;/table&gt;</code></pre>
      <ul>
        <li>It must be the <strong>first child</strong> of <code>&lt;table&gt;</code>.</li>
        <li>It is shown above the table by default (CSS <code>caption-side</code> can move it).</li>
        <li>Screen readers use it as the table's name, so users know what the table is about before reading every cell.</li>
      </ul>
      <p class="tip">💡 An <code>&lt;h2&gt;</code> can't go directly inside <code>&lt;table&gt;</code>. A heading <em>above</em> the table is fine, but only <code>&lt;caption&gt;</code> is tied to the table itself.</p>`}],ee=[{id:`html-6-01`,level:6,topic:`The <form> element`,question:`<p>Which attribute of <code>&lt;form&gt;</code> sets the <strong>URL the data is sent to</strong>?</p>
<pre><code>&lt;form ???="/subscribe" method="post"&gt; … &lt;/form&gt;</code></pre>`,options:[`method`,`action`,`target`,`src`],correctIndex:1,hint:`It names what should happen with the data: the action to take.`,lesson:`
      <h3>The &lt;form&gt; element</h3>
      <p>A form groups input controls and sends their values somewhere when submitted.</p>
      <pre><code>&lt;form action="/subscribe" method="post"&gt;
  &lt;label for="email"&gt;Email&lt;/label&gt;
  &lt;input id="email" name="email" type="email"&gt;
  &lt;button type="submit"&gt;Subscribe&lt;/button&gt;
&lt;/form&gt;</code></pre>
      <table>
        <tr><th>Attribute</th><th>What it does</th></tr>
        <tr><td><code>action</code></td><td>The URL that receives the data (default: the current page)</td></tr>
        <tr><td><code>method</code></td><td>How it's sent: <code>get</code> (default) or <code>post</code></td></tr>
        <tr><td><code>target</code></td><td>Where to show the response, e.g. <code>_blank</code></td></tr>
      </table>
      <p class="tip">💡 HTML only <em>sends</em> the data. A server program (or JavaScript) has to receive it and do something useful with it.</p>`},{id:`html-6-02`,level:6,topic:`Labels`,question:`<p>In this form, what does the <code>for</code> attribute on the label do?</p>
<pre><code>&lt;form&gt;
  &lt;label for="email"&gt;Email&lt;/label&gt;
  &lt;input id="email" type="email"&gt;
  &lt;button type="submit"&gt;Sign up&lt;/button&gt;
&lt;/form&gt;</code></pre>`,options:[`Sets the input's default value`,`Makes the field required`,`Repeats the input for each email address`,`Connects the label to the input whose id is "email"`],correctIndex:3,hint:`Compare the value of for with the input's id.`,lesson:`
      <h3>Linking labels to inputs</h3>
      <pre><code>&lt;label for="email"&gt;Email&lt;/label&gt;
&lt;input id="email" name="email" type="email"&gt;</code></pre>
      <p><code>&lt;label for="x"&gt;</code> belongs to the control with <code>id="x"</code>. That gives two big benefits:</p>
      <ul>
        <li><strong>Clicking the label focuses the input</strong>: a bigger target, which is especially helpful for small checkboxes.</li>
        <li><strong>Screen readers announce the label</strong> when the input is focused, so users know what to type.</li>
      </ul>
      <p>You can also wrap the input inside the label:</p>
      <pre><code>&lt;label&gt;Email &lt;input type="email" name="email"&gt;&lt;/label&gt;</code></pre>
      <p class="tip">⚠️ A <code>placeholder</code> is <strong>not</strong> a label: it disappears as soon as the user starts typing.</p>`},{id:`html-6-03`,level:6,topic:`Input types`,question:`<p>Which input type <strong>hides the characters</strong> as the user types?</p>`,options:[`type="hidden"`,`type="secret"`,`type="password"`,`type="text"`],correctIndex:2,hint:`Think of the field you fill in when you log in.`,lesson:`
      <h3>Common input types</h3>
      <table>
        <tr><th>type</th><th>What it does</th></tr>
        <tr><td><code>text</code></td><td>Single line of text (the default)</td></tr>
        <tr><td><code>password</code></td><td>Masks characters as •••</td></tr>
        <tr><td><code>email</code></td><td>Checks for a valid address; email keyboard on phones</td></tr>
        <tr><td><code>number</code></td><td>Numbers only, with up/down arrows</td></tr>
        <tr><td><code>checkbox</code> / <code>radio</code></td><td>Tick boxes / pick one from a group</td></tr>
        <tr><td><code>date</code></td><td>Date picker</td></tr>
        <tr><td><code>hidden</code></td><td>Not shown at all; sends a value silently</td></tr>
      </table>
      <pre><code>&lt;input type="password" name="pw" autocomplete="current-password" minlength="8"&gt;</code></pre>
      <p class="tip">⚠️ <code>type="password"</code> only hides the text <em>on screen</em>. It doesn't encrypt anything; secure sites rely on HTTPS for that.</p>`},{id:`html-6-04`,level:6,topic:`name, value & placeholder`,question:`<p>The user submits this form <strong>without touching</strong> the field. What does the server receive for it?</p>
<pre><code>&lt;input type="text" name="city" value="Dhaka" placeholder="Your city"&gt;</code></pre>`,options:[`city=Dhaka`,`city=Your city`,`text=Dhaka`,`Nothing, because the user typed nothing`],correctIndex:0,hint:`One attribute is the key, one is the real starting content, and one is only a grey hint.`,lesson:`
      <h3>Three attributes that are easy to mix up</h3>
      <table>
        <tr><th>Attribute</th><th>Role</th></tr>
        <tr><td><code>name</code></td><td>The <strong>key</strong> sent to the server. No name = the field is not sent at all!</td></tr>
        <tr><td><code>value</code></td><td>The field's real starting content. It is sent unless the user changes it.</td></tr>
        <tr><td><code>placeholder</code></td><td>A grey hint shown while the field is empty. It is <strong>never</strong> sent.</td></tr>
      </table>
      <p>Here the field already contains "Dhaka", so the form sends <code>city=Dhaka</code>.</p>
      <p class="tip">💡 Use placeholders for examples (<code>placeholder="e.g. Dhaka"</code>), never instead of a label.</p>`},{id:`html-6-05`,level:6,topic:`Required fields & validation`,question:`<p>A user clicks <strong>Join</strong> with the email field empty. What happens?</p>
<pre><code>&lt;form action="/join"&gt;
  &lt;label for="em"&gt;Email&lt;/label&gt;
  &lt;input id="em" name="email" type="email" required&gt;
  &lt;button&gt;Join&lt;/button&gt;
&lt;/form&gt;</code></pre>`,options:[`The form is sent with an empty email`,`The page reloads and clears every field`,`The browser stops the submission and asks the user to fill in the field`,`The input turns into a password field`],correctIndex:2,hint:`required is a boolean attribute that the browser checks before sending.`,lesson:`
      <h3>Built-in validation</h3>
      <p>Browsers check some rules before submitting, and show a message if one fails:</p>
      <ul>
        <li><code>required</code>: the field can't be empty.</li>
        <li><code>type="email"</code> / <code>type="url"</code>: the value must look like an email / URL.</li>
        <li><code>minlength</code> / <code>maxlength</code>: text length limits.</li>
        <li><code>min</code> / <code>max</code>: limits for numbers and dates.</li>
        <li><code>pattern</code>: a regular expression the value must match.</li>
      </ul>
      <pre><code>&lt;input name="code" required pattern="[0-9]{6}" title="Six digits"&gt;</code></pre>
      <p class="tip">⚠️ Browser validation is a convenience for users, not security. Anyone can bypass it, so the server must check the data again.</p>`},{id:`html-6-06`,level:6,topic:`Radio buttons & checkboxes`,question:`<p>Users must pick <strong>exactly one</strong> T-shirt size: Small, Medium or Large. What should you use?</p>`,options:[`Three checkboxes, each with a different name`,`Three radio buttons that share the same name`,`Three radio buttons, each with a different name`,`Three text inputs`],correctIndex:1,hint:`Radio buttons only know they belong together when something about them matches.`,lesson:`
      <h3>Radio vs checkbox</h3>
      <table>
        <tr><th>Radio</th><th>Checkbox</th></tr>
        <tr><td>Pick <strong>one</strong> from a group</td><td>Pick <strong>any number</strong> (including none)</td></tr>
        <tr><td>Grouped by sharing a <code>name</code></td><td>Each one is independent</td></tr>
      </table>
      <pre><code>&lt;fieldset&gt;
  &lt;legend&gt;T-shirt size&lt;/legend&gt;
  &lt;label&gt;&lt;input type="radio" name="size" value="s"&gt; Small&lt;/label&gt;
  &lt;label&gt;&lt;input type="radio" name="size" value="m" checked&gt; Medium&lt;/label&gt;
  &lt;label&gt;&lt;input type="radio" name="size" value="l"&gt; Large&lt;/label&gt;
&lt;/fieldset&gt;

&lt;label&gt;&lt;input type="checkbox" name="gift" value="yes"&gt; Gift wrap&lt;/label&gt;</code></pre>
      <p>With different names, each radio is its own group, so users could select all three.</p>
      <p class="tip">💡 <code>&lt;fieldset&gt;</code> and <code>&lt;legend&gt;</code> give the group a name that screen readers announce: "T-shirt size, Medium, radio button".</p>`},{id:`html-6-07`,level:6,topic:`Select menus`,question:`<p>The user picks <strong>Bangladesh</strong>. What is sent to the server?</p>
<pre><code>&lt;select name="country"&gt;
  &lt;option value="bd"&gt;Bangladesh&lt;/option&gt;
  &lt;option value="in"&gt;India&lt;/option&gt;
&lt;/select&gt;</code></pre>`,options:[`country=Bangladesh`,`select=bd`,`bd=Bangladesh`,`country=bd`],correctIndex:3,hint:`The key comes from the select's name. The value comes from the chosen option's value attribute.`,lesson:`
      <h3>Drop-down menus</h3>
      <pre><code>&lt;label for="country"&gt;Country&lt;/label&gt;
&lt;select id="country" name="country"&gt;
  &lt;option value=""&gt;Choose…&lt;/option&gt;
  &lt;optgroup label="Asia"&gt;
    &lt;option value="bd"&gt;Bangladesh&lt;/option&gt;
    &lt;option value="in"&gt;India&lt;/option&gt;
  &lt;/optgroup&gt;
&lt;/select&gt;</code></pre>
      <ul>
        <li>The <code>&lt;select&gt;</code>'s <code>name</code> is the key; the chosen option's <code>value</code> is sent.</li>
        <li>If an option has no <code>value</code>, its visible text is sent instead.</li>
        <li><code>selected</code> pre-selects an option. <code>multiple</code> allows several choices.</li>
        <li><code>&lt;optgroup&gt;</code> groups long lists under headings.</li>
      </ul>`},{id:`html-6-08`,level:6,topic:`Textareas & buttons`,question:`<p>This <code>&lt;button&gt;</code> sits inside a <code>&lt;form&gt;</code> and has <strong>no type attribute</strong>. What does clicking it do?</p>
<pre><code>&lt;form action="/feedback"&gt;
  &lt;textarea name="message" rows="4"&gt;&lt;/textarea&gt;
  &lt;button&gt;Send&lt;/button&gt;
&lt;/form&gt;</code></pre>`,options:[`Submits the form, because a button's default type is "submit"`,`Nothing, until you add JavaScript`,`Clears the textarea`,`Opens a file picker`],correctIndex:0,hint:`Inside a form, a button with no type behaves like the most common kind of form button.`,lesson:`
      <h3>Buttons in forms</h3>
      <table>
        <tr><th>type</th><th>What it does</th></tr>
        <tr><td><code>submit</code> (default)</td><td>Sends the form</td></tr>
        <tr><td><code>button</code></td><td>Nothing on its own; used with JavaScript</td></tr>
        <tr><td><code>reset</code></td><td>Clears the form back to its starting values (rarely a good idea)</td></tr>
      </table>
      <p class="tip">⚠️ A button meant only for JavaScript (like "Show password") needs <code>type="button"</code>, or it will submit the form by accident.</p>
      <h3>Multi-line text: &lt;textarea&gt;</h3>
      <pre><code>&lt;label for="msg"&gt;Your message&lt;/label&gt;
&lt;textarea id="msg" name="message" rows="4" maxlength="500"&gt;&lt;/textarea&gt;</code></pre>
      <p>Unlike <code>&lt;input&gt;</code>, <code>&lt;textarea&gt;</code> has a closing tag, and its starting text goes <em>between</em> the tags, not in a <code>value</code> attribute.</p>`},{id:`html-6-09`,level:6,topic:`GET vs POST`,question:`<p>A login form sends a username and password. Which <code>method</code> should it use?</p>`,options:[`GET, because it is faster`,`GET, so the login page can be bookmarked`,`POST, so the data travels in the request body instead of the URL`,`Either one: they're identical`],correctIndex:2,hint:`One method puts every field into the address bar, where it ends up in history and server logs.`,lesson:`
      <h3>GET vs POST</h3>
      <table>
        <tr><th>GET (default)</th><th>POST</th></tr>
        <tr><td>Data goes in the URL: <code>/search?q=cats</code></td><td>Data goes in the request body</td></tr>
        <tr><td>Visible, saved in history, bookmarkable</td><td>Not shown in the URL</td></tr>
        <tr><td>For <strong>reading</strong>: search, filters</td><td>For <strong>changing</strong> things: logins, sign-ups, orders</td></tr>
      </table>
      <pre><code>&lt;form action="/search" method="get"&gt; … &lt;/form&gt;
&lt;form action="/login" method="post"&gt; … &lt;/form&gt;</code></pre>
      <p class="tip">⚠️ POST keeps data out of the URL, but it is <strong>not encrypted</strong> by itself. Only HTTPS protects data on the way to the server.</p>`},{id:`html-6-10`,level:6,topic:`Accessible input types`,question:`<p>Which input is the right choice for a <strong>phone number</strong>, and shows a phone keypad on mobile?</p>`,options:[`<input type="number" name="phone">`,`<input type="tel" name="phone">`,`<input type="phone" name="phone">`,`<input type="text" name="phone" inputmode="none">`],correctIndex:1,hint:`A phone number is not a quantity you count with. The type is short for telephone.`,lesson:`
      <h3>Choose the type that fits the data</h3>
      <ul>
        <li><code>type="tel"</code>: phone numbers. Shows a dial pad on phones and allows +, spaces and leading zeros.</li>
        <li><code>type="number"</code>: <em>quantities</em> (age, amount). It can drop leading zeros and adds spinner arrows, which is wrong for phone numbers, PINs or card numbers.</li>
        <li><code>type="phone"</code> doesn't exist; browsers treat it as plain text.</li>
      </ul>
      <h3>Accessible form checklist</h3>
      <ul>
        <li>Every control has a visible, linked <code>&lt;label&gt;</code>.</li>
        <li>Related controls are grouped with <code>&lt;fieldset&gt;</code> + <code>&lt;legend&gt;</code>.</li>
        <li><code>autocomplete</code> helps browsers fill fields: <code>autocomplete="tel"</code>, <code>"email"</code>, <code>"name"</code>.</li>
        <li>Error messages say what went wrong and how to fix it, not just "Invalid".</li>
      </ul>
      <pre><code>&lt;label for="phone"&gt;Mobile number&lt;/label&gt;
&lt;input id="phone" name="phone" type="tel" autocomplete="tel"&gt;</code></pre>`}],te=[{id:`html-7-01`,level:7,topic:`What is semantic HTML?`,question:`<p>Which statement best describes <strong>semantic HTML</strong>?</p>`,options:[`Using as few elements as possible`,`Building everything from <div>s and styling them with CSS`,`Choosing elements that describe what the content is`,`Writing every tag in lowercase`],correctIndex:2,hint:`"Semantic" means "relating to meaning".`,lesson:`
      <h3>Semantic HTML</h3>
      <p>Semantic elements describe the <em>meaning</em> of their content, not how it looks. A <code>&lt;div&gt;</code> says nothing; a <code>&lt;nav&gt;</code> says "these are navigation links".</p>
      <pre><code>&lt;!-- ❌ Non-semantic --&gt;
&lt;div class="top"&gt;&lt;div class="title"&gt;My Blog&lt;/div&gt;&lt;/div&gt;

&lt;!-- ✅ Semantic --&gt;
&lt;header&gt;&lt;h1&gt;My Blog&lt;/h1&gt;&lt;/header&gt;</code></pre>
      <h3>Why it matters</h3>
      <ul>
        <li><strong>Accessibility:</strong> screen readers can list headings and jump between regions.</li>
        <li><strong>Search engines</strong> understand what's important on the page.</li>
        <li><strong>Built-in behaviour:</strong> a <code>&lt;button&gt;</code> works with the keyboard for free.</li>
        <li><strong>Readable code</strong> for your team and future you.</li>
      </ul>`},{id:`html-7-02`,level:7,topic:`<nav>`,question:`<p>Which element is meant for a block of the page's <strong>main navigation links</strong>?</p>`,options:[`<nav>`,`<header>`,`<links>`,`<menu-bar>`],correctIndex:0,hint:`Its name is a short form of "navigation".`,lesson:`
      <h3>The &lt;nav&gt; element</h3>
      <pre><code>&lt;nav aria-label="Main"&gt;
  &lt;ul&gt;
    &lt;li&gt;&lt;a href="/"&gt;Home&lt;/a&gt;&lt;/li&gt;
    &lt;li&gt;&lt;a href="/courses"&gt;Courses&lt;/a&gt;&lt;/li&gt;
    &lt;li&gt;&lt;a href="/contact"&gt;Contact&lt;/a&gt;&lt;/li&gt;
  &lt;/ul&gt;
&lt;/nav&gt;</code></pre>
      <ul>
        <li>Screen-reader users can jump straight to the navigation.</li>
        <li>Links are often put in a list, so screen readers announce "list, 3 items".</li>
        <li>With several <code>&lt;nav&gt;</code>s, give each one an <code>aria-label</code> ("Main", "Footer") to tell them apart.</li>
      </ul>
      <p class="tip">💡 Use <code>&lt;nav&gt;</code> for <em>major</em> navigation blocks, not for every single link on the page. <code>&lt;links&gt;</code> and <code>&lt;menu-bar&gt;</code> aren't HTML elements.</p>`},{id:`html-7-03`,level:7,topic:`<main>`,question:`<p>Which tag should replace <code>???</code> to hold the page's unique, main content?</p>
<pre><code>&lt;body&gt;
  &lt;header&gt;Logo + nav&lt;/header&gt;
  &lt;???&gt;Articles go here&lt;/???&gt;
  &lt;footer&gt;© 2026&lt;/footer&gt;
&lt;/body&gt;</code></pre>`,options:[`<section>`,`<body>`,`<content>`,`<main>`],correctIndex:3,hint:`Its name literally means "the primary part".`,lesson:`
      <h3>The semantic page layout</h3>
      <pre><code>&lt;body&gt;
  &lt;header&gt; … &lt;/header&gt;   &lt;!-- logo, site title, often the nav --&gt;
  &lt;main&gt;                  &lt;!-- the unique content of THIS page --&gt;
    &lt;article&gt; … &lt;/article&gt;
  &lt;/main&gt;
  &lt;footer&gt; … &lt;/footer&gt;   &lt;!-- copyright, contact, small links --&gt;
&lt;/body&gt;</code></pre>
      <table>
        <tr><th>Tag</th><th>Use it for</th></tr>
        <tr><td><code>&lt;header&gt;</code></td><td>Intro content: logo, title, nav</td></tr>
        <tr><td><code>&lt;main&gt;</code></td><td>The page's central content. Only <strong>one</strong> visible per page.</td></tr>
        <tr><td><code>&lt;footer&gt;</code></td><td>Closing info: copyright, links, contact</td></tr>
      </table>
      <p class="tip">💡 Repeated parts (header, nav, footer) go <em>outside</em> <code>&lt;main&gt;</code>. <code>&lt;content&gt;</code> is not an HTML element.</p>`},{id:`html-7-04`,level:7,topic:`<article> vs <section>`,question:`<p>A blog's home page lists several posts. Each post <strong>makes sense on its own</strong> and could be shared separately. Which element should wrap each post?</p>`,options:[`<section>`,`<article>`,`<aside>`,`<span>`],correctIndex:1,hint:`Think of a newspaper: each story is a self-contained…`,lesson:`
      <h3>&lt;article&gt; vs &lt;section&gt;</h3>
      <table>
        <tr><th>&lt;article&gt;</th><th>&lt;section&gt;</th></tr>
        <tr><td>Self-contained: makes sense on its own</td><td>A themed part of something bigger</td></tr>
        <tr><td>Blog post, news story, product card, comment</td><td>Chapters, "Features", "Pricing", "FAQ"</td></tr>
      </table>
      <pre><code>&lt;main&gt;
  &lt;article&gt;
    &lt;h2&gt;How I learned HTML&lt;/h2&gt;
    &lt;section&gt;
      &lt;h3&gt;Week 1&lt;/h3&gt; …
    &lt;/section&gt;
  &lt;/article&gt;
  &lt;article&gt;
    &lt;h2&gt;My first website&lt;/h2&gt; …
  &lt;/article&gt;
&lt;/main&gt;</code></pre>
      <p class="tip">💡 Quick test: could you publish it on another site, or in an RSS feed, and it would still make sense? Then it's an <code>&lt;article&gt;</code>. A <code>&lt;section&gt;</code> should normally have a heading.</p>`},{id:`html-7-05`,level:7,topic:`<aside>`,question:`<p>A news story has a <strong>"Did you know?" fact box</strong> beside it: related, but not part of the story's main text. Which element fits best?</p>`,options:[`<footer>`,`<main>`,`<article>`,`<aside>`],correctIndex:3,hint:`In a play, an actor speaks an "aside" to the audience: a remark off to the side of the main action.`,lesson:`
      <h3>The &lt;aside&gt; element</h3>
      <p><code>&lt;aside&gt;</code> holds content that is <strong>related to</strong> the content around it, but separate from it: fact boxes, pull quotes, glossaries, related links, sidebars.</p>
      <pre><code>&lt;article&gt;
  &lt;h2&gt;Bees in the city&lt;/h2&gt;
  &lt;p&gt;Rooftop gardens are bringing bees back…&lt;/p&gt;
  &lt;aside&gt;
    &lt;h3&gt;Did you know?&lt;/h3&gt;
    &lt;p&gt;One honeybee can visit thousands of flowers in a day.&lt;/p&gt;
  &lt;/aside&gt;
&lt;/article&gt;</code></pre>
      <p class="tip">💡 If you could remove it and the main content would still be complete, it's probably an <code>&lt;aside&gt;</code>.</p>`},{id:`html-7-06`,level:7,topic:`<div> vs <span>`,question:`<p>What is the key difference between <code>&lt;div&gt;</code> and <code>&lt;span&gt;</code>?</p>`,options:[`<div> is a block container; <span> is an inline container`,`<span> is for images; <div> is for text`,`They behave exactly the same`,`<div> can only be used inside a <span>`],correctIndex:0,hint:`One stacks like building blocks; the other flows within a line of text.`,lesson:`
      <h3>Generic containers</h3>
      <p>Neither <code>&lt;div&gt;</code> nor <code>&lt;span&gt;</code> has any meaning. They are plain boxes used to group content for styling or scripting.</p>
      <table>
        <tr><th>&lt;div&gt; (block)</th><th>&lt;span&gt; (inline)</th></tr>
        <tr><td>Starts on a new line, full width</td><td>Stays inside the line of text</td></tr>
        <tr><td>Groups sections: cards, rows, wrappers</td><td>Marks a word or phrase</td></tr>
      </table>
      <pre><code>&lt;div class="card"&gt;
  &lt;h2&gt;Profile&lt;/h2&gt;
  &lt;p&gt;Status: &lt;span class="online"&gt;Online&lt;/span&gt;&lt;/p&gt;
&lt;/div&gt;</code></pre>
      <p>Dropping a <code>&lt;div&gt;</code> into the middle of a sentence would push that word onto its own line; a <code>&lt;span&gt;</code> keeps the sentence intact.</p>
      <p class="tip">💡 Reach for a <code>&lt;div&gt;</code> or <code>&lt;span&gt;</code> only when no element with real meaning (<code>&lt;nav&gt;</code>, <code>&lt;strong&gt;</code>, <code>&lt;article&gt;</code>…) fits.</p>`},{id:`html-7-07`,level:7,topic:`Landmarks & structure`,question:`<p>Screen-reader users often jump between page <strong>landmarks</strong> (banner, navigation, main, footer). Which structure provides them without any extra attributes?</p>`,options:[`<div id="header">, <div id="nav">, <div id="main">, <div id="footer">`,`<b>, <i>, <u> and <small>`,`<header>, <nav>, <main> and <footer>`,`<span class="landmark"> around each part`],correctIndex:2,hint:`IDs and classes are just names for CSS. Which option uses elements that carry meaning themselves?`,lesson:`
      <h3>Landmarks come free with semantic elements</h3>
      <table>
        <tr><th>Element</th><th>Landmark announced</th></tr>
        <tr><td><code>&lt;header&gt;</code> (top of page)</td><td>banner</td></tr>
        <tr><td><code>&lt;nav&gt;</code></td><td>navigation</td></tr>
        <tr><td><code>&lt;main&gt;</code></td><td>main</td></tr>
        <tr><td><code>&lt;aside&gt;</code></td><td>complementary</td></tr>
        <tr><td><code>&lt;footer&gt;</code> (bottom of page)</td><td>content info</td></tr>
      </table>
      <p>An <code>id="nav"</code> on a <code>&lt;div&gt;</code> means nothing to assistive technology. It's only a name for your CSS or JavaScript.</p>
      <h3>Headings are a map too</h3>
      <p>Many screen-reader users navigate by headings first, so a clean <code>h1 → h2 → h3</code> outline is just as important as landmarks.</p>`},{id:`html-7-08`,level:7,topic:`Common semantic mistakes`,question:`<p>What is the main problem with this "button"?</p>
<pre><code>&lt;div class="btn" onclick="save()"&gt;Save&lt;/div&gt;</code></pre>`,options:[`Keyboard users can't reach or press it, and it isn't announced as a button. Use <button>.`,`A <div> can't have a class attribute`,`onclick only works on links`,`Nothing: this is the recommended pattern`],correctIndex:0,hint:`Try to use it without a mouse. Can you Tab to it? Does Enter work?`,lesson:`
      <h3>Use the real element</h3>
      <pre><code>&lt;!-- ❌ looks like a button, isn't one --&gt;
&lt;div class="btn" onclick="save()"&gt;Save&lt;/div&gt;

&lt;!-- ✅ --&gt;
&lt;button type="button" onclick="save()"&gt;Save&lt;/button&gt;</code></pre>
      <p>A real <code>&lt;button&gt;</code> is focusable with Tab, works with Enter and Space, and is announced as "Save, button", all for free.</p>
      <h3>Other common mistakes</h3>
      <ul>
        <li>Picking headings by size (<code>&lt;h4&gt;</code> because it looks small) instead of by outline level.</li>
        <li>Using <code>&lt;br&gt;&lt;br&gt;</code> for spacing instead of paragraphs or CSS.</li>
        <li>Using <code>&lt;table&gt;</code> for page layout.</li>
        <li>Links that act like buttons and buttons that act like links (see Level 10).</li>
        <li>Wrapping everything in <code>&lt;section&gt;</code> when a <code>&lt;div&gt;</code> would do.</li>
      </ul>`}],m=[{id:`html-8-01`,level:8,topic:`Character encoding`,question:`<p>Which tag makes sure characters like <strong>é, ৳, অ and emoji 🎉</strong> display correctly?</p>`,options:[`<meta lang="UTF-8">`,`<meta charset="UTF-8">`,`<html encoding="UTF-8">`,`<meta name="unicode">`],correctIndex:1,hint:`The attribute name is short for "character set".`,lesson:`
      <h3>Character encoding</h3>
      <p>Computers store text as numbers. The <strong>encoding</strong> tells the browser how to turn those numbers back into letters. <strong>UTF-8</strong> covers almost every writing system, plus emoji.</p>
      <pre><code>&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;   &lt;!-- first thing in &lt;head&gt; --&gt;
  &lt;title&gt;আমার পাতা · My Page&lt;/title&gt;
&lt;/head&gt;</code></pre>
      <ul>
        <li>Put it <strong>early</strong>, within the first 1024 bytes of the file. The safest place is right after <code>&lt;head&gt;</code>.</li>
        <li>Save your file as UTF-8 in your editor too.</li>
        <li>Without it you may see garbage like <code>Ã©</code> instead of <code>é</code>.</li>
      </ul>
      <p class="tip">💡 <code>lang</code> (on <code>&lt;html&gt;</code>) says which <em>language</em> the text is in. <code>charset</code> says how the <em>characters</em> are encoded. They're different things.</p>`},{id:`html-8-02`,level:8,topic:`Viewport meta tag`,question:`<p>What does this tag do?</p>
<pre><code>&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;</code></pre>`,options:[`Locks the page so users cannot zoom`,`Sets the screen resolution of the device`,`Makes the page use the phone's real width, instead of showing a shrunken desktop layout`,`Hides the scrollbars`],correctIndex:2,hint:`Without it, mobile browsers pretend the screen is about 980px wide and zoom out.`,lesson:`
      <h3>The viewport meta tag</h3>
      <p>Early smartphones had to show websites built for desktops, so they render pages on a virtual canvas about 980px wide and then shrink it. Tiny text, lots of pinching.</p>
      <pre><code>&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;</code></pre>
      <ul>
        <li><code>width=device-width</code>: use the device's real width.</li>
        <li><code>initial-scale=1</code>: start at 100% zoom.</li>
      </ul>
      <p>Together with responsive CSS, this is what makes a page "mobile-friendly".</p>
      <p class="tip">⚠️ Avoid <code>user-scalable=no</code> or <code>maximum-scale=1</code>: blocking zoom hurts people who need larger text.</p>`},{id:`html-8-03`,level:8,topic:`Meta description`,question:`<p>Which tag provides the short summary that search engines often show <strong>under your page title</strong> in results?</p>`,options:[`<meta name="description" content="…">`,`<meta name="keywords" content="…">`,`<meta name="summary" content="…">`,`<meta name="author" content="…">`],correctIndex:0,hint:`You are describing the page.`,lesson:`
      <h3>The meta description</h3>
      <pre><code>&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;title&gt;Learn HTML Forms | Pro Coder&lt;/title&gt;
  &lt;meta name="description"
        content="Build accessible HTML forms step by step, with labels, validation and the right input types."&gt;
&lt;/head&gt;</code></pre>
      <ul>
        <li>Write a unique, honest summary for each page, roughly 1–2 sentences.</li>
        <li>Search engines may use it as the snippet (or pick text from the page instead).</li>
        <li><code>name="keywords"</code> exists, but major search engines ignore it.</li>
      </ul>
      <p class="tip">💡 Social sites use separate "Open Graph" tags such as <code>&lt;meta property="og:title"&gt;</code> for link previews.</p>`},{id:`html-8-04`,level:8,topic:`Favicons`,question:`<p>Which line adds a <strong>favicon</strong>, the little icon in the browser tab?</p>`,options:[`<img rel="icon" src="favicon.svg">`,`<meta name="favicon" content="favicon.svg">`,`<icon src="favicon.svg">`,`<link rel="icon" href="favicon.svg">`],correctIndex:3,hint:`Resources the page relies on, like stylesheets and icons, are connected with a link in the <head>.`,lesson:`
      <h3>The &lt;link&gt; element</h3>
      <p><code>&lt;link&gt;</code> connects the page to an external resource. The <code>rel</code> attribute says what the relationship is.</p>
      <pre><code>&lt;head&gt;
  &lt;link rel="icon" href="/favicon.svg" type="image/svg+xml"&gt;
  &lt;link rel="apple-touch-icon" href="/icons/apple-touch-icon.png"&gt;
  &lt;link rel="stylesheet" href="/css/style.css"&gt;
&lt;/head&gt;</code></pre>
      <ul>
        <li><code>&lt;link&gt;</code> is a void element and uses <code>href</code> (not <code>src</code>).</li>
        <li><code>rel="icon"</code>: the tab icon. <code>rel="stylesheet"</code>: a CSS file.</li>
      </ul>
      <p class="tip">💡 Browsers cache favicons heavily. If a new icon doesn't show, try a hard refresh.</p>`},{id:`html-8-05`,level:8,topic:`Stylesheets & scripts`,question:`<p>Which pair correctly loads an <strong>external stylesheet</strong> and an <strong>external script</strong>?</p>`,options:[`<style src="style.css"> and <script href="app.js"><\/script>`,`<link rel="stylesheet" href="style.css"> and <script src="app.js" defer><\/script>`,`<link src="style.css"> and <script src="app.js" />`,`<css href="style.css"> and <js src="app.js"></js>`],correctIndex:1,hint:`CSS files use <link> with href. Scripts use src and always need a closing tag.`,lesson:`
      <h3>Connecting CSS and JavaScript</h3>
      <pre><code>&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;title&gt;My Site&lt;/title&gt;
  &lt;link rel="stylesheet" href="style.css"&gt;
  &lt;script src="app.js" defer&gt;&lt;/script&gt;
&lt;/head&gt;</code></pre>
      <table>
        <tr><th></th><th>CSS</th><th>JavaScript</th></tr>
        <tr><td>External file</td><td><code>&lt;link rel="stylesheet" href&gt;</code></td><td><code>&lt;script src&gt;&lt;/script&gt;</code></td></tr>
        <tr><td>Inline code</td><td><code>&lt;style&gt;…&lt;/style&gt;</code></td><td><code>&lt;script&gt;…&lt;/script&gt;</code></td></tr>
      </table>
      <ul>
        <li><code>&lt;script&gt;</code> always needs <code>&lt;/script&gt;</code>, even when it's empty.</li>
        <li><code>defer</code> downloads the script without blocking the page and runs it after the HTML is parsed.</li>
      </ul>
      <p class="tip">💡 You'll write the CSS and JavaScript themselves in later Pro Coder courses.</p>`},{id:`html-8-06`,level:8,topic:`What belongs in <head>`,question:`<p>Which of these does <strong>not</strong> belong inside <code>&lt;head&gt;</code>?</p>`,options:[`<title>`,`<meta>`,`<link>`,`<p>`],correctIndex:3,hint:`The head holds information about the page. Which of these is visible page content?`,lesson:`
      <h3>Organising a document</h3>
      <pre><code>&lt;!DOCTYPE html&gt;
&lt;html lang="en"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;…&lt;/title&gt;
  &lt;meta name="description" content="…"&gt;
  &lt;link rel="icon" href="favicon.svg"&gt;
  &lt;link rel="stylesheet" href="style.css"&gt;
  &lt;script src="app.js" defer&gt;&lt;/script&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;!-- everything visible: headings, paragraphs, images… --&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
      <p>Allowed in <code>&lt;head&gt;</code>: <code>&lt;title&gt;</code>, <code>&lt;meta&gt;</code>, <code>&lt;link&gt;</code>, <code>&lt;style&gt;</code>, <code>&lt;script&gt;</code>, <code>&lt;base&gt;</code>, <code>&lt;noscript&gt;</code>.</p>
      <p>If a browser meets a <code>&lt;p&gt;</code> in the head, it quietly ends the head and starts the body there, so anything after it ends up in the wrong place.</p>
      <p class="tip">💡 Use the W3C validator (validator.w3.org) to catch nesting mistakes like this.</p>`}],h=[{id:`html-9-01`,level:9,topic:`id, class & title`,question:`<p>What is the key difference between the <code>id</code> and <code>class</code> attributes?</p>`,options:[`A class must be unique; an id can repeat`,`An id must be unique on the page; a class can be shared by many elements`,`id is only for CSS and class is only for JavaScript`,`There is no difference`],correctIndex:1,hint:`Think of an ID card (one per person) and a school class (many students).`,lesson:`
      <h3>Global attributes</h3>
      <p>Global attributes work on <em>any</em> element.</p>
      <table>
        <tr><th>Attribute</th><th>Purpose</th></tr>
        <tr><td><code>id</code></td><td>A <strong>unique</strong> name for one element: fragment links, labels, JavaScript</td></tr>
        <tr><td><code>class</code></td><td>A <strong>reusable</strong> group name, mainly for CSS. An element can have several, separated by spaces.</td></tr>
        <tr><td><code>title</code></td><td>Extra advisory text, often shown as a tooltip on hover</td></tr>
        <tr><td><code>lang</code></td><td>The language of the element's text</td></tr>
        <tr><td><code>hidden</code></td><td>Hides the element</td></tr>
      </table>
      <pre><code>&lt;section id="pricing"&gt;
  &lt;div class="card featured"&gt;…&lt;/div&gt;
  &lt;div class="card"&gt;…&lt;/div&gt;
  &lt;abbr title="HyperText Markup Language"&gt;HTML&lt;/abbr&gt;
&lt;/section&gt;</code></pre>
      <p class="tip">⚠️ Don't put important information only in <code>title</code>: touch-screen and keyboard users usually can't see tooltips.</p>`},{id:`html-9-02`,level:9,topic:`Boolean attributes`,question:`<p>What does this checkbox do when the page loads?</p>
<pre><code>&lt;input type="checkbox" checked="false"&gt;</code></pre>`,options:[`Starts unticked, because the value is "false"`,`It is disabled`,`Starts ticked, because a boolean attribute only needs to be present`,`Shows a validation error`],correctIndex:2,hint:`For boolean attributes, the browser only checks whether the attribute is there at all.`,lesson:`
      <h3>Boolean attributes</h3>
      <p>Some attributes are on/off switches. If the attribute is <strong>present</strong>, it's on, whatever its value. To turn it off, <strong>remove it</strong>.</p>
      <pre><code>&lt;input type="checkbox" checked&gt;        &lt;!-- ticked --&gt;
&lt;input type="checkbox" checked="false"&gt; &lt;!-- still ticked! --&gt;
&lt;input type="checkbox"&gt;                &lt;!-- not ticked --&gt;</code></pre>
      <p>Common boolean attributes: <code>checked</code>, <code>disabled</code>, <code>required</code>, <code>readonly</code>, <code>selected</code>, <code>multiple</code>, <code>hidden</code>, <code>controls</code>, <code>autoplay</code>, <code>muted</code>, <code>defer</code>.</p>
      <p class="tip">💡 Writing <code>checked=""</code> or <code>checked="checked"</code> is also valid, but plain <code>checked</code> is the clearest.</p>`},{id:`html-9-03`,level:9,topic:`data-* attributes`,question:`<p>Which is a <strong>valid custom data attribute</strong> for storing a product's ID on an element?</p>`,options:[`product-id="42"`,`data:product="42"`,`custom-id="42"`,`data-product-id="42"`],correctIndex:3,hint:`Custom attributes must start with a special prefix followed by a hyphen.`,lesson:`
      <h3>data-* attributes</h3>
      <p>You can store your own extra information on any element with attributes that start with <code>data-</code>.</p>
      <pre><code>&lt;button class="add-to-cart" data-product-id="42" data-price="350"&gt;
  Add to cart
&lt;/button&gt;</code></pre>
      <p>JavaScript reads them through <code>dataset</code>, turning hyphens into camelCase:</p>
      <pre><code>button.dataset.productId  // "42"
button.dataset.price      // "350"</code></pre>
      <ul>
        <li>Names are lowercase letters, numbers and hyphens after <code>data-</code>.</li>
        <li>Values are always strings.</li>
        <li>Made-up attributes without the prefix (like <code>product-id</code>) are invalid HTML.</li>
      </ul>
      <p class="tip">⚠️ Don't store secrets in them: anyone can read them in the page source.</p>`},{id:`html-9-04`,level:9,topic:`IDs & labels`,question:`<p>Clicking the word "Name" doesn't put the cursor in the box, and screen readers don't announce the label. Why?</p>
<pre><code>&lt;label for="user-name"&gt;Name&lt;/label&gt;
&lt;input id="username" name="username" type="text"&gt;</code></pre>`,options:[`Labels can never be clicked`,`The label's for value doesn't exactly match the input's id`,`The input is missing a placeholder`,`The for attribute only works on checkboxes`],correctIndex:1,hint:`Compare the two values character by character.`,lesson:`
      <h3>Exact matches only</h3>
      <p>The connection between a label and its control is made by matching <code>for</code> to <code>id</code>. They must be <strong>identical</strong>, including hyphens and capital letters.</p>
      <pre><code>&lt;!-- ❌ "user-name" ≠ "username" --&gt;
&lt;label for="user-name"&gt;Name&lt;/label&gt;
&lt;input id="username"&gt;

&lt;!-- ✅ --&gt;
&lt;label for="username"&gt;Name&lt;/label&gt;
&lt;input id="username" name="username"&gt;</code></pre>
      <h3>How to check</h3>
      <ul>
        <li>Click the label: the field should get focus (checkboxes should toggle).</li>
        <li>In browser DevTools, the Accessibility panel shows the input's "Name". If it's empty, the label isn't connected.</li>
      </ul>
      <p class="tip">💡 IDs must also be unique: if two inputs share <code>id="username"</code>, the label only finds the first.</p>`},{id:`html-9-05`,level:9,topic:`Accessible names`,question:`<p>A button shows <strong>only a 🔍 icon</strong>, with no text. How can you give it an accessible name for screen readers?</p>`,options:[`<button aria-label="Search">🔍</button>`,`<button alt="Search">🔍</button>`,`<button role="search">🔍</button>`,`<button title="">🔍</button>`],correctIndex:0,hint:`alt only works on images. You need an attribute that sets a label.`,lesson:`
      <h3>What is an accessible name?</h3>
      <p>Every interactive element needs a name that assistive tech can announce: "Search, button". Where it comes from:</p>
      <ul>
        <li><strong>Text content:</strong> <code>&lt;button&gt;Search&lt;/button&gt;</code> (best).</li>
        <li><strong>A linked label:</strong> <code>&lt;label for&gt;</code> for form controls.</li>
        <li><strong>alt text:</strong> an <code>&lt;img alt="Search"&gt;</code> inside the button.</li>
        <li><strong>aria-label</strong> when there is no visible text.</li>
      </ul>
      <pre><code>&lt;button type="button" aria-label="Search"&gt;
  &lt;span aria-hidden="true"&gt;🔍&lt;/span&gt;
&lt;/button&gt;</code></pre>
      <p><code>aria-hidden="true"</code> stops the emoji being read out as "magnifying glass tilted left".</p>
      <p class="tip">💡 <code>alt</code> is not valid on a button, and <code>role="search"</code> marks a search <em>region</em>, not a name.</p>`},{id:`html-9-06`,level:9,topic:`ARIA basics`,question:`<p>What is the "<strong>first rule of ARIA</strong>"?</p>`,options:[`Add a role attribute to every element`,`ARIA attributes make elements keyboard-accessible automatically`,`ARIA replaces the need for alt text`,`If a native HTML element already has the meaning and behaviour you need, use it instead of adding ARIA`],correctIndex:3,hint:`ARIA is a repair kit for when HTML has no suitable element, not a replacement for HTML.`,lesson:`
      <h3>What ARIA is</h3>
      <p><strong>ARIA</strong> (Accessible Rich Internet Applications) is a set of attributes (<code>role</code>, <code>aria-label</code>, <code>aria-expanded</code>…) that describe elements to assistive technology.</p>
      <h3>What ARIA is not</h3>
      <p>ARIA only changes what is <em>announced</em>. It adds no behaviour: no focus, no keyboard support, no clicks.</p>
      <pre><code>&lt;!-- ❌ announced as a button, but still can't be focused or pressed with a key --&gt;
&lt;div role="button"&gt;Save&lt;/div&gt;

&lt;!-- ✅ everything built in --&gt;
&lt;button type="button"&gt;Save&lt;/button&gt;</code></pre>
      <h3>Good uses of ARIA</h3>
      <ul>
        <li><code>aria-label</code> for icon-only buttons.</li>
        <li><code>aria-expanded="true|false"</code> on a button that opens a menu.</li>
        <li><code>aria-live="polite"</code> so updates (like "Saved!") are read out.</li>
      </ul>
      <p class="tip">💡 "No ARIA is better than bad ARIA." Wrong roles can make a page harder to use than having none.</p>`}],g=[{id:`html-10-01`,level:10,topic:`Reading a form`,question:`<p>The user clicks <strong>Go</strong> without changing anything. Which address does the browser load?</p>
<pre><code>&lt;form action="/search" method="get"&gt;
  &lt;label for="q"&gt;Search&lt;/label&gt;
  &lt;input id="q" name="q" value="cats"&gt;
  &lt;button&gt;Go&lt;/button&gt;
&lt;/form&gt;</code></pre>`,options:[`/search/cats`,`/q?search=cats`,`/search?q=cats`,`/search (the data is hidden in the request body)`],correctIndex:2,hint:`Combine three things: the action, the method, and each field's name=value pair.`,lesson:`
      <h3>Putting it together</h3>
      <ul>
        <li><code>action="/search"</code>: the address that receives the data.</li>
        <li><code>method="get"</code>: data is added to the URL after a <code>?</code>.</li>
        <li><code>name="q"</code> + <code>value="cats"</code>: the pair <code>q=cats</code>.</li>
        <li>The button has no <code>type</code>, so it submits.</li>
        <li>The input has no <code>type</code>, so it's a text field.</li>
      </ul>
      <p>Result: <code>/search?q=cats</code>. Several fields are joined with <code>&amp;</code>: <code>/search?q=cats&amp;page=2</code>.</p>
      <p class="tip">💡 This is exactly how many search engines' search boxes work. Try searching for something and look at the address bar.</p>`},{id:`html-10-02`,level:10,topic:`Overlapping tags`,question:`<p>Which line is <strong>incorrectly nested</strong>?</p>`,options:[`<p><strong>Hi</strong> there</p>`,`<p><strong>Hi there</p></strong>`,`<ul><li><a href="/">Home</a></li></ul>`,`<a href="/"><img src="logo.png" alt="Home"></a>`],correctIndex:1,hint:`Last opened, first closed. Check the order of the closing tags.`,lesson:`
      <h3>Last in, first out</h3>
      <p>Elements must close in the <strong>reverse order</strong> they were opened, like stacking boxes inside boxes.</p>
      <pre><code>&lt;!-- ❌ tags overlap --&gt;
&lt;p&gt;&lt;strong&gt;Hi there&lt;/p&gt;&lt;/strong&gt;

&lt;!-- ✅ inner element closes first --&gt;
&lt;p&gt;&lt;strong&gt;Hi there&lt;/strong&gt;&lt;/p&gt;</code></pre>
      <p>Browsers try to repair overlapping tags, but each browser may guess differently, and styling or scripts can break in confusing ways.</p>
      <p class="tip">💡 Good indentation makes overlaps easy to spot. Editors that highlight matching tags help too.</p>`},{id:`html-10-03`,level:10,topic:`Valid nesting`,question:`<p>Why is this markup <strong>invalid</strong>?</p>
<pre><code>&lt;p&gt;Intro text
  &lt;div class="box"&gt;Details&lt;/div&gt;
&lt;/p&gt;</code></pre>`,options:[`A <div> must always have an id`,`A <p> must be inside a <div>, never the other way round`,`class is not allowed on a <div>`,`A <p> may only contain inline (phrasing) content, so the <div> ends the paragraph early`],correctIndex:3,hint:`Think block vs inline. What is a paragraph allowed to contain?`,lesson:`
      <h3>Content models</h3>
      <p>Each element has rules about what it may contain. A <code>&lt;p&gt;</code> may contain only <strong>phrasing content</strong>: text and inline elements such as <code>&lt;a&gt;</code>, <code>&lt;strong&gt;</code>, <code>&lt;em&gt;</code>, <code>&lt;span&gt;</code>, <code>&lt;img&gt;</code>.</p>
      <p>When the browser meets the <code>&lt;div&gt;</code>, it closes the paragraph automatically. The stray <code>&lt;/p&gt;</code> then creates a second, empty paragraph. What you see is not what you wrote!</p>
      <pre><code>&lt;!-- ✅ --&gt;
&lt;div class="intro"&gt;
  &lt;p&gt;Intro text&lt;/p&gt;
  &lt;div class="box"&gt;Details&lt;/div&gt;
&lt;/div&gt;</code></pre>
      <p>Other rules you've met: <code>&lt;ul&gt;</code> may only contain <code>&lt;li&gt;</code>; <code>&lt;head&gt;</code> may only contain metadata; you can't put a link inside another link.</p>`},{id:`html-10-04`,level:10,topic:`Link or button?`,question:`<p>A "See pricing" control should take the user to <strong>another page</strong>, <code>/pricing</code>. Which markup is most appropriate?</p>`,options:[`<a href="/pricing">See pricing</a>`,`<button onclick="location.href='/pricing'">See pricing</button>`,`<div class="link" onclick="go()">See pricing</div>`,`<span href="/pricing">See pricing</span>`],correctIndex:0,hint:`Links go places. Buttons do things.`,lesson:`
      <h3>Links go places, buttons do things</h3>
      <table>
        <tr><th>Use &lt;a href&gt; when…</th><th>Use &lt;button&gt; when…</th></tr>
        <tr><td>It navigates to a URL or a spot on the page</td><td>It performs an action: submit, open a menu, play, save</td></tr>
        <tr><td>Users might open it in a new tab or copy the link</td><td>There's no address to go to</td></tr>
      </table>
      <p>A real link supports middle-click, "open in new tab", copying the address and the browser's history, and it is announced as a "link". A button that navigates with JavaScript loses all of that.</p>
      <p class="tip">💡 You can still <em>style</em> a link to look like a button with CSS. What matters is the element underneath. <code>&lt;span href&gt;</code> does nothing: only <code>&lt;a&gt;</code> (and a few others) understand <code>href</code>.</p>`},{id:`html-10-05`,level:10,topic:`Reviewing a whole page`,question:`<p>You're reviewing this page. What is the <strong>one fix</strong> it needs?</p>
<pre><code>&lt;!DOCTYPE html&gt;
&lt;html lang="en"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Bake Sale&lt;/title&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;header&gt;&lt;h1&gt;School Bake Sale&lt;/h1&gt;&lt;/header&gt;
  &lt;main&gt;
    &lt;img src="cakes.jpg" width="800" height="500"&gt;
    &lt;p&gt;&lt;a href="#menu"&gt;See the menu&lt;/a&gt;&lt;/p&gt;
    &lt;h2 id="menu"&gt;Menu&lt;/h2&gt;
  &lt;/main&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>`,options:[`Move <title> into <body>`,`Add alt text that describes the image`,`Change id="menu" to class="menu"`,`Remove lang="en" from <html>`],correctIndex:1,hint:`Go through it like a screen reader would. What would it have nothing to say about?`,lesson:`
      <h3>A page review checklist</h3>
      <ul>
        <li>✅ <code>&lt;!DOCTYPE html&gt;</code> and <code>&lt;html lang&gt;</code></li>
        <li>✅ <code>charset</code>, <code>viewport</code> and a descriptive <code>&lt;title&gt;</code> in the head</li>
        <li>✅ Landmarks: <code>&lt;header&gt;</code>, <code>&lt;main&gt;</code></li>
        <li>✅ One <code>&lt;h1&gt;</code>, then <code>&lt;h2&gt;</code></li>
        <li>✅ The fragment link <code>#menu</code> matches <code>id="menu"</code> (a class wouldn't work)</li>
        <li>❌ The image has no <code>alt</code>, so screen readers may read "cakes dot jpg"</li>
      </ul>
      <pre><code>&lt;img src="cakes.jpg" width="800" height="500"
     alt="A table full of cupcakes, brownies and a chocolate cake"&gt;</code></pre>
      <p class="tip">🏁 You've used ideas from every level: document structure, links, images, semantics, metadata and accessibility. That's the whole HTML course!</p>`}],_={id:`html`,title:`HTML Course`,subject:`HTML`,tagline:`From your first tag to accessible, well-structured pages.`,intro:`Learn HTML the way it is written today: one short question at a time. Every question has a hint and a mini-lesson, and the timer pauses while you read. Work through all ten levels, from your first tag to forms, semantic HTML and accessibility.`,levels:[{number:1,name:`HTML Fundamentals`,difficulty:`Beginner`,color:`#38bdf8`,icon:`🌱`},{number:2,name:`Text & Content`,difficulty:`Beginner`,color:`#a78bfa`,icon:`✍️`},{number:3,name:`Links & Navigation`,difficulty:`Beginner`,color:`#f472b6`,icon:`🔗`},{number:4,name:`Images & Media`,difficulty:`Beginner`,color:`#fb923c`,icon:`🖼️`},{number:5,name:`Lists & Tables`,difficulty:`Beginner`,color:`#34d399`,icon:`📋`},{number:6,name:`Forms & User Input`,difficulty:`Intermediate`,color:`#facc15`,icon:`📝`},{number:7,name:`Semantic HTML`,difficulty:`Intermediate`,color:`#60a5fa`,icon:`🏛️`},{number:8,name:`Metadata & Document Structure`,difficulty:`Intermediate`,color:`#c084fc`,icon:`🧭`},{number:9,name:`Attributes & Accessibility`,difficulty:`Intermediate`,color:`#2dd4bf`,icon:`♿`},{number:10,name:`Practical HTML & Knowledge Check`,difficulty:`Intermediate`,color:`#f87171`,icon:`🛠️`}],questions:[...l,...u,...d,...f,...p,...ee,...te,...m,...h,...g],badges:[{min:90,icon:`🏆`,title:`HTML Junior Dev`,color:`#22c55e`,desc:`Outstanding! You're ready to build real pages. CSS is the next step on your Pro Coder path.`},{min:70,icon:`🎓`,title:`HTML Apprentice`,color:`#a78bfa`,desc:`Solid foundations. Review the levels below that aren't full yet to level up.`},{min:40,icon:`📘`,title:`HTML Learner`,color:`#38bdf8`,desc:`Good progress! Re-read the lessons for questions you missed and try again.`},{min:0,icon:`🌱`,title:`HTML Novice`,color:`#f59e0b`,desc:`Every expert started here. Open the lessons as you go; that's what they're for.`}]},v={[_.id]:_},y=_.id;function b(e){return v[e]??v[y]}var ne=[`topic`,`question`,`hint`,`lesson`];function x(e){let t=[];e?.id||t.push(`course has no id`),e?.title||t.push(`course has no title`);let n=Array.isArray(e?.levels)?e.levels:[],r=Array.isArray(e?.questions)?e.questions:[];n.length||t.push(`course has no levels`),r.length||t.push(`course has no questions`);let i=new Set;for(let e of n){Number.isInteger(e.number)||t.push(`level "${e.name}" has no number`),i.has(e.number)&&t.push(`level ${e.number} is listed twice`),i.add(e.number);for(let n of[`name`,`color`,`icon`])e[n]||t.push(`level ${e.number} has no ${n}`)}let a=new Set,o=new Set,s=0;for(let e of r){let r=`question ${e?.id??`(no id)`}`;(e.id===void 0||e.id===null||e.id===``)&&t.push(`${r}: missing id`),a.has(e.id)&&t.push(`${r}: duplicate id`),a.add(e.id);let i=n.findIndex(t=>t.number===e.level);i===-1?t.push(`${r}: unknown level ${e.level}`):i<s?t.push(`${r}: out of level order`):s=i;for(let n of ne)(typeof e[n]!=`string`||!e[n].trim())&&t.push(`${r}: missing ${n}`);if(typeof e.question==`string`){let n=e.question.replace(/\s+/g,` `).trim();o.has(n)&&t.push(`${r}: same question text as an earlier question`),o.add(n)}!Array.isArray(e.options)||e.options.length!==4?t.push(`${r}: needs exactly 4 options`):(e.options.some(e=>typeof e!=`string`||!e.trim())&&t.push(`${r}: empty option`),new Set(e.options.map(e=>e.trim())).size!==e.options.length&&t.push(`${r}: repeated option`)),(!Number.isInteger(e.correctIndex)||e.correctIndex<0||e.correctIndex>=4)&&t.push(`${r}: correctIndex must be 0–3`)}for(let e of n)r.some(t=>t.level===e.number)||t.push(`level ${e.number} has no questions`);return t}var S=`Pro Coder`,C=b(new URLSearchParams(window.location.search).get(`course`)),w=C.questions,T=new Map(C.levels.map(e=>[e.number,e])),E={secondsPerQuestion:30,lowTimeThreshold:10,basePoints:10,wrongPenalty:3,minPoints:1,letters:[`A`,`B`,`C`,`D`].slice(0,4),sound:!0},D={questions:w,startOffset:0,index:0,score:0,answerState:`intro`,drawerOpen:!1,history:[],q:null};function O(){return{wrongAttempts:0,hintOpened:!1,timedOut:!1,activeMs:0,runningSince:null}}var k=e=>document.getElementById(e),A={courseName:k(`course-name`),introView:k(`intro-view`),introTitle:k(`intro-title`),introTagline:k(`intro-tagline`),introText:k(`intro-text`),introStats:k(`intro-stats`),introLevels:k(`intro-levels`),startBtn:k(`start-btn`),quizChrome:k(`quiz-chrome`),currentNum:k(`current-num`),totalNum:k(`total-num`),score:k(`score`),timer:k(`timer`),timerIcon:k(`timer-icon`),timerValue:k(`timer-value`),progressTrack:k(`progress-track`),progressFill:k(`progress-fill`),quizView:k(`quiz-view`),resultsView:k(`results-view`),levelBanner:k(`level-banner`),levelTag:k(`level-tag`),topic:k(`topic`),questionText:k(`question-text`),optionsGrid:k(`options-grid`),feedback:k(`feedback`),hintBtn:k(`hint-btn`),nextBtn:k(`next-btn`),drawer:k(`lesson-drawer`),overlay:k(`drawer-overlay`),drawerClose:k(`drawer-close`),drawerHint:k(`drawer-hint`),drawerBody:k(`drawer-body`),backBtn:k(`back-btn`),resultsTitle:k(`results-title`),resultsSub:k(`results-sub`),resultsNext:k(`results-next`),badge:k(`badge`),badgeIcon:k(`badge-icon`),badgeTitle:k(`badge-title`),badgeDesc:k(`badge-desc`),resScore:k(`res-score`),resAccuracy:k(`res-accuracy`),resTime:k(`res-time`),resFirst:k(`res-first`),levelBars:k(`level-bars`),reviewList:k(`review-list`),restartBtn:k(`restart-btn`),overviewBtn:k(`overview-btn`),fsBtn:k(`fs-btn`),fsIconEnter:k(`fs-icon-enter`),fsIconExit:k(`fs-icon-exit`),fsLabel:k(`fs-label`),shareBtn:k(`share-btn`),shareStatus:k(`share-status`),themeBtn:k(`theme-btn`),themeSun:k(`theme-icon-sun`),themeMoon:k(`theme-icon-moon`),themeLabel:k(`theme-label`)},j={tickId:null,canRun(){return D.answerState===`idle`&&!D.drawerOpen&&!document.hidden},isRunning(){return!!D.q&&D.q.runningSince!==null},activeMs(){return D.q?D.q.activeMs+(this.isRunning()?Date.now()-D.q.runningSince:0):0},msLeft(){return Math.max(0,E.secondsPerQuestion*1e3-this.activeMs())},resume(){if(!D.q||this.isRunning()||!this.canRun())return this.render();D.q.runningSince=Date.now(),this.tickId||=setInterval(()=>this.tick(),250),this.render()},pause(){this.isRunning()&&(D.q.activeMs+=Date.now()-D.q.runningSince,D.q.runningSince=null),this.render()},tick(){D.answerState===`idle`&&(D.q&&!D.q.timedOut&&this.msLeft()===0&&re(),this.render())},render(){if(D.answerState===`finished`||D.answerState===`intro`)return;let e=Math.ceil(this.msLeft()/1e3);A.timerValue.textContent=q(e);let t=A.timer.classList,n=D.answerState===`idle`;t.toggle(`done`,!n),t.toggle(`expired`,n&&D.q&&D.q.timedOut),t.toggle(`paused`,n&&!this.isRunning()&&!(D.q&&D.q.timedOut)),t.toggle(`low`,n&&this.isRunning()&&e<=E.lowTimeThreshold&&e>0),A.timerIcon.textContent=t.contains(`paused`)?`⏸`:t.contains(`done`)?`✔`:`⏱`}};function re(){D.q.timedOut=!0,W(`⏰ Time's up! You can still answer, for ${E.minPoints} point.`,`error`)}var M={KEY:`bulbuli.pro-coder.theme`,current(){return document.documentElement.dataset.theme===`light`?`light`:`dark`},toggle(){let e=this.current()===`light`?`dark`:`light`;document.documentElement.dataset.theme=e;try{localStorage.setItem(this.KEY,e)}catch{}this.sync()},sync(){let e=this.current()===`light`;A.themeSun.toggleAttribute(`hidden`,e),A.themeMoon.toggleAttribute(`hidden`,!e);let t=e?`Switch to dark mode`:`Switch to light mode`;A.themeLabel.textContent=e?`Dark`:`Light`,A.themeBtn.title=t,A.themeBtn.setAttribute(`aria-label`,t),document.querySelector(`meta[name="theme-color"]`)?.setAttribute(`content`,e?`#f4f6fb`:`#0f172a`)}},N={supported:!!(document.fullscreenEnabled||document.webkitFullscreenEnabled),root:document.getElementById(`app`),isOn(){return(document.fullscreenElement||document.webkitFullscreenElement||null)===this.root},async enter(){let e=this.root;e.requestFullscreen?await e.requestFullscreen({navigationUI:`hide`}):e.webkitRequestFullscreen&&e.webkitRequestFullscreen()},async exit(){document.exitFullscreen?await document.exitFullscreen():document.webkitExitFullscreen&&document.webkitExitFullscreen()},async toggle(){try{this.isOn()?await this.exit():await this.enter()}catch(e){console.warn(`Fullscreen request failed:`,e),Q.say(`Full screen isn’t available here right now. The course still fills the window.`)}this.sync()},sync(){let e=this.isOn();this.root.classList.toggle(`is-fullscreen`,e),A.fsBtn.classList.toggle(`is-on`,e),A.fsIconEnter.toggleAttribute(`hidden`,e),A.fsIconExit.toggleAttribute(`hidden`,!e),A.fsLabel.textContent=e?`Exit full screen`:`Full screen`,A.fsBtn.title=e?`Exit full screen (F or Esc)`:`Enter full screen (F)`,A.fsBtn.setAttribute(`aria-label`,e?`Exit full screen`:`Enter full screen`)}};function P(){document.title=`${S}: ${C.title} | Bulbuli`,A.courseName.textContent=C.title,A.introTitle.textContent=C.title,A.introTagline.textContent=C.tagline??``,A.introText.textContent=C.intro??``,A.introStats.innerHTML=[`${w.length} questions`,`${C.levels.length} levels`,`${E.secondsPerQuestion}s per question`,`Hint + mini-lesson for every question`].map(e=>`<li>${Y(e)}</li>`).join(``),A.introLevels.innerHTML=``,C.levels.forEach(e=>{let t=w.filter(t=>t.level===e.number).length,n=document.createElement(`li`);n.className=`intro-level`,n.style.setProperty(`--lvl-color`,e.color),n.innerHTML=`
      <span class="intro-level-icon" aria-hidden="true">${e.icon}</span>
      <span class="intro-level-text">
        <span class="intro-level-name">Level ${e.number}: ${Y(e.name)}</span>
        <span class="intro-level-meta">${Y(e.difficulty??``)} · ${t} questions</span>
      </span>`;let r=document.createElement(`button`);r.type=`button`,r.className=`btn btn-secondary btn-small`,r.textContent=e.number===C.levels[0].number?`Start`:`Start here`,r.setAttribute(`aria-label`,`Start at Level ${e.number}: ${e.name}`),r.addEventListener(`click`,()=>I(e.number)),n.appendChild(r),A.introLevels.appendChild(n)})}function F(){V({resume:!1}),j.pause(),D.answerState=`intro`,D.q=null,A.quizView.hidden=!0,A.resultsView.hidden=!0,A.quizChrome.hidden=!0,A.introView.hidden=!1,A.startBtn.focus(),window.scrollTo({top:0})}function I(e=C.levels[0].number){let t=Math.max(0,w.findIndex(t=>t.level===e));D.startOffset=t,D.questions=w.slice(t),D.index=0,D.score=0,D.history=[],A.introView.hidden=!0,A.resultsView.hidden=!0,A.quizChrome.hidden=!1,A.quizView.hidden=!1,L(),window.scrollTo({top:0})}function L(){let e=D.questions[D.index],t=T.get(e.level),n=D.questions[D.index-1],r=D.startOffset+D.index;D.answerState=`idle`,D.q=O(),A.currentNum.textContent=r+1,A.totalNum.textContent=w.length,A.score.textContent=D.score,G(r/w.length),A.quizView.style.setProperty(`--lvl-color`,t.color),A.levelTag.textContent=`Level ${e.level}${t.difficulty?` · ${t.difficulty}`:``}`,A.topic.textContent=e.topic;let i=!n||n.level!==e.level;A.levelBanner.hidden=!i,i&&(A.levelBanner.textContent=`${t.icon} Level ${e.level}: ${t.name}`),A.questionText.innerHTML=e.question,A.optionsGrid.innerHTML=``,e.options.forEach((e,t)=>{let n=document.createElement(`button`);n.type=`button`,n.className=`option-btn`,n.dataset.index=t;let r=document.createElement(`span`);r.className=`option-letter`,r.textContent=E.letters[t];let i=document.createElement(`span`);i.className=`option-label`,/^<|^[a-z:-]+="|^[a-z]+$/.test(e)&&i.classList.add(`is-code`),i.textContent=e,n.append(r,i),n.addEventListener(`click`,()=>R(t)),A.optionsGrid.appendChild(n)}),W(``),A.hintBtn.disabled=!1,A.timer.title=`Time left`,A.nextBtn.disabled=!0,A.nextBtn.textContent=D.index===D.questions.length-1?`See Results 🏁`:`Next Question ➔`,A.drawerHint.textContent=`💡 Hint: ${e.hint}`,A.drawerBody.innerHTML=e.lesson,A.drawerBody.scrollTop=0,j.resume()}function ie(){return D.q.timedOut?E.minPoints:Math.max(E.minPoints,E.basePoints-D.q.wrongAttempts*E.wrongPenalty)}function R(e){if(D.answerState!==`idle`||D.drawerOpen)return;let t=D.questions[D.index],n=A.optionsGrid.querySelector(`[data-index="${e}"]`);if(n&&!n.disabled){if(e===t.correctIndex){j.pause(),D.answerState=`correct`,j.render(),n.classList.add(`correct`),A.optionsGrid.querySelectorAll(`.option-btn`).forEach(e=>e.disabled=!0);let e=ie();K(e),Z(!0),W(`${D.q.wrongAttempts===0&&!D.q.timedOut?`🎉 Correct! First try!`:`✅ Correct!`} +${e} points`,`success`),D.history.push({id:t.id,level:t.level,topic:t.topic,points:e,wrongAttempts:D.q.wrongAttempts,timedOut:D.q.timedOut,hintOpened:D.q.hintOpened,activeMs:D.q.activeMs}),G((D.startOffset+D.index+1)/w.length),A.nextBtn.disabled=!1,A.nextBtn.focus()}else D.q.wrongAttempts++,n.classList.add(`wrong`),n.disabled=!0,Z(!1),W(`❌ Not quite. Try again or read the hint!`,`error`)}}function z(){D.answerState===`correct`&&(V({resume:!1}),D.index<D.questions.length-1?(D.index++,L(),window.scrollTo({top:0,behavior:`smooth`})):H())}function B(){D.drawerOpen||D.answerState===`finished`||D.answerState===`intro`||(D.drawerOpen=!0,D.answerState===`idle`&&(D.q.hintOpened=!0),j.pause(),A.drawer.classList.add(`open`),A.drawer.setAttribute(`aria-hidden`,`false`),A.overlay.hidden=!1,A.backBtn.focus())}function V({resume:e=!0}={}){D.drawerOpen&&(D.drawerOpen=!1,A.drawer.classList.remove(`open`),A.drawer.setAttribute(`aria-hidden`,`true`),A.overlay.hidden=!0,e&&(D.answerState===`idle`&&A.hintBtn.focus(),j.resume()))}function H(){D.answerState=`finished`,G(1);let e=D.questions.length,t=D.startOffset===0,n=e*E.basePoints,r=D.history.reduce((e,t)=>e+t.wrongAttempts,0),i=D.history.filter(e=>e.wrongAttempts===0&&!e.timedOut).length,a=Math.round(e/(e+r)*100),o=D.history.reduce((e,t)=>e+t.activeMs,0),s=D.score/n*100,c=C.badges.find(e=>s>=e.min)??C.badges[C.badges.length-1],l=T.get(D.questions[0].level),u=C.levels[C.levels.length-1];A.quizView.hidden=!0,A.resultsView.hidden=!1,A.timer.classList.remove(`low`,`paused`,`expired`),A.timer.classList.add(`done`),A.timerIcon.textContent=`✔`,A.timerValue.textContent=J(o),A.timer.title=`Total active time`,t?(A.resultsTitle.textContent=`🎉 ${C.title} Complete!`,A.resultsSub.textContent=`You've finished the ${S} ${C.title}: all ${e} questions across ${C.levels.length} levels. Reading time in the lessons is not counted.`):(A.resultsTitle.textContent=`🎉 Levels ${l.number}–${u.number} Complete!`,A.resultsSub.textContent=`You answered all ${e} questions from Level ${l.number} to the end of the ${C.title}. Start from Level 1 to complete the whole course.`),A.resultsNext.textContent=C.nextStep??`Coming next on Pro Coder: CSS, then JavaScript.`,A.resScore.textContent=`${D.score}/${n}`,A.resAccuracy.textContent=`${a}%`,A.resTime.textContent=J(o),A.resFirst.textContent=`${i}/${e}`,A.badge.style.setProperty(`--badge-color`,c.color),A.badgeIcon.textContent=c.icon,A.badgeTitle.textContent=c.title,A.badgeDesc.textContent=c.desc,A.levelBars.innerHTML=``,C.levels.forEach(e=>{let t=D.history.filter(t=>t.level===e.number);if(!t.length)return;let n=t.reduce((e,t)=>e+t.points,0),r=t.length*E.basePoints,i=Math.round(n/r*100),a=document.createElement(`div`);a.className=`level-row`,a.style.setProperty(`--lvl-color`,e.color),a.innerHTML=`
      <div class="level-row-top">
        <span>${e.icon} Level ${e.number}: ${Y(e.name)}</span>
        <span class="meta">${n}/${r} · ${i}%</span>
      </div>
      <div class="bar" role="img" aria-label="${i}%"><div class="bar-fill"></div></div>`,A.levelBars.appendChild(a),requestAnimationFrame(()=>requestAnimationFrame(()=>{a.querySelector(`.bar-fill`).style.width=i+`%`}))}),A.reviewList.innerHTML=D.history.map((e,t)=>{let n=[e.wrongAttempts?`${e.wrongAttempts}✗`:``,e.hintOpened?`💡`:``,e.timedOut?`⏰`:``].filter(Boolean).join(` `);return`<li>
        <span>${D.startOffset+t+1}. ${Y(e.topic)}</span>
        <span class="meta">${n?n+` · `:``}${J(e.activeMs)} · ${e.points} pts</span>
      </li>`}).join(``),A.restartBtn.focus(),window.scrollTo({top:0,behavior:`smooth`})}function U(){V({resume:!1}),I(T.get(D.questions[0].level).number)}function W(e,t=``){A.feedback.textContent=e,A.feedback.className=`feedback ${t}`.trim()}function G(e){let t=Math.round(e*100);A.progressFill.style.width=`${t}%`,A.progressTrack.setAttribute(`aria-valuenow`,String(t))}function K(e){D.score+=e,A.score.textContent=D.score,A.score.classList.remove(`score-bump`),A.score.offsetWidth,A.score.classList.add(`score-bump`)}function q(e){return`${String(Math.floor(e/60)).padStart(2,`0`)}:${String(e%60).padStart(2,`0`)}`}function J(e){let t=Math.round(e/1e3),n=Math.floor(t/60),r=t%60;return n?`${n}m ${String(r).padStart(2,`0`)}s`:`${r}s`}function Y(e){return String(e).replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`})[e])}var X=null;function Z(e){if(E.sound)try{X||=new(window.AudioContext||window.webkitAudioContext);let t=X.createOscillator(),n=X.createGain(),r=X.currentTime;t.type=e?`sine`:`square`,t.frequency.setValueAtTime(e?660:180,r),e&&t.frequency.linearRampToValueAtTime(990,r+.15),n.gain.setValueAtTime(.12,r),n.gain.exponentialRampToValueAtTime(.001,r+(e?.3:.2)),t.connect(n).connect(X.destination),t.start(r),t.stop(r+.3)}catch{}}A.startBtn.addEventListener(`click`,()=>I()),A.hintBtn.addEventListener(`click`,B),A.drawerClose.addEventListener(`click`,()=>V()),A.backBtn.addEventListener(`click`,()=>V()),A.overlay.addEventListener(`click`,()=>V()),A.nextBtn.addEventListener(`click`,z),A.restartBtn.addEventListener(`click`,U),A.overviewBtn.addEventListener(`click`,F);var Q={timer:0,say(e){clearTimeout(this.timer),A.shareStatus.textContent=e,this.timer=setTimeout(()=>{A.shareStatus.textContent=``},4e3)},async run(){let l=c.en.status,u=s(r.proCoder),d=e(`game`,`en`),f={title:t(`game`,S),text:d,url:u};if(a(f)){let e=await i(f);if(e===`shared`)return this.say(l.ready);if(e===`cancelled`)return this.say(l.cancelled)}let p=await o(n(d,u));this.say(p?l.copiedFallback:l.messageCopyFailed)}};A.shareBtn.addEventListener(`click`,()=>Q.run()),A.themeBtn.addEventListener(`click`,()=>M.toggle()),M.sync(),N.supported&&(A.fsBtn.hidden=!1,A.fsBtn.addEventListener(`click`,()=>N.toggle()),document.addEventListener(`fullscreenchange`,()=>N.sync()),document.addEventListener(`webkitfullscreenchange`,()=>N.sync()),N.sync()),document.addEventListener(`visibilitychange`,()=>{document.hidden?j.pause():j.resume()}),document.addEventListener(`keydown`,e=>{if(e.key===`Escape`)return V();if(e.ctrlKey||e.metaKey||e.altKey)return;if((e.key===`f`||e.key===`F`)&&N.supported&&!e.repeat)return N.toggle();if(D.drawerOpen)return;let t=document.activeElement?.tagName===`BUTTON`||document.activeElement?.tagName===`A`;if(D.answerState===`intro`){e.key===`Enter`&&!t&&I();return}if(D.answerState===`finished`){e.key===`Enter`&&!t&&U();return}let n=e.key.length===1?e.key.toUpperCase():``,r=E.letters.indexOf(n);r===-1&&(r=n?`1234`.indexOf(n):-1),r===-1?n===`H`&&D.answerState===`idle`?B():e.key===`Enter`&&!A.nextBtn.disabled&&document.activeElement!==A.nextBtn&&z():R(r)});var $=x(C);$.length&&console.warn(`Check the ${C.id} course data:`,$),P(),F();