import { useId, useState } from 'react'
import VisualChoiceLesson from '../lessons/VisualChoiceLesson.jsx'
import { VISUAL_CHOICE_TEXT } from '../lessons/visualChoiceText.js'
import { compareFractions, generateFractions, GUIDED, INITIAL, splitFraction } from './fractions.js'

const COPY = {
  en: {
    ...VISUAL_CHOICE_TEXT.en,
    title: 'Same Whole, Equal Parts',
    intro: 'A fraction describes equal parts of one whole. The bottom number counts all equal parts, and the top number counts the parts we take.',
    unequal: 'These three parts are different sizes. One shaded part here does not show 1/3.',
    unequalLabel: 'A bar divided into three parts of different widths with only the smallest shaded.',
    equivalent: 'The two bars are the same size. Splitting each half into two pieces gives four equal parts. The shaded length stays the same.',
    explore: 'Choose an equal-parts fraction. Split every piece into the same number of smaller pieces and compare the shaded lengths.',
    parts: 'Equal parts', shaded: 'Parts shaded', split: 'Pieces made from each part',
    described: (shaded, parts) => `${shaded} of ${parts} equal parts shaded`,
    diagram: (left, right) => `Two same-size bars. First bar: ${left}. Second bar: ${right}.`,
    prompt: 'Compare the shaded amount in the first bar with the shaded amount in the second. Which symbol belongs between the fractions?',
    hint: 'Compare the shaded lengths. Both whole bars have the same length, even if the number of equal parts differs.',
    relation: { '-1': 'less than', 0: 'equal to', 1: 'greater than' },
    explains: {
      '-1': 'The first shaded part is shorter.',
      0: 'Both shaded parts cover the same length.',
      1: 'The first shaded part is longer.',
    },
  },
  bn: {
    ...VISUAL_CHOICE_TEXT.bn,
    title: 'একই পূর্ণ, সমান অংশ',
    intro: 'ভগ্নাংশ একটি পূর্ণ জিনিসের সমান অংশ বোঝায়। নিচের সংখ্যা বলে মোট কয়টি সমান অংশ আছে। ওপরের সংখ্যা বলে কয়টি অংশ নেওয়া হয়েছে।',
    unequal: 'এই তিনটি অংশের মাপ আলাদা। এখানে একটি অংশ রঙ করা হলেও তা 1/3 নয়।',
    unequalLabel: 'একটি দণ্ডে তিনটি অসমান অংশ আছে। শুধু সবচেয়ে ছোট অংশটি রঙ করা।',
    equivalent: 'দুটি দণ্ড একই মাপের। প্রতিটি অর্ধেককে দুটিতে ভাগ করলে চারটি সমান অংশ হয়। রঙ করা দৈর্ঘ্য একই থাকে।',
    explore: 'সমান অংশ দিয়ে একটি ভগ্নাংশ বানাও। প্রতিটি অংশকে একই সংখ্যক ছোট অংশে ভাগ করো আর রঙ করা দৈর্ঘ্য মিলিয়ে দেখো।',
    parts: 'সমান অংশ', shaded: 'রঙ করা অংশ', split: 'প্রতি অংশ থেকে তৈরি ছোট অংশ',
    described: (shaded, parts) => `${parts}টি সমান অংশের মধ্যে ${shaded}টি রঙ করা`,
    diagram: (left, right) => `একই মাপের দুটি দণ্ড। প্রথম দণ্ড: ${left}। দ্বিতীয় দণ্ড: ${right}।`,
    prompt: 'প্রথম দণ্ডের রঙ করা অংশের সঙ্গে দ্বিতীয় দণ্ডের রঙ করা অংশ তুলনা করো। ভগ্নাংশ দুটির মাঝে কোন চিহ্ন বসবে?',
    hint: 'রঙ করা দৈর্ঘ্য তুলনা করো। সমান অংশের সংখ্যা আলাদা হলেও দুটি পূর্ণ দণ্ডের দৈর্ঘ্য একই।',
    relation: { '-1': 'ছোট', 0: 'সমান', 1: 'বড়' },
    explains: {
      '-1': 'প্রথম রঙ করা অংশটি দৈর্ঘ্যে ছোট।',
      0: 'দুটি রঙ করা অংশের দৈর্ঘ্য সমান।',
      1: 'প্রথম রঙ করা অংশটি দৈর্ঘ্যে বড়।',
    },
  },
}

const symbols = { '-1': '<', 0: '=', 1: '>' }
const fractionText = ({ numerator, denominator }) => `${numerator}/${denominator}`
const shade = '#56c9b5'

function Bar({ y, fraction, fill }) {
  const step = 240 / fraction.denominator
  return <g>
    <rect x="20" y={y} width={240 * fraction.numerator / fraction.denominator} height="25" fill={fill} data-fraction-shade />
    <rect x="20" y={y} width="240" height="25" fill="none" stroke="currentColor" />
    {Array.from({ length: fraction.denominator - 1 }, (_, index) => (
      <path key={index} d={`M${20 + step * (index + 1)} ${y}v25`} stroke="currentColor" />
    ))}
    <text x="140" y={y + 42} textAnchor="middle" fontSize="13">{fractionText(fraction)}</text>
  </g>
}

function Diagram({ problem, copy }) {
  const pattern = useId()
  const describe = ({ numerator, denominator }) => copy.described(numerator, denominator)
  return <svg className="geometry-diagram" viewBox="0 0 280 120" role="img"
    aria-label={copy.diagram(describe(problem.left), describe(problem.right))}>
    <defs><pattern id={pattern} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="6" height="6" fill={shade} />
      <path d="M0 0v6" stroke="#154741" strokeWidth="1.5" />
    </pattern></defs>
    <Bar y={10} fraction={problem.left} fill={`url(#${pattern})`} />
    <Bar y={66} fraction={problem.right} fill={`url(#${pattern})`} />
  </svg>
}

const answer = ({ left, right }) => compareFractions(left, right)
const label = (value, copy) => `${symbols[value]} (${copy.relation[value]})`
const equation = ({ left, right }) => `${fractionText(left)} ${symbols[compareFractions(left, right)]} ${fractionText(right)}`
const explain = (problem, copy) => `${equation(problem)}. ${copy.explains[answer(problem)]}`

function Discover({ copy }) {
  const problem = { left: INITIAL, right: splitFraction(INITIAL, 2) }
  return <>
    <p>{copy.intro}</p>
    <svg className="geometry-diagram" viewBox="0 0 280 45" role="img" aria-label={copy.unequalLabel}>
      <rect x="20" y="10" width="45" height="25" fill={shade} />
      <rect x="20" y="10" width="240" height="25" fill="none" stroke="currentColor" />
      <path d="M65 10v25 M142 10v25" stroke="currentColor" />
    </svg>
    <p>{copy.unequal}</p>
    <Diagram problem={problem} copy={copy} />
    <p>{copy.equivalent}</p>
    <p><strong>{equation(problem)}</strong></p>
  </>
}

function Workspace({ copy }) {
  const [fraction, setFraction] = useState(INITIAL)
  const [factor, setFactor] = useState(2)
  const problem = { left: fraction, right: splitFraction(fraction, factor) }
  return <>
    <p>{copy.explore}</p>
    <div className="array-controls">
      <label>{copy.parts}<select value={fraction.denominator} onChange={(event) => {
        const denominator = Number(event.target.value)
        setFraction((previous) => ({ numerator: Math.min(previous.numerator, denominator), denominator }))
      }}>
        {[2, 3, 4, 5].map((option) => <option key={option}>{option}</option>)}
      </select></label>
      <label>{copy.shaded}<select value={fraction.numerator} onChange={(event) => {
        const numerator = Number(event.target.value)
        setFraction((previous) => ({ ...previous, numerator }))
      }}>
        {Array.from({ length: fraction.denominator + 1 }, (_, option) => <option key={option}>{option}</option>)}
      </select></label>
      <label>{copy.split}<select value={factor} onChange={(event) => setFactor(Number(event.target.value))}>
        {[2, 3].map((option) => <option key={option}>{option}</option>)}
      </select></label>
    </div>
    <Diagram problem={problem} copy={copy} />
    <p role="status">{explain(problem, copy)}</p>
  </>
}

const lesson = {
  slug: 'same-whole-equal-parts', copy: COPY, Discover, Workspace, Diagram, guided: GUIDED,
  generate: generateFractions, answer, choices: () => [-1, 0, 1], label,
  prompt: (_, copy) => copy.prompt, hint: (_, copy) => copy.hint, explain,
}

export default function FractionsLesson(props) {
  return <VisualChoiceLesson {...props} lesson={lesson} />
}
