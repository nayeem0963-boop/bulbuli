// Level 6: JavaScript in the Browser. Question format: see src/courses/README.md.
export default [
  {
    id: 'js-6-01', level: 6, topic: 'Finding elements',
    question: `<p>Which line finds the first element with <code>class="card"</code>?</p>`,
    options: [
      'document.querySelector(".card")',
      'document.find("card")',
      'document.getClass(".card")',
      'window.card',
    ],
    correctIndex: 0,
    hint: 'querySelector takes any CSS selector.',
    lesson: `<h3>The DOM</h3><p>The browser turns your HTML into objects you can change with JavaScript. <code>document.querySelector</code> finds one element using a CSS selector. <code>querySelectorAll</code> finds all of them.</p><pre><code>const title = document.querySelector("h1");</code></pre>`,
  },
  {
    id: 'js-6-02', level: 6, topic: 'Changing text',
    question: `<p>Which line changes the text inside the element stored in <code>el</code>?</p>`,
    options: [
      'el.text = "Hi";',
      'el.write("Hi");',
      'el.textContent = "Hi";',
      'el.value("Hi");',
    ],
    correctIndex: 2,
    hint: 'The property is named after what it holds.',
    lesson: `<h3>textContent</h3><pre><code>const el = document.querySelector("#score");
el.textContent = "Score: 10";</code></pre>`,
  },
  {
    id: 'js-6-03', level: 6, topic: 'Click events',
    question: `<p>Which line runs <code>handler</code> when <code>button</code> is clicked?</p>`,
    options: [
      'button.click = handler;',
      'button.when("click", handler);',
      'button.listen(handler);',
      'button.addEventListener("click", handler);',
    ],
    correctIndex: 3,
    hint: 'You add a listener for a named event.',
    lesson: `<h3>Events</h3><pre><code>button.addEventListener("click", () =&gt; {
  console.log("Clicked!");
});</code></pre><p>Other events: <code>input</code>, <code>submit</code>, <code>keydown</code>, <code>mouseover</code>…</p>`,
  },
  {
    id: 'js-6-04', level: 6, topic: 'classList',
    question: `<p>Which line adds the class <code>active</code> to the element <code>el</code>?</p>`,
    options: [
      'el.class = "active";',
      'el.classList.add("active");',
      'el.addClass("active");',
      'el.className.push("active");',
    ],
    correctIndex: 1,
    hint: 'classList has methods for adding and removing classes.',
    lesson: `<h3>Changing styles with classes</h3><pre><code>el.classList.add("active");
el.classList.remove("active");
el.classList.toggle("active");</code></pre><p>Define how <code>.active</code> looks in CSS and let JavaScript switch it on and off.</p>`,
  },
  {
    id: 'js-6-05', level: 6, topic: 'Loading order',
    question: `<p>Why is a script often placed at the end of <code>&lt;body&gt;</code>, or given the <code>defer</code> attribute?</p>`,
    options: [
      'So the page elements exist before the script tries to use them',
      'Because scripts are not allowed in the head',
      'So the browser skips the script',
      'So the script runs twice',
    ],
    correctIndex: 0,
    hint: 'The script cannot find an element that has not been read yet.',
    lesson: `<h3>Wait for the HTML</h3><p>HTML is read from top to bottom. A script in the head that looks for a button runs <em>before</em> the button exists.</p><pre><code>&lt;script src="app.js" defer&gt;&lt;/script&gt;</code></pre><p><code>defer</code> waits until the HTML has been read, then runs the script.</p>`,
  },
  {
    id: 'js-6-06', level: 6, topic: 'preventDefault',
    question: `<p>What does <code>event.preventDefault()</code> do in a form's submit handler?</p>`,
    options: [
      'Deletes the form',
      'Submits the form twice',
      'Clears the console',
      'Stops the browser\'s default action, such as reloading the page',
    ],
    correctIndex: 3,
    hint: 'Forms normally send data and reload the page.',
    lesson: `<h3>Default actions</h3><pre><code>form.addEventListener("submit", (event) =&gt; {
  event.preventDefault(); // stay on the page
  console.log("Checking…");
});</code></pre>`,
  },
]
