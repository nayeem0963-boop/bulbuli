import { useState } from 'react'
import VisualChoiceLesson from '../lessons/VisualChoiceLesson.jsx'
import { VISUAL_CHOICE_TEXT } from '../lessons/visualChoiceText.js'
import { AXES, FIGURES, isSymmetric, reflect, sampleQuestions } from './geometryModel.js'

const COPY = {
  en: {
    ...VISUAL_CHOICE_TEXT.en,
    title: 'Find the Mirror Line',
    intro: 'A line of symmetry divides a shape into mirror halves. Imagine folding along the line. The outlines must match exactly.',
    explore: 'Choose a shape and a line. Show the reflection to see whether the outlines match.',
    shape: 'Shape', axis: 'Line direction', overlay: 'Show reflected outline',
    names: { square: 'Square', rectangle: 'Non-square rectangle', triangle: 'Isosceles triangle', slant: 'Slanted parallelogram' },
    axes: { vertical: 'Vertical', horizontal: 'Horizontal', diagonal: 'Diagonal' },
    yes: 'Yes', no: 'No',
    match: 'The reflected outline matches the original.',
    mismatch: 'The reflected outline and the original do not match.',
    description: (shape, axis) => `${shape} with a ${axis.toLowerCase()} candidate mirror line through the center.`,
    prompt: 'Would this shape match exactly if you folded it along the dashed line?',
    hint: 'Imagine moving each corner to the same distance on the other side. Does every corner land on a corner of the original?',
  },
  bn: {
    ...VISUAL_CHOICE_TEXT.bn,
    title: 'প্রতিসাম্যের রেখা খুঁজে দেখো',
    intro: 'প্রতিসাম্যের রেখা একটি আকারকে আয়নার মতো দুটি অংশে ভাগ করে। রেখা বরাবর ভাঁজ করলে দুই অংশের সীমানা ঠিক মিলে যায়।',
    explore: 'একটি আকার ও একটি রেখা বেছে নাও। প্রতিফলিত সীমানা দেখিয়ে মিলিয়ে দেখো।',
    shape: 'আকার', axis: 'রেখার দিক', overlay: 'প্রতিফলিত সীমানা দেখাও',
    names: { square: 'বর্গ', rectangle: 'বর্গ নয় এমন আয়তক্ষেত্র', triangle: 'সমদ্বিবাহু ত্রিভুজ', slant: 'হেলানো সামান্তরিক' },
    axes: { vertical: 'উল্লম্ব', horizontal: 'অনুভূমিক', diagonal: 'তির্যক' },
    yes: 'হ্যাঁ', no: 'না',
    match: 'প্রতিফলিত সীমানা আসল সীমানার সঙ্গে মিলে যায়।',
    mismatch: 'প্রতিফলিত সীমানা আসল সীমানার সঙ্গে মেলে না।',
    description: (shape, axis) => `${shape}। মাঝ বরাবর ${axis} রেখাটি সম্ভাব্য প্রতিসাম্যের রেখা।`,
    prompt: 'ভাঙা রেখা বরাবর ভাঁজ করলে কি দুই অংশ ঠিক মিলে যাবে?',
    hint: 'প্রতিটি কোণকে রেখার অপর পাশে একই দূরত্বে ভাবো। সব কোণ কি আসল আকারের কোনো কোণের ওপর পড়ে?',
  },
}

const LINES = { vertical: [0, -43, 0, 43], horizontal: [-43, 0, 43, 0], diagonal: [-34, -34, 34, 34] }

function Diagram({ problem, copy, overlay = false }) {
  const points = FIGURES[problem.shape]
  const [x1, y1, x2, y2] = LINES[problem.axis]
  const polygon = (vertices) => vertices.map((point) => point.join(',')).join(' ')
  return <svg className="geometry-diagram is-compact" viewBox="-48 -48 96 96" role="img"
    aria-label={copy.description(copy.names[problem.shape], copy.axes[problem.axis])}>
    <polygon className="geometry-fill" points={polygon(points)} />
    {overlay && <polygon data-reflection points={polygon(points.map(reflect[problem.axis]))} fill="none" stroke="currentColor" strokeWidth="2.5" strokeDasharray="2 2" />}
    <line data-mirror-line x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth="1.5" strokeDasharray="5 3" />
  </svg>
}

const explain = (problem, copy) => isSymmetric(problem) ? copy.match : copy.mismatch

function Discover({ copy }) {
  const yes = { shape: 'square', axis: 'diagonal' }
  const no = { shape: 'rectangle', axis: 'diagonal' }
  return <>
    <p>{copy.intro}</p>
    {[yes, no].map((problem) => <section key={problem.shape}>
      <h4>{copy.names[problem.shape]}</h4>
      <Diagram problem={problem} copy={copy} overlay />
      <p>{explain(problem, copy)}</p>
    </section>)}
  </>
}

function Workspace({ copy }) {
  const [shape, setShape] = useState('square')
  const [axis, setAxis] = useState('diagonal')
  const [overlay, setOverlay] = useState(false)
  const problem = { shape, axis }
  return <>
    <p>{copy.explore}</p>
    <div className="array-controls">
      <label>{copy.shape}<select value={shape} onChange={(event) => setShape(event.target.value)}>
        {Object.keys(FIGURES).map((key) => <option value={key} key={key}>{copy.names[key]}</option>)}
      </select></label>
      <label>{copy.axis}<select value={axis} onChange={(event) => setAxis(event.target.value)}>
        {AXES.map((key) => <option value={key} key={key}>{copy.axes[key]}</option>)}
      </select></label>
      <button type="button" aria-pressed={overlay} onClick={() => setOverlay((value) => !value)}>{copy.overlay}</button>
    </div>
    <Diagram problem={problem} copy={copy} overlay={overlay} />
    <p role="status">{overlay && explain(problem, copy)}</p>
  </>
}

const lesson = {
  slug: 'find-the-mirror-line', copy: COPY, Discover, Workspace, Diagram,
  guided: [{ shape: 'triangle', axis: 'vertical' }, { shape: 'rectangle', axis: 'diagonal' }],
  generate: (random = Math.random) => sampleQuestions([
    [{ shape: 'square', axis: 'vertical' }, { shape: 'square', axis: 'diagonal' }],
    [{ shape: 'triangle', axis: 'horizontal' }, { shape: 'triangle', axis: 'diagonal' }],
    [{ shape: 'rectangle', axis: 'vertical' }, { shape: 'rectangle', axis: 'horizontal' }],
    [{ shape: 'slant', axis: 'vertical' }, { shape: 'slant', axis: 'diagonal' }],
  ], random),
  choices: () => ['yes', 'no'], answer: (problem) => isSymmetric(problem) ? 'yes' : 'no',
  label: (choice, copy) => copy[choice],
  prompt: (_, copy) => copy.prompt, hint: (_, copy) => copy.hint, explain,
}

export default function SymmetryLesson(props) {
  return <VisualChoiceLesson {...props} lesson={lesson} />
}
