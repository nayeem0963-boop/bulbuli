/**
 * Bulbuli's HTML Architect 3D — code workspace
 *
 * - Syntax-highlighted textarea (transparent textarea over a highlighted <pre>),
 *   line numbers, and red markers on lines with structural errors.
 * - Tag palette: inserts a tag at the cursor, or wraps the selected text.
 *   Uses execCommand('insertText') so Ctrl+Z still works.
 * - Objectives checklist driven by the level's targetTags.
 * - Mochi, who reacts to what's happening, gives escalating hints, and can read her words aloud.
 *
 * Props:
 *   level          level object from levelsData.js
 *   code           current editor text
 *   onChange(code)
 *   validation     validateHTML() result for (a debounced copy of) code
 *   checkState     null | { status: 'pass' | 'fail', code, result }  — last Run/Check
 *   onHintUsed()   called each time the player spends a hint
 *   onReset()      restore starter code
 *   voice          useMochiSpeech('en') result: Mochi's voice (Listen button + automatic spoken help)
 *   stuckDelayMs   idle time without progress before Mochi offers help (default 30000)
 */

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { MochiArt } from '../../avatars/BirdArt.jsx';
import { spokenHtml } from './spokenHtml.js';

/* ================================================================== */
/* Tag palette                                                          */
/* ================================================================== */

// open/close wrap the selection; `text` is for void tags. `caret` = offset inside `open`/`text`.
const SNIPPETS = {
  html: { open: '<html>\n  ', close: '\n</html>' },
  head: { open: '<head>\n  ', close: '\n</head>' },
  body: { open: '<body>\n  ', close: '\n</body>' },
  title: { open: '<title>', close: '</title>' },
  h1: { open: '<h1>', close: '</h1>' },
  p: { open: '<p>', close: '</p>' },
  div: { open: '<div>\n  ', close: '\n</div>' },
  img: { text: '<img src="" alt="">', caret: 10 },
  a: { open: '<a href="">', close: '</a>', caret: 9 },
  ul: { open: '<ul>\n  <li>', close: '</li>\n</ul>' },
  ol: { open: '<ol>\n  <li>', close: '</li>\n</ol>' },
  li: { open: '<li>', close: '</li>' },
  table: { open: '<table>\n  <tr>\n    <th>', close: '</th>\n  </tr>\n</table>' },
  tr: { open: '<tr>\n  <td>', close: '</td>\n</tr>' },
  th: { open: '<th>', close: '</th>' },
  td: { open: '<td>', close: '</td>' },
  header: { open: '<header>\n  ', close: '\n</header>' },
  nav: { open: '<nav>\n  ', close: '\n</nav>' },
  main: { open: '<main>\n  ', close: '\n</main>' },
  footer: { open: '<footer>\n  ', close: '\n</footer>' },
};

const PALETTE_GROUPS = [
  { label: 'Structure', tags: ['html', 'head', 'body', 'title'] },
  { label: 'Text', tags: ['h1', 'p', 'div'] },
  { label: 'Media', tags: ['img', 'a'] },
  { label: 'Lists', tags: ['ul', 'ol', 'li'] },
  { label: 'Tables', tags: ['table', 'tr', 'th', 'td'] },
  { label: 'Layout', tags: ['header', 'nav', 'main', 'footer'] },
];

/* ================================================================== */
/* Hints                                                                */
/* ================================================================== */

const TAG_TIPS = {
  html: 'Everything lives inside <html> … </html>. Open it at the very top and close it at the very bottom.',
  head: '<head> holds info about the page, like its <title>. Put it inside <html>, before <body>.',
  body: '<body> holds everything visitors see. It goes inside <html>, right after </head>.',
  h1: 'A big heading: write <h1>, your title, then </h1>. It goes inside <body>.',
  p: 'A paragraph is text between <p> and </p>. For this level, tuck it inside your <div>.',
  div: 'A <div> is a box for grouping things. Open <div>, put stuff inside, then close </div>.',
  img: '<img> is special: it has no closing tag! It needs src="picture.png" and alt="what it shows".',
  a: 'A link wraps its words: <a href="https://...">Click me</a>. Don\'t forget the href.',
  ul: '<ul> makes a bullet list. Each item inside it is an <li>.',
  ol: '<ol> makes a numbered list. Each item inside it is an <li>.',
  li: 'Every <li> item must sit directly inside a <ul> or <ol>, and close with </li>.',
  table: '<table> makes a grid. Inside it, each row is a <tr>.',
  tr: 'A <tr> is one row of the table. Its boxes go inside it: <th> for headings, <td> for data.',
  th: 'A <th> is a heading box for a row. It sits directly inside a <tr>.',
  td: 'A <td> is a data box. It sits directly inside a <tr>, next to the other boxes in that row.',
  header: '<header> is the top part of the page, like a banner. Put an <h1> inside it.',
  nav: '<nav> holds the links that help people move around. Put an <a> link inside it.',
  main: '<main> is the main part of the page. Put your <p> text inside it.',
  footer: '<footer> is the bottom of the page. Put it last inside <body>.',
};

const EXAMPLES = {
  html: '<html>\n  <head></head>\n  <body></body>\n</html>',
  head: '<head>\n  <title>My page</title>\n</head>',
  body: '<body>\n</body>',
  h1: '<h1>Bulbuli Tower</h1>',
  p: '<p>Welcome to my building!</p>',
  div: '<div>\n  <p>Welcome to my building!</p>\n</div>',
  img: '<img src="https://picsum.photos/400/300" alt="A pretty picture">',
  a: '<a href="https://example.com">Visit me</a>',
  ul: '<ul>\n  <li>Mangoes</li>\n  <li>Kites</li>\n</ul>',
  ol: '<ol>\n  <li>Wake up</li>\n  <li>Build HTML</li>\n</ol>',
  li: '<li>Another item</li>',
  table: '<table>\n  <tr>\n    <th>Name</th>\n    <th>Score</th>\n  </tr>\n  <tr>\n    <td>Mina</td>\n    <td>10</td>\n  </tr>\n</table>',
  tr: '<tr>\n  <td>Mina</td>\n  <td>10</td>\n</tr>',
  th: '<th>Name</th>',
  td: '<td>Mina</td>',
  header: '<header>\n  <h1>My Page</h1>\n</header>',
  nav: '<nav>\n  <a href="https://example.com">Home</a>\n</nav>',
  main: '<main>\n  <p>The main part of my page.</p>\n</main>',
  footer: '<footer>\n  <p>Thanks for visiting!</p>\n</footer>',
};

const prettyKey = (key) => key.toLowerCase().split('_').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');

/* ================================================================== */
/* Syntax highlighting                                                  */
/* ================================================================== */

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const TOKEN_RE = /<!--[\s\S]*?(?:-->|$)|<![a-zA-Z][^>]*>?|<\/?[a-zA-Z][\w-]*(?:\s+[^\s"'=<>\/`]+(?:\s*=\s*(?:"[^"]*"?|'[^']*'?|[^\s"'=<>`]+))?)*\s*\/?>?/g;
const ATTR_RE = /("[^"]*"?|'[^']*'?)|(=)|([^\s"'=]+)|(\s+)/g;

function highlightTag(tok) {
  if (tok.startsWith('<!--')) return `<span class="ha-tk-comment">${esc(tok)}</span>`;
  if (tok.startsWith('<!')) return `<span class="ha-tk-doctype">${esc(tok)}</span>`;
  const m = tok.match(/^(<\/?)([a-zA-Z][\w-]*)([\s\S]*?)(\/?>)?$/);
  if (!m) return esc(tok);
  const [, open, name, attrs, close = ''] = m;
  let out = `<span class="ha-tk-punct">${esc(open)}</span><span class="ha-tk-tag">${name}</span>`;
  for (const a of attrs.matchAll(ATTR_RE)) {
    if (a[1]) out += `<span class="ha-tk-value">${esc(a[1])}</span>`;
    else if (a[2]) out += '<span class="ha-tk-punct">=</span>';
    else if (a[3]) out += `<span class="ha-tk-attr">${esc(a[3])}</span>`;
    else out += a[4];
  }
  return `${out}<span class="ha-tk-punct">${esc(close)}</span>`;
}

function highlight(code) {
  let out = '';
  let last = 0;
  for (const m of code.matchAll(TOKEN_RE)) {
    out += esc(code.slice(last, m.index));
    out += highlightTag(m[0]);
    last = m.index + m[0].length;
  }
  // Trailing newline keeps the overlay as tall as the textarea
  return `${out}${esc(code.slice(last))}\n`;
}

/* ================================================================== */
/* Editor                                                               */
/* ================================================================== */

const LINE_HEIGHT = 22;
const PAD = 12;

export default function WorkspaceEditor({
  level,
  code,
  onChange,
  validation,
  checkState,
  onHintUsed,
  onReset,
  voice,
  stuckDelayMs = 30000,
}) {
  const taRef = useRef(null);
  const preRef = useRef(null);
  const gutterRef = useRef(null);
  const markersRef = useRef(null);
  const pendingSel = useRef(null);

  const [hintStage, setHintStage] = useState(0);
  const [stuck, setStuck] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [tip, setTip] = useState(null); // { tag, code }: Mochi explains a goal the player tapped (until the code changes)

  const targetTags = level?.targetTags || [];
  const unlocks = level?.['3dUnlocks'] || {};
  const typed = validation?.typedTags || {};
  const broken = useMemo(() => new Set(validation?.brokenTags || []), [validation]);

  /* ---------- objectives ---------- */
  const objectives = targetTags.map((tag) => ({
    tag,
    reward: unlocks[tag] ? prettyKey(unlocks[tag]) : null,
    status: !typed[tag] ? 'todo' : broken.has(tag) ? 'error' : 'done',
  }));
  const doneCount = objectives.filter((o) => o.status === 'done').length;
  const allDone = doneCount === objectives.length && objectives.length > 0;
  const firstUnmet = objectives.find((o) => o.status !== 'done')?.tag;

  // Errors shown live: everything except "missing tag" (that's the checklist's job)
  const liveErrors = (validation?.errors || []).filter((e) => e.type !== 'MISSING_TAG');
  const errorLines = useMemo(
    () => [...new Set(liveErrors.map((e) => e.line).filter(Boolean))],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [validation],
  );

  /* ---------- stuck detection ---------- */
  // State that follows the level / progress is adjusted during render (React's "adjust state when
  // a prop changes" pattern); the progress *timestamp* is a ref, kept up to date in effects.
  const levelId = level?.id;
  const [seenLevel, setSeenLevel] = useState(levelId);
  const [seenDone, setSeenDone] = useState(doneCount);
  if (seenLevel !== levelId) {
    setSeenLevel(levelId);
    setHintStage(0);
    setStuck(false);
    setConfirmReset(false);
    setTip(null);
  }
  if (seenDone !== doneCount) {
    setSeenDone(doneCount);
    if (doneCount > seenDone) setStuck(false); // progress clears "stuck"
  }

  const lastProgress = useRef(null); // { count, at }; created on mount (Date.now() is impure in render)
  useEffect(() => {
    const last = lastProgress.current;
    if (!last || doneCount > last.count) lastProgress.current = { count: doneCount, at: Date.now() };
    else if (doneCount < last.count) last.count = doneCount;
  }, [doneCount]);

  useEffect(() => {
    lastProgress.current = { count: -1, at: Date.now() };
  }, [levelId]);

  useEffect(() => {
    const id = setInterval(() => {
      const since = lastProgress.current ? Date.now() - lastProgress.current.at : 0;
      setStuck(!allDone && since > stuckDelayMs);
    }, 2000);
    return () => clearInterval(id);
  }, [allDone, stuckDelayMs]);

  // Hints are about one tag; once that tag is fixed, start fresh for the next one
  const [hintTag, setHintTag] = useState(firstUnmet);
  if (hintTag !== firstUnmet) {
    setHintTag(firstUnmet);
    setHintStage(0);
  }

  /* ---------- editing ---------- */
  useLayoutEffect(() => {
    const ta = taRef.current;
    if (ta && pendingSel.current) {
      const [s, e] = pendingSel.current;
      pendingSel.current = null;
      ta.focus();
      ta.setSelectionRange(s, e);
    }
  }, [code]);

  // Replace [start, end) with text, keeping native undo where the browser allows it.
  const replaceRange = (start, end, text, selAfter) => {
    const ta = taRef.current;
    ta.focus();
    ta.setSelectionRange(start, end);
    let ok = false;
    try { ok = document.execCommand('insertText', false, text); } catch { ok = false; }
    if (ok && ta.value === code.slice(0, start) + text + code.slice(end)) {
      ta.setSelectionRange(...selAfter);
    } else {
      pendingSel.current = selAfter;
      onChange(code.slice(0, start) + text + code.slice(end));
    }
  };

  const insertTag = (tag) => {
    const ta = taRef.current;
    if (!ta) return;
    const snip = SNIPPETS[tag];
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const lineStart = code.lastIndexOf('\n', start - 1) + 1;
    const indent = code.slice(lineStart).match(/^[ \t]*/)[0];
    const ind = (s) => s.replace(/\n/g, `\n${indent}`);

    if (snip.text) {
      const text = ind(snip.text);
      replaceRange(start, end, text, [start + snip.caret, start + snip.caret]);
      return;
    }
    const open = ind(snip.open);
    const close = ind(snip.close);
    const selected = code.slice(start, end);
    const text = open + selected + close;
    if (snip.caret != null && !selected) {
      replaceRange(start, end, text, [start + snip.caret, start + snip.caret]);
    } else {
      // Caret inside the new tag, or keep the wrapped text selected
      replaceRange(start, end, text, [start + open.length, start + open.length + selected.length]);
    }
  };

  const insertExample = (tag) => {
    const ta = taRef.current;
    if (!ta) return;
    const pos = ta.selectionStart;
    const lineStart = code.lastIndexOf('\n', pos - 1) + 1;
    const indent = code.slice(lineStart).match(/^[ \t]*/)[0];
    const text = EXAMPLES[tag].replace(/\n/g, `\n${indent}`);
    replaceRange(pos, pos, text, [pos + text.length, pos + text.length]);
  };

  // Tab indents, so Escape lets the next Tab move on to the rest of the page.
  const leaveOnTab = useRef(false);

  const onKeyDown = (e) => {
    const ta = e.currentTarget;
    const leaving = leaveOnTab.current;
    leaveOnTab.current = e.key === 'Escape';
    if (e.key === 'Tab' && !e.shiftKey) {
      if (leaving) return;
      e.preventDefault();
      const s = ta.selectionStart;
      // Caret right before a closing tag (e.g. just after inserting <h1></h1>)? Tab jumps past it.
      const closing = s === ta.selectionEnd && code.slice(s).match(/^<\/[a-zA-Z][\w-]*>/);
      if (closing) {
        ta.setSelectionRange(s + closing[0].length, s + closing[0].length);
        return;
      }
      replaceRange(s, ta.selectionEnd, '  ', [s + 2, s + 2]);
    } else if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
      // Keep the current indentation on the new line
      const s = ta.selectionStart;
      const lineStart = code.lastIndexOf('\n', s - 1) + 1;
      const indent = code.slice(lineStart, s).match(/^[ \t]*/)[0];
      if (indent) {
        e.preventDefault();
        const text = `\n${indent}`;
        replaceRange(s, ta.selectionEnd, text, [s + text.length, s + text.length]);
      }
    }
  };

  const syncScroll = () => {
    const ta = taRef.current;
    const t = `translate(${-ta.scrollLeft}px, ${-ta.scrollTop}px)`;
    preRef.current.style.transform = t;
    markersRef.current.style.transform = `translateY(${-ta.scrollTop}px)`;
    gutterRef.current.style.transform = `translateY(${-ta.scrollTop}px)`;
  };
  useLayoutEffect(syncScroll, [code]);

  const jumpToLine = (line) => {
    const ta = taRef.current;
    if (!ta || !line) return;
    let pos = 0;
    for (let i = 1; i < line; i += 1) pos = code.indexOf('\n', pos) + 1;
    const lineEnd = code.indexOf('\n', pos);
    ta.focus();
    ta.setSelectionRange(pos, lineEnd === -1 ? code.length : lineEnd);
    ta.scrollTop = Math.max(0, (line - 3) * LINE_HEIGHT);
    syncScroll();
  };

  const lineCount = code.split('\n').length;
  const highlighted = useMemo(() => highlight(code), [code]);

  /* ---------- what Bulbuli says ---------- */
  const checkIsCurrent = checkState && checkState.code === code;
  const bubble = (() => {
    if (checkIsCurrent && checkState.status === 'pass') {
      return { kind: 'pass', mood: 'happy', text: 'Hooray! You built it! Every tag is in the right place.' };
    }
    if (hintStage > 0 && firstUnmet) {
      if (hintStage === 1) return { kind: 'hint', mood: 'thinking', text: TAG_TIPS[firstUnmet] || level.hintText };
      if (hintStage === 2) return { kind: 'hint', mood: 'thinking', text: level.hintText };
      return { kind: 'hint', mood: 'thinking', text: `Here's an example you can drop in:`, example: firstUnmet };
    }
    if (tip && tip.code === code && TAG_TIPS[tip.tag]) {
      return { kind: 'tip', mood: 'thinking', text: TAG_TIPS[tip.tag], example: EXAMPLES[tip.tag] ? tip.tag : undefined };
    }
    if (checkIsCurrent && checkState.status === 'fail') {
      const r = checkState.result;
      const first = r.errors.find((e) => e.type !== 'MISSING_TAG');
      if (first) return { kind: 'fail', mood: 'worried', text: `Almost! ${first.message}`, line: first.line };
      return {
        kind: 'fail',
        mood: 'worried',
        text: `So close! Still missing: ${r.missingTags.map((t) => `<${t}>`).join(', ')}.`,
      };
    }
    if (liveErrors.length && liveErrors[0].line) {
      return { kind: 'live', mood: 'worried', text: `Hmm… ${liveErrors[0].message}`, line: liveErrors[0].line };
    }
    if (allDone) return { kind: 'done', mood: 'happy', text: 'Looks great! Press "Check Code" to finish the level.' };
    if (stuck) return { kind: 'stuck', mood: 'thinking', text: 'Stuck? That\'s okay! Tap "Give me a hint" and I\'ll help.' };
    if (doneCount > 0) {
      return { kind: 'progress', mood: 'idle', text: `Nice! ${doneCount} of ${objectives.length} built. Next up: <${firstUnmet}>.` };
    }
    return { kind: 'intro', mood: 'idle', text: level?.instructions };
  })();

  // Spoken help: Mochi reads the level's instructions, each hint, and the result of a check (not every typo
  // while typing). Each sentence is read once; the Listen button reads whatever she is saying on demand.
  const spokenText = spokenHtml(bubble.text);
  const lastSpoken = useRef('');
  const say = voice?.say;
  useEffect(() => {
    if (!say || !['intro', 'hint', 'tip', 'pass', 'fail', 'stuck'].includes(bubble.kind)) return;
    const key = `${levelId}|${bubble.kind}|${bubble.text}`;
    if (lastSpoken.current === key) return;
    lastSpoken.current = key;
    say(spokenText);
  }, [say, levelId, bubble.kind, bubble.text, spokenText]);

  const askHint = () => {
    if (!firstUnmet) return;
    setHintStage((s) => Math.min(3, s + 1));
    setStuck(false);
    lastProgress.current.at = Date.now();
    onHintUsed?.();
  };

  /* ---------- render ---------- */
  return (
    <section className="ha-editor" aria-label="Code workspace">
      {/* Mochi */}
      <div className={`ha-coach ha-coach--${bubble.mood}`}>
        <div className={`ha-mochi ha-mochi--${bubble.mood}`}>
          <MochiArt className="ha-mochi-art" animated speaking={Boolean(voice?.speaking)} />
        </div>
        <div className="ha-bubble" aria-live="polite">
          <p>{bubble.text}</p>
          {bubble.example && (
            <div className="ha-example">
              <pre>{EXAMPLES[bubble.example]}</pre>
              <button type="button" className="ha-btn ha-btn--small" onClick={() => insertExample(bubble.example)}>
                Insert at cursor
              </button>
            </div>
          )}
          <div className="ha-bubble-actions">
            {voice && (
              <button type="button" className="ha-link ha-listen" onClick={() => (voice.speaking ? voice.stop() : voice.listen(spokenText))} aria-label="Listen to Mochi">
                {voice.speaking ? '■ Stop' : '🔊 Listen'}
              </button>
            )}
            {bubble.line && (
              <button type="button" className="ha-link" onClick={() => jumpToLine(bubble.line)}>
                Show me line {bubble.line}
              </button>
            )}
            {firstUnmet && hintStage < 3 && (
              <button type="button" className="ha-link" onClick={askHint}>
                {hintStage === 0 ? 'Give me a hint' : 'Another hint, please'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Objectives */}
      <ul className="ha-objectives" aria-label="Level goals">
        {objectives.map((o) => (
          <li key={o.tag} className={`ha-obj ha-obj--${o.status}`}>
            <button type="button" className="ha-obj-btn" onClick={() => setTip({ tag: o.tag, code })} title={`Ask Mochi about <${o.tag}>`}>
              <span className="ha-obj-icon" aria-hidden="true">{o.status === 'done' ? '✓' : o.status === 'error' ? '!' : '○'}</span>
              <code>&lt;{o.tag}&gt;</code>
              {o.reward && <span className="ha-obj-reward">{o.reward}</span>}
              <span className="ha-sr">{o.status === 'done' ? 'done' : o.status === 'error' ? 'has an error' : 'to do'}. Tap to hear about it.</span>
            </button>
          </li>
        ))}
      </ul>

      {/* Palette */}
      <div className="ha-palette" role="toolbar" aria-label="Insert a tag">
        {PALETTE_GROUPS.map((g) => (
          <div key={g.label} className="ha-palette-group">
            <span className="ha-palette-label">{g.label}</span>
            {g.tags.map((tag) => (
              <button
                key={tag}
                type="button"
                className={`ha-chip${targetTags.includes(tag) ? ' ha-chip--goal' : ''}`}
                onMouseDown={(e) => e.preventDefault() /* keep textarea selection */}
                onClick={() => insertTag(tag)}
                title={SNIPPETS[tag].text ? `Insert <${tag}>` : `Insert <${tag}></${tag}> — wraps selected text; press Tab to jump past </${tag}>`}
              >
                &lt;{tag}&gt;
              </button>
            ))}
          </div>
        ))}
      </div>

      {/* Code */}
      <div className="ha-code">
        <div className="ha-gutter" aria-hidden="true">
          <div ref={gutterRef} className="ha-gutter-inner" style={{ paddingTop: PAD }}>
            {Array.from({ length: lineCount }, (_, i) => (
              <div key={i} className={errorLines.includes(i + 1) ? 'ha-gutter-err' : undefined}>{i + 1}</div>
            ))}
          </div>
        </div>
        <div className="ha-code-area">
          <div ref={markersRef} className="ha-markers" aria-hidden="true">
            {errorLines.map((line) => (
              <div key={line} className="ha-marker" style={{ top: PAD + (line - 1) * LINE_HEIGHT }} />
            ))}
          </div>
          <pre ref={preRef} className="ha-highlight" aria-hidden="true" dangerouslySetInnerHTML={{ __html: highlighted }} />
          <textarea
            ref={taRef}
            className="ha-textarea"
            value={code}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={onKeyDown}
            onScroll={syncScroll}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            wrap="off"
            aria-label="HTML code editor"
            aria-describedby="ha-editor-keys"
          />
          <span id="ha-editor-keys" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)' }}>
            Tab indents. Press Escape, then Tab, to leave the editor.
          </span>
        </div>
      </div>

      {/* Problems */}
      <div className="ha-problems" aria-live="polite">
        {liveErrors.length === 0 ? (
          <p className="ha-problems-ok">✓ No syntax problems</p>
        ) : (
          <ul>
            {liveErrors.slice(0, 4).map((e, i) => (
              <li key={i}>
                {e.line ? (
                  <button type="button" className="ha-link" onClick={() => jumpToLine(e.line)}>Line {e.line}</button>
                ) : <span className="ha-problem-tag">&lt;{e.tag}&gt;</span>}
                <span>{e.line ? e.message.replace(/^Line \d+: /, '') : e.message}</span>
              </li>
            ))}
            {liveErrors.length > 4 && <li className="ha-problems-more">+{liveErrors.length - 4} more</li>}
          </ul>
        )}
        <div className="ha-problems-actions">
          {confirmReset ? (
            <>
              <span>Start over?</span>
              <button type="button" className="ha-link" onClick={() => { onReset?.(); setConfirmReset(false); }}>Yes, reset</button>
              <button type="button" className="ha-link" onClick={() => setConfirmReset(false)}>Cancel</button>
            </>
          ) : (
            <button type="button" className="ha-link" onClick={() => setConfirmReset(true)}>Reset code</button>
          )}
        </div>
      </div>
    </section>
  );
}
