import { CompositeArea } from './MeasurementExtensions.jsx'
import { useState } from 'react'
import VisualChoiceLesson from '../lessons/VisualChoiceLesson.jsx'
import { VISUAL_CHOICE_TEXT } from '../lessons/visualChoiceText.js'
import { area, distinctOptions, perimeter, sampleQuestions } from './geometryModel.js'

const COPY = {
  en: {
    ...VISUAL_CHOICE_TEXT.en,
    title: 'Around or Inside?',
    intro: 'Perimeter measures the distance around a shape. Count the unit edges along its outline. Area measures the space inside. Count the unit squares that cover it.',
    compare: 'These rectangles have the same perimeter and different areas.',
    explore: 'Change the width and height. Switch between the outline and the tiles to compare perimeter and area.',
    width: 'Width', height: 'Height', show: 'Show',
    modes: { perimeter: 'Perimeter', area: 'Area' },
    diagram: (width, height) => `A rectangle ${width} units wide and ${height} units tall with a grid of unit squares.`,
    prompts: { perimeter: 'What is the perimeter of this rectangle?', area: 'What is the area of this rectangle?' },
    hints: { perimeter: 'Follow the outside edge. Add both widths and both heights.', area: 'Count the squares in one row and multiply by the number of rows.' },
    unit: { perimeter: 'units', area: 'square units' },
  },
  bn: {
    ...VISUAL_CHOICE_TEXT.bn,
    title: 'চারপাশ নাকি ভেতর?',
    intro: 'পরিসীমা হলো আকারের চারপাশের দৈর্ঘ্য। বাইরের সীমানা বরাবর একক দৈর্ঘ্য গোনো। ক্ষেত্রফল হলো ভেতরের জায়গার পরিমাণ। ঢেকে রাখা একক বর্গগুলো গোনো।',
    compare: 'এই আয়তক্ষেত্রগুলোর পরিসীমা একই, কিন্তু ক্ষেত্রফল আলাদা।',
    explore: 'প্রস্থ ও উচ্চতা বদলাও। পরিসীমা আর ক্ষেত্রফল তুলনা করতে বাইরের রেখা আর ভেতরের বর্গ পালা করে দেখো।',
    width: 'প্রস্থ', height: 'উচ্চতা', show: 'দেখাও',
    modes: { perimeter: 'পরিসীমা', area: 'ক্ষেত্রফল' },
    diagram: (width, height) => `${width} একক চওড়া ও ${height} একক উঁচু আয়তক্ষেত্র, যার ভেতরে একক বর্গের ছক আছে।`,
    prompts: { perimeter: 'এই আয়তক্ষেত্রের পরিসীমা কত?', area: 'এই আয়তক্ষেত্রের ক্ষেত্রফল কত?' },
    hints: { perimeter: 'বাইরের ধার অনুসরণ করো। দুই প্রস্থ ও দুই উচ্চতা যোগ করো।', area: 'এক সারির বর্গ গোনো আর সারির সংখ্যা দিয়ে গুণ করো।' },
    unit: { perimeter: 'একক', area: 'বর্গ একক' },
  },
}

function Diagram({ problem, copy, highlight }) {
  const { width, height } = problem
  const size = 22
  const x = 20
  const y = 20
  return <svg className="geometry-diagram is-compact" viewBox="0 0 172 150" role="img" aria-label={copy.diagram(width, height)}>
    <rect x={x} y={y} width={width * size} height={height * size} fill={highlight === 'area' ? '#56c9b5' : 'none'} />
    {Array.from({ length: width - 1 }, (_, i) => <path key={i} d={`M${x + (i + 1) * size} ${y}v${height * size}`} stroke="currentColor" opacity=".65" />)}
    {Array.from({ length: height - 1 }, (_, i) => <path key={i} d={`M${x} ${y + (i + 1) * size}h${width * size}`} stroke="currentColor" opacity=".65" />)}
    <rect data-geometry-outline x={x} y={y} width={width * size} height={height * size} fill="none" stroke="currentColor" strokeWidth={highlight === 'perimeter' ? 4 : 1.5} />
    <text x={x + width * size / 2} y="15" textAnchor="middle" fontSize="12">{width}</text>
    <text x="12" y={y + height * size / 2 + 4} textAnchor="middle" fontSize="12">{height}</text>
  </svg>
}

const answer = (problem) => problem.kind === 'area' ? area(problem) : perimeter(problem)
const label = (number) => String(number)

function explain(problem, copy) {
  const { width, height, kind } = problem
  const equation = kind === 'area' ? `${width} × ${height}` : `${width} + ${height} + ${width} + ${height}`
  return `${copy.modes[kind]}: ${equation} = ${answer(problem)} ${copy.unit[kind]}`
}

function Discover({ copy }) {
  return <>
    <p>{copy.intro}</p>
    <p>{copy.compare}</p>
    <div className="geometry-comparison">
      {[{ width: 5, height: 1 }, { width: 3, height: 3 }].map((problem) => <div key={problem.width}>
        <Diagram problem={problem} copy={copy} highlight="area" />
        <p>{explain({ ...problem, kind: 'perimeter' }, copy)}</p>
        <p>{explain({ ...problem, kind: 'area' }, copy)}</p>
      </div>)}
    </div>
  </>
}

function Workspace({ copy, language }) {
  const [size, setSize] = useState({ width: 4, height: 2 })
  const [kind, setKind] = useState('perimeter')
  const problem = { ...size, kind }
  return <>
    <p>{copy.explore}</p>
    <div className="array-controls">
      {['width', 'height'].map((key) => <label key={key}>{copy[key]}
        <select value={size[key]} onChange={(event) => setSize({ ...size, [key]: Number(event.target.value) })}>
          {[1, 2, 3, 4, 5].map((option) => <option key={option}>{option}</option>)}
        </select>
      </label>)}
      <label>{copy.show}<select value={kind} onChange={(event) => setKind(event.target.value)}>
        {Object.entries(copy.modes).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
      </select></label>
    </div>
    <Diagram problem={problem} copy={copy} highlight={kind} />
    <p role="status">{explain(problem, copy)}</p>
    <CompositeArea language={language} />
  </>
}

const lesson = {
  slug: 'around-or-inside', copy: COPY, Discover, Workspace, Diagram,
  guided: [{ width: 4, height: 2, kind: 'perimeter' }, { width: 4, height: 2, kind: 'area' }],
  generate: (random = Math.random) => sampleQuestions([
    [{ width: 3, height: 2, kind: 'area' }, { width: 4, height: 3, kind: 'area' }],
    [{ width: 5, height: 1, kind: 'perimeter' }, { width: 5, height: 2, kind: 'perimeter' }],
    [{ width: 5, height: 3, kind: 'area' }, { width: 5, height: 4, kind: 'area' }],
    [{ width: 3, height: 3, kind: 'perimeter' }, { width: 4, height: 4, kind: 'perimeter' }],
  ], random),
  answer, label,
  choices: (problem) => distinctOptions(answer(problem), problem.width + problem.height,
    problem.kind === 'area' ? perimeter(problem) : area(problem)),
  prompt: (problem, copy) => `${copy.prompts[problem.kind]} (${copy.unit[problem.kind]})`,
  hint: (problem, copy) => copy.hints[problem.kind], explain,
}

export default function AreaLesson(props) {
  return <VisualChoiceLesson {...props} lesson={lesson} />
}
