import { UnitChoice } from './MeasurementExtensions.jsx'
import { useState } from 'react'
import VisualChoiceLesson from '../lessons/VisualChoiceLesson.jsx'
import { VISUAL_CHOICE_TEXT } from '../lessons/visualChoiceText.js'
import { distinctOptions, rulerLength, sampleQuestions } from './geometryModel.js'

const COPY = {
  en: {
    ...VISUAL_CHOICE_TEXT.en,
    title: 'Measure with a Ruler',
    intro: 'A ruler measures the spaces between marks. When the object starts at 0, its end mark gives its length. When it starts at another mark, subtract the start from the end.',
    explore: 'Move the same strip to different start marks. Compare its position with its length.',
    start: 'Start mark', length: 'Length', prompt: 'How long is the strip?',
    diagram: (start, end) => `Strip runs from mark ${start} to mark ${end} on a centimeter ruler.`,
    value: (number) => `${number} cm`, unit: 'cm',
    hint: 'Count the spaces between the two ends, or subtract the start mark from the end mark.',
  },
  bn: {
    ...VISUAL_CHOICE_TEXT.bn,
    title: 'স্কেল দিয়ে মাপো',
    intro: 'স্কেলে দাগগুলোর মাঝের ফাঁক গুনে দৈর্ঘ্য মাপা হয়। বস্তু 0 থেকে শুরু হলে শেষ দাগটিই দৈর্ঘ্য। অন্য দাগ থেকে শুরু হলে শেষ দাগ থেকে শুরুর দাগের সংখ্যা বিয়োগ করো।',
    explore: 'একই ফিতাকে ভিন্ন দাগ থেকে শুরু করাও। ফিতার অবস্থান আর দৈর্ঘ্য মিলিয়ে দেখো।',
    start: 'শুরুর দাগ', length: 'দৈর্ঘ্য', prompt: 'ফিতাটি কত লম্বা?',
    diagram: (start, end) => `সেন্টিমিটার স্কেলে ফিতাটি ${start} দাগ থেকে ${end} দাগ পর্যন্ত।`,
    value: (number) => `${number} সেমি`, unit: 'সেমি',
    hint: 'দুই প্রান্তের মাঝের ফাঁক গোনো, অথবা শেষ দাগ থেকে শুরুর দাগের সংখ্যা বিয়োগ করো।',
  },
}

const mark = (n) => 23 + n * 27

function Diagram({ problem, copy }) {
  const { start, end } = problem
  return <svg className="geometry-diagram" viewBox="0 0 320 100" role="img" aria-label={copy.diagram(start, end)}>
    <rect className="geometry-fill" x={mark(start)} y="14" width={mark(end) - mark(start)} height="19" rx="2" data-ruler-strip />
    <path d={`M${mark(start)} 34v16 M${mark(end)} 34v16`} stroke="currentColor" strokeDasharray="3 2" />
    <path d={`M${mark(0)} 50H${mark(10)}`} stroke="currentColor" />
    {Array.from({ length: 11 }, (_, n) => <g key={n}>
      <path d={`M${mark(n)} 50v13`} stroke="currentColor" />
      <text x={mark(n)} y="79" textAnchor="middle" fontSize="12">{n}</text>
    </g>)}
    <text x="160" y="94" textAnchor="middle" fontSize="10">{copy.unit}</text>
  </svg>
}

const explain = (problem, copy) => `${copy.length}: ${problem.end} − ${problem.start} = ${copy.value(rulerLength(problem))}`

function Discover({ copy }) {
  return <>
    <p>{copy.intro}</p>
    {[{ start: 0, end: 4 }, { start: 3, end: 7 }].map((problem) => <section key={problem.start}>
      <Diagram problem={problem} copy={copy} />
      <p>{explain(problem, copy)}</p>
    </section>)}
  </>
}

function Workspace({ copy, language }) {
  const [start, setStart] = useState(0)
  const problem = { start, end: start + 4 }
  return <>
    <p>{copy.explore}</p>
    <div className="array-controls"><label>{copy.start}
      <select value={start} onChange={(event) => setStart(Number(event.target.value))}>
        {Array.from({ length: 7 }, (_, n) => <option key={n}>{n}</option>)}
      </select>
    </label></div>
    <Diagram problem={problem} copy={copy} />
    <p role="status">{explain(problem, copy)}</p>
    <UnitChoice language={language} />
  </>
}

const lesson = {
  slug: 'measure-with-a-ruler', copy: COPY, Discover, Workspace, Diagram,
  guided: [{ start: 0, end: 5 }, { start: 3, end: 8 }],
  generate: (random = Math.random) => sampleQuestions([
    [{ start: 1, end: 7 }, { start: 1, end: 4 }],
    [{ start: 3, end: 9 }, { start: 2, end: 5 }],
    [{ start: 4, end: 8 }, { start: 5, end: 7 }],
    [{ start: 6, end: 10 }, { start: 7, end: 10 }],
  ], random),
  answer: rulerLength,
  choices: (problem) => distinctOptions(rulerLength(problem), rulerLength(problem) - 1, problem.end),
  label: (number, copy) => copy.value(number),
  prompt: (_, copy) => copy.prompt, hint: (_, copy) => copy.hint, explain,
}

export default function RulerLesson(props) {
  return <VisualChoiceLesson {...props} lesson={lesson} />
}
